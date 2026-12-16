const config = require('./config'); // validates environment first; exits on unsafe configuration
const express = require('express');
const path = require('path');
const fs = require('fs');
const pool = require('./db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const {
    securityHeaders, corsMiddleware, loginLimiter, loginIpLimiter,
    feedbackLimiter, apiLimiter, handleError, errorMiddleware,
} = require('./security');
const V = require('./validators');

const app = express();
app.disable('x-powered-by');
if (config.trustProxy !== false) app.set('trust proxy', config.trustProxy);

app.use(securityHeaders);
app.use(corsMiddleware);
app.use(express.json({ limit: config.jsonLimit }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

// Simple request logger (path only: query strings may contain sensitive values)
app.use((req, res, next) => {
    if (req.path !== '/api/health') console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Serve the built frontend. Hashed assets are cacheable for a long time; index.html is not.
const distPath = path.resolve(__dirname, 'dist');
app.use(express.static(distPath, {
    setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
        }
    },
}));

const n = (v) => (v === undefined ? null : v); // mysql2 rejects undefined bind values

// ── Authentication / authorization middleware ──
// The token proves identity; the role is read from the database on every request so
// deleted users and role changes take effect immediately.
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'] || '';
    const [scheme, token] = authHeader.split(' ');
    if (scheme !== 'Bearer' || !token) return res.status(401).json({ message: 'Access token required' });

    let payload;
    try {
        payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    } catch {
        return res.status(403).json({ message: 'Invalid or expired token' });
    }
    try {
        const [rows] = await pool.query('SELECT id, username, role FROM users WHERE id = ?', [payload.id]);
        if (rows.length === 0) return res.status(403).json({ message: 'Invalid or expired token' });
        req.user = { id: rows[0].id, username: rows[0].username, role: rows[0].role };
        next();
    } catch (error) {
        handleError(res, error, 'auth');
    }
};

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Permission denied' });
    }
    next();
};

const badRequest = (res, message) => res.status(400).json({ message });
const notFound = (res, what) => res.status(404).json({ message: `${what} not found` });

// ── Health ──
app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ status: 'ok', uptime: Math.round(process.uptime()) });
    } catch (error) {
        console.error('[health] database check failed:', error.code || error.message);
        res.status(503).json({ status: 'unavailable' });
    }
});

app.use('/api', apiLimiter);

// ── Authentication ──
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', config.bcryptCost); // equalizes timing for unknown users

app.post('/api/auth/login', loginIpLimiter, loginLimiter, async (req, res) => {
    // `passwordHash` is the legacy field name sent by older frontend builds; it carries the raw password.
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const parsed = V.validate(V.loginSchema, { username: body.username, password: body.password ?? body.passwordHash });
    if (!parsed.ok) return badRequest(res, 'Username and password are required');
    const { username, password } = parsed.data;

    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
        const user = rows[0];
        const hash = user && user.password_hash && user.password_hash !== 'hashed_placeholder' ? user.password_hash : DUMMY_HASH;
        const isValid = await bcrypt.compare(password, hash);

        if (!user || hash === DUMMY_HASH || !isValid) {
            console.warn(`[auth] failed login for username length=${username.length} ip=${req.ip}`);
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            config.jwtSecret,
            { algorithm: 'HS256', expiresIn: config.jwtExpiresIn }
        );
        res.json({
            user: { id: user.id, username: user.username, role: user.role, email: user.email },
            token,
        });
    } catch (error) {
        handleError(res, error, 'login');
    }
});

app.post('/api/auth/set_password', authenticateToken, async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { userId, hash: newPassword } = body; // `hash` is the new raw password; it is hashed here
    if (typeof userId !== 'string' || !userId) return badRequest(res, 'userId is required');

    // Users can only change their own password unless they are admin
    if (req.user.id !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Unauthorized password change' });
    }
    const problem = V.checkPassword(newPassword, config.minPasswordLength);
    if (problem) return badRequest(res, problem);

    try {
        const serverHash = await bcrypt.hash(newPassword, config.bcryptCost);
        const [result] = await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [serverHash, userId]);
        if (result.affectedRows === 0) return notFound(res, 'User');
        res.json({ message: 'Security key updated successfully' });
    } catch (error) {
        handleError(res, error, 'set_password');
    }
});

// ── Users (admin only) ──
const publicUser = (u) => ({
    id: u.id, username: u.username, email: u.email, role: u.role, lastActive: u.last_active,
});

