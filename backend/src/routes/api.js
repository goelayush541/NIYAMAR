import express from 'express';
import multer from 'multer';
import { UploadController } from '../controllers/uploadController.js';
import { AnalysisController } from '../controllers/analysisController.js';
import { uploadValidation, analysisValidation } from '../middleware/validation.js';
import { uploadLimiter, analysisLimiter } from '../middleware/rateLimiter.js';
import { errorHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Configure multer
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, 
    files: 1
  }
});

// Routes
router.post('/upload', 
  uploadLimiter,
  upload.single('pdf'),
  uploadValidation,
  UploadController.uploadPDF
);

router.post('/analyze',
  analysisLimiter,
  analysisValidation,
  AnalysisController.analyzeDocument
);

router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'PDF Rule Checker API',
    version: '1.0.0'
  });
});

// Error handling middleware
router.use(errorHandler);

export default router;