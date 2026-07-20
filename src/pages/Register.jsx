import React, { useState } from 'react';
import { register as registerUser } from '../services/auth';

export default function Register(){
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('Creating account...');
    try {
      const res = await registerUser(form);
      setMessage(`Created ${res.data.user.name}. You can now enroll face.`);
    } catch (err) {
      setMessage(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="form-page">
      <div className="form-card">
        <p className="eyebrow">Admin onboarding</p>
        <h1>Create Employee Account</h1>
        <p>Register a new employee account before face enrollment.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label>Name</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Jane Doe" required />
          </div>
          <div className="form-field">
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="name@example.com" required />
          </div>
          <div className="form-field">
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••••" required />
          </div>
          <button className="button primary" type="submit">Register</button>
        </form>
        {message && <p className="info-text">{message}</p>}
      </div>
    </div>
  );
}
