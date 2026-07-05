// Sarathi — Base Agent
// Abstract base class for all specialist agents
// Provides: CIG access, action logging, compliance hook, response formatting

import { v4 as uuidv4 } from 'uuid';
import cig from '../data/customerIntelligenceGraph.js';

export class BaseAgent {
  constructor(agentType, displayName) {
    this.agentType = agentType;
    this.displayName = displayName;
    this.cig = cig;
  }

  // Log every action for compliance audit
  logAction(customerId, action, data = {}) {
    return this.cig.logAction({
      agentType: this.agentType,
      action,
      customerId,
      data: {
        ...data,
        agentDisplayName: this.displayName
      }
    });
  }

  // Format a response message with required metadata
  formatResponse(customerId, text, options = {}) {
    return {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      role: 'agent',
      agentType: this.agentType,
      agentName: this.displayName,
      text,
      customerId,
      // Explainability — required on every proactive/nudge message
      explainability: options.explainability || null,
      // Proactive flag
      isProactive: options.isProactive || false,
      // Quick action buttons
      quickActions: options.quickActions || [],
      // Additional data (cards, scores, badges etc)
      metadata: options.metadata || {},
      // Language
      language: options.language || 'en',
      // Whether this needs compliance check before sending
      requiresComplianceCheck: options.requiresComplianceCheck !== false
    };
  }

  // Generate explainability note for a response
  generateExplainability(reason, dataPoints = [], rulesBasis = []) {
    return {
      whyShowing: reason,
      dataPointsUsed: dataPoints,
      regulatoryBasis: rulesBasis,
      aiGenerated: true,
      timestamp: new Date().toISOString()
    };
  }

  // Get customer context for decision-making
  getCustomerContext(customerId) {
    const customer = this.cig.getCustomer(customerId);
    if (!customer) return null;
    return {
      profile: customer,
      recentConversation: this.cig.getConversation(customerId, 10),
      signals: this.cig.getUnprocessedSignals(customerId),
      unusedFeatures: this.cig.getUnusedFeatures(customerId),
      badges: this.cig.getBadges(customerId),
      digitalFluency: this.cig.getDigitalFluency(customerId),
      leadScore: this.cig.getLeadScore(customerId)
    };
  }
}
