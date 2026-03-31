import { useState } from 'react';
import { useToast } from '../../context/ToastContext';

export default function SystemSettings() {
  const { addToast } = useToast();
  const [settings, setSettings] = useState({
    minBudget: 100000, maxBudget: 10000000, auctionDuration: 60,
    smtpHost: 'smtp.example.com', smtpPort: 587,
    rateLimit: 100, timeout: 30,
    logLevel: 'INFO', logRetention: 30
  });

  const handleSave = (section) => {
    addToast(`${section} settings saved!`, 'success');
  };

  return (
    <div>
      <div className="page-header"><div><h1>System Settings</h1><p>Configure platform preferences</p></div></div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="card card-accent">
          <div className="card-header"><h3>Platform Configuration</h3></div>
          <div className="card-body">
            <div className="form-row">
              <div className="form-group"><label className="form-label">Minimum Budget (₹)</label>
                <input className="form-input" type="number" value={settings.minBudget} onChange={e => setSettings({ ...settings, minBudget: e.target.value })} />
              </div>
              <div className="form-group"><label className="form-label">Maximum Budget (₹)</label>
                <input className="form-input" type="number" value={settings.maxBudget} onChange={e => setSettings({ ...settings, maxBudget: e.target.value })} />
              </div>
            </div>
            <div className="form-group"><label className="form-label">Default Auction Duration (minutes)</label>
              <input className="form-input" type="number" value={settings.auctionDuration} onChange={e => setSettings({ ...settings, auctionDuration: e.target.value })} />
            </div>
            <button className="btn btn-primary" onClick={() => handleSave('Platform')}>Save Platform Settings</button>
          </div>
        </div>

        <div className="card card-accent">
          <div className="card-header"><h3>Email Settings</h3></div>
          <div className="card-body">
            <div className="form-row">
              <div className="form-group"><label className="form-label">SMTP Host</label>
                <input className="form-input" value={settings.smtpHost} onChange={e => setSettings({ ...settings, smtpHost: e.target.value })} />
              </div>
              <div className="form-group"><label className="form-label">SMTP Port</label>
                <input className="form-input" type="number" value={settings.smtpPort} onChange={e => setSettings({ ...settings, smtpPort: e.target.value })} />
              </div>
            </div>
            <button className="btn btn-primary" onClick={() => handleSave('Email')}>Save Email Settings</button>
          </div>
        </div>

        <div className="card card-accent">
          <div className="card-header"><h3>API Configuration</h3></div>
          <div className="card-body">
            <div className="form-row">
              <div className="form-group"><label className="form-label">Rate Limit (req/min)</label>
                <input className="form-input" type="number" value={settings.rateLimit} onChange={e => setSettings({ ...settings, rateLimit: e.target.value })} />
              </div>
              <div className="form-group"><label className="form-label">Timeout (seconds)</label>
                <input className="form-input" type="number" value={settings.timeout} onChange={e => setSettings({ ...settings, timeout: e.target.value })} />
              </div>
            </div>
            <button className="btn btn-primary" onClick={() => handleSave('API')}>Save API Settings</button>
          </div>
        </div>

        <div className="card card-accent">
          <div className="card-header"><h3>Log Settings</h3></div>
          <div className="card-body">
            <div className="form-row">
              <div className="form-group"><label className="form-label">Log Level</label>
                <select className="form-select" value={settings.logLevel} onChange={e => setSettings({ ...settings, logLevel: e.target.value })}>
                  <option value="DEBUG">DEBUG</option><option value="INFO">INFO</option><option value="WARN">WARN</option><option value="ERROR">ERROR</option>
                </select>
              </div>
              <div className="form-group"><label className="form-label">Retention (days)</label>
                <input className="form-input" type="number" value={settings.logRetention} onChange={e => setSettings({ ...settings, logRetention: e.target.value })} />
              </div>
            </div>
            <button className="btn btn-primary" onClick={() => handleSave('Log')}>Save Log Settings</button>
          </div>
        </div>
      </div>
    </div>
  );
}
