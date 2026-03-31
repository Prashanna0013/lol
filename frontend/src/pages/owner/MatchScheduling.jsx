import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { formatDateTime } from '../../utils/helpers';

export default function MatchScheduling() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [allTeams, setAllTeams] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ sport: '', templateId: '', team1Id: '', team2Id: '', matchDate: '', venue: '', tossWinner: '', tossDecision: '' });

  useEffect(() => {
    Promise.all([
      api.get('/matches'),
      api.get(`/teams/owner/${user.userId}`),
      api.get('/teams'),
      api.get('/match-templates'),
    ]).then(([m, t, at, tmp]) => {
      setMatches(m.data);
      setTeams(t.data);
      setAllTeams(at.data);
      setTemplates(tmp.data);
      setLoading(false);
    });
  }, []);

  const sportTemplates = templates.filter(t => t.sport === form.sport);
  const selectedTemplate = templates.find(t => t.id === Number(form.templateId));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/matches', {
        ...form,
        templateId: Number(form.templateId),
        team1Id: Number(form.team1Id),
        team2Id: Number(form.team2Id),
      });
      addToast('Match scheduled!', 'success');
      setShowModal(false);
      setStep(1);
      setForm({ sport: '', templateId: '', team1Id: '', team2Id: '', matchDate: '', venue: '', tossWinner: '', tossDecision: '' });
      const res = await api.get('/matches');
      setMatches(res.data);
    } catch (err) {
      addToast(err.response?.data?.message || 'Error scheduling match', 'error');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div><h1>Match Scheduling</h1><p>Schedule and manage matches</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Schedule Match</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {matches.map((m, i) => (
          <div key={m.id} className={`match-card animate-fade-in stagger-${(i % 8) + 1}`}>
            <div className="match-card-header">
              <div className="match-card-teams"><span>{m.team1Name}</span><span className="match-vs">VS</span><span>{m.team2Name}</span></div>
              <span className={`badge ${m.status === 'COMPLETED' ? 'badge-success' : m.status === 'IN_PROGRESS' ? 'badge-warning' : 'badge-gray'}`}>{m.status?.replace('_', ' ')}</span>
            </div>
            <div className="match-card-meta">
              <span>🏟️ {m.venue}</span><span>📅 {formatDateTime(m.matchDate)}</span><span>🎯 {m.templateName} ({m.sport})</span>
              {m.team1Score && <span>📊 {m.team1Score} - {m.team2Score}</span>}
              {m.winner && <span>🏆 {m.winner}</span>}
            </div>
          </div>
        ))}
      </div>
      {matches.length === 0 && <div className="empty-state"><h3>No matches scheduled</h3></div>}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '620px' }}>
            <div className="modal-header">
              <h3>Schedule Match — Step {step}/3</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {step === 1 && (
                  <div className="animate-fade-in">
                    <div className="form-group">
                      <label className="form-label">Select Sport</label>
                      <div style={{ display: 'flex', gap: '12px' }}>
                        {['CRICKET', 'FOOTBALL'].map(s => (
                          <button key={s} type="button"
                            className={`btn ${form.sport === s ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ flex: 1, padding: '20px' }}
                            onClick={() => setForm({ ...form, sport: s, templateId: '' })}>
                            {s === 'CRICKET' ? '🏏' : '⚽'} {s}
                          </button>
                        ))}
                      </div>
                    </div>
                    {form.sport && (
                      <div className="form-group animate-fade-in">
                        <label className="form-label">Select Format</label>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                          {sportTemplates.map(t => (
                            <button key={t.id} type="button"
                              className={`btn ${Number(form.templateId) === t.id ? 'btn-primary' : 'btn-ghost'}`}
                              onClick={() => setForm({ ...form, templateId: t.id.toString() })}>
                              {t.name}
                              <span style={{ fontSize: '0.72rem', display: 'block', opacity: 0.8 }}>{t.format} • {t.durationMinutes}min</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {step === 2 && (
                  <div className="animate-fade-in">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Team 1</label>
                        <select className="form-select" value={form.team1Id} onChange={e => setForm({ ...form, team1Id: e.target.value })} required>
                          <option value="">Select team</option>
                          {allTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Team 2</label>
                        <select className="form-select" value={form.team2Id} onChange={e => setForm({ ...form, team2Id: e.target.value })} required>
                          <option value="">Select team</option>
                          {allTeams.filter(t => t.id !== Number(form.team1Id)).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Date & Time</label>
                        <input className="form-input" type="datetime-local" value={form.matchDate} onChange={e => setForm({ ...form, matchDate: e.target.value })} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Venue</label>
                        <input className="form-input" value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })} placeholder="Stadium name" required />
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="animate-fade-in">
                    <h4 style={{ marginBottom: '16px' }}>Match Preview</h4>
                    <div className="card" style={{ padding: '20px', background: '#F5F5F5' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', fontSize: '1.2rem', fontWeight: 700, marginBottom: '16px' }}>
                        <span>{allTeams.find(t => t.id === Number(form.team1Id))?.name}</span>
                        <span style={{ color: '#E63946' }}>VS</span>
                        <span>{allTeams.find(t => t.id === Number(form.team2Id))?.name}</span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.88rem' }}>
                        <div><strong>Sport:</strong> {form.sport}</div>
                        <div><strong>Format:</strong> {selectedTemplate?.name}</div>
                        <div><strong>Date:</strong> {form.matchDate}</div>
                        <div><strong>Venue:</strong> {form.venue}</div>
                        <div><strong>Duration:</strong> {selectedTemplate?.durationMinutes} min</div>
                        <div><strong>Players/Team:</strong> {selectedTemplate?.playersPerTeam}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                {step > 1 && <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>Back</button>}
                <div style={{ flex: 1 }} />
                {step < 3 ? (
                  <button type="button" className="btn btn-primary" onClick={() => setStep(step + 1)}
                    disabled={step === 1 ? !form.templateId : !form.team1Id || !form.team2Id}>
                    Next
                  </button>
                ) : (
                  <button type="submit" className="btn btn-primary">Schedule Match</button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