app.get('/api/users', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, username, email, role, last_active FROM users ORDER BY username');
        res.json(rows.map(publicUser));
    } catch (error) {
        handleError(res, error, 'users list');
    }
});

app.post('/api/users', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    const parsed = V.validate(V.userCreateSchema, req.body);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const problem = V.checkPassword(parsed.data.password, config.minPasswordLength);
    if (problem) return badRequest(res, problem);
    const u = parsed.data;
    try {
        const id = V.newId('USR');
        const passwordHash = await bcrypt.hash(u.password, config.bcryptCost);
        await pool.query(
            'INSERT INTO users (id, username, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
            [id, u.username, u.email, passwordHash, u.role]
        );
        res.status(201).json({ id, username: u.username, email: u.email, role: u.role });
    } catch (error) {
        handleError(res, error, 'user create');
    }
});

// Runs `fn(conn)` in a transaction while holding a lock on all admin rows, so the
// "never remove the last admin" rule cannot be raced.
async function withAdminLock(fn) {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        await conn.query("SELECT id FROM users WHERE role = 'admin' FOR UPDATE");
        const result = await fn(conn);
        await conn.commit();
        return result;
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
}
const countOtherAdmins = async (conn, id) => {
    const [rows] = await conn.query("SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND id <> ?", [id]);
    return rows[0].c;
};

app.put('/api/users/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    const parsed = V.validate(V.userUpdateSchema, req.body);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const u = parsed.data;
    try {
        const outcome = await withAdminLock(async (conn) => {
            const [rows] = await conn.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
            if (rows.length === 0) return 'missing';
            const current = rows[0];
            if (u.role && current.role === 'admin' && u.role !== 'admin' && (await countOtherAdmins(conn, current.id)) === 0) {
                return 'last-admin';
            }
            await conn.query('UPDATE users SET username = ?, email = ?, role = ? WHERE id = ?', [
                u.username ?? current.username, u.email ?? current.email, u.role ?? current.role, current.id,
            ]);
            return 'ok';
        });
        if (outcome === 'missing') return notFound(res, 'User');
        if (outcome === 'last-admin') return res.status(409).json({ message: 'Cannot remove the last administrator' });
        res.json({ message: 'User updated' });
    } catch (error) {
        handleError(res, error, 'user update');
    }
});

app.delete('/api/users/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    if (req.params.id === req.user.id) return res.status(409).json({ message: 'You cannot delete your own account' });
    try {
        const outcome = await withAdminLock(async (conn) => {
            const [rows] = await conn.query('SELECT role FROM users WHERE id = ?', [req.params.id]);
            if (rows.length === 0) return 'missing';
            if (rows[0].role === 'admin' && (await countOtherAdmins(conn, req.params.id)) === 0) return 'last-admin';
            await conn.query('DELETE FROM users WHERE id = ?', [req.params.id]);
            return 'ok';
        });
        if (outcome === 'missing') return notFound(res, 'User');
        if (outcome === 'last-admin') return res.status(409).json({ message: 'Cannot delete the last administrator' });
        res.json({ message: 'User deleted' });
    } catch (error) {
        handleError(res, error, 'user delete');
    }
});

// ── News Routes ──
app.get('/api/news', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM news ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) { handleError(res, error, 'news list'); }
});

app.get('/api/news/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM news WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return notFound(res, 'News');
        res.json(rows[0]);
    } catch (error) { handleError(res, error, 'news get'); }
});

app.post('/api/news', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const parsed = V.validate(V.newsSchema, req.body, V.normalizeNews);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const d = parsed.data;
    try {
        await pool.query(
            'INSERT INTO news (id, title, title_am, description, description_am, content, content_am, author, author_am, date, category, tag, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [d.id || V.newId('NEWS'), d.title, n(d.titleAm), n(d.description), n(d.descriptionAm), n(d.content), n(d.contentAm), n(d.author), n(d.authorAm), n(d.date), n(d.category), n(d.tag), n(d.imageUrl)]
        );
        res.status(201).json({ message: 'News created' });
    } catch (error) { handleError(res, error, 'news create'); }
});

