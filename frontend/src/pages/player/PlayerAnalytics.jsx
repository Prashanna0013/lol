import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

export default function PlayerAnalytics() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/analytics/player/${user.userId}`).then(res => { setData(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, [user.userId]);

  if (loading) return <div className="loading-center"><div className="spinner" /><span>Loading analytics...</span></div>;

  const matchesByStatus = {};
  (data?.matches || []).forEach(m => { matchesByStatus[m.status] = (matchesByStatus[m.status] || 0) + 1; });

  return (
    <div>
      <div className="page-header"><div><h1>My Analytics</h1><p>Personal performance statistics</p></div></div>

      <div className="grid-4" style={{ marginBottom: '28px' }}>
        {[
          { label: 'Teams Joined', value: data?.teamsJoined || 0 },
          { label: 'Matches Played', value: data?.matchesPlayed || 0 },
          { label: 'Sport', value: data?.player?.sport || '—' },
          { label: 'Base Price', value: formatCurrency(data?.player?.basePrice) },
        ].map((s, i) => (
          <div key={i} className={`stat-card animate-fade-in stagger-${i + 1}`}>
            <div className="stat-card-label">{s.label}</div>
            <div className="stat-card-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card card-accent">
          <div className="card-header"><h3>Match Status Breakdown</h3></div>
          <div className="card-body">
            <div className="bar-chart" style={{ height: '180px', alignItems: 'flex-end' }}>
              {Object.entries(matchesByStatus).map(([status, count], i) => (
                <div key={status} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>{count}</div>
                  <div className="bar-chart-bar" style={{ height: `${Math.max(count * 40, 20)}px`, animationDelay: `${i * 0.15}s` }} />
                  <div className="bar-chart-label" style={{ marginTop: '6px' }}>{status.replace('_', ' ')}</div>
                </div>
              ))}
              {Object.keys(matchesByStatus).length === 0 && <div className="empty-state" style={{ padding: '20px' }}><p>No match data</p></div>}
            </div>
          </div>
        </div>

        <div className="card card-accent">
          <div className="card-header"><h3>Team Affiliations</h3></div>
          <div className="card-body">
            {(data?.teams || []).length > 0 ? (
              <div className="table-container">
                <table className="data-table">
                  <thead><tr><th>Team</th><th>Role</th><th>Bid</th></tr></thead>
                  <tbody>
                    {data.teams.map((t, i) => (
                      <tr key={i}><td style={{ fontWeight: 600 }}>{t.teamName || `Team #${t.teamId}`}</td><td>{t.role || '—'}</td><td>{formatCurrency(t.bidAmount)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <div className="empty-state"><p>Not part of any team yet</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
