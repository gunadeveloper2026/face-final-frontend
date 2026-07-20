import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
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

export default function App(){
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="app-header">
          <div className="brand">Face Attendance</div>
          <button className={`menu-toggle ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle navigation">
            <span />
            <span />
            <span />
          </button>
          <nav className={`app-nav ${menuOpen ? 'open' : ''}`}>
            <Link to="/">Dashboard</Link>
            {user && <Link to="/live">Live</Link>}
            {user && user.role === 'admin' && <Link to="/enroll">Enroll</Link>}
            {user && user.role === 'admin' && <Link to="/register">Register</Link>}
            {user && <Link to="/recognize">Recognize</Link>}
            {user && <Link to="/history" onClick={closeMenu}>History</Link>}
            {user && <Link to="/chart" onClick={closeMenu}>Analytics</Link>}
            {user && user.role === 'admin' && <Link to="/admin" onClick={closeMenu}>Admin</Link>}
            {user && user.role === 'admin' && <Link to="/reports" onClick={closeMenu}>Reports</Link>}
            {user ? (
              <button className="button secondary" type="button" onClick={() => { logout(); closeMenu(); }}>Sign Out</button>
            ) : (
              <Link to="/login" onClick={closeMenu}>Login</Link>
            )}
          </nav>
        </header>
        <main className="content-area">
          <Routes>
            <Route path="/" element={<Dashboard/>} />
            <Route path="/login" element={<Login/>} />
            <Route path="/live" element={<ProtectedRoute><LiveAttendance/></ProtectedRoute>} />
            <Route path="/real-time" element={<ProtectedRoute><ReactorLive/></ProtectedRoute>} />
            <Route path="/register" element={<Register/>} />
            <Route path="/enroll" element={<ProtectedRoute><Enrollment/></ProtectedRoute>} />
            <Route path="/recognize" element={<ProtectedRoute><Recognition/></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><AttendanceHistory/></ProtectedRoute>} />
            <Route path="/chart" element={<ProtectedRoute><DashboardChart/></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminPanel/></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><AdminReports/></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><UserProfile/></ProtectedRoute>} />
            <Route path="*" element={<Empty/>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
