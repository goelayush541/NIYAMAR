export const VALIDATION = {
  PDF: {
    MAX_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_TYPES: ['application/pdf'],
    MIN_PAGES: 2,
    MAX_PAGES: 10
  },
  RULES: {
    MIN_LENGTH: 5,
    MAX_LENGTH: 500,
    MIN_RULES: 1,
    MAX_RULES: 5
  }
};

export const ERROR_MESSAGES = {
  PDF: {
    INVALID_TYPE: 'Please upload a PDF file',
    TOO_LARGE: 'PDF file size must be less than 10MB',
    INVALID_PAGES: `PDF must have between ${VALIDATION.PDF.MIN_PAGES}-${VALIDATION.PDF.MAX_PAGES} pages`,
    NO_TEXT: 'PDF does not contain sufficient text for analysis'
  },
  RULES: {
    TOO_SHORT: `Rules must be at least ${VALIDATION.RULES.MIN_LENGTH} characters long`,
    TOO_LONG: `Rules must be less than ${VALIDATION.RULES.MAX_LENGTH} characters`,
    MIN_REQUIRED: `At least ${VALIDATION.RULES.MIN_RULES} rule is required`,
    MAX_EXCEEDED: `Maximum ${VALIDATION.RULES.MAX_RULES} rules allowed`
  },
  NETWORK: {
    UPLOAD_FAILED: 'Failed to upload PDF file',
    ANALYSIS_FAILED: 'Document analysis failed',
    NETWORK_ERROR: 'Network connection error',
    SERVER_ERROR: 'Server is temporarily unavailable'
  }
};

export const EXAMPLE_RULES = [
  "The document must have a purpose section.",
  "The document must mention at least one date.",
  "The document must define at least one term.",
  "The document must mention who is responsible.",
  "The document must list any requirements."
];