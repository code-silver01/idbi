// Sarathi — Acquisition Agent
// Conversational onboarding, KYC, lead scoring, micro-moment detection

import { BaseAgent } from './baseAgent.js';
import { searchProducts } from '../data/productKnowledge.js';

const MULTILINGUAL = {
  en: {
    greeting: "Welcome to IDBI Bank! I'm Sarathi, your AI banking assistant. I'm here to help you get started with your banking journey. How can I assist you today?",
    kycPrompt: "To open your account, I'll need to verify your identity. Could you please share your Aadhaar number or upload a photo of your Aadhaar card?",
    kycSuccess: "Great news! Your identity has been successfully verified through DigiLocker. Your Aadhaar details match our records.",
    kycExtracted: "I've extracted the following details from your document:\n• Name: {name}\n• Aadhaar: {aadhaar}\n• Address: {address}\n\nDoes this look correct?",
    leadScoreIntro: "Based on your financial profile, I've prepared a personalized assessment for you.",
    accountOpened: "Congratulations! 🎉 Your IDBI Bank savings account has been opened successfully. Your account number is {accountNumber}. You're all set to start your digital banking journey!",
    microMomentFD: "I see you're interested in Fixed Deposits! Great choice for secure savings. Let me help you open one right away with a pre-filled application.",
    microMomentSIP: "Interested in SIP investments? Smart thinking! Let me show you our best options based on your profile.",
    languageAsk: "Which language would you prefer? / आप कौन सी भाषा पसंद करेंगे? / ನೀವು ಯಾವ ಭಾಷೆಯನ್ನು ಬಯಸುತ್ತೀರಿ?"
  },
  hi: {
    greeting: "IDBI बैंक में आपका स्वागत है! मैं सारथी हूं, आपका AI बैंकिंग सहायक। मैं आपकी बैंकिंग यात्रा शुरू करने में मदद करने के लिए यहां हूं। आज मैं आपकी कैसे मदद कर सकता हूं?",
    kycPrompt: "अपना खाता खोलने के लिए, मुझे आपकी पहचान सत्यापित करनी होगी। कृपया अपना आधार नंबर साझा करें या अपने आधार कार्ड की फोटो अपलोड करें।",
    kycSuccess: "बहुत बढ़िया! DigiLocker के माध्यम से आपकी पहचान सफलतापूर्वक सत्यापित हो गई है।",
    kycExtracted: "मैंने आपके दस्तावेज़ से निम्नलिखित विवरण निकाले हैं:\n• नाम: {name}\n• आधार: {aadhaar}\n• पता: {address}\n\nक्या यह सही है?",
    leadScoreIntro: "आपकी वित्तीय प्रोफ़ाइल के आधार पर, मैंने आपके लिए एक व्यक्तिगत मूल्यांकन तैयार किया है।",
    accountOpened: "बधाई हो! 🎉 आपका IDBI बैंक बचत खाता सफलतापूर्वक खोल दिया गया है। आपका खाता नंबर {accountNumber} है।",
    microMomentFD: "मैं देख रहा हूं कि आप फिक्स्ड डिपॉजिट में रुचि रखते हैं! सुरक्षित बचत के लिए बढ़िया विकल्प। मैं तुरंत एक पूर्व-भरा आवेदन तैयार कर रहा हूं।",
    microMomentSIP: "SIP निवेश में रुचि है? बहुत अच्छा! आपकी प्रोफ़ाइल के अनुसार सबसे अच्छे विकल्प दिखाता हूं।",
    languageAsk: "आप कौन सी भाषा पसंद करेंगे?"
  },
  kn: {
    greeting: "IDBI ಬ್ಯಾಂಕ್‌ಗೆ ಸ್ವಾಗತ! ನಾನು ಸಾರಥಿ, ನಿಮ್ಮ AI ಬ್ಯಾಂಕಿಂಗ್ ಸಹಾಯಕ. ನಿಮ್ಮ ಬ್ಯಾಂಕಿಂಗ್ ಪ್ರಯಾಣವನ್ನು ಪ್ರಾರಂಭಿಸಲು ನಾನು ಇಲ್ಲಿದ್ದೇನೆ. ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
    kycPrompt: "ನಿಮ್ಮ ಖಾತೆಯನ್ನು ತೆರೆಯಲು, ನಾನು ನಿಮ್ಮ ಗುರುತನ್ನು ಪರಿಶೀಲಿಸಬೇಕಾಗಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಆಧಾರ್ ಸಂಖ್ಯೆಯನ್ನು ಹಂಚಿಕೊಳ್ಳಿ.",
    kycSuccess: "ಅದ್ಭುತ! DigiLocker ಮೂಲಕ ನಿಮ್ಮ ಗುರುತನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಪರಿಶೀಲಿಸಲಾಗಿದೆ.",
    kycExtracted: "ನಿಮ್ಮ ದಾಖಲೆಯಿಂದ ಈ ವಿವರಗಳನ್ನು ಹೊರತೆಗೆಯಲಾಗಿದೆ:\n• ಹೆಸರು: {name}\n• ಆಧಾರ್: {aadhaar}\n• ವಿಳಾಸ: {address}\n\nಇದು ಸರಿಯಾಗಿದೆಯೇ?",
    leadScoreIntro: "ನಿಮ್ಮ ಹಣಕಾಸು ಪ್ರೊಫೈಲ್ ಆಧಾರದ ಮೇಲೆ, ನಾನು ವೈಯಕ್ತಿಕ ಮೌಲ್ಯಮಾಪನವನ್ನು ಸಿದ್ಧಪಡಿಸಿದ್ದೇನೆ.",
    accountOpened: "ಅಭಿನಂದನೆಗಳು! 🎉 ನಿಮ್ಮ IDBI ಬ್ಯಾಂಕ್ ಉಳಿತಾಯ ಖಾತೆ ಯಶಸ್ವಿಯಾಗಿ ತೆರೆಯಲಾಗಿದೆ.",
    microMomentFD: "ಫಿಕ್ಸೆಡ್ ಡೆಪಾಸಿಟ್‌ನಲ್ಲಿ ಆಸಕ್ತಿ ಇದೆಯೇ! ಸುರಕ್ಷಿತ ಉಳಿತಾಯಕ್ಕೆ ಉತ್ತಮ ಆಯ್ಕೆ.",
    microMomentSIP: "SIP ಹೂಡಿಕೆಯಲ್ಲಿ ಆಸಕ್ತಿ ಇದೆಯೇ? ಬುದ್ಧಿವಂತ ನಿರ್ಧಾರ!",
    languageAsk: "ನೀವು ಯಾವ ಭಾಷೆಯನ್ನು ಬಯಸುತ್ತೀರಿ?"
  }
};

