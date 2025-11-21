import axios from 'axios';
import { ERROR_MESSAGES } from '../utils/constants.js';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    
    if (error.code === 'ECONNABORTED') {
      error.message = ERROR_MESSAGES.NETWORK.NETWORK_ERROR;
    } else if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      switch (status) {
        case 400:
          error.message = data.details?.[0] || data.message || 'Invalid request';
          break;
        case 413:
          error.message = ERROR_MESSAGES.PDF.TOO_LARGE;
          break;
        case 429:
          error.message = 'Too many requests. Please wait a moment and try again.';
          break;
        case 500:
          error.message = ERROR_MESSAGES.NETWORK.SERVER_ERROR;
          break;
        case 502:
          error.message = 'Analysis service is temporarily unavailable';
          break;
        default:
          error.message = data.message || ERROR_MESSAGES.NETWORK.SERVER_ERROR;
      }
    } else if (error.request) {
      // Network error
      error.message = ERROR_MESSAGES.NETWORK.NETWORK_ERROR;
    }
    
    return Promise.reject(error);
  }
);

export const apiService = {
  // Upload PDF file
  async uploadPDF(file) {
    const formData = new FormData();
    formData.append('pdf', file);
    
    const response = await apiClient.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      timeout: 60000 // Longer timeout for file uploads
    });
    
    return response.data;
  },

  // Analyze document with rules
  async analyzeDocument(text, rules) {
    const response = await apiClient.post('/analyze', {
      text,
      rules: rules.filter(rule => rule.trim().length > 0)
    });
    
    return response.data;
  },

  // Health check
  async healthCheck() {
    const response = await apiClient.get('/health');
    return response.data;
  }
};

export default apiClient;