import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/teams/owner/${user.userId}`),
      api.get(`/auctions/bidder/${user.userId}`),
    ]).then(([t, b]) => {
      setTeams(t.data);
      setBids(b.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user.userId]);

  if (loading) return <div className="loading-center"><div className="spinner" /><span>Loading dashboard...</span></div>;

  const totalPlayers = teams.reduce((sum, t) => sum + (t.playerCount || 0), 0);
  const totalBudget = teams.reduce((sum, t) => sum + (t.budget || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div><h1>Owner Dashboard</h1><p>Welcome back, {user.name}</p></div>
      </div>

      <div className="grid-4" style={{ marginBottom: '28px' }}>
        {[
          { label: 'Total Teams', value: teams.length, icon: '🏟️' },
          { label: 'Total Players', value: totalPlayers, icon: '👥' },
          { label: 'Total Budget', value: formatCurrency(totalBudget), icon: '💰' },
          { label: 'Active Bids', value: bids.filter(b => b.status === 'ACTIVE').length, icon: '🔨' },
        ].map((s, i) => (
          <div key={i} className={`stat-card animate-fade-in stagger-${i + 1}`}>
            <div className="stat-card-icon" style={{ fontSize: '1.4rem' }}>{s.icon}</div>
            <div className="stat-card-label">{s.label}</div>
            <div className="stat-card-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card card-accent" style={{ marginBottom: '24px' }}>
        <div className="card-header"><h3>Quick Actions</h3></div>
        <div className="card-body">
          <div className="quick-actions">
            {[
              { label: 'Create Team', icon: '➕', to: '/owner/teams' },
              { label: 'Manage Players', icon: '👥', to: '/owner/players' },
              { label: 'Schedule Match', icon: '📅', to: '/owner/matches' },
              { label: 'Start Auction', icon: '🔨', to: '/owner/auctions' },
            ].map((a, i) => (
              <button key={i} className="quick-action-btn" onClick={() => navigate(a.to)}>
                <span style={{ fontSize: '1.5rem' }}>{a.icon}</span>
                <span>{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {teams.length > 0 && (
        <div className="card card-accent">
          <div className="card-header"><h3>My Teams</h3></div>
          <div className="card-body">
            <div className="team-grid">
              {teams.map((t, i) => (
                <div key={t.id} className={`team-card animate-fade-in stagger-${(i % 8) + 1}`} onClick={() => navigate('/owner/teams')}>
                  <div className="team-card-body">
                    <div className="team-card-name">{t.name}</div>
                    <div className="team-card-stats">
                      <div className="team-card-stat"><div className="team-card-stat-value">{t.playerCount || 0}</div><div className="team-card-stat-label">Players</div></div>
                      <div className="team-card-stat"><div className="team-card-stat-value">{formatCurrency(t.remainingBudget)}</div><div className="team-card-stat-label">Budget Left</div></div>
                    </div>
                  </div>
                  <div className="team-card-footer">
                    <span className="team-card-sport">{t.sport}</span>
                    <span style={{ fontSize: '0.75rem', color: '#666' }}>{t.wins}W / {t.losses}L</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
