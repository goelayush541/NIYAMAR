import { config } from 'dotenv';

config();

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),
  
  // API providers
  GROQ_API_KEY: process.env.GROQ_API_KEY,
  GOOGLE_API_KEY: process.env.GOOGLE_API_KEY,
  
  LLM_PROVIDER: process.env.LLM_PROVIDER || 'groq',
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '1000', 10),
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000'
};

// Validate environment
export function validateEnvironment() {
  const providers = {
    groq: env.GROQ_API_KEY,
    google: env.GOOGLE_API_KEY
  };

  if (!providers[env.LLM_PROVIDER]) {
    console.warn(`No API key found for provider: ${env.LLM_PROVIDER}. Using mock service.`);
  } else {
    console.log(`✅ LLM Provider configured: ${env.LLM_PROVIDER}`);
  }
}