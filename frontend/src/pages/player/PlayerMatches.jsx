import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatDateTime, statusClass } from '../../utils/helpers';

export default function PlayerMatches() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [myTeamIds, setMyTeamIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/matches'),
      api.get(`/analytics/player/${user.userId}`),
    ]).then(([matchesRes, analyticsRes]) => {
      setMatches(matchesRes.data);
      const teamIds = (analyticsRes.data?.playerTeamIds || analyticsRes.data?.teams?.map(t => t.teamId) || []).map(Number);
      setMyTeamIds(teamIds);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user.userId]);

  const filtered = filter ? matches.filter(m => m.status === filter) : matches;

  const isMyMatch = (m) => myTeamIds.some(id => id === Number(m.team1Id) || id === Number(m.team2Id));

  if (loading) return <div className="loading-center"><div className="spinner" /><span>Loading matches...</span></div>;

  return (
    <div>
      <div className="page-header"><div><h1>Matches</h1><p>View all match schedules</p></div></div>
      <div className="filter-bar">
        <select className="form-select" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All</option><option value="SCHEDULED">Scheduled</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option>
        </select>
        {myTeamIds.length > 0 && (
          <span style={{ fontSize: '0.8rem', color: '#666', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', background: 'var(--red-light)', border: '1px solid var(--red)', borderRadius: '2px', display: 'inline-block' }}></span>
            Your team's matches
          </span>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filtered.map((m, i) => (
          <div key={m.id} className={`match-card animate-fade-in stagger-${(i % 8) + 1}${isMyMatch(m) ? ' match-card-mine' : ''}`}>
            <div className="match-card-header">
              <div className="match-card-teams"><span>{m.team1Name}</span><span className="match-vs">VS</span><span>{m.team2Name}</span></div>
              <span className={`badge ${m.status === 'COMPLETED' ? 'badge-success' : m.status === 'IN_PROGRESS' ? 'badge-warning' : 'badge-gray'}`}>
                <span className={`status-dot ${statusClass(m.status)}`} />{m.status?.replace('_', ' ')}
              </span>
            </div>
            <div className="match-card-meta">
              <span>🏟️ {m.venue}</span><span>📅 {formatDateTime(m.matchDate)}</span><span>🎯 {m.templateName || m.sport}</span>
              {m.team1Score && <span>📊 {m.team1Score} - {m.team2Score || '—'}</span>}
              {m.winner && <span>🏆 {m.winner}</span>}
            </div>
          </div>
        ))}
      </div>
      {filtered.length === 0 && <div className="empty-state"><h3>No matches found</h3></div>}
    </div>
  );
}
