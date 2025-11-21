import pdfParse from 'pdf-parse';

export class PDFService {
  static async extractText(buffer) {
    try {
      const data = await pdfParse(buffer);
      
      // Validate page count (2-10 pages)
      if (data.numpages < 2 || data.numpages > 10) {
        throw new Error(`PDF must have between 2-10 pages. Current: ${data.numpages} pages`);
      }

      // Validate text content
      if (!data.text || data.text.trim().length < 100) {
        throw new Error('PDF does not contain sufficient text for analysis');
      }

      return {
        text: data.text,
        pageCount: data.numpages,
        info: data.info
      };
    } catch (error) {
      if (error.message.includes('PDF')) {
        throw new Error('Invalid PDF format: Could not extract text from the PDF');
      }
      throw error;
    }
  }

  static validatePDFBuffer(buffer) {
    if (!buffer || buffer.length === 0) {
      throw new Error('PDF buffer is empty');
    }

    // Basic PDF signature validation
    const header = buffer.toString('utf8', 0, 8);
    if (!header.includes('%PDF')) {
      throw new Error('Invalid PDF file: Missing PDF signature');
    }

    const fileSizeInMB = buffer.length / (1024 * 1024);
    if (fileSizeInMB > 10) {
      throw new Error('PDF file size exceeds 10MB limit');
    }

    return true;
  }
}