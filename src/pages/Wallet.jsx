import { useEffect, useRef, useState } from 'react';
import api, { errMsg } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLive } from '../context/LiveContext';
import { Alert, Empty, PageHead, Spinner, fmtDate, pkr } from '../components/ui';

export default function Wallet() {
  const { user } = useAuth();
  const { showToast, tick } = useLive();
  const [data, setData] = useState(null);
  const [amount, setAmount] = useState('1000');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const keyRef = useRef(crypto.randomUUID()); // one key per attempt: safe to retry, never double-credits

  const load = () => api.get('/wallet').then(({ data: d }) => setData(d)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, [tick]);

  const topUp = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      await api.post('/wallet/topup', { amount: Number(amount) }, { headers: { 'Idempotency-Key': keyRef.current } });
      keyRef.current = crypto.randomUUID();
      showToast('Wallet topped up (simulated)', 'success'); load();
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHead title={user.role === 'provider' ? 'Earnings' : 'Wallet'} />
      {!data ? <Spinner /> : (
        <div className="grid gap-6 md:grid-cols-3">
          <div className="card md:col-span-1">
            <p className="text-sm text-ink/70">Balance</p><p className="font-display text-3xl font-bold">{pkr(data.balance)}</p>
            {user.role === 'customer' && (
              <form onSubmit={topUp} className="mt-4 space-y-3">
                <Alert>{error}</Alert>
                <label className="label" htmlFor="amt">Add funds (simulated, no real money)</label>
                <input id="amt" type="number" min="100" max="100000" step="50" required className="input" value={amount} onChange={(e) => setAmount(e.target.value)} />
                <button className="btn-primary w-full" disabled={busy}>{busy ? 'Adding…' : 'Add funds'}</button>
              </form>
            )}
            {user.role === 'provider' && <p className="mt-3 text-sm text-ink/70">Earnings arrive when a job is marked completed, minus the platform fee.</p>}
          </div>
          <div className="md:col-span-2">
            <h2 className="mb-3 text-lg font-semibold">Transactions</h2>
            {data.transactions.length === 0 ? <Empty>No transactions yet.</Empty> : (
              <ul className="divide-y divide-line rounded-xl border border-line bg-white">
                {data.transactions.map((t) => {
                  const plus = ['topup', 'earning', 'refund'].includes(t.type);
                  return <li key={t._id} className="flex items-center justify-between p-3 text-sm"><div><span className="font-medium capitalize">{t.type}</span><div className="text-xs text-ink/60">{fmtDate(t.createdAt)} {t.receiptNumber && `· ${t.receiptNumber}`}</div></div><span className={plus ? 'font-semibold text-brand' : 'font-semibold'}>{plus ? '+' : '−'}{pkr(t.amount)}</span></li>;
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}
