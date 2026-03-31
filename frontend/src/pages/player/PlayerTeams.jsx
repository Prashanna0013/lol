import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';

export default function PlayerTeams() {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [myTeamIds, setMyTeamIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/teams'),
      api.get(`/analytics/player/${user.userId}`),
    ]).then(([teamsRes, analyticsRes]) => {
      setTeams(teamsRes.data);
      const teamIds = (analyticsRes.data?.playerTeamIds || analyticsRes.data?.teams?.map(t => t.teamId) || []).map(Number);
      setMyTeamIds(teamIds);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user.userId]);

  if (loading) return <div className="loading-center"><div className="spinner" /><span>Loading teams...</span></div>;

  const isMyTeam = (teamId) => myTeamIds.includes(Number(teamId));

  return (
    <div>
      <div className="page-header"><div><h1>Teams</h1><p>Browse all teams</p></div></div>
      <div className="team-grid">
        {teams.map((t, i) => (
          <div key={t.id} className={`team-card animate-fade-in stagger-${(i % 8) + 1}${isMyTeam(t.id) ? ' team-card-mine' : ''}`}>
            <div className="team-card-body">
              <div className="team-card-name">
                {t.name}
                {isMyTeam(t.id) && <span className="badge badge-red" style={{ marginLeft: '8px', fontSize: '0.65rem', verticalAlign: 'middle' }}>Your Team</span>}
              </div>
              <div className="team-card-owner">Owner: {t.ownerName}</div>
              <div className="team-card-stats">
                <div className="team-card-stat"><div className="team-card-stat-value">{t.playerCount || 0}</div><div className="team-card-stat-label">Players</div></div>
                <div className="team-card-stat"><div className="team-card-stat-value">{t.wins || 0}</div><div className="team-card-stat-label">Wins</div></div>
                <div className="team-card-stat"><div className="team-card-stat-value">{t.losses || 0}</div><div className="team-card-stat-label">Losses</div></div>
                <div className="team-card-stat"><div className="team-card-stat-value">{t.points || 0}</div><div className="team-card-stat-label">Points</div></div>
              </div>
            </div>
            <div className="team-card-footer">
              <span className="team-card-sport">{t.sport}</span>
              <span className="team-card-date">{formatDate(t.createdAt)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
