// Sarathi — Product Knowledge Base for RAG
// All product recommendations MUST be grounded against this data

export const PRODUCT_CATALOG = [
  {
    id: 'PROD001',
    name: 'IDBI Fixed Deposit',
    category: 'deposits',
    type: 'fixed_deposit',
    description: 'Secure fixed deposit with guaranteed returns. Available for tenures from 7 days to 10 years.',
    features: [
      'Interest rates from 3.50% to 7.25% p.a.',
      'Minimum deposit: ₹1,000',
      'Premature withdrawal allowed with 1% penalty',
      'Senior citizen extra 0.50% interest',
      'Auto-renewal facility available',
      'Loan against FD up to 90% of deposit value'
    ],
    eligibility: 'Any individual with a savings account. NRIs eligible for NRE/NRO FD.',
    interestRates: { '1year': 6.75, '2year': 7.00, '3year': 7.10, '5year': 7.25 },
    minAmount: 1000,
    maxAmount: null,
    riskLevel: 'low',
    suitableFor: ['conservative', 'moderate'],
    tags: ['safe', 'guaranteed', 'senior_citizen', 'tax_saver']
  },
  {
    id: 'PROD002',
    name: 'IDBI SIP - Mutual Fund Investment',
    category: 'investments',
    type: 'sip',
    description: 'Systematic Investment Plan for mutual fund investments. Start with as low as ₹500/month.',
    features: [
      'Start with ₹500/month minimum',
      'Choose from 50+ mutual fund schemes',
      'Flexible SIP dates (1st, 5th, 10th, 15th, 20th, 25th)',
      'Auto-debit from savings account',
      'Step-up SIP option: increase amount annually',
      'Pause SIP for up to 3 months without cancellation',
      'Real-time NAV tracking in app'
    ],
    eligibility: 'KYC-verified individual with active savings account. Must complete one-time CKYC registration.',
    minAmount: 500,
    maxAmount: null,
    riskLevel: 'moderate',
    suitableFor: ['moderate', 'aggressive'],
    tags: ['wealth_building', 'long_term', 'tax_saver', 'young_professionals']
  },
  {
    id: 'PROD003',
    name: 'IDBI Health Insurance',
    category: 'insurance',
    type: 'health_insurance',
    description: 'Comprehensive health insurance covering hospitalization, day-care procedures, and critical illness.',
    features: [
      'Sum insured from ₹3 lakh to ₹1 crore',
      'Cashless treatment at 5000+ network hospitals',
      'No claim bonus: 10% increase per claim-free year',
      'Pre and post hospitalization coverage (60/90 days)',
      'Day-care procedures covered (580+ procedures)',
      'Annual health check-up included',
      'Tax benefit under Section 80D'
    ],
    eligibility: 'Individuals aged 18-65 years. Family floater available for spouse and children.',
    minAmount: 5000,
    maxAmount: null,
    riskLevel: 'low',
    suitableFor: ['conservative', 'moderate', 'aggressive'],
    tags: ['protection', 'family', 'tax_saver', 'health']
  },
  {
    id: 'PROD004',
    name: 'IDBI Credit Card - Platinum',
    category: 'cards',
    type: 'credit_card',
    description: 'Premium credit card with reward points, airport lounge access, and fuel surcharge waiver.',
    features: [
      'Credit limit: ₹50,000 to ₹5,00,000',
      '2X reward points on online spends',
      'Complimentary airport lounge access (4/year)',
      '1% fuel surcharge waiver across all fuel stations',
      'EMI conversion on purchases above ₹2,500',
      'Contactless payments enabled',
      'Zero liability on unauthorized transactions',
      'Joining fee: ₹500 (waived on ₹50,000 annual spend)'
    ],
    eligibility: 'Salaried: min ₹25,000/month income. Self-employed: min ₹5 lakh annual ITR. Age: 21-60 years.',
    minAmount: 0,
    maxAmount: 500000,
    riskLevel: 'moderate',
    suitableFor: ['moderate', 'aggressive'],
    tags: ['rewards', 'travel', 'shopping', 'premium']
  },
  {
    id: 'PROD005',
    name: 'IDBI Personal Loan',
    category: 'loans',
    type: 'personal_loan',
    description: 'Instant personal loan with minimal documentation. Disbursal within 4 hours for existing customers.',
    features: [
      'Loan amount: ₹50,000 to ₹25,00,000',
      'Interest rate: 10.50% - 16.50% p.a.',
      'Tenure: 12 to 60 months',
      'No collateral required',
      'Minimal documentation for existing customers',
      'Flexible EMI options',
      'Part prepayment allowed after 6 months',
      'Top-up loan facility available'
    ],
    eligibility: 'Salaried: min ₹20,000/month. Self-employed: min ₹3 lakh annual income. Age: 23-58 years.',
    minAmount: 50000,
    maxAmount: 2500000,
    riskLevel: 'moderate',
    suitableFor: ['moderate'],
    tags: ['emergency', 'quick_disbursal', 'no_collateral']
  },
  {
    id: 'PROD006',
    name: 'UPI Autopay',
    category: 'payments',
    type: 'autopay',
    description: 'Set up automatic recurring payments via UPI for bills, subscriptions, SIP, and loan EMIs.',
    features: [
      'Auto-debit for recurring payments',
      'Supports daily, weekly, monthly, yearly frequency',
      'Set maximum transaction limit for safety',
      'Instant notification before each debit',
      'One-click setup for supported billers',
      'Cancel anytime from app',
      'Works with all UPI-enabled accounts'
    ],
    eligibility: 'Any customer with UPI-enabled savings account.',
    minAmount: 0,
    maxAmount: 200000,
    riskLevel: 'low',
    suitableFor: ['conservative', 'moderate', 'aggressive'],
    tags: ['convenience', 'automation', 'bills', 'recurring']
  },
  {
    id: 'PROD007',
    name: 'IDBI Savings Account - Smart',
    category: 'accounts',
    type: 'savings_account',
    description: 'Zero-balance digital savings account with instant activation and free debit card.',
    features: [
      'Zero minimum balance requirement',
      'Free RuPay debit card',
      'Instant account opening via Video KYC',
      'Interest rate: 2.70% - 3.00% p.a.',
      'Free NEFT/RTGS/IMPS transactions',
      'Free SMS and email alerts',
      'Integrated with UPI and mobile banking'
    ],
    eligibility: 'Indian resident aged 18+ with valid Aadhaar and PAN.',
    minAmount: 0,
    maxAmount: null,
    riskLevel: 'low',
    suitableFor: ['conservative', 'moderate', 'aggressive'],
    tags: ['basic', 'zero_balance', 'digital', 'first_account']
  },
  {
    id: 'PROD008',
    name: 'IDBI Home Loan',
    category: 'loans',
    type: 'home_loan',
    description: 'Affordable home loan with competitive interest rates and long tenure options.',
    features: [
      'Loan amount: ₹5 lakh to ₹10 crore',
      'Interest rate: 8.40% - 9.65% p.a.',
      'Tenure: up to 30 years',
      'Up to 90% of property value financed',
      'Balance transfer facility from other banks',
      'Tax benefit on principal (80C) and interest (24B)',
      'Special rates for women borrowers (-0.05%)',
      'Top-up loan available after 1 year'
    ],
    eligibility: 'Salaried: min ₹30,000/month. Self-employed: min ₹5 lakh annual ITR. Age: 23-65 at maturity.',
    minAmount: 500000,
    maxAmount: 100000000,
    riskLevel: 'moderate',
    suitableFor: ['moderate', 'conservative'],
    tags: ['housing', 'long_term', 'tax_saver', 'secured']
  },
  {
    id: 'PROD009',
    name: 'IDBI Tax Saver FD',
    category: 'deposits',
    type: 'tax_saver_fd',
    description: '5-year lock-in fixed deposit with tax deduction under Section 80C.',
    features: [
      'Lock-in period: 5 years',
      'Tax deduction up to ₹1.5 lakh under Section 80C',
      'Interest rate: 7.00% p.a.',
      'Senior citizen additional 0.50% interest',
      'Nomination facility available',
      'Joint holding allowed (tax benefit to first holder only)',
      'No premature withdrawal or loan against this FD'
    ],
    eligibility: 'Resident individuals and HUF.',
    minAmount: 100,
    maxAmount: 150000,
    riskLevel: 'low',
    suitableFor: ['conservative', 'moderate'],
    tags: ['tax_saver', 'guaranteed', 'safe', 'section_80c']
  },
  {
    id: 'PROD010',
    name: 'IDBI Bill Pay Service',
    category: 'payments',
    type: 'bill_pay',
    description: 'Pay all utility bills, recharges, and subscriptions from one place in the IDBI app.',
    features: [
      'Electricity, water, gas, broadband bill payments',
      'Mobile and DTH recharges',
      'Automatic bill fetch from 500+ billers',
      'Schedule future payments',
      'Bill payment history and receipts',
      'Cashback offers on select billers',
      'Set bill reminders'
    ],
    eligibility: 'Any IDBI savings account holder with mobile banking access.',
    minAmount: 0,
    maxAmount: null,
    riskLevel: 'low',
    suitableFor: ['conservative', 'moderate', 'aggressive'],
    tags: ['convenience', 'utility', 'cashback', 'daily_banking']
  },
  {
    id: 'PROD011',
    name: 'IDBI Recurring Deposit',
    category: 'deposits',
    type: 'recurring_deposit',
    description: 'Monthly fixed installment deposit for disciplined savings with competitive interest rates.',
    features: [
      'Monthly installment: ₹100 to ₹1,00,000',
      'Tenure: 6 months to 10 years',
      'Interest rate: 5.50% - 6.75% p.a.',
      'Auto-debit from savings account',
      'Premature withdrawal allowed after 3 months',
      'Loan facility up to 90% of deposit',
      'Good for building emergency fund'
    ],
    eligibility: 'Any individual with IDBI savings account.',
    minAmount: 100,
    maxAmount: 100000,
    riskLevel: 'low',
    suitableFor: ['conservative', 'moderate'],
    tags: ['savings', 'disciplined', 'monthly', 'safe']
  },
  {
    id: 'PROD012',
    name: 'IDBI Life Term Insurance',
    category: 'insurance',
    type: 'term_insurance',
    description: 'Pure protection term insurance plan with high coverage at affordable premiums.',
    features: [
      'Coverage: ₹25 lakh to ₹5 crore',
      'Premium starting at ₹490/month for ₹1 crore cover',
      'Policy term: 10 to 40 years',
      'Death benefit payout options: lump sum, monthly income, or combination',
      'Critical illness rider available',
      'Accidental death benefit rider',
      'Tax benefit under Section 80C on premiums',
      'Online policy issuance in 30 minutes'
    ],
    eligibility: 'Individuals aged 18-60 years. Medical tests may be required for high cover.',
    minAmount: 490,
    maxAmount: null,
    riskLevel: 'low',
    suitableFor: ['conservative', 'moderate', 'aggressive'],
    tags: ['protection', 'family', 'term_plan', 'affordable']
  },
  {
    id: 'PROD013',
    name: 'IDBI Digital Investment Dashboard',
    category: 'investments',
    type: 'investment_dashboard',
    description: 'Unified view of all investments — mutual funds, FDs, insurance, NPS — with AI-powered insights.',
    features: [
      'Consolidated portfolio view across all asset classes',
      'Real-time gain/loss tracking',
      'AI-generated portfolio health score',
      'Rebalancing suggestions based on risk profile',
      'Tax harvesting recommendations',
      'Goal-based investment tracking',
      'Comparison with benchmark indices',
      'Monthly portfolio digest via email'
    ],
    eligibility: 'Any IDBI customer with at least one investment product.',
    minAmount: 0,
    maxAmount: null,
    riskLevel: 'low',
    suitableFor: ['moderate', 'aggressive'],
    tags: ['portfolio', 'insights', 'tracking', 'premium']
  },
  {
    id: 'PROD014',
    name: 'IDBI Credit Card Controls',
    category: 'cards',
    type: 'card_controls',
    description: 'Advanced credit card security controls — set spending limits, block categories, enable/disable features.',
    features: [
      'Set daily/monthly spending limits',
      'Block specific merchant categories (gambling, liquor)',
      'Enable/disable international transactions',
      'Enable/disable online transactions',
      'Temporary card freeze/unfreeze',
      'Real-time transaction alerts with location',
      'Set ATM withdrawal limits separately',
      'Biometric authentication for high-value transactions'
    ],
    eligibility: 'Any IDBI credit card holder with mobile banking app.',
    minAmount: 0,
    maxAmount: null,
    riskLevel: 'low',
    suitableFor: ['conservative', 'moderate', 'aggressive'],
    tags: ['security', 'control', 'safety', 'cards']
  },
  {
    id: 'PROD015',
    name: 'IDBI Gold Loan',
    category: 'loans',
    type: 'gold_loan',
    description: 'Instant loan against gold ornaments at attractive interest rates with flexible repayment options.',
    features: [
      'Loan up to 75% of gold value',
      'Interest rate: 7.50% - 9.50% p.a.',
      'Tenure: 3 months to 36 months',
      'Minimal documentation',
      'Disbursal within 30 minutes',
      'Interest-only EMI option available',
      'Insured gold storage in bank vault',
      'Part-release of gold on partial repayment'
    ],
    eligibility: 'Any individual aged 18-70 years with gold ornaments (18K-24K).',
    minAmount: 10000,
    maxAmount: 5000000,
    riskLevel: 'low',
    suitableFor: ['conservative', 'moderate'],
    tags: ['quick_disbursal', 'secured', 'low_interest', 'emergency']
  }
];

