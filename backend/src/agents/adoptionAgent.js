// Sarathi — Adoption Agent
// Feature usage monitoring, micro-tutorials, Digital Fluency Score, gamification

import { BaseAgent } from './baseAgent.js';

const FEATURE_INFO = {
  upi: {
    name: 'UPI Payments',
    icon: '💳',
    description: 'Send and receive money instantly using UPI',
    tutorial: [
      { step: 1, title: 'Open UPI Setup', instruction: 'Tap the **"UPI"** icon on the home screen of your IDBI app', uiElement: 'HomeScreen → UPI Icon (bottom navigation)' },
      { step: 2, title: 'Link Account', instruction: 'Select **"Link New Account"** and choose your IDBI savings account', uiElement: 'UPI Setup → Link Account Button' },
      { step: 3, title: 'Create UPI PIN', instruction: 'Enter your **debit card details** and set a 6-digit UPI PIN', uiElement: 'UPI Setup → Create PIN Screen' },
      { step: 4, title: 'Send Your First Payment', instruction: 'Tap **"Send Money"**, enter UPI ID or scan QR, and enter amount', uiElement: 'UPI Home → Send Money Button' }
    ],
    points: 20,
    badge: 'upi_setup'
  },
  autopay: {
    name: 'UPI Autopay',
    icon: '🔄',
    description: 'Set up automatic recurring payments for bills and subscriptions',
    tutorial: [
      { step: 1, title: 'Access Autopay', instruction: 'Go to **UPI → Autopay** from the main menu', uiElement: 'UPI Section → Autopay Tab' },
      { step: 2, title: 'Add New Mandate', instruction: 'Tap **"+ New Autopay"** and search for the biller', uiElement: 'Autopay → Add New Button' },
      { step: 3, title: 'Set Parameters', instruction: 'Choose **frequency** (monthly/weekly), **amount**, and **start date**', uiElement: 'Autopay Setup → Frequency Dropdown' },
      { step: 4, title: 'Authorize', instruction: 'Enter your **UPI PIN** to authorize the recurring mandate', uiElement: 'Autopay → Authorize Screen' }
    ],
    points: 15,
    badge: 'autopay_master',
    prerequisite: 'upi'
  },
  sip: {
    name: 'SIP Investment',
    icon: '📈',
    description: 'Start a Systematic Investment Plan in mutual funds',
    tutorial: [
      { step: 1, title: 'Open Investments', instruction: 'Tap **"Invest"** on the bottom navigation bar', uiElement: 'BottomNav → Invest Tab' },
      { step: 2, title: 'Browse Funds', instruction: 'Select **"Start SIP"** and browse recommended mutual funds', uiElement: 'Invest → Start SIP Card' },
      { step: 3, title: 'Choose Fund & Amount', instruction: 'Select a fund, enter monthly SIP amount (min ₹500), and choose SIP date', uiElement: 'SIP Setup → Amount Input + Date Picker' },
      { step: 4, title: 'Complete KYC & Invest', instruction: 'Complete one-time CKYC if not done, then confirm your SIP', uiElement: 'SIP Setup → Confirm & Invest Button' }
    ],
    points: 25,
    badge: 'sip_started'
  },
  insurance: {
    name: 'Insurance',
    icon: '🛡️',
    description: 'Explore and purchase insurance products',
    tutorial: [
      { step: 1, title: 'Open Insurance Hub', instruction: 'Go to **"Insurance"** from the services menu', uiElement: 'Services Menu → Insurance' },
      { step: 2, title: 'Get Quote', instruction: 'Select insurance type (Health/Term/Motor) and enter details for a quote', uiElement: 'Insurance Hub → Get Quote Button' },
      { step: 3, title: 'Compare Plans', instruction: 'Review and **compare** plan options side by side', uiElement: 'Insurance → Compare Plans View' },
      { step: 4, title: 'Purchase', instruction: 'Select a plan, review terms, and complete payment', uiElement: 'Insurance → Buy Now Button' }
    ],
    points: 20,
    badge: 'insured'
  },
  billPay: {
    name: 'Bill Payments',
    icon: '📄',
    description: 'Pay utility bills, recharges, and subscriptions',
    tutorial: [
      { step: 1, title: 'Open Bill Pay', instruction: 'Tap **"Pay Bills"** on the home screen', uiElement: 'HomeScreen → Pay Bills Card' },
      { step: 2, title: 'Select Biller', instruction: 'Choose category (Electricity, Gas, Mobile) and select your provider', uiElement: 'Bill Pay → Category Selection' },
      { step: 3, title: 'Enter Details', instruction: 'Enter your **consumer number** or let the app auto-fetch', uiElement: 'Bill Pay → Consumer Number Input' },
      { step: 4, title: 'Pay', instruction: 'Review bill amount and tap **"Pay Now"** using UPI or account debit', uiElement: 'Bill Pay → Pay Now Button' }
    ],
    points: 10,
    badge: 'bill_pay'
  },
  creditCard: {
    name: 'Credit Card Controls',
    icon: '💎',
    description: 'Manage credit card settings and security controls',
    tutorial: [
      { step: 1, title: 'Access Card Controls', instruction: 'Go to **Cards → Manage** from the dashboard', uiElement: 'Dashboard → Cards Section → Manage' },
      { step: 2, title: 'Set Limits', instruction: 'Tap **"Spending Limits"** to set daily/monthly transaction caps', uiElement: 'Card Controls → Spending Limits' },
      { step: 3, title: 'Toggle Features', instruction: 'Enable/disable **international**, **online**, or **contactless** transactions', uiElement: 'Card Controls → Feature Toggles' }
    ],
    points: 15,
    badge: 'card_master'
  },
  investmentDashboard: {
    name: 'Investment Dashboard',
    icon: '📊',
    description: 'View consolidated portfolio with AI-powered insights',
    tutorial: [
      { step: 1, title: 'Open Portfolio', instruction: 'Tap **"Investments"** → **"My Portfolio"**', uiElement: 'Invest → My Portfolio Tab' },
      { step: 2, title: 'View Insights', instruction: 'Scroll to **"AI Insights"** section for portfolio health score', uiElement: 'Portfolio → AI Insights Card' },
      { step: 3, title: 'Set Goals', instruction: 'Tap **"+ Add Goal"** to set savings/investment targets', uiElement: 'Portfolio → Add Goal Button' }
    ],
    points: 15,
    badge: 'investor'
  }
};

