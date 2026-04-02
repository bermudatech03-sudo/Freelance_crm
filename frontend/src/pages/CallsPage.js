import React, { useEffect, useState, useCallback } from 'react';
import { calls as callsApi, clients } from '../api';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const OUTCOMES = ['no_answer','voicemail','not_interested','callback_requested','interested','converted'];
const OUTCOME_LABELS = { no_answer:'No Answer', voicemail:'Voicemail Left', not_interested:'Not Interested', callback_requested:'Callback Requested', interested:'Interested', converted:'Converted to Deal' };
const OUTCOME_BADGE = { converted:'badge-teal', interested:'badge-purple', callback_requested:'badge-yellow', not_interested:'badge-red', voicemail:'badge-gray', no_answer:'badge-gray' };

export default function CallsPage() {
  const [list, setList] = useState([]);
  const [clientList, setClientList] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ client: '', called_at: '', duration_minutes: 0, outcome: 'interested', notes: '', follow_up_date: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const load = useCallback(() => {
    callsApi.list().then(r => setList(r.data.results || r.data));
    clients.list().then(r => setClientList(r.data.results || r.data));
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ client: '', called_at: new Date().toISOString().slice(0,16), duration_minutes: 0, outcome: 'interested', notes: '', follow_up_date: '' });
    setModal(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({ ...c, client: c.client, called_at: c.called_at.slice(0,16), follow_up_date: c.follow_up_date || '' });
    setModal(true);
  };

  const save = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      if (editing) await callsApi.update(editing.id, form);
      else await callsApi.create(form);
      toast.success(editing ? 'Updated' : 'Call logged');
      setModal(false); load();
    } catch { toast.error('Save failed'); }
    finally { setLoading(false); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete?')) return;
    await callsApi.delete(id); toast.success('Deleted'); load();
  };

  return (
    <div style={{ maxWidth: 1000 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em' }}>Call Log</h1>
          <p style={{ color: 'var(--muted)', marginTop: 4, fontSize: 14 }}>{list.length} calls recorded</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Log Call</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {list.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>◎</div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>No calls logged yet</div>
          </div>
        )}
        {list.map(c => (
          <div key={c.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
                  <span className={`badge ${OUTCOME_BADGE[c.outcome] || 'badge-gray'}`}>{OUTCOME_LABELS[c.outcome]}</span>
                  <button onClick={() => navigate(`/clients/${c.client}`)} style={{
                    background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer',
                    fontSize: 14, fontWeight: 700, padding: 0,
                  }}>{c.client_name}</button>
                  <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                    {format(new Date(c.called_at), 'MMM d, yyyy · hh:mm a')}
                  </span>
                  {c.duration_minutes > 0 && (
                    <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                      {c.duration_minutes} min
                    </span>
                  )}
                </div>
                {c.notes && <p style={{ fontSize: 13, color: 'var(--text)', marginBottom: 6 }}>{c.notes}</p>}
                {c.follow_up_date && (
                  <div style={{ fontSize: 12, color: 'var(--warning)', fontFamily: 'var(--font-mono)' }}>
                    📅 Follow-up: {format(new Date(c.follow_up_date), 'MMM d, yyyy')}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, marginLeft: 16 }}>
                <button className="btn-ghost" onClick={() => openEdit(c)} style={{ fontSize: 12 }}>Edit</button>
                <button className="btn-danger" onClick={() => del(c.id)} style={{ fontSize: 12 }}>Del</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Edit Call' : 'Log New Call'}>
        <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="label">Client *</label>
            <select value={form.client} required onChange={e => setForm({ ...form, client: e.target.value })}>
              <option value="">Select client...</option>
              {clientList.map(c => <option key={c.id} value={c.id}>{c.company_name} – {c.contact_name}</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Date & Time *</label>
              <input type="datetime-local" value={form.called_at} required onChange={e => setForm({ ...form, called_at: e.target.value })} />
            </div>
            <div>
              <label className="label">Duration (min)</label>
              <input type="number" min="0" value={form.duration_minutes} onChange={e => setForm({ ...form, duration_minutes: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Outcome *</label>
            <select value={form.outcome} onChange={e => setForm({ ...form, outcome: e.target.value })}>
              {OUTCOMES.map(o => <option key={o} value={o}>{OUTCOME_LABELS[o]}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea rows={3} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="What was discussed?" />
          </div>
          <div>
            <label className="label">Follow-up Date</label>
            <input type="date" value={form.follow_up_date} onChange={e => setForm({ ...form, follow_up_date: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Saving...' : editing ? 'Update' : 'Log Call'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
