import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './contexts/AuthContext';
import PageBackground from './components/PageBackground';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import LiveAttendance from './components/LiveAttendance';
import Register from './pages/Register';
import Enrollment from './pages/Enrollment';
import Recognition from './pages/Recognition';
import AdminPanel from './pages/AdminPanel';
import AdminReports from './pages/AdminReports';
import AttendanceHistory from './pages/AttendanceHistory';
import DashboardChart from './pages/DashboardChart';
import UserProfile from './pages/UserProfile';
import ReactorLive from './pages/ReactorLive';
import ProtectedRoute from './components/ProtectedRoute';
import Empty from './pages/Empty';

function AppHeader() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const closeMenu = () => setMenuOpen(false);
  const isActive = (path) => location.pathname === path;

  return (
    <header className="app-header">
      <Link to="/" className="brand" onClick={closeMenu}>
        <span className="brand-dot" />
        Face Attendance
      </Link>
      <button
        className={`menu-toggle ${menuOpen ? 'open' : ''}`}
        onClick={() => setMenuOpen((open) => !open)}
        aria-label="Toggle navigation"
        type="button"
      >
        <span />
        <span />
        <span />
      </button>
      <nav className={`app-nav ${menuOpen ? 'open' : ''}`}>
        <Link to="/" className={isActive('/') ? 'active' : ''} onClick={closeMenu}>Dashboard</Link>
        {user && <Link to="/live" className={isActive('/live') ? 'active' : ''} onClick={closeMenu}>Live</Link>}
        {user && user.role === 'admin' && <Link to="/enroll" className={isActive('/enroll') ? 'active' : ''} onClick={closeMenu}>Enroll</Link>}
        {user && user.role === 'admin' && <Link to="/register" className={isActive('/register') ? 'active' : ''} onClick={closeMenu}>Register</Link>}
        {user && <Link to="/recognize" className={isActive('/recognize') ? 'active' : ''} onClick={closeMenu}>Recognize</Link>}
        {user && <Link to="/history" className={isActive('/history') ? 'active' : ''} onClick={closeMenu}>History</Link>}
        {user && <Link to="/chart" className={isActive('/chart') ? 'active' : ''} onClick={closeMenu}>Analytics</Link>}
        {user && user.role === 'admin' && <Link to="/admin" className={isActive('/admin') ? 'active' : ''} onClick={closeMenu}>Admin</Link>}
        {user && user.role === 'admin' && <Link to="/reports" className={isActive('/reports') ? 'active' : ''} onClick={closeMenu}>Reports</Link>}
        {user ? (
          <button className="button secondary nav-signout" type="button" onClick={() => { logout(); closeMenu(); }}>
            Sign Out
          </button>
        ) : (
          <Link to="/login" className={isActive('/login') ? 'active' : ''} onClick={closeMenu}>Login</Link>
        )}
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <PageBackground />
        <Toaster
          position="top-right"
          toastOptions={{ className: 'toast-card', duration: 3000 }}
        />
        <AppHeader />
        <main className="content-area">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/live" element={<ProtectedRoute><LiveAttendance /></ProtectedRoute>} />
            <Route path="/real-time" element={<ProtectedRoute><ReactorLive /></ProtectedRoute>} />
            <Route path="/register" element={<Register />} />
            <Route path="/enroll" element={<ProtectedRoute><Enrollment /></ProtectedRoute>} />
            <Route path="/recognize" element={<ProtectedRoute><Recognition /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><AttendanceHistory /></ProtectedRoute>} />
            <Route path="/chart" element={<ProtectedRoute><DashboardChart /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><AdminReports /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
            <Route path="*" element={<Empty />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
