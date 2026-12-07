import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HOME = { customer: '/services', provider: '/provider/jobs', admin: '/admin' };

export default function Home() {
  const { user } = useAuth();
  if (user) return <Navigate to={HOME[user.role]} replace />;
  return (
    <section className="grid items-center gap-10 py-8 md:grid-cols-2">
      <div>
        <h1 className="text-4xl font-bold leading-tight md:text-5xl">A verified professional at your door, when you need one.</h1>
        <p className="mt-4 max-w-md text-lg text-ink/75">Book AC repair, cleaning, electricians, doctors and nurses. Every provider is document-checked by our team before taking a single job.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/register" className="btn-primary px-5 py-2.5">Create an account</Link>
          <Link to="/track" className="btn-outline px-5 py-2.5">Track a booking</Link>
        </div>
        <p className="mt-4 text-sm text-ink/60">Providers: <Link to="/register?role=provider" className="font-medium text-brand underline">apply to join</Link></p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[['Home services', 'AC, plumbing, electrical, deep cleaning'], ['Healthcare at home', 'Doctor visits, nurses, physiotherapy, lab samples'], ['Pay from your wallet', 'Funds are held until your job starts and refunded on cancellation'], ['Live status', 'Know the moment your provider accepts or starts']].map(([t, d]) => (
          <div key={t} className="card"><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-ink/70">{d}</p></div>
        ))}
      </div>
    </section>
  );
}
