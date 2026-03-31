import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { formatDate, formatCurrency, SKILL_LEVELS } from '../../utils/helpers';

export default function AdminPlayers() {
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    api.get('/players/all-with-teams').then(res => { setUsers(res.data); setLoading(false); });
  }, []);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/players/${editUser.id}`, editForm);
      addToast('User updated!', 'success');
      setEditUser(null);
      const res = await api.get('/players/all-with-teams');
      setUsers(res.data);
    } catch { addToast('Update failed', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/players/${id}`);
      addToast('User deleted', 'success');
      setUsers(users.filter(u => u.id !== id));
    } catch { addToast('Delete failed', 'error'); }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header"><div><h1>Player Management</h1><p>Manage all registered users</p></div></div>

      <div className="filter-bar">
        <input className="form-input" placeholder="Search by name, email, or role..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: '350px' }} />
        <span style={{ color: '#666', fontSize: '0.85rem' }}>{filtered.length} users found</span>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Team</th><th>Sport</th><th>Skill</th><th>Base Price</th><th>Verified</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map((u, i) => (
                <tr key={u.id} className={`animate-fade-in stagger-${(i % 8) + 1}`}>
                  <td>#{u.id}</td>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td style={{ fontSize: '0.82rem' }}>{u.email}</td>
                  <td><span className={`badge ${u.role === 'ADMIN' ? 'badge-dark' : u.role === 'TEAM_OWNER' ? 'badge-warning' : 'badge-red'}`}>{u.role}</span></td>
                  <td>{u.teamName || '—'}</td>
                  <td>{u.sport || '—'}</td>
                  <td>{u.skillLevel || '—'}</td>
                  <td>{formatCurrency(u.basePrice)}</td>
                  <td>{u.verified ? <span className="badge badge-success">✓</span> : <span className="badge badge-gray">✗</span>}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button className="btn btn-sm btn-secondary" onClick={() => { setEditUser(u); setEditForm({ name: u.name, skillLevel: u.skillLevel, basePrice: u.basePrice, verified: u.verified }); }}>Edit</button>
                      <button className="btn btn-sm btn-ghost" onClick={() => handleDelete(u.id)}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editUser && (
        <div className="modal-overlay" onClick={() => setEditUser(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Edit User — {editUser.name}</h3><button className="modal-close" onClick={() => setEditUser(null)}>×</button></div>
            <form onSubmit={handleUpdate}>
              <div className="modal-body">
                <div className="form-group"><label className="form-label">Name</label><input className="form-input" value={editForm.name || ''} onChange={e => setEditForm({ ...editForm, name: e.target.value })} /></div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Skill Level</label>
                    <select className="form-select" value={editForm.skillLevel || ''} onChange={e => setEditForm({ ...editForm, skillLevel: e.target.value })}>
                      <option value="">—</option>{SKILL_LEVELS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><label className="form-label">Base Price</label>
                    <input className="form-input" type="number" value={editForm.basePrice || ''} onChange={e => setEditForm({ ...editForm, basePrice: Number(e.target.value) })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input type="checkbox" checked={editForm.verified || false} onChange={e => setEditForm({ ...editForm, verified: e.target.checked })} />
                    Verified
                  </label>
                </div>
              </div>
              <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={() => setEditUser(null)}>Cancel</button><button type="submit" className="btn btn-primary">Save</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
