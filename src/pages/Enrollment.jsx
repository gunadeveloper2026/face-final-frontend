import React, { useState } from 'react';
import { enrollFace } from '../services/auth';
import { useAuth } from '../contexts/AuthContext';

export default function Enrollment(){
  const { user } = useAuth();
  const [userId, setUserId] = useState('');
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');

  const handleFile = (event) => {
    const selected = event.target.files[0];
    setFile(selected || null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!userId || !file) {
      setMessage('Provide user ID and face image.');
      return;
    }
    setMessage('Uploading face image...');
    try {
      const res = await enrollFace(userId, file);
      setMessage(`Face enrolled for ${res.data.user.name}.`);
    } catch (err) {
      setMessage(err.response?.data?.error || err.message);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="panel-card">
        <h2>Admin Access Required</h2>
        <p>Only admins can enroll employee faces.</p>
      </div>
    );
  }

  return (
    <div className="form-page">
      <div className="form-card">
        <h1>Face Enrollment</h1>
        <p>Upload employee photo to enroll their face embedding.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label>User ID</label>
            <input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="Mongo user ID" />
          </div>
          <div className="form-field">
            <label>Face Image</label>
            <input type="file" accept="image/*" onChange={handleFile} />
          </div>
          <button className="button primary" type="submit">Enroll Face</button>
        </form>
        {message && <p className="info-text">{message}</p>}
      </div>
    </div>
  );
}
