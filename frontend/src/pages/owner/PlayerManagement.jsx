import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';

export default function PlayerManagement() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [teamPlayers, setTeamPlayers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [bidAmount, setBidAmount] = useState(0);
  const [playerRole, setPlayerRole] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/teams/owner/${user.userId}`).then(res => {
      setTeams(res.data);
      if (res.data.length > 0) {
        setSelectedTeam(res.data[0]);
        loadTeamPlayers(res.data[0].id);
      }
      setLoading(false);
    });
  }, []);

  const loadTeamPlayers = (teamId) => {
    api.get(`/teams/${teamId}/players`).then(res => setTeamPlayers(res.data));
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      const res = await api.get(`/players/search?q=${searchQuery}`);
      setSearchResults(res.data);
    } catch { addToast('Search failed', 'error'); }
  };

  const addPlayer = async (player) => {
    if (!selectedTeam) return addToast('Select a team first', 'warning');
    try {
      await api.post(`/teams/${selectedTeam.id}/players`, { playerId: player.id, bidAmount: bidAmount || 0, role: playerRole });
      addToast(`${player.name} added to ${selectedTeam.name}!`, 'success');
      loadTeamPlayers(selectedTeam.id);
      setSearchResults([]);
      setSearchQuery('');
      setBidAmount(0);
      // Refresh team data
      const res = await api.get(`/teams/owner/${user.userId}`);
      setTeams(res.data);
      setSelectedTeam(res.data.find(t => t.id === selectedTeam.id));
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add player', 'error');
    }
  };

  const removePlayer = async (playerId) => {
    try {
      await api.delete(`/teams/${selectedTeam.id}/players/${playerId}`);
      addToast('Player removed', 'success');
      loadTeamPlayers(selectedTeam.id);
      const res = await api.get(`/teams/owner/${user.userId}`);
      setTeams(res.data);
      setSelectedTeam(res.data.find(t => t.id === selectedTeam.id));
    } catch { addToast('Error removing player', 'error'); }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header"><div><h1>Player Management</h1><p>Search, add, and manage players for your teams</p></div></div>

      <div className="grid-2" style={{ marginBottom: '24px' }}>
        <div className="card card-accent">
          <div className="card-header"><h3>Select Team</h3></div>
          <div className="card-body">
            <select className="form-select" value={selectedTeam?.id || ''} onChange={e => {
              const t = teams.find(t => t.id === Number(e.target.value));
              setSelectedTeam(t); if (t) loadTeamPlayers(t.id);
            }}>
              {teams.map(t => <option key={t.id} value={t.id}>{t.name} ({t.sport}) — Budget: {formatCurrency(t.remainingBudget)}</option>)}
            </select>
            {selectedTeam && (
              <div style={{ marginTop: '14px', display: 'flex', gap: '12px' }}>
                <div className="stat-card" style={{ flex: 1, padding: '14px' }}>
                  <div className="stat-card-label">Players</div>
                  <div className="stat-card-value" style={{ fontSize: '1.3rem' }}>{selectedTeam.playerCount || 0}</div>
                </div>
                <div className="stat-card" style={{ flex: 1, padding: '14px' }}>
                  <div className="stat-card-label">Remaining Budget</div>
                  <div className="stat-card-value" style={{ fontSize: '1.3rem' }}>{formatCurrency(selectedTeam.remainingBudget)}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card card-accent">
          <div className="card-header"><h3>Search Players</h3></div>
          <div className="card-body">
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <input className="form-input" placeholder="Search by name or email..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} />
              <button className="btn btn-primary" onClick={handleSearch}>Search</button>
            </div>
            <div className="form-row">
              <div className="form-group" style={{ marginBottom: '8px' }}>
                <input className="form-input" type="number" placeholder="Bid Amount (₹)" value={bidAmount} onChange={e => setBidAmount(Number(e.target.value))} />
              </div>
              <div className="form-group" style={{ marginBottom: '8px' }}>
                <input className="form-input" placeholder="Role (e.g. Batsman)" value={playerRole} onChange={e => setPlayerRole(e.target.value)} />
              </div>
            </div>
            {searchResults.length > 0 && (
              <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #E0E0E0', borderRadius: '8px' }}>
                {searchResults.map(p => (
                  <div key={p.id} className="auction-player-row">
                    <div>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#666' }}>{p.skillLevel} • {p.sport} • Base: {formatCurrency(p.basePrice)}</div>
                    </div>
                    <button className="btn btn-sm btn-primary" onClick={() => addPlayer(p)}>Add</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card card-accent">
        <div className="card-header"><h3>Team Roster — {selectedTeam?.name || 'Select a team'}</h3></div>
        <div className="card-body">
          {teamPlayers.length > 0 ? (
            <div className="table-container">
              <table className="data-table">
                <thead><tr><th>Player</th><th>Role</th><th>Bid Amount</th><th>Joined</th><th>Actions</th></tr></thead>
                <tbody>
                  {teamPlayers.map((tp, i) => (
                    <tr key={tp.id} className={`animate-fade-in stagger-${(i % 8) + 1}`}>
                      <td style={{ fontWeight: 600 }}>{tp.playerName}</td>
                      <td><span className="badge badge-red">{tp.role || '—'}</span></td>
                      <td className="bid-amount">{formatCurrency(tp.bidAmount)}</td>
                      <td style={{ fontSize: '0.82rem', color: '#666' }}>{new Date(tp.joinedAt).toLocaleDateString()}</td>
                      <td><button className="btn btn-sm btn-ghost" onClick={() => removePlayer(tp.playerId)}>Remove</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <div className="empty-state"><h3>No players in this team</h3><p>Search and add players above.</p></div>}
        </div>
      </div>
    </div>
  );
}
