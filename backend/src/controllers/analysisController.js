import { LLMService } from '../services/llmService.js';
import { MockLLMService } from '../services/mockLLMService.js';
import { logAnalysisRequest } from '../utils/helpers.js';

export class AnalysisController {
  static async analyzeDocument(req, res, next) {
    const startTime = Date.now();
    const requestId = `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    
    try {
      const { text, rules } = req.body;

      console.log(`[${requestId}] Starting analysis for ${rules.length} rules, text length: ${text.length}`);

      let llmService;
      
      // Check if we have a valid API key
      const hasValidAPI = AnalysisController.checkAPIKeys();
      
      if (!hasValidAPI) {
        console.log(`[${requestId}] No valid API keys found, using enhanced mock service`);
        llmService = new MockLLMService();
      } else {
        console.log(`[${requestId}] Using ${process.env.LLM_PROVIDER} service`);
        llmService = new LLMService();
      }

      const analysis = await llmService.analyzePDFWithRules(text, rules);

      // Add timestamp and metadata
      const processingTime = Date.now() - startTime;
      const response = {
        ...analysis,
        metadata: {
          analyzedAt: new Date().toISOString(),
          rulesCount: rules.length,
          documentLength: text.length,
          processingTime: `${processingTime}ms`,
          requestId,
          provider: process.env.LLM_PROVIDER,
          mock: !hasValidAPI,
          ...analysis.metadata
        }
      };

      // Log successful analysis
      logAnalysisRequest(requestId, response.metadata, processingTime, 'completed');

      res.json(response);
    } catch (error) {
      const processingTime = Date.now() - startTime;
      console.error(`[${requestId}] Analysis failed:`, error.message);
      
      // Always return results, never fail completely
      const fallbackResults = {
        results: (req.body.rules || []).map(rule => ({
          rule,
          status: 'fail',
          evidence: 'Analysis service error',
          reasoning: `Temporary issue: ${error.message}`,
          confidence: 0
        })),
        metadata: {
          analyzedAt: new Date().toISOString(),
          rulesCount: (req.body.rules || []).length,
          documentLength: 0,
          processingTime: `${processingTime}ms`,
          requestId,
          error: error.message,
          fallback: true
        }
      };
      
      res.json(fallbackResults);
    }
  }

  static checkAPIKeys() {
    const provider = process.env.LLM_PROVIDER || 'groq';
    
    switch (provider) {
      case 'groq':
        return process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.length > 20;
      case 'google':
        return process.env.GOOGLE_API_KEY && process.env.GOOGLE_API_KEY.length > 10;
      default:
        return false;
    }
  }
}