const BADGE_INFO = {
  first_login: { name: 'First Steps', icon: '🌟', description: 'Logged into digital banking for the first time', points: 5 },
  upi_setup: { name: 'UPI Pioneer', icon: '💳', description: 'Set up UPI payments successfully', points: 20 },
  autopay_master: { name: 'Autopay Master', icon: '🔄', description: 'Set up your first autopay mandate', points: 15 },
  sip_started: { name: 'Smart Investor', icon: '📈', description: 'Started your first SIP', points: 25 },
  bill_pay: { name: 'Bill Slayer', icon: '📄', description: 'Paid your first bill digitally', points: 10 },
  card_master: { name: 'Card Master', icon: '💎', description: 'Configured credit card controls', points: 15 },
  insured: { name: 'Safety First', icon: '🛡️', description: 'Purchased an insurance product', points: 20 },
  investor: { name: 'Portfolio Pro', icon: '📊', description: 'Used the investment dashboard', points: 15 },
  digital_explorer: { name: 'Digital Explorer', icon: '🚀', description: 'Used 3+ digital features', points: 30 },
  digital_pro: { name: 'Digital Pro', icon: '👑', description: 'Achieved maximum digital fluency', points: 50 }
};

const FLUENCY_TIERS = [
  { name: 'Beginner', minScore: 0, maxScore: 20, color: '#94a3b8' },
  { name: 'Explorer', minScore: 21, maxScore: 45, color: '#3b82f6' },
  { name: 'Confident', minScore: 46, maxScore: 70, color: '#8b5cf6' },
  { name: 'Expert', minScore: 71, maxScore: 90, color: '#f59e0b' },
  { name: 'Digital Pro', minScore: 91, maxScore: 100, color: '#10b981' }
];

export class AdoptionAgent extends BaseAgent {
  constructor() {
    super('adoption', 'Adoption Agent');
  }

