/**
 * Data transformers for API responses
 */

/**
 * Transform upload response to consistent format
 * @param {Object} response - Upload API response
 * @returns {Object} Transformed response
 */
export const transformUploadResponse = (response) => {
  return {
    success: response.success,
    text: response.text,
    fullText: response.fullText,
    pageCount: response.pageCount,
    metadata: {
      fileName: response.metadata?.fileName,
      fileSize: response.metadata?.fileSize,
      title: response.metadata?.title,
      author: response.metadata?.author,
      uploadedAt: new Date().toISOString()
    },
    message: response.message
  };
};

/**
 * Transform analysis response to consistent format
 * @param {Object} response - Analysis API response
 * @param {string[]} originalRules - Original rules array
 * @returns {Object} Transformed response
 */
export const transformAnalysisResponse = (response, originalRules) => {
  // Ensure results match original rules order and structure
  const results = originalRules.map((rule, index) => {
    const result = response.results?.[index] || {};
    return {
      rule: rule,
      status: result.status?.toLowerCase() || 'fail',
      evidence: result.evidence || 'No evidence found',
      reasoning: result.reasoning || 'Analysis incomplete',
      confidence: typeof result.confidence === 'number' ? result.confidence : 0
    };
  });

  return {
    results,
    metadata: {
      analyzedAt: response.metadata?.analyzedAt || new Date().toISOString(),
      rulesCount: originalRules.length,
      documentLength: response.metadata?.documentLength || 0,
      processingTime: response.metadata?.processingTime,
      ...response.metadata
    }
  };
};

/**
 * Transform error response to consistent format
 * @param {Error} error - Error object
 * @param {string} context - Error context
 * @returns {Object} Transformed error
 */
export const transformErrorResponse = (error, context = 'unknown') => {
  const timestamp = new Date().toISOString();
  const errorId = `err_${timestamp}_${Math.random().toString(36).substr(2, 9)}`;
  
  return {
    error: true,
    errorId,
    timestamp,
    context,
    message: error.message || 'An unexpected error occurred',
    details: error.response?.data || null,
    statusCode: error.response?.status || 500
  };
};

/**
 * Calculate analysis statistics
 * @param {Object} results - Analysis results
 * @returns {Object} Statistics
 */
export const calculateAnalysisStats = (results) => {
  if (!results?.results) {
    return {
      total: 0,
      passed: 0,
      failed: 0,
      averageConfidence: 0,
      successRate: 0
    };
  }

  const total = results.results.length;
  const passed = results.results.filter(r => r.status?.toLowerCase() === 'pass').length;
  const failed = total - passed;
  const averageConfidence = results.results.reduce((sum, r) => sum + (r.confidence || 0), 0) / total;
  const successRate = (passed / total) * 100;

  return {
    total,
    passed,
    failed,
    averageConfidence: Math.round(averageConfidence),
    successRate: Math.round(successRate)
  };
};

/**
 * Sort results by various criteria
 * @param {Object[]} results - Results array
 * @param {string} sortBy - Sort criteria
 * @returns {Object[]} Sorted results
 */
export const sortResults = (results, sortBy = 'rule') => {
  const sorted = [...results];
  
  switch (sortBy) {
    case 'status':
      sorted.sort((a, b) => {
        const statusOrder = { pass: 1, fail: 2 };
        return statusOrder[a.status] - statusOrder[b.status];
      });
      break;
      
    case 'confidence':
      sorted.sort((a, b) => b.confidence - a.confidence);
      break;
      
    case 'rule':
    default:
      sorted.sort((a, b) => a.rule.localeCompare(b.rule));
      break;
  }
  
  return sorted;
};

/**
 * Filter results by status
 * @param {Object[]} results - Results array
 * @param {string} filter - Filter criteria
 * @returns {Object[]} Filtered results
 */
export const filterResults = (results, filter = 'all') => {
  if (filter === 'all') return results;
  return results.filter(result => result.status?.toLowerCase() === filter);
};

/**
 * Export results to various formats
 * @param {Object} analysis - Complete analysis data
 * @param {string} format - Export format (json, csv, text)
 * @returns {string} Exported data
 */
export const exportResults = (analysis, format = 'json') => {
  const { results, metadata } = analysis;
  const stats = calculateAnalysisStats(analysis);
  
  switch (format) {
    case 'csv':
      const headers = ['Rule', 'Status', 'Confidence', 'Evidence', 'Reasoning'];
      const csvRows = [
        headers.join(','),
        ...results.map(result => [
          `"${result.rule.replace(/"/g, '""')}"`,
          result.status,
          result.confidence,
          `"${result.evidence.replace(/"/g, '""')}"`,
          `"${result.reasoning.replace(/"/g, '""')}"`
        ].join(','))
      ];
      return csvRows.join('\n');
      
    case 'text':
      const textLines = [
        `PDF Analysis Report`,
        `Generated: ${new Date(metadata.analyzedAt).toLocaleString()}`,
        `Rules: ${stats.total} | Passed: ${stats.passed} | Failed: ${stats.failed}`,
        `Success Rate: ${stats.successRate}% | Avg Confidence: ${stats.averageConfidence}%`,
        ``,
        ...results.map((result, index) => 
          `${index + 1}. ${result.rule}\n   Status: ${result.status.toUpperCase()}\n   Confidence: ${result.confidence}%\n   Evidence: ${result.evidence}\n   Reasoning: ${result.reasoning}\n`
        )
      ];
      return textLines.join('\n');
      
    case 'json':
    default:
      return JSON.stringify({
        metadata: {
          ...metadata,
          exportFormat: 'json',
          exportedAt: new Date().toISOString(),
          statistics: stats
        },
        results
      }, null, 2);
  }
};

export default {
  transformUploadResponse,
  transformAnalysisResponse,
  transformErrorResponse,
  calculateAnalysisStats,
  sortResults,
  filterResults,
  exportResults
};