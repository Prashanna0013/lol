import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

export default function OwnerAnalytics() {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/teams/owner/${user.userId}`).then(res => { setTeams(res.data); setLoading(false); });
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const totalWins = teams.reduce((s, t) => s + (t.wins || 0), 0);
  const totalLosses = teams.reduce((s, t) => s + (t.losses || 0), 0);
  const totalPoints = teams.reduce((s, t) => s + (t.points || 0), 0);
  const maxBarVal = Math.max(...teams.map(t => t.points || 0), 1);

  return (
    <div>
      <div className="page-header"><div><h1>Team Analytics</h1><p>Performance insights across your teams</p></div></div>

      <div className="grid-4" style={{ marginBottom: '28px' }}>
        {[
          { label: 'Total Teams', value: teams.length },
          { label: 'Total Wins', value: totalWins },
          { label: 'Total Losses', value: totalLosses },
          { label: 'Total Points', value: totalPoints },
        ].map((s, i) => (
          <div key={i} className={`stat-card animate-fade-in stagger-${i + 1}`}>
            <div className="stat-card-label">{s.label}</div>
            <div className="stat-card-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card card-accent">
          <div className="card-header"><h3>Points Comparison</h3></div>
          <div className="card-body">
            <div className="bar-chart" style={{ height: '200px', alignItems: 'flex-end' }}>
              {teams.map((t, i) => (
                <div key={t.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>{t.points}</div>
                  <div className="bar-chart-bar" style={{ height: `${Math.max((t.points / maxBarVal) * 150, 10)}px`, animationDelay: `${i * 0.15}s` }} />
                  <div className="bar-chart-label">{t.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card card-accent">
          <div className="card-header"><h3>Win/Loss Ratio</h3></div>
          <div className="card-body">
            <div className="table-container">
              <table className="data-table">
                <thead><tr><th>Team</th><th>W</th><th>L</th><th>D</th><th>Pts</th></tr></thead>
                <tbody>
                  {teams.map(t => (
                    <tr key={t.id}>
                      <td style={{ fontWeight: 600 }}>{t.name}</td>
                      <td style={{ fontWeight: 700, color: '#22c55e' }}>{t.wins}</td>
                      <td style={{ color: '#E63946' }}>{t.losses}</td>
                      <td>{t.draws}</td>
                      <td style={{ fontWeight: 800, color: '#E63946' }}>{t.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
