import React, { useState, useEffect, useRef } from 'react';
import { demoReset, demoStep, demoRunAll, getDemoState, getDemoSteps } from '../../utils/api';

export default function DemoPage() {
  const [steps, setSteps] = useState([]);
  const [demoState, setDemoState] = useState(null);
  const [results, setResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [autoMode, setAutoMode] = useState(false);
  const outputRef = useRef(null);

  useEffect(() => {
    loadState();
  }, []);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [results]);

  const loadState = async () => {
    try {
      const [stateData, stepsData] = await Promise.all([getDemoState(), getDemoSteps()]);
      setDemoState(stateData);
      setSteps(stepsData.steps || []);
      setResults(stateData.results || []);
    } catch (e) {
      console.error('Failed to load demo state:', e);
    }
  };

  const handleReset = async () => {
    try {
      await demoReset();
      setResults([]);
      await loadState();
    } catch (e) { console.error(e); }
  };

  const handleStep = async () => {
    setIsRunning(true);
    try {
      const result = await demoStep();
      setResults(prev => [...prev, result]);
      await loadState();
    } catch (e) { console.error(e); } finally {
      setIsRunning(false);
    }
  };

  const handleRunAll = async () => {
    setAutoMode(true);
    setIsRunning(true);
    setResults([]);
    try {
      await demoReset();
      const stepsData = await getDemoSteps();
      const totalSteps = stepsData.steps?.length || 12;

      for (let i = 0; i < totalSteps; i++) {
        const result = await demoStep();
        setResults(prev => [...prev, result]);
        await loadState();
        // Pause between steps for dramatic effect
        if (!result.done) {
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
      }
    } catch (e) { console.error(e); } finally {
      setIsRunning(false);
      setAutoMode(false);
    }
  };

  const progress = demoState ? demoState.progress : 0;
  const currentStep = demoState?.currentStep || 0;

  // Render text with simple markdown
  const renderText = (text) => {
    if (!text) return '';
    return text.split('\n').map((line, i) => {
      let rendered = line
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/_(.+?)_/g, '<em>$1</em>')
        .replace(/• /g, '&bull; ');
      return <div key={i} dangerouslySetInnerHTML={{ __html: rendered || '&nbsp;' }} />;
    });
  };

  return (
    <div className="demo-container">
      <div className="demo-header">
        <h2>🎬 Sarathi Prototype</h2>
        <p>Simulate a complete 3-minute customer journey through Acquisition → Adoption → Engagement</p>
      </div>

      <div className="demo-controls">
        <button className="demo-btn secondary" onClick={handleReset} disabled={isRunning}>
          🔄 Reset
        </button>
        <button className="demo-btn secondary" onClick={handleStep} disabled={isRunning || currentStep >= 12}>
          ⏭️ Next Step
        </button>
        <button className="demo-btn primary" onClick={handleRunAll} disabled={isRunning}>
          {isRunning ? '⏳ Running...' : '▶️ Run Simulation'}
        </button>
      </div>

      <div className="demo-progress">
        <div className="demo-progress-bar" style={{ width: `${progress}%` }}></div>
      </div>

      <div className="demo-steps">
        {/* Step List */}
        <div className="demo-step-list">
          {steps.map((step, i) => (
            <div key={i} className={`demo-step-item ${step.completed ? 'completed' : ''} ${step.active ? 'active' : ''}`}>
              <div className="demo-step-num">{step.completed ? '✓' : step.step}</div>
              <div className="demo-step-text">
                <h4>{step.title}</h4>
                <p>{step.description}</p>
              </div>
            </div>
          ))}
          {steps.length === 0 && (
            <div className="text-muted text-sm" style={{ padding: '20px' }}>
              Loading simulation steps...
            </div>
          )}
        </div>

        {/* Output */}
        <div className="demo-output" ref={outputRef}>
          {results.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚀</div>
              <h3 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>Ready to Simulate</h3>
              <p>Click "Run Simulation" to watch Priya Sharma's complete banking journey, or step through one at a time.</p>
              <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(59,130,246,0.08)', borderRadius: '8px', fontSize: '13px', textAlign: 'left' }}>
                <strong style={{ color: 'var(--accent-blue)' }}>Prototype Customer:</strong> Priya Sharma<br />
                <strong style={{ color: 'var(--accent-blue)' }}>Profile:</strong> 28yo Software Engineer, Bengaluru<br />
                <strong style={{ color: 'var(--accent-blue)' }}>Journey:</strong> Onboarding → KYC → Account Opening → Feature Adoption → Life Event → Engagement
              </div>
            </div>
          ) : (
            results.map((result, i) => (
              <div key={i} style={{ marginBottom: '20px' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px',
                  padding: '8px 12px', background: 'rgba(59,130,246,0.08)', borderRadius: '8px'
                }}>
                  <span style={{
                    width: '24px', height: '24px', borderRadius: '50%', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700',
                    background: 'var(--gradient-primary)', color: 'white', fontFamily: 'var(--font-mono)'
                  }}>{result.step}</span>
                  <span style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-primary)' }}>{result.title}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                    {result.timestamp && new Date(result.timestamp).toLocaleTimeString()}
                  </span>
                </div>

                {(result.responses || []).map((resp, j) => (
                  <div key={j} className="demo-response" style={{
                    borderLeftColor: resp.agentType === 'acquisition' ? 'var(--accent-blue)' :
                      resp.agentType === 'adoption' ? 'var(--accent-purple)' :
                      resp.agentType === 'engagement' ? 'var(--accent-green)' :
                      resp.agentType === 'compliance' ? 'var(--accent-gold)' : 'var(--accent-blue)'
                  }}>
                    <div className="agent-name">
                      {resp.agentName || resp.agentType || 'Agent'} 
                      <span style={{ marginLeft: '6px', fontSize: '9px', padding: '1px 6px', background: 'rgba(59,130,246,0.15)', borderRadius: '999px' }}>AI</span>
                    </div>
                    <div className="response-text">{renderText(resp.text)}</div>
                    {resp.explainability && (
                      <div style={{
                        marginTop: '8px', padding: '8px', background: 'rgba(6,182,212,0.06)',
                        borderRadius: '6px', fontSize: '11px', color: 'var(--accent-cyan)'
                      }}>
                        ℹ️ <strong>Explainability:</strong> {resp.explainability.whyShowing}
                      </div>
                    )}
                    {resp.quickActions?.length > 0 && (
                      <div className="quick-actions" style={{ marginTop: '8px' }}>
                        {resp.quickActions.map((a, k) => (
                          <span key={k} className="quick-action-btn" style={{ cursor: 'default' }}>{a.label}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {/* Compliance status for this step */}
                {result.complianceLog?.length > 0 && (
                  <div style={{ marginTop: '8px', padding: '8px', background: 'rgba(16,185,129,0.06)', borderRadius: '6px' }}>
                    <div style={{ fontSize: '10px', fontWeight: '700', color: 'var(--accent-green)', textTransform: 'uppercase', marginBottom: '4px' }}>
                      🛡️ Compliance Status
                    </div>
                    {result.complianceLog.slice(-2).map((cl, k) => (
                      <div key={k} style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {cl.data?.status === 'approved' ? '✅' : '❌'} {cl.action}: {cl.data?.justification?.substring(0, 120) || 'Checked'}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}

          {isRunning && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          )}

          {progress === 100 && (
            <div style={{
              textAlign: 'center', padding: '24px', background: 'rgba(16,185,129,0.08)',
              borderRadius: '12px', border: '1px solid rgba(16,185,129,0.2)'
            }}>
              <div style={{ fontSize: '36px', marginBottom: '8px' }}>🎉</div>
              <h3 style={{ color: 'var(--accent-green)', marginBottom: '4px' }}>Simulation Complete!</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Priya Sharma's complete journey: Onboarding → KYC → Account Opening → UPI Setup → Badge Earned → Salary Hike Detected → Investment Suggestion → Compliance Audit ✓
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
