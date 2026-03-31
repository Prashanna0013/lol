import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { SPORTS, SKILL_LEVELS } from '../../utils/helpers';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'PLAYER', skillLevel: 'INTERMEDIATE', basePrice: 50000, sport: 'CRICKET' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const errs = {};
    if (mode === 'register' && !form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email format';
    if (!form.password || form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (mode === 'register' && form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (mode === 'login') {
        const data = await login(form.email, form.password);
        addToast('Welcome back, ' + data.name + '!', 'success');
        navigateByRole(data.role);
      } else {
        const data = await register(form);
        addToast('Registration successful!', 'success');
        navigateByRole(data.role);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.email || 'Something went wrong';
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const navigateByRole = (role) => {
    if (role === 'PLAYER') navigate('/player/dashboard');
    else if (role === 'TEAM_OWNER') navigate('/owner/dashboard');
    else navigate('/admin/dashboard');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card-header">
          <h1>⚡ Sports League</h1>
          <p>{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</p>
        </div>
        <div className="auth-card-body">
          <div className="auth-tabs">
            <button className={`auth-tab ${mode === 'login' ? 'active' : ''}`} onClick={() => setMode('login')}>Sign In</button>
            <button className={`auth-tab ${mode === 'register' ? 'active' : ''}`} onClick={() => setMode('register')}>Register</button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form" key={mode}>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className={`form-input ${errors.name ? 'error' : ''}`} name="name" value={form.name} onChange={handleChange} placeholder="Enter your name" />
                {errors.name && <div className="form-error">{errors.name}</div>}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className={`form-input ${errors.email ? 'error' : ''}`} name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />
              {errors.email && <div className="form-error">{errors.email}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input className={`form-input ${errors.password ? 'error' : ''}`} name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" />
              {errors.password && <div className="form-error">{errors.password}</div>}
            </div>

            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input className={`form-input ${errors.confirmPassword ? 'error' : ''}`} name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Confirm password" />
                  {errors.confirmPassword && <div className="form-error">{errors.confirmPassword}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-select" name="role" value={form.role} onChange={handleChange}>
                    <option value="PLAYER">Player</option>
                    <option value="TEAM_OWNER">Team Owner</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>

                {form.role === 'PLAYER' && (
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Sport</label>
                      <select className="form-select" name="sport" value={form.sport} onChange={handleChange}>
                        {SPORTS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Skill Level</label>
                      <select className="form-select" name="skillLevel" value={form.skillLevel} onChange={handleChange}>
                        {SKILL_LEVELS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                )}
              </>
            )}

            <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={loading} style={{ marginTop: '8px' }}>
              {loading ? <span className="spinner spinner-sm" /> : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="auth-switch">
            {mode === 'login' ? (
              <>Don't have an account? <button onClick={() => setMode('register')}>Register</button></>
            ) : (
              <>Already have an account? <button onClick={() => setMode('login')}>Sign In</button></>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
