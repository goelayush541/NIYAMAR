import { PDFService } from '../services/pdfService.js';

export class UploadController {
  static async uploadPDF(req, res, next) {
    try {
      // Validate file buffer
      PDFService.validatePDFBuffer(req.file.buffer);

      // Extract text from PDF
      const { text, pageCount, info } = await PDFService.extractText(req.file.buffer);

      res.json({
        success: true,
        text: text.substring(0, 5000), 
        fullText: text, 
        pageCount,
        metadata: {
          fileName: req.file.originalname,
          fileSize: req.file.size,
          ...info
        },
        message: `PDF processed successfully (${pageCount} pages)`
      });
    } catch (error) {
      next(error);
    }
  }
}