// Sarathi — Engagement Agent
// Life-event detection, proactive outreach, Financial Health Companion, fraud verification

import { BaseAgent } from './baseAgent.js';
import { getTransactions, detectLifeEvents, generateSpendingSummary } from '../data/transactionStream.js';
import { searchProducts } from '../data/productKnowledge.js';

export class EngagementAgent extends BaseAgent {
  constructor() {
    super('engagement', 'Engagement Agent');
  }

  async handleMessage(customerId, message) {
    const context = this.getCustomerContext(customerId);
    const text = message.toLowerCase();

    const intent = this.detectEngagementIntent(text);
    this.logAction(customerId, 'message_received', { intent });

    switch (intent) {
      case 'financial_health':
        return this.handleFinancialHealth(customerId, context);
      case 'spending_analysis':
        return this.handleSpendingAnalysis(customerId, context);
      case 'life_events':
        return this.runLifeEventDetection(customerId);
      case 'fraud_verify':
        return this.handleFraudVerification(customerId, context);
      case 'savings_goals':
        return this.handleSavingsGoals(customerId, context);
      case 'why_reaching_out':
        return this.handleWhyReachingOut(customerId, context);
      default:
        return this.handleGeneral(customerId, context);
    }
  }

  detectEngagementIntent(text) {
    const intents = [
      { keywords: ['financial health', 'health check', 'digest', 'summary', 'overview'], intent: 'financial_health' },
      { keywords: ['spending', 'expense', 'where is my money', 'analysis', 'trends'], intent: 'spending_analysis' },
      { keywords: ['detect', 'life event', 'signals', 'analyze transactions'], intent: 'life_events' },
      { keywords: ['fraud', 'suspicious', 'unauthorized', 'not me', 'block card', 'verify'], intent: 'fraud_verify' },
      { keywords: ['savings', 'goal', 'save', 'target', 'emergency fund'], intent: 'savings_goals' },
      { keywords: ['why', 'reaching out', 'why this', 'explain'], intent: 'why_reaching_out' }
    ];

    for (const { keywords, intent } of intents) {
      if (keywords.some(k => text.includes(k))) return intent;
    }
    return 'general';
  }

  // ── Life-Event Detection ──
  async runLifeEventDetection(customerId) {
    const transactions = getTransactions(customerId);
    const events = detectLifeEvents(customerId, transactions);
    const responses = [];

    for (const event of events) {
      // Emit signal to CIG
      this.cig.emitSignal(event);

      // Generate proactive outreach
      const outreach = await this.generateOutreach(customerId, event);
      if (outreach) responses.push(outreach);
    }

    if (responses.length === 0) {
      responses.push(this.formatResponse(customerId, "I've analyzed your recent transactions and everything looks normal. No significant life events detected. I'll continue monitoring and let you know if I notice any patterns.", {
        quickActions: [
          { label: 'View Spending Summary', action: 'spending' },
          { label: 'Financial Health Check', action: 'health' }
        ]
      }));
    }

    return responses;
  }

