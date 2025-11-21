import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api.js';

export const HealthStatus = () => {
  const [status, setStatus] = useState('checking');
  const [lastChecked, setLastChecked] = useState(null);
  const [responseTime, setResponseTime] = useState(null);

  const checkHealth = async () => {
    const startTime = Date.now();
    try {
      await apiService.healthCheck();
      const endTime = Date.now();
      setResponseTime(endTime - startTime);
      setStatus('healthy');
      setLastChecked(new Date());
    } catch (error) {
      setStatus('unhealthy');
      setLastChecked(new Date());
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = () => {
    switch (status) {
      case 'healthy': return '#10b981';
      case 'unhealthy': return '#ef4444';
      case 'checking': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'healthy': return '🟢';
      case 'unhealthy': return '🔴';
      case 'checking': return '🟡';
      default: return '⚪';
    }
  };

  return (
    <div className="health-status">
      <div className="health-indicator">
        <span className="health-icon">{getStatusIcon()}</span>
        <span className="health-text">
          {status === 'healthy' && `API Connected${responseTime ? ` (${responseTime}ms)` : ''}`}
          {status === 'unhealthy' && 'API Disconnected'}
          {status === 'checking' && 'Checking API...'}
        </span>
      </div>
      
      {lastChecked && (
        <div className="last-checked">
          Last checked: {lastChecked.toLocaleTimeString()}
        </div>
      )}
      
      <button 
        onClick={checkHealth}
        className="health-check-btn"
        disabled={status === 'checking'}
      >
        {status === 'checking' ? 'Checking...' : 'Check Now'}
      </button>

      <style jsx>{`
        .health-status {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.875rem;
          color: #6b7280;
        }

        .health-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .health-icon {
          font-size: 0.75rem;
        }

        .health-text {
          font-weight: 500;
        }

        .last-checked {
          font-size: 0.75rem;
          color: #9ca3af;
        }

        .health-check-btn {
          padding: 0.25rem 0.75rem;
          background: #f3f4f6;
          border: 1px solid #d1d5db;
          border-radius: 0.375rem;
          font-size: 0.75rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .health-check-btn:hover:not(:disabled) {
          background: #e5e7eb;
        }

        .health-check-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .health-status {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default HealthStatus;