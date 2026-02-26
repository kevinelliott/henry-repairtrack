'use client';

import { useState, useEffect, useCallback } from 'react';

const STATUSES = ['checked-in', 'diagnosing', 'waiting-parts', 'in-repair', 'quality-check', 'ready', 'picked-up'];
const STATUS_LABELS: Record<string, string> = {
  'checked-in': '📦 Checked In', 'diagnosing': '🔍 Diagnosing', 'waiting-parts': '📋 Waiting Parts',
  'in-repair': '🔧 In Repair', 'quality-check': '✅ QC', 'ready': '🎉 Ready', 'picked-up': '👋 Done',
};

interface Shop { id: string; name: string; slug: string; }
interface Job {
  id: string; ticket_number: string; device_type: string; issue_description: string;
  status: string; estimated_cost: number | null; actual_cost: number | null;
  parts_cost: number | null; labor_hours: number | null; labor_rate: number | null;
  tracking_token: string; created_at: string; customers: { name: string; phone: string; email: string } | null;
}
interface Analysis {
  summary: { total_revenue: number; total_profit: number; overall_margin: number; total_completed_jobs: number; };
  job_types: Array<{ name: string; job_count: number; total_revenue: number; profit_margin: number; avg_profit_per_job: number; classification?: string; recommendation?: string; }>;
}

