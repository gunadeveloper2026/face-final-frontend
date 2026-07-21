import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, AlertCircle, ArrowRight, Clock3, Eye, Radio, RefreshCw, Sparkles, Users2, Zap } from 'lucide-react';
import CountUp from 'react-countup';
import { useAuth } from '../contexts/AuthContext';
import { getDashboardSummary } from '../services/auth';
import { socketURL } from '../services/api';
import { io } from 'socket.io-client';
import DashboardChart from './DashboardChart';
import Sparkline from '../components/Sparkline';
import FaceScanVisual from '../components/FaceScanVisual';

const POLL_MS = 30000;

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(Boolean(user));
  const [connected, setConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [liveEvents, setLiveEvents] = useState([]);
  const [pulseKey, setPulseKey] = useState(0);
  const [fetchError, setFetchError] = useState('');
  const socketRef = useRef(null);

  const applySummary = useCallback((data) => {
    if (!data) return;
    setSummary(data);
    setLastUpdated(data.updatedAt ? new Date(data.updatedAt) : new Date());
    setPulseKey((k) => k + 1);
  }, []);

  const fetchSummary = useCallback(async () => {
    if (!user) return;
    try {
      const res = await getDashboardSummary();
      applySummary(res.data);
      setFetchError('');
    } catch (err) {
      const detail = err.response?.data?.message || err.response?.data?.error || err.message;
      setFetchError(detail);
    } finally {
      setLoading(false);
    }
  }, [applySummary, user]);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return undefined;
    }

    fetchSummary();
    const poll = window.setInterval(fetchSummary, POLL_MS);

    const socket = io(socketURL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1500,
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setConnected(false));

    socket.on('dashboard.update', (data) => {
      applySummary(data);
    });

    socket.on('attendance:marked', (payload) => {
      if (payload?.attendance) {
        setLiveEvents((prev) => [payload.attendance, ...prev].slice(0, 12));
      }
    });

    return () => {
      window.clearInterval(poll);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [applySummary, fetchSummary, user]);

  const totalEmployees = summary?.totalEmployees ?? '—';
  const todayCount = summary?.todayCount ?? '—';
  const lateCount = summary?.lateCount ?? '—';
  const reportsPending = summary?.reportsPending ?? '—';
  const trendData = useMemo(
    () => (summary?.dailyTrend || []).map((item) => item.count),
    [summary]
  );

  const formatMetric = (value) => {
    if (typeof value === 'number') {
      return <CountUp end={value} duration={0.9} separator="," preserveValue />;
    }
    return value;
  };

  const metricCards = useMemo(() => [
    { label: 'Employees', value: totalEmployees, note: 'Active roster', accent: '#60a5fa', Icon: Users2 },
    { label: 'Today check-ins', value: todayCount, note: 'Current day', accent: '#34d399', Icon: Activity },
    { label: 'Late arrivals', value: lateCount, note: 'Today only', accent: '#fb7185', Icon: Clock3 },
    { label: 'Not checked in', value: reportsPending, note: 'Pending today', accent: '#fbbf24', Icon: AlertCircle },
  ], [lateCount, reportsPending, todayCount, totalEmployees]);

  const attendanceRate = useMemo(() => {
    if (typeof totalEmployees !== 'number' || totalEmployees === 0) return null;
    if (typeof todayCount !== 'number') return null;
    return Math.round((todayCount / totalEmployees) * 100);
  }, [todayCount, totalEmployees]);

  return (
    <div className="page-shell">
      <motion.section
        className="dashboard-hero"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="hero-copy-panel">
          <div className="hero-badge">
            <Sparkles size={16} />
            AI-driven attendance monitoring
          </div>
          <p className="eyebrow">Realtime Attendance</p>
          <h1 className="gradient-heading">Live face recognition attendance, fast.</h1>
          <p className="hero-copy">
            Monitor employee check-ins, review live event feeds, and manage face enrollment from a single polished dashboard.
          </p>
          <div className="hero-actions">
            <Link className="button primary" to={user ? '/live' : '/login'}>
              {user ? 'Open Live Feed' : 'Sign In to Start'}
            </Link>
            {user && (
              <Link className="button secondary" to="/recognize">
                Start Recognition
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link className="button secondary" to="/admin">
                Admin Panel
              </Link>
            )}
          </div>
        </div>

        <div className="hero-visual-side">
          <FaceScanVisual connected={connected} />
          <div className="hero-widgets">
          <motion.div
            className={`widget-card pulse-card ${connected ? 'is-live' : ''}`}
            whileHover={{ y: -4, scale: 1.01 }}
            key={`live-${pulseKey}`}
          >
            <div className="widget-top">
              <span className="metric-icon accent-blue">
                <Radio size={16} />
              </span>
              <span className={`widget-pill ${connected ? 'live-pill' : ''}`}>
                {connected ? 'Live' : 'Offline'}
              </span>
            </div>
            <p className="stat-label">Stream status</p>
            <p className="stat-value">{connected ? 'Online' : 'Reconnecting'}</p>
            <span className="widget-foot">
              {connected ? 'Receiving realtime events' : 'Attempting to reconnect…'}
            </span>
          </motion.div>

          <motion.div className="widget-card" whileHover={{ y: -4, scale: 1.01 }}>
            <div className="widget-top">
              <span className="metric-icon accent-cyan">
                <Zap size={16} />
              </span>
              <span className="widget-pill">Today</span>
            </div>
            <p className="stat-label">Check-in rate</p>
            <p className="stat-value">{attendanceRate != null ? `${attendanceRate}%` : '—'}</p>
            <span className="widget-foot">
              {typeof todayCount === 'number' && typeof totalEmployees === 'number'
                ? `${todayCount} of ${totalEmployees} employees`
                : 'Awaiting data'}
            </span>
          </motion.div>

          <motion.div className="widget-card" whileHover={{ y: -4, scale: 1.01 }}>
            <div className="widget-top">
              <span className="metric-icon accent-green">
                <Eye size={16} />
              </span>
              <span className="widget-pill">Events</span>
            </div>
            <p className="stat-label">Live feed</p>
            <p className="stat-value">{liveEvents.length}</p>
            <span className="widget-foot">Recent check-ins this session</span>
          </motion.div>
          </div>
        </div>
      </motion.section>

      {user ? (
        <>
          {fetchError && (
            <section className="panel-card" style={{ borderColor: 'rgba(251,113,133,0.4)' }}>
              <p className="info-text" style={{ color: '#fb7185', margin: 0 }}>
                {fetchError} — Try signing out and back in, or wait if the server is waking up.
              </p>
            </section>
          )}
          <section className="kpi-row">
            {metricCards.map(({ label, value, note, accent, Icon }, i) => (
              <motion.div
                key={label}
                className="kpi-card"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.05 }}
              >
                <div className="kpi-header">
                  <span className="metric-icon" style={{ background: `${accent}22`, color: accent }}>
                    <Icon size={16} />
                  </span>
                  <span className="kpi-note">{note}</span>
                </div>
                <p className="stat-label">{label}</p>
                <p className="stat-value">{loading ? '…' : formatMetric(value)}</p>
                <Sparkline data={trendData} color={accent} />
              </motion.div>
            ))}
          </section>

          <section className="live-grid">
            <div className="panel-card chart-panel">
              <div className="panel-head">
                <div>
                  <p className="eyebrow">Analytics</p>
                  <h3>Daily attendance trend</h3>
                </div>
                <button
                  className="button secondary refresh-btn"
                  type="button"
                  onClick={fetchSummary}
                  disabled={loading}
                >
                  <RefreshCw size={15} className={loading ? 'spin' : ''} />
                  Refresh
                </button>
              </div>
              <div className="chart-wrapper">
                <DashboardChart embedded summary={summary} />
              </div>
            </div>

            <div className="panel-card chart-panel activity-panel">
              <div className="panel-head">
                <div>
                  <p className="eyebrow">Live</p>
                  <h3>Recent check-ins</h3>
                </div>
                <span className={`pill ${connected ? 'live-pill' : ''}`}>
                  <span className={`status-dot ${connected ? 'online' : 'offline'}`} />
                  {connected ? 'Streaming' : 'Offline'}
                </span>
              </div>
              <ul className="activity-feed">
                <AnimatePresence initial={false}>
                  {liveEvents.length === 0 ? (
                    <li className="activity-item empty">
                      <p>Waiting for live attendance events…</p>
                      <span>Open the live feed to start recognition.</span>
                    </li>
                  ) : (
                    liveEvents.map((ev) => (
                      <motion.li
                        key={ev._id}
                        className="activity-item"
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        layout
                      >
                        <div className="activity-avatar">
                          {(ev.user?.name || '?').charAt(0).toUpperCase()}
                        </div>
                        <div className="activity-body">
                          <strong>{ev.user?.name || 'Unknown'}</strong>
                          <span>
                            {new Date(ev.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            {' · '}
                            <em className={`status-tag ${ev.status}`}>{ev.status}</em>
                          </span>
                        </div>
                      </motion.li>
                    ))
                  )}
                </AnimatePresence>
              </ul>
              <div className="activity-footer">
                <Clock3 size={14} />
                <span>
                  Last sync:{' '}
                  {lastUpdated
                    ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                    : '—'}
                </span>
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="panel-card dashboard-panel guest-panel">
          <p className="eyebrow">Get started</p>
          <h2>Sign in to view live attendance metrics</h2>
          <p className="hero-copy">Connect your account to see realtime check-ins, analytics, and team status.</p>
          <div className="hero-actions">
            <Link className="button primary" to="/login">Sign In</Link>
          </div>
        </section>
      )}

      <section className="panel-card dashboard-panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Quick launch</p>
            <h2>Jump straight into daily operations</h2>
          </div>
          {connected && <span className="pill live-pill">Live</span>}
        </div>
        <div className="feature-grid">
          <Link className="feature-card" to={user ? '/live' : '/login'}>
            <div className="feature-card-top">
              <span className="metric-icon accent-blue">
                <Eye size={16} />
              </span>
              <ArrowRight size={16} />
            </div>
            <strong>Live feed</strong>
            <span>Monitor attendance in real time.</span>
          </Link>
          <Link className="feature-card" to={user ? '/recognize' : '/login'}>
            <div className="feature-card-top">
              <span className="metric-icon accent-cyan">
                <Sparkles size={16} />
              </span>
              <ArrowRight size={16} />
            </div>
            <strong>Face recognition</strong>
            <span>Identify employees instantly.</span>
          </Link>
          <Link className="feature-card" to={user ? '/history' : '/login'}>
            <div className="feature-card-top">
              <span className="metric-icon accent-green">
                <Clock3 size={16} />
              </span>
              <ArrowRight size={16} />
            </div>
            <strong>My history</strong>
            <span>Review your personal records.</span>
          </Link>
          {user?.role === 'admin' && (
            <Link className="feature-card" to="/reports">
              <div className="feature-card-top">
                <span className="metric-icon accent-amber">
                  <AlertCircle size={16} />
                </span>
                <ArrowRight size={16} />
              </div>
              <strong>Reports</strong>
              <span>Export attendance analytics.</span>
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