app.put('/api/news/:id', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const parsed = V.validate(V.newsSchema, req.body, V.normalizeNews);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const d = parsed.data;
    try {
        const [result] = await pool.query(
            'UPDATE news SET title=?, title_am=?, description=?, description_am=?, content=?, content_am=?, author=?, author_am=?, date=?, category=?, tag=?, image_url=? WHERE id=?',
            [d.title, n(d.titleAm), n(d.description), n(d.descriptionAm), n(d.content), n(d.contentAm), n(d.author), n(d.authorAm), n(d.date), n(d.category), n(d.tag), n(d.imageUrl), req.params.id]
        );
        if (result.affectedRows === 0) return notFound(res, 'News');
        res.json({ message: 'News updated' });
    } catch (error) { handleError(res, error, 'news update'); }
});

app.delete('/api/news/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM news WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return notFound(res, 'News');
        res.json({ message: 'News deleted' });
    } catch (error) { handleError(res, error, 'news delete'); }
});

// ── Services Routes ──
app.get('/api/services', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM services ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) { handleError(res, error, 'services list'); }
});

app.get('/api/services/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM services WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return notFound(res, 'Service');
        res.json(rows[0]);
    } catch (error) { handleError(res, error, 'service get'); }
});

app.post('/api/services', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const parsed = V.validate(V.serviceSchema, req.body, V.normalizeService);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const d = parsed.data;
    try {
        await pool.query(
            'INSERT INTO services (id, title, title_am, description, description_am, category, tag, image_url, details, details_am) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [d.id || V.newId('SVC'), d.title, n(d.titleAm), n(d.description), n(d.descriptionAm), n(d.category), n(d.tag), n(d.imageUrl), n(d.details), n(d.detailsAm)]
        );
        res.status(201).json({ message: 'Service created' });
    } catch (error) { handleError(res, error, 'service create'); }
});

app.put('/api/services/:id', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const parsed = V.validate(V.serviceSchema, req.body, V.normalizeService);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const d = parsed.data;
    try {
        const [result] = await pool.query(
            'UPDATE services SET title=?, title_am=?, description=?, description_am=?, category=?, tag=?, image_url=?, details=?, details_am=? WHERE id=?',
            [d.title, n(d.titleAm), n(d.description), n(d.descriptionAm), n(d.category), n(d.tag), n(d.imageUrl), n(d.details), n(d.detailsAm), req.params.id]
        );
        if (result.affectedRows === 0) return notFound(res, 'Service');
        res.json({ message: 'Service updated' });
    } catch (error) { handleError(res, error, 'service update'); }
});

app.delete('/api/services/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM services WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return notFound(res, 'Service');
        res.json({ message: 'Service deleted' });
    } catch (error) { handleError(res, error, 'service delete'); }
});

// ── Gallery Routes ──
app.get('/api/gallery', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM gallery ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) { handleError(res, error, 'gallery list'); }
});

app.post('/api/gallery', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const parsed = V.validate(V.gallerySchema, req.body, V.normalizeGallery);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const d = parsed.data;
    try {
        await pool.query(
            'INSERT INTO gallery (id, title, title_am, description, description_am, date, category, location, location_am, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [d.id || V.newId('GAL'), d.title, n(d.titleAm), n(d.description), n(d.descriptionAm), n(d.date), n(d.category), n(d.location), n(d.locationAm), n(d.imageUrl)]
        );
        res.status(201).json({ message: 'Gallery item created' });
    } catch (error) { handleError(res, error, 'gallery create'); }
});

app.put('/api/gallery/:id', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const parsed = V.validate(V.gallerySchema, req.body, V.normalizeGallery);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const d = parsed.data;
    try {
        const [result] = await pool.query(
            'UPDATE gallery SET title=?, title_am=?, description=?, description_am=?, date=?, category=?, location=?, location_am=?, image_url=? WHERE id=?',
            [d.title, n(d.titleAm), n(d.description), n(d.descriptionAm), n(d.date), n(d.category), n(d.location), n(d.locationAm), n(d.imageUrl), req.params.id]
        );
        if (result.affectedRows === 0) return notFound(res, 'Gallery item');
        res.json({ message: 'Gallery item updated' });
    } catch (error) { handleError(res, error, 'gallery update'); }
});

app.delete('/api/gallery/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM gallery WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return notFound(res, 'Gallery item');
        res.json({ message: 'Gallery item deleted' });
    } catch (error) { handleError(res, error, 'gallery delete'); }
});

// ── Resources Routes ──
app.get('/api/resources', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM resources ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) { handleError(res, error, 'resources list'); }
});

app.post('/api/resources', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const parsed = V.validate(V.resourceSchema, req.body);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const d = parsed.data;
    try {
        await pool.query(
            'INSERT INTO resources (id, title, title_am, type, size, date, url) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [d.id || V.newId('RES'), d.title, n(d.title_am), n(d.type), n(d.size), n(d.date), n(d.url)]
        );
        res.status(201).json({ message: 'Resource created' });
    } catch (error) { handleError(res, error, 'resource create'); }
});

