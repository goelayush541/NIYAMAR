import { useState, useCallback } from 'react';
import { apiService } from '../services/api.js';
import { ERROR_MESSAGES, VALIDATION } from '../utils/constants.js';

export function usePdfAnalysis() {
  const [state, setState] = useState({
    pdfFile: null,
    uploadedText: '',
    fullText: '',
    pageCount: 0,
    results: null,
    loading: false,
    error: '',
    metadata: null
  });

  const setError = useCallback((error) => {
    setState(prev => ({ ...prev, error, loading: false }));
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: '' }));
  }, []);

  const resetState = useCallback(() => {
    setState({
      pdfFile: null,
      uploadedText: '',
      fullText: '',
      pageCount: 0,
      results: null,
      loading: false,
      error: '',
      metadata: null
    });
  }, []);

  const validatePdfFile = useCallback((file) => {
    if (!file) {
      throw new Error('Please select a PDF file');
    }

    if (!VALIDATION.PDF.ALLOWED_TYPES.includes(file.type)) {
      throw new Error(ERROR_MESSAGES.PDF.INVALID_TYPE);
    }

    if (file.size > VALIDATION.PDF.MAX_SIZE) {
      throw new Error(ERROR_MESSAGES.PDF.TOO_LARGE);
    }

    return true;
  }, []);

  const validateRules = useCallback((rules) => {
    const validRules = rules.filter(rule => rule.trim().length > 0);
    
    if (validRules.length < VALIDATION.RULES.MIN_RULES) {
      throw new Error(ERROR_MESSAGES.RULES.MIN_REQUIRED);
    }

    if (validRules.length > VALIDATION.RULES.MAX_RULES) {
      throw new Error(ERROR_MESSAGES.RULES.MAX_EXCEEDED);
    }

    for (const rule of validRules) {
      if (rule.length < VALIDATION.RULES.MIN_LENGTH) {
        throw new Error(ERROR_MESSAGES.RULES.TOO_SHORT);
      }
      if (rule.length > VALIDATION.RULES.MAX_LENGTH) {
        throw new Error(ERROR_MESSAGES.RULES.TOO_LONG);
      }
    }

    return validRules;
  }, []);

  const uploadPdf = useCallback(async (file) => {
    try {
      validatePdfFile(file);
      
      setState(prev => ({ ...prev, loading: true, error: '' }));
      
      const response = await apiService.uploadPDF(file);
      
      setState(prev => ({
        ...prev,
        pdfFile: file,
        uploadedText: response.text,
        fullText: response.fullText,
        pageCount: response.pageCount,
        metadata: response.metadata,
        loading: false,
        error: ''
      }));

      return response;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  }, [validatePdfFile, setError]);

  const analyzeDocument = useCallback(async (rules) => {
    try {
      const validRules = validateRules(rules);
      
      if (!state.fullText) {
        throw new Error('Please upload a PDF file first');
      }

      setState(prev => ({ ...prev, loading: true, error: '' }));
      
      const response = await apiService.analyzeDocument(state.fullText, validRules);
      
      setState(prev => ({
        ...prev,
        results: response,
        loading: false,
        error: ''
      }));

      return response;
    } catch (error) {
      setError(error.message);
      throw error;
    }
  }, [state.fullText, validateRules, setError]);

  return {
    // State
    ...state,
    
    // Actions
    uploadPdf,
    analyzeDocument,
    setError,
    clearError,
    resetState,
    
    // Derived state
    hasPdf: !!state.pdfFile,
    hasResults: !!state.results,
    isValid: !!state.pdfFile && state.pageCount >= VALIDATION.PDF.MIN_PAGES && state.pageCount <= VALIDATION.PDF.MAX_PAGES
  };
}