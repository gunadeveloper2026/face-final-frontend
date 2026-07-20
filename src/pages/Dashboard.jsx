import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getDashboardSummary } from '../services/auth';
import { socketURL } from '../services/api';
import { io } from 'socket.io-client';
import DashboardChart from './DashboardChart';
import Sparkline from '../components/Sparkline';

export default function Dashboard(){
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = async () => {
    try {
      const res = await getDashboardSummary();
      setSummary(res.data);
    } catch (err) {
      // keep previous summary on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    const poll = setInterval(fetchSummary, 10000);

    const socket = io(socketURL, { autoConnect: true });
    socket.on('connect', () => {
      // console.log('socket connected');
    });
    socket.on('dashboard.update', (data) => {
      if (data) setSummary(data);
    });
    socket.on('disconnect', () => {});

    return () => {
      clearInterval(poll);
      socket.disconnect();
    };
  }, []);

  const totalEmployees = summary?.totalEmployees ?? '—';
  const todayCount = summary?.todayCount ?? '—';
  const lateCount = summary?.lateCount ?? '—';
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
          <p className="stat-value">{totalEmployees}</p>
          <span className="kpi-note">Active roster</span>
          <Sparkline data={(summary?.dailyTrend || []).map(d => d.count)} color="#60a5fa" />
        </div>
        <div className="kpi-card">
          <p className="stat-label">Today check-ins</p>
          <p className="stat-value">{todayCount}</p>
          <span className="kpi-note">Current day</span>
          <Sparkline data={(summary?.dailyTrend || []).map(d => d.count)} color="#34d399" />
        </div>
        <div className="kpi-card">
          <p className="stat-label">Late arrivals</p>
          <p className="stat-value">{lateCount}</p>
          <span className="kpi-note">Today only</span>
          <Sparkline data={(summary?.dailyTrend || []).map(d => d.count)} color="#fb7185" />
        </div>
        <div className="kpi-card">
          <p className="stat-label">Reports pending</p>
          <p className="stat-value">{summary?.reportsPending ?? '—'}</p>
          <span className="kpi-note">Action required</span>
          <Sparkline data={(summary?.dailyTrend || []).map(d => d.count)} color="#fbbf24" />
        </div>
      </section>

      <section className="stats-grid">
        <div className="stat-card animated-card">
          <p className="stat-label">Employees</p>
          <p className="stat-value">{totalEmployees}</p>
        </div>
        <div className="stat-card animated-card">
          <p className="stat-label">Today Check-ins</p>
          <p className="stat-value">{todayCount}</p>
        </div>
        <div className="stat-card animated-card">
          <p className="stat-label">Late Today</p>
          <p className="stat-value">{lateCount}</p>
        </div>
        <div className="stat-card animated-card">
          <p className="stat-label">Reports Pending</p>
          <p className="stat-value">{summary?.reportsPending ?? '—'}</p>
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

      <section className="live-grid">
        <div className="panel-card chart-panel">
          <h3>Daily attendance trend</h3>
          <div className="chart-wrapper">
            <DashboardChart />
          </div>
        </div>
        <div className="panel-card chart-panel">
          <h3>Realtime status</h3>
          <div className="chart-wrapper">
            {/* small realtime summary + sparkline could go here */}
            <p className="info-text">{loading ? 'Loading...' : `Last updated: ${new Date(summary?.updatedAt || Date.now()).toLocaleString()}`}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
