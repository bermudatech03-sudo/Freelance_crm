import React, { useEffect, useState, useCallback } from 'react';
import { projects as projectsApi } from '../api';
import { useNavigate } from 'react-router-dom';

const STATUS_LABELS = { proposal:'Proposal Sent', negotiation:'In Negotiation', active:'Active', on_hold:'On Hold', completed:'Completed', cancelled:'Cancelled' };
const STATUS_BADGE = { active:'badge-teal', proposal:'badge-purple', negotiation:'badge-yellow', on_hold:'badge-gray', completed:'badge-green', cancelled:'badge-red' };

const FILTERS = ['all', 'proposal', 'negotiation', 'active', 'on_hold', 'completed', 'cancelled'];

export default function ProjectsPage() {
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  const load = useCallback(() => {
    const params = filter !== 'all' ? { status: filter } : {};
    projectsApi.list(params).then(r => setList(r.data.results || r.data));
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  return (
    <div style={{ maxWidth: 1000 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em' }}>Projects</h1>
        <p style={{ color: 'var(--muted)', marginTop: 4, fontSize: 14 }}>
          {list.length} project{list.length !== 1 ? 's' : ''} · Add projects from a client's profile
        </p>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 24, flexWrap: 'wrap' }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '7px 16px', borderRadius: 8, fontSize: 12, fontWeight: 600,
            background: filter === f ? 'var(--accent)' : 'var(--surface)',
            color: filter === f ? 'white' : 'var(--muted)',
            border: `1px solid ${filter === f ? 'var(--accent)' : 'var(--border)'}`,
            cursor: 'pointer',
          }}>
            {f === 'all' ? 'All' : STATUS_LABELS[f]}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {list.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>◧</div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>No projects found</div>
            <div style={{ fontSize: 13, marginTop: 6 }}>Go to a client's profile to create a project</div>
          </div>
        )}
        {list.map(p => (
          <div key={p.id} className="card" onClick={() => navigate(`/projects/${p.id}`)} style={{ cursor: 'pointer', transition: 'border-color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>{p.title}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className={`badge ${STATUS_BADGE[p.status] || 'badge-gray'}`}>{STATUS_LABELS[p.status]}</span>
                  <span className="badge badge-gray">{p.type_display}</span>
                  <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                    {p.client_name}
                  </span>
                </div>
                {p.description && (
                  <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 10, lineHeight: 1.5 }}>
                    {p.description.slice(0, 120)}{p.description.length > 120 ? '...' : ''}
                  </p>
                )}
              </div>
              <div style={{ textAlign: 'right', marginLeft: 24 }}>
                <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent3)' }}>
                  ₹{Number(p.total_amount).toLocaleString('en-IN')}
                </div>
                <div style={{ marginTop: 6 }}>
                  <div style={{ fontSize: 11, color: 'var(--success)', fontFamily: 'var(--font-mono)' }}>
                    ₹{Number(p.amount_paid).toLocaleString('en-IN')} received
                  </div>
                  {Number(p.amount_pending) > 0 && (
                    <div style={{ fontSize: 11, color: 'var(--warning)', fontFamily: 'var(--font-mono)' }}>
                      ₹{Number(p.amount_pending).toLocaleString('en-IN')} pending
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
