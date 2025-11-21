/**
 * Backend utility functions for PDF Rule Checker
 */

/**
 * Generate a unique request ID for tracking
 * @returns {string} Unique request ID
 */
export const generateRequestId = () => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `req_${timestamp}_${random}`;
};

/**
 * Sanitize filename to prevent path traversal
 * @param {string} filename - Original filename
 * @returns {string} Sanitized filename
 */
export const sanitizeFilename = (filename) => {
  return filename
    .replace(/[^a-zA-Z0-9.\-_]/g, '_')
    .replace(/\.{2,}/g, '.')
    .substring(0, 255);
};

/**
 * Validate text content for analysis
 * @param {string} text - Text to validate
 * @returns {Object} Validation result { isValid: boolean, error: string }
 */
export const validateTextContent = (text) => {
  if (!text || typeof text !== 'string') {
    return { isValid: false, error: 'Text content is required' };
  }

  if (text.trim().length < 50) {
    return { isValid: false, error: 'Text content is too short for meaningful analysis' };
  }

  if (text.length > 50000) {
    return { isValid: false, error: 'Text content exceeds maximum length' };
  }

  // Check if text contains meaningful content (not just special characters)
  const wordCount = text.trim().split(/\s+/).length;
  if (wordCount < 10) {
    return { isValid: false, error: 'Text does not contain enough meaningful content' };
  }

  return { isValid: true };
};

/**
 * Calculate processing time
 * @param {number} startTime - Start time in milliseconds
 * @returns {number} Processing time in milliseconds
 */
export const calculateProcessingTime = (startTime) => {
  return Date.now() - startTime;
};

/**
 * Format processing time for logging
 * @param {number} ms - Time in milliseconds
 * @returns {string} Formatted time string
 */
export const formatProcessingTime = (ms) => {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

/**
 * Parse LLM response and extract JSON
 * @param {string} content - LLM response content
 * @returns {Object} Parsed JSON object
 */
export const parseLLMResponse = (content) => {
  try {
    // Try to parse directly first
    return JSON.parse(content);
  } catch (firstError) {
    try {
      // Extract JSON from code blocks or text
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Try to fix common JSON issues
      const fixedContent = content
        .replace(/(\w+):/g, '"$1":') // Add quotes to keys
        .replace(/'/g, '"') // Replace single quotes with double quotes
        .replace(/,\s*}/g, '}') // Remove trailing commas
        .replace(/,\s*]/g, ']'); // Remove trailing commas in arrays
      
      return JSON.parse(fixedContent);
    } catch (secondError) {
      throw new Error(`Failed to parse LLM response: ${secondError.message}`);
    }
  }
};

/**
 * Validate analysis results structure
 * @param {Object} results - Analysis results to validate
 * @param {string[]} rules - Original rules array
 * @returns {Object} Validation result { isValid: boolean, error: string }
 */
export const validateAnalysisResults = (results, rules) => {
  if (!results || typeof results !== 'object') {
    return { isValid: false, error: 'Results must be an object' };
  }

  if (!Array.isArray(results.results)) {
    return { isValid: false, error: 'Results must contain a results array' };
  }

  if (results.results.length !== rules.length) {
    return { 
      isValid: false, 
      error: `Results length (${results.results.length}) does not match rules length (${rules.length})` 
    };
  }

  for (let i = 0; i < results.results.length; i++) {
    const result = results.results[i];
    
    if (!result.rule || result.rule !== rules[i]) {
      return { isValid: false, error: `Rule mismatch at index ${i}` };
    }

    if (!result.status || !['pass', 'fail'].includes(result.status.toLowerCase())) {
      return { isValid: false, error: `Invalid status at index ${i}: ${result.status}` };
    }

    if (typeof result.confidence !== 'number' || result.confidence < 0 || result.confidence > 100) {
      return { isValid: false, error: `Invalid confidence at index ${i}: ${result.confidence}` };
    }

    if (!result.evidence || typeof result.evidence !== 'string') {
      return { isValid: false, error: `Missing evidence at index ${i}` };
    }

    if (!result.reasoning || typeof result.reasoning !== 'string') {
      return { isValid: false, error: `Missing reasoning at index ${i}` };
    }
  }

  return { isValid: true };
};

/**
 * Generate fallback analysis results
 * @param {string[]} rules - Rules array
 * @param {string} errorMessage - Error message for reasoning
 * @returns {Object} Fallback results
 */
export const generateFallbackResults = (rules, errorMessage = 'Analysis failed') => {
  return {
    results: rules.map(rule => ({
      rule,
      status: 'fail',
      evidence: 'No evidence available',
      reasoning: errorMessage,
      confidence: 0
    })),
    metadata: {
      analyzedAt: new Date().toISOString(),
      rulesCount: rules.length,
      documentLength: 0,
      fallback: true,
      error: errorMessage
    }
  };
};

/**
 * Log analysis request for monitoring
 * @param {string} requestId - Unique request ID
 * @param {Object} metadata - Request metadata
 * @param {number} processingTime - Processing time in ms
 * @param {string} status - Request status
 */
export const logAnalysisRequest = (requestId, metadata, processingTime, status = 'completed') => {
  const logEntry = {
    requestId,
    timestamp: new Date().toISOString(),
    status,
    processingTime: `${processingTime}ms`,
    rulesCount: metadata.rulesCount,
    documentLength: metadata.documentLength,
    pageCount: metadata.pageCount,
    ...metadata
  };

  console.log('ANALYSIS_REQUEST:', JSON.stringify(logEntry));
};

/**
 * Rate limit key generator for IP-based limiting
 * @param {Object} req - Express request object
 * @returns {string} Rate limit key
 */
export const rateLimitKeyGenerator = (req) => {
  return req.ip || req.connection.remoteAddress;
};

/**
 * Validate environment configuration
 * @returns {Object} Validation result { isValid: boolean, errors: string[] }
 */
export const validateEnvironment = () => {
  const errors = [];

  if (!process.env.OPENAI_API_KEY && !process.env.ANTHROPIC_API_KEY) {
    errors.push('Either OPENAI_API_KEY or ANTHROPIC_API_KEY must be set');
  }

  if (process.env.LLM_PROVIDER && !['openai', 'anthropic'].includes(process.env.LLM_PROVIDER)) {
    errors.push('LLM_PROVIDER must be either "openai" or "anthropic"');
  }

  if (!process.env.NODE_ENV) {
    errors.push('NODE_ENV must be set');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Sleep for specified milliseconds
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise} Promise that resolves after delay
 */
export const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Generate random string of specified length
 * @param {number} length - Length of random string
 * @returns {string} Random string
 */
export const generateRandomString = (length = 8) => {
  return Math.random().toString(36).substring(2, 2 + length);
};

export default {
  generateRequestId,
  sanitizeFilename,
  validateTextContent,
  calculateProcessingTime,
  formatProcessingTime,
  parseLLMResponse,
  validateAnalysisResults,
  generateFallbackResults,
  logAnalysisRequest,
  rateLimitKeyGenerator,
  validateEnvironment,
  sleep,
  generateRandomString
};