import React from 'react';
import { EXAMPLE_RULES, VALIDATION } from '../utils/constants.js';

export const RuleInput = ({ 
  rules, 
  onRulesChange, 
  onAddRule, 
  onRemoveRule,
  errors = {} 
}) => {
  const handleRuleChange = (index, value) => {
    const newRules = [...rules];
    newRules[index] = value;
    onRulesChange(newRules);
  };

  const handleAddExampleRule = (exampleRule) => {
    const emptyIndex = rules.findIndex(rule => !rule.trim());
    if (emptyIndex !== -1) {
      handleRuleChange(emptyIndex, exampleRule);
    } else if (rules.length < VALIDATION.RULES.MAX_RULES) {
      onAddRule(exampleRule);
    }
  };

  const validRules = rules.filter(rule => rule.trim().length > 0);

  return (
    <div className="section-card">
      <div className="rules-header">
        <h2>2. Define Rules</h2>
        <div className="rules-counter">
          {validRules.length}/{VALIDATION.RULES.MAX_RULES} rules
        </div>
      </div>

      <div className="rules-list">
        {rules.map((rule, index) => (
          <div key={index} className="rule-input-group">
            <div className="rule-number">{index + 1}.</div>
            <div className="rule-input-container">
              <input
                type="text"
                value={rule}
                onChange={(e) => handleRuleChange(index, e.target.value)}
                placeholder="e.g., The document must have a purpose section"
                className={`rule-input ${errors[index] ? 'error' : ''}`}
                maxLength={VALIDATION.RULES.MAX_LENGTH}
              />
              {errors[index] && (
                <div className="input-error">{errors[index]}</div>
              )}
            </div>
            {rules.length > 1 && (
              <button
                type="button"
                onClick={() => onRemoveRule(index)}
                className="remove-rule-btn"
                title="Remove rule"
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="rules-actions">
        {rules.length < VALIDATION.RULES.MAX_RULES && (
          <button
            type="button"
            onClick={() => onAddRule('')}
            className="add-rule-btn"
          >
            + Add Rule
          </button>
        )}
      </div>

      <div className="rule-examples">
        <h4>Quick Start - Click to add example rules:</h4>
        <div className="example-rules-grid">
          {EXAMPLE_RULES.map((exampleRule, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleAddExampleRule(exampleRule)}
              className="example-rule-btn"
              disabled={rules.length >= VALIDATION.RULES.MAX_RULES && !rules.some(r => !r.trim())}
            >
              {exampleRule}
            </button>
          ))}
        </div>
      </div>

      <div className="rules-guidelines">
        <h4>Rule Guidelines:</h4>
        <ul>
          <li>Be specific and clear in your rule statements</li>
          <li>Rules should be verifiable from the document text</li>
          <li>Use complete sentences for better analysis</li>
          <li>Focus on content requirements rather than formatting</li>
        </ul>
      </div>
    </div>
  );
};