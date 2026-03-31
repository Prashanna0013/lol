import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/system').then(res => { setStats(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header"><div><h1>Admin Dashboard</h1><p>System overview and management</p></div></div>

      <div className="grid-4" style={{ marginBottom: '28px' }}>
        {[
          { label: 'Total Users', value: stats?.totalUsers || 0, icon: '👥' },
          { label: 'Total Players', value: stats?.totalPlayers || 0, icon: '🏏' },
          { label: 'Total Teams', value: stats?.totalTeams || 0, icon: '🏟️' },
          { label: 'Total Matches', value: stats?.totalMatches || 0, icon: '📅' },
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
              { label: 'Manage Players', icon: '👥', to: '/admin/players' },
              { label: 'Manage Teams', icon: '🏟️', to: '/admin/teams' },
              { label: 'Manage Matches', icon: '📅', to: '/admin/matches' },
              { label: 'View Auctions', icon: '🔨', to: '/admin/auctions' },
              { label: 'Analytics', icon: '📊', to: '/admin/analytics' },
              { label: 'Settings', icon: '⚙️', to: '/admin/settings' },
            ].map((a, i) => (
              <button key={i} className="quick-action-btn" onClick={() => navigate(a.to)}>
                <span style={{ fontSize: '1.5rem' }}>{a.icon}</span>
                <span>{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="stat-card" style={{ borderLeftColor: '#22c55e' }}>
          <div className="stat-card-label">Auction Revenue</div>
          <div className="stat-card-value">{formatCurrency(stats?.totalAuctionRevenue || 0)}</div>
          <div className="stat-card-sub">Total from completed auctions</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">System Status</div>
          <div className="stat-card-value" style={{ color: '#22c55e', fontSize: '1.3rem' }}>● Online</div>
          <div className="stat-card-sub">All services operational</div>
        </div>
      </div>
    </div>
  );
}
