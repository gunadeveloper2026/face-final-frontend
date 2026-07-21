import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { register as registerUser } from '../services/auth';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('Creating account…');
    try {
      const res = await registerUser(form);
      setMessage(`Created ${res.data.user.name}. You can now enroll their face.`);
      setForm({ name: '', email: '', password: '' });
    } catch (err) {
      setMessage(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-card">
        <div className="form-icon">
          <UserPlus size={22} />
        </div>
        <p className="eyebrow">Admin onboarding</p>
        <h1>Create Employee Account</h1>
        <p>Register a new employee account before face enrollment.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="Jane Doe" required />
          </div>
          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="name@example.com" required autoComplete="email" />
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••••" required autoComplete="new-password" />
          </div>
          <button className="button primary" type="submit" disabled={submitting}>
            {submitting ? 'Creating…' : 'Register'}
          </button>
        </form>
        {message && <p className="info-text">{message}</p>}
        <p className="form-footer">
          Back to <Link to="/">dashboard</Link>
        </p>
      </div>
    </div>
  );
}
