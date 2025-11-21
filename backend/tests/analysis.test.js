import request from 'supertest';
import express from 'express';
import { AnalysisController } from '../src/controllers/analysisController.js';
import { analysisValidation } from '../src/middleware/validation.js';
import { errorHandler } from '../src/middleware/errorHandler.js';

// Mock LLM service
jest.mock('../src/services/llmService.js', () => ({
  LLMService: jest.fn().mockImplementation(() => ({
    analyzePDFWithRules: jest.fn().mockResolvedValue({
      results: [
        {
          rule: 'The document must have a purpose section',
          status: 'pass',
          evidence: 'This document aims to provide guidelines...',
          reasoning: 'Clear purpose statement found in introduction',
          confidence: 92
        }
      ]
    })
  }))
}));

const app = express();
app.use(express.json());
app.post('/analyze', analysisValidation, AnalysisController.analyzeDocument);
app.use(errorHandler);

describe('Analysis Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const validRequest = {
    text: 'This is a sample document text for testing purposes. It contains various sections and content that can be analyzed against rules.',
    rules: [
      'The document must have a purpose section',
      'The document must mention at least one date'
    ]
  };

  it('should return 400 if text is missing', async () => {
    const response = await request(app)
      .post('/analyze')
      .send({ rules: validRequest.rules })
      .expect(400);

    expect(response.body.error).toBe('Validation failed');
  });

  it('should return 400 if rules are missing', async () => {
    const response = await request(app)
      .post('/analyze')
      .send({ text: validRequest.text })
      .expect(400);

    expect(response.body.error).toBe('Validation failed');
  });

  it('should return 400 if rules array is empty', async () => {
    const response = await request(app)
      .post('/analyze')
      .send({ text: validRequest.text, rules: [] })
      .expect(400);

    expect(response.body.details).toContain('At least one rule is required');
  });

  it('should return 400 if rules are too short', async () => {
    const response = await request(app)
      .post('/analyze')
      .send({ text: validRequest.text, rules: ['abc'] })
      .expect(400);

    expect(response.body.details).toContain('Rule must be at least 5 characters long');
  });

  it('should successfully analyze document with valid rules', async () => {
    const response = await request(app)
      .post('/analyze')
      .send(validRequest)
      .expect(200);

    expect(response.body.results).toBeDefined();
    expect(Array.isArray(response.body.results)).toBe(true);
    expect(response.body.results).toHaveLength(2);
    expect(response.body.metadata).toBeDefined();
    expect(response.body.metadata.analyzedAt).toBeDefined();
  });

  it('should handle LLM service errors gracefully', async () => {
    const { LLMService } = require('../src/services/llmService.js');
    LLMService.mockImplementationOnce(() => ({
      analyzePDFWithRules: jest.fn().mockRejectedValue(new Error('LLM API timeout'))
    }));

    const response = await request(app)
      .post('/analyze')
      .send(validRequest)
      .expect(502);

    expect(response.body.error).toContain('Analysis service unavailable');
  });
});