import React, { useEffect, useState, useCallback } from 'react';
import { products as productsApi } from '../api';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';

const CATEGORIES = [
  ['website','Website'],['ecommerce','E-Commerce Store'],['crm','CRM System'],
  ['web_software','Web Software / SaaS'],['mobile_app','Mobile App'],
  ['erp','ERP System'],['pos','POS System'],['booking','Booking / Scheduling'],
  ['portfolio','Portfolio / Landing Page'],['dashboard','Dashboard / Analytics'],
  ['api','API / Backend Service'],['other','Other'],
];

const FIELDS = [
  ['healthcare','Healthcare'],['finance','Finance & Banking'],['education','Education'],
  ['ecommerce','E-Commerce & Retail'],['logistics','Logistics & Supply Chain'],
  ['real_estate','Real Estate'],['hospitality','Hospitality & Travel'],
  ['manufacturing','Manufacturing'],['legal','Legal & Compliance'],
  ['hr','HR & Recruitment'],['marketing','Marketing & Advertising'],
  ['agriculture','Agriculture'],['general','General / Any Industry'],['other','Other'],
];

const STATUSES = [
  ['idea','Idea / Planning'],['in_dev','In Development'],
  ['ready','Ready to Sell'],['sold','Sold'],['retired','Retired'],
];

const STATUS_BADGE = {
  idea: 'badge-gray', in_dev: 'badge-yellow', ready: 'badge-green',
  sold: 'badge-teal', retired: 'badge-red',
};

const empty = {
  name: '', category: 'website', field_of_interest: 'general', status: 'ready',
  description: '', features: '', tech_stack: '',
  making_cost: '', selling_price: '', minimum_price: '',
  demo_url: '', repo_url: '', notes: '',
};

