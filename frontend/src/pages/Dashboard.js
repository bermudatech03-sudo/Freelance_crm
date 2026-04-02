import React, { useEffect, useState } from 'react';
import { dashboard } from '../api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const outcomeColors = {
  converted: '#5cf8c8', interested: '#7c5cfc', callback_requested: '#f59e0b',
  not_interested: '#ef4444', voicemail: '#7070a0', no_answer: '#3a3a50',
};

const outcomeLabels = {
  converted: 'Converted', interested: 'Interested', callback_requested: 'Callback',
  not_interested: 'Not Interested', voicemail: 'Voicemail', no_answer: 'No Answer',
};

function StatCard({ label, value, sub, accent }) {
  return (
    <div className="card" style={{ borderColor: accent ? 'rgba(124,92,252,0.3)' : 'var(--border)' }}>
      <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--muted)', fontWeight: 600, marginBottom: 10 }}>{label}</div>
      <div style={{ fontSize: 36, fontWeight: 800, color: accent || 'var(--text)', letterSpacing: '-0.03em', fontFamily: 'var(--font-mono)' }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    dashboard.get().then(r => setData(r.data));
  }, []);

  if (!data) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>Loading dashboard...</div>
    </div>
  );

  const { summary, call_outcomes, upcoming_followups, overdue_payments, recent_calls } = data;
  const chartData = call_outcomes.map(o => ({
    name: outcomeLabels[o.outcome] || o.outcome,
    value: o.count,
    outcome: o.outcome,
  }));

  return (
    <div style={{ maxWidth: 1200 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em' }}>Dashboard</h1>
        <p style={{ color: 'var(--muted)', marginTop: 4, fontSize: 14 }}>Your B2B sales overview</p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Clients" value={summary.total_clients} sub="All time" />
        <StatCard label="Calls This Week" value={summary.calls_this_week} sub={`${summary.total_calls} total`} />
        <StatCard label="Active Projects" value={summary.active_projects} sub={`${summary.total_projects} total`} />
        <StatCard label="Revenue Earned" value={`₹${Number(summary.total_earned).toLocaleString('en-IN')}`} accent="var(--accent3)" sub={`₹${Number(summary.total_pending).toLocaleString('en-IN')} pending`} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Call Outcomes Chart */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 20, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Call Outcomes</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} barSize={32}>
                <XAxis dataKey="name" tick={{ fill: '#7070a0', fontSize: 11, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, fontFamily: 'var(--font-mono)', fontSize: 12 }}
                  cursor={{ fill: 'rgba(124,92,252,0.06)' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={outcomeColors[entry.outcome] || '#7c5cfc'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: 13 }}>
              No call data yet. Start logging calls!
            </div>
          )}
        </div>

        {/* Recent Calls */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Recent Calls</h3>
            <button className="btn-ghost" onClick={() => navigate('/calls')} style={{ fontSize: 12 }}>View all</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recent_calls.length === 0 && <div style={{ color: 'var(--muted)', fontSize: 13 }}>No calls logged yet.</div>}
            {recent_calls.map(c => (
              <div key={c.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 14px', background: 'var(--surface2)', borderRadius: 10,
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{c.client_name}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
                    {format(new Date(c.called_at), 'MMM d, hh:mm a')}
                  </div>
                </div>
                <span className={`badge badge-${
                  { converted: 'teal', interested: 'purple', callback_requested: 'yellow', not_interested: 'red', voicemail: 'gray', no_answer: 'gray' }[c.outcome] || 'gray'
                }`}>{c.outcome_display}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Follow-ups */}
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>Upcoming Follow-ups</h3>
          {upcoming_followups.length === 0 && <div style={{ color: 'var(--muted)', fontSize: 13 }}>No follow-ups scheduled.</div>}
          {upcoming_followups.map(f => (
            <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{f['client__company_name']}</div>
              <div style={{ fontSize: 11, color: 'var(--warning)', fontFamily: 'var(--font-mono)' }}>
                {format(new Date(f.follow_up_date), 'MMM d')}
              </div>
            </div>
          ))}
        </div>

        {/* Overdue Payments */}
        <div className="card" style={{ borderColor: overdue_payments.length > 0 ? 'rgba(239,68,68,0.3)' : 'var(--border)' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: overdue_payments.length > 0 ? 'var(--danger)' : 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
            Overdue Payments {overdue_payments.length > 0 && `(${overdue_payments.length})`}
          </h3>
          {overdue_payments.length === 0 && <div style={{ color: 'var(--muted)', fontSize: 13 }}>All payments on track ✓</div>}
          {overdue_payments.map(p => (
            <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{p['project__client__company_name']}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>{p.milestone}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--danger)', fontFamily: 'var(--font-mono)' }}>₹{Number(p.amount).toLocaleString('en-IN')}</div>
                <div style={{ fontSize: 11, color: 'var(--danger)', opacity: 0.7 }}>{format(new Date(p.due_date), 'MMM d')}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