// Simplified vector similarity for RAG (no external deps)
function cosineSimilarity(a, b) {
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

// Simple TF-IDF-ish vectorizer for demo
function textToVector(text, vocabulary) {
  const words = text.toLowerCase().split(/\W+/);
  const vector = new Array(vocabulary.length).fill(0);
  for (const word of words) {
    const idx = vocabulary.indexOf(word);
    if (idx !== -1) vector[idx]++;
  }
  return vector;
}

// Build vocabulary from all products
const allText = PRODUCT_CATALOG.map(p =>
  `${p.name} ${p.description} ${p.features.join(' ')} ${p.tags.join(' ')} ${p.category} ${p.type}`
).join(' ');
const VOCABULARY = [...new Set(allText.toLowerCase().split(/\W+/).filter(w => w.length > 2))];

// Pre-compute product vectors
const PRODUCT_VECTORS = PRODUCT_CATALOG.map(p => {
  const text = `${p.name} ${p.description} ${p.features.join(' ')} ${p.tags.join(' ')} ${p.category} ${p.type}`;
  return textToVector(text, VOCABULARY);
});

export function searchProducts(query, topK = 3, riskProfile = null) {
  const queryVector = textToVector(query, VOCABULARY);

  let results = PRODUCT_CATALOG.map((product, i) => ({
    product,
    score: cosineSimilarity(queryVector, PRODUCT_VECTORS[i])
  }))
  .filter(r => !isNaN(r.score) && r.score > 0)
  .sort((a, b) => b.score - a.score);

  if (riskProfile) {
    results = results.filter(r => r.product.suitableFor.includes(riskProfile));
  }

  return results.slice(0, topK).map(r => ({
    ...r.product,
    relevanceScore: Math.round(r.score * 100)
  }));
}

export function getProductById(productId) {
  return PRODUCT_CATALOG.find(p => p.id === productId);
}

export function getProductsByCategory(category) {
  return PRODUCT_CATALOG.filter(p => p.category === category);
}
