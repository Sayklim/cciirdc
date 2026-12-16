// Generic list/get/create/update/delete router for the simple content tables
// (news, services, gallery, resources). Reads are public, create/update need admin or editor,
// delete needs admin.
const express = require('express');
const crypto = require('crypto');
const pool = require('../db');
const V = require('../validators');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { handleError } = require('../security');
const { badRequest, notFound, n } = require('./http');
const { hasColumn } = require('../columns');
const { parseDisplayDate } = require('../dates');

/**
 * @param {object} opts
 * @param {string} opts.table        SQL table name (trusted constant)
 * @param {string} opts.label        Human label for messages, e.g. 'News'
 * @param {string} opts.idPrefix     Prefix for server-generated ids
 * @param {object} opts.schema       zod schema
 * @param {Function} [opts.normalize] maps frontend aliases to schema keys
 * @param {Array<[string,string]>} opts.columns  [sqlColumn, validatedKey] excluding id
 * @param {boolean} [opts.getById]   expose GET /:id
 * @param {boolean} [opts.dated]     table has `date` text + `published_at` DATE (migration 002)
 * @param {string[]} [opts.heavy]    columns left out of list responses when ?summary=1
 */
function crudRouter({ table, label, idPrefix, schema, normalize, columns, getById = false, dated = false, heavy = [] }) {
    const router = express.Router();
    const writeRoles = authorizeRoles('admin', 'editor');

    // Columns to write: skip published_at until the migration has been applied.
    const writableColumns = async () => {
        if (dated && !(await hasColumn(table, 'published_at'))) return columns;
        return dated ? [...columns, ['published_at', 'publishedAt']] : columns;
    };

    router.get('/', async (req, res) => {
        try {
            const summary = req.query.summary === '1';
            const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 0, 0), 200);
            const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
            const usePublished = dated && (await hasColumn(table, 'published_at'));

            const selected = ['id', ...columns.map(([c]) => c).filter((c) => !(summary && heavy.includes(c))), 'created_at'];
            const select = selected.join(', ') + (usePublished ? ", DATE_FORMAT(published_at, '%Y-%m-%d') AS published_at" : '');
            const order = usePublished ? 'COALESCE(published_at, DATE(created_at)) DESC, created_at DESC' : 'created_at DESC';

            const params = [];
            let sql = `SELECT ${select} FROM ${table} ORDER BY ${order}`;
            if (limit) { sql += ' LIMIT ? OFFSET ?'; params.push(limit, offset); }
            const [rows] = await pool.query(sql, params);
            if (limit) {
                const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM ${table}`);
                res.set('X-Total-Count', String(total));
            }
            res.json(rows);
        } catch (error) { handleError(res, error, `${table} list`); }
    });

    if (getById) {
        router.get('/:id', async (req, res) => {
            try {
                const [rows] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [req.params.id]);
                if (rows.length === 0) return notFound(res, label);
                res.json(rows[0]);
            } catch (error) { handleError(res, error, `${table} get`); }
        });
    }

    const prepare = (d) => (dated ? { ...d, publishedAt: parseDisplayDate(d.date) } : d);

    router.post('/', authenticateToken, writeRoles, async (req, res) => {
        const parsed = V.validate(schema, req.body, normalize);
        if (!parsed.ok) return badRequest(res, parsed.message);
        const d = prepare(parsed.data);
        try {
            const cols = await writableColumns();
            const id = d.id || `${idPrefix}-${crypto.randomUUID()}`.slice(0, 50);
            const sql = `INSERT INTO ${table} (id, ${cols.map(([c]) => c).join(', ')}) VALUES (?${', ?'.repeat(cols.length)})`;
            await pool.query(sql, [id, ...cols.map(([, key]) => n(d[key]))]);
            res.status(201).json({ message: `${label} created` });
        } catch (error) { handleError(res, error, `${table} create`); }
    });

    router.put('/:id', authenticateToken, writeRoles, async (req, res) => {
        const parsed = V.validate(schema, req.body, normalize);
        if (!parsed.ok) return badRequest(res, parsed.message);
        const d = prepare(parsed.data);
        try {
            const cols = await writableColumns();
            const sql = `UPDATE ${table} SET ${cols.map(([c]) => `${c}=?`).join(', ')} WHERE id=?`;
            const [result] = await pool.query(sql, [...cols.map(([, key]) => n(d[key])), req.params.id]);
            if (result.affectedRows === 0) return notFound(res, label);
            res.json({ message: `${label} updated` });
        } catch (error) { handleError(res, error, `${table} update`); }
    });

    router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
        try {
            const [result] = await pool.query(`DELETE FROM ${table} WHERE id = ?`, [req.params.id]);
            if (result.affectedRows === 0) return notFound(res, label);
            res.json({ message: `${label} deleted` });
        } catch (error) { handleError(res, error, `${table} delete`); }
    });

    return router;
}

module.exports = crudRouter;
