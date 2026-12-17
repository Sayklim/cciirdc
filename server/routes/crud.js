// Router for the content tables (news, services, gallery, resources) with a publishing workflow:
//   draft -> in_review -> published, soft delete (trash), version history and restore.
// Public reads only ever see published, non-deleted items. Staff ask for ?scope=admin (everything not
// in the trash) or ?scope=trash. All changes are recorded in the version history and the audit log.
// If migration 003 has not been applied yet (no `status` column) the router falls back to the older
// behavior, so a failed migration does not take the site down.
const express = require('express');
const crypto = require('crypto');
const pool = require('../db');
const V = require('../validators');
const { authenticateToken, requirePermission } = require('../middleware/auth');
const { can } = require('../permissions');
const { audit } = require('../audit');
const { recordRevision, OMITTED } = require('../revisions');
const { handleError } = require('../security');
const { badRequest, notFound, n } = require('./http');
const { hasColumn } = require('../columns');
const { parseDisplayDate } = require('../dates');
const { invalidate: invalidateSearch } = require('../search/service');

function crudRouter({ table, label, idPrefix, schema, normalize, columns, getById = false, dated = false, heavy = [] }) {
    const router = express.Router();
    // Any successful change makes the search index rebuild on the next search
    router.use((req, res, next) => { if (req.method !== 'GET') res.on('finish', () => { if (res.statusCode < 400) invalidateSearch(); }); next(); });
    const staff = [authenticateToken, requirePermission('content.create')];
    const hasWorkflow = () => hasColumn(table, 'status');

    const writableColumns = async () => {
        if (dated && !(await hasColumn(table, 'published_at'))) return columns;
        return dated ? [...columns, ['published_at', 'publishedAt']] : columns;
    };

    // Staff-only views (?scope=admin / ?scope=trash) need a signed-in user with the right permission.
    const scoped = (req, res, next) => {
        const scope = req.query.scope;
        if (scope !== 'admin' && scope !== 'trash') return next();
        const perm = scope === 'trash' ? 'content.restore' : 'content.history';
        return authenticateToken(req, res, () => requirePermission(perm)(req, res, next));
    };

    router.get('/', scoped, async (req, res) => {
        try {
            const wf = await hasWorkflow();
            const summary = req.query.summary === '1';
            const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 0, 0), 200);
            const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
            const usePublished = dated && (await hasColumn(table, 'published_at'));

            const selected = ['id', ...columns.map(([c]) => c).filter((c) => !(summary && heavy.includes(c))), 'created_at'];
            if (wf) selected.push('status', 'updated_at', 'updated_by', 'deleted_at');
            const select = selected.join(', ') + (usePublished ? ", DATE_FORMAT(published_at, '%Y-%m-%d') AS published_at" : '');
            const order = usePublished ? 'COALESCE(published_at, DATE(created_at)) DESC, created_at DESC' : 'created_at DESC';
            let where = '1=1';
            if (wf) where = req.query.scope === 'trash' ? 'deleted_at IS NOT NULL' : req.query.scope === 'admin' ? 'deleted_at IS NULL' : "status = 'published' AND deleted_at IS NULL";

            const params = [];
            let sql = `SELECT ${select} FROM ${table} WHERE ${where} ORDER BY ${order}`;
            if (limit) { sql += ' LIMIT ? OFFSET ?'; params.push(limit, offset); }
            const [rows] = await pool.query(sql, params);
            if (limit) {
                const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM ${table} WHERE ${where}`);
                res.set('X-Total-Count', String(total));
            }
            res.json(rows);
        } catch (error) { handleError(res, error, `${table} list`); }
    });

    if (getById) {
        router.get('/:id', scoped, async (req, res) => {
            try {
                const wf = await hasWorkflow();
                let where = 'id = ?';
                if (wf) where += req.query.scope === 'admin' ? ' AND deleted_at IS NULL' : " AND status = 'published' AND deleted_at IS NULL";
                const [rows] = await pool.query(`SELECT * FROM ${table} WHERE ${where}`, [req.params.id]);
                if (rows.length === 0) return notFound(res, label);
                res.json(rows[0]);
            } catch (error) { handleError(res, error, `${table} get`); }
        });
    }

    const prepare = (d) => (dated ? { ...d, publishedAt: parseDisplayDate(d.date) } : d);

    // Decides the status a save results in, or an error message. See permissions.js for who may do what.
    const decideStatus = (role, requested, current) => {
        if (current && current.status === 'published' && !can(role, 'content.edit_published')) {
            return { error: 'Published items can be changed by administrators only' };
        }
        if (requested === 'published' && !can(role, 'content.publish')) return { error: 'Only administrators can publish' };
        if (requested) return { status: requested };
        if (current) return { status: current.status };
        return { status: can(role, 'content.publish') ? 'published' : 'draft' };
    };

    router.post('/', ...staff, async (req, res) => {
        const parsed = V.validate(schema, req.body, normalize);
        if (!parsed.ok) return badRequest(res, parsed.message);
        const d = prepare(parsed.data);
        const conn = await pool.getConnection();
        try {
            const wf = await hasWorkflow();
            const decision = wf ? decideStatus(req.user.role, d.status, null) : { status: 'published' };
            if (decision.error) return res.status(403).json({ message: decision.error });
            const cols = await writableColumns();
            const id = d.id || `${idPrefix}-${crypto.randomUUID()}`.slice(0, 50);
            const names = cols.map(([c]) => c); const values = cols.map(([, key]) => n(d[key]));
            if (wf) { names.push('status', 'updated_by'); values.push(decision.status, req.user.username); }

            await conn.beginTransaction();
            await conn.query(`INSERT INTO ${table} (id, ${names.join(', ')}) VALUES (?${', ?'.repeat(names.length)})`, [id, ...values]);
            if (wf) {
                const [[row]] = await conn.query(`SELECT * FROM ${table} WHERE id = ?`, [id]);
                await recordRevision(conn, table, id, 'create', decision.status, row, req.user);
            }
            await conn.commit();
            await audit(req, `${table}.create`, table, id, `${decision.status}: ${String(d.title).slice(0, 120)}`);
            res.status(201).json({ message: `${label} created`, id, status: decision.status });
        } catch (error) { await conn.rollback(); handleError(res, error, `${table} create`); } finally { conn.release(); }
    });

    router.put('/:id', ...staff, async (req, res) => {
        const parsed = V.validate(schema, req.body, normalize);
        if (!parsed.ok) return badRequest(res, parsed.message);
        const d = prepare(parsed.data);
        const conn = await pool.getConnection();
        try {
            const wf = await hasWorkflow();
            const [existing] = await conn.query(`SELECT ${wf ? 'status, deleted_at' : 'id'} FROM ${table} WHERE id = ?`, [req.params.id]);
            if (existing.length === 0 || (wf && existing[0].deleted_at)) return notFound(res, label);
            const current = wf ? existing[0] : null;
            const decision = wf ? decideStatus(req.user.role, d.status, current) : { status: null };
            if (decision.error) return res.status(403).json({ message: decision.error });

            const cols = await writableColumns();
            const sets = cols.map(([c]) => `${c}=?`); const values = cols.map(([, key]) => n(d[key]));
            if (wf) { sets.push('status=?', 'updated_by=?', 'updated_at=NOW()'); values.push(decision.status, req.user.username); }

            await conn.beginTransaction();
            await conn.query(`UPDATE ${table} SET ${sets.join(', ')} WHERE id=?`, [...values, req.params.id]);
            let action = 'update';
            if (wf) {
                if (current.status !== 'published' && decision.status === 'published') action = 'publish';
                else if (current.status === 'published' && decision.status !== 'published') action = 'unpublish';
                else if (current.status !== decision.status) action = decision.status === 'in_review' ? 'submit_review' : 'update';
                const [[row]] = await conn.query(`SELECT * FROM ${table} WHERE id = ?`, [req.params.id]);
                await recordRevision(conn, table, req.params.id, action, decision.status, row, req.user);
            }
            await conn.commit();
            await audit(req, `${table}.${action}`, table, req.params.id, String(d.title).slice(0, 120));
            res.json({ message: `${label} updated`, status: decision.status });
        } catch (error) { await conn.rollback(); handleError(res, error, `${table} update`); } finally { conn.release(); }
    });

    // Quick status change (submit for review, approve, send back, unpublish) without resending the content.
    router.put('/:id/status', ...staff, async (req, res) => {
        const requested = req.body && req.body.status;
        if (!['draft', 'in_review', 'published'].includes(requested)) return badRequest(res, 'Invalid status');
        try {
            if (!(await hasWorkflow())) return notFound(res, label);
            const [existing] = await pool.query(`SELECT status, deleted_at, title FROM ${table} WHERE id = ?`, [req.params.id]);
            if (existing.length === 0 || existing[0].deleted_at) return notFound(res, label);
            const current = existing[0];
            const decision = decideStatus(req.user.role, requested, current);
            if (decision.error) return res.status(403).json({ message: decision.error });
            if (current.status === decision.status) return res.json({ message: 'Status unchanged', status: current.status });
            await pool.query(`UPDATE ${table} SET status = ?, updated_by = ?, updated_at = NOW() WHERE id = ?`, [decision.status, req.user.username, req.params.id]);
            const action = decision.status === 'published' ? 'publish' : current.status === 'published' ? 'unpublish' : decision.status === 'in_review' ? 'submit_review' : 'update';
            const [[row]] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [req.params.id]);
            await recordRevision(null, table, req.params.id, action, decision.status, row, req.user);
            await audit(req, `${table}.${action}`, table, req.params.id, String(current.title).slice(0, 120));
            res.json({ message: 'Status updated', status: decision.status });
        } catch (error) { handleError(res, error, `${table} status`); }
    });

    // Delete = move to the trash (administrators); the trash can be restored or emptied item by item.
    router.delete('/:id', authenticateToken, requirePermission('content.delete'), async (req, res) => {
        try {
            if (!(await hasWorkflow())) {
                const [result] = await pool.query(`DELETE FROM ${table} WHERE id = ?`, [req.params.id]);
                if (result.affectedRows === 0) return notFound(res, label);
                await audit(req, `${table}.delete`, table, req.params.id);
                return res.json({ message: `${label} deleted` });
            }
            const [result] = await pool.query(`UPDATE ${table} SET deleted_at = NOW(), updated_by = ? WHERE id = ? AND deleted_at IS NULL`, [req.user.username, req.params.id]);
            if (result.affectedRows === 0) return notFound(res, label);
            const [[row]] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [req.params.id]);
            await recordRevision(null, table, req.params.id, 'delete', row.status, row, req.user);
            await audit(req, `${table}.delete`, table, req.params.id, 'moved to trash');
            res.json({ message: `${label} moved to trash` });
        } catch (error) { handleError(res, error, `${table} delete`); }
    });

    router.post('/:id/restore', authenticateToken, requirePermission('content.restore'), async (req, res) => {
        try {
            if (!(await hasWorkflow())) return notFound(res, label);
            // Restored items come back as drafts, so nothing is republished by accident.
            const [result] = await pool.query(`UPDATE ${table} SET deleted_at = NULL, status = 'draft', updated_by = ? WHERE id = ? AND deleted_at IS NOT NULL`, [req.user.username, req.params.id]);
            if (result.affectedRows === 0) return notFound(res, label);
            const [[row]] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [req.params.id]);
            await recordRevision(null, table, req.params.id, 'restore', 'draft', row, req.user);
            await audit(req, `${table}.restore`, table, req.params.id, 'restored from trash as draft');
            res.json({ message: `${label} restored as a draft` });
        } catch (error) { handleError(res, error, `${table} restore`); }
    });

    router.delete('/:id/purge', authenticateToken, requirePermission('content.purge'), async (req, res) => {
        try {
            if (!(await hasWorkflow())) return notFound(res, label);
            const [result] = await pool.query(`DELETE FROM ${table} WHERE id = ? AND deleted_at IS NOT NULL`, [req.params.id]);
            if (result.affectedRows === 0) return notFound(res, label);
            await audit(req, `${table}.purge`, table, req.params.id, 'deleted permanently (version history kept)');
            res.json({ message: `${label} deleted permanently` });
        } catch (error) { handleError(res, error, `${table} purge`); }
    });

    // ---- version history ----
    router.get('/:id/revisions', authenticateToken, requirePermission('content.history'), async (req, res) => {
        try {
            const [rows] = await pool.query(
                'SELECT id, action, status, username, created_at AS createdAt FROM content_revisions WHERE entity = ? AND entity_id = ? ORDER BY id DESC LIMIT 100',
                [table, req.params.id]);
            res.json(rows);
        } catch (error) { handleError(res, error, `${table} revisions`); }
    });

    router.get('/:id/revisions/:revId', authenticateToken, requirePermission('content.history'), async (req, res) => {
        try {
            const [rows] = await pool.query('SELECT id, action, status, username, created_at AS createdAt, snapshot FROM content_revisions WHERE id = ? AND entity = ? AND entity_id = ?',
                [req.params.revId, table, req.params.id]);
            if (rows.length === 0) return notFound(res, 'Version');
            res.json({ ...rows[0], snapshot: JSON.parse(rows[0].snapshot) });
        } catch (error) { handleError(res, error, `${table} revision`); }
    });

    // Put an older version's content back. The item keeps its current status; embedded files that were
    // left out of the snapshot are kept as they are now.
    router.post('/:id/revisions/:revId/restore', authenticateToken, requirePermission('content.restore'), async (req, res) => {
        const conn = await pool.getConnection();
        try {
            const [revs] = await conn.query('SELECT snapshot FROM content_revisions WHERE id = ? AND entity = ? AND entity_id = ?', [req.params.revId, table, req.params.id]);
            if (revs.length === 0) return notFound(res, 'Version');
            const snap = JSON.parse(revs[0].snapshot);
            const [existing] = await conn.query(`SELECT status FROM ${table} WHERE id = ?`, [req.params.id]);
            if (existing.length === 0) return notFound(res, label);

            const cols = columns.filter(([c]) => c !== 'published_at' && Object.prototype.hasOwnProperty.call(snap, c) && snap[c] !== OMITTED);
            if (cols.length === 0) return badRequest(res, 'Nothing to restore');
            await conn.beginTransaction();
            await conn.query(`UPDATE ${table} SET ${cols.map(([c]) => `${c}=?`).join(', ')}, updated_by=?, updated_at=NOW() WHERE id=?`,
                [...cols.map(([c]) => n(snap[c])), req.user.username, req.params.id]);
            const [[row]] = await conn.query(`SELECT * FROM ${table} WHERE id = ?`, [req.params.id]);
            await recordRevision(conn, table, req.params.id, 'restore_version', row.status, row, req.user);
            await conn.commit();
            await audit(req, `${table}.restore_version`, table, req.params.id, `version ${req.params.revId}`);
            res.json({ message: 'Version restored' });
        } catch (error) { await conn.rollback(); handleError(res, error, `${table} restore version`); } finally { conn.release(); }
    });

    return router;
}

module.exports = crudRouter;
