import { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/system'),
      api.get('/leaderboard'),
    ]).then(([s, t]) => {
      setStats(s.data); setTeams(t.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const maxPoints = Math.max(...teams.map(t => t.points || 0), 1);

  return (
    <div>
      <div className="page-header"><div><h1>System Analytics</h1><p>Comprehensive platform insights</p></div></div>

      <div className="grid-4" style={{ marginBottom: '28px' }}>
        {[
          { label: 'Total Users', value: stats?.totalUsers || 0 },
          { label: 'Total Players', value: stats?.totalPlayers || 0 },
          { label: 'Total Teams', value: stats?.totalTeams || 0 },
          { label: 'Auction Revenue', value: formatCurrency(stats?.totalAuctionRevenue || 0) },
        ].map((s, i) => (
          <div key={i} className={`stat-card animate-fade-in stagger-${i + 1}`}>
            <div className="stat-card-label">{s.label}</div>
            <div className="stat-card-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card card-accent">
          <div className="card-header"><h3>Team Performance Chart</h3></div>
          <div className="card-body">
            <div className="bar-chart" style={{ height: '220px', alignItems: 'flex-end' }}>
              {teams.map((t, i) => (
                <div key={t.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>{t.points}</div>
                  <div className="bar-chart-bar" style={{ height: `${(t.points / maxPoints) * 160}px`, animationDelay: `${i * 0.12}s` }} />
                  <div className="bar-chart-label">{t.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card card-accent">
          <div className="card-header"><h3>Top Teams</h3></div>
          <div className="card-body">
            {teams.slice(0, 5).map((t, i) => (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #E0E0E0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span className={`rank-number rank-${i + 1}`} style={{ fontSize: '1.2rem' }}>#{i + 1}</span>
                  <div>
                    <div style={{ fontWeight: 600 }}>{t.name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#666' }}>{t.sport} • {t.wins}W {t.losses}L</div>
                  </div>
                </div>
                <span style={{ fontWeight: 800, color: '#E63946', fontSize: '1.1rem' }}>{t.points} pts</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
