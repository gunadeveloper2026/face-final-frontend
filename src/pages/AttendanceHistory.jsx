import React, { useEffect, useState } from 'react';
import { getUserHistory } from '../services/auth';
import { useAuth } from '../contexts/AuthContext';

export default function AttendanceHistory() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchHistory = async (params = {}) => {
    setLoading(true);
    setMessage('');
    try {
      const res = await getUserHistory(params);
      setRecords(res.data.records);
    } catch (err) {
      const detail = err.response?.data?.message || err.response?.data?.error || err.message;
      setMessage(detail || 'Failed to load history. Please sign in again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    fetchHistory({ from, to, status });
  };

  return (
    <div className="page-shell">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Attendance History</p>
          <h1>My Check-in Timeline</h1>
          <p className="hero-copy">Review your daily attendance, late entries, and check-in history with fast filters.</p>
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
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All</option>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
            </select>
          </div>
          <button className="button primary" type="submit">Filter</button>
        </form>
        {message && <p className="info-text">{message}</p>}
      </section>

      <section className="panel-card">
        <h2>{user ? `Records for ${user.name}` : 'Attendance History'}</h2>
        {loading ? (
          <p>Loading history...</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan="4">No attendance history available.</td></tr>
                ) : (
                  records.map((record) => (
                    <tr key={record._id}>
                      <td>{new Date(record.date).toLocaleDateString()}</td>
                      <td>{record.status}</td>
                      <td>{record.checkIn ? new Date(record.checkIn).toLocaleTimeString() : '-'}</td>
                      <td>{record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