  async generateOutreach(customerId, event) {
    const customer = this.cig.getCustomer(customerId);
    if (!customer) return null;

    switch (event.eventType || event.data?.eventType) {
      case 'salary_hike': {
        const products = searchProducts('investment SIP mutual fund returns', 2, customer.riskProfile);
        const productInfo = products.map(p => `• **${p.name}**: ${p.features[0]}`).join('\n');

        return this.formatResponse(customerId, `📊 **Financial Update Detected**\n\nHi ${customer.name.split(' ')[0]}, I noticed your salary has increased by ${event.data.changePercent}% this month — congratulations! 🎉\n\nThis could be a great time to consider putting the extra income to work:\n\n${productInfo}\n\n_The additional ₹${(event.data.currentSalary - event.data.previousSalary).toLocaleString()}/month, if invested, could grow significantly over time._`, {
          isProactive: true,
          explainability: this.generateExplainability(
            `We detected a ${event.data.changePercent}% increase in your salary credit this month compared to previous months`,
            ['salary_credit_analysis', 'month_over_month_comparison'],
            ['Proactive financial guidance', 'Product suitability based on risk profile']
          ),
          metadata: {
            lifeEvent: event.data,
            productRecommendation: {
              products: products.map(p => ({ id: p.id, name: p.name })),
              sourceProductId: products[0]?.id,
              ragGrounded: true
            }
          },
          quickActions: [
            { label: 'Tell me more about SIP', action: 'sip_info' },
            { label: 'Start investing', action: 'start_sip' },
            { label: 'Not interested', action: 'dismiss' }
          ]
        });
      }

      case 'external_loan': {
        return this.formatResponse(customerId, `💡 **We noticed something**\n\nHi ${customer.name.split(' ')[0]}, we detected a recurring EMI payment of ₹${event.data.emiAmount.toLocaleString()} to ${event.data.lender}.\n\nWe'd like to let you know that IDBI offers competitive balance transfer options that could potentially save you on interest. No pressure — just wanted you to be aware of the option.\n\n_Why we're reaching out: We analyze transaction patterns to provide helpful financial insights, not to sell products._`, {
          isProactive: true,
          explainability: this.generateExplainability(
            'Recurring EMI payment detected to an external lender — offering awareness of balance transfer option',
            ['recurring_transaction_pattern', 'external_emi_detection'],
            ['Customer benefit notification', 'No aggressive cross-selling']
          ),
          metadata: { lifeEvent: event.data },
          quickActions: [
            { label: 'Compare rates', action: 'balance_transfer' },
            { label: 'Not interested', action: 'dismiss' }
          ]
        });
      }

      case 'health_event': {
        const hasInsurance = customer.featureUsage?.insurance;
        let text = `🏥 **Health & Wellness Check-in**\n\nHi ${customer.name.split(' ')[0]}, I noticed some healthcare-related transactions recently. I hope everything is well.`;

        if (!hasInsurance) {
          const products = searchProducts('health insurance coverage hospital', 1, customer.riskProfile);
          text += `\n\nI wanted to gently mention that you don't currently have health insurance with us. A comprehensive health plan could help manage such expenses in the future.\n\n• **${products[0]?.name}**: ${products[0]?.features[0]}`;

          return this.formatResponse(customerId, text, {
            isProactive: true,
            explainability: this.generateExplainability(
              'Elevated healthcare spending detected in transaction history — proactive wellness check-in',
              ['merchant_category_analysis', 'spending_pattern_change'],
              ['Empathetic communication guidelines', 'No exploitation of health anxiety']
            ),
            metadata: {
              lifeEvent: event.data,
              productRecommendation: products[0] ? {
                products: [{ id: products[0].id, name: products[0].name }],
                sourceProductId: products[0].id,
                ragGrounded: true
              } : undefined
            },
            quickActions: [
              { label: 'Learn about health insurance', action: 'health_insurance' },
              { label: 'I\'m fine, thanks', action: 'dismiss' }
            ]
          });
        }

        text += '\n\nGood news — you already have health insurance with us. You can use cashless treatment at 5000+ network hospitals.';
        return this.formatResponse(customerId, text, {
          isProactive: true,
          explainability: this.generateExplainability(
            'Healthcare spending detected — wellness check-in with existing insurance reminder',
            ['merchant_category_analysis'],
            ['Empathetic communication']
          )
        });
      }

      case 'suspicious_transaction': {
        return this.formatResponse(customerId, `🚨 **Security Alert — Immediate Action Required**\n\nHi ${customer.name.split(' ')[0]}, we've detected an unusual transaction on your account:\n\n• **Amount:** ₹${event.data.amount.toLocaleString()}\n• **Merchant:** ${event.data.merchant}\n• **Status:** Flagged for verification\n\nWas this transaction authorized by you?`, {
          isProactive: true,
          explainability: this.generateExplainability(
            'Transaction flagged by fraud detection system — requires customer verification',
            ['transaction_pattern_anomaly', 'merchant_risk_score', 'amount_threshold'],
            ['RBI fraud prevention guidelines', 'Customer protection mandate']
          ),
          metadata: {
            fraudAlert: event.data,
            priority: 'high'
          },
          quickActions: [
            { label: '✅ Yes, this was me', action: 'fraud_confirm_ok' },
            { label: '❌ No, block my card!', action: 'fraud_block_card' },
            { label: '🤔 I\'m not sure', action: 'fraud_investigate' }
          ]
        });
      }

      default:
        return null;
    }
  }

  // ── Financial Health Companion ──
  handleFinancialHealth(customerId, context) {
    const transactions = getTransactions(customerId);
    const summary = generateSpendingSummary(transactions);
    const customer = context.profile;

    const topCats = summary.topCategories.map(c =>
      `• **${c.category}**: ₹${c.amount.toLocaleString()} (${c.percentage}%)`
    ).join('\n');

    const anomalies = summary.anomalies.length > 0
      ? `\n\n⚠️ **Anomalies:**\n${summary.anomalies.map(a => `• ${a}`).join('\n')}`
      : '';

    const savingsEmoji = summary.savingsRate > 30 ? '🟢' : summary.savingsRate > 15 ? '🟡' : '🔴';

    return [this.formatResponse(customerId, `💰 **Financial Health Digest — ${customer.name}**\n\n**Income:** ₹${summary.totalIncome.toLocaleString()}\n**Expenses:** ₹${summary.totalExpense.toLocaleString()}\n**Savings:** ₹${summary.savings.toLocaleString()} ${savingsEmoji}\n**Savings Rate:** ${summary.savingsRate}%\n\n📊 **Top Spending Categories:**\n${topCats}${anomalies}\n\n💡 **Tip:** ${summary.savingsRate > 20 ? 'Great savings rate! Consider investing the surplus via SIP for long-term wealth building.' : 'Your savings rate is below the recommended 20%. Consider setting up a recurring deposit to build an emergency fund.'}`, {
      isProactive: false,
      explainability: this.generateExplainability(
        'Personalized financial digest based on your transaction history',
        ['transaction_categorization', 'income_tracking', 'expense_analysis'],
        ['Financial wellness guidance', 'No sharing of data with third parties']
      ),
      metadata: {
        financialHealth: summary
      },
      quickActions: [
        { label: 'View Spending Trends', action: 'spending' },
        { label: 'Set Savings Goal', action: 'savings_goal' },
        { label: 'Start SIP', action: 'start_sip' }
      ]
    })];
  }