export class AcquisitionAgent extends BaseAgent {
  constructor() {
    super('acquisition', 'Acquisition Agent');
  }

  async handleMessage(customerId, message, language = 'en') {
    const context = this.getCustomerContext(customerId);
    const customer = context?.profile;
    const lang = MULTILINGUAL[language] || MULTILINGUAL.en;
    const text = message.toLowerCase();

    // Detect intent
    const intent = this.detectIntent(text);

    this.logAction(customerId, 'message_received', {
      intent,
      language,
      messagePreview: text.substring(0, 50)
    });

    switch (intent) {
      case 'greeting':
      case 'onboarding':
        return this.handleGreeting(customerId, lang, customer);
      case 'kyc':
        return this.handleKYC(customerId, lang, customer);
      case 'language_select':
        return this.handleLanguageSelect(customerId, text);
      case 'fd_interest':
        return this.handleMicroMoment(customerId, 'fd', lang, customer);
      case 'sip_interest':
        return this.handleMicroMoment(customerId, 'sip', lang, customer);
      case 'account_open':
        return this.handleAccountOpen(customerId, lang, customer);
      case 'lead_score':
        return this.handleLeadScoring(customerId, lang, customer);
      case 'product_query':
        return this.handleProductQuery(customerId, text, lang, customer);
      default:
        return this.handleGeneral(customerId, text, lang, customer);
    }
  }

