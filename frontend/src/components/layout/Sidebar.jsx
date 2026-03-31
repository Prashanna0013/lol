import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/helpers';

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d}/></svg>
);

const icons = {
  dashboard: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10",
  teams: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  players: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  matches: "M12 2L2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5",
  auction: "M12 1v22 M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
  analytics: "M18 20V10 M12 20V4 M6 20v-6",
  leaderboard: "M6 9l6 6 6-6",
  settings: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 6v6l4 2",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9",
};

const navItems = {
  [ROLES.PLAYER]: [
    { to: '/player/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { to: '/player/teams', icon: 'teams', label: 'Teams' },
    { to: '/player/matches', icon: 'matches', label: 'Matches' },
    { to: '/player/leaderboard', icon: 'leaderboard', label: 'Leaderboard' },
    { to: '/player/analytics', icon: 'analytics', label: 'Analytics' },
  ],
  [ROLES.TEAM_OWNER]: [
    { to: '/owner/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { to: '/owner/teams', icon: 'teams', label: 'Teams' },
    { to: '/owner/players', icon: 'players', label: 'Players' },
    { to: '/owner/matches', icon: 'matches', label: 'Matches' },
    { to: '/owner/auctions', icon: 'auction', label: 'Auctions' },
    { to: '/owner/leaderboard', icon: 'leaderboard', label: 'Leaderboard' },
    { to: '/owner/analytics', icon: 'analytics', label: 'Analytics' },
  ],
  [ROLES.ADMIN]: [
    { to: '/admin/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { to: '/admin/players', icon: 'players', label: 'Players' },
    { to: '/admin/teams', icon: 'teams', label: 'Teams' },
    { to: '/admin/matches', icon: 'matches', label: 'Matches' },
    { to: '/admin/auctions', icon: 'auction', label: 'Auctions' },
    { to: '/admin/leaderboard', icon: 'leaderboard', label: 'Leaderboard' },
    { to: '/admin/analytics', icon: 'analytics', label: 'Analytics' },
    { to: '/admin/settings', icon: 'settings', label: 'Settings' },
  ],
};

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout, role } = useAuth();
  const navigate = useNavigate();
  const items = navItems[role] || [];

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 100, display: 'none',
      }} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">SL</div>
          <div>
            <div className="sidebar-title">Sports League</div>
            <div className="sidebar-subtitle">Manager</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Navigation</div>
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon d={icons[item.icon]} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-link" onClick={logout} style={{ color: '#E63946' }}>
            <Icon d={icons.logout} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
