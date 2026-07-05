// Sarathi — Demo Flow Controller
// Pre-scripted 12-step journey for compelling 3-minute demo

import orchestrator from '../agents/orchestratorAgent.js';
import engagementAgent from '../agents/engagementAgent.js';
import cig from '../data/customerIntelligenceGraph.js';
import { getTransactions, detectLifeEvents } from '../data/transactionStream.js';

const DEMO_CUSTOMER_ID = 'CUST001'; // Priya Sharma

const DEMO_STEPS = [
  {
    step: 1,
    title: 'New Customer Arrives',
    description: 'Priya, a 28-year-old software engineer, opens the chat',
    delay: 0,
    action: async () => {
      return await orchestrator.processMessage(DEMO_CUSTOMER_ID, 'Hello! I want to open a bank account', 'app', 'en');
    }
  },
  {
    step: 2,
    title: 'Language Selection',
    description: 'Priya selects Hindi as preferred language',
    delay: 3000,
    action: async () => {
      return await orchestrator.processMessage(DEMO_CUSTOMER_ID, 'Hindi please', 'app', 'en');
    }
  },
  {
    step: 3,
    title: 'Onboarding Begins',
    description: 'Acquisition Agent greets in Hindi and starts onboarding',
    delay: 3000,
    action: async () => {
      return await orchestrator.processMessage(DEMO_CUSTOMER_ID, 'मुझे नया खाता खोलना है', 'app', 'hi');
    }
  },
  {
    step: 4,
    title: 'KYC Verification',
    description: 'Priya uploads Aadhaar — OCR extracts data, DigiLocker verifies',
    delay: 4000,
    action: async () => {
      return await orchestrator.processMessage(DEMO_CUSTOMER_ID, 'Here is my Aadhaar for KYC verification', 'app', 'hi');
    }
  },
  {
    step: 5,
    title: 'Lead Scoring',
    description: 'Account Aggregator feed analyzed, propensity score computed',
    delay: 3000,
    action: async () => {
      return await orchestrator.processMessage(DEMO_CUSTOMER_ID, 'Check my eligibility score', 'app', 'en');
    }
  },
  {
    step: 6,
    title: 'Account Opened',
    description: 'Pre-filled application approved, account activated instantly',
    delay: 3000,
    action: async () => {
      return await orchestrator.processMessage(DEMO_CUSTOMER_ID, 'Yes, open my account please', 'app', 'en');
    }
  },
  {
    step: 7,
    title: 'First Login — Feature Gap Detected',
    description: 'Adoption Agent detects Priya hasn\'t set up UPI',
    delay: 4000,
    action: async () => {
      return await orchestrator.processMessage(DEMO_CUSTOMER_ID, 'What features can I use?', 'app', 'en');
    }
  },
  {
    step: 8,
    title: 'Micro-Tutorial: UPI Setup',
    description: 'Step-by-step UPI autopay setup with actual UI element names',
    delay: 4000,
    action: async () => {
      return await orchestrator.processMessage(DEMO_CUSTOMER_ID, 'Show me how to set up UPI', 'app', 'en');
    }
  },
  {
    step: 9,
    title: 'Badge Earned!',
    description: 'Priya earns "UPI Pioneer" badge, fluency score updates',
    delay: 3000,
    action: async () => {
      return await orchestrator.processMessage(DEMO_CUSTOMER_ID, 'Show my digital fluency score and badges', 'app', 'en');
    }
  },
  {
    step: 10,
    title: 'Life Event: Salary Hike Detected',
    description: 'Engagement Agent spots 25% salary increase in transaction stream',
    delay: 5000,
    action: async () => {
      // Trigger life event detection
      const transactions = getTransactions(DEMO_CUSTOMER_ID);
      const events = detectLifeEvents(DEMO_CUSTOMER_ID, transactions);

      // Emit signals
      for (const event of events) {
        cig.emitSignal(event);
      }

      return await orchestrator.processMessage(DEMO_CUSTOMER_ID, 'Analyze my recent transactions for any signals', 'app', 'en');
    }
  },
  {
    step: 11,
    title: 'Proactive Investment Suggestion',
    description: 'Engagement Agent suggests SIP with full explainability',
    delay: 4000,
    action: async () => {
      return await orchestrator.processMessage(DEMO_CUSTOMER_ID, 'Tell me more about investing my extra income', 'app', 'en');
    }
  },
  {
    step: 12,
    title: 'Compliance Audit Complete',
    description: 'All actions logged, no violations, full explainability visible',
    delay: 3000,
    action: async () => {
      // Generate a financial health check as finale
      const responses = await orchestrator.processMessage(DEMO_CUSTOMER_ID, 'Show me my financial health summary', 'app', 'en');

      // Return combined with compliance stats
      return responses;
    }
  }
];

