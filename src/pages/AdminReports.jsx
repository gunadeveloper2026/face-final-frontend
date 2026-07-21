import React, { useEffect, useState } from 'react';
import { getAdminRecords, getAdminReports, exportAttendanceCsv } from '../services/auth';
import { useAuth } from '../contexts/AuthContext';

export default function AdminReports() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [reports, setReports] = useState({ daily: {}, monthly: [], lateCount: 0, totalCount: 0 });
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchData = async (params = {}) => {
    setLoading(true);
    setMessage('');
    try {
      const [recordsRes, reportsRes] = await Promise.all([
        getAdminRecords(params),
        getAdminReports(params)
      ]);
      setRecords(recordsRes.data.records);
      setReports(reportsRes.data);
    } catch (err) {
      const detail = err.response?.data?.message || err.response?.data?.error || err.message;
      setMessage(detail || 'Failed to load reports. Admin login required.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') fetchData();
  }, [user]);

  const handleSearch = (event) => {
    event.preventDefault();
    fetchData({ from, to, search, status });
  };

  const handleExport = async () => {
    try {
      const res = await exportAttendanceCsv({ from, to, search, status });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'attendance-report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setMessage(err.response?.data?.message || err.message);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="page-shell">
        <section className="panel-card">
          <h2>Admin Reports</h2>
          <p>Admin access required.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Attendance Analytics</p>
          <h1>Live Admin Reports</h1>
          <p className="hero-copy">Monitor daily performance, late check-ins, and export attendance history from a single dashboard.</p>
        </div>
      </section>

      <section className="panel-card">
        <form className="form-row" onSubmit={handleSearch}>
          <div className="form-field">
            <label>From</label>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="form-field">
            <label>To</label>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Employee search</label>
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or email" />
          </div>
          <div className="form-field">
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All</option>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
            </select>
          </div>
          <div className="hero-actions">
            <button className="button primary" type="submit">Refresh</button>
            <button className="button secondary" type="button" onClick={handleExport}>Export CSV</button>
          </div>
        </form>
        {message && <p className="info-text">{message}</p>}
      </section>

      {loading ? (
        <section className="panel-card"><p>Loading reports...</p></section>
      ) : (
        <>
          <section className="stats-grid">
            <div className="stat-card">
              <p className="stat-label">Total Records</p>
              <p className="stat-value">{reports.totalCount}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Late Count</p>
              <p className="stat-value">{reports.lateCount}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Days Reported</p>
              <p className="stat-value">{Object.keys(reports.daily || {}).length}</p>
            </div>
          </section>

          <section className="panel-card">
            <h3>Daily Summary</h3>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Present</th>
                    <th>Late</th>
                    <th>Absent</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(reports.daily || {}).length === 0 ? (
                    <tr><td colSpan="4">No daily report data found.</td></tr>
                  ) : (
                    Object.entries(reports.daily).map(([day, values]) => (
                      <tr key={day}>
                        <td>{day}</td>
                        <td>{values.present || 0}</td>
                        <td>{values.late || 0}</td>
                        <td>{values.absent || 0}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel-card">
            <h3>Recent Records</h3>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>User</th>
                    <th>Status</th>
                    <th>Check-in</th>
                    <th>Check-out</th>
                  </tr>
                </thead>
                <tbody>
                  {records.length === 0 ? (
                    <tr><td colSpan="5">No attendance records available.</td></tr>
                  ) : (
                    records.map((record) => (
                      <tr key={record._id}>
                        <td>{new Date(record.date).toLocaleString()}</td>
                        <td>{record.user?.name || record.user?.email}</td>
                        <td>{record.status}</td>
                        <td>{record.checkIn ? new Date(record.checkIn).toLocaleTimeString() : '-'}</td>
                        <td>{record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
