import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Alert, PageHead, Spinner, fmtDate } from '../../components/ui';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const load = () => api.get('/admin/users', { params: { ...(role && { role }), ...(q && { q }) } }).then(({ data }) => setList(data.users)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); }, [role]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = async (u) => { try { await api.patch(`/admin/users/${u._id}/active`, { isActive: !u.isActive }); load(); } catch (err) { setError(errMsg(err)); } };

  return (
    <>
      <PageHead title="Users" />
      <form onSubmit={(e) => { e.preventDefault(); load(); }} className="mb-4 flex flex-wrap gap-2">
        <input aria-label="Search users" className="input max-w-xs" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Role" className="input w-40" value={role} onChange={(e) => setRole(e.target.value)}><option value="">All roles</option><option value="customer">Customers</option><option value="provider">Providers</option><option value="admin">Admins</option></select>
        <button className="btn-outline">Search</button>
      </form>
      <Alert>{error}</Alert>
      {!list ? <Spinner /> : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white"><table className="w-full text-left text-sm">
          <thead className="bg-paper text-xs text-ink/70"><tr>{['Name', 'Email', 'Role', 'Joined', 'Status', ''].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
          <tbody>{list.map((u) => <tr key={u._id} className="border-t border-line"><td className="px-3 py-2">{u.name}</td><td className="px-3 py-2">{u.email}</td><td className="px-3 py-2 capitalize">{u.role}</td><td className="px-3 py-2">{fmtDate(u.createdAt)}</td><td className="px-3 py-2">{u.isActive ? 'Active' : 'Disabled'}</td>
            <td className="px-3 py-2 text-right">{u._id !== me._id && <button className="btn-outline btn-sm" onClick={() => toggle(u)}>{u.isActive ? 'Disable' : 'Enable'}</button>}</td></tr>)}</tbody>
        </table></div>
      )}
    </>
  );
}
