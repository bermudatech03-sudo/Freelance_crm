import React, { useEffect, useState, useCallback } from 'react';
import { clients } from '../api';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const industries = [
  ['ecommerce','E-Commerce'],['saas','SaaS'],['healthcare','Healthcare'],
  ['finance','Finance'],['education','Education'],['logistics','Logistics'],
  ['retail','Retail'],['other','Other'],
];

const badgeMap = {
  interested: 'badge-purple', converted: 'badge-teal', not_interested: 'badge-red',
  callback_requested: 'badge-yellow', voicemail: 'badge-gray', no_answer: 'badge-gray',
};

const empty = { company_name:'', contact_name:'', email:'', phone:'', website:'', industry:'other', notes:'' };

function ClientForm({ value, onChange }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label className="label">Company Name *</label>
          <input value={value.company_name} required onChange={e => onChange({ ...value, company_name: e.target.value })} placeholder="Acme Corp" />
        </div>
        <div>
          <label className="label">Contact Name *</label>
          <input value={value.contact_name} required onChange={e => onChange({ ...value, contact_name: e.target.value })} placeholder="John Doe" />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label className="label">Email</label>
          <input type="email" value={value.email} onChange={e => onChange({ ...value, email: e.target.value })} placeholder="john@acme.com" />
        </div>
        <div>
          <label className="label">Phone</label>
          <input value={value.phone} onChange={e => onChange({ ...value, phone: e.target.value })} placeholder="+91 99999 99999" />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <label className="label">Website</label>
          <input value={value.website} onChange={e => onChange({ ...value, website: e.target.value })} placeholder="https://acme.com" />
        </div>
        <div>
          <label className="label">Industry</label>
          <select value={value.industry} onChange={e => onChange({ ...value, industry: e.target.value })}>
            {industries.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea rows={3} value={value.notes} onChange={e => onChange({ ...value, notes: e.target.value })} placeholder="Any notes about this client..." />
      </div>
    </div>
  );
}

export default function ClientsPage() {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const load = useCallback(() => {
    clients.list({ search }).then(r => setList(r.data.results || r.data));
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); setForm(empty); setModal(true); };
  const openEdit = (c) => { setEditing(c); setForm({ ...c }); setModal(true); };

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) { await clients.update(editing.id, form); toast.success('Client updated'); }
      else { await clients.create(form); toast.success('Client added'); }
      setModal(false); load();
    } catch { toast.error('Save failed'); }
    finally { setLoading(false); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this client?')) return;
    await clients.delete(id);
    toast.success('Deleted'); load();
  };

  return (
    <div style={{ maxWidth: 1100 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em' }}>Clients</h1>
          <p style={{ color: 'var(--muted)', marginTop: 4, fontSize: 14 }}>{list.length} total contacts</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Add Client</button>
      </div>

      <div style={{ marginBottom: 20 }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clients, contacts, emails..." style={{ maxWidth: 360 }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {list.map(c => (
          <div key={c.id} className="card" style={{ cursor: 'pointer', transition: 'border-color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div style={{ flex: 1 }} onClick={() => navigate(`/clients/${c.id}`)}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{c.company_name}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{c.contact_name}</div>
              </div>
              <span className="badge badge-gray" style={{ fontSize: 10 }}>{c.industry_display}</span>
            </div>
            <div onClick={() => navigate(`/clients/${c.id}`)}>
              {c.email && <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4, fontFamily: 'var(--font-mono)' }}>✉ {c.email}</div>}
              {c.phone && <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4, fontFamily: 'var(--font-mono)' }}>✆ {c.phone}</div>}
              <div style={{ display: 'flex', gap: 16, marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                <div style={{ fontSize: 12 }}>
                  <span style={{ color: 'var(--muted)' }}>Calls: </span>
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{c.calls_count}</span>
                </div>
                <div style={{ fontSize: 12 }}>
                  <span style={{ color: 'var(--muted)' }}>Projects: </span>
                  <span style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{c.projects_count}</span>
                </div>
                {c.latest_call_outcome && (
                  <span className={`badge ${badgeMap[c.latest_call_outcome?.toLowerCase()?.replace(' ', '_')] || 'badge-gray'}`} style={{ fontSize: 10 }}>
                    {c.latest_call_outcome}
                  </span>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button className="btn-ghost" onClick={() => openEdit(c)} style={{ flex: 1, fontSize: 12 }}>Edit</button>
              <button className="btn-danger" onClick={() => del(c.id)} style={{ fontSize: 12 }}>Del</button>
            </div>
          </div>
        ))}
      </div>

      {list.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>◈</div>
          <div style={{ fontSize: 16, fontWeight: 600 }}>No clients yet</div>
          <div style={{ fontSize: 13, marginTop: 6 }}>Add your first prospect to get started</div>
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Edit Client' : 'Add New Client'}>
        <form onSubmit={save}>
          <ClientForm value={form} onChange={setForm} />
          <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Saving...' : editing ? 'Save Changes' : 'Add Client'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
