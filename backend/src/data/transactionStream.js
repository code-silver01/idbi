// Sarathi — Transaction Stream & Life-Event Detection Engine
// Generates realistic synthetic transactions and detects life-event signals

import cig from './customerIntelligenceGraph.js';

const MERCHANT_CATEGORIES = {
  SALARY: { name: 'Salary Credit', type: 'credit', category: 'salary' },
  GROCERY: { name: 'Grocery Store', type: 'debit', category: 'groceries' },
  RESTAURANT: { name: 'Restaurant', type: 'debit', category: 'dining' },
  FUEL: { name: 'Fuel Station', type: 'debit', category: 'fuel' },
  HOSPITAL: { name: 'Hospital/Clinic', type: 'debit', category: 'healthcare' },
  PHARMACY: { name: 'Pharmacy', type: 'debit', category: 'healthcare' },
  SCHOOL: { name: 'School/College', type: 'debit', category: 'education' },
  EMI: { name: 'EMI Payment', type: 'debit', category: 'loan_emi' },
  SUBSCRIPTION: { name: 'Subscription', type: 'debit', category: 'subscription' },
  SHOPPING: { name: 'Online Shopping', type: 'debit', category: 'shopping' },
  RENT: { name: 'Rent Payment', type: 'debit', category: 'housing' },
  INSURANCE: { name: 'Insurance Premium', type: 'debit', category: 'insurance' },
  INVESTMENT: { name: 'Investment', type: 'debit', category: 'investment' },
  TRANSFER: { name: 'Peer Transfer', type: 'debit', category: 'transfer' },
  BONUS: { name: 'Bonus Credit', type: 'credit', category: 'bonus' },
  REFUND: { name: 'Refund', type: 'credit', category: 'refund' },
  ATM: { name: 'ATM Withdrawal', type: 'debit', category: 'cash' },
  UTILITY: { name: 'Utility Bill', type: 'debit', category: 'utilities' },
  JEWELLERY: { name: 'Jewellery Store', type: 'debit', category: 'jewellery' },
  TRAVEL: { name: 'Travel Booking', type: 'debit', category: 'travel' },
  SUSPICIOUS: { name: 'Unknown Merchant', type: 'debit', category: 'suspicious' }
};

