import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import ChatPage from './components/chat/ChatPage';
import DashboardPage from './components/dashboard/DashboardPage';
import DemoPage from './components/demo/DemoPage';
import { getDashboardOverview } from './utils/api';

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    getDashboardOverview().then(setOverview).catch(() => {});
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🚀</div>
          <div className="sidebar-logo-text">
            <h1>SARATHI</h1>
            <span>AI Banking Platform</span>
          </div>
        </div>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-section">
          <div className="nav-section-title">Customer Interface</div>
          <button className={`nav-item ${isActive('/chat') ? 'active' : ''}`} onClick={() => navigate('/chat')}>
            <span className="icon">💬</span> Customer Chat
          </button>
        </div>
        <div className="nav-section">
          <div className="nav-section-title">Bank Operations</div>
          <button className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`} onClick={() => navigate('/dashboard')}>
            <span className="icon">📊</span> Dashboard
            {overview && <span className="nav-badge">{overview.totalCustomers}</span>}
          </button>
        </div>
        <div className="nav-section">
          <div className="nav-section-title">Prototype</div>
          <button className={`nav-item ${isActive('/demo') ? 'active' : ''}`} onClick={() => navigate('/demo')}>
            <span className="icon">🎬</span> Customer Journey Simulation
          </button>
        </div>
      </nav>
      <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)' }}>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
          Multi-Agent AI Platform<br />
          <span style={{ color: 'var(--accent-green)' }}>● Connected</span>
        </div>
      </div>
    </aside>
  );
}

function AppLayout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<DemoPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/demo" element={<DemoPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
