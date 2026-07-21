import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { apiHost, wasApiMisconfigured } from '../services/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('Signing in…');
    try {
      await login(form);
      navigate('/live');
    } catch (err) {
      const detail = err.response?.data?.message || err.response?.data?.error || err.message;
      setMessage(detail || 'Login failed — check credentials or wait for server to wake up.');
    } finally {
      setSubmitting(false);
    }
  };

  const params = new URLSearchParams(window.location.search);
  const sessionExpired = params.get('session') === 'expired';

  return (
    <div className="form-page">
      <div className="form-card">
        <div className="form-icon">
          <LogIn size={22} />
        </div>
        <p className="eyebrow">Secure access</p>
        <h1>Employee Login</h1>
        <p>Use your credentials to access attendance tools.</p>
        {sessionExpired && (
          <p className="info-text" style={{ color: '#fbbf24' }}>Your session expired. Please sign in again.</p>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="name@example.com" required autoComplete="email" />
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••••" required autoComplete="current-password" />
          </div>
          <button className="button primary" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        {message && !submitting && <p className="info-text">{message}</p>}
        <p className="form-footer">
          Back to <Link to="/">dashboard</Link>
        </p>
        {wasApiMisconfigured && (
          <p className="info-text" style={{ color: '#fbbf24' }}>
            Wrong API URL was detected and auto-fixed. In Vercel, set VITE_API_URL to the Render backend URL below, then redeploy.
          </p>
        )}
        <p className="api-debug">API: {apiHost}</p>
      </div>
    </div>
  );
}