function Inp({ label, value, onChange, type = 'text', placeholder = '', required = false, prefix }) {
  return (
    <div>
      <label className="label">{label}{required && ' *'}</label>
      {prefix ? (
        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
          <span style={{ padding: '10px 12px', color: 'var(--muted)', fontSize: 13, borderRight: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{prefix}</span>
          <input value={value} onChange={onChange} type={type} placeholder={placeholder} required={required}
            style={{ border: 'none', borderRadius: 0, background: 'transparent', flex: 1 }} />
        </div>
      ) : (
        <input value={value} onChange={onChange} type={type} placeholder={placeholder} required={required} />
      )}
    </div>
  );
}

export default function ProductsPage() {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const f = (key) => (e) => setForm(p => ({ ...p, [key]: e.target.value }));

  const load = useCallback(() => {
    const params = {};
    if (search) params.search = search;
    if (catFilter) params.category = catFilter;
    if (statusFilter) params.status = statusFilter;
    productsApi.list(params).then(r => setList(r.data.results || r.data));
  }, [search, catFilter, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); setForm(empty); setModal(true); };
  const openEdit = (p) => { setEditing(p); setForm({ ...p }); setModal(true); };

  const save = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      if (editing) await productsApi.update(editing.id, form);
      else await productsApi.create(form);
      toast.success(editing ? 'Product updated' : 'Product added to catalogue');
      setModal(false); load();
    } catch (err) {
      toast.error('Save failed');
      console.error(err.response?.data);
    } finally { setLoading(false); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await productsApi.delete(id); toast.success('Deleted'); load();
  };

  // Summary stats
  const totalValue = list.reduce((s, p) => s + Number(p.selling_price || 0), 0);
  const totalCost = list.reduce((s, p) => s + Number(p.making_cost || 0), 0);
  const readyCount = list.filter(p => p.status === 'ready').length;

  return (
    <div style={{ maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em' }}>Product Catalogue</h1>
          <p style={{ color: 'var(--muted)', marginTop: 4, fontSize: 14 }}>Your ready-made products and solutions</p>
        </div>
        <button className="btn-primary" onClick={openCreate} style={{ padding: '11px 22px' }}>+ Add Product</button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Total Products', value: list.length, color: 'var(--text)' },
          { label: 'Ready to Sell', value: readyCount, color: 'var(--accent3)' },
          { label: 'Total Portfolio Value', value: `₹${totalValue.toLocaleString('en-IN')}`, color: 'var(--accent)' },
          { label: 'Total Dev Cost', value: `₹${totalCost.toLocaleString('en-IN')}`, color: 'var(--muted)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'var(--font-mono)', color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." style={{ width: 220 }} />
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ width: 190 }}>
          <option value="">All Categories</option>
          {CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: 170 }}>
          <option value="">All Statuses</option>
          {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {/* Product cards */}
      {list.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '70px 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: 48, marginBottom: 14 }}>📦</div>
          <div style={{ fontSize: 17, fontWeight: 700 }}>No products yet</div>
          <div style={{ fontSize: 13, marginTop: 6 }}>Add your first product to the catalogue</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {list.map(p => {
            const margin = p.profit_margin;
            const isExpanded = expanded === p.id;
            return (
              <div key={p.id} className="card" style={{
                borderLeft: `3px solid ${p.status === 'ready' ? 'var(--accent3)' : p.status === 'in_dev' ? 'var(--warning)' : 'var(--border)'}`,
                transition: 'border-color 0.15s',
              }}>
                {/* Top row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                  <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => setExpanded(isExpanded ? null : p.id)}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
                      <span style={{ fontSize: 17, fontWeight: 800 }}>{p.name}</span>
                      <span className={`badge ${STATUS_BADGE[p.status] || 'badge-gray'}`}>{p.status_display}</span>
                      <span className="badge badge-purple" style={{ fontSize: 10 }}>{p.category_display}</span>
                      <span className="badge badge-gray" style={{ fontSize: 10 }}>{p.field_display}</span>
                      {p.projects_count > 0 && (
                        <span className="badge badge-teal" style={{ fontSize: 10 }}>{p.projects_count} project{p.projects_count !== 1 ? 's' : ''}</span>
                      )}
                    </div>
                    {p.description && (
                      <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8, lineHeight: 1.5 }}>
                        {p.description.slice(0, 120)}{p.description.length > 120 && !isExpanded ? '...' : ''}
                      </p>
                    )}
                    {p.tech_stack && (
                      <div style={{ fontSize: 11, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
                        ⚙ {p.tech_stack}
                      </div>
                    )}
                  </div>

                  {/* Pricing */}
                  <div style={{ textAlign: 'right', minWidth: 160, flexShrink: 0 }}>
                    <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent3)' }}>
                      ₹{Number(p.selling_price).toLocaleString('en-IN')}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)', marginTop: 3 }}>
                      Cost: ₹{Number(p.making_cost).toLocaleString('en-IN')}
                    </div>
                    <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', marginTop: 3, color: margin >= 50 ? 'var(--success)' : margin >= 20 ? 'var(--warning)' : 'var(--danger)' }}>
                      {margin}% margin
                    </div>
                    {Number(p.minimum_price) > 0 && (
                      <div style={{ fontSize: 10, color: 'var(--muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
                        Min: ₹{Number(p.minimum_price).toLocaleString('en-IN')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Expanded details */}
                {isExpanded && (
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      {p.features && (
                        <div>
                          <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8, fontWeight: 700 }}>Features</div>
                          {p.features.split('\n').filter(Boolean).map((f, i) => (
                            <div key={i} style={{ fontSize: 13, color: 'var(--text)', marginBottom: 4 }}>
                              <span style={{ color: 'var(--accent3)', marginRight: 8 }}>✓</span>{f}
                            </div>
                          ))}
                        </div>
                      )}
                      <div>
                        {p.demo_url && (
                          <div style={{ marginBottom: 8 }}>
                            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4, fontWeight: 700 }}>Demo</div>
                            <a href={p.demo_url} target="_blank" rel="noreferrer" style={{ fontSize: 13, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{p.demo_url}</a>
                          </div>
                        )}
                        {p.repo_url && (
                          <div style={{ marginBottom: 8 }}>
                            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4, fontWeight: 700 }}>Repository</div>
                            <a href={p.repo_url} target="_blank" rel="noreferrer" style={{ fontSize: 13, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{p.repo_url}</a>
                          </div>
                        )}
                        {p.notes && (
                          <div>
                            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4, fontWeight: 700 }}>Notes</div>
                            <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>{p.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', gap: 8, marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                  <button className="btn-ghost" onClick={() => setExpanded(isExpanded ? null : p.id)} style={{ fontSize: 12 }}>
                    {isExpanded ? '▲ Collapse' : '▼ Details'}
                  </button>
                  <button className="btn-ghost" onClick={() => openEdit(p)} style={{ fontSize: 12 }}>Edit</button>
                  <button className="btn-danger" onClick={() => del(p.id)} style={{ fontSize: 12 }}>Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Edit Product' : 'Add Product to Catalogue'} width={680}>
        <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Name + Status */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
            <Inp label="Product Name" value={form.name} onChange={f('name')} placeholder="e.g. HealthTrack Pro" required />
            <div>
              <label className="label">Status</label>
              <select value={form.status} onChange={f('status')}>
                {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>

          {/* Category + Field */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Product Category *</label>
              <select value={form.category} onChange={f('category')}>
                {CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Field of Interest *</label>
              <select value={form.field_of_interest} onChange={f('field_of_interest')}>
                {FIELDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="label">Description</label>
            <textarea rows={3} value={form.description} onChange={f('description')}
              placeholder="What does this product do? Who is it for?" />
          </div>

          {/* Features */}
          <div>
            <label className="label">Key Features <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(one per line)</span></label>
            <textarea rows={4} value={form.features} onChange={f('features')}
              placeholder={"User authentication & roles\nDashboard with analytics\nMobile responsive\nPayment gateway integration"} />
          </div>

          {/* Tech stack */}
          <Inp label="Tech Stack" value={form.tech_stack} onChange={f('tech_stack')}
            placeholder="React, Django, PostgreSQL, AWS" />

          {/* Pricing */}
          <div style={{
            background: 'var(--surface2)', borderRadius: 12, padding: '16px',
            border: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
              💰 Pricing
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <Inp label="Making / Dev Cost" value={form.making_cost} onChange={f('making_cost')} type="number" placeholder="0" prefix="₹" />
              <Inp label="Selling Price" value={form.selling_price} onChange={f('selling_price')} type="number" placeholder="0" prefix="₹" />
              <Inp label="Minimum Price" value={form.minimum_price} onChange={f('minimum_price')} type="number" placeholder="0" prefix="₹" />
            </div>
            {form.selling_price && form.making_cost && (
              <div style={{ marginTop: 10, fontSize: 12, fontFamily: 'var(--font-mono)' }}>
                <span style={{ color: 'var(--muted)' }}>Margin: </span>
                <span style={{ color: 'var(--accent3)', fontWeight: 700 }}>
                  {form.selling_price > 0
                    ? (((form.selling_price - form.making_cost) / form.selling_price) * 100).toFixed(1)
                    : 0}%
                </span>
                <span style={{ color: 'var(--muted)', marginLeft: 16 }}>Profit: </span>
                <span style={{ color: 'var(--accent3)', fontWeight: 700 }}>
                  ₹{(form.selling_price - form.making_cost).toLocaleString('en-IN')}
                </span>
              </div>
            )}
          </div>

          {/* URLs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Inp label="Demo URL" value={form.demo_url} onChange={f('demo_url')} placeholder="https://demo.yourproduct.com" />
            <Inp label="Repository URL" value={form.repo_url} onChange={f('repo_url')} placeholder="https://github.com/..." />
          </div>

          {/* Notes */}
          <div>
            <label className="label">Internal Notes</label>
            <textarea rows={2} value={form.notes} onChange={f('notes')}
              placeholder="Deployment notes, known issues, customisation options..." />
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Saving...' : editing ? 'Save Changes' : 'Add to Catalogue'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}