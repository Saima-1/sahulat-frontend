import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/client';
import { useLive } from '../../context/LiveContext';
import { Alert, PageHead, Spinner, StatusBadge, label, pkr } from '../../components/ui';

const Stat = ({ title, value, sub }) => <div className="card"><p className="text-sm text-ink/70">{title}</p><p className="font-display text-3xl font-bold">{value}</p>{sub && <p className="text-xs text-ink/60">{sub}</p>}</div>;

function Bars({ rows, labelKey, valueKey }) {
  const max = Math.max(1, ...rows.map((r) => r[valueKey]));
  if (!rows.length) return <p className="text-sm text-ink/60">No data yet.</p>;
  return <ul className="space-y-2">{rows.map((r) => <li key={r[labelKey]} className="text-sm"><div className="flex justify-between"><span className="capitalize">{r[labelKey]}</span><span className="font-medium">{r[valueKey]}</span></div><div className="h-2 rounded bg-paper"><div className="h-2 rounded bg-brand" style={{ width: `${(r[valueKey] / max) * 100}%` }} /></div></li>)}</ul>;
}

export default function AdminDashboard() {
  const { tick } = useLive();
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/stats').then(({ data }) => setS(data.stats)).catch((e) => setError(errMsg(e))); }, [tick]);
  if (error) return <Alert>{error}</Alert>;
  if (!s) return <Spinner />;
  return (
    <>
      <PageHead title="Dashboard">{s.pendingProviders > 0 && <Link to="/admin/providers" className="btn-primary">{s.pendingProviders} provider application{s.pendingProviders > 1 ? 's' : ''} to review</Link>}</PageHead>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat title="Total bookings" value={s.totalBookings} />
        <Stat title="Platform revenue" value={pkr(s.platformRevenue)} sub="Fees on completed bookings" />
        <Stat title="Completed volume" value={pkr(s.grossVolume)} />
        <Stat title="Users" value={(s.users.customer || 0) + (s.users.provider || 0) + (s.users.admin || 0)} sub={`${s.users.customer || 0} customers · ${s.users.provider || 0} providers`} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card"><h2 className="mb-3 font-semibold">Bookings by status</h2>
          <ul className="space-y-2">{Object.entries(s.statusCounts).map(([k, v]) => <li key={k} className="flex items-center justify-between"><Link to={`/admin/bookings?status=${k}`}><StatusBadge status={k} /></Link><span className="font-medium">{v}</span></li>)}</ul></section>
        <section className="card"><h2 className="mb-3 font-semibold">By category</h2>
          <Bars rows={s.byCategory.map((c) => ({ ...c, category: c.category === 'home' ? 'Home' : 'Healthcare' }))} labelKey="category" valueKey="count" />
          <ul className="mt-3 text-xs text-ink/60">{s.byCategory.map((c) => <li key={c.category}>{label(c.category)} completed: {pkr(c.gross)}</li>)}</ul></section>
        <section className="card"><h2 className="mb-3 font-semibold">Top service areas</h2><Bars rows={s.byArea} labelKey="area" valueKey="count" /></section>
      </div>
      <section className="card mt-6"><h2 className="mb-3 font-semibold">New bookings, last 14 days</h2><Bars rows={s.bookingsPerDay} labelKey="date" valueKey="count" /></section>
    </>
  );
}
