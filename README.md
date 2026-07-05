# 🚀 Sarathi — Agentic AI Platform for Banks

**Sarathi** is a multi-agent orchestration platform that unifies **Customer Acquisition**, **Digital Adoption**, and **Digital Engagement** into one system powered by a shared Customer Intelligence Graph.

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                     FRONTEND (React + Vite)               │
│  ┌───────────────┐ ┌──────────────┐ ┌──────────────────┐ │
│  │ Customer Chat │ │  Bank Ops    │ │   Demo Mode      │ │
│  │ (WhatsApp UI) │ │  Dashboard   │ │   Controller     │ │
│  └───────┬───────┘ └──────┬───────┘ └────────┬─────────┘ │
└──────────┼────────────────┼──────────────────┼───────────┘
           │    REST + WebSocket (Socket.IO)    │
┌──────────┼────────────────┼──────────────────┼───────────┐
│          ▼                ▼                  ▼           │
│  ┌─────────────────────────────────────────────────────┐ │
│  │              ORCHESTRATOR AGENT                     │ │
│  │  • Intent Classification (keyword-based / Gemini)   │ │
│  │  • Multi-agent Routing & Sequencing                 │ │
│  │  • Conversation State Management                    │ │
│  │  • Cross-channel continuity                         │ │
│  └───────────┬──────────┬──────────┬──────────────────┘ │
│              │          │          │                     │
│  ┌───────────▼──┐ ┌─────▼──────┐ ┌▼──────────────────┐ │
│  │ ACQUISITION  │ │  ADOPTION  │ │   ENGAGEMENT      │ │
│  │    AGENT     │ │   AGENT    │ │     AGENT         │ │
│  │              │ │            │ │                    │ │
│  │ • Multilingual│ │ • Feature  │ │ • Life-Event      │ │
│  │   Onboarding │ │   Tutorials│ │   Detection       │ │
│  │ • KYC/OCR    │ │ • Fluency  │ │ • Proactive       │ │
│  │ • Lead Score │ │   Score    │ │   Outreach        │ │
│  │ • Micro-     │ │ • Badges & │ │ • Financial       │ │
│  │   moments    │ │   Gamify   │ │   Health          │ │
│  │ • RAG Product│ │ • In-flow  │ │ • Fraud           │ │
│  │   Search     │ │   Copilot  │ │   Verification    │ │
│  └──────┬───────┘ └─────┬──────┘ └──────┬─────────────┘ │
│         │               │               │               │
│  ┌──────▼───────────────▼───────────────▼─────────────┐ │
│  │          COMPLIANCE & EXPLAINABILITY AGENT          │ │
│  │  • Intercepts ALL agent responses before delivery   │ │
│  │  • 7 RBI-style rule checks (dark patterns, AI      │ │
│  │    disclosure, financial distress protection...)     │ │
│  │  • Plain-language justification for every message   │ │
│  │  • Audit log for the Explainability panel           │ │
│  └──────────────────────┬─────────────────────────────┘ │
│                         │                               │
│  ┌──────────────────────▼─────────────────────────────┐ │
│  │         CUSTOMER INTELLIGENCE GRAPH (CIG)          │ │
│  │                                                     │ │
│  │  Shared State:        Signal Pub/Sub:               │ │
│  │  • Customer profiles  • salary_hike_detected        │ │
│  │  • Conversations      • external_loan_found         │ │
│  │  • Feature usage      • health_event_detected       │ │
│  │  • Lead scores        • fraud_alert                 │ │
│  │  • Digital fluency    • badge_earned                │ │
│  │  • Agent action log   • account_opened              │ │
│  │                                                     │ │
│  │  When one agent detects a signal, others react:     │ │
│  │  Engagement detects salary hike →                   │ │
│  │    Adoption suggests SIP setup →                    │ │
│  │      Compliance validates before delivery           │ │
│  └─────────────────────────────────────────────────────┘ │
│                         BACKEND (Node.js + Express)      │
└──────────────────────────────────────────────────────────┘
```

## How the Customer Intelligence Graph Enables Cross-Pillar Intelligence

The CIG is the **key differentiator** — it's not just a database, it's a signal bus:

1. **Signal Emission**: When any agent detects a significant event (e.g., Engagement Agent detects a salary hike from transaction patterns), it emits a typed signal to the CIG.

2. **Cross-Agent Subscription**: Other agents can subscribe to signal types. When Adoption Agent sees `salary_hike_detected`, it knows this is a good time to suggest investment products the customer hasn't tried yet.

3. **Compliance Gating**: Before any signal-triggered outreach reaches the customer, the Compliance Agent intercepts it, validates against 7 RBI-style rules, and either approves or blocks it with a plain-language justification.

4. **Shared Context**: All agents read from the same customer profile, conversation history, and feature usage graph. No agent works in isolation — they build on each other's signals.

## Quick Start

```bash
# 1. Install all dependencies
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..

