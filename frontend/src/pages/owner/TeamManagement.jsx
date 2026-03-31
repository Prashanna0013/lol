import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { formatCurrency, SPORTS } from '../../utils/helpers';

export default function TeamManagement() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTeam, setEditTeam] = useState(null);
  const [form, setForm] = useState({ name: '', sport: 'CRICKET', budget: 1000000, description: '' });

  const fetchTeams = () => {
    api.get(`/teams/owner/${user.userId}`).then(res => { setTeams(res.data); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchTeams(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editTeam) {
        await api.put(`/teams/${editTeam.id}`, form);
        addToast('Team updated!', 'success');
      } else {
        await api.post('/teams', form);
        addToast('Team created!', 'success');
      }
      setShowModal(false);
      setEditTeam(null);
      setForm({ name: '', sport: 'CRICKET', budget: 1000000, description: '' });
      fetchTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error saving team', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this team?')) return;
    try {
      await api.delete(`/teams/${id}`);
      addToast('Team deleted', 'success');
      fetchTeams();
    } catch (err) {
      addToast('Error deleting team', 'error');
    }
  };

  const openEdit = (team) => {
    setEditTeam(team);
    setForm({ name: team.name, sport: team.sport, budget: team.budget, description: team.description || '' });
    setShowModal(true);
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div><h1>Team Management</h1><p>Create and manage your teams</p></div>
        <button className="btn btn-primary" onClick={() => { setEditTeam(null); setForm({ name: '', sport: 'CRICKET', budget: 1000000, description: '' }); setShowModal(true); }}>+ Create Team</button>
      </div>

      <div className="team-grid">
        {teams.map((t, i) => (
          <div key={t.id} className={`team-card animate-fade-in stagger-${(i % 8) + 1}`}>
            <div className="team-card-body">
              <div className="team-card-name">{t.name}</div>
              <div className="team-card-owner">{t.description || 'No description'}</div>
              <div className="team-card-stats">
                <div className="team-card-stat"><div className="team-card-stat-value">{t.playerCount || 0}</div><div className="team-card-stat-label">Players</div></div>
                <div className="team-card-stat"><div className="team-card-stat-value">{formatCurrency(t.remainingBudget)}</div><div className="team-card-stat-label">Remaining</div></div>
                <div className="team-card-stat"><div className="team-card-stat-value">{t.wins || 0}</div><div className="team-card-stat-label">Wins</div></div>
                <div className="team-card-stat"><div className="team-card-stat-value">{t.points || 0}</div><div className="team-card-stat-label">Points</div></div>
              </div>
            </div>
            <div className="team-card-footer">
              <span className="team-card-sport">{t.sport}</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button className="btn btn-sm btn-secondary" onClick={() => openEdit(t)}>Edit</button>
                <button className="btn btn-sm btn-ghost" onClick={() => handleDelete(t.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {teams.length === 0 && <div className="empty-state"><h3>No teams yet</h3><p>Create your first team to get started.</p></div>}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editTeam ? 'Edit Team' : 'Create Team'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Team Name</label>
                  <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Sport</label>
                    <select className="form-select" value={form.sport} onChange={e => setForm({ ...form, sport: e.target.value })}>
                      {SPORTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Budget (₹)</label>
                    <input className="form-input" type="number" value={form.budget} onChange={e => setForm({ ...form, budget: Number(e.target.value) })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <input className="form-input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editTeam ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
