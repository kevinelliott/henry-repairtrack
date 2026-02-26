'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

const STATUS_ORDER = ['checked-in', 'diagnosing', 'waiting-parts', 'in-repair', 'quality-check', 'ready', 'picked-up'];
const STATUS_INFO: Record<string, { emoji: string; label: string; color: string }> = {
  'checked-in': { emoji: '📦', label: 'Checked In', color: '#6b7280' },
  'diagnosing': { emoji: '🔍', label: 'Diagnosing', color: '#8b5cf6' },
  'waiting-parts': { emoji: '📋', label: 'Waiting for Parts', color: '#f59e0b' },
  'in-repair': { emoji: '🔧', label: 'In Repair', color: '#3b82f6' },
  'quality-check': { emoji: '✅', label: 'Quality Check', color: '#10b981' },
  'ready': { emoji: '🎉', label: 'Ready for Pickup!', color: '#22c55e' },
  'picked-up': { emoji: '👋', label: 'Picked Up', color: '#6b7280' },
};

interface Job {
  id: string;
  ticket_number: string;
  device_type: string;
  issue_description: string;
  status: string;
  estimated_cost: number | null;
  estimated_completion: string | null;
  created_at: string;
  updated_at: string;
}

interface StatusEntry {
  id: string;
  status: string;
  note: string;
  created_at: string;
}

export default function TrackPage() {
  const params = useParams();
  const token = params.token as string;
  const [job, setJob] = useState<Job | null>(null);
  const [history, setHistory] = useState<StatusEntry[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/track/${token}`)
      .then(r => r.json())
      .then(d => {
        if (d.error) setError(d.error);
        else { setJob(d.job); setHistory(d.history || []); }
        setLoading(false);
      })
      .catch(() => { setError('Could not load repair status'); setLoading(false); });
  }, [token]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f8fafc' }}><p style={{ fontSize: 18, color: '#64748b' }}>Loading...</p></div>;
  if (error || !job) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f8fafc' }}><p style={{ fontSize: 18, color: '#ef4444' }}>{error || 'Not found'}</p></div>;

  const currentIdx = STATUS_ORDER.indexOf(job.status);
  const info = STATUS_INFO[job.status] || STATUS_INFO['checked-in'];

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '24px 16px' }}>
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#1e293b', margin: 0 }}>Repair Status</h1>
          <p style={{ color: '#64748b', margin: '8px 0 0' }}>Ticket: {job.ticket_number}</p>
        </div>

        {/* Current Status Card */}
        <div style={{ background: 'white', borderRadius: 16, padding: 32, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', marginBottom: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 8 }}>{info.emoji}</div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: info.color, margin: '0 0 8px' }}>{info.label}</h2>
          <p style={{ color: '#64748b', margin: 0 }}>{job.device_type}</p>
          <p style={{ color: '#94a3b8', fontSize: 14, margin: '4px 0 0' }}>{job.issue_description}</p>
          {job.estimated_cost && <p style={{ color: '#1e293b', fontWeight: 600, marginTop: 16 }}>Estimated: ${Number(job.estimated_cost).toFixed(2)}</p>}
          {job.estimated_completion && <p style={{ color: '#64748b', fontSize: 14 }}>Expected by: {new Date(job.estimated_completion).toLocaleDateString()}</p>}
        </div>

        {/* Progress Tracker - Pizza Tracker Style */}
        <div style={{ background: 'white', borderRadius: 16, padding: 24, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', margin: '0 0 20px' }}>Progress</h3>
          <div style={{ position: 'relative' }}>
            {STATUS_ORDER.map((s, i) => {
              const si = STATUS_INFO[s];
              const done = i <= currentIdx;
              const isCurrent = i === currentIdx;
              return (
                <div key={s} style={{ display: 'flex', alignItems: 'flex-start', marginBottom: i < STATUS_ORDER.length - 1 ? 0 : 0 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginRight: 16, minWidth: 32 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%',
                      background: done ? si.color : '#e2e8f0',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 16, color: 'white', fontWeight: 700,
                      boxShadow: isCurrent ? `0 0 0 4px ${si.color}33` : 'none',
                      transition: 'all 0.3s',
                    }}>
                      {done ? si.emoji : ''}
                    </div>
                    {i < STATUS_ORDER.length - 1 && (
                      <div style={{ width: 3, height: 32, background: i < currentIdx ? '#10b981' : '#e2e8f0', transition: 'all 0.3s' }} />
                    )}
                  </div>
                  <div style={{ paddingTop: 4, paddingBottom: 16 }}>
                    <p style={{ margin: 0, fontWeight: isCurrent ? 700 : 500, color: done ? '#1e293b' : '#94a3b8', fontSize: 15 }}>{si.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Timeline */}
        {history.length > 0 && (
          <div style={{ background: 'white', borderRadius: 16, padding: 24, boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#1e293b', margin: '0 0 16px' }}>Timeline</h3>
            {history.map(h => (
              <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                <div>
                  <p style={{ margin: 0, fontWeight: 500, color: '#1e293b', fontSize: 14 }}>{STATUS_INFO[h.status]?.emoji} {h.note || STATUS_INFO[h.status]?.label}</p>
                </div>
                <p style={{ margin: 0, color: '#94a3b8', fontSize: 12 }}>{new Date(h.created_at).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <p style={{ color: '#94a3b8', fontSize: 13 }}>Powered by <strong>RepairTrack</strong></p>
        </div>
      </div>
    </div>
  );
}
