// Sarathi — Customer Intelligence Graph
// Central shared state for all agents — pub/sub for cross-agent signals

import { v4 as uuidv4 } from 'uuid';
import { generateCustomers } from './syntheticData.js';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, addDoc, collection } from 'firebase/firestore';

let db = null;
let fbInitDone = false;

function getDb() {
  if (fbInitDone) return db;
  fbInitDone = true;
  try {
    if (process.env.FIREBASE_API_KEY) {
      const app = initializeApp({
        apiKey: process.env.FIREBASE_API_KEY,
        authDomain: process.env.FIREBASE_AUTH_DOMAIN,
        projectId: process.env.FIREBASE_PROJECT_ID,
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.FIREBASE_APP_ID,
        measurementId: process.env.FIREBASE_MEASUREMENT_ID
      });
      db = getFirestore(app);
      console.log('Firebase initialized for background sync');
    }
  } catch (e) {
    console.error('Firebase init error:', e);
  }
  return db;
}

class CustomerIntelligenceGraph {
  constructor() {
    this.customers = new Map();
    this.conversations = new Map();
    this.agentActions = [];
    this.signals = [];
    this.signalSubscribers = new Map();
    this.leadScores = new Map();
    this.digitalFluencyScores = new Map();
    this.badges = new Map();
    this._initialized = false;
  }

  initialize() {
    if (this._initialized) return;
    const customers = generateCustomers();
    for (const customer of customers) {
      this.customers.set(customer.id, { ...customer });
      this.conversations.set(customer.id, []);
      this.leadScores.set(customer.id, customer.leadScore);
      this.digitalFluencyScores.set(customer.id, customer.digitalFluencyScore);
      this.badges.set(customer.id, [...(customer.badges || [])]);
    }
    this._initialized = true;
  }

  // ── Customer Operations ──
  getCustomer(customerId) {
    return this.customers.get(customerId) || null;
  }

  getAllCustomers() {
    return Array.from(this.customers.values());
  }

  updateCustomer(customerId, updates) {
    const customer = this.customers.get(customerId);
    if (!customer) return null;
    const updated = { ...customer, ...updates };
    this.customers.set(customerId, updated);
    
    const currentDb = getDb();
    if (currentDb) {
      setDoc(doc(currentDb, 'customers', customerId), updated, { merge: true }).catch(console.error);
    }
    
    return updated;
  }

  getCustomersBySegment(segment) {
    return this.getAllCustomers().filter(c => c.segment === segment);
  }

  // ── Conversation State ──
  addMessage(customerId, message) {
    const convo = this.conversations.get(customerId) || [];
    const msg = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      ...message
    };
    convo.push(msg);
    this.conversations.set(customerId, convo);
    
    const currentDb = getDb();
    if (currentDb) {
      setDoc(doc(currentDb, `customers/${customerId}/conversations`, msg.id), msg).catch(console.error);
    }
    
