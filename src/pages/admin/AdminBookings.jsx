import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { download, errMsg } from '../../api/client';
import { useLive } from '../../context/LiveContext';
import { Alert, Empty, PageHead, Spinner, StatusBadge, fmtDate, pkr } from '../../components/ui';

const STATUSES = ['pending', 'accepted', 'in_progress', 'completed', 'cancelled', 'rejected'];

export default function AdminBookings() {
  const { tick } = useLive();
  const [params] = useSearchParams();
  const [f, setF] = useState({ q: '', status: params.get('status') || '', category: '', area: '', from: '', to: '' });
  const [applied, setApplied] = useState(f);
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v));

  useEffect(() => { api.get('/admin/bookings', { params: { ...clean(applied), page } }).then(({ data: d }) => { setData(d); setError(''); }).catch((e) => setError(errMsg(e))); }, [applied, page, tick]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const exp = (ext) => download(`/admin/reports/bookings.${ext}`, clean(applied), `sahulat-bookings.${ext}`).catch((e) => setError(errMsg(e)));

  return (
    <>
      <PageHead title="Bookings"><button className="btn-outline" onClick={() => exp('csv')}>Export CSV</button><button className="btn-outline" onClick={() => exp('pdf')}>Export PDF</button></PageHead>
      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setApplied(f); }} className="card mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <input aria-label="Search" placeholder="Search ID, service, address" className="input lg:col-span-2" value={f.q} onChange={set('q')} />
        <select aria-label="Status" className="input" value={f.status} onChange={set('status')}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</select>
        <select aria-label="Category" className="input" value={f.category} onChange={set('category')}><option value="">All categories</option><option value="home">Home</option><option value="healthcare">Healthcare</option></select>
        <input aria-label="Area" placeholder="Area" className="input" value={f.area} onChange={set('area')} />
        <div className="flex gap-2"><button className="btn-primary flex-1">Apply</button></div>
        <label className="text-xs">From<input type="date" className="input" value={f.from} onChange={set('from')} /></label>
        <label className="text-xs">To<input type="date" className="input" value={f.to} onChange={set('to')} /></label>
      </form>
      <Alert>{error}</Alert>
      {!data ? <Spinner /> : data.bookings.length === 0 ? <Empty>No bookings match these filters.</Empty> : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper text-xs text-ink/70"><tr>{['Tracking ID', 'Service', 'Customer', 'Provider', 'Area', 'Scheduled', 'Price', 'Status'].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
            <tbody>{data.bookings.map((b) => (
              <tr key={b._id} className="border-t border-line">
                <td className="px-3 py-2 font-mono"><Link className="text-brand underline" to={`/bookings/${b._id}`}>{b.trackingId}</Link></td><td className="px-3 py-2">{b.serviceName}</td><td className="px-3 py-2">{b.customer?.name}</td><td className="px-3 py-2">{b.provider?.name}</td>
                <td className="px-3 py-2 capitalize">{b.area}</td><td className="px-3 py-2">{fmtDate(b.scheduledStart)}</td><td className="px-3 py-2">{pkr(b.price)}</td><td className="px-3 py-2"><StatusBadge status={b.status} /></td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
      {data && data.pages > 1 && <div className="mt-4 flex items-center justify-center gap-3 text-sm"><button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>Page {data.page} of {data.pages} ({data.total})<button className="btn-outline btn-sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button></div>}
    </>
  );
}