app.put('/api/resources/:id', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const parsed = V.validate(V.resourceSchema, req.body);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const d = parsed.data;
    try {
        const [result] = await pool.query(
            'UPDATE resources SET title=?, title_am=?, type=?, size=?, date=?, url=? WHERE id=?',
            [d.title, n(d.title_am), n(d.type), n(d.size), n(d.date), n(d.url), req.params.id]
        );
        if (result.affectedRows === 0) return notFound(res, 'Resource');
        res.json({ message: 'Resource updated' });
    } catch (error) { handleError(res, error, 'resource update'); }
});

app.delete('/api/resources/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM resources WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return notFound(res, 'Resource');
        res.json({ message: 'Resource deleted' });
    } catch (error) { handleError(res, error, 'resource delete'); }
});

// ── Site Content (Home, Headers, etc.) ──
// Only keys in V.CONTENT_KEYS exist; each lists the roles allowed to write it.
// (The former `users_list` key is gone: users live in the `users` table, see /api/users.)
app.get('/api/content/:key', async (req, res) => {
    if (!Object.hasOwn(V.CONTENT_KEYS, req.params.key)) return notFound(res, 'Content');
    try {
        const [rows] = await pool.query('SELECT content_data FROM site_content WHERE content_key = ?', [req.params.key]);
        if (rows.length === 0) return notFound(res, 'Content');
        res.json(rows[0].content_data);
    } catch (error) { handleError(res, error, 'content get'); }
});

app.post('/api/content/:key', authenticateToken, async (req, res) => {
    const key = req.params.key;
    if (!Object.hasOwn(V.CONTENT_KEYS, key)) return notFound(res, 'Content');
    if (!V.CONTENT_KEYS[key].includes(req.user.role)) return res.status(403).json({ message: 'Permission denied' });
    if (!req.body || typeof req.body !== 'object') return badRequest(res, 'Content must be a JSON object or array');
    try {
        const contentData = JSON.stringify(req.body);
        await pool.query(
            'INSERT INTO site_content (content_key, content_data) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_data = ?',
            [key, contentData, contentData]
        );
        res.json({ message: 'Content updated' });
    } catch (error) { handleError(res, error, 'content update'); }
});

// ── Feedback Routes ──
app.get('/api/feedback', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM feedback ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) { handleError(res, error, 'feedback list'); }
});

app.post('/api/feedback', feedbackLimiter, async (req, res) => {
    const parsed = V.validate(V.feedbackSchema, req.body);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const f = parsed.data;
    try {
        await pool.query(
            'INSERT INTO feedback (id, name, email, message, rating) VALUES (?, ?, ?, ?, ?)',
            [V.newId('FB'), n(f.name), n(f.email), n(f.message), n(f.rating)] // id is always server-generated
        );
        res.status(201).json({ message: 'Feedback received' });
    } catch (error) { handleError(res, error, 'feedback create'); }
});

app.delete('/api/feedback/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM feedback WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return notFound(res, 'Feedback');
        res.json({ message: 'Feedback deleted' });
    } catch (error) { handleError(res, error, 'feedback delete'); }
});

// Unknown API routes
app.use('/api', (req, res) => {
    res.status(404).json({ message: 'API Route not found' });
});

// SPA fallback for client-side routes (not for API calls or real static-file requests)
const STATIC_FILE = /\.(js|mjs|css|map|png|jpe?g|gif|svg|webp|avif|ico|json|txt|xml|woff2?|ttf|otf|pdf|webmanifest)$/i;
app.use((req, res, next) => {
    if (req.method !== 'GET' || STATIC_FILE.test(req.path)) return next();
    const indexPath = path.resolve(distPath, 'index.html');
    if (fs.existsSync(indexPath)) return res.sendFile(indexPath);
    res.status(404).send('Frontend not found. Please run "npm run build" first.');
});

app.use(errorMiddleware);

if (require.main === module) {
    app.listen(config.port, async () => {
        console.log(`Server running on port ${config.port} (${config.isProduction ? 'production' : 'development'})`);
        try {
            await pool.query('SELECT 1');
            console.log('Database connection OK');
        } catch (error) {
            console.error('Database connection FAILED:', error.code || error.message);
        }
    });
}

module.exports = app;
