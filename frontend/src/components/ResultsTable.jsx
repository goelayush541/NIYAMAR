import React from 'react';

export const ResultsTable = ({ results, metadata }) => {
  if (!results?.results) {
    return null;
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pass': return '#10b981';
      case 'fail': return '#ef4444';
      case 'error': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getConfidenceColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'pass': return '✅';
      case 'fail': return '❌';
      case 'error': return '⚠️';
      default: return '❓';
    }
  };

  return (
    <div className="section-card">
      <div className="results-header">
        <h2>Analysis Results</h2>
        {metadata && (
          <div className="results-metadata">
            <span>Analyzed at: {new Date(metadata.analyzedAt).toLocaleString()}</span>
            <span>Rules: {metadata.rulesCount}</span>
            <span>Document: {metadata.documentLength.toLocaleString()} chars</span>
          </div>
        )}
      </div>

      <div className="results-summary">
        <div className="summary-stats">
          <div className="stat-item">
            <span className="stat-value">
              {results.results.filter(r => r.status?.toLowerCase() === 'pass').length}
            </span>
            <span className="stat-label">Passed</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">
              {results.results.filter(r => r.status?.toLowerCase() === 'fail').length}
            </span>
            <span className="stat-label">Failed</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">
              {Math.round(
                results.results.reduce((acc, curr) => acc + curr.confidence, 0) / 
                results.results.length
              )}%
            </span>
            <span className="stat-label">Avg Confidence</span>
          </div>
        </div>
      </div>

      <div className="results-table-container">
        <table className="results-table">
          <thead>
            <tr>
              <th width="25%">Rule</th>
              <th width="10%">Status</th>
              <th width="25%">Evidence</th>
              <th width="25%">Reasoning</th>
              <th width="15%">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {results.results.map((result, index) => (
              <tr key={index} className="result-row">
                <td className="rule-text">
                  <div className="rule-content">
                    <span className="rule-index">{index + 1}.</span>
                    {result.rule}
                  </div>
                </td>
                <td>
                  <div 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(result.status) }}
                  >
                    <span className="status-icon">
                      {getStatusIcon(result.status)}
                    </span>
                    {result.status?.toUpperCase()}
                  </div>
                </td>
                <td className="evidence">
                  {result.evidence ? (
                    <div className="evidence-content">
                      <div className="evidence-text">{result.evidence}</div>
                      {result.evidence !== 'No evidence found' && (
                        <div className="evidence-note">From document</div>
                      )}
                    </div>
                  ) : (
                    <span className="no-evidence">No evidence found</span>
                  )}
                </td>
                <td className="reasoning">
                  {result.reasoning}
                </td>
                <td>
                  <div className="confidence-display">
                    <div className="confidence-bar-container">
                      <div 
                        className="confidence-bar"
                        style={{ 
                          width: `${result.confidence}%`,
                          backgroundColor: getConfidenceColor(result.confidence)
                        }}
                      />
                    </div>
                    <div className="confidence-value">
                      {result.confidence}%
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="results-notes">
        <h4>Analysis Notes:</h4>
        <ul>
          <li>
            <strong>Pass:</strong> Clear and unambiguous evidence found in the document
          </li>
          <li>
            <strong>Fail:</strong> No evidence or insufficient evidence found
          </li>
          <li>
            <strong>Confidence:</strong> Reflects how clearly the rule is satisfied (0-100%)
          </li>
          <li>
            Analysis is performed by AI and should be verified for critical documents
          </li>
        </ul>
      </div>
    </div>
  );
};