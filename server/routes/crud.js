// Generic list/get/create/update/delete router for the simple content tables
// (news, services, gallery, resources). Behavior matches the former hand-written routes:
// reads are public, create/update need admin or editor, delete needs admin.
const express = require('express');
const crypto = require('crypto');
const pool = require('../db');
const V = require('../validators');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { handleError } = require('../security');
const { badRequest, notFound, n } = require('./http');

/**
 * @param {object} opts
 * @param {string} opts.table        SQL table name (trusted constant)
 * @param {string} opts.label        Human label for messages, e.g. 'News'
 * @param {string} opts.idPrefix     Prefix for server-generated ids
 * @param {object} opts.schema       zod schema
 * @param {Function} [opts.normalize] maps frontend aliases to schema keys
 * @param {Array<[string,string]>} opts.columns  [sqlColumn, validatedKey] excluding id
 * @param {boolean} [opts.getById]   expose GET /:id
 */
function crudRouter({ table, label, idPrefix, schema, normalize, columns, getById = false }) {
    const router = express.Router();
    const writeRoles = authorizeRoles('admin', 'editor');
    const colNames = columns.map(([c]) => c);

    router.get('/', async (req, res) => {
        try {
            const [rows] = await pool.query(`SELECT * FROM ${table} ORDER BY created_at DESC`);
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

    router.post('/', authenticateToken, writeRoles, async (req, res) => {
        const parsed = V.validate(schema, req.body, normalize);
        if (!parsed.ok) return badRequest(res, parsed.message);
        const d = parsed.data;
        try {
            const id = d.id || `${idPrefix}-${crypto.randomUUID()}`.slice(0, 50);
            const sql = `INSERT INTO ${table} (id, ${colNames.join(', ')}) VALUES (?${', ?'.repeat(colNames.length)})`;
            await pool.query(sql, [id, ...columns.map(([, key]) => n(d[key]))]);
            res.status(201).json({ message: `${label} created` });
        } catch (error) { handleError(res, error, `${table} create`); }
    });

    router.put('/:id', authenticateToken, writeRoles, async (req, res) => {
        const parsed = V.validate(schema, req.body, normalize);
        if (!parsed.ok) return badRequest(res, parsed.message);
        const d = parsed.data;
        try {
            const sql = `UPDATE ${table} SET ${colNames.map((c) => `${c}=?`).join(', ')} WHERE id=?`;
            const [result] = await pool.query(sql, [...columns.map(([, key]) => n(d[key])), req.params.id]);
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
