import React, { useEffect, useState, useCallback } from 'react';
import { coldcalls, clients as clientsApi } from '../api/index';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const RESPONSES = [
  'no_answer','voicemail','gatekeeper','not_interested',
  'too_busy','callback','interested','demo_booked','converted',
];
const RESPONSE_LABELS = {
  no_answer: 'No Answer', voicemail: 'Voicemail', gatekeeper: 'Gatekeeper',
  not_interested: 'Not Interested', too_busy: 'Too Busy', callback: 'Callback Requested',
  interested: 'Interested', demo_booked: 'Demo Booked', converted: 'Converted ✓',
};
const RESPONSE_BADGE = {
  no_answer: 'badge-gray', voicemail: 'badge-gray', gatekeeper: 'badge-gray',
  not_interested: 'badge-red', too_busy: 'badge-yellow', callback: 'badge-yellow',
  interested: 'badge-purple', demo_booked: 'badge-teal', converted: 'badge-green',
};
const PRODUCT_TYPES = [
  ['product_sale','Ready Product'],['custom_dev','Custom Development'],
  ['maintenance','Maintenance & Support'],['consulting','Consulting'],['other','Other'],
];

const emptyForm = {
  company_name: '', contact_name: '', phone: '', website: '',
  called_at: new Date().toISOString().slice(0,16),
  duration_minutes: 0, product_pitched: 'custom_dev',
  pitch_summary: '', client_needs: '', response: 'no_answer',
  objections: '', follow_up_date: '', follow_up_notes: '',
  converted_to_client: '',
};

function StatPill({ label, value, color }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 12, padding: '12px 20px', textAlign: 'center', minWidth: 90,
    }}>
      <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'var(--font-mono)', color: color || 'var(--text)' }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</div>
    </div>
  );
}

