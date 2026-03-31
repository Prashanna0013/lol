import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({ onMenuToggle, isPublic }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className={`navbar ${isPublic ? 'public-nav' : ''}`}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {!isPublic && (
          <button className="menu-toggle" onClick={onMenuToggle}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          </button>
        )}
        <Link to="/" className="navbar-brand" style={{ color: 'white' }}>
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
          </svg>
          Sports League Manager
        </Link>
      </div>

      {isPublic ? (
        <div className="navbar-links">
          <Link to="/teams">Teams</Link>
          <Link to="/matches">Matches</Link>
          <Link to="/leaderboard">Leaderboard</Link>
          {isAuthenticated ? (
            <button onClick={() => {
              const r = user.role;
              if (r === 'PLAYER') navigate('/player/dashboard');
              else if (r === 'TEAM_OWNER') navigate('/owner/dashboard');
              else navigate('/admin/dashboard');
            }}>Dashboard</button>
          ) : (
            <Link to="/auth">Login</Link>
          )}
        </div>
      ) : (
        <div className="navbar-user">
          <span>{user?.name}</span>
          <span className="role-badge">{user?.role?.replace('_', ' ')}</span>
          <button className="btn btn-sm" onClick={logout}
            style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.25)' }}>
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