class DemoController {
  constructor() {
    this.currentStep = 0;
    this.isRunning = false;
    this.results = [];
    this.listeners = [];
  }

  reset() {
    this.currentStep = 0;
    this.isRunning = false;
    this.results = [];

    // Reset demo customer to fresh state
    cig.updateCustomer(DEMO_CUSTOMER_ID, {
      kycStatus: 'pending',
      accountStatus: 'new',
      digitalFluencyScore: 0,
      badges: [],
      leadScore: 0,
      featureUsage: {
        upi: false, autopay: false, sip: false, insurance: false,
        creditCard: false, fd: false, loan: false, netBanking: true,
        mobileBanking: true, billPay: false, investmentDashboard: false
      }
    });
    cig.clearConversation(DEMO_CUSTOMER_ID);
  }

  getSteps() {
    return DEMO_STEPS.map((s, i) => ({
      step: s.step,
      title: s.title,
      description: s.description,
      completed: i < this.currentStep,
      active: i === this.currentStep,
      delay: s.delay
    }));
  }

  async executeStep(stepIndex = null) {
    const idx = stepIndex !== null ? stepIndex : this.currentStep;
    if (idx >= DEMO_STEPS.length) {
      return { done: true, message: 'Demo complete!' };
    }

    const step = DEMO_STEPS[idx];
    this.isRunning = true;

    try {
      const responses = await step.action();
      const result = {
        step: step.step,
        title: step.title,
        description: step.description,
        responses: responses || [],
        timestamp: new Date().toISOString(),
        complianceLog: cig.getComplianceLog().slice(-5),
        customerState: cig.getCustomer(DEMO_CUSTOMER_ID)
      };

      this.results.push(result);
      this.currentStep = idx + 1;

      // Notify listeners
      for (const listener of this.listeners) {
        try { listener(result); } catch (e) { /* ignore */ }
      }

      return {
        done: idx + 1 >= DEMO_STEPS.length,
        ...result,
        nextStep: idx + 1 < DEMO_STEPS.length ? {
          step: DEMO_STEPS[idx + 1].step,
          title: DEMO_STEPS[idx + 1].title,
          delay: DEMO_STEPS[idx + 1].delay
        } : null
      };
    } catch (error) {
      console.error(`Demo step ${idx + 1} error:`, error);
      return { error: error.message, step: step.step };
    } finally {
      this.isRunning = false;
    }
  }

  async runAll(onStep = null) {
    this.reset();
    const allResults = [];

    for (let i = 0; i < DEMO_STEPS.length; i++) {
      const result = await this.executeStep(i);
      allResults.push(result);
      if (onStep) onStep(result);
      if (result.error) break;
    }

    return allResults;
  }

  onStepComplete(callback) {
    this.listeners.push(callback);
  }

  getState() {
    return {
      currentStep: this.currentStep,
      totalSteps: DEMO_STEPS.length,
      isRunning: this.isRunning,
      results: this.results,
      customer: cig.getCustomer(DEMO_CUSTOMER_ID),
      progress: Math.round((this.currentStep / DEMO_STEPS.length) * 100)
    };
  }
}

export default new DemoController();
