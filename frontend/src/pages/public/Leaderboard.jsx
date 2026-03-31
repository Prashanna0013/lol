import { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

export default function Leaderboard() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/leaderboard').then(res => { setTeams(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /><span>Loading leaderboard...</span></div>;

  return (
    <div>
      <div className="page-header">
        <div><h1>🏆 Leaderboard</h1><p>Team rankings by performance</p></div>
      </div>
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Rank</th><th>Team</th><th>Sport</th><th>Wins</th><th>Losses</th><th>Draws</th><th>Points</th><th>Players</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((t, i) => {
                const rank = i + 1;
                const rankStyle = rank === 1
                  ? { fontWeight: 900, fontSize: '1.15rem', color: '#000000', letterSpacing: '-0.5px' }
                  : rank === 2
                    ? { fontWeight: 800, fontSize: '1.05rem', color: '#1A1A1A' }
                    : rank === 3
                      ? { fontWeight: 700, fontSize: '1rem', color: '#333333' }
                      : {};
                return (
                <tr key={t.id} className={`animate-fade-in stagger-${(i % 8) + 1}`}>
                  <td>
                    <span className="rank-number" style={rankStyle}>
                      {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{t.name}</td>
                  <td><span className="badge badge-red">{t.sport}</span></td>
                  <td style={{ fontWeight: 600 }}>{t.wins || 0}</td>
                  <td>{t.losses || 0}</td>
                  <td>{t.draws || 0}</td>
                  <td><span style={{ fontWeight: 700, color: '#E63946', fontSize: '1.05rem' }}>{t.points || 0}</span></td>
                  <td>{t.playerCount || 0}</td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {teams.length === 0 && <div className="empty-state"><h3>No teams yet</h3></div>}
    </div>
  );
}
