import React from 'react';
import './LoadingSpinner.css';

export const LoadingSpinner = ({ 
  size = 'medium', 
  text = 'Loading...',
  overlay = false 
}) => {
  return (
    <div className={`loading-container ${overlay ? 'loading-overlay' : ''}`}>
      <div className={`spinner spinner-${size}`}>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
      </div>
      {text && <p className="loading-text">{text}</p>}
    </div>
  );
};

export const InlineSpinner = ({ size = 'small' }) => {
  return (
    <div className="inline-spinner">
      <div className={`spinner spinner-${size}`}>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
      </div>
    </div>
  );
};