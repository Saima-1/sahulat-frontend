export const STATUS_STYLE = {
  pending: 'bg-saffron-soft text-amber-800', accepted: 'bg-sky-100 text-sky-800', in_progress: 'bg-indigo-100 text-indigo-800',
  completed: 'bg-brand-soft text-brand-dark', cancelled: 'bg-neutral-200 text-neutral-700', rejected: 'bg-red-100 text-red-800',
  approved: 'bg-brand-soft text-brand-dark', paid: 'bg-brand-soft text-brand-dark', unpaid: 'bg-neutral-200 text-neutral-700', refunded: 'bg-sky-100 text-sky-800',
};
export const label = (s) => String(s).replace('_', ' ').replace(/^./, (c) => c.toUpperCase());

export const StatusBadge = ({ status }) => (
  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status] || 'bg-neutral-200'}`}>{label(status)}</span>
);

export const VerifiedBadge = () => (
  <span title="Identity and documents verified by Sahulat" className="inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-white">
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>Verified
  </span>
);

export const Spinner = () => <div role="status" aria-label="Loading" className="mx-auto my-10 h-7 w-7 animate-spin rounded-full border-2 border-line border-t-brand" />;

export const Stars = ({ value = 0, count }) => (
  <span className="text-sm" aria-label={`${value} out of 5`}>
    <span className="text-saffron">{'★'.repeat(Math.round(value))}</span><span className="text-line">{'★'.repeat(5 - Math.round(value))}</span>
    {count !== undefined && <span className="ml-1 text-ink/60">{value ? value.toFixed(1) : 'New'} ({count})</span>}
  </span>
);

export const Alert = ({ children, type = 'error' }) => children ? (
  <div role="alert" className={`rounded-lg px-3 py-2 text-sm ${type === 'error' ? 'bg-red-50 text-red-800' : 'bg-brand-soft text-brand-dark'}`}>{children}</div>
) : null;

export const Empty = ({ children }) => <div className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-ink/60">{children}</div>;

export const fmtDate = (d) => new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
export const pkr = (n) => `PKR ${Number(n || 0).toLocaleString('en-PK')}`;

export const PageHead = ({ title, children }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">{title}</h1><div className="flex flex-wrap gap-2">{children}</div></div>
);
