// Sarathi — Backend Entry Point

import dotenv from 'dotenv';
dotenv.config();

import { createApp } from './api/server.js';

const PORT = process.env.PORT || 3001;

const { server } = createApp();

server.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════╗
  ║                                              ║
  ║   🚀 SARATHI — Agentic AI Banking Platform   ║
  ║                                              ║
  ║   Server running on port ${PORT}               ║
  ║   API:  http://localhost:${PORT}/api/health     ║
  ║   Demo: http://localhost:${PORT}/api/demo/state ║
  ║                                              ║
  ╚══════════════════════════════════════════════╝
  `);
});