# 2. Start backend (port 3001)
cd backend && node src/index.js

# 3. Start frontend (port 5173) — in a new terminal
cd frontend && npx vite

# 4. Open http://localhost:5173 in your browser
```

## Demo Mode

Click **"Demo Mode"** in the sidebar → **"Run Full Demo"** to watch a scripted 3-minute journey:

| Step | Pillar | What Happens |
|------|--------|-------------|
| 1-3 | Acquisition | New customer greets, selects Hindi |
| 4-5 | Acquisition | KYC verified via DigiLocker, lead score computed |
| 6 | Acquisition | Account opened with pre-filled application |
| 7-8 | Adoption | Feature gap detected, UPI tutorial with UI elements |
| 9 | Adoption | Badge earned, Digital Fluency Score updated |
| 10-11 | Engagement | Salary hike detected, SIP suggested with explainability |
| 12 | All | Financial health digest, full compliance audit visible |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express + Socket.IO |
| Frontend | React 18 + Vite + React Router |
| Data | In-memory CIG (swappable for Firestore) |
| Vector Search | Built-in TF-IDF cosine similarity (swappable for Chroma/Pinecone) |
| LLM | Template-based (swappable for Gemini API) |
| Deployment | Render-ready (single port backend serves both API + built frontend) |

## Project Structure

```
sarathi/
├── backend/
│   └── src/
│       ├── agents/          ← Modular per-agent files
│       │   ├── baseAgent.js
│       │   ├── orchestratorAgent.js
│       │   ├── acquisitionAgent.js
│       │   ├── adoptionAgent.js
│       │   ├── engagementAgent.js
│       │   └── complianceAgent.js
│       ├── data/            ← Shared data layer
│       │   ├── customerIntelligenceGraph.js
│       │   ├── productKnowledge.js      (RAG knowledge base)
│       │   ├── syntheticData.js         (20 personas)
│       │   └── transactionStream.js     (life-event detection)
│       └── api/
│           ├── server.js
│           └── demoController.js
└── frontend/
    └── src/
        ├── components/
        │   ├── chat/        ← WhatsApp-style customer UI
        │   ├── dashboard/   ← Bank ops with 4 tabs
        │   └── demo/        ← 3-minute demo controller
        └── styles/
            └── index.css    ← Premium dark-mode design system
```

## Non-Negotiable Quality Bars ✅

- ✅ **No hallucinated financial advice** — all product recommendations grounded via RAG against the seeded product knowledge base (15 products with full T&C)
- ✅ **Every proactive message has explainability** — machine-generated "why am I seeing this?" tooltip with data points used and regulatory basis
- ✅ **Modular per-agent architecture** — each agent is a separate file with clear responsibilities, inspectable by judges
- ✅ **Full end-to-end demo persona** — Priya Sharma's journey works without manual intervention via the Demo Mode

## Deploying to Render

### Backend
1. Create a new Web Service
2. Root directory: `backend`
3. Build command: `npm install`
4. Start command: `node src/index.js`
5. Set environment variable: `FRONTEND_URL=https://your-frontend.onrender.com`

### Frontend
1. Create a new Static Site
2. Root directory: `frontend`
3. Build command: `npm install && npx vite build`
4. Publish directory: `frontend/dist`
5. Set environment variable: `VITE_API_URL=https://your-backend.onrender.com`