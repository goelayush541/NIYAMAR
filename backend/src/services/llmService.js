import axios from 'axios';
import { env } from '../config/environment.js';

export class LLMService {
  constructor() {
    this.provider = env.LLM_PROVIDER;
    this.apiKey = this.getApiKey();
    
    console.log(`🚀 LLM Service initialized with provider: ${this.provider}`);
    
    if (!this.apiKey) {
      throw new Error(`API key not configured for provider: ${this.provider}`);
    }

    // Provider-specific configurations 
    this.providerConfigs = {
      groq: {
        baseURL: 'https://api.groq.com/openai/v1',
        model: 'llama-3.1-8b-instant', 
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      },
      google: {
        baseURL: 'https://generativelanguage.googleapis.com/v1',
        model: 'gemini-1.5-flash',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    };
  }

  getApiKey() {
    switch (this.provider) {
      case 'groq': return env.GROQ_API_KEY;
      case 'google': return env.GOOGLE_API_KEY;
      default: return null;
    }
  }

  async analyzePDFWithRules(text, rules) {
    const startTime = Date.now();
    const requestId = `llm_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    
    console.log(`[${requestId}] Starting analysis with ${this.provider} for ${rules.length} rules`);
    
    try {
      let result;
      switch (this.provider) {
        case 'groq':
          result = await this.useGroq(text, rules, requestId);
          break;
        case 'google':
          result = await this.useGoogle(text, rules, requestId);
          break;
        default:
          throw new Error(`Unsupported provider: ${this.provider}`);
      }
      
      const duration = Date.now() - startTime;
      console.log(`[${requestId}] ${this.provider} analysis completed in ${duration}ms`);
      
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(`[${requestId}] ${this.provider} Analysis failed:`, error.message);
      
      // Return fallback results instead of throwing
      return this.generateFallbackResponse(rules, `Service temporarily unavailable: ${error.message}`);
    }
  }

  async useGroq(text, rules, requestId) {
    const config = this.providerConfigs.groq;
    const prompt = this.buildPrompt(text, rules);
    
    console.log(`[${requestId}] Calling Groq API with model: ${config.model}...`);
    
    const response = await axios.post(
      `${config.baseURL}/chat/completions`,
      {
        model: config.model,
        messages: [
          {
            role: 'system',
            content: 'You are a precise document analysis expert. Analyze documents against rules and provide structured JSON responses. Return ONLY valid JSON.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.1,
        max_tokens: 4000,
        response_format: { type: "json_object" }
      },
      {
        headers: config.headers,
        timeout: 30000
      }
    );

    return this.parseResponse(response.data, rules, requestId);
  }

  async useGoogle(text, rules, requestId) {
    const config = this.providerConfigs.google;
    const prompt = this.buildPrompt(text, rules);
    
    console.log(`[${requestId}] Calling Google Gemini API with model: ${config.model}...`);
    
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/${config.model}:generateContent?key=${this.apiKey}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 4000,
          topP: 0.8,
          topK: 40
        }
      },
      {
        headers: config.headers,
        timeout: 30000
      }
    );

    return this.parseGoogleResponse(response.data, rules, requestId);
  }

  buildPrompt(text, rules) {
    const truncatedText = text.substring(0, 8000); 
    
    return `Analyze this document against rules and return ONLY JSON.

DOCUMENT TEXT:
${truncatedText}

RULES:
${rules.map((rule, index) => `${index + 1}. ${rule}`).join('\n')}

ANALYSIS:
For each rule, provide JSON with:
- status: "pass" (only if clear evidence) or "fail"
- evidence: exact text from document or "No evidence found"
- reasoning: brief explanation
- confidence: 0-100

BE CONSERVATIVE: Only pass with clear evidence.

RESPONSE FORMAT:
{
  "results": [
    {
      "rule": "rule text",
      "status": "pass" or "fail", 
      "evidence": "text from document",
      "reasoning": "brief explanation",
      "confidence": number
    }
  ]
}

Return ONLY valid JSON. No other text.`;
  }

  parseResponse(data, rules, requestId) {
    try {
      const content = data.choices[0].message.content;
      console.log(`[${requestId}] Raw response:`, content.substring(0, 200));
      
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const result = JSON.parse(jsonMatch[0]);
      return this.validateAndFormatResults(result, rules, requestId);
    } catch (error) {
      console.error(`[${requestId}] Response parsing error:`, error.message);
      return this.generateFallbackResponse(rules, `Analysis incomplete: ${error.message}`);
    }
  }

  parseGoogleResponse(data, rules, requestId) {
    try {
      if (!data.candidates || !data.candidates[0]) {
        throw new Error('No response from Google Gemini');
      }

      const content = data.candidates[0].content.parts[0].text;
      console.log(`[${requestId}] Google response:`, content.substring(0, 200));
      
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        throw new Error('No JSON found in Google response');
      }

      const result = JSON.parse(jsonMatch[0]);
      return this.validateAndFormatResults(result, rules, requestId);
    } catch (error) {
      console.error(`[${requestId}] Google response parsing error:`, error.message);
      return this.generateFallbackResponse(rules, `Google analysis failed: ${error.message}`);
    }
  }

  validateAndFormatResults(result, rules, requestId) {
    if (!result.results || !Array.isArray(result.results)) {
      throw new Error('Invalid response structure');
    }

    // Ensure all rules are included
    if (result.results.length !== rules.length) {
      console.warn(`[${requestId}] Padding results from ${result.results.length} to ${rules.length}`);
      return this.padMissingResults(result, rules, requestId);
    }

    // Validate and clean each result
    result.results.forEach((item, index) => {
      if (!item.status || !['pass', 'fail'].includes(item.status.toLowerCase())) {
        item.status = 'fail';
      }
      if (typeof item.confidence !== 'number' || item.confidence < 0 || item.confidence > 100) {
        item.confidence = 50; 
      }
      if (!item.evidence || typeof item.evidence !== 'string') {
        item.evidence = 'No evidence found';
      }
      if (!item.reasoning || typeof item.reasoning !== 'string') {
        item.reasoning = 'Analysis completed';
      }
    });

    console.log(`[${requestId}] Response parsing successful`);
    return result;
  }

  padMissingResults(result, rules, requestId) {
    const paddedResults = [...result.results];
    
    for (let i = paddedResults.length; i < rules.length; i++) {
      paddedResults.push({
        rule: rules[i],
        status: 'fail',
        evidence: 'Analysis incomplete',
        reasoning: 'Response missing for this rule',
        confidence: 0
      });
    }
    
    return { results: paddedResults };
  }

  generateFallbackResponse(rules, errorMessage = 'Analysis failed') {
    console.log('Using fallback response');
    
    return {
      results: rules.map(rule => ({
        rule,
        status: 'fail',
        evidence: 'Service unavailable',
        reasoning: errorMessage,
        confidence: 0
      })),
      metadata: {
        fallback: true,
        error: errorMessage
      }
    };
  }
}