import request from 'supertest';
import express from 'express';
import multer from 'multer';
import { UploadController } from '../src/controllers/uploadController.js';
import { uploadValidation } from '../src/middleware/validation.js';
import { errorHandler } from '../src/middleware/errorHandler.js';

// Mock PDF service
jest.mock('../src/services/pdfService.js', () => ({
  PDFService: {
    extractText: jest.fn().mockResolvedValue({
      text: 'Mock PDF text content for testing purposes.',
      pageCount: 5,
      info: { Title: 'Test Document' }
    }),
    validatePDFBuffer: jest.fn().mockReturnValue(true)
  }
}));

const app = express();
const storage = multer.memoryStorage();
const upload = multer({ storage });

app.use(express.json());
app.post('/upload', upload.single('pdf'), uploadValidation, UploadController.uploadPDF);
app.use(errorHandler);

describe('Upload Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return 400 if no file is uploaded', async () => {
    const response = await request(app)
      .post('/upload')
      .expect(400);
    
    expect(response.body.error).toBe('No file uploaded');
    expect(response.body.message).toBe('Please select a PDF file to upload');
  });

  it('should return 400 if non-PDF file is uploaded', async () => {
    const response = await request(app)
      .post('/upload')
      .attach('pdf', Buffer.from('fake content'), { filename: 'test.txt', contentType: 'text/plain' })
      .expect(400);

    expect(response.body.error).toBe('Invalid file type');
  });

  it('should successfully process a valid PDF upload', async () => {
    // Create a mock PDF buffer (minimal valid PDF structure)
    const mockPDFBuffer = Buffer.from('%PDF-1.4 fake pdf content');

    const response = await request(app)
      .post('/upload')
      .attach('pdf', mockPDFBuffer, { filename: 'test.pdf', contentType: 'application/pdf' })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.pageCount).toBe(5);
    expect(response.body.text).toBeDefined();
    expect(response.body.metadata).toBeDefined();
  });

  it('should handle PDF processing errors', async () => {
    const { PDFService } = require('../src/services/pdfService.js');
    PDFService.extractText.mockRejectedValueOnce(new Error('Invalid PDF format'));

    const mockPDFBuffer = Buffer.from('%PDF-1.4 fake pdf content');

    const response = await request(app)
      .post('/upload')
      .attach('pdf', mockPDFBuffer, { filename: 'test.pdf', contentType: 'application/pdf' })
      .expect(400);

    expect(response.body.error).toContain('Invalid PDF');
  });
});