import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import api, { download, errMsg } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLive } from '../context/LiveContext';
import { Alert, Spinner, StatusBadge, label, fmtDate, pkr } from '../components/ui';

function ReviewBox({ booking, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [existing, setExisting] = useState(undefined);
  const [error, setError] = useState('');
  useEffect(() => { api.get(`/bookings/${booking._id}/review`).then(({ data }) => setExisting(data.review)).catch(() => setExisting(null)); }, [booking._id, booking.reviewed]);
  if (existing === undefined) return null;
  if (existing) return <div className="card"><h3 className="font-semibold">Your review</h3><p className="text-saffron">{'★'.repeat(existing.rating)}</p><p className="text-sm">{existing.comment}</p></div>;
  const submit = async (e) => {
    e.preventDefault(); setError('');
    try { await api.post(`/bookings/${booking._id}/review`, { rating, comment }); onDone(); } catch (err) { setError(errMsg(err)); }
  };
  return (
    <form onSubmit={submit} className="card space-y-3">
      <h3 className="font-semibold">How was the service?</h3><Alert>{error}</Alert>
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onClick={() => setRating(n)} className={`text-2xl ${n <= rating ? 'text-saffron' : 'text-line'}`}>★</button>)}</div>
      <textarea className="input" rows={2} maxLength={500} placeholder="Tell others about your experience (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
      <button className="btn-primary">Submit review</button>
    </form>
  );
}

export default function BookingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { tick, showToast } = useLive();
  const [b, setB] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const payKey = useRef(crypto.randomUUID()); // reused if the same click is retried, renewed after a failure

  const load = useCallback(() => api.get(`/bookings/${id}`).then(({ data }) => setB(data.booking)).catch((e) => setError(errMsg(e))), [id]);
  useEffect(() => { load(); }, [load, tick]);

  const run = async (fn, okMsg) => {
    setError(''); setBusy(true);
    try { await fn(); if (okMsg) showToast(okMsg, 'success'); await load(); } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };
  const setStatus = (status, note) => run(() => api.patch(`/bookings/${id}/status`, { status, note }), `Booking ${label(status).toLowerCase()}`);
  const pay = () => run(async () => {
    try { await api.post(`/bookings/${id}/pay`, {}, { headers: { 'Idempotency-Key': payKey.current } }); payKey.current = crypto.randomUUID(); }
    catch (err) { if (err.response) payKey.current = crypto.randomUUID(); throw err; } // new key only when the server answered
  }, 'Payment successful');

  if (error && !b) return <Alert>{error}</Alert>;
  if (!b) return <Spinner />;

  const role = user.role;
  const paid = b.payment.status === 'paid';
  const trackUrl = `${window.location.origin}/track/${b.trackingId}`;
  const A = ({ onClick, children, danger }) => <button className={danger ? 'btn-danger' : 'btn-primary'} disabled={busy} onClick={onClick}>{children}</button>;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <div className="card">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div><h1 className="text-2xl font-bold">{b.serviceName}</h1><p className="text-sm text-ink/70">Tracking ID <span className="font-mono font-semibold">{b.trackingId}</span></p></div>
            <div className="flex gap-2"><StatusBadge status={b.status} /><StatusBadge status={b.payment.status} /></div>
          </div>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-ink/60">When</dt><dd className="font-medium">{fmtDate(b.scheduledStart)}</dd></div>
            <div><dt className="text-ink/60">Price</dt><dd className="font-medium">{pkr(b.price)}</dd></div>
            <div><dt className="text-ink/60">Customer</dt><dd className="font-medium">{b.customer.name}{role !== 'customer' && b.customer.phone ? ` · ${b.customer.phone}` : ''}</dd></div>
            <div><dt className="text-ink/60">Provider</dt><dd className="font-medium">{b.provider.name}{role === 'customer' && b.provider.phone && b.status !== 'pending' ? ` · ${b.provider.phone}` : ''}</dd></div>
            <div className="sm:col-span-2"><dt className="text-ink/60">Address ({b.area})</dt><dd className="font-medium">{b.address}</dd></div>
            {b.notes && <div className="sm:col-span-2"><dt className="text-ink/60">Notes</dt><dd>{b.notes}</dd></div>}
          </dl>
          <div className="mt-5 space-y-3">
            <Alert>{error}</Alert>
            <div className="flex flex-wrap gap-2">
              {role === 'customer' && b.status === 'accepted' && b.payment.status === 'unpaid' && <A onClick={pay}>Pay {pkr(b.price)} from wallet</A>}
              {role === 'customer' && ['pending', 'accepted'].includes(b.status) && <A danger onClick={() => window.confirm('Cancel this booking? Any payment will be refunded to your wallet.') && setStatus('cancelled', 'Cancelled by customer')}>Cancel booking</A>}
              {role === 'provider' && b.status === 'pending' && <><A onClick={() => setStatus('accepted')}>Accept job</A><A danger onClick={() => setStatus('rejected', 'Declined by provider')}>Decline</A></>}
              {role === 'provider' && b.status === 'accepted' && (paid ? <A onClick={() => setStatus('in_progress')}>Start job</A> : <span className="self-center text-sm text-ink/70">Waiting for the customer to pay before you can start.</span>)}
              {role === 'provider' && b.status === 'in_progress' && <A onClick={() => setStatus('completed')}>Mark completed</A>}
              {role === 'admin' && ['pending', 'accepted', 'in_progress'].includes(b.status) && <A danger onClick={() => window.confirm('Cancel this booking as admin?') && setStatus('cancelled', 'Cancelled by admin')}>Cancel (admin)</A>}
              {b.payment.receiptNumber && <button className="btn-outline" onClick={() => download(`/bookings/${b._id}/receipt.pdf`, {}, `${b.payment.receiptNumber}.pdf`).catch((e) => setError(errMsg(e)))}>Download receipt (PDF)</button>}
            </div>
            {role === 'customer' && b.status === 'accepted' && b.payment.status === 'unpaid' && <p className="text-sm text-ink/70">Provider accepted. Pay to confirm; the job starts only after payment. Need funds? <Link className="text-brand underline" to="/wallet">Add to wallet</Link>.</p>}
          </div>
        </div>
        {role === 'customer' && b.status === 'completed' && <ReviewBox booking={b} onDone={load} />}
      </div>

      <div className="space-y-6">
        <div className="card">
          <h2 className="mb-3 font-semibold">Status history</h2>
          <ol className="space-y-3 border-l-2 border-line pl-4">
            {b.statusHistory.map((h, i) => (
              <li key={i} className="relative"><span className="absolute -left-[22px] top-1 h-3 w-3 rounded-full bg-brand" />
                <div className="text-sm font-semibold">{label(h.status)}</div><div className="text-xs text-ink/60">{fmtDate(h.at)} · by {h.role}</div>{h.note && <div className="text-xs">{h.note}</div>}</li>
            ))}
          </ol>
        </div>
        <div className="card text-center">
          <QRCodeSVG value={trackUrl} size={140} className="mx-auto" />
          <p className="mt-2 text-xs text-ink/70">Scan to track this booking (no login needed)</p>
          <Link to={`/track/${b.trackingId}`} className="text-xs text-brand underline">Open public tracking page</Link>
        </div>
      </div>
    </div>
  );
}