  detectIntent(text) {
    const intents = [
      { keywords: ['hello', 'hi', 'hey', 'start', 'namaste', 'begin', 'नमस्ते', 'ನಮಸ್ಕಾರ'], intent: 'greeting' },
      { keywords: ['onboard', 'new account', 'join', 'sign up', 'register', 'खाता खोलें'], intent: 'onboarding' },
      { keywords: ['kyc', 'aadhaar', 'aadhar', 'identity', 'verify', 'document', 'upload', 'आधार'], intent: 'kyc' },
      { keywords: ['hindi', 'kannada', 'english', 'language', 'भाषा', 'ಭಾಷೆ'], intent: 'language_select' },
      { keywords: ['fd', 'fixed deposit', 'फिक्स्ड डिपॉजिट', 'ಫಿಕ್ಸೆಡ್'], intent: 'fd_interest' },
      { keywords: ['sip', 'mutual fund', 'invest', 'एसआईपी', 'निवेश'], intent: 'sip_interest' },
      { keywords: ['open account', 'activate', 'create account', 'खाता बनाएं'], intent: 'account_open' },
      { keywords: ['score', 'eligibility', 'eligible', 'qualify', 'पात्रता'], intent: 'lead_score' },
      { keywords: ['product', 'loan', 'card', 'insurance', 'services', 'offer'], intent: 'product_query' }
    ];

    for (const { keywords, intent } of intents) {
      if (keywords.some(k => text.includes(k))) return intent;
    }
    return 'general';
  }

  handleGreeting(customerId, lang, customer) {
    const responses = [];

    responses.push(this.formatResponse(customerId, lang.greeting, {
      explainability: this.generateExplainability(
        'Greeting new/returning customer',
        ['customer_status', 'channel'],
        ['Standard welcome protocol']
      ),
      quickActions: [
        { label: 'Open New Account', action: 'open_account' },
        { label: 'Explore Products', action: 'products' },
        { label: 'Change Language', action: 'language' }
      ],
      language: Object.keys(MULTILINGUAL).find(k => MULTILINGUAL[k] === lang) || 'en'
    }));

    if (!customer || customer.accountStatus === 'new') {
      responses.push(this.formatResponse(customerId, lang.languageAsk, {
        quickActions: [
          { label: 'English', action: 'lang_en' },
          { label: 'हिंदी', action: 'lang_hi' },
          { label: 'ಕನ್ನಡ', action: 'lang_kn' }
        ]
      }));
    }

    return responses;
  }

  handleKYC(customerId, lang, customer) {
    // Simulate KYC verification via mock DigiLocker/Aadhaar API
    if (!customer) return [this.formatResponse(customerId, lang.kycPrompt)];

    const extractedData = {
      name: customer.name,
      aadhaar: customer.aadhaarNumber,
      address: `${customer.city}, India`
    };

    const extractedText = lang.kycExtracted
      .replace('{name}', extractedData.name)
      .replace('{aadhaar}', extractedData.aadhaar)
      .replace('{address}', extractedData.address);

    // Update KYC status
    this.cig.updateCustomer(customerId, { kycStatus: 'verified' });

    this.logAction(customerId, 'kyc_verification', {
      status: 'verified',
      method: 'DigiLocker',
      extractedFields: Object.keys(extractedData)
    });

    return [
      this.formatResponse(customerId, extractedText, {
        explainability: this.generateExplainability(
          'KYC data extracted from uploaded document using OCR',
          ['aadhaar_document', 'digilocker_api'],
          ['RBI KYC Guidelines', 'PMLA Act']
        ),
        metadata: {
          kycVerification: {
            status: 'verified',
            method: 'DigiLocker + Aadhaar OCR',
            extractedData
          }
        },
        quickActions: [
          { label: 'Yes, this is correct', action: 'kyc_confirm' },
          { label: 'No, update details', action: 'kyc_update' }
        ]
      }),
      this.formatResponse(customerId, lang.kycSuccess, {
        explainability: this.generateExplainability(
          'Identity verified through government DigiLocker service',
          ['digilocker_verification_result'],
          ['RBI Video KYC Guidelines 2024']
        )
      })
    ];
  }

