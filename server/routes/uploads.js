// Authenticated file upload. Files are validated by content, renamed to random names and stored
// outside the build folder. The response is a URL that is saved in the content instead of base64.
const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const config = require('../config');
const pool = require('../db');
const { authenticateToken, requirePermission } = require('../middleware/auth');
const { audit } = require('../audit');
const { logger } = require('../logger');
const { uploadLimiter, handleError } = require('../security');
const { classify } = require('../media');

const router = express.Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: config.maxDocumentBytes, files: 1, fields: 0 },
});

router.post('/', authenticateToken, requirePermission('media.upload'), uploadLimiter, (req, res) => {
    upload.single('file')(req, res, async (err) => {
        if (err) {
            if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'File is too large' });
            return res.status(400).json({ message: 'Upload failed' });
        }
        if (!req.file) return res.status(400).json({ message: 'No file received' });
        const info = classify(req.file.buffer, req.file.originalname);
        if (!info) return res.status(415).json({ message: 'Unsupported file type. Allowed: images (PNG, JPEG, GIF, WebP), PDF, Word, Excel, PowerPoint, ZIP' });
        if (info.kind === 'image' && req.file.size > config.maxImageBytes) {
            return res.status(413).json({ message: 'Image is too large (maximum 5 MB)' });
        }
        try {
            await fs.promises.mkdir(config.uploadDir, { recursive: true });
            const name = `${crypto.randomBytes(16).toString('hex')}.${info.type}`;
            await fs.promises.writeFile(path.join(config.uploadDir, name), req.file.buffer, { flag: 'wx' });
            const url = `/uploads/${name}`;
            try {
                await pool.query('INSERT INTO media (id, url, original_name, mime, kind, size, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [`MED-${crypto.randomUUID()}`.slice(0, 50), url, String(req.file.originalname || '').slice(0, 255), info.mime, info.kind, req.file.size, req.user.username]);
            } catch (e) { logger.error({ code: e.code }, 'upload could not be registered in the media library'); } // before migration 003
            await audit(req, 'media.upload', 'media', name, `${info.mime}, ${req.file.size} bytes`);
            res.status(201).json({ url, type: info.mime, size: req.file.size });
        } catch (error) { handleError(res, error, 'upload'); }
    });
});

module.exports = router;
