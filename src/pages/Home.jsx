import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Home(){
  const [summary, setSummary] = useState({ employees: 42, checkIns: 18, late: 4, reports: 2 });
  const { user } = useAuth();

  useEffect(()=>{
    // placeholder for future API summary fetch
    setSummary(summary);
  }, []);

  return (
    <div className="home-page">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Attendance Management</p>
          <h1>Face Recognition Attendance System</h1>
          <p className="hero-copy">
            A real-time employee attendance dashboard with face enrollment, attendance tracking, and live event updates.
          </p>
        </div>
        <div className="hero-actions">
          <Link className="button primary" to="/live">View Live Events</Link>
          {user ? (
            <Link className="button secondary" to="/profile">My Profile</Link>
          ) : (
            <Link className="button secondary" to="/login">Employee Login</Link>
          )}
        </div>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <p className="stat-label">Employees</p>
          <p className="stat-value">{summary.employees}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Today Check-ins</p>
          <p className="stat-value">{summary.checkIns}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Late Today</p>
          <p className="stat-value">{summary.late}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Reports Pending</p>
          <p className="stat-value">{summary.reports}</p>
        </div>
      </section>

      <section className="panel-card">
        <h2>Quick actions</h2>
        <ul className="action-list">
          <li>Enroll a new employee with face image</li>
          <li>Mark attendance in real time</li>
          <li>Review daily/monthly late reports</li>
          <li>Export the attendance data to CSV or PDF</li>
        </ul>
      </section>
    </div>
  );
}