  async handleMessage(customerId, message) {
    const context = this.getCustomerContext(customerId);
    const text = message.toLowerCase();

    const intent = this.detectAdoptionIntent(text);

    this.logAction(customerId, 'message_received', { intent });

    switch (intent) {
      case 'feature_check':
        return this.handleFeatureCheck(customerId, context);
      case 'tutorial':
        return this.handleFrictionPoint(customerId, text, context);
      case 'fluency_score':
        return this.handleFluencyScore(customerId, context);
      case 'badges':
        return this.handleBadges(customerId, context);
      case 'setup_upi':
        return this.handleFeatureTutorial(customerId, 'upi', context);
      case 'setup_autopay':
        return this.handleFeatureTutorial(customerId, 'autopay', context);
      case 'setup_sip':
        return this.handleFeatureTutorial(customerId, 'sip', context);
      case 'setup_billpay':
        return this.handleFeatureTutorial(customerId, 'billPay', context);
      case 'friction_detected':
        return this.handleFrictionPoint(customerId, text, context);
      default:
        return this.suggestNextFeature(customerId, context);
    }
  }

  detectAdoptionIntent(text) {
    const intents = [
      { keywords: ['features', 'what can i do', 'explore', 'help me', 'options'], intent: 'feature_check' },
      { keywords: ['tutorial', 'how to', 'guide', 'show me', 'teach', 'walkthrough', 'steps'], intent: 'tutorial' },
      { keywords: ['score', 'fluency', 'progress', 'level', 'rank'], intent: 'fluency_score' },
      { keywords: ['badge', 'achievement', 'reward', 'milestone'], intent: 'badges' },
      { keywords: ['setup upi', 'upi', 'payment setup'], intent: 'setup_upi' },
      { keywords: ['autopay', 'automatic payment', 'recurring'], intent: 'setup_autopay' },
      { keywords: ['sip', 'invest', 'mutual fund'], intent: 'setup_sip' },
      { keywords: ['bill', 'pay bill', 'electricity', 'recharge'], intent: 'setup_billpay' },
      { keywords: ['failed', 'error', 'not working', 'stuck', 'problem', 'help'], intent: 'friction_detected' }
    ];

    for (const { keywords, intent } of intents) {
      if (keywords.some(k => text.includes(k))) return intent;
    }
    return 'suggest';
  }

  handleFeatureCheck(customerId, context) {
    const unused = context.unusedFeatures;
    const used = Object.entries(context.profile.featureUsage || {})
      .filter(([, v]) => v)
      .map(([k]) => k);

    const usedList = used.map(f => {
      const info = FEATURE_INFO[f];
      return info ? `${info.icon} **${info.name}** ✅` : `✅ ${f}`;
    }).join('\n');

    const unusedList = unused.map(f => {
      const info = FEATURE_INFO[f];
      return info ? `${info.icon} **${info.name}** — ${info.description}` : f;
    }).join('\n');

    return [this.formatResponse(customerId, `Here's your digital banking feature map:\n\n**Features You've Activated:**\n${usedList || 'None yet — let\'s get started!'}\n\n**Features to Explore:**\n${unusedList || 'You\'ve explored everything! 🎉'}`, {
      explainability: this.generateExplainability(
        'Showing personalized feature map based on your usage history',
        ['feature_usage_graph', 'account_activity'],
        ['Personalized digital adoption guidance']
      ),
      quickActions: unused.slice(0, 3).map(f => {
        const info = FEATURE_INFO[f];
        return { label: `Set up ${info?.name || f}`, action: `setup_${f}` };
      })
    })];
  }

