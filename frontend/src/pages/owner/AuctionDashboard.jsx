import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/helpers';

export default function AuctionDashboard() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [bids, setBids] = useState([]);
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBidModal, setShowBidModal] = useState(false);
  const [bidForm, setBidForm] = useState({ playerId: '', teamId: '', amount: 0 });
  const [selectedPlayerBasePrice, setSelectedPlayerBasePrice] = useState(0);

  const loadData = () => {
    Promise.all([
      api.get(`/auctions/bidder/${user.userId}`),
      api.get(`/teams/owner/${user.userId}`),
      api.get('/players'),
    ]).then(([b, t, p]) => {
      setBids(b.data);
      setTeams(t.data);
      setPlayers(p.data);
      setLoading(false);
    });
  };

  useEffect(() => { loadData(); }, []);

  const handlePlayerChange = (playerId) => {
    const player = players.find(p => String(p.id) === String(playerId));
    const basePrice = player?.basePrice || 0;
    setSelectedPlayerBasePrice(basePrice);
    setBidForm({ ...bidForm, playerId, amount: basePrice });
  };

  const handleBid = async (e) => {
    e.preventDefault();
    if (bidForm.amount < selectedPlayerBasePrice) {
      addToast(`Bid amount cannot be less than the base price (${formatCurrency(selectedPlayerBasePrice)})`, 'error');
      return;
    }
    try {
      await api.post('/auctions/bid', bidForm);
      addToast('Bid placed successfully!', 'success');
      setShowBidModal(false);
      setBidForm({ playerId: '', teamId: '', amount: 0 });
      setSelectedPlayerBasePrice(0);
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Bid failed', 'error');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const activeBids = bids.filter(b => b.status === 'ACTIVE');
  const wonBids = bids.filter(b => b.status === 'WON');

  return (
    <div>
      <div className="page-header">
        <div><h1>Auction Dashboard</h1><p>Manage your bids and player acquisitions</p></div>
        <button className="btn btn-primary" onClick={() => setShowBidModal(true)}>+ Place Bid</button>
      </div>

      <div className="grid-3" style={{ marginBottom: '24px' }}>
        {[
          { label: 'Total Bids', value: bids.length, icon: '🔨' },
          { label: 'Active Bids', value: activeBids.length, icon: '⏳' },
          { label: 'Won Bids', value: wonBids.length, icon: '🏆' },
        ].map((s, i) => (
          <div key={i} className={`stat-card animate-fade-in stagger-${i + 1}`}>
            <div className="stat-card-icon" style={{ fontSize: '1.4rem' }}>{s.icon}</div>
            <div className="stat-card-label">{s.label}</div>
            <div className="stat-card-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card card-accent">
        <div className="card-header"><h3>Bid History</h3></div>
        <div className="card-body">
          {bids.length > 0 ? (
            <div className="table-container">
              <table className="data-table">
                <thead><tr><th>Player</th><th>Team</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {bids.map((b, i) => (
                    <tr key={b.id} className={`animate-fade-in stagger-${(i % 8) + 1}`}>
                      <td style={{ fontWeight: 600 }}>{b.playerName}</td>
                      <td>{b.teamName}</td>
                      <td className="bid-amount">{formatCurrency(b.amount)}</td>
                      <td><span className={`badge ${b.status === 'WON' ? 'badge-success' : b.status === 'ACTIVE' ? 'badge-warning' : 'badge-gray'}`}>{b.status}</span></td>
                      <td style={{ fontSize: '0.82rem', color: '#666' }}>{formatDateTime(b.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <div className="empty-state"><h3>No bids yet</h3><p>Place your first bid to start building your team!</p></div>}
        </div>
      </div>

      {showBidModal && (
        <div className="modal-overlay" onClick={() => setShowBidModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Place Bid</h3><button className="modal-close" onClick={() => { setShowBidModal(false); setSelectedPlayerBasePrice(0); }}>×</button></div>
            <form onSubmit={handleBid}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Player</label>
                  <select className="form-select" value={bidForm.playerId} onChange={e => handlePlayerChange(e.target.value)} required>
                    <option value="">Choose a player</option>
                    {players.map(p => <option key={p.id} value={p.id}>{p.name} ({p.skillLevel} • {p.sport} • Base: {formatCurrency(p.basePrice)})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Select Team</label>
                  <select className="form-select" value={bidForm.teamId} onChange={e => setBidForm({ ...bidForm, teamId: e.target.value })} required>
                    <option value="">Choose your team</option>
                    {teams.map(t => <option key={t.id} value={t.id}>{t.name} (Budget: {formatCurrency(t.remainingBudget)})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Bid Amount (₹){selectedPlayerBasePrice > 0 && <span style={{ fontWeight: 400, color: '#666' }}> — Min: {formatCurrency(selectedPlayerBasePrice)}</span>}</label>
                  <input
                    className="form-input"
                    type="number"
                    value={bidForm.amount}
                    onChange={e => setBidForm({ ...bidForm, amount: Number(e.target.value) })}
                    required
                    min={selectedPlayerBasePrice || 1}
                    placeholder={selectedPlayerBasePrice > 0 ? `Min ₹${selectedPlayerBasePrice}` : 'Enter bid amount'}
                  />
                  {bidForm.amount > 0 && bidForm.amount < selectedPlayerBasePrice && (
                    <p className="form-error">Bid must be at least {formatCurrency(selectedPlayerBasePrice)}</p>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => { setShowBidModal(false); setSelectedPlayerBasePrice(0); }}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={bidForm.amount < selectedPlayerBasePrice}>Place Bid</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
