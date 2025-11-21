import { VALIDATION, ERROR_MESSAGES } from './constants.js';

/**
 * Validation utilities for PDF Rule Checker
 */

/**
 * Validate PDF file
 * @param {File} file - PDF file to validate
 * @returns {Object} Validation result { isValid: boolean, errors: string[] }
 */
export const validatePdfFile = (file) => {
  const errors = [];

  if (!file) {
    errors.push(ERROR_MESSAGES.PDF.INVALID_TYPE);
    return { isValid: false, errors };
  }

  // Check file type
  if (!VALIDATION.PDF.ALLOWED_TYPES.includes(file.type)) {
    errors.push(ERROR_MESSAGES.PDF.INVALID_TYPE);
  }

  // Check file size
  if (file.size > VALIDATION.PDF.MAX_SIZE) {
    errors.push(ERROR_MESSAGES.PDF.TOO_LARGE);
  }

  // Check file name
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    errors.push(ERROR_MESSAGES.PDF.INVALID_TYPE);
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validate rule text
 * @param {string} rule - Rule text to validate
 * @param {number} index - Rule index (for error messages)
 * @returns {Object} Validation result { isValid: boolean, error: string }
 */
export const validateRule = (rule, index = 0) => {
  if (!rule || rule.trim().length === 0) {
    return { isValid: false, error: 'Rule cannot be empty' };
  }

  if (rule.trim().length < VALIDATION.RULES.MIN_LENGTH) {
    return { 
      isValid: false, 
      error: ERROR_MESSAGES.RULES.TOO_SHORT 
    };
  }

  if (rule.length > VALIDATION.RULES.MAX_LENGTH) {
    return { 
      isValid: false, 
      error: ERROR_MESSAGES.RULES.TOO_LONG 
    };
  }

  // Check for common rule patterns
  const hasRequirementWord = /must|should|shall|require|need|has to|have to/i.test(rule);
  if (!hasRequirementWord) {
    return {
      isValid: true, // Still valid but warn
      warning: 'Consider using words like "must", "should", or "shall" for clearer rules'
    };
  }

  return { isValid: true };
};

/**
 * Validate all rules array
 * @param {string[]} rules - Array of rules
 * @returns {Object} Validation result { isValid: boolean, errors: Object, validRules: string[] }
 */
export const validateAllRules = (rules) => {
  const errors = {};
  const validRules = rules.filter(rule => rule.trim().length > 0);

  // Check minimum rules
  if (validRules.length < VALIDATION.RULES.MIN_RULES) {
    return {
      isValid: false,
      errors: { _general: ERROR_MESSAGES.RULES.MIN_REQUIRED },
      validRules: []
    };
  }

  // Check maximum rules
  if (validRules.length > VALIDATION.RULES.MAX_RULES) {
    return {
      isValid: false,
      errors: { _general: ERROR_MESSAGES.RULES.MAX_EXCEEDED },
      validRules: []
    };
  }

  // Validate each rule
  validRules.forEach((rule, index) => {
    const validation = validateRule(rule, index);
    if (!validation.isValid) {
      errors[index] = validation.error;
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    validRules
  };
};

/**
 * Validate page count
 * @param {number} pageCount - Number of pages
 * @returns {Object} Validation result { isValid: boolean, error: string }
 */
export const validatePageCount = (pageCount) => {
  if (pageCount < VALIDATION.PDF.MIN_PAGES || pageCount > VALIDATION.PDF.MAX_PAGES) {
    return {
      isValid: false,
      error: ERROR_MESSAGES.PDF.INVALID_PAGES
    };
  }
  return { isValid: true };
};

/**
 * Sanitize rule text
 * @param {string} rule - Rule text to sanitize
 * @returns {string} Sanitized rule text
 */
export const sanitizeRule = (rule) => {
  return rule
    .trim()
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .replace(/[^\w\s.,!?;:()-]/g, '') // Remove special characters except basic punctuation
    .substring(0, VALIDATION.RULES.MAX_LENGTH); // Enforce max length
};

/**
 * Parse rule requirements
 * @param {string} rule - Rule text
 * @returns {Object} Parsed rule components
 */
export const parseRuleRequirements = (rule) => {
  const lowerRule = rule.toLowerCase();
  
  return {
    requiresDate: /\b(date|time|year|month|day|deadline|schedule)\b/i.test(rule),
    requiresPerson: /\b(who|person|individual|team|department|responsible|accountable)\b/i.test(rule),
    requiresDefinition: /\b(define|definition|term|meaning|explain)\b/i.test(rule),
    requiresList: /\b(list|enumeration|bulletin|items|points)\b/i.test(rule),
    requiresPurpose: /\b(purpose|objective|goal|aim|intent|reason)\b/i.test(rule),
    requiresNumber: /\b(number|amount|quantity|count|total)\b/i.test(rule),
    requiresCondition: /\b(if|when|unless|provided that|in case)\b/i.test(rule),
    isMandatory: /\b(must|shall|required|mandatory)\b/i.test(rule),
    isRecommended: /\b(should|recommended|preferred)\b/i.test(rule),
    isProhibited: /\b(must not|shall not|prohibited|forbidden)\b/i.test(rule)
  };
};

/**
 * Generate rule suggestions based on document content
 * @param {string} documentText - Document text to analyze
 * @returns {string[]} Suggested rules
 */
export const generateRuleSuggestions = (documentText) => {
  const suggestions = [];
  const text = documentText.toLowerCase();

  // Analyze document content and suggest relevant rules
  if (text.includes('purpose') || text.includes('objective')) {
    suggestions.push('The document must clearly state its purpose or objectives');
  }

  if (text.match(/\b\d{1,2}\/\d{1,2}\/\d{4}\b/) || text.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i)) {
    suggestions.push('The document must reference specific dates or timelines');
  }

  if (text.includes('defined') || text.includes('definition')) {
    suggestions.push('The document must define key terms used throughout');
  }

  if (text.includes('responsible') || text.includes('accountable')) {
    suggestions.push('The document must specify who is responsible for implementation');
  }

  if (text.includes('requirement') || text.includes('must') || text.includes('shall')) {
    suggestions.push('The document must list all requirements clearly');
  }

  if (text.includes('section') || text.includes('chapter') || text.includes('article')) {
    suggestions.push('The document must have a clear organizational structure');
  }

  // Add generic useful rules
  suggestions.push(
    'The document must include contact information for questions',
    'The document must reference applicable laws or regulations',
    'The document must specify the scope of application',
    'The document must include revision or version information'
  );

  return suggestions.slice(0, 8); // Return top 8 suggestions
};

export default {
  validatePdfFile,
  validateRule,
  validateAllRules,
  validatePageCount,
  sanitizeRule,
  parseRuleRequirements,
  generateRuleSuggestions
};