    return msg;
  }

  getConversation(customerId, limit = 50) {
    const convo = this.conversations.get(customerId) || [];
    return convo.slice(-limit);
  }

  clearConversation(customerId) {
    this.conversations.set(customerId, []);
  }

  // ── Agent Action Logging ──
  logAction(action) {
    const entry = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      ...action
    };
    this.agentActions.push(entry);
    
    const currentDb = getDb();
    if (currentDb) {
      setDoc(doc(currentDb, 'agentActions', entry.id), entry).catch(console.error);
    }
    
    return entry;
  }

  getActions(filters = {}) {
    let actions = [...this.agentActions];
    if (filters.customerId) actions = actions.filter(a => a.customerId === filters.customerId);
    if (filters.agentType) actions = actions.filter(a => a.agentType === filters.agentType);
    if (filters.limit) actions = actions.slice(-filters.limit);
    return actions;
  }

  getRecentActions(limit = 50) {
    return this.agentActions.slice(-limit);
  }

  // ── Signal System (Cross-Agent Intelligence) ──
  emitSignal(signal) {
    const entry = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      processed: false,
      ...signal
    };
    this.signals.push(entry);

    // Notify subscribers
    const subs = this.signalSubscribers.get(signal.type) || [];
    for (const callback of subs) {
      try { callback(entry); } catch (e) { console.error('Signal handler error:', e); }
    }
    
    const currentDb = getDb();
    if (currentDb) {
      setDoc(doc(currentDb, 'signals', entry.id), entry).catch(console.error);
    }
    
    return entry;
  }

  onSignal(signalType, callback) {
    const subs = this.signalSubscribers.get(signalType) || [];
    subs.push(callback);
    this.signalSubscribers.set(signalType, subs);
  }

  getSignals(customerId = null) {
    if (customerId) return this.signals.filter(s => s.customerId === customerId);
    return [...this.signals];
  }

  getUnprocessedSignals(customerId = null) {
    let signals = this.signals.filter(s => !s.processed);
    if (customerId) signals = signals.filter(s => s.customerId === customerId);
    return signals;
  }

  markSignalProcessed(signalId) {
    const signal = this.signals.find(s => s.id === signalId);
    if (signal) signal.processed = true;
  }

  // ── Lead Scoring ──
  updateLeadScore(customerId, score, reasoning) {
    this.leadScores.set(customerId, score);
    const customer = this.customers.get(customerId);
    if (customer) {
      customer.leadScore = score;
      this.customers.set(customerId, customer);
    }
    this.logAction({
      agentType: 'acquisition',
      action: 'lead_score_update',
      customerId,
      data: { score, reasoning }
    });
    return { customerId, score, reasoning };
  }

  getLeadScore(customerId) {
    return this.leadScores.get(customerId) || 0;
  }

  // ── Digital Fluency ──
  updateDigitalFluency(customerId, score) {
    this.digitalFluencyScores.set(customerId, score);
    const customer = this.customers.get(customerId);
    if (customer) {
      customer.digitalFluencyScore = score;
      this.customers.set(customerId, customer);
    }
    return score;
  }

  getDigitalFluency(customerId) {
    return this.digitalFluencyScores.get(customerId) || 0;
  }

  awardBadge(customerId, badge) {
    const badges = this.badges.get(customerId) || [];
    if (!badges.includes(badge)) {
      badges.push(badge);
      this.badges.set(customerId, badges);
      const customer = this.customers.get(customerId);
      if (customer) {
        customer.badges = badges;
        this.customers.set(customerId, customer);
      }
      this.emitSignal({
        type: 'badge_earned',
        customerId,
        data: { badge },
        source: 'adoption_agent'
      });
    }
    return badges;
  }

  getBadges(customerId) {
    return this.badges.get(customerId) || [];
  }

  // ── Feature Usage ──
  markFeatureUsed(customerId, feature) {
    const customer = this.customers.get(customerId);
    if (customer && customer.featureUsage) {
      customer.featureUsage[feature] = true;
      this.customers.set(customerId, customer);
    }
  }

  getUnusedFeatures(customerId) {
    const customer = this.customers.get(customerId);
    if (!customer || !customer.featureUsage) return [];
    return Object.entries(customer.featureUsage)
      .filter(([, used]) => !used)
      .map(([feature]) => feature);
  }

  // ── Dashboard Analytics ──
  getAcquisitionFunnel() {
    const customers = this.getAllCustomers();
    return {
      total: customers.length,
      newLeads: customers.filter(c => c.accountStatus === 'new').length,
      kycPending: customers.filter(c => c.kycStatus === 'pending').length,
      kycVerified: customers.filter(c => c.kycStatus === 'verified').length,
      active: customers.filter(c => c.accountStatus === 'active').length,
      avgLeadScore: Math.round(customers.reduce((sum, c) => sum + (c.leadScore || 0), 0) / customers.length),
      bySegment: {
        salaried: customers.filter(c => c.segment === 'salaried').length,
        gig_worker: customers.filter(c => c.segment === 'gig_worker').length,
        first_time_digital: customers.filter(c => c.segment === 'first_time_digital').length,
        premium: customers.filter(c => c.segment === 'premium').length
      }
    };
  }

  getAdoptionHeatmap() {
    const customers = this.getAllCustomers().filter(c => c.accountStatus === 'active');
    const features = ['upi', 'autopay', 'sip', 'insurance', 'creditCard', 'fd', 'loan', 'netBanking', 'mobileBanking', 'billPay', 'investmentDashboard'];
    const heatmap = {};
    for (const feature of features) {
      const adopters = customers.filter(c => c.featureUsage && c.featureUsage[feature]);
      heatmap[feature] = {
        adopted: adopters.length,
        total: customers.length,
        percentage: Math.round((adopters.length / customers.length) * 100)
      };
    }
    return {
      features: heatmap,
      avgFluencyScore: Math.round(customers.reduce((sum, c) => sum + (c.digitalFluencyScore || 0), 0) / customers.length),
      totalBadgesAwarded: customers.reduce((sum, c) => sum + (c.badges?.length || 0), 0)
    };
  }

  getEngagementTimeline() {
    return this.signals
      .filter(s => ['life_event_detected', 'proactive_outreach', 'fraud_alert', 'financial_health_update'].includes(s.type))
      .slice(-50)
      .map(s => ({
        id: s.id,
        timestamp: s.timestamp,
        type: s.type,
        customerId: s.customerId,
        customerName: this.customers.get(s.customerId)?.name || 'Unknown',
        data: s.data,
        source: s.source
      }));
  }

  getComplianceLog() {
    return this.agentActions
      .filter(a => a.agentType === 'compliance')
      .slice(-100)
      .map(a => ({
        id: a.id,
        timestamp: a.timestamp,
        action: a.action,
        customerId: a.customerId,
        customerName: this.customers.get(a.customerId)?.name || 'Unknown',
        data: a.data,
        status: a.data?.status || 'approved'
      }));
  }
}

// Singleton instance
const cig = new CustomerIntelligenceGraph();
export default cig;
