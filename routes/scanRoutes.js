const express = require('express');
const router = express.Router();
const db = require('../db');
const authenticate = require('../middlewares/authMiddleware');
const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const { Readable } = require('stream');

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/upload', authenticate, upload.single('scanImage'), async (req, res) => {
  if (req.user.role !== 'Technician') {
    return res.status(403).json({ success: false, error: 'Only technicians can upload scans' });
  }

  try {
    const { patientName, patientId, scanType, region } = req.body;

    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Scan image is required' });
    }

    // Upload to Cloudinary
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'oralvis_scans' },
      (error, result) => {
        if (error) return res.status(500).json({ success: false, error: error.message });

        const imageUrl = result.secure_url;
        const uploadDate = new Date().toISOString();

        // Save scan data to SQLite
        db.run(
          `INSERT INTO scans (patientName, patientId, scanType, region, imageUrl, uploadDate) VALUES (?, ?, ?, ?, ?, ?)`,
          [patientName, patientId, scanType, region, imageUrl, uploadDate],
          function(err) {
            if (err) return res.status(500).json({ success: false, error: err.message });
            res.json({ success: true, message: 'Scan uploaded', scanId: this.lastID, imageUrl });
          }
        );
      }
    );

    // Convert buffer to readable stream
    const bufferStream = new Readable();
    bufferStream.push(req.file.buffer);
    bufferStream.push(null);
    bufferStream.pipe(stream);

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