  handleFeatureTutorial(customerId, featureKey, context) {
    const feature = FEATURE_INFO[featureKey];
    if (!feature) return this.suggestNextFeature(customerId, context);

    // Check prerequisite
    if (feature.prerequisite && !context.profile.featureUsage?.[feature.prerequisite]) {
      const prereq = FEATURE_INFO[feature.prerequisite];
      return [this.formatResponse(customerId, `Before setting up **${feature.name}**, you'll need to set up **${prereq.name}** first. Let me guide you through that!`, {
        quickActions: [{ label: `Set up ${prereq.name}`, action: `setup_${feature.prerequisite}` }]
      })];
    }

    const tutorialSteps = feature.tutorial.map(s =>
      `**Step ${s.step}: ${s.title}**\n${s.instruction}\n📍 _UI Location: ${s.uiElement}_`
    ).join('\n\n');

    // Mark feature as used and update fluency
    this.cig.markFeatureUsed(customerId, featureKey);
    const newBadges = [];
    if (feature.badge) {
      this.cig.awardBadge(customerId, feature.badge);
      newBadges.push(feature.badge);
    }

    // Check for Digital Explorer badge (3+ features)
    const usedCount = Object.values(context.profile.featureUsage || {}).filter(v => v).length + 1;
    if (usedCount >= 3 && !context.badges.includes('digital_explorer')) {
      this.cig.awardBadge(customerId, 'digital_explorer');
      newBadges.push('digital_explorer');
    }

    // Update fluency score
    const newScore = Math.min(100, (context.digitalFluency || 0) + feature.points);
    this.cig.updateDigitalFluency(customerId, newScore);

    this.logAction(customerId, 'tutorial_provided', {
      feature: featureKey,
      points: feature.points,
      newScore,
      badgesAwarded: newBadges
    });

    const responses = [
      this.formatResponse(customerId, `${feature.icon} **${feature.name} — Step-by-Step Guide**\n\n${tutorialSteps}`, {
        explainability: this.generateExplainability(
          `Contextual tutorial for ${feature.name} — a feature you haven't used yet`,
          ['feature_usage_graph', 'customer_segment'],
          ['Digital adoption best practices']
        ),
        metadata: {
          tutorial: { feature: featureKey, steps: feature.tutorial.length }
        }
      })
    ];

    // Badge notification
    if (newBadges.length > 0) {
      const badgeNotifs = newBadges.map(b => {
        const info = BADGE_INFO[b];
        return `${info.icon} **${info.name}** — ${info.description} (+${info.points} pts)`;
      }).join('\n');

      responses.push(this.formatResponse(customerId, `🎉 **Badge${newBadges.length > 1 ? 's' : ''} Earned!**\n\n${badgeNotifs}\n\n📊 **Digital Fluency Score:** ${newScore}/100`, {
        isProactive: true,
        explainability: this.generateExplainability(
          'Badge awarded for completing a digital banking milestone',
          ['feature_completion', 'milestone_tracking'],
          ['Gamified adoption encouragement']
        ),
        metadata: {
          gamification: {
            badges: newBadges.map(b => BADGE_INFO[b]),
            fluencyScore: newScore,
            tier: FLUENCY_TIERS.find(t => newScore >= t.minScore && newScore <= t.maxScore)
          }
        }
      }));
    }

    return responses;
  }

  handleFluencyScore(customerId, context) {
    const score = context.digitalFluency || 0;
    const tier = FLUENCY_TIERS.find(t => score >= t.minScore && score <= t.maxScore) || FLUENCY_TIERS[0];
    const badges = context.badges.map(b => BADGE_INFO[b]).filter(Boolean);
    const nextTier = FLUENCY_TIERS.find(t => t.minScore > score);

    const badgeList = badges.length > 0
      ? badges.map(b => `${b.icon} ${b.name}`).join('  |  ')
      : 'No badges yet — start exploring features!';

    let text = `📊 **Your Digital Fluency Score**\n\n`;
    text += `**Score:** ${score}/100\n`;
    text += `**Tier:** ${tier.name}\n`;
    text += `**Badges:** ${badgeList}\n`;
    if (nextTier) {
      text += `\n🎯 **Next Tier:** ${nextTier.name} (${nextTier.minScore - score} more points needed)`;
    }

    return [this.formatResponse(customerId, text, {
      explainability: this.generateExplainability(
        'Digital Fluency Score based on features activated and milestones reached',
        ['feature_usage_count', 'milestone_completions', 'login_frequency'],
        ['No personal financial data used for scoring']
      ),
      metadata: {
        gamification: {
          score,
          tier,
          badges: context.badges,
          nextTier
        }
      },
      quickActions: context.unusedFeatures.slice(0, 2).map(f => {
        const info = FEATURE_INFO[f];
        return { label: `Try ${info?.name || f}`, action: `setup_${f}` };
      })
    })];
  }

