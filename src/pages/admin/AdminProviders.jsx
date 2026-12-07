import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api/client';
import { useLive } from '../../context/LiveContext';
import { Alert, Empty, PageHead, Spinner, StatusBadge, VerifiedBadge, Stars } from '../../components/ui';

export default function AdminProviders() {
  const { tick, showToast } = useLive();
  const [status, setStatus] = useState('pending');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [reasons, setReasons] = useState({});
  const load = () => api.get('/admin/providers', { params: status ? { status } : {} }).then(({ data }) => setList(data.providers)).catch((e) => setError(errMsg(e)));
  useEffect(() => { setList(null); load(); }, [status, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  const review = async (id, decision) => {
    setError('');
    try { await api.patch(`/admin/providers/${id}/review`, { decision, reason: reasons[id] }); showToast(`Provider ${decision}`, 'success'); load(); }
    catch (err) { setError(errMsg(err)); }
  };

  return (
    <>
      <PageHead title="Provider applications">
        <div className="flex gap-1">{['pending', 'approved', 'rejected', ''].map((s) => <button key={s} onClick={() => setStatus(s)} className={`rounded-full border px-3 py-1 text-xs font-medium ${status === s ? 'border-brand bg-brand text-white' : 'border-line bg-white'}`}>{s || 'All'}</button>)}</div>
      </PageHead>
      <Alert>{error}</Alert>
      {!list ? <Spinner /> : list.length === 0 ? <Empty>No {status} applications.</Empty> : (
        <ul className="space-y-4">
          {list.map((p) => (
            <li key={p._id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><h2 className="text-lg font-semibold">{p.user?.name} {p.verified && <VerifiedBadge />}</h2><p className="text-sm text-ink/70">{p.user?.email} · {p.user?.phone}</p></div>
                <div className="flex items-center gap-2">{p.ratingCount > 0 && <Stars value={p.ratingAvg} count={p.ratingCount} />}<StatusBadge status={p.status} /></div>
              </div>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                <div><dt className="text-ink/60">Categories</dt><dd className="capitalize">{p.categories.join(', ')}</dd></div>
                <div><dt className="text-ink/60">Areas</dt><dd className="capitalize">{p.serviceAreas.join(', ')}</dd></div>
                <div><dt className="text-ink/60">Experience</dt><dd>{p.experienceYears} years</dd></div>
              </dl>
              {p.bio && <p className="mt-2 text-sm">{p.bio}</p>}
              <div className="mt-3 flex flex-wrap gap-2">{p.documents.map((d, i) => <a key={i} href={d.url} target="_blank" rel="noreferrer noopener" className="btn-outline btn-sm">View {d.label || `document ${i + 1}`}</a>)}</div>
              {p.rejectionReason && <p className="mt-2 text-sm text-red-700">Rejected: {p.rejectionReason}</p>}
              {p.status !== 'approved' && <div className="mt-4 flex flex-wrap items-center gap-2"><button className="btn-primary btn-sm" onClick={() => review(p._id, 'approved')}>Approve and verify</button></div>}
              {p.status !== 'rejected' && <div className="mt-2 flex flex-wrap gap-2"><input aria-label="Rejection reason" className="input max-w-xs" placeholder="Reason for rejection" value={reasons[p._id] || ''} onChange={(e) => setReasons({ ...reasons, [p._id]: e.target.value })} /><button className="btn-danger btn-sm" onClick={() => review(p._id, 'rejected')}>{p.status === 'approved' ? 'Revoke approval' : 'Reject'}</button></div>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