  handleLanguageSelect(customerId, text) {
    let language = 'en';
    if (text.includes('hindi') || text.includes('हिंदी')) language = 'hi';
    else if (text.includes('kannada') || text.includes('ಕನ್ನಡ')) language = 'kn';

    this.cig.updateCustomer(customerId, { language });
    const lang = MULTILINGUAL[language];

    return [this.formatResponse(customerId, lang.greeting, {
      language,
      quickActions: [
        { label: language === 'en' ? 'Open Account' : language === 'hi' ? 'खाता खोलें' : 'ಖಾತೆ ತೆರೆಯಿರಿ', action: 'open_account' },
        { label: language === 'en' ? 'Explore Products' : language === 'hi' ? 'उत्पाद देखें' : 'ಉತ್ಪನ್ನಗಳು', action: 'products' }
      ]
    })];
  }

  handleMicroMoment(customerId, productType, lang, customer) {
    const query = productType === 'fd' ? 'fixed deposit safe guaranteed returns' : 'SIP mutual fund investment';
    const products = searchProducts(query, 2, customer?.riskProfile);

    const productInfo = products.map(p =>
      `**${p.name}**\n${p.description}\n• ${p.features.slice(0, 3).join('\n• ')}`
    ).join('\n\n');

    const text = productType === 'fd' ? lang.microMomentFD : lang.microMomentSIP;

    this.logAction(customerId, 'micro_moment_detected', {
      productType,
      productsRecommended: products.map(p => p.id)
    });

    return [
      this.formatResponse(customerId, text, {
        isProactive: false,
        explainability: this.generateExplainability(
          `Customer expressed interest in ${productType === 'fd' ? 'Fixed Deposits' : 'SIP investments'}`,
          ['user_message_intent', 'product_knowledge_base'],
          ['Product suitability matching based on risk profile']
        )
      }),
      this.formatResponse(customerId, `Here are our best options for you:\n\n${productInfo}`, {
        metadata: {
          productRecommendation: {
            products: products.map(p => ({ id: p.id, name: p.name })),
            sourceProductId: products[0]?.id,
            ragGrounded: true
          }
        },
        quickActions: products.map(p => ({
          label: `Apply for ${p.name.split(' - ')[0].replace('IDBI ', '')}`,
          action: `apply_${p.id}`
        }))
      })
    ];
  }

  handleAccountOpen(customerId, lang, customer) {
    const accountNumber = `IDBI${Date.now().toString().slice(-10)}`;

    this.cig.updateCustomer(customerId, {
      accountStatus: 'active',
      accountNumber,
      kycStatus: 'verified'
    });

    // Update lead score
    this.cig.updateLeadScore(customerId, 80,
      'Account opened successfully. High engagement potential based on onboarding behavior.'
    );

    // Emit signal for adoption agent
    this.cig.emitSignal({
      type: 'account_opened',
      customerId,
      data: { accountNumber },
      source: 'acquisition_agent'
    });

    const text = lang.accountOpened.replace('{accountNumber}', accountNumber);

    return [this.formatResponse(customerId, text, {
      explainability: this.generateExplainability(
        'New savings account opened after KYC verification',
        ['kyc_status', 'eligibility_check'],
        ['RBI Account Opening Guidelines']
      ),
      metadata: { accountNumber },
      quickActions: [
        { label: 'Set up UPI', action: 'setup_upi' },
        { label: 'Explore Features', action: 'features' },
        { label: 'View Dashboard', action: 'dashboard' }
      ]
    })];
  }