export function generateTransactionsForCustomer(customer, months = 3) {
  const transactions = [];
  const now = new Date();
  const salary = customer.monthlySalary || 30000;

  for (let m = months - 1; m >= 0; m--) {
    const monthDate = new Date(now);
    monthDate.setMonth(monthDate.getMonth() - m);

    // Salary credit (1st of each month)
    if (salary > 0) {
      const salaryAmount = m === 0 ? salary * 1.25 : salary; // 25% hike in current month for demo
      transactions.push({
        id: `TXN-${customer.id}-SAL-${m}`,
        customerId: customer.id,
        date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 1).toISOString(),
        amount: salaryAmount,
        ...MERCHANT_CATEGORIES.SALARY,
        merchant: customer.employer || 'Employer',
        description: `Salary credit from ${customer.employer || 'Employer'}`
      });
    }

    // Rent (5th of each month)
    const rent = Math.round(salary * 0.3);
    if (rent > 0) {
      transactions.push({
        id: `TXN-${customer.id}-RENT-${m}`,
        customerId: customer.id,
        date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 5).toISOString(),
        amount: rent,
        ...MERCHANT_CATEGORIES.RENT,
        merchant: 'Landlord',
        description: 'Monthly rent payment'
      });
    }

    // Groceries (multiple per month)
    for (let g = 0; g < 4; g++) {
      transactions.push({
        id: `TXN-${customer.id}-GRC-${m}-${g}`,
        customerId: customer.id,
        date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 7 + g * 7).toISOString(),
        amount: Math.round(2000 + Math.random() * 3000),
        ...MERCHANT_CATEGORIES.GROCERY,
        merchant: ['BigBasket', 'Reliance Fresh', 'DMart', 'More Supermarket'][g],
        description: 'Grocery purchase'
      });
    }

    // NEW EMI appearing in month 1 (signal: new loan elsewhere)
    if (m <= 1) {
      transactions.push({
        id: `TXN-${customer.id}-EMI-${m}`,
        customerId: customer.id,
        date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 10).toISOString(),
        amount: 15000,
        ...MERCHANT_CATEGORIES.EMI,
        merchant: 'HDFC Bank EMI',
        description: 'Personal Loan EMI - HDFC Bank'
      });
    }

    // Healthcare spending spike in recent months (signal: possible health event)
    if (m === 0 && customer.segment === 'salaried') {
      transactions.push({
        id: `TXN-${customer.id}-HOSP-${m}`,
        customerId: customer.id,
        date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 12).toISOString(),
        amount: 25000,
        ...MERCHANT_CATEGORIES.HOSPITAL,
        merchant: 'Apollo Hospital',
        description: 'Hospital visit'
      });
      transactions.push({
        id: `TXN-${customer.id}-PHAR-${m}`,
        customerId: customer.id,
        date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 13).toISOString(),
        amount: 5000,
        ...MERCHANT_CATEGORIES.PHARMACY,
        merchant: 'MedPlus Pharmacy',
        description: 'Medicine purchase'
      });
    }

    // Random daily expenses
    const dailyExpenses = [MERCHANT_CATEGORIES.RESTAURANT, MERCHANT_CATEGORIES.FUEL,
      MERCHANT_CATEGORIES.SHOPPING, MERCHANT_CATEGORIES.SUBSCRIPTION];
    for (let d = 0; d < 6; d++) {
      const cat = dailyExpenses[Math.floor(Math.random() * dailyExpenses.length)];
      transactions.push({
        id: `TXN-${customer.id}-DAILY-${m}-${d}`,
        customerId: customer.id,
        date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 3 + d * 4).toISOString(),
        amount: Math.round(200 + Math.random() * 2000),
        ...cat,
        merchant: ['Zomato', 'Indian Oil', 'Amazon', 'Netflix', 'Swiggy', 'Flipkart'][d],
        description: `${cat.name} transaction`
      });
    }

    // Suspicious transaction for fraud demo (only for primary demo customer in current month)
    if (m === 0 && customer.isDemoPrimary) {
      transactions.push({
        id: `TXN-${customer.id}-SUS-${m}`,
        customerId: customer.id,
        date: new Date(monthDate.getFullYear(), monthDate.getMonth(), 20).toISOString(),
        amount: 49999,
        ...MERCHANT_CATEGORIES.SUSPICIOUS,
        merchant: 'Unknown International Merchant',
        description: 'Unusual international transaction',
        isFlagged: true
      });
    }
  }

  return transactions.sort((a, b) => new Date(a.date) - new Date(b.date));
}

