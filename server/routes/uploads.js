// Authenticated file upload. Files are validated by content, renamed to random names and stored
// outside the build folder. The response is a URL that is saved in the content instead of base64.
const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const config = require('../config');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { uploadLimiter, handleError } = require('../security');
const { classify } = require('../media');

const router = express.Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: config.maxDocumentBytes, files: 1, fields: 0 },
});

router.post('/', authenticateToken, authorizeRoles('admin', 'editor'), uploadLimiter, (req, res) => {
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
            res.status(201).json({ url: `/uploads/${name}`, type: info.mime, size: req.file.size });
        } catch (error) { handleError(res, error, 'upload'); }
    });
});

module.exports = router;
