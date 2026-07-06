import React from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function UserProfile(){
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="page-shell">
        <section className="panel-card">
          <h2>Profile</h2>
          <p>Please log in to view your profile.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <section className="hero-card">
        <div>
          <p className="eyebrow">My Profile</p>
          <h1>{user.name}</h1>
          <p className="hero-copy">Quick overview of your account and role in the attendance system.</p>
        </div>
      </section>

      <section className="panel-card">
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Role:</strong> {user.role}</p>
        <p>Use the navigation menu to access recognition, history, and live attendance features.</p>
      </section>
    </div>
  );
}