  handleLeadScoring(customerId, lang, customer) {
    // Alternative data-based lead scoring (mock Account Aggregator)
    const factors = [];
    let score = 40; // base

    if (customer) {
      if (customer.monthlySalary > 50000) { score += 15; factors.push('Above-average income (salary > ₹50K)'); }
      if (customer.monthlySalary > 100000) { score += 10; factors.push('High income bracket (salary > ₹1L)'); }
      if (customer.segment === 'salaried') { score += 10; factors.push('Stable salaried employment'); }
      if (customer.kycStatus === 'verified') { score += 10; factors.push('KYC verification completed'); }
      if (customer.age >= 25 && customer.age <= 40) { score += 5; factors.push('Prime banking age group (25-40)'); }
      if (customer.segment === 'premium') { score += 15; factors.push('Premium segment customer'); }
    }

    score = Math.min(score, 99);

    const reasoning = `Lead Score: ${score}/100\n\nScoring Factors:\n${factors.map((f, i) => `${i + 1}. ${f}`).join('\n')}\n\nRecommendation: ${score > 75 ? 'High priority — fast-track onboarding' : score > 50 ? 'Medium priority — nurture with targeted offers' : 'Standard pipeline — continue engagement'}`;

    this.cig.updateLeadScore(customerId, score, reasoning);

    return [this.formatResponse(customerId, `${lang.leadScoreIntro}\n\n${reasoning}`, {
      explainability: this.generateExplainability(
        'Lead score computed using alternative data signals',
        ['account_aggregator_feed', 'income_data', 'kyc_status', 'demographic_data'],
        ['Fair lending practices', 'No discriminatory scoring']
      ),
      metadata: {
        leadScore: { score, factors }
      }
    })];
  }

  handleProductQuery(customerId, text, lang, customer) {
    const products = searchProducts(text, 3, customer?.riskProfile);

    if (products.length === 0) {
      return [this.formatResponse(customerId, "I'd be happy to help you explore our banking products. Could you tell me what you're looking for? For example, savings, investments, loans, or insurance?", {
        quickActions: [
          { label: 'Fixed Deposits', action: 'fd' },
          { label: 'SIP / Mutual Funds', action: 'sip' },
          { label: 'Loans', action: 'loans' },
          { label: 'Insurance', action: 'insurance' },
          { label: 'Credit Cards', action: 'cards' }
        ]
      })];
    }

    const productCards = products.map(p =>
      `**${p.name}** (Match: ${p.relevanceScore}%)\n${p.description}\n\nKey Features:\n${p.features.slice(0, 4).map(f => `• ${f}`).join('\n')}\n\nEligibility: ${p.eligibility}`
    ).join('\n\n---\n\n');

    return [this.formatResponse(customerId, `Based on your query, here are the most relevant products:\n\n${productCards}`, {
      explainability: this.generateExplainability(
        'Products matched from knowledge base using your query and risk profile',
        ['user_query', 'risk_profile', 'product_knowledge_base'],
        ['Product suitability guidelines', 'SEBI mutual fund regulations']
      ),
      metadata: {
        productRecommendation: {
          products: products.map(p => ({ id: p.id, name: p.name, score: p.relevanceScore })),
          sourceProductId: products[0].id,
          ragGrounded: true
        }
      },
      quickActions: products.slice(0, 2).map(p => ({
        label: `Learn more: ${p.name.replace('IDBI ', '')}`,
        action: `detail_${p.id}`
      }))
    })];
  }

  handleGeneral(customerId, text, lang, customer) {
    // Try product search as fallback
    const products = searchProducts(text, 1, customer?.riskProfile);

    if (products.length > 0 && products[0].relevanceScore > 20) {
      return this.handleProductQuery(customerId, text, lang, customer);
    }

    return [this.formatResponse(customerId, "I can help you with:\n\n🏦 **Account Opening** — Quick digital onboarding\n📋 **KYC Verification** — Aadhaar-based instant verification\n💰 **Product Recommendations** — Personalized to your needs\n📊 **Financial Health Check** — Understand your spending patterns\n\nWhat would you like to explore?", {
      quickActions: [
        { label: 'Open Account', action: 'open_account' },
        { label: 'Verify KYC', action: 'kyc' },
        { label: 'Browse Products', action: 'products' },
        { label: 'Check Eligibility', action: 'lead_score' }
      ]
    })];
  }
}

export default new AcquisitionAgent();
