import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { formatDateTime, statusClass } from '../../utils/helpers';

export default function AdminMatches() {
  const { addToast } = useToast();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMatch, setEditMatch] = useState(null);
  const [scoreForm, setScoreForm] = useState({ team1Score: '', team2Score: '', status: '', winner: '' });

  useEffect(() => {
    api.get('/matches').then(res => { setMatches(res.data); setLoading(false); });
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/matches/${editMatch.id}`, scoreForm);
      addToast('Match updated!', 'success');
      setEditMatch(null);
      const res = await api.get('/matches');
      setMatches(res.data);
    } catch { addToast('Update failed', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this match?')) return;
    try {
      await api.delete(`/matches/${id}`);
      addToast('Match deleted', 'success');
      setMatches(matches.filter(m => m.id !== id));
    } catch { addToast('Error', 'error'); }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header"><div><h1>Match Management</h1><p>View, edit scores, and manage all matches</p></div></div>
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>ID</th><th>Teams</th><th>Sport</th><th>Format</th><th>Venue</th><th>Date</th><th>Score</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {matches.map((m, i) => (
                <tr key={m.id} className={`animate-fade-in stagger-${(i % 8) + 1}`}>
                  <td>#{m.id}</td>
                  <td style={{ fontWeight: 600 }}>{m.team1Name} <span style={{ color: '#E63946' }}>vs</span> {m.team2Name}</td>
                  <td><span className="badge badge-red">{m.sport}</span></td>
                  <td>{m.templateName}</td>
                  <td>{m.venue}</td>
                  <td style={{ fontSize: '0.82rem' }}>{formatDateTime(m.matchDate)}</td>
                  <td>{m.team1Score || '—'} / {m.team2Score || '—'}</td>
                  <td><span className={`badge ${m.status === 'COMPLETED' ? 'badge-success' : m.status === 'IN_PROGRESS' ? 'badge-warning' : 'badge-gray'}`}>{m.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button className="btn btn-sm btn-secondary" onClick={() => {
                        setEditMatch(m);
                        setScoreForm({ team1Score: m.team1Score || '', team2Score: m.team2Score || '', status: m.status, winner: m.winner || '' });
                      }}>Edit</button>
                      <button className="btn btn-sm btn-ghost" onClick={() => handleDelete(m.id)}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editMatch && (
        <div className="modal-overlay" onClick={() => setEditMatch(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Update Match — {editMatch.team1Name} vs {editMatch.team2Name}</h3><button className="modal-close" onClick={() => setEditMatch(null)}>×</button></div>
            <form onSubmit={handleUpdate}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group"><label className="form-label">{editMatch.team1Name} Score</label><input className="form-input" value={scoreForm.team1Score} onChange={e => setScoreForm({ ...scoreForm, team1Score: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">{editMatch.team2Name} Score</label><input className="form-input" value={scoreForm.team2Score} onChange={e => setScoreForm({ ...scoreForm, team2Score: e.target.value })} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Status</label>
                    <select className="form-select" value={scoreForm.status} onChange={e => setScoreForm({ ...scoreForm, status: e.target.value })}>
                      <option value="SCHEDULED">Scheduled</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                  <div className="form-group"><label className="form-label">Winner</label><input className="form-input" value={scoreForm.winner} onChange={e => setScoreForm({ ...scoreForm, winner: e.target.value })} placeholder="Team name" /></div>
                </div>
              </div>
              <div className="modal-footer"><button type="button" className="btn btn-ghost" onClick={() => setEditMatch(null)}>Cancel</button><button type="submit" className="btn btn-primary">Update</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
