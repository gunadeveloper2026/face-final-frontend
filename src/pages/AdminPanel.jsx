import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function AdminPanel(){
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get('/users');
        setUsers(res.data.users);
      } catch (err) {
        const detail = err.response?.data?.message || err.response?.data?.error || err.message;
        setMessage(detail || 'Failed to load users. Admin login required.');
      }
    };
    fetchUsers();
  }, []);

  const toggleAdmin = async (uid, currentRole) => {
    try {
      const nextRole = currentRole === 'admin' ? 'employee' : 'admin';
      const res = await api.patch(`/users/${uid}/role`, { role: nextRole });
      setUsers(users.map(u => u._id === uid ? res.data.user : u));
    } catch (err) {
      setMessage(err.response?.data?.message || err.message);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="page-shell">
        <section className="panel-card">
          <h2>Admin Access Required</h2>
          <p>Only admins can view this panel.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Admin Control</p>
          <h1>Team User Management</h1>
          <p className="hero-copy">Review employees, promote administrators, and keep your face enrollment workflow under control.</p>
        </div>
      </section>

      <section className="panel-card">
        <div className="realtime-status">
          <div>
            <h2>Manage Users</h2>
            <p>Admins can promote or demote roles without leaving the dashboard.</p>
          </div>
        </div>
        {message && <p className="info-text">{message}</p>}
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>
                    <button className="button secondary" onClick={() => toggleAdmin(u._id, u.role)}>
                      {u.role === 'admin' ? 'Demote' : 'Promote'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
