import React, { useEffect, useMemo, useState } from 'react';
import { getDashboardSummary } from '../services/auth';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend, ArcElement, LineElement, PointElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend);

const barOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { color: 'rgba(148,163,184,0.08)' }, ticks: { color: '#94a3b8' } },
    y: { grid: { color: 'rgba(148,163,184,0.08)' }, ticks: { color: '#94a3b8' }, beginAtZero: true },
  },
};

const pieOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1', padding: 16 } } },
};

function TrendChart({ summary }) {
  const barData = useMemo(() => {
    if (!summary) return null;
    const dailyTrend = Array.isArray(summary.dailyTrend) ? summary.dailyTrend : [];
    return {
      labels: dailyTrend.map((item) => item.day.slice(5)),
      datasets: [{
        label: 'Check-ins',
        data: dailyTrend.map((item) => item.count),
        backgroundColor: 'rgba(56, 189, 248, 0.65)',
        borderRadius: 8,
        borderSkipped: false,
      }],
    };
  }, [summary]);

  if (!barData) {
    return <div className="chart-placeholder">No trend data yet</div>;
  }

  return <Bar data={barData} options={barOptions} />;
}

function StatusPie({ summary }) {
  const pieData = useMemo(() => {
    if (!summary) return null;
    const counts = summary.statusCounts || { present: 0, late: 0, absent: 0 };
    return {
      labels: ['Present', 'Late', 'Absent'],
      datasets: [{
        data: [counts.present, counts.late, counts.absent],
        backgroundColor: ['#34d399', '#fbbf24', '#fb7185'],
        borderColor: ['#065f46', '#b45309', '#be123c'],
        borderWidth: 1,
      }],
    };
  }, [summary]);

  if (!pieData) {
    return <div className="chart-placeholder">No status data yet</div>;
  }

  return <Pie data={pieData} options={pieOptions} />;
}

export default function DashboardChart({ embedded = false, summary: externalSummary = null }) {
  const [summary, setSummary] = useState(externalSummary);
  const [loading, setLoading] = useState(!embedded);
  const [error, setError] = useState('');

  useEffect(() => {
    if (embedded) {
      setSummary(externalSummary);
      setLoading(false);
      return undefined;
    }

    const load = async () => {
      try {
        const res = await getDashboardSummary();
        setSummary(res.data);
      } catch (err) {
        setError(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to load analytics.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [embedded, externalSummary]);

  if (embedded) {
    if (!summary) return <div className="chart-placeholder">Loading chart…</div>;
    return <TrendChart summary={summary} />;
  }

  if (loading) return <div className="panel-card"><p>Loading dashboard data…</p></div>;
  if (error) return <div className="panel-card"><p className="info-text">{error}</p></div>;

  return (
    <div className="page-shell">
      <section className="hero-card">
        <p className="eyebrow">Realtime Dashboard</p>
        <h1>Live attendance analytics</h1>
        <p className="hero-copy">Data is fetched directly from the database and presented as charts, counts, and realtime status.</p>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <p className="stat-label">Total employees</p>
          <p className="stat-value">{summary.totalEmployees}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Today check-ins</p>
          <p className="stat-value">{summary.todayCount}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Today late</p>
          <p className="stat-value">{summary.lateCount}</p>
        </div>
      </section>

      <section className="live-grid">
        <div className="panel-card chart-panel">
          <h3>Daily attendance trend</h3>
          <div className="chart-wrapper">
            <TrendChart summary={summary} />
          </div>
        </div>
        <div className="panel-card chart-panel">
          <h3>Status distribution</h3>
          <div className="chart-wrapper">
            <StatusPie summary={summary} />
          </div>
        </div>
      </section>
    </div>
  );
}
