import React, { useEffect, useMemo, useState } from 'react';
import { getDashboardSummary } from '../services/auth';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend, ArcElement, LineElement, PointElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Tooltip, Legend);

export default function DashboardChart() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getDashboardSummary();
        setSummary(res.data);
      } catch (err) {
        setError(err.response?.data?.error || err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const pieData = useMemo(() => {
    if (!summary) return null;
    const counts = summary.statusCounts || { present: 0, late: 0, absent: 0 };
    return {
      labels: ['Present', 'Late', 'Absent'],
      datasets: [{
        data: [counts.present, counts.late, counts.absent],
        backgroundColor: ['#22c55e', '#f97316', '#fb7185'],
        borderColor: ['#166534', '#c2410c', '#be123c'],
        borderWidth: 1
      }]
    };
  }, [summary]);

  const barData = useMemo(() => {
    if (!summary) return null;
    const dailyTrend = Array.isArray(summary.dailyTrend) ? summary.dailyTrend : [];
    return {
      labels: dailyTrend.map((item) => item.day),
      datasets: [{
        label: 'Attendance count',
        data: dailyTrend.map((item) => item.count),
        backgroundColor: 'rgba(56, 189, 248, 0.7)'
      }]
    };
  }, [summary]);

  if (loading) return <div className="panel-card"><p>Loading dashboard data...</p></div>;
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
            <Bar data={barData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>
        <div className="panel-card chart-panel">
          <h3>Status distribution</h3>
          <div className="chart-wrapper">
            <Pie data={pieData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>
      </section>
    </div>
  );
}
