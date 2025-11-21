import React, { useCallback, useEffect, useState } from 'react';
import { FileUpload } from './components/FileUpload.jsx';
import { RuleInput } from './components/RuleInput.jsx';
import { ResultsTable } from './components/ResultsTable.jsx';
import { LoadingSpinner } from './components/LoadingSpinner.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { usePdfAnalysis } from './hooks/usePdfAnalysis.js';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { VALIDATION } from './utils/constants.js';
import { apiService } from './services/api.js';
import './App.css';

function App() {
  const {
    pdfFile,
    uploadedText,
    pageCount,
    results,
    loading,
    error,
    metadata,
    uploadPdf,
    analyzeDocument,
    setError,
    clearError,
    resetState
  } = usePdfAnalysis();

  const [rules, setRules] = useLocalStorage('pdf-rules', ['', '', '']);
  const [apiStatus, setApiStatus] = useState('checking');

  // Check API health on component mount
  useEffect(() => {
    const checkApiHealth = async () => {
      try {
        await apiService.healthCheck();
        setApiStatus('healthy');
      } catch (err) {
        setApiStatus('unhealthy');
        console.warn('API health check failed:', err.message);
      }
    };

    checkApiHealth();
    // Check every 30 seconds
    const interval = setInterval(checkApiHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  // Validate rules
  const ruleErrors = {};
  rules.forEach((rule, index) => {
    if (rule.trim() && rule.trim().length < VALIDATION.RULES.MIN_LENGTH) {
      ruleErrors[index] = `Rule must be at least ${VALIDATION.RULES.MIN_LENGTH} characters`;
    } else if (rule.length > VALIDATION.RULES.MAX_LENGTH) {
      ruleErrors[index] = `Rule must be less than ${VALIDATION.RULES.MAX_LENGTH} characters`;
    }
  });

  const handleFileUpload = useCallback(async (file) => {
    try {
      clearError();
      await uploadPdf(file);
    } catch (error) {
      // Error is handled in the hook
      console.error('File upload error:', error);
    }
  }, [uploadPdf, clearError]);

  const handleAnalyze = useCallback(async () => {
    try {
      clearError();
      await analyzeDocument(rules);
    } catch (error) {
      // Error is handled in the hook
      console.error('Analysis error:', error);
    }
  }, [analyzeDocument, rules, clearError]);

  const handleAddRule = useCallback((initialValue = '') => {
    if (rules.length < VALIDATION.RULES.MAX_RULES) {
      setRules([...rules, initialValue]);
    }
  }, [rules, setRules]);

  const handleRemoveRule = useCallback((index) => {
    if (rules.length > 1) {
      const newRules = rules.filter((_, i) => i !== index);
      setRules(newRules);
    }
  }, [rules, setRules]);

  const handleReset = useCallback(() => {
    resetState();
    setRules(['', '', '']);
  }, [resetState, setRules]);

  const validRules = rules.filter(rule => rule.trim().length >= VALIDATION.RULES.MIN_LENGTH);
  
  // Enhanced validation with page count check
  const canAnalyze = pdfFile && 
                    pageCount >= VALIDATION.PDF.MIN_PAGES && 
                    pageCount <= VALIDATION.PDF.MAX_PAGES &&
                    validRules.length >= VALIDATION.RULES.MIN_RULES &&
                    apiStatus === 'healthy';

  const pageCountError = pdfFile && 
                        (pageCount < VALIDATION.PDF.MIN_PAGES || pageCount > VALIDATION.PDF.MAX_PAGES);

  // Clear error when component unmounts or when user interacts
  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  return (
    <ErrorBoundary>
      <div className="app">
        <header className="app-header">
          <div className="header-content">
            <h1>📋 PDF Rule Checker</h1>
            <p>Upload a PDF document and define rules to check its content using AI analysis</p>
            
            <div className="api-status">
              <span className={`status-indicator status-${apiStatus}`}>
                {apiStatus === 'healthy' ? '✅ API Connected' : 
                 apiStatus === 'unhealthy' ? '❌ API Disconnected' : '🔍 Checking API...'}
              </span>
            </div>
          </div>
          
          {(pdfFile || results) && (
            <button 
              onClick={handleReset}
              className="reset-btn"
              title="Start over"
            >
              ↺ New Analysis
            </button>
          )}
        </header>

        <main className="app-main">
          {loading && (
            <LoadingSpinner 
              overlay 
              text={pdfFile ? "Analyzing document with AI..." : "Processing PDF..."} 
            />
          )}

          <FileUpload
            onFileUpload={handleFileUpload}
            file={pdfFile}
            loading={loading}
            error={error}
            metadata={metadata}
          />

          {pdfFile && pageCountError && (
            <div className="warning-banner">
              <strong>PDF Page Count Issue:</strong> 
              {` PDF must have between ${VALIDATION.PDF.MIN_PAGES}-${VALIDATION.PDF.MAX_PAGES} pages. Current: ${pageCount} pages.`}
            </div>
          )}

          {pdfFile && (
            <>
              <RuleInput
                rules={rules}
                onRulesChange={setRules}
                onAddRule={handleAddRule}
                onRemoveRule={handleRemoveRule}
                errors={ruleErrors}
              />

              <div className="analyze-section">
                <button
                  onClick={handleAnalyze}
                  disabled={!canAnalyze || loading}
                  className="analyze-btn"
                >
                  {loading ? (
                    <>
                      <LoadingSpinner size="small" text="" />
                      Analyzing...
                    </>
                  ) : (
                    '🔍 Check Document'
                  )}
                </button>

                {!canAnalyze && pdfFile && (
                  <div className="validation-hint">
                    {apiStatus !== 'healthy' 
                      ? 'API service is unavailable. Please check your connection.' 
                      : validRules.length < VALIDATION.RULES.MIN_RULES 
                        ? `Add at least ${VALIDATION.RULES.MIN_RULES} valid rule to analyze` 
                        : `PDF must have ${VALIDATION.PDF.MIN_PAGES}-${VALIDATION.PDF.MAX_PAGES} pages for analysis`
                    }
                  </div>
                )}
              </div>
            </>
          )}

          {error && !loading && (
            <div className="error-banner">
              <div className="error-content">
                <strong>Error:</strong> {error}
              </div>
              <button 
                onClick={clearError}
                className="error-close-btn"
              >
                ×
              </button>
            </div>
          )}

          {results && <ResultsTable results={results} metadata={results.metadata} />}
        </main>

        <footer className="app-footer">
          <div className="footer-content">
            <p>
              Powered by AI analysis • 
              Supports PDF files ({VALIDATION.PDF.MIN_PAGES}-{VALIDATION.PDF.MAX_PAGES} pages, up to 10MB) • 
              Maximum {VALIDATION.RULES.MAX_RULES} rules per analysis
            </p>
            <p className="footer-version">
              v{import.meta.env.VITE_APP_VERSION || '1.0.0'}
            </p>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}

export default App;