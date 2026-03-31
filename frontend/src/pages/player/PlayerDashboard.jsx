import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

export default function PlayerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/analytics/player/${user.userId}`).then(res => { setStats(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, [user.userId]);

  if (loading) return <div className="loading-center"><div className="spinner" /><span>Loading dashboard...</span></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome, {user.name}! 👋</h1>
          <p>Player ID: #{user.userId} • Your personal dashboard</p>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: '28px' }}>
        {[
          { label: 'Teams Joined', value: stats?.teamsJoined || 0, icon: '🏏' },
          { label: 'Matches Played', value: stats?.matchesPlayed || 0, icon: '🎯' },
          { label: 'Skill Level', value: stats?.player?.skillLevel || '—', icon: '⭐' },
          { label: 'Base Price', value: formatCurrency(stats?.player?.basePrice), icon: '💰' },
        ].map((s, i) => (
          <div key={i} className={`stat-card animate-fade-in stagger-${i + 1}`}>
            <div className="stat-card-icon" style={{ fontSize: '1.4rem' }}>{s.icon}</div>
            <div className="stat-card-label">{s.label}</div>
            <div className="stat-card-value">{s.value}</div>
          </div>
        ))}
      </div>

      {stats?.teams?.length > 0 && (
        <div className="card card-accent" style={{ marginBottom: '24px' }}>
          <div className="card-header"><h3>My Teams</h3></div>
          <div className="card-body">
            <div className="table-container">
              <table className="data-table">
                <thead><tr><th>Team</th><th>Role</th><th>Bid Amount</th></tr></thead>
                <tbody>
                  {stats.teams.map((t, i) => (
                    <tr key={i}><td style={{ fontWeight: 600 }}>{t.teamName || `Team #${t.teamId}`}</td><td>{t.role || '—'}</td><td>{formatCurrency(t.bidAmount)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {stats?.matches?.length > 0 && (
        <div className="card card-accent">
          <div className="card-header"><h3>Recent Matches</h3></div>
          <div className="card-body">
            {stats.matches.slice(0, 5).map((m, i) => (
              <div key={m.id} className="match-card" style={{ marginBottom: '10px' }}>
                <div className="match-card-teams">
                  <span>{m.team1Name}</span><span className="match-vs">VS</span><span>{m.team2Name}</span>
                </div>
                <div className="match-card-meta">
                  <span>🏟️ {m.venue}</span>
                  <span className={`badge ${m.status === 'COMPLETED' ? 'badge-success' : 'badge-gray'}`}>{m.status}</span>
                  {m.winner && <span>🏆 {m.winner}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