export default function ColdCallMonitor() {
  const [list, setList] = useState([]);
  const [clientList, setClientList] = useState([]);
  const [modal, setModal] = useState(false);
  const [detailModal, setDetailModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [responseFilter, setResponseFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const navigate = useNavigate();

  const load = useCallback(() => {
    const params = {};
    if (search) params.search = search;
    if (responseFilter !== 'all') params.response = responseFilter;
    if (dateFilter) params.date = dateFilter;
    coldcalls.list(params).then(r => setList(r.data.results || r.data));
    clientsApi.list().then(r => setClientList(r.data.results || r.data));
  }, [search, responseFilter, dateFilter]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, called_at: new Date().toISOString().slice(0,16) });
    setModal(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      ...c,
      called_at: c.called_at.slice(0,16),
      follow_up_date: c.follow_up_date || '',
      converted_to_client: c.converted_to_client || '',
    });
    setModal(true);
  };

  const save = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const payload = { ...form };
      if (!payload.converted_to_client) delete payload.converted_to_client;
      if (editing) await coldcalls.update(editing.id, payload);
      else await coldcalls.create(payload);
      toast.success(editing ? 'Call updated' : 'Cold call logged!');
      setModal(false); load();
    } catch (err) {
      toast.error('Save failed');
    } finally { setLoading(false); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this cold call record?')) return;
    await coldcalls.delete(id); toast.success('Deleted'); load();
  };

  // Stats
  const total = list.length;
  const interested = list.filter(c => ['interested','demo_booked','converted'].includes(c.response)).length;
  const converted = list.filter(c => c.response === 'converted').length;
  const followUps = list.filter(c => c.follow_up_date).length;
  const convRate = total > 0 ? ((converted / total) * 100).toFixed(1) : 0;

  const today = new Date().toISOString().slice(0,10);
  const todayCalls = list.filter(c => c.called_at?.slice(0,10) === today).length;

  return (
    <div style={{ maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em' }}>Cold Call Monitor</h1>
          <p style={{ color: 'var(--muted)', marginTop: 4, fontSize: 14 }}>Track every cold call — pitch, needs, response, follow-up</p>
        </div>
        <button className="btn-primary" onClick={openCreate} style={{ fontSize: 14, padding: '11px 22px' }}>
          + Log Cold Call
        </button>
      </div>

      {/* Stats bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}>
        <StatPill label="Today" value={todayCalls} color="var(--accent)" />
        <StatPill label="Total" value={total} />
        <StatPill label="Interested" value={interested} color="var(--accent)" />
        <StatPill label="Converted" value={converted} color="var(--accent3)" />
        <StatPill label="Follow-ups" value={followUps} color="var(--warning)" />
        <StatPill label="Conv. Rate" value={`${convRate}%`} color={convRate > 5 ? 'var(--accent3)' : 'var(--muted)'} />
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search company, contact, needs..."
          style={{ width: 260 }}
        />
        <input
          type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)}
          style={{ width: 160 }}
        />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['all', ...RESPONSES].map(r => (
            <button key={r} onClick={() => setResponseFilter(r)} style={{
              padding: '6px 14px', borderRadius: 8, fontSize: 11, fontWeight: 600,
              background: responseFilter === r ? 'var(--accent)' : 'var(--surface)',
              color: responseFilter === r ? 'white' : 'var(--muted)',
              border: `1px solid ${responseFilter === r ? 'var(--accent)' : 'var(--border)'}`,
              cursor: 'pointer',
            }}>
              {r === 'all' ? 'All' : RESPONSE_LABELS[r]}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {list.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '70px 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: 48, marginBottom: 14 }}>📞</div>
          <div style={{ fontSize: 17, fontWeight: 700 }}>No cold calls logged yet</div>
          <div style={{ fontSize: 13, marginTop: 6 }}>Hit "+ Log Cold Call" to start tracking</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {list.map((c, idx) => (
            <div key={c.id} className="card" style={{
              transition: 'border-color 0.15s',
              borderLeft: `3px solid ${
                c.response === 'converted' ? 'var(--accent3)' :
                c.response === 'interested' || c.response === 'demo_booked' ? 'var(--accent)' :
                c.response === 'not_interested' ? 'var(--danger)' :
                'var(--border)'
              }`,
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = ''}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                {/* Call # */}
                <div style={{
                  minWidth: 44, height: 44, borderRadius: 10, background: 'var(--surface2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--muted)',
                }}>#{c.call_number}</div>

                {/* Main info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
                    <span style={{ fontSize: 16, fontWeight: 700 }}>{c.company_name}</span>
                    {c.contact_name && <span style={{ fontSize: 13, color: 'var(--muted)' }}>· {c.contact_name}</span>}
                    <span className={`badge ${RESPONSE_BADGE[c.response] || 'badge-gray'}`}>
                      {RESPONSE_LABELS[c.response]}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginBottom: 8 }}>
                    <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                      {format(new Date(c.called_at), 'MMM d, yyyy · hh:mm a')}
                    </span>
                    {c.duration_minutes > 0 && (
                      <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                        ⏱ {c.duration_minutes} min
                      </span>
                    )}
                    {c.phone && <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>✆ {c.phone}</span>}
                    <span className="badge badge-gray" style={{ fontSize: 10 }}>{c.product_display}</span>
                  </div>

                  {/* Details grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 24px' }}>
                    {c.pitch_summary && (
                      <div>
                        <span style={{ fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Pitched: </span>
                        <span style={{ fontSize: 12, color: 'var(--text)' }}>{c.pitch_summary}</span>
                      </div>
                    )}
                    {c.client_needs && (
                      <div>
                        <span style={{ fontSize: 10, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Needs: </span>
                        <span style={{ fontSize: 12, color: 'var(--text)' }}>{c.client_needs}</span>
                      </div>
                    )}
                    {c.objections && (
                      <div>
                        <span style={{ fontSize: 10, color: 'var(--danger)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Objections: </span>
                        <span style={{ fontSize: 12, color: 'var(--text)' }}>{c.objections}</span>
                      </div>
                    )}
                    {c.follow_up_date && (
                      <div>
                        <span style={{ fontSize: 10, color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Follow-up: </span>
                        <span style={{ fontSize: 12, color: 'var(--warning)' }}>
                          {format(new Date(c.follow_up_date), 'MMM d, yyyy')}
                          {c.follow_up_notes ? ` · ${c.follow_up_notes}` : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  {c.converted_to_client_name && (
                    <div style={{ marginTop: 8 }}>
                      <span style={{ fontSize: 11, color: 'var(--accent3)' }}>
                        ✓ Converted → client:
                      </span>
                      <button onClick={() => navigate(`/clients/${c.converted_to_client}`)} style={{
                        background: 'none', border: 'none', color: 'var(--accent3)', cursor: 'pointer',
                        fontSize: 12, fontWeight: 700, marginLeft: 6,
                      }}>{c.converted_to_client_name}</button>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button className="btn-ghost" onClick={() => openEdit(c)} style={{ fontSize: 12, padding: '7px 14px' }}>Edit</button>
                  <button className="btn-danger" onClick={() => del(c.id)} style={{ fontSize: 12 }}>Del</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Log / Edit Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Edit Cold Call' : 'Log Cold Call'} width={620}>
        <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* Row 1 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Company Name *</label>
              <input value={form.company_name} required onChange={e => setForm({ ...form, company_name: e.target.value })} placeholder="Acme Pvt Ltd" />
            </div>
            <div>
              <label className="label">Contact Name</label>
              <input value={form.contact_name} onChange={e => setForm({ ...form, contact_name: e.target.value })} placeholder="John / HR Dept" />
            </div>
          </div>

          {/* Row 2 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Phone</label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 99999 99999" />
            </div>
            <div>
              <label className="label">Website</label>
              <input value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} placeholder="https://acme.com" />
            </div>
          </div>

          {/* Row 3 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Date & Time *</label>
              <input type="datetime-local" value={form.called_at} required onChange={e => setForm({ ...form, called_at: e.target.value })} />
            </div>
            <div>
              <label className="label">Duration (min)</label>
              <input type="number" min="0" value={form.duration_minutes} onChange={e => setForm({ ...form, duration_minutes: e.target.value })} />
            </div>
            <div>
              <label className="label">Product Pitched</label>
              <select value={form.product_pitched} onChange={e => setForm({ ...form, product_pitched: e.target.value })}>
                {PRODUCT_TYPES.map(([v,l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>

          {/* Pitch summary */}
          <div>
            <label className="label">Pitch Summary</label>
            <textarea rows={2} value={form.pitch_summary} onChange={e => setForm({ ...form, pitch_summary: e.target.value })} placeholder="What did you pitch? Which product / service?" />
          </div>

          {/* Client needs */}
          <div>
            <label className="label" style={{ color: 'var(--accent)' }}>Client Needs / Pain Points</label>
            <textarea rows={2} value={form.client_needs} onChange={e => setForm({ ...form, client_needs: e.target.value })} placeholder="What did they say they need? What problems do they have?" />
          </div>

          {/* Response */}
          <div>
            <label className="label">Response *</label>
            <select value={form.response} onChange={e => setForm({ ...form, response: e.target.value })}>
              {RESPONSES.map(r => <option key={r} value={r}>{RESPONSE_LABELS[r]}</option>)}
            </select>
          </div>

          {/* Objections */}
          <div>
            <label className="label" style={{ color: 'var(--danger)' }}>Objections Raised</label>
            <textarea rows={2} value={form.objections} onChange={e => setForm({ ...form, objections: e.target.value })} placeholder="Price too high / Already have a vendor / No budget now..." />
          </div>

          {/* Follow-up */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Follow-up Date</label>
              <input type="date" value={form.follow_up_date} onChange={e => setForm({ ...form, follow_up_date: e.target.value })} />
            </div>
            <div>
              <label className="label">Follow-up Notes</label>
              <input value={form.follow_up_notes} onChange={e => setForm({ ...form, follow_up_notes: e.target.value })} placeholder="Call back after demo..." />
            </div>
          </div>

          {/* Converted to client */}
          {(form.response === 'converted' || form.response === 'demo_booked') && (
            <div>
              <label className="label" style={{ color: 'var(--accent3)' }}>Linked Client (if converted)</label>
              <select value={form.converted_to_client} onChange={e => setForm({ ...form, converted_to_client: e.target.value })}>
                <option value="">— Select client —</option>
                {clientList.map(c => <option key={c.id} value={c.id}>{c.company_name}</option>)}
              </select>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Saving...' : editing ? 'Update Call' : 'Log Cold Call'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}