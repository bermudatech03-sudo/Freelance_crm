import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projects as projectsApi, payments as paymentsApi, tasks as tasksApi } from '../api';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUS_LABELS = { proposal:'Proposal Sent', negotiation:'In Negotiation', active:'Active', on_hold:'On Hold', completed:'Completed', cancelled:'Cancelled' };
const STATUS_BADGE = { active:'badge-teal', proposal:'badge-purple', negotiation:'badge-yellow', on_hold:'badge-gray', completed:'badge-green', cancelled:'badge-red' };
const PAYMENT_STATUSES = ['pending','invoiced','received','overdue'];
const PAYMENT_BADGE = { pending:'badge-gray', invoiced:'badge-yellow', received:'badge-green', overdue:'badge-red' };
const TASK_PRIORITY_BADGE = { low:'badge-gray', medium:'badge-yellow', high:'badge-red' };
const TASK_STATUS_BADGE = { todo:'badge-gray', in_progress:'badge-purple', done:'badge-green' };
const PROJECT_STATUSES = ['proposal','negotiation','active','on_hold','completed','cancelled'];

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tab, setTab] = useState('payments');
  const [payModal, setPayModal] = useState(false);
  const [taskModal, setTaskModal] = useState(false);
  const [editingPay, setEditingPay] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [payForm, setPayForm] = useState({ milestone:'', amount:'', due_date:'', status:'pending', notes:'' });
  const [taskForm, setTaskForm] = useState({ title:'', description:'', priority:'medium', status:'todo', due_date:'' });
  const [loading, setLoading] = useState(false);

  const load = () => projectsApi.get(id).then(r => setProject(r.data));
  useEffect(() => { load(); }, [id]);

  const updateStatus = async (status) => {
    await projectsApi.update(id, { status });
    toast.success('Status updated'); load();
  };

  // Payments
  const openPay = (p) => {
    setEditingPay(p || null);
    setPayForm(p ? { ...p, due_date: p.due_date || '', received_date: p.received_date || '' } : { milestone:'', amount:'', due_date:'', status:'pending', notes:'' });
    setPayModal(true);
  };
  const savePay = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      if (editingPay) await paymentsApi.update(editingPay.id, payForm);
      else await paymentsApi.create({ ...payForm, project: id });
      toast.success(editingPay ? 'Updated' : 'Payment added');
      setPayModal(false); load();
    } catch { toast.error('Failed'); }
    finally { setLoading(false); }
  };
  const delPay = async (pid) => {
    if (!window.confirm('Delete payment?')) return;
    await paymentsApi.delete(pid); toast.success('Deleted'); load();
  };

  // Tasks
  const openTask = (t) => {
    setEditingTask(t || null);
    setTaskForm(t ? { ...t, due_date: t.due_date || '' } : { title:'', description:'', priority:'medium', status:'todo', due_date:'' });
    setTaskModal(true);
  };
  const saveTask = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      if (editingTask) await tasksApi.update(editingTask.id, taskForm);
      else await tasksApi.create({ ...taskForm, project: id });
      toast.success(editingTask ? 'Updated' : 'Task added');
      setTaskModal(false); load();
    } catch { toast.error('Failed'); }
    finally { setLoading(false); }
  };
  const delTask = async (tid) => {
    if (!window.confirm('Delete task?')) return;
    await tasksApi.delete(tid); toast.success('Deleted'); load();
  };

  if (!project) return <div style={{ color: 'var(--muted)', padding: 40 }}>Loading...</div>;

  const progress = project.total_amount > 0 ? (Number(project.amount_paid) / Number(project.total_amount)) * 100 : 0;
  const tasksTotal = (project.tasks || []).length;
  const tasksDone = (project.tasks || []).filter(t => t.status === 'done').length;
  const taskProgress = tasksTotal > 0 ? (tasksDone / tasksTotal) * 100 : 0;

  return (
    <div style={{ maxWidth: 920 }}>
      <button className="btn-ghost" onClick={() => navigate('/projects')} style={{ marginBottom: 20, fontSize: 13 }}>← Back to Projects</button>

      {/* Project Header */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}>
              <span className={`badge ${STATUS_BADGE[project.status]}`}>{STATUS_LABELS[project.status]}</span>
              <span className="badge badge-gray">{project.type_display}</span>
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em' }}>{project.title}</h1>
            <button onClick={() => navigate(`/clients/${project.client}`)} style={{
              background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: 14, fontWeight: 600, padding: 0, marginTop: 6,
            }}>{project.client_name}</button>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent3)' }}>
              ₹{Number(project.total_amount).toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 12, color: 'var(--success)', fontFamily: 'var(--font-mono)', marginTop: 4 }}>
              ₹{Number(project.amount_paid).toLocaleString('en-IN')} received
            </div>
          </div>
        </div>

        {/* Payment progress */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Payment Progress</span>
            <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{progress.toFixed(0)}%</span>
          </div>
          <div style={{ height: 6, background: 'var(--surface2)', borderRadius: 3 }}>
            <div style={{ height: '100%', width: `${progress}%`, background: 'var(--accent3)', borderRadius: 3, transition: 'width 0.5s ease' }} />
          </div>
        </div>

        {/* Task progress */}
        {tasksTotal > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Task Progress</span>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{tasksDone}/{tasksTotal}</span>
            </div>
            <div style={{ height: 6, background: 'var(--surface2)', borderRadius: 3 }}>
              <div style={{ height: '100%', width: `${taskProgress}%`, background: 'var(--accent)', borderRadius: 3, transition: 'width 0.5s ease' }} />
            </div>
          </div>
        )}

        {/* Dates */}
        {(project.start_date || project.end_date) && (
          <div style={{ display: 'flex', gap: 20, fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)', marginBottom: 12 }}>
            {project.start_date && <span>Start: {format(new Date(project.start_date), 'MMM d, yyyy')}</span>}
            {project.end_date && <span>End: {format(new Date(project.end_date), 'MMM d, yyyy')}</span>}
          </div>
        )}

        {project.description && (
          <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6, marginBottom: 16 }}>{project.description}</p>
        )}

        {/* Status change */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: 'var(--muted)', alignSelf: 'center' }}>Change status:</span>
          {PROJECT_STATUSES.filter(s => s !== project.status).map(s => (
            <button key={s} className="btn-ghost" onClick={() => updateStatus(s)} style={{ fontSize: 11, padding: '5px 12px' }}>
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--surface)', padding: 4, borderRadius: 12, border: '1px solid var(--border)', width: 'fit-content' }}>
        {[['payments', `Payments (${(project.payments||[]).length})`], ['tasks', `Tasks (${(project.tasks||[]).length})`]].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} style={{
            padding: '8px 20px', borderRadius: 9, fontSize: 13, fontWeight: 600,
            background: tab === key ? 'var(--accent)' : 'transparent',
            color: tab === key ? 'white' : 'var(--muted)', border: 'none', cursor: 'pointer',
          }}>{label}</button>
        ))}
      </div>

      {/* Payments */}
      {tab === 'payments' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button className="btn-primary" onClick={() => openPay(null)}>+ Add Payment</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(project.payments || []).length === 0 && <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>No payments added yet.</div>}
            {(project.payments || []).map(p => (
              <div key={p.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{p.milestone}</div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className={`badge ${PAYMENT_BADGE[p.status] || 'badge-gray'}`}>{p.status.charAt(0).toUpperCase() + p.status.slice(1)}</span>
                      {p.due_date && <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>Due: {format(new Date(p.due_date), 'MMM d, yyyy')}</span>}
                      {p.received_date && <span style={{ fontSize: 11, color: 'var(--success)', fontFamily: 'var(--font-mono)' }}>Received: {format(new Date(p.received_date), 'MMM d, yyyy')}</span>}
                    </div>
                    {p.notes && <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>{p.notes}</p>}
                  </div>
                  <div style={{ textAlign: 'right', marginLeft: 20 }}>
                    <div style={{ fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-mono)', color: p.status === 'received' ? 'var(--success)' : 'var(--text)' }}>
                      ₹{Number(p.amount).toLocaleString('en-IN')}
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 8, justifyContent: 'flex-end' }}>
                      <button className="btn-ghost" onClick={() => openPay(p)} style={{ fontSize: 11 }}>Edit</button>
                      <button className="btn-danger" onClick={() => delPay(p.id)} style={{ fontSize: 11 }}>Del</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tasks */}
      {tab === 'tasks' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button className="btn-primary" onClick={() => openTask(null)}>+ Add Task</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(project.tasks || []).length === 0 && <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>No tasks added yet.</div>}
            {(project.tasks || []).map(t => (
              <div key={t.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6, textDecoration: t.status === 'done' ? 'line-through' : 'none', color: t.status === 'done' ? 'var(--muted)' : 'var(--text)' }}>
                      {t.title}
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className={`badge ${TASK_STATUS_BADGE[t.status] || 'badge-gray'}`}>{t.status.replace('_', ' ')}</span>
                      <span className={`badge ${TASK_PRIORITY_BADGE[t.priority] || 'badge-gray'}`}>{t.priority}</span>
                      {t.due_date && <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>Due: {format(new Date(t.due_date), 'MMM d')}</span>}
                    </div>
                    {t.description && <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>{t.description}</p>}
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginLeft: 16 }}>
                    {t.status !== 'done' && (
                      <button className="btn-ghost" onClick={() => tasksApi.update(t.id, { status: 'done' }).then(load)} style={{ fontSize: 11, color: 'var(--success)' }}>✓ Done</button>
                    )}
                    <button className="btn-ghost" onClick={() => openTask(t)} style={{ fontSize: 11 }}>Edit</button>
                    <button className="btn-danger" onClick={() => delTask(t.id)} style={{ fontSize: 11 }}>Del</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment Modal */}
      <Modal isOpen={payModal} onClose={() => setPayModal(false)} title={editingPay ? 'Edit Payment' : 'Add Payment Milestone'}>
        <form onSubmit={savePay} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="label">Milestone Name *</label>
            <input value={payForm.milestone} required onChange={e => setPayForm({ ...payForm, milestone: e.target.value })} placeholder="e.g. Advance / Delivery / Final" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Amount (₹) *</label>
              <input type="number" min="0" value={payForm.amount} required onChange={e => setPayForm({ ...payForm, amount: e.target.value })} />
            </div>
            <div>
              <label className="label">Status</label>
              <select value={payForm.status} onChange={e => setPayForm({ ...payForm, status: e.target.value })}>
                {PAYMENT_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Due Date</label>
              <input type="date" value={payForm.due_date} onChange={e => setPayForm({ ...payForm, due_date: e.target.value })} />
            </div>
            <div>
              <label className="label">Received Date</label>
              <input type="date" value={payForm.received_date || ''} onChange={e => setPayForm({ ...payForm, received_date: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea rows={2} value={payForm.notes} onChange={e => setPayForm({ ...payForm, notes: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Saving...' : editingPay ? 'Update' : 'Add Payment'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setPayModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>

      {/* Task Modal */}
      <Modal isOpen={taskModal} onClose={() => setTaskModal(false)} title={editingTask ? 'Edit Task' : 'Add Task'}>
        <form onSubmit={saveTask} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="label">Task Title *</label>
            <input value={taskForm.title} required onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} placeholder="e.g. Design homepage mockup" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div>
              <label className="label">Priority</label>
              <select value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select value={taskForm.status} onChange={e => setTaskForm({ ...taskForm, status: e.target.value })}>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label className="label">Due Date</label>
              <input type="date" value={taskForm.due_date} onChange={e => setTaskForm({ ...taskForm, due_date: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows={2} value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Saving...' : editingTask ? 'Update' : 'Add Task'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setTaskModal(false)}>Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
