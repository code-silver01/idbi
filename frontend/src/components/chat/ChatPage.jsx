import React, { useState, useEffect, useRef, useCallback } from 'react';
import { sendMessage, getChatHistory, getCustomers } from '../../utils/api';

function MessageBubble({ msg }) {
  const [showExplainability, setShowExplainability] = useState(false);
  const isUser = msg.role === 'user';
  const isSystem = msg.role === 'system';

  // Simple markdown-like rendering
  const renderText = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, i) => {
      let rendered = line
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/_(.+?)_/g, '<em>$1</em>')
        .replace(/• /g, '&bull; ');
      return <div key={i} dangerouslySetInnerHTML={{ __html: rendered || '&nbsp;' }} />;
    });
  };

  return (
    <div className={`message ${isUser ? 'user' : isSystem ? 'system' : 'agent'}`}>
      {!isUser && !isSystem && msg.agentType && (
        <div className="message-agent-tag">
          <span className="ai-badge">AI</span>
          {msg.agentName || msg.agentType}
        </div>
      )}
      <div className="message-bubble">
        {renderText(msg.text)}
        {msg.quickActions && msg.quickActions.length > 0 && (
          <div className="quick-actions">
            {msg.quickActions.map((action, i) => (
              <button key={i} className="quick-action-btn" onClick={() => action.onClick && action.onClick()}>
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {!isUser && msg.explainability && (
        <>
          <button className="explainability-trigger" onClick={() => setShowExplainability(!showExplainability)}>
            ℹ️ {showExplainability ? 'Hide' : 'Why am I seeing this?'}
          </button>
          {showExplainability && (
            <div className="explainability-panel">
              <strong>Reason:</strong> {msg.explainability.whyShowing}<br />
              {msg.explainability.dataPointsUsed?.length > 0 && (
                <><strong>Data used:</strong> {msg.explainability.dataPointsUsed.join(', ')}<br /></>
              )}
              {msg.explainability.regulatoryBasis?.length > 0 && (
                <><strong>Regulatory basis:</strong> {msg.explainability.regulatoryBasis.join(', ')}</>
              )}
            </div>
          )}
        </>
      )}
      <div className="message-time">
        {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="typing-indicator">
      <div className="typing-dot"></div>
      <div className="typing-dot"></div>
      <div className="typing-dot"></div>
    </div>
  );
}

export default function ChatPage() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [channel, setChannel] = useState('app');
  const [language, setLanguage] = useState('en');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    getCustomers().then(data => {
      setCustomers(data.customers || []);
      // Default to demo customer (Priya Sharma)
      const demo = data.customers?.find(c => c.isDemoPrimary) || data.customers?.[0];
      if (demo) setSelectedCustomer(demo);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (selectedCustomer) {
      getChatHistory(selectedCustomer.id).then(data => {
        setMessages(data.history || []);
      }).catch(console.error);
    }
  }, [selectedCustomer?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = useCallback(async () => {
    if (!inputText.trim() || !selectedCustomer) return;

    const userMsg = {
      role: 'user',
      text: inputText.trim(),
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const data = await sendMessage(selectedCustomer.id, inputText.trim(), channel, language);
      setIsTyping(false);
      if (data.responses) {
        setMessages(prev => [...prev, ...data.responses]);
      }
    } catch (error) {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        role: 'system',
        text: 'Connection error. Please try again.',
        timestamp: new Date().toISOString()
      }]);
    }
  }, [inputText, selectedCustomer, channel, language]);

  const handleQuickAction = useCallback(async (label) => {
    if (!selectedCustomer) return;
    setInputText('');
    const userMsg = { role: 'user', text: label, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const data = await sendMessage(selectedCustomer.id, label, channel, language);
      setIsTyping(false);
      if (data.responses) {
        setMessages(prev => [...prev, ...data.responses]);
      }
    } catch {
      setIsTyping(false);
    }
  }, [selectedCustomer, channel, language]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-container">
      {/* Customer Selector */}
      <div className="customer-selector">
        {customers.slice(0, 8).map(c => (
          <button
            key={c.id}
            className={`customer-chip ${selectedCustomer?.id === c.id ? 'active' : ''}`}
            onClick={() => setSelectedCustomer(c)}
          >
            {c.name.split(' ')[0]}
          </button>
        ))}
      </div>

      {/* Chat Header */}
      <div className="chat-header">
        <div className="chat-header-avatar">🤖</div>
        <div className="chat-header-info">
          <h3>Sarathi AI Banking Assistant</h3>
          <span>● Online — {selectedCustomer ? `Chatting as ${selectedCustomer.name}` : 'Select a customer'}</span>
        </div>
        <div className="chat-header-actions">
          {['app', 'whatsapp', 'voice'].map(ch => (
            <button key={ch} className={`channel-btn ${channel === ch ? 'active' : ''}`} onClick={() => setChannel(ch)}>
              {ch === 'app' ? '📱 App' : ch === 'whatsapp' ? '💬 WhatsApp' : '🎙️ Voice'}
            </button>
          ))}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{
              padding: '6px 10px', borderRadius: '999px', border: '1px solid var(--border-color)',
              background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', fontSize: '12px', outline: 'none'
            }}
          >
            <option value="en">English</option>
            <option value="hi">हिंदी</option>
            <option value="kn">ಕನ್ನಡ</option>
          </select>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="message system">
            <div className="message-bubble">
              Welcome to Sarathi! Send a message to start your banking journey. Try: "Hello" or "I want to open an account"
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <MessageBubble
            key={msg.id || i}
            msg={{
              ...msg,
              quickActions: msg.quickActions?.map(a => ({
                ...a,
                onClick: () => handleQuickAction(a.label)
              }))
            }}
          />
        ))}
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="chat-input-container">
        <div className="chat-input-row">
          <textarea
            className="chat-input"
            placeholder={selectedCustomer ? `Message as ${selectedCustomer.name.split(' ')[0]}...` : 'Select a customer first...'}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={!selectedCustomer}
          />
          <button className="chat-send-btn" onClick={handleSend} disabled={!inputText.trim() || !selectedCustomer}>
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}
