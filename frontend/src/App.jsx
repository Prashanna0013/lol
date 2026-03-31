import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import Layout from './components/layout/Layout';
import PublicLayout from './components/layout/PublicLayout';

import AuthPage from './pages/auth/AuthPage';
import HomePage from './pages/public/HomePage';
import TeamsPublic from './pages/public/TeamsPublic';
import MatchesPublic from './pages/public/MatchesPublic';
import Leaderboard from './pages/public/Leaderboard';

import PlayerDashboard from './pages/player/PlayerDashboard';
import PlayerTeams from './pages/player/PlayerTeams';
import PlayerMatches from './pages/player/PlayerMatches';
import PlayerAnalytics from './pages/player/PlayerAnalytics';

import OwnerDashboard from './pages/owner/OwnerDashboard';
import TeamManagement from './pages/owner/TeamManagement';
import PlayerManagement from './pages/owner/PlayerManagement';
import MatchScheduling from './pages/owner/MatchScheduling';
import AuctionDashboard from './pages/owner/AuctionDashboard';
import OwnerAnalytics from './pages/owner/OwnerAnalytics';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPlayers from './pages/admin/AdminPlayers';
import AdminTeams from './pages/admin/AdminTeams';
import AdminMatches from './pages/admin/AdminMatches';
import AdminAuctions from './pages/admin/AdminAuctions';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import SystemSettings from './pages/admin/SystemSettings';

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, role, loading } = useAuth();
  if (loading) return <div className="loading-center"><div className="spinner" /><span>Loading...</span></div>;
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  if (allowedRoles && !allowedRoles.includes(role)) {
    // Redirect to appropriate dashboard
    if (role === 'PLAYER') return <Navigate to="/player/dashboard" replace />;
    if (role === 'TEAM_OWNER') return <Navigate to="/owner/dashboard" replace />;
    if (role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Auth */}
      <Route path="/auth" element={<AuthPage />} />

      {/* Public pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/teams" element={<TeamsPublic />} />
        <Route path="/matches" element={<MatchesPublic />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
      </Route>

      {/* Player routes */}
      <Route element={
        <ProtectedRoute allowedRoles={['PLAYER']}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route path="/player/dashboard" element={<PlayerDashboard />} />
        <Route path="/player/teams" element={<PlayerTeams />} />
        <Route path="/player/matches" element={<PlayerMatches />} />
        <Route path="/player/analytics" element={<PlayerAnalytics />} />
        <Route path="/player/leaderboard" element={<Leaderboard />} />
      </Route>

      {/* Team Owner routes */}
      <Route element={
        <ProtectedRoute allowedRoles={['TEAM_OWNER']}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route path="/owner/dashboard" element={<OwnerDashboard />} />
        <Route path="/owner/teams" element={<TeamManagement />} />
        <Route path="/owner/players" element={<PlayerManagement />} />
        <Route path="/owner/matches" element={<MatchScheduling />} />
        <Route path="/owner/auctions" element={<AuctionDashboard />} />
        <Route path="/owner/analytics" element={<OwnerAnalytics />} />
        <Route path="/owner/leaderboard" element={<Leaderboard />} />
      </Route>

      {/* Admin routes */}
      <Route element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/players" element={<AdminPlayers />} />
        <Route path="/admin/teams" element={<AdminTeams />} />
        <Route path="/admin/matches" element={<AdminMatches />} />
        <Route path="/admin/auctions" element={<AdminAuctions />} />
        <Route path="/admin/analytics" element={<AdminAnalytics />} />
        <Route path="/admin/settings" element={<SystemSettings />} />
        <Route path="/admin/leaderboard" element={<Leaderboard />} />
      </Route>

      {/* Shared authenticated routes (leaderboard accessible from sidebar) */}
      <Route element={
        <ProtectedRoute allowedRoles={['PLAYER', 'TEAM_OWNER', 'ADMIN']}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route path="/leaderboard-view" element={<Leaderboard />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