  handleBadges(customerId, context) {
    const earned = context.badges.map(b => BADGE_INFO[b]).filter(Boolean);
    const available = Object.entries(BADGE_INFO)
      .filter(([key]) => !context.badges.includes(key))
      .map(([, info]) => info);

    const earnedList = earned.map(b => `${b.icon} **${b.name}** — ${b.description} (+${b.points}pts)`).join('\n');
    const availableList = available.slice(0, 5).map(b => `${b.icon} ${b.name} — ${b.description}`).join('\n');

    return [this.formatResponse(customerId, `🏆 **Your Badges**\n\n**Earned (${earned.length}):**\n${earnedList || 'None yet!'}\n\n**Available (${available.length}):**\n${availableList}`, {
      metadata: {
        gamification: { earnedBadges: earned, availableBadges: available }
      }
    })];
  }

  handleFrictionPoint(customerId, text, context) {
    // Detect which feature the friction is about
    let featureKey = null;
    for (const [key, info] of Object.entries(FEATURE_INFO)) {
      if (text.includes(key) || text.includes(info.name.toLowerCase())) {
        featureKey = key;
        break;
      }
    }

    if (!featureKey) {
      return [this.formatResponse(customerId, "I'm sorry you're having trouble! Could you tell me which feature you're trying to use? I'll provide a step-by-step walkthrough.", {
        quickActions: Object.entries(FEATURE_INFO).slice(0, 4).map(([key, info]) => ({
          label: info.name,
          action: `setup_${key}`
        }))
      })];
    }

    this.logAction(customerId, 'friction_point_detected', {
      feature: featureKey,
      userMessage: text.substring(0, 100)
    });

    // Provide contextual micro-tutorial
    return this.handleFeatureTutorial(customerId, featureKey, context);
  }

  suggestNextFeature(customerId, context) {
    const unused = context.unusedFeatures;
    if (unused.length === 0) {
      return [this.formatResponse(customerId, "🎉 Amazing! You've explored all our digital banking features. You're a true Digital Pro!\n\nCheck your fluency score and badges to see your achievements.", {
        quickActions: [
          { label: 'View My Score', action: 'fluency_score' },
          { label: 'View Badges', action: 'badges' }
        ]
      })];
    }

    // Prioritize: UPI > billPay > autopay > sip > insurance > credit card
    const priority = ['upi', 'billPay', 'autopay', 'sip', 'insurance', 'creditCard', 'investmentDashboard'];
    const nextFeature = priority.find(f => unused.includes(f)) || unused[0];
    const info = FEATURE_INFO[nextFeature];

    if (!info) {
      return [this.formatResponse(customerId, "Let me help you explore more digital banking features!", {
        quickActions: unused.slice(0, 3).map(f => ({
          label: `Set up ${FEATURE_INFO[f]?.name || f}`,
          action: `setup_${f}`
        }))
      })];
    }

    return [this.formatResponse(customerId, `${info.icon} **Recommended Next Step: ${info.name}**\n\n${info.description}\n\n🎯 Complete this to earn **+${info.points} points** and the **${BADGE_INFO[info.badge]?.name || 'special'}** badge!\n\nWould you like a step-by-step walkthrough?`, {
      isProactive: true,
      explainability: this.generateExplainability(
        `Recommending ${info.name} as your next digital feature based on usage patterns`,
        ['feature_usage_graph', 'adoption_sequence_model'],
        ['Feature recommended based on typical adoption path for your segment']
      ),
      quickActions: [
        { label: `Yes, show me how`, action: `setup_${nextFeature}` },
        { label: 'Show other options', action: 'features' },
        { label: 'Check my score', action: 'fluency_score' }
      ]
    })];
  }

  // Proactive: called by orchestrator when it detects usage gaps
  generateAdoptionNudge(customerId) {
    const context = this.getCustomerContext(customerId);
    if (!context) return null;
    return this.suggestNextFeature(customerId, context);
  }
}

export default new AdoptionAgent();