  handleSpendingAnalysis(customerId, context) {
    const transactions = getTransactions(customerId);
    const summary = generateSpendingSummary(transactions);

    const categories = summary.topCategories.map((c, i) => {
      const bar = '█'.repeat(Math.max(1, Math.round(c.percentage / 5))) + '░'.repeat(Math.max(0, 20 - Math.round(c.percentage / 5)));
      return `${i + 1}. **${c.category}** ${bar} ₹${c.amount.toLocaleString()} (${c.percentage}%)`;
    }).join('\n');

    return [this.formatResponse(customerId, `📊 **Spending Analysis**\n\n${categories}\n\n**Total Expenses:** ₹${summary.totalExpense.toLocaleString()}`, {
      explainability: this.generateExplainability(
        'Spending breakdown by category from your transaction history',
        ['transaction_categorization'],
        ['Financial transparency']
      ),
      metadata: { spending: summary }
    })];
  }

  handleFraudVerification(customerId, context) {
    return [this.formatResponse(customerId, `🔒 **Fraud Verification Process**\n\nI understand your concern. Let me help you verify and secure your account:\n\n1. **Reviewing** your recent transactions for any unauthorized activity\n2. **Your card** can be temporarily frozen if needed\n3. **A dispute** can be raised for any unrecognized transactions\n\nWould you like me to proceed with any of these actions?`, {
      explainability: this.generateExplainability(
        'Customer-initiated fraud verification request',
        ['customer_request'],
        ['RBI fraud response guidelines', 'Zero-liability policy']
      ),
      quickActions: [
        { label: 'Freeze my card', action: 'freeze_card' },
        { label: 'Show recent transactions', action: 'recent_txns' },
        { label: 'Raise a dispute', action: 'raise_dispute' },
        { label: 'Speak to an agent', action: 'human_agent' }
      ]
    })];
  }

  handleSavingsGoals(customerId, context) {
    return [this.formatResponse(customerId, `🎯 **Savings Goals**\n\nLet's set up a savings goal for you! Here are some popular goals:\n\n• 🏠 **Emergency Fund** — 6 months of expenses (Recommended: ₹3,00,000)\n• 🏖️ **Vacation Fund** — Save for your next trip\n• 🎓 **Education Fund** — Plan for future education expenses\n• 🚗 **New Vehicle** — Save for a down payment\n\nI can help you create a personalized savings plan with automatic transfers.`, {
      quickActions: [
        { label: 'Emergency Fund', action: 'goal_emergency' },
        { label: 'Vacation Fund', action: 'goal_vacation' },
        { label: 'Custom Goal', action: 'goal_custom' }
      ]
    })];
  }

  handleWhyReachingOut(customerId, context) {
    const recentSignals = this.cig.getSignals(customerId).slice(-3);
    if (recentSignals.length === 0) {
      return [this.formatResponse(customerId, "We haven't sent you any proactive messages recently. All our outreach is based on transaction patterns and is designed to help you make better financial decisions. You can always ask \"why am I seeing this?\" on any of our messages.")];
    }

    const explanations = recentSignals.map(s =>
      `• **${s.type.replace(/_/g, ' ')}**: ${s.data?.description || s.data?.reasoning || 'Pattern detected in your account activity'}`
    ).join('\n');

    return [this.formatResponse(customerId, `📋 **Why We Reached Out**\n\nHere are the recent signals that triggered our outreach:\n\n${explanations}\n\nAll our notifications are based on patterns in your transaction history. We never share your data with third parties, and you can opt out of any notification type.`, {
      quickActions: [
        { label: 'Manage notification preferences', action: 'notif_prefs' },
        { label: 'Got it, thanks', action: 'dismiss' }
      ]
    })];
  }

  handleGeneral(customerId, context) {
    return [this.formatResponse(customerId, "I'm your Financial Engagement companion. I can help you with:\n\n📊 **Financial Health Check** — Understand your money flows\n📈 **Spending Analysis** — Where your money goes\n🎯 **Savings Goals** — Plan and track your targets\n🔔 **Smart Alerts** — Life-event based financial guidance\n🔒 **Security** — Fraud detection and verification\n\nWhat would you like to explore?", {
      quickActions: [
        { label: 'Financial Health Check', action: 'health' },
        { label: 'Analyze Spending', action: 'spending' },
        { label: 'Set Savings Goal', action: 'savings_goal' },
        { label: 'Run Life-Event Scan', action: 'life_events' }
      ]
    })];
  }
}

export default new EngagementAgent();