export default function Dashboard() {
  const [shop, setShop] = useState<Shop | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [tab, setTab] = useState<'jobs' | 'analysis' | 'new'>('jobs');
  const [shopName, setShopName] = useState('');
  const [shopType, setShopType] = useState('auto');
  const [newJob, setNewJob] = useState({ device_type: '', issue_description: '', estimated_cost: '', customer_name: '', customer_phone: '' });

  const loadJobs = useCallback(async (shopId: string) => {
    const r = await fetch(`/api/jobs?shop_id=${shopId}`);
    setJobs(await r.json());
  }, []);

  const loadAnalysis = useCallback(async (shopId: string) => {
    const r = await fetch(`/api/analysis?shop_id=${shopId}`);
    setAnalysis(await r.json());
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('repairtrack_shop');
    if (saved) {
      const s = JSON.parse(saved);
      setShop(s);
      loadJobs(s.id);
      loadAnalysis(s.id);
    }
  }, [loadJobs, loadAnalysis]);

  const createShop = async () => {
    const r = await fetch('/api/shops', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: shopName, shop_type: shopType }) });
    const s = await r.json();
    setShop(s);
    localStorage.setItem('repairtrack_shop', JSON.stringify(s));
  };

  const createJob = async () => {
    if (!shop) return;
    // Create customer first
    const cr = await fetch('/api/customers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ shop_id: shop.id, name: newJob.customer_name || 'Walk-in', phone: newJob.customer_phone }) });
    const customer = await cr.json();
    // Create job
    await fetch('/api/jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      shop_id: shop.id, customer_id: customer.id, device_type: newJob.device_type, issue_description: newJob.issue_description,
      estimated_cost: newJob.estimated_cost ? parseFloat(newJob.estimated_cost) : null,
    })});
    setNewJob({ device_type: '', issue_description: '', estimated_cost: '', customer_name: '', customer_phone: '' });
    setTab('jobs');
    loadJobs(shop.id);
  };

  const updateStatus = async (jobId: string, status: string) => {
    await fetch(`/api/jobs/${jobId}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    if (shop) { loadJobs(shop.id); loadAnalysis(shop.id); }
  };

  const nextStatus = (current: string) => {
    const idx = STATUSES.indexOf(current);
    return idx < STATUSES.length - 1 ? STATUSES[idx + 1] : null;
  };

  const inputStyle = { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #334155', background: '#1e293b', color: 'white', fontSize: 15, outline: 'none', boxSizing: 'border-box' as const };
  const btnStyle = { padding: '10px 24px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 14 };

  if (!shop) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: '#1e293b', borderRadius: 20, padding: 40, maxWidth: 420, width: '100%' }}>
          <h1 style={{ color: 'white', fontSize: 24, margin: '0 0 8px' }}>🔧 Set Up Your Shop</h1>
          <p style={{ color: '#94a3b8', margin: '0 0 24px' }}>Takes 30 seconds.</p>
          <div style={{ marginBottom: 16 }}>
            <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 4 }}>Shop Name</label>
            <input style={inputStyle} value={shopName} onChange={e => setShopName(e.target.value)} placeholder="Mike's Auto Repair" />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 4 }}>Shop Type</label>
            <select style={inputStyle} value={shopType} onChange={e => setShopType(e.target.value)}>
              <option value="auto">🚗 Auto Repair</option>
              <option value="phone">📱 Phone/Device Repair</option>
              <option value="appliance">🧰 Appliance Repair</option>
              <option value="bike">🚲 Bike Shop</option>
              <option value="computer">💻 Computer Repair</option>
              <option value="other">🔧 Other</option>
            </select>
          </div>
          <button onClick={createShop} disabled={!shopName} style={{ ...btnStyle, background: '#3b82f6', color: 'white', width: '100%', padding: '14px 24px', fontSize: 16, opacity: shopName ? 1 : 0.5 }}>Create Shop →</button>
        </div>
      </div>
    );
  }

  const activeJobs = jobs.filter(j => j.status !== 'picked-up');
  const completedJobs = jobs.filter(j => j.status === 'picked-up');

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a' }}>
      {/* Header */}
      <div style={{ background: '#1e293b', borderBottom: '1px solid #334155', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 24 }}>🔧</span>
          <span style={{ color: 'white', fontWeight: 700, fontSize: 18 }}>{shop.name}</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {(['jobs', 'analysis', 'new'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              ...btnStyle, background: tab === t ? '#3b82f6' : '#334155', color: tab === t ? 'white' : '#94a3b8',
            }}>{t === 'jobs' ? `📋 Jobs (${activeJobs.length})` : t === 'analysis' ? '📊 Analysis' : '➕ New Job'}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1000, margin: '0 auto', padding: 24 }}>
        {/* New Job Form */}
        {tab === 'new' && (
          <div style={{ background: '#1e293b', borderRadius: 16, padding: 32 }}>
            <h2 style={{ color: 'white', fontSize: 20, margin: '0 0 24px' }}>New Repair Job</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 4 }}>Customer Name</label>
                <input style={inputStyle} value={newJob.customer_name} onChange={e => setNewJob({ ...newJob, customer_name: e.target.value })} placeholder="John Doe" />
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 4 }}>Phone</label>
                <input style={inputStyle} value={newJob.customer_phone} onChange={e => setNewJob({ ...newJob, customer_phone: e.target.value })} placeholder="(555) 123-4567" />
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 4 }}>Device / Vehicle</label>
                <input style={inputStyle} value={newJob.device_type} onChange={e => setNewJob({ ...newJob, device_type: e.target.value })} placeholder="2019 Honda Civic / iPhone 15 / Samsung Washer" />
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 4 }}>Estimated Cost</label>
                <input style={inputStyle} type="number" value={newJob.estimated_cost} onChange={e => setNewJob({ ...newJob, estimated_cost: e.target.value })} placeholder="150.00" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ color: '#94a3b8', fontSize: 13, display: 'block', marginBottom: 4 }}>Issue Description</label>
                <textarea style={{ ...inputStyle, height: 80, resize: 'vertical' }} value={newJob.issue_description} onChange={e => setNewJob({ ...newJob, issue_description: e.target.value })} placeholder="Describe the problem..." />
              </div>
            </div>
            <button onClick={createJob} disabled={!newJob.device_type || !newJob.issue_description} style={{ ...btnStyle, background: '#3b82f6', color: 'white', marginTop: 20, padding: '14px 32px', fontSize: 16, opacity: newJob.device_type && newJob.issue_description ? 1 : 0.5 }}>Create Job & Generate Tracking Link →</button>
          </div>
        )}

        {/* Jobs List */}
        {tab === 'jobs' && (
          <div>
            {activeJobs.length === 0 && <div style={{ textAlign: 'center', padding: 60 }}><p style={{ color: '#64748b', fontSize: 18 }}>No active jobs. Create one! →</p></div>}
            {activeJobs.map(job => (
              <div key={job.id} style={{ background: '#1e293b', borderRadius: 12, padding: 20, marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ color: '#64748b', fontSize: 13, fontFamily: 'monospace' }}>{job.ticket_number}</span>
                    <span style={{ background: '#334155', color: '#94a3b8', padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>{STATUS_LABELS[job.status]}</span>
                  </div>
                  <p style={{ color: 'white', fontWeight: 600, margin: '0 0 4px', fontSize: 16 }}>{job.device_type}</p>
                  <p style={{ color: '#64748b', margin: 0, fontSize: 13 }}>{job.issue_description}</p>
                  {job.customers && <p style={{ color: '#475569', margin: '4px 0 0', fontSize: 13 }}>👤 {job.customers.name} {job.customers.phone && `· ${job.customers.phone}`}</p>}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <a href={`/track/${job.tracking_token}`} target="_blank" style={{ color: '#3b82f6', fontSize: 12, textDecoration: 'none' }}>📍 Track Link</a>
                  {job.estimated_cost && <span style={{ color: '#94a3b8', fontSize: 13 }}>${Number(job.estimated_cost).toFixed(0)}</span>}
                  {nextStatus(job.status) && (
                    <button onClick={() => updateStatus(job.id, nextStatus(job.status)!)} style={{ ...btnStyle, background: '#3b82f6', color: 'white', fontSize: 12, padding: '6px 14px' }}>
                      → {STATUS_LABELS[nextStatus(job.status)!]}
                    </button>
                  )}
                </div>
              </div>
            ))}
            {completedJobs.length > 0 && (
              <div style={{ marginTop: 32 }}>
                <h3 style={{ color: '#64748b', fontSize: 14, marginBottom: 12 }}>COMPLETED ({completedJobs.length})</h3>
                {completedJobs.slice(0, 5).map(job => (
                  <div key={job.id} style={{ background: '#1e293b44', borderRadius: 12, padding: 16, marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ color: '#475569', fontSize: 13, fontFamily: 'monospace' }}>{job.ticket_number}</span>
                      <span style={{ color: '#64748b', marginLeft: 12 }}>{job.device_type}</span>
                    </div>
                    <span style={{ color: '#22c55e', fontSize: 13 }}>{job.actual_cost ? `$${Number(job.actual_cost).toFixed(0)}` : '—'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Analysis */}
        {tab === 'analysis' && analysis && (
          <div>
            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
              {[
                { label: 'Total Revenue', value: `$${analysis.summary.total_revenue.toLocaleString()}`, color: '#3b82f6' },
                { label: 'Total Profit', value: `$${analysis.summary.total_profit.toLocaleString()}`, color: '#22c55e' },
                { label: 'Overall Margin', value: `${analysis.summary.overall_margin}%`, color: '#f59e0b' },
                { label: 'Jobs Completed', value: analysis.summary.total_completed_jobs.toString(), color: '#8b5cf6' },
              ].map(c => (
                <div key={c.label} style={{ background: '#1e293b', borderRadius: 12, padding: 20 }}>
                  <p style={{ color: '#64748b', fontSize: 12, margin: '0 0 4px', letterSpacing: 0.5 }}>{c.label.toUpperCase()}</p>
                  <p style={{ color: c.color, fontSize: 28, fontWeight: 800, margin: 0 }}>{c.value}</p>
                </div>
              ))}
            </div>

            {/* Job Type Analysis */}
            <div style={{ background: '#1e293b', borderRadius: 16, padding: 24 }}>
              <h3 style={{ color: 'white', fontSize: 18, margin: '0 0 20px' }}>Profit by Job Type</h3>
              {analysis.job_types.length === 0 && <p style={{ color: '#64748b' }}>Complete some jobs to see analysis.</p>}
              {analysis.job_types.map(jt => (
                <div key={jt.name} style={{ padding: '16px 0', borderBottom: '1px solid #334155' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div>
                      <span style={{ fontSize: 16 }}>{jt.classification || ''}</span>
                      <span style={{ color: 'white', fontWeight: 600, marginLeft: 8 }}>{jt.name}</span>
                      <span style={{ color: '#64748b', marginLeft: 12, fontSize: 13 }}>{jt.job_count} jobs</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ color: '#22c55e', fontWeight: 700 }}>${jt.avg_profit_per_job.toFixed(0)}</span>
                      <span style={{ color: '#64748b', fontSize: 13, marginLeft: 8 }}>{jt.profit_margin}% margin</span>
                    </div>
                  </div>
                  {jt.recommendation && <p style={{ color: '#94a3b8', fontSize: 13, margin: 0, fontStyle: 'italic' }}>{jt.recommendation}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
