import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/helpers';

export default function AdminAuctions() {
  const { addToast } = useToast();
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auctions').then(res => { setBids(res.data); setLoading(false); });
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/auctions/${id}/status`, { status });
      addToast(`Bid ${status.toLowerCase()}!`, 'success');
      const res = await api.get('/auctions');
      setBids(res.data);
    } catch { addToast('Error', 'error'); }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header"><div><h1>Auction Management</h1><p>Monitor and manage all bids</p></div></div>
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>ID</th><th>Player</th><th>Team</th><th>Bidder</th><th>Amount</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {bids.map((b, i) => (
                <tr key={b.id} className={`animate-fade-in stagger-${(i % 8) + 1}`}>
                  <td>#{b.id}</td>
                  <td style={{ fontWeight: 600 }}>{b.playerName}</td>
                  <td>{b.teamName}</td>
                  <td>{b.bidderName}</td>
                  <td className="bid-amount">{formatCurrency(b.amount)}</td>
                  <td><span className={`badge ${b.status === 'WON' ? 'badge-success' : b.status === 'ACTIVE' ? 'badge-warning' : 'badge-gray'}`}>{b.status}</span></td>
                  <td style={{ fontSize: '0.82rem' }}>{formatDateTime(b.createdAt)}</td>
                  <td>
                    {b.status === 'ACTIVE' && (
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button className="btn btn-sm btn-primary" onClick={() => updateStatus(b.id, 'WON')}>Approve</button>
                        <button className="btn btn-sm btn-ghost" onClick={() => updateStatus(b.id, 'CANCELLED')}>Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {bids.length === 0 && <div className="empty-state"><h3>No bids yet</h3></div>}
    </div>
  );
}
