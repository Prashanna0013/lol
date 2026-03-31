import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';

export default function AdminTeams() {
  const { addToast } = useToast();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/teams').then(res => { setTeams(res.data); setLoading(false); });
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this team?')) return;
    try {
      await api.delete(`/teams/${id}`);
      addToast('Team deleted', 'success');
      setTeams(teams.filter(t => t.id !== id));
    } catch { addToast('Error', 'error'); }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header"><div><h1>Team Management</h1><p>View and manage all teams</p></div></div>
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>ID</th><th>Name</th><th>Owner</th><th>Sport</th><th>Players</th><th>Budget</th><th>Remaining</th><th>W/L/D</th><th>Points</th><th>Actions</th></tr></thead>
            <tbody>
              {teams.map((t, i) => (
                <tr key={t.id} className={`animate-fade-in stagger-${(i % 8) + 1}`}>
                  <td>#{t.id}</td>
                  <td style={{ fontWeight: 600 }}>{t.name}</td>
                  <td>{t.ownerName}</td>
                  <td><span className="badge badge-red">{t.sport}</span></td>
                  <td>{t.playerCount}</td>
                  <td>{formatCurrency(t.budget)}</td>
                  <td>{formatCurrency(t.remainingBudget)}</td>
                  <td>{t.wins}/{t.losses}/{t.draws}</td>
                  <td style={{ fontWeight: 700, color: '#E63946' }}>{t.points}</td>
                  <td><button className="btn btn-sm btn-ghost" onClick={() => handleDelete(t.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
