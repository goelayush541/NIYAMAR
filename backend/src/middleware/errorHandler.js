export function errorHandler(err, req, res, next) {
  console.error('Error:', err);

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      error: 'File too large',
      message: 'File size must be less than 10MB'
    });
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({
      error: 'Too many files',
      message: 'Only one file allowed'
    });
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({
      error: 'Invalid file type',
      message: 'Only PDF files are allowed'
    });
  }

  // PDF parsing errors
  if (err.message.includes('PDF')) {
    return res.status(400).json({
      error: 'Invalid PDF',
      message: 'Could not process the PDF file'
    });
  }

  // LLM API errors
  if (err.message.includes('LLM') || err.message.includes('API')) {
    return res.status(502).json({
      error: 'Analysis service unavailable',
      message: 'The analysis service is currently unavailable. Please try again later.'
    });
  }

  // Default error
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
}