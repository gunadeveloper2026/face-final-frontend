import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login(){
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('Signing in...');
    try {
      await login(form);
      setMessage('Login successful. Redirecting...');
      navigate('/live');
    } catch (err) {
      setMessage(err.response?.data?.message || err.message || 'Login failed');
    }
  };

  return (
    <div className="form-page">
      <div className="form-card">
        <p className="eyebrow">Secure access</p>
        <h1>Employee Login</h1>
        <p>Use your credentials to access attendance tools.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="name@example.com" required />
          </div>
          <div className="form-field">
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="********" required />
          </div>
          <button className="button primary" type="submit">Sign In</button>
        </form>
        {message && <p className="info-text">{message}</p>}
      </div>
    </div>
  );
}
