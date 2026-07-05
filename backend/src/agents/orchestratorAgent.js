// Sarathi — Orchestrator Agent
// Central routing, intent classification, multi-agent coordination

import { BaseAgent } from './baseAgent.js';
import acquisitionAgent from './acquisitionAgent.js';
import adoptionAgent from './adoptionAgent.js';
import engagementAgent from './engagementAgent.js';
import complianceAgent from './complianceAgent.js';
import cig from '../data/customerIntelligenceGraph.js';
import { GoogleGenAI, Type } from '@google/genai';

let aiInstance = null;
const getAI = () => {
  if (!aiInstance) aiInstance = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return aiInstance;
};

export class OrchestratorAgent extends BaseAgent {
  constructor() {
    super('orchestrator', 'Sarathi Orchestrator');
    this.agents = {
      acquisition: acquisitionAgent,
      adoption: adoptionAgent,
      engagement: engagementAgent,
      compliance: complianceAgent
    };
  }

  // Main entry point for all customer interactions
  async processMessage(customerId, message, channel = 'app', language = 'en') {
    // Store incoming message in CIG
    cig.addMessage(customerId, {
      role: 'user',
      text: message,
      channel
    });

    // Classify intent and route
    let routing;
    try {
      routing = await this.classifyAndRoute(message, customerId);
    } catch (e) {
      console.error('Gemini routing error, falling back to general:', e);
      routing = { intent: 'general', agents: ['acquisition'], reasoning: 'Fallback due to error' };
    }

    this.logAction(customerId, 'routing_decision', {
      intent: routing.intent,
      targetAgents: routing.agents,
      channel,
      language,
      reasoning: routing.reasoning
    });

    // Execute agent(s) in sequence
    let allResponses = [];
    for (const agentName of routing.agents) {
      const agent = this.agents[agentName];
      if (!agent) continue;

      try {
        const responses = await agent.handleMessage(customerId, message, language);
        if (Array.isArray(responses)) {
          allResponses.push(...responses);
        } else if (responses) {
          allResponses.push(responses);
        }
      } catch (error) {
        console.error(`Agent ${agentName} error:`, error);
        allResponses.push(this.formatResponse(customerId, "I encountered a brief issue. Let me try again — how can I help you?", {
          metadata: { error: true }
        }));
      }
    }

    // Run compliance check on each response
    const checkedResponses = [];
    for (const response of allResponses) {
      if (response.requiresComplianceCheck !== false) {
        const context = this.getCustomerContext(customerId);
        const check = await complianceAgent.checkCompliance(response, context);
        if (check.approved) {
          response.complianceStatus = 'approved';
          response.complianceJustification = check.justification;
          checkedResponses.push(response);
        } else {
          // Log blocked message but don't send to customer
          this.logAction(customerId, 'message_blocked', {
            reason: check.justification,
            originalAgent: response.agentType
          });
        }
      } else {
        checkedResponses.push(response);
      }
    }

    // Store responses in CIG
    for (const resp of checkedResponses) {
      cig.addMessage(customerId, {
        role: 'agent',
        agentType: resp.agentType,
        text: resp.text,
        channel,
        explainability: resp.explainability,
        metadata: resp.metadata
      });
    }

    return checkedResponses;
  }

  // Intent classification and routing logic using Gemini
  async classifyAndRoute(message, customerId) {
    const customer = cig.getCustomer(customerId);
    const customerContext = customer ? `Customer Segment: ${customer.segment}, KYC: ${customer.kycStatus}, Account: ${customer.accountStatus}` : 'New/Unknown Customer';

    const prompt = `You are the Sarathi Orchestrator Router. Classify the intent of the following customer message and route it to the appropriate agents.
    
    Customer Message: "${message}"
    Context: ${customerContext}
    
    Available Agents:
    1. "acquisition" - Handles onboarding, KYC, language selection, general queries, product info (RAG).
    2. "adoption" - Handles feature tutorials (UPI, Autopay, etc.), digital fluency, badges, stuck/failed flows.
    3. "engagement" - Handles financial health digests, spending analysis, savings goals, life-event detection, and FRAUD/SECURITY alerts (highest priority).
    
    Select the best agent(s) (usually just one, but can be multiple if needed).
    Provide a clear intent name (e.g. "fraud_alert", "onboarding", "product_query") and a brief reasoning.`;

    const response = await getAI().models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intent: { type: Type.STRING, description: "The classified intent" },
            agents: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Array of agent names (acquisition, adoption, engagement)" },
            reasoning: { type: Type.STRING, description: "Why these agents were selected" }
          },
          required: ["intent", "agents", "reasoning"]
        }
      }
    });

    return JSON.parse(response.text);
  }

  // Get orchestrator stats
  getRoutingStats() {
    const actions = cig.getActions({ agentType: 'orchestrator' })
      .filter(a => a.action === 'routing_decision');

    const byAgent = {};
    const byIntent = {};
    for (const action of actions) {
      for (const agent of action.data.targetAgents || []) {
        byAgent[agent] = (byAgent[agent] || 0) + 1;
      }
      const intent = action.data.intent || 'unknown';
      byIntent[intent] = (byIntent[intent] || 0) + 1;
    }

    return {
      totalRouted: actions.length,
      byAgent,
      byIntent
    };
  }
}

export default new OrchestratorAgent();
