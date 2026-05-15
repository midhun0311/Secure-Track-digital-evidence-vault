const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const evidenceController = require('../controllers/evidenceController');
const { verifyToken, requireClearance } = require('../middleware/auth');

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ 
  storage: storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE_MB || '50') * 1024 * 1024 }
});

router.post('/', verifyToken, requireClearance(2), upload.single('file'), evidenceController.uploadEvidence);
router.get('/:id', verifyToken, evidenceController.getEvidence);
router.get('/verify/:id', verifyToken, evidenceController.verifyIntegrity);
router.get('/export/:id', verifyToken, requireClearance(4), evidenceController.exportEvidence);

module.exports = router;
