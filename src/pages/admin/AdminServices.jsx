import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api/client';
import { useLive } from '../../context/LiveContext';
import { Alert, PageHead, Spinner, pkr } from '../../components/ui';

const empty = { name: '', category: 'home', description: '', price: '', durationMinutes: 60 };

export default function AdminServices() {
  const { showToast } = useLive();
  const [list, setList] = useState(null);
  const [f, setF] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const load = () => api.get('/admin/services').then(({ data }) => setList(data.services)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault(); setError('');
    const body = { ...f, price: Number(f.price), durationMinutes: Number(f.durationMinutes) };
    try {
      if (editing) await api.patch(`/admin/services/${editing}`, body); else await api.post('/admin/services', body);
      showToast(editing ? 'Service updated' : 'Service added', 'success'); setF(empty); setEditing(null); load();
    } catch (err) { setError(errMsg(err)); }
  };
  const toggle = async (s) => { try { await api.patch(`/admin/services/${s._id}`, { isActive: !s.isActive }); load(); } catch (err) { setError(errMsg(err)); } };

  return (
    <>
      <PageHead title="Services" />
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={save} className="card space-y-3 lg:col-span-1">
          <h2 className="font-semibold">{editing ? 'Edit service' : 'Add a service'}</h2><Alert>{error}</Alert>
          <div><label className="label" htmlFor="sn">Name</label><input id="sn" required className="input" value={f.name} onChange={set('name')} /></div>
          <div><label className="label" htmlFor="sc">Category</label><select id="sc" className="input" value={f.category} onChange={set('category')}><option value="home">Home</option><option value="healthcare">Healthcare</option></select></div>
          <div><label className="label" htmlFor="sd">Description</label><textarea id="sd" rows={2} maxLength={500} className="input" value={f.description} onChange={set('description')} /></div>
          <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="sp">Price (PKR)</label><input id="sp" type="number" min="1" required className="input" value={f.price} onChange={set('price')} /></div><div><label className="label" htmlFor="st">Minutes</label><input id="st" type="number" min="15" max="720" step="15" required className="input" value={f.durationMinutes} onChange={set('durationMinutes')} /></div></div>
          <div className="flex gap-2"><button className="btn-primary flex-1">{editing ? 'Save changes' : 'Add service'}</button>{editing && <button type="button" className="btn-outline" onClick={() => { setEditing(null); setF(empty); }}>Cancel</button>}</div>
        </form>
        <div className="lg:col-span-2">
          {!list ? <Spinner /> : <ul className="space-y-2">{list.map((s) => (
            <li key={s._id} className={`card flex flex-wrap items-center justify-between gap-3 ${s.isActive ? '' : 'opacity-60'}`}>
              <div><div className="font-semibold">{s.name} <span className="text-xs font-normal text-ink/60 capitalize">· {s.category}</span></div><div className="text-sm text-ink/70">{pkr(s.price)} · {s.durationMinutes} min</div></div>
              <div className="flex gap-2"><button className="btn-outline btn-sm" onClick={() => { setEditing(s._id); setF({ name: s.name, category: s.category, description: s.description, price: s.price, durationMinutes: s.durationMinutes }); }}>Edit</button><button className="btn-outline btn-sm" onClick={() => toggle(s)}>{s.isActive ? 'Hide' : 'Show'}</button></div>
            </li>))}</ul>}
        </div>
      </div>
    </>
  );
}
