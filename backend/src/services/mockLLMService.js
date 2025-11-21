
export class MockLLMService {
  constructor() {
    console.log('🧠 Intelligent Mock LLM Service Activated');
    this.delay = 800; 
  }

  async analyzePDFWithRules(text, rules) {
    console.log(`🤖 Mock Analysis: ${rules.length} rules, ${text.length} chars`);
    
    // Simulate quick processing
    await new Promise(resolve => setTimeout(resolve, this.delay));
    
    // Generate intelligent mock responses
    const results = this.analyzeDocumentIntelligently(text, rules);
    
    return {
      results,
      metadata: {
        analyzedAt: new Date().toISOString(),
        rulesCount: rules.length,
        documentLength: text.length,
        mock: true,
        note: 'Using intelligent mock service',
        performance: 'instant'
      }
    };
  }

  analyzeDocumentIntelligently(text, rules) {
    const textLower = text.toLowerCase();
    
    return rules.map((rule, index) => {
      return this.analyzeSingleRule(rule, text, textLower, index);
    });
  }

  analyzeSingleRule(rule, fullText, textLower, index) {
    const ruleLower = rule.toLowerCase();
    
    // Smart rule matching
    const analysis = {
      date: this.checkDateRequirement(ruleLower, fullText, textLower),
      purpose: this.checkPurposeRequirement(ruleLower, fullText, textLower),
      definition: this.checkDefinitionRequirement(ruleLower, fullText, textLower),
      responsibility: this.checkResponsibilityRequirement(ruleLower, fullText, textLower),
      requirements: this.checkRequirementsRequirement(ruleLower, fullText, textLower),
      contact: this.checkContactRequirement(ruleLower, fullText, textLower),
      structure: this.checkStructureRequirement(ruleLower, fullText, textLower)
    };

    // Find the best matching analysis
    const bestMatch = this.findBestMatch(analysis, ruleLower);
    
    return {
      rule,
      status: bestMatch.status,
      evidence: bestMatch.evidence,
      reasoning: bestMatch.reasoning,
      confidence: bestMatch.confidence
    };
  }

  checkDateRequirement(ruleLower, text, textLower) {
    if (!/(date|time|year|deadline|schedule|when|due|timeline)/i.test(ruleLower)) {
      return null;
    }

    const hasDate = /\b(202[0-9]|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2}\/\d{1,2}\/\d{4})/i.test(text);

    return {
      status: hasDate ? 'pass' : 'fail',
      evidence: hasDate ? 'Document contains date references' : 'No dates or timelines found',
      reasoning: hasDate ? 'Temporal information present' : 'No date information found',
      confidence: hasDate ? 85 : 20
    };
  }

  checkPurposeRequirement(ruleLower, text, textLower) {
    if (!/(purpose|objective|goal|aim|intent|mission)/i.test(ruleLower)) {
      return null;
    }

    const hasPurpose = /(purpose|objective|goal|aim)\s+(is|of|to)/i.test(textLower);

    return {
      status: hasPurpose ? 'pass' : 'fail',
      evidence: hasPurpose ? 'Purpose statement identified' : 'No clear purpose statement',
      reasoning: hasPurpose ? 'Document states its objectives' : 'Purpose not explicitly defined',
      confidence: hasPurpose ? 90 : 25
    };
  }

  checkDefinitionRequirement(ruleLower, text, textLower) {
    if (!/(define|definition|term|meaning|explain|glossary)/i.test(ruleLower)) {
      return null;
    }

    const hasDefinition = /(defined as|means that|refers to)/i.test(textLower);

    return {
      status: hasDefinition ? 'pass' : 'fail',
      evidence: hasDefinition ? 'Key terms are defined' : 'No term definitions provided',
      reasoning: hasDefinition ? 'Terms are formally explained' : 'Terms not clearly defined',
      confidence: hasDefinition ? 80 : 30
    };
  }

  checkResponsibilityRequirement(ruleLower, text, textLower) {
    if (!/(who|responsible|accountable|contact|person|team|department)/i.test(ruleLower)) {
      return null;
    }

    const hasResponsibility = /(responsible for|accountable for|contact person|department of)/i.test(textLower);

    return {
      status: hasResponsibility ? 'pass' : 'fail',
      evidence: hasResponsibility ? 'Responsible parties mentioned' : 'No responsible parties specified',
      reasoning: hasResponsibility ? 'Accountability clearly assigned' : 'Accountability not defined',
      confidence: hasResponsibility ? 75 : 20
    };
  }

  checkRequirementsRequirement(ruleLower, text, textLower) {
    if (!/(requirement|must|shall|should|need|require|obligation)/i.test(ruleLower)) {
      return null;
    }

    const hasRequirements = /(must be|shall be|required to|requirement)/i.test(textLower);

    return {
      status: hasRequirements ? 'pass' : 'fail',
      evidence: hasRequirements ? 'Requirements are specified' : 'No clear requirements listed',
      reasoning: hasRequirements ? 'Document outlines obligations' : 'Requirements not explicitly stated',
      confidence: hasRequirements ? 85 : 25
    };
  }

  checkContactRequirement(ruleLower, text, textLower) {
    if (!/(contact|email|phone|address|reach|get in touch)/i.test(ruleLower)) {
      return null;
    }

    const hasContact = /@\w+\.\w+|\b\d{3}[-.]?\d{3}[-.]?\d{4}\b|contact information/i.test(text);

    return {
      status: hasContact ? 'pass' : 'fail',
      evidence: hasContact ? 'Contact information provided' : 'No contact details found',
      reasoning: hasContact ? 'Document includes contact methods' : 'Contact information missing',
      confidence: hasContact ? 88 : 15
    };
  }

  checkStructureRequirement(ruleLower, text, textLower) {
    if (!/(section|chapter|article|heading|structure|organization)/i.test(ruleLower)) {
      return null;
    }

    const hasStructure = /\b(section|chapter|article)\s+[IVX0-9]|\d+\.\s+\w+/i.test(text);

    return {
      status: hasStructure ? 'pass' : 'fail',
      evidence: hasStructure ? 'Document has clear structure' : 'No clear organizational structure',
      reasoning: hasStructure ? 'Document is well-organized' : 'Structure not clearly defined',
      confidence: hasStructure ? 80 : 35
    };
  }

  findBestMatch(analysis, ruleLower) {
    // Return the first non-null analysis
    for (const [key, value] of Object.entries(analysis)) {
      if (value !== null) {
        return value;
      }
    }
    
    // Fallback with some intelligence
    const shouldPass = Math.random() > 0.6;
    return {
      status: shouldPass ? 'pass' : 'fail',
      evidence: shouldPass ? 'Relevant content found' : 'No specific evidence located',
      reasoning: shouldPass ? 'Document addresses this requirement' : 'Requirement not clearly met',
      confidence: shouldPass ? 75 : 40
    };
  }
}