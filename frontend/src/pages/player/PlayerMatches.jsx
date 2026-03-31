import { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatDateTime, statusClass } from '../../utils/helpers';

export default function PlayerMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    api.get('/matches').then(res => { setMatches(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = filter ? matches.filter(m => m.status === filter) : matches;

  if (loading) return <div className="loading-center"><div className="spinner" /><span>Loading matches...</span></div>;

  return (
    <div>
      <div className="page-header"><div><h1>Matches</h1><p>View all match schedules</p></div></div>
      <div className="filter-bar">
        <select className="form-select" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All</option><option value="SCHEDULED">Scheduled</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option>
        </select>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filtered.map((m, i) => (
          <div key={m.id} className={`match-card animate-fade-in stagger-${(i % 8) + 1}`}>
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
