// Sarathi — Express Server with Socket.IO
// REST API + WebSocket for real-time chat

import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import cig from '../data/customerIntelligenceGraph.js';
import orchestrator from '../agents/orchestratorAgent.js';
import complianceAgent from '../agents/complianceAgent.js';
import engagementAgent from '../agents/engagementAgent.js';
import demoController from './demoController.js';
import { getTransactions, detectLifeEvents, generateSpendingSummary } from '../data/transactionStream.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export function createApp() {
  const app = express();
  const server = createServer(app);

  const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map(u => u.trim())
    : ['http://localhost:5173', 'http://localhost:3000'];

  const io = new Server(server, {
    cors: { origin: allowedOrigins, methods: ['GET', 'POST'] }
  });

  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json());

  // Serve static frontend build if exists
  const frontendBuild = join(__dirname, '..', '..', '..', 'frontend', 'dist');
  app.use(express.static(frontendBuild));

  // Initialize CIG with synthetic data
  cig.initialize();

  // ────── REST API ──────

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'sarathi-backend', timestamp: new Date().toISOString() });
  });

  // ── Chat ──
  app.post('/api/chat/message', async (req, res) => {
    try {
      const { customerId, message, channel = 'app', language = 'en' } = req.body;
      if (!customerId || !message) {
        return res.status(400).json({ error: 'customerId and message are required' });
      }
      const responses = await orchestrator.processMessage(customerId, message, channel, language);
      // Broadcast via WebSocket
      io.emit('agent_response', { customerId, responses });
      res.json({ responses });
    } catch (error) {
      console.error('Chat error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/chat/history/:customerId', (req, res) => {
    const history = cig.getConversation(req.params.customerId, 100);
    res.json({ history });
  });

  // ── Customers ──
  app.get('/api/customers', (req, res) => {
    const customers = cig.getAllCustomers().map(c => ({
      ...c,
      recentActivity: cig.getActions({ customerId: c.id, limit: 3 })
    }));
    res.json({ customers });
  });

  app.get('/api/customers/:customerId', (req, res) => {
    const customer = cig.getCustomer(req.params.customerId);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    const transactions = getTransactions(req.params.customerId);
    const spending = generateSpendingSummary(transactions);
    const signals = cig.getSignals(req.params.customerId);
    const actions = cig.getActions({ customerId: req.params.customerId, limit: 20 });

    res.json({ customer, spending, signals, actions, transactionCount: transactions.length });
  });

  // ── Dashboard ──
  app.get('/api/dashboard/acquisition', (req, res) => {
    const funnel = cig.getAcquisitionFunnel();
    const customers = cig.getAllCustomers().map(c => ({
      id: c.id,
      name: c.name,
      segment: c.segment,
      leadScore: c.leadScore,
      kycStatus: c.kycStatus,
      accountStatus: c.accountStatus
    }));
    res.json({ funnel, customers });
  });

  app.get('/api/dashboard/adoption', (req, res) => {
    const heatmap = cig.getAdoptionHeatmap();
    const customers = cig.getAllCustomers().map(c => ({
      id: c.id,
      name: c.name,
      segment: c.segment,
      digitalFluencyScore: c.digitalFluencyScore,
      badges: c.badges,
      featureUsage: c.featureUsage
    }));
    res.json({ heatmap, customers });
  });

  app.get('/api/dashboard/engagement', (req, res) => {
    const timeline = cig.getEngagementTimeline();
    // Run detection for all customers to populate
    const customers = cig.getAllCustomers();
    for (const customer of customers.slice(0, 5)) {
      const txns = getTransactions(customer.id);
      const events = detectLifeEvents(customer.id, txns);
      for (const event of events) {
        // Only emit if not already emitted
        const existing = cig.getSignals(customer.id).find(
          s => s.data?.eventType === event.data?.eventType
        );
        if (!existing) cig.emitSignal(event);
      }
    }

    res.json({
      timeline: cig.getEngagementTimeline(),
      stats: {
        totalSignals: cig.getSignals().length,
        byType: countByKey(cig.getSignals(), s => s.type)
      }
    });
  });

  app.get('/api/dashboard/compliance', (req, res) => {
    const log = cig.getComplianceLog();
    const stats = complianceAgent.getStats();
    const auditLog = complianceAgent.getAuditLog({ limit: 50 });
    res.json({ log, stats, auditLog });
  });

  app.get('/api/dashboard/overview', (req, res) => {
    res.json({
      acquisition: cig.getAcquisitionFunnel(),
      adoption: cig.getAdoptionHeatmap(),
      engagement: {
        totalSignals: cig.getSignals().length,
        recentSignals: cig.getEngagementTimeline().slice(-5)
      },
      compliance: complianceAgent.getStats(),
      routing: orchestrator.getRoutingStats(),
      totalCustomers: cig.getAllCustomers().length,
      totalActions: cig.getRecentActions(1000).length
    });
  });

  // ── Demo ──
  app.post('/api/demo/reset', (req, res) => {
    demoController.reset();
    res.json({ status: 'reset', state: demoController.getState() });
  });

  app.post('/api/demo/step', async (req, res) => {
    const result = await demoController.executeStep();
    io.emit('demo_step', result);
    res.json(result);
  });

  app.post('/api/demo/run-all', async (req, res) => {
    demoController.reset();
    const results = await demoController.runAll((stepResult) => {
      io.emit('demo_step', stepResult);
    });
    res.json({ results, state: demoController.getState() });
  });

  app.get('/api/demo/state', (req, res) => {
    res.json(demoController.getState());
  });

  app.get('/api/demo/steps', (req, res) => {
    res.json({ steps: demoController.getSteps() });
  });

  // ── WebSocket ──
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('chat_message', async (data) => {
      const { customerId, message, channel, language } = data;
      try {
        socket.emit('typing', { customerId, agentType: 'orchestrator' });
        const responses = await orchestrator.processMessage(customerId, message, channel, language);
        socket.emit('agent_response', { customerId, responses });
        io.emit('dashboard_update', { type: 'new_interaction', customerId });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  // SPA fallback
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(join(frontendBuild, 'index.html'), (err) => {
        if (err) res.status(200).json({ message: 'Sarathi API is running. Frontend not built yet.' });
      });
    }
  });

  return { app, server, io };
}

function countByKey(arr, keyFn) {
  const counts = {};
  for (const item of arr) {
    const key = keyFn(item);
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}
