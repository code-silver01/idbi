import React, { useState, useEffect } from 'react';
import {
  getDashboardOverview, getAcquisitionData, getAdoptionData,
  getEngagementData, getComplianceData
} from '../../utils/api';

function MetricCard({ label, value, change, type = '' }) {
  return (
    <div className={`metric-card ${type}`}>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      {change && <div className={`metric-change ${change > 0 ? 'positive' : 'negative'}`}>
        {change > 0 ? '↑' : '↓'} {Math.abs(change)}%
      </div>}
    </div>
  );
}

function AcquisitionTab() {
  const [data, setData] = useState(null);
  useEffect(() => { getAcquisitionData().then(setData).catch(console.error); }, []);
  if (!data) return <div className="text-muted">Loading acquisition data...</div>;

  const { funnel, customers } = data;
  return (
    <div>
      <div className="metrics-grid">
        <MetricCard label="Total Leads" value={funnel.total} />
        <MetricCard label="New Leads" value={funnel.newLeads} type="gold" />
        <MetricCard label="KYC Verified" value={funnel.kycVerified} type="green" />
        <MetricCard label="Active Accounts" value={funnel.active} type="green" />
        <MetricCard label="Avg Lead Score" value={`${funnel.avgLeadScore}/100`} />
      </div>

      <div className="card mb-6">
        <div className="card-header">
          <div className="card-title">Acquisition Funnel</div>
        </div>
        <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', height: '120px' }}>
          {[
            { label: 'Total', value: funnel.total, color: 'var(--accent-blue)' },
            { label: 'KYC Pending', value: funnel.kycPending, color: 'var(--accent-gold)' },
            { label: 'KYC Done', value: funnel.kycVerified, color: 'var(--accent-purple)' },
            { label: 'Active', value: funnel.active, color: 'var(--accent-green)' }
          ].map((stage, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{stage.value}</span>
              <div style={{
                width: '100%', maxWidth: '80px',
                height: `${Math.max(20, (stage.value / funnel.total) * 100)}%`,
                background: stage.color, borderRadius: '6px 6px 0 0',
                transition: 'height 0.5s ease'
              }} />
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', textAlign: 'center' }}>{stage.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Customer Pipeline</div>
          <div className="card-subtitle">{customers.length} total</div>
        </div>
        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Segment</th><th>Lead Score</th><th>KYC</th><th>Status</th></tr>
            </thead>
            <tbody>
              {customers.map(c => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{c.name}</td>
                  <td><span className="badge-item" style={{ padding: '2px 8px', fontSize: '10px' }}>{c.segment.replace('_', ' ')}</span></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '40px', height: '4px', background: 'var(--bg-tertiary)', borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{ width: `${c.leadScore}%`, height: '100%', background: c.leadScore > 70 ? 'var(--accent-green)' : c.leadScore > 40 ? 'var(--accent-gold)' : 'var(--accent-red)', borderRadius: '2px' }} />
                      </div>
                      <span className="font-mono" style={{ fontSize: '12px' }}>{c.leadScore}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '999px',
                      background: c.kycStatus === 'verified' ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
                      color: c.kycStatus === 'verified' ? 'var(--accent-green)' : 'var(--accent-gold)' }}>
                      {c.kycStatus}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '999px',
                      background: c.accountStatus === 'active' ? 'rgba(16,185,129,0.15)' : 'rgba(148,163,184,0.15)',
                      color: c.accountStatus === 'active' ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                      {c.accountStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdoptionTab() {
  const [data, setData] = useState(null);
  useEffect(() => { getAdoptionData().then(setData).catch(console.error); }, []);
  if (!data) return <div className="text-muted">Loading adoption data...</div>;

  const { heatmap, customers } = data;
  const getHeatColor = (pct) => {
    if (pct >= 70) return { bg: 'rgba(16,185,129,0.2)', text: 'var(--accent-green)' };
    if (pct >= 40) return { bg: 'rgba(245,158,11,0.2)', text: 'var(--accent-gold)' };
    return { bg: 'rgba(239,68,68,0.15)', text: 'var(--accent-red)' };
  };

  const featureNames = {
    upi: 'UPI', autopay: 'Autopay', sip: 'SIP', insurance: 'Insurance',
    creditCard: 'Credit Card', fd: 'FD', loan: 'Loans', netBanking: 'Net Banking',
    mobileBanking: 'Mobile Banking', billPay: 'Bill Pay', investmentDashboard: 'Investments'
  };

  return (
    <div>
      <div className="metrics-grid">
        <MetricCard label="Avg Fluency Score" value={`${heatmap.avgFluencyScore}/100`} />
        <MetricCard label="Total Badges" value={heatmap.totalBadgesAwarded} type="gold" />
      </div>

      <div className="card mb-6">
        <div className="card-header">
          <div className="card-title">Feature Adoption Heatmap</div>
          <div className="card-subtitle">Percentage of active customers using each feature</div>
        </div>
        <div className="heatmap-grid">
          {Object.entries(heatmap.features).map(([feature, stats]) => {
            const color = getHeatColor(stats.percentage);
            return (
              <div key={feature} className="heatmap-cell" style={{ background: color.bg, color: color.text }}>
                <span className="heatmap-value">{stats.percentage}%</span>
                <span className="heatmap-label">{featureNames[feature] || feature}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Customer Digital Fluency</div>
        </div>
        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Segment</th><th>Fluency Score</th><th>Badges</th></tr>
            </thead>
            <tbody>
              {customers.sort((a, b) => b.digitalFluencyScore - a.digitalFluencyScore).map(c => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{c.name}</td>
                  <td style={{ fontSize: '12px' }}>{c.segment.replace('_', ' ')}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '60px', height: '6px', background: 'var(--bg-tertiary)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${c.digitalFluencyScore}%`, height: '100%',
                          background: c.digitalFluencyScore > 70 ? 'var(--accent-green)' : c.digitalFluencyScore > 40 ? 'var(--accent-gold)' : 'var(--accent-blue)',
                          borderRadius: '3px', transition: 'width 0.5s' }} />
                      </div>
                      <span className="font-mono" style={{ fontSize: '12px' }}>{c.digitalFluencyScore}</span>
                    </div>
                  </td>
                  <td>
                    <div className="badge-grid">
                      {(c.badges || []).slice(0, 3).map((b, i) => (
                        <span key={i} className="badge-item earned" style={{ fontSize: '10px', padding: '1px 6px' }}>{b.replace('_', ' ')}</span>
                      ))}
                      {(c.badges?.length || 0) > 3 && <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>+{c.badges.length - 3}</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function EngagementTab() {
  const [data, setData] = useState(null);
  useEffect(() => { getEngagementData().then(setData).catch(console.error); }, []);
  if (!data) return <div className="text-muted">Loading engagement data...</div>;

  const typeStyles = {
    life_event_detected: { label: 'Life Event', className: 'life-event', timelineClass: 'engagement' },
    fraud_alert: { label: 'Fraud Alert', className: 'fraud-alert', timelineClass: 'fraud' },
    badge_earned: { label: 'Badge', className: 'badge', timelineClass: 'adoption' },
    proactive_outreach: { label: 'Outreach', className: 'life-event', timelineClass: 'engagement' }
  };

  return (
    <div>
      <div className="metrics-grid">
        <MetricCard label="Total Signals" value={data.stats?.totalSignals || 0} />
        {Object.entries(data.stats?.byType || {}).slice(0, 3).map(([type, count]) => (
          <MetricCard key={type} label={type.replace(/_/g, ' ')} value={count} type={type.includes('fraud') ? 'red' : 'green'} />
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Engagement Trigger Timeline</div>
          <div className="card-subtitle">{data.timeline?.length || 0} events</div>
        </div>
        <div className="timeline" style={{ maxHeight: '500px', overflowY: 'auto' }}>
          {(data.timeline || []).reverse().map((event, i) => {
            const style = typeStyles[event.type] || typeStyles.life_event_detected;
            return (
              <div key={event.id || i} className={`timeline-item ${style.timelineClass}`}>
                <div className="timeline-item-header">
                  <span className={`timeline-item-type ${style.className}`}>{style.label}</span>
                  <span className="timeline-item-customer">{event.customerName}</span>
                  <span className="timeline-item-time">{new Date(event.timestamp).toLocaleString()}</span>
                </div>
                <div className="timeline-item-body">
                  {event.data?.description || event.data?.reasoning || JSON.stringify(event.data).substring(0, 100)}
                </div>
              </div>
            );
          })}
          {(!data.timeline || data.timeline.length === 0) && (
            <div className="text-muted text-sm" style={{ padding: '20px', textAlign: 'center' }}>
              No engagement events yet. Run the demo or interact with a customer to generate events.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ComplianceTab() {
  const [data, setData] = useState(null);
  useEffect(() => { getComplianceData().then(setData).catch(console.error); }, []);
  if (!data) return <div className="text-muted">Loading compliance data...</div>;

  const { stats, auditLog } = data;
  return (
    <div>
      <div className="metrics-grid">
        <MetricCard label="Total Checks" value={stats.totalChecks} />
        <MetricCard label="Approved" value={stats.approved} type="green" />
        <MetricCard label="Blocked" value={stats.blocked} type="red" />
        <MetricCard label="Approval Rate" value={`${stats.approvalRate}%`} type="green" />
      </div>

      {stats.topViolations?.length > 0 && (
        <div className="card mb-6">
          <div className="card-header">
            <div className="card-title">Top Rule Violations</div>
          </div>
          {stats.topViolations.map((v, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{v.rule}</span>
              <span className="font-mono" style={{ fontSize: '13px', color: 'var(--accent-red)' }}>{v.count}</span>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div className="card-title">Live Compliance Audit Feed</div>
          <div className="card-subtitle">{(auditLog || []).length} entries</div>
        </div>
        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
          {(auditLog || []).reverse().map((entry, i) => (
            <div key={i} className="compliance-entry">
              <div className={`compliance-status ${entry.action === 'APPROVED' ? 'approved' : 'blocked'}`}></div>
              <div className="compliance-entry-body">
                <div className="compliance-entry-action">
                  {entry.action} — from {entry.agentType} agent
                </div>
                <div className="compliance-entry-justification">
                  {entry.messagePreview}
                </div>
                <div style={{ marginTop: '4px', fontSize: '11px' }}>
                  {entry.results?.map((r, j) => (
                    <span key={j} style={{ marginRight: '8px', color: r.passed ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                      {r.passed ? '✓' : '✗'} {r.ruleName}
                    </span>
                  ))}
                </div>
              </div>
              <div className="compliance-entry-time">{new Date(entry.timestamp).toLocaleTimeString()}</div>
            </div>
          ))}
          {(!auditLog || auditLog.length === 0) && (
            <div className="text-muted text-sm" style={{ padding: '20px', textAlign: 'center' }}>
              No compliance entries yet. Interact with a customer to generate audit logs.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('acquisition');

  const tabs = [
    { id: 'acquisition', label: '📊 Acquisition Funnel' },
    { id: 'adoption', label: '🔥 Adoption Heatmap' },
    { id: 'engagement', label: '⚡ Engagement Timeline' },
    { id: 'compliance', label: '🛡️ Compliance Audit' }
  ];

  return (
    <div>
      <div className="page-header">
        <h2>Bank Operations Dashboard</h2>
        <p>Real-time view of customer acquisition, digital adoption, engagement triggers, and compliance audit</p>
      </div>

      <div className="dashboard-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`dashboard-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'acquisition' && <AcquisitionTab />}
      {activeTab === 'adoption' && <AdoptionTab />}
      {activeTab === 'engagement' && <EngagementTab />}
      {activeTab === 'compliance' && <ComplianceTab />}
    </div>
  );
}
