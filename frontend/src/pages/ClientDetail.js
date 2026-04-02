import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { clients, calls as callsApi, projects as projectsApi } from '../api';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const OUTCOMES = ['no_answer','voicemail','not_interested','callback_requested','interested','converted'];
const OUTCOME_LABELS = { no_answer:'No Answer', voicemail:'Voicemail Left', not_interested:'Not Interested', callback_requested:'Callback Requested', interested:'Interested', converted:'Converted to Deal' };
const OUTCOME_BADGE = { converted:'badge-teal', interested:'badge-purple', callback_requested:'badge-yellow', not_interested:'badge-red', voicemail:'badge-gray', no_answer:'badge-gray' };

const PROJECT_STATUSES = ['proposal','negotiation','active','on_hold','completed','cancelled'];
const PROJECT_TYPES = ['product_sale','custom_dev','maintenance','consulting'];
const STATUS_LABELS = { proposal:'Proposal Sent', negotiation:'In Negotiation', active:'Active', on_hold:'On Hold', completed:'Completed', cancelled:'Cancelled' };
const STATUS_BADGE = { active:'badge-teal', proposal:'badge-purple', negotiation:'badge-yellow', on_hold:'badge-gray', completed:'badge-green', cancelled:'badge-red' };

const emptyCall = { called_at: new Date().toISOString().slice(0,16), duration_minutes: 0, outcome: 'interested', notes: '', follow_up_date: '' };
const emptyProject = { title: '', description: '', project_type: 'custom_dev', status: 'proposal', total_amount: 0, start_date: '', end_date: '' };

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [tab, setTab] = useState('calls');
  const [callModal, setCallModal] = useState(false);
  const [projModal, setProjModal] = useState(false);
  const [editingCall, setEditingCall] = useState(null);
  const [callForm, setCallForm] = useState(emptyCall);
  const [projForm, setProjForm] = useState(emptyProject);
  const [loading, setLoading] = useState(false);

  const load = () => clients.get(id).then(r => setClient(r.data));
  useEffect(() => { load(); }, [id]);

  const openCall = (c) => { setEditingCall(c || null); setCallForm(c ? { ...c, called_at: c.called_at.slice(0,16), follow_up_date: c.follow_up_date || '' } : { ...emptyCall, called_at: new Date().toISOString().slice(0,16) }); setCallModal(true); };
  const openProject = () => { setProjForm({ ...emptyProject }); setProjModal(true); };

  const saveCall = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const data = { ...callForm, client: id };
      if (editingCall) await callsApi.update(editingCall.id, data);
      else await callsApi.create(data);
      toast.success(editingCall ? 'Call updated' : 'Call logged');
      setCallModal(false); load();
    } catch { toast.error('Failed'); }
    finally { setLoading(false); }
  };

  const delCall = async (cid) => {
    if (!window.confirm('Delete this call?')) return;
    await callsApi.delete(cid); toast.success('Deleted'); load();
  };

  const saveProject = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await projectsApi.create({ ...projForm, client: id });
      toast.success('Project created'); setProjModal(false); load();
    } catch { toast.error('Failed'); }
    finally { setLoading(false); }
  };

  if (!client) return <div style={{ color: 'var(--muted)', padding: 40 }}>Loading...</div>;

  return (
    <div style={{ maxWidth: 900 }}>
      {/* Header */}
      <button className="btn-ghost" onClick={() => navigate('/clients')} style={{ marginBottom: 20, fontSize: 13 }}>← Back to Clients</button>
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em' }}>{client.company_name}</h1>
            <p style={{ color: 'var(--muted)', marginTop: 4 }}>{client.contact_name}</p>
            <div style={{ display: 'flex', gap: 20, marginTop: 14, flexWrap: 'wrap' }}>
              {client.email && <span style={{ fontSize: 13, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>✉ {client.email}</span>}
              {client.phone && <span style={{ fontSize: 13, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>✆ {client.phone}</span>}
              {client.website && <a href={client.website} target="_blank" rel="noreferrer" style={{ fontSize: 13, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>⬡ {client.website}</a>}
            </div>
          </div>
          <span className="badge badge-gray">{client.industry_display}</span>
        </div>
        {client.notes && <p style={{ marginTop: 16, fontSize: 13, color: 'var(--muted)', borderTop: '1px solid var(--border)', paddingTop: 16 }}>{client.notes}</p>}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--surface)', padding: 4, borderRadius: 12, border: '1px solid var(--border)', width: 'fit-content' }}>
        {[['calls', `Calls (${(client.calls||[]).length})`], ['projects', `Projects (${(client.projects||[]).length})`]].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} style={{
            padding: '8px 20px', borderRadius: 9, fontSize: 13, fontWeight: 600,
            background: tab === key ? 'var(--accent)' : 'transparent',
            color: tab === key ? 'white' : 'var(--muted)', border: 'none', cursor: 'pointer',
          }}>{label}</button>
        ))}
      </div>

      {/* Calls Tab */}
      {tab === 'calls' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button className="btn-primary" onClick={() => openCall(null)}>+ Log Call</button>
          </div>
          {(client.calls || []).length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--muted)' }}>No calls logged yet.</div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(client.calls || []).map(c => (
              <div key={c.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}>
                      <span className={`badge ${OUTCOME_BADGE[c.outcome] || 'badge-gray'}`}>{OUTCOME_LABELS[c.outcome]}</span>
                      <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                        {format(new Date(c.called_at), 'MMM d, yyyy · hh:mm a')}
                      </span>
                      {c.duration_minutes > 0 && <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{c.duration_minutes} min</span>}
                    </div>
                    {c.notes && <p style={{ fontSize: 13, color: 'var(--text)', marginBottom: 6 }}>{c.notes}</p>}
                    {c.follow_up_date && (
                      <div style={{ fontSize: 12, color: 'var(--warning)', fontFamily: 'var(--font-mono)' }}>
                        Follow-up: {format(new Date(c.follow_up_date), 'MMM d, yyyy')}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn-ghost" onClick={() => openCall(c)} style={{ fontSize: 12 }}>Edit</button>
                    <button className="btn-danger" onClick={() => delCall(c.id)} style={{ fontSize: 12 }}>Del</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects Tab */}
      {tab === 'projects' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button className="btn-primary" onClick={openProject}>+ New Project</button>
          </div>
          {(client.projects || []).length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--muted)' }}>No projects yet.</div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(client.projects || []).map(p => (
              <div key={p.id} className="card" style={{ cursor: 'pointer' }}
                onClick={() => navigate(`/projects/${p.id}`)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{p.title}</div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <span className={`badge ${STATUS_BADGE[p.status] || 'badge-gray'}`}>{STATUS_LABELS[p.status]}</span>
                      <span className="badge badge-gray">{p.type_display}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 18, fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent3)' }}>
                      ₹{Number(p.total_amount).toLocaleString('en-IN')}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
                      ₹{Number(p.amount_paid).toLocaleString('en-IN')} received
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Call Modal */}
      <Modal isOpen={callModal} onClose={() => setCallModal(false)} title={editingCall ? 'Edit Call' : 'Log New Call'}>
        <form onSubmit={saveCall} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Date & Time *</label>
              <input type="datetime-local" value={callForm.called_at} required onChange={e => setCallForm({ ...callForm, called_at: e.target.value })} />
            </div>
            <div>
              <label className="label">Duration (minutes)</label>
              <input type="number" min="0" value={callForm.duration_minutes} onChange={e => setCallForm({ ...callForm, duration_minutes: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Outcome *</label>
            <select value={callForm.outcome} onChange={e => setCallForm({ ...callForm, outcome: e.target.value })}>
              {OUTCOMES.map(o => <option key={o} value={o}>{OUTCOME_LABELS[o]}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea rows={3} value={callForm.notes} onChange={e => setCallForm({ ...callForm, notes: e.target.value })} placeholder="What did you discuss? Any objections?" />
          </div>
          <div>
            <label className="label">Schedule Follow-up</label>
            <input type="date" value={callForm.follow_up_date} onChange={e => setCallForm({ ...callForm, follow_up_date: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Saving...' : editingCall ? 'Update Call' : 'Log Call'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setCallModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>

      {/* Project Modal */}
      <Modal isOpen={projModal} onClose={() => setProjModal(false)} title="Create New Project">
        <form onSubmit={saveProject} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="label">Project Title *</label>
            <input value={projForm.title} required onChange={e => setProjForm({ ...projForm, title: e.target.value })} placeholder="e.g. E-commerce Website Revamp" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Type</label>
              <select value={projForm.project_type} onChange={e => setProjForm({ ...projForm, project_type: e.target.value })}>
                {PROJECT_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select value={projForm.status} onChange={e => setProjForm({ ...projForm, status: e.target.value })}>
                {PROJECT_STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Total Amount (₹)</label>
            <input type="number" min="0" value={projForm.total_amount} onChange={e => setProjForm({ ...projForm, total_amount: e.target.value })} placeholder="50000" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Start Date</label>
              <input type="date" value={projForm.start_date} onChange={e => setProjForm({ ...projForm, start_date: e.target.value })} />
            </div>
            <div>
              <label className="label">End Date</label>
              <input type="date" value={projForm.end_date} onChange={e => setProjForm({ ...projForm, end_date: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows={3} value={projForm.description} onChange={e => setProjForm({ ...projForm, description: e.target.value })} placeholder="Project scope and deliverables..." />
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Creating...' : 'Create Project'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setProjModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
