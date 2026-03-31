import { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';

export default function TeamsPublic() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/teams').then(res => { setTeams(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /><span>Loading teams...</span></div>;

  return (
    <div>
      <div className="page-header">
        <div><h1>All Teams</h1><p>Browse all registered teams</p></div>
      </div>
      <div className="team-grid">
        {teams.map((t, i) => (
          <div key={t.id} className={`team-card animate-fade-in stagger-${(i % 8) + 1}`}>
            <div className="team-card-body">
              <div className="team-card-name">{t.name}</div>
              <div className="team-card-owner">Owner: {t.ownerName || '—'}</div>
              <div className="team-card-stats">
                <div className="team-card-stat">
                  <div className="team-card-stat-value">{t.playerCount || 0}</div>
                  <div className="team-card-stat-label">Players</div>
                </div>
                <div className="team-card-stat">
                  <div className="team-card-stat-value">{formatCurrency(t.budget)}</div>
                  <div className="team-card-stat-label">Budget</div>
                </div>
                <div className="team-card-stat">
                  <div className="team-card-stat-value">{t.wins || 0}</div>
                  <div className="team-card-stat-label">Wins</div>
                </div>
                <div className="team-card-stat">
                  <div className="team-card-stat-value">{t.points || 0}</div>
                  <div className="team-card-stat-label">Points</div>
                </div>
              </div>
            </div>
            <div className="team-card-footer">
              <span className="team-card-sport">{t.sport}</span>
              <span className="team-card-date">{formatDate(t.createdAt)}</span>
            </div>
          </div>
        ))}
      </div>
      {teams.length === 0 && <div className="empty-state"><h3>No teams yet</h3><p>Teams will appear here once created.</p></div>}
    </div>
  );
}