// ── Life-Event Detection Engine ──
export function detectLifeEvents(customerId, transactions) {
  const events = [];

  // 1. Salary hike detection (25%+ increase month-over-month)
  const salaryCredits = transactions
    .filter(t => t.category === 'salary')
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  if (salaryCredits.length >= 2) {
    const prev = salaryCredits[salaryCredits.length - 2].amount;
    const curr = salaryCredits[salaryCredits.length - 1].amount;
    const change = ((curr - prev) / prev) * 100;
    if (change > 15) {
      events.push({
        type: 'life_event_detected',
        eventType: 'salary_hike',
        customerId,
        data: {
          previousSalary: prev,
          currentSalary: curr,
          changePercent: Math.round(change),
          description: `Detected ${Math.round(change)}% salary increase (₹${prev.toLocaleString()} → ₹${curr.toLocaleString()})`,
          suggestedActions: ['investment_product', 'credit_card_upgrade', 'home_loan_preapproval'],
          reasoning: `Customer's salary credit increased by ${Math.round(change)}% this month. This suggests a promotion or salary revision. Good time to suggest investment products or credit limit enhancement.`
        },
        source: 'engagement_agent'
      });
    }
  }

  // 2. New EMI detection (loan taken elsewhere)
  const emiPayments = transactions.filter(t => t.category === 'loan_emi');
  const uniqueEmiMerchants = [...new Set(emiPayments.map(t => t.merchant))];
  const externalEmis = uniqueEmiMerchants.filter(m => !m.includes('IDBI'));
  if (externalEmis.length > 0) {
    events.push({
      type: 'life_event_detected',
      eventType: 'external_loan',
      customerId,
      data: {
        lender: externalEmis[0],
        emiAmount: emiPayments.find(t => t.merchant === externalEmis[0])?.amount || 0,
        description: `Detected recurring EMI payment to ${externalEmis[0]}`,
        suggestedActions: ['balance_transfer_offer', 'debt_consolidation'],
        reasoning: `Customer has a recurring EMI to ${externalEmis[0]}. This indicates an existing loan with another institution. Consider offering a balance transfer at a competitive rate.`
      },
      source: 'engagement_agent'
    });
  }

  // 3. Healthcare spending spike
  const healthcareSpend = transactions.filter(t => t.category === 'healthcare');
  const totalHealthcare = healthcareSpend.reduce((sum, t) => sum + t.amount, 0);
  if (totalHealthcare > 15000) {
    events.push({
      type: 'life_event_detected',
      eventType: 'health_event',
      customerId,
      data: {
        totalSpend: totalHealthcare,
        merchants: [...new Set(healthcareSpend.map(t => t.merchant))],
        description: `Detected elevated healthcare spending (₹${totalHealthcare.toLocaleString()})`,
        suggestedActions: ['health_insurance', 'personal_loan_medical', 'emergency_fund'],
        reasoning: `Customer's healthcare spending has spiked with transactions at hospitals and pharmacies totaling ₹${totalHealthcare.toLocaleString()}. If they don't have health insurance, this is a good time to suggest one. Approach with empathy.`
      },
      source: 'engagement_agent'
    });
  }

  // 4. Suspicious/fraud detection
  const suspicious = transactions.filter(t => t.isFlagged || t.category === 'suspicious');
  for (const txn of suspicious) {
    events.push({
      type: 'fraud_alert',
      eventType: 'suspicious_transaction',
      customerId,
      data: {
        transactionId: txn.id,
        amount: txn.amount,
        merchant: txn.merchant,
        description: `Suspicious transaction of ₹${txn.amount.toLocaleString()} at ${txn.merchant}`,
        suggestedActions: ['verification_call', 'card_freeze', 'dispute_raise'],
        reasoning: `An unusual transaction of ₹${txn.amount.toLocaleString()} was detected at "${txn.merchant}". This doesn't match the customer's typical spending pattern. Immediate verification required.`
      },
      source: 'engagement_agent',
      priority: 'high'
    });
  }

  return events;
}

// Generate spending summary for Financial Health Companion
export function generateSpendingSummary(transactions) {
  const categories = {};
  let totalIncome = 0;
  let totalExpense = 0;

  for (const txn of transactions) {
    if (txn.type === 'credit') {
      totalIncome += txn.amount;
    } else {
      totalExpense += txn.amount;
      categories[txn.category] = (categories[txn.category] || 0) + txn.amount;
    }
  }

  const sortedCategories = Object.entries(categories)
    .sort(([, a], [, b]) => b - a)
    .map(([cat, amount]) => ({
      category: cat,
      amount,
      percentage: Math.round((amount / totalExpense) * 100)
    }));

  return {
    totalIncome,
    totalExpense,
    savings: totalIncome - totalExpense,
    savingsRate: Math.round(((totalIncome - totalExpense) / totalIncome) * 100),
    topCategories: sortedCategories.slice(0, 5),
    anomalies: sortedCategories.filter(c => c.percentage > 30).map(c =>
      `${c.category} spending is ${c.percentage}% of total expenses — above normal threshold`
    )
  };
}

// Store generated transactions
const transactionStore = new Map();

export function getTransactions(customerId) {
  if (!transactionStore.has(customerId)) {
    const customer = cig.getCustomer(customerId);
    if (customer) {
      transactionStore.set(customerId, generateTransactionsForCustomer(customer));
    }
  }
  return transactionStore.get(customerId) || [];
}

export function getAllTransactions() {
  const customers = cig.getAllCustomers();
  for (const customer of customers) {
    if (!transactionStore.has(customer.id)) {
      transactionStore.set(customer.id, generateTransactionsForCustomer(customer));
    }
  }
  return transactionStore;
}
