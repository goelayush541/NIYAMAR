import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
    
    // Log error to monitoring service
    console.error('Error Boundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-boundary-content">
            <div className="error-icon">⚠️</div>
            <h1>Something went wrong</h1>
            <p>The application encountered an unexpected error.</p>
            
            {process.env.NODE_ENV === 'development' && (
              <details className="error-details">
                <summary>Error Details (Development)</summary>
                <pre>{this.state.error && this.state.error.toString()}</pre>
                <pre>{this.state.errorInfo.componentStack}</pre>
              </details>
            )}

            <div className="error-actions">
              <button 
                onClick={this.handleReset}
                className="error-btn error-btn-primary"
              >
                Try Again
              </button>
              <button 
                onClick={this.handleReload}
                className="error-btn error-btn-secondary"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// CSS for error boundary
const errorBoundaryStyles = `
.error-boundary {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
  padding: 2rem;
}

.error-boundary-content {
  background: white;
  padding: 3rem;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  text-align: center;
  max-width: 500px;
  width: 100%;
  border: 1px solid #e2e8f0;
}

.error-icon {
  font-size: 4rem;
  margin-bottom: 1.5rem;
}

.error-boundary-content h1 {
  color: #1e293b;
  margin-bottom: 1rem;
  font-size: 1.5rem;
}

.error-boundary-content p {
  color: #64748b;
  margin-bottom: 2rem;
  line-height: 1.6;
}

.error-details {
  text-align: left;
  margin-bottom: 2rem;
  background: #f1f5f9;
  padding: 1rem;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}

.error-details summary {
  cursor: pointer;
  font-weight: 600;
  color: #475569;
  margin-bottom: 0.5rem;
}

.error-details pre {
  background: #1e293b;
  color: #e2e8f0;
  padding: 1rem;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 0.8rem;
  margin-top: 0.5rem;
}

.error-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.error-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.error-btn-primary {
  background: #3b82f6;
  color: white;
}

.error-btn-primary:hover {
  background: #2563eb;
}

.error-btn-secondary {
  background: #e2e8f0;
  color: #475569;
}

.error-btn-secondary:hover {
  background: #cbd5e1;
}

@media (max-width: 768px) {
  .error-boundary {
    padding: 1rem;
  }
  
  .error-boundary-content {
    padding: 2rem;
  }
  
  .error-actions {
    flex-direction: column;
  }
}
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = errorBoundaryStyles;
document.head.appendChild(styleSheet);

export default ErrorBoundary;