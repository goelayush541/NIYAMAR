// Jest setup file
import { config } from 'dotenv';

// Load test environment variables
config({ path: '.env.test' });

// Global test timeout
jest.setTimeout(30000);

// Global test setup
beforeAll(() => {
  console.log('Starting test suite...');
  
  // Mock console methods to reduce test noise
  global.console = {
    ...console,
    log: jest.fn(),
    debug: jest.fn(),
    info: jest.fn(),
    // Keep error and warn to see actual errors
  };
});

afterAll(() => {
  console.log('Test suite completed.');
});

// Global teardown
afterEach(() => {
  jest.clearAllMocks();
});

// Global test utilities
global.testUtils = {
  generateMockPDFBuffer: () => {
    return Buffer.from('%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Resources <<\n/Font <<\n/F1 4 0 R\n>>\n>>\n/Contents 5 0 R\n>>\nendobj\n4 0 obj\n<<\n/Type /Font\n/Subtype /Type1\n/BaseFont /Helvetica\n>>\nendobj\n5 0 obj\n<<\n/Length 44\n>>\nstream\nBT\n/F1 12 Tf\n72 720 Td\n(Test PDF Content) Tj\nET\nendstream\nendobj\nxref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000294 00000 n \n0000000372 00000 n \ntrailer\n<<\n/Size 6\n/Root 1 0 R\n>>\nstartxref\n465\n%%EOF');
  },
  
  generateMockRules: (count = 3) => {
    const baseRules = [
      'The document must have a purpose section',
      'The document must mention at least one date',
      'The document must define key terms',
      'The document must specify responsible parties',
      'The document must list requirements clearly'
    ];
    return baseRules.slice(0, count);
  },
  
  generateMockAnalysisResults: (rules) => {
    return {
      results: rules.map((rule, index) => ({
        rule,
        status: index % 2 === 0 ? 'pass' : 'fail',
        evidence: index % 2 === 0 ? 'Found evidence in section 1.1' : 'No evidence found',
        reasoning: index % 2 === 0 ? 'Clear evidence supports this rule' : 'Insufficient evidence found',
        confidence: index % 2 === 0 ? 85 : 45
      })),
      metadata: {
        analyzedAt: new Date().toISOString(),
        rulesCount: rules.length,
        documentLength: 1500
      }
    };
  },
  
  wait: (ms) => new Promise(resolve => setTimeout(resolve, ms))
};