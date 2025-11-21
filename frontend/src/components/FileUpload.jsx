import React, { useCallback } from 'react';
import { LoadingSpinner } from './LoadingSpinner.jsx';

export const FileUpload = ({ 
  onFileUpload, 
  file, 
  loading, 
  error,
  metadata 
}) => {
  const handleFileChange = useCallback((event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      onFileUpload(selectedFile);
    }
  }, [onFileUpload]);

  const handleDragOver = useCallback((event) => {
    event.preventDefault();
    event.stopPropagation();
  }, []);

  const handleDrop = useCallback((event) => {
    event.preventDefault();
    event.stopPropagation();
    
    const droppedFile = event.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'application/pdf') {
      onFileUpload(droppedFile);
    }
  }, [onFileUpload]);

  return (
    <div className="section-card">
      <h2>1. Upload PDF</h2>
      
      <div 
        className={`file-upload-area ${error ? 'error' : ''} ${file ? 'has-file' : ''}`}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          className="file-input"
          id="pdf-upload"
          disabled={loading}
        />
        
        <label htmlFor="pdf-upload" className="file-label">
          {loading ? (
            <div className="upload-loading">
              <LoadingSpinner size="small" text="" />
              <span>Processing PDF...</span>
            </div>
          ) : file ? (
            <div className="file-info">
              <div className="file-name">{file.name}</div>
              <div className="file-size">
                {(file.size / (1024 * 1024)).toFixed(2)} MB
              </div>
            </div>
          ) : (
            <div className="upload-prompt">
              <div className="upload-icon">📄</div>
              <div className="upload-text">
                <strong>Choose PDF File</strong>
                <span>or drag and drop here</span>
              </div>
              <div className="upload-hint">
                PDF, 2-10 pages, up to 10MB
              </div>
            </div>
          )}
        </label>
      </div>

      {error && (
        <div className="error-message">
          <strong>Upload failed:</strong> {error}
        </div>
      )}

      {metadata && (
        <div className="file-metadata">
          <h4>Document Information</h4>
          <div className="metadata-grid">
            <div className="metadata-item">
              <span className="metadata-label">Pages:</span>
              <span className="metadata-value">{metadata.pageCount}</span>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">Size:</span>
              <span className="metadata-value">
                {(metadata.fileSize / 1024).toFixed(0)} KB
              </span>
            </div>
            {metadata.title && (
              <div className="metadata-item">
                <span className="metadata-label">Title:</span>
                <span className="metadata-value">{metadata.title}</span>
              </div>
            )}
            {metadata.author && (
              <div className="metadata-item">
                <span className="metadata-label">Author:</span>
                <span className="metadata-value">{metadata.author}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};