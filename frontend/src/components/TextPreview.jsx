import React, { useState } from 'react';
import { truncateText, calculateReadingTime } from '../utils/helpers.js';

export const TextPreview = ({ text, maxLength = 500, showFullTextInitially = false }) => {
  const [showFullText, setShowFullText] = useState(showFullTextInitially);
  
  if (!text) return null;

  const displayText = showFullText ? text : truncateText(text, maxLength);
  const needsTruncation = text.length > maxLength;
  const readingTime = calculateReadingTime(text);
  const wordCount = text.trim().split(/\s+/).length;

  return (
    <div className="text-preview">
      <div className="text-preview-header">
        <h4>Extracted Text Preview</h4>
        <div className="text-stats">
          <span className="stat">{wordCount} words</span>
          <span className="stat">{readingTime} min read</span>
          <span className="stat">{text.length} characters</span>
        </div>
      </div>
      
      <div className="text-content">
        <pre>{displayText}</pre>
      </div>

      {needsTruncation && (
        <div className="text-preview-actions">
          <button 
            onClick={() => setShowFullText(!showFullText)}
            className="text-toggle-btn"
          >
            {showFullText ? 'Show Less' : `Show Full Text (${text.length} chars)`}
          </button>
        </div>
      )}

      <style jsx>{`
        .text-preview {
          border: 1px solid #e5e7eb;
          border-radius: 0.5rem;
          overflow: hidden;
          background: #f9fafb;
        }

        .text-preview-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          background: #f3f4f6;
          border-bottom: 1px solid #e5e7eb;
        }

        .text-preview-header h4 {
          margin: 0;
          color: #374151;
          font-size: 1rem;
        }

        .text-stats {
          display: flex;
          gap: 1rem;
          font-size: 0.875rem;
          color: #6b7280;
        }

        .stat {
          background: white;
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          border: 1px solid #e5e7eb;
        }

        .text-content {
          padding: 1rem;
          max-height: 300px;
          overflow-y: auto;
        }

        .text-content pre {
          margin: 0;
          white-space: pre-wrap;
          word-wrap: break-word;
          font-family: inherit;
          font-size: 0.875rem;
          line-height: 1.5;
          color: #4b5563;
        }

        .text-preview-actions {
          padding: 1rem;
          border-top: 1px solid #e5e7eb;
          background: white;
          text-align: center;
        }

        .text-toggle-btn {
          padding: 0.5rem 1rem;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 0.375rem;
          cursor: pointer;
          font-size: 0.875rem;
          transition: background-color 0.2s;
        }

        .text-toggle-btn:hover {
          background: #2563eb;
        }

        @media (max-width: 768px) {
          .text-preview-header {
            flex-direction: column;
            gap: 0.5rem;
            align-items: flex-start;
          }

          .text-stats {
            width: 100%;
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
};

export default TextPreview;