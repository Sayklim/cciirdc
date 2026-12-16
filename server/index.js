const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Simple Logger
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Serve static files from the Vite build directory
const distPath = path.resolve(__dirname, 'dist');
console.log('--- DEPLOYMENT DIAGNOSTICS ---');
console.log('Current Directory (__dirname):', __dirname);
console.log('Static Assets Path (distPath):', distPath);
console.log('------------------------------');

app.use(express.static(distPath));

const JWT_SECRET = process.env.JWT_SECRET || 'meirdc_fallback_secret_2026';

// ── Authentication Middleware ──
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Access token required' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid or expired token' });
        req.user = user;
        next();
    });
};

// Middleware to check for specific roles
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Permission denied' });
        }
        next();
    };
};

// ── Authentication ──

app.post('/api/auth/login', async (req, res) => {
    const { username, passwordHash } = req.body; 
    try {
        if (!username || !passwordHash) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
        if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });

        const user = rows[0];
        
        // Safety: check if password_hash exists and is valid
        if (!user.password_hash || user.password_hash === 'hashed_placeholder') {
            return res.status(401).json({ message: 'Account not initialized. Please contact admin.' });
        }

        const isValid = await bcrypt.compare(passwordHash, user.password_hash);

        if (!isValid) return res.status(401).json({ message: 'Invalid credentials' });

        // Generate real JWT
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({ 
            user: { id: user.id, username: user.username, role: user.role, email: user.email },
            token 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/auth/set_password', authenticateToken, async (req, res) => {
    const { userId, hash } = req.body; // 'hash' is new raw password to be hashed on server
    
    // Safety: Users can only change their own password unless they are admin
    if (req.user.id !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Unauthorized password change' });
    }

    try {
        const salt = await bcrypt.genSalt(10);
        const serverHash = await bcrypt.hash(hash, salt);
        await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [serverHash, userId]);
        res.json({ message: 'Security key updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ── News Routes ──

app.get('/api/news', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM news ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        console.error('--- API ERROR (/api/news) ---');
        console.error(error);
        res.status(500).json({ 
            error: error.message || "Unknown Database Error",
            code: error.code,
            errno: error.errno,
            sqlState: error.sqlState
        });
    }
});

app.get('/api/news/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM news WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'News not found' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/news', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const n = req.body;
    try {
        await pool.query(
            'INSERT INTO news (id, title, title_am, description, description_am, content, content_am, author, author_am, date, category, tag, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [n.id, n.title, n.titleAm, n.description, n.descriptionAm, n.content, n.contentAm, n.author, n.authorAm, n.date, n.category, n.tag, n.imageUrl]
        );
        res.status(201).json({ message: 'News created' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/news/:id', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const n = req.body;
    try {
        await pool.query(
            'UPDATE news SET title=?, title_am=?, description=?, description_am=?, content=?, content_am=?, author=?, author_am=?, date=?, category=?, tag=?, image_url=? WHERE id=?',
            [n.title, n.titleAm, n.description, n.descriptionAm, n.content, n.contentAm, n.author, n.authorAm, n.date, n.category, n.tag, n.imageUrl, req.params.id]
        );
        res.json({ message: 'News updated' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/news/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        await pool.query('DELETE FROM news WHERE id = ?', [req.params.id]);
        res.json({ message: 'News deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ── Services Routes ──

app.get('/api/services', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM services ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/services/:id', async (req, res) => {
    console.log('Fetching service with ID:', req.params.id);
    try {
        const [rows] = await pool.query('SELECT * FROM services WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Service not found' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/services', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const s = req.body;
    try {
        await pool.query(
            'INSERT INTO services (id, title, title_am, description, description_am, category, tag, image_url, details, details_am) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [s.id, s.title, s.titleAm || s.title_am, s.description, s.descriptionAm || s.description_am, s.category, s.tag, s.imageUrl || s.image_url, s.details, s.detailsAm || s.details_am]
        );
        res.status(201).json({ message: 'Service created' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/services/:id', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const s = req.body;
    try {
        await pool.query(
            'UPDATE services SET title=?, title_am=?, description=?, description_am=?, category=?, tag=?, image_url=?, details=?, details_am=? WHERE id=?',
            [s.title, s.titleAm || s.title_am, s.description, s.descriptionAm || s.description_am, s.category, s.tag, s.imageUrl || s.image_url, s.details, s.detailsAm || s.details_am, req.params.id]
        );
        res.json({ message: 'Service updated' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/services/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        await pool.query('DELETE FROM services WHERE id = ?', [req.params.id]);
        res.json({ message: 'Service deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ── Gallery Routes ──

app.get('/api/gallery', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM gallery ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/gallery', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const g = req.body;
    try {
        await pool.query(
            'INSERT INTO gallery (id, title, title_am, description, description_am, date, category, location, location_am, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [g.id, g.title, g.titleAm || g.title_am, g.description, g.descriptionAm || g.description_am, g.date, g.category, g.location, g.locationAm || g.location_am, g.imageUrl || g.image_url]
        );
        res.status(201).json({ message: 'Gallery item created' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/gallery/:id', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const g = req.body;
    try {
        await pool.query(
            'UPDATE gallery SET title=?, title_am=?, description=?, description_am=?, date=?, category=?, location=?, location_am=?, image_url=? WHERE id=?',
            [g.title, g.titleAm || g.title_am, g.description, g.descriptionAm || g.description_am, g.date, g.category, g.location, g.locationAm || g.location_am, g.imageUrl || g.image_url, req.params.id]
        );
        res.json({ message: 'Gallery item updated' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/gallery/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        await pool.query('DELETE FROM gallery WHERE id = ?', [req.params.id]);
        res.json({ message: 'Gallery item deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ── Resources Routes ──

app.get('/api/resources', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM resources ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/resources', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const r = req.body;
    try {
        await pool.query(
            'INSERT INTO resources (id, title, title_am, type, size, date, url) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [r.id, r.title, r.title_am, r.type, r.size, r.date, r.url]
        );
        res.status(201).json({ message: 'Resource created' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/resources/:id', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    const r = req.body;
    try {
        await pool.query(
            'UPDATE resources SET title=?, title_am=?, type=?, size=?, date=?, url=? WHERE id=?',
            [r.title, r.title_am, r.type, r.size, r.date, r.url, req.params.id]
        );
        res.json({ message: 'Resource updated' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/resources/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        await pool.query('DELETE FROM resources WHERE id = ?', [req.params.id]);
        res.json({ message: 'Resource deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ── Site Content (Home, Headers, etc.) ──

app.get('/api/content/:key', async (req, res) => {
    const sensitiveKeys = ['users_list'];
    
    // If it's a sensitive key, require authentication
    if (sensitiveKeys.includes(req.params.key)) {
        return authenticateToken(req, res, () => {
            return authorizeRoles('admin')(req, res, async () => {
                try {
                    const [rows] = await pool.query('SELECT content_data FROM site_content WHERE content_key = ?', [req.params.key]);
                    if (rows.length === 0) return res.status(404).json({ message: 'Content not found' });
                    res.json(rows[0].content_data);
                } catch (error) {
                    res.status(500).json({ error: error.message });
                }
            });
        });
    }

    try {
        const [rows] = await pool.query('SELECT content_data FROM site_content WHERE content_key = ?', [req.params.key]);
        if (rows.length === 0) return res.status(404).json({ message: 'Content not found' });
        res.json(rows[0].content_data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/content/:key', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    try {
        const contentData = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
        await pool.query(
            'INSERT INTO site_content (content_key, content_data) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_data = ?',
            [req.params.key, contentData, contentData]
        );
        res.json({ message: 'Content updated' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ── Feedback Routes ──

app.get('/api/feedback', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM feedback ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/feedback', async (req, res) => {
    const f = req.body;
    try {
        await pool.query(
            'INSERT INTO feedback (id, name, email, message, rating) VALUES (?, ?, ?, ?, ?)',
            [f.id, f.name, f.email, f.message, f.rating]
        );
        res.status(201).json({ message: 'Feedback received' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/feedback/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        await pool.query('DELETE FROM feedback WHERE id = ?', [req.params.id]);
        res.json({ message: 'Feedback deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Catch-all route to serve index.html for client-side routing
app.use((req, res, next) => {
    // If it's an API request or has an extension (like .js, .css, .png), don't serve index.html
    if (req.path.startsWith('/api') || req.path.includes('.')) {
        return next();
    }
    
    const indexPath = path.resolve(__dirname, 'dist', 'index.html');
    
    // Safety check: verify file exists
    const fs = require('fs');
    if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
    } else {
        res.status(404).send('Frontend not found. Please run "npm run build" first.');
    }
});

// If an API route wasn't found above
app.use('/api', (req, res) => {
    res.status(404).json({ message: 'API Route not found' });
});

app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);
    
    // Database Connection Test
    try {
        const [rows] = await pool.query('SELECT 1 + 1 AS result');
        console.log('--- DATABASE STATUS ---');
        console.log('✅ Connection Successful!');
        console.log('Connected to:', process.env.DB_NAME, 'on', process.env.DB_HOST);
        // Table Diagnostic
        const [tables] = await pool.query('SHOW TABLES');
        console.log('--- TABLES FOUND ---');
        console.table(tables.map(t => Object.values(t)[0]));
        console.log('-----------------------');
    } catch (error) {
        console.error('--- DATABASE ERROR ---');
        console.error('❌ Connection Failed!');
        console.error('Raw Error:', error);
        console.error('-----------------------');
    }
});
