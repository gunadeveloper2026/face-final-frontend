import React, { useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001';

export default function ReactorLive(){
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('Connecting to live mode...');
  const [connected, setConnected] = useState(false);
  const videoRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('Webcam unavailable. Use a supported browser.');
      return;
    }

    navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } })
      .then((stream) => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }).catch(() => setStatus('Unable to access webcam.'));

    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'], reconnectionAttempts: 5, timeout: 10000 });
    socketRef.current = socket;
    socket.on('connect', () => {
      setConnected(true);
      setStatus(`Live connected (${socket.id})`);
    });
    socket.on('attendance:marked', (payload) => {
      setEvents((prev) => [payload.attendance, ...prev].slice(0, 20));
    });
    socket.on('disconnect', () => {
      setConnected(false);
      setStatus('Disconnected from live feed');
    });
    socket.on('connect_error', (err) => setStatus(`Socket error: ${err.message}`));

    return () => {
      socket.disconnect();
      if (videoRef.current?.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks();
        tracks.forEach((track) => track.stop());
      }
    };
  }, []);

  const recentEvents = useMemo(() => events.slice(0, 10), [events]);

  return (
    <div className="page-shell">
      <section className="hero-card">
        <div className="realtime-status">
          <div>
            <h2>Real-time Face Detection</h2>
            <p>{status}</p>
          </div>
          <span className="status-pill">{connected ? 'Online' : 'Offline'}</span>
        </div>
        <p>Watch the live webcam preview while attendance check-ins appear instantly.</p>
      </section>

      <div className="live-grid">
        <section className="video-panel">
          <video ref={videoRef} autoPlay muted playsInline />
        </section>

        <section className="panel-card">
          <h3>Recent attendance events</h3>
          <ul className="event-list">
            {recentEvents.length === 0 ? (
              <li className="event-item">No events received yet.</li>
            ) : recentEvents.map((ev) => (
              <li key={ev._id} className="event-item">
                <strong>{ev.user?.name || 'Unknown'}</strong>
                <span>{new Date(ev.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <p>Status: {ev.status}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
