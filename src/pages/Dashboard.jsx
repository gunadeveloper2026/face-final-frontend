import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Dashboard(){
  const { user } = useAuth();

  return (
    <div className="page-shell">
      <section className="dashboard-hero">
        <div className="hero-copy-panel">
          <p className="eyebrow">Realtime Attendance</p>
          <h1>Live face recognition attendance, fast.</h1>
          <p className="hero-copy">
            Monitor employee check-ins, view live event feeds, and manage face enrollment from a single high-performance dashboard.
          </p>
          <div className="hero-actions">
            <Link className="button primary" to="/live">Open Live Feed</Link>
            <Link className="button secondary" to="/recognize">Start Recognition</Link>
            {user?.role === 'admin' && <Link className="button secondary" to="/admin">Admin Panel</Link>}
          </div>
        </div>
        <div className="hero-widgets">
          <div className="widget-card pulse-card">
            <p className="stat-label">Live connections</p>
            <p className="stat-value">12</p>
          </div>
          <div className="widget-card pulse-card secondary-card">
            <p className="stat-label">Latency</p>
            <p className="stat-value">48ms</p>
          </div>
          <div className="widget-card">
            <p className="stat-label">Recognition speed</p>
            <p className="stat-value">0.3s</p>
          </div>
        </div>
      </section>

      <section className="kpi-row">
        <div className="kpi-card">
          <p className="stat-label">Employees</p>
          <p className="stat-value">42</p>
          <span className="kpi-note">Active roster</span>
        </div>
        <div className="kpi-card">
          <p className="stat-label">Today check-ins</p>
          <p className="stat-value">18</p>
          <span className="kpi-note">Current day</span>
        </div>
        <div className="kpi-card">
          <p className="stat-label">Late arrivals</p>
          <p className="stat-value">4</p>
          <span className="kpi-note">Today only</span>
        </div>
        <div className="kpi-card">
          <p className="stat-label">Reports pending</p>
          <p className="stat-value">2</p>
          <span className="kpi-note">Action required</span>
        </div>
      </section>

      <section className="stats-grid">
        <div className="stat-card animated-card">
          <p className="stat-label">Employees</p>
          <p className="stat-value">42</p>
        </div>
        <div className="stat-card animated-card">
          <p className="stat-label">Today Check-ins</p>
          <p className="stat-value">18</p>
        </div>
        <div className="stat-card animated-card">
          <p className="stat-label">Late Today</p>
          <p className="stat-value">4</p>
        </div>
        <div className="stat-card animated-card">
          <p className="stat-label">Reports Pending</p>
          <p className="stat-value">2</p>
        </div>
      </section>

      <section className="panel-card dashboard-panel">
        <h2>Quick launch</h2>
        <div className="feature-grid">
          <Link className="feature-card" to="/live">
            <strong>Live feed</strong>
            <span>Monitor attendance in real time.</span>
          </Link>
          <Link className="feature-card" to="/recognize">
            <strong>Face recognition</strong>
            <span>Identify employees instantly.</span>
          </Link>
          <Link className="feature-card" to="/history">
            <strong>My history</strong>
            <span>Review your personal records.</span>
          </Link>
          {user?.role === 'admin' && (
            <Link className="feature-card" to="/reports">
              <strong>Reports</strong>
              <span>Export attendance analytics.</span>
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
