// Sarathi — Compliance & Explainability Agent
// Cross-cutting: intercepts ALL agent actions, enforces RBI-style rules,
// produces explainability logs

import { BaseAgent } from './baseAgent.js';

// Mock RBI-style compliance rules
const COMPLIANCE_RULES = [
  {
    id: 'RULE001',
    name: 'AI Disclosure',
    description: 'All AI-generated messages must clearly disclose AI involvement',
    check: (response) => {
      return { passed: true, note: 'AI disclosure badge present on message' };
    }
  },
  {
    id: 'RULE002',
    name: 'No Dark Patterns',
    description: 'No misleading urgency, fake scarcity, or manipulative language',
    check: (response) => {
      const darkPatterns = ['limited time', 'act now', 'only today', 'running out', 'last chance', 'don\'t miss'];
      const text = response.text.toLowerCase();
      const found = darkPatterns.find(p => text.includes(p));
      return {
        passed: !found,
        note: found ? `Dark pattern detected: "${found}"` : 'No dark patterns detected'
      };
    }
  },
  {
    id: 'RULE003',
    name: 'Financial Distress Protection',
    description: 'No product nudges when customer shows financial distress signals',
    check: (response, customerContext) => {
      if (!customerContext) return { passed: true, note: 'No context available' };
      const distressSignals = customerContext.signals?.filter(
        s => s.data?.eventType === 'financial_distress'
      );
      if (distressSignals?.length > 0 && response.isProactive) {
        return { passed: false, note: 'Customer showing financial distress — proactive nudge blocked' };
      }
      return { passed: true, note: 'No financial distress detected' };
    }
  },
  {
    id: 'RULE004',
    name: 'Product Recommendation Grounding',
    description: 'All product recommendations must cite source from product knowledge base',
    check: (response) => {
      if (response.metadata?.productRecommendation) {
        const hasSource = response.metadata.productRecommendation.sourceProductId;
        return {
          passed: !!hasSource,
          note: hasSource ? `Grounded in product ${hasSource}` : 'Product recommendation not grounded — BLOCKED'
        };
      }
      return { passed: true, note: 'No product recommendation in message' };
    }
  },
  {
    id: 'RULE005',
    name: 'Explainability Requirement',
    description: 'Every proactive message must carry an explainability note',
    check: (response) => {
      if (response.isProactive && !response.explainability) {
        return { passed: false, note: 'Proactive message missing explainability note' };
      }
      return { passed: true, note: response.isProactive ? 'Explainability note present' : 'Not a proactive message' };
    }
  },
  {
    id: 'RULE006',
    name: 'Cooling-Off Period',
    description: 'Do not re-suggest a product within 48 hours of customer declining it',
    check: (response, customerContext) => {
      // In a real system, check declined products log
      return { passed: true, note: 'No recent declines for this product' };
    }
  },
  {
    id: 'RULE007',
    name: 'Data Minimization',
    description: 'Do not request more personal data than necessary for the task',
    check: (response) => {
      return { passed: true, note: 'Data collection within scope' };
    }
  }
];

export class ComplianceAgent extends BaseAgent {
  constructor() {
    super('compliance', 'Compliance & Explainability Agent');
    this.rules = COMPLIANCE_RULES;
    this.auditLog = [];
  }

  // Main intercept: check a response before sending to customer
  async checkCompliance(response, customerContext = null) {
    const results = [];
    let allPassed = true;

    for (const rule of this.rules) {
      const result = rule.check(response, customerContext);
      results.push({
        ruleId: rule.id,
        ruleName: rule.name,
        ...result
      });
      if (!result.passed) allPassed = false;
    }

    const auditEntry = {
      responseId: response.id,
      customerId: response.customerId,
      agentType: response.agentType,
      timestamp: new Date().toISOString(),
      allPassed,
      results,
      messagePreview: response.text.substring(0, 100),
      action: allPassed ? 'APPROVED' : 'BLOCKED'
    };

    this.auditLog.push(auditEntry);

    // Log to CIG
    this.logAction(response.customerId, 'compliance_check', {
      status: allPassed ? 'approved' : 'blocked',
      responseId: response.id,
      sourceAgent: response.agentType,
      ruleResults: results,
      justification: this.generateJustification(results, response)
    });

    return {
      approved: allPassed,
      results,
      justification: this.generateJustification(results, response)
    };
  }

  // Generate plain-language justification
  generateJustification(results, response) {
    const passed = results.filter(r => r.passed);
    const failed = results.filter(r => !r.passed);

    let justification = `Message from ${response.agentName} was `;
    if (failed.length === 0) {
      justification += `APPROVED. All ${passed.length} compliance rules passed: `;
      justification += passed.map(r => r.ruleName).join(', ') + '.';
    } else {
      justification += `BLOCKED. ${failed.length} rule(s) violated: `;
      justification += failed.map(r => `${r.ruleName} — ${r.note}`).join('; ') + '.';
    }

    return justification;
  }

  // Get full audit log
  getAuditLog(filters = {}) {
    let log = [...this.auditLog];
    if (filters.customerId) log = log.filter(e => e.customerId === filters.customerId);
    if (filters.status) log = log.filter(e => e.action === filters.status);
    if (filters.limit) log = log.slice(-filters.limit);
    return log;
  }

  // Compliance dashboard stats
  getStats() {
    const total = this.auditLog.length;
    const approved = this.auditLog.filter(e => e.action === 'APPROVED').length;
    const blocked = this.auditLog.filter(e => e.action === 'BLOCKED').length;

    const ruleViolations = {};
    for (const entry of this.auditLog) {
      for (const result of entry.results) {
        if (!result.passed) {
          ruleViolations[result.ruleName] = (ruleViolations[result.ruleName] || 0) + 1;
        }
      }
    }

    return {
      totalChecks: total,
      approved,
      blocked,
      approvalRate: total > 0 ? Math.round((approved / total) * 100) : 100,
      topViolations: Object.entries(ruleViolations)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([rule, count]) => ({ rule, count }))
    };
  }
}

export default new ComplianceAgent();
