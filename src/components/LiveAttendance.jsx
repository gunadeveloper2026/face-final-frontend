import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Radio, Scan, UserCheck } from 'lucide-react';
import { io } from 'socket.io-client';
import { recognizeFace, markAttendance } from '../services/auth';
import { socketURL } from '../services/api';

const AUTO_CAPTURE_INTERVAL = 4000;
const RECOGNITION_COOLDOWN_MS = 15000;

export default function LiveAttendance() {
  const [events, setEvents] = useState([]);
  const [connected, setConnected] = useState(false);
  const [recognitionMessage, setRecognitionMessage] = useState('Waiting for a face…');
  const [currentUser, setCurrentUser] = useState(null);
  const [isLive, setIsLive] = useState(false);
  const [recognitionEnabled, setRecognitionEnabled] = useState(true);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  const intervalRef = useRef(null);
  const cooldownRef = useRef({});

  const addEvent = useCallback((attendance) => {
    setEvents((prev) => [attendance, ...prev].slice(0, 50));
  }, []);

  useEffect(() => {
    const socket = io(socketURL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('connect_error', () => setConnected(false));
    socket.on('attendance:marked', (payload) => addEvent(payload.attendance));
    socket.on('disconnect', () => setConnected(false));

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [addEvent]);

  const captureImage = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return null;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.8);
    });
  }, []);

  const recognizeFrame = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || scanning) return;
    const blob = await captureImage();
    if (!blob) return;

    setScanning(true);
    try {
      setRecognitionMessage('Recognizing face…');
      const res = await recognizeFace(blob);
      const matchedUser = res.data?.user;
      const matched = res.data?.ai?.matched;

      if (matched && matchedUser) {
        setCurrentUser(matchedUser);
        setRecognitionMessage(`Matched ${matchedUser.name}. Marking attendance…`);

        const lastTime = cooldownRef.current[matchedUser._id] || 0;
        if (Date.now() - lastTime > RECOGNITION_COOLDOWN_MS) {
          cooldownRef.current[matchedUser._id] = Date.now();
          await markAttendance(matchedUser._id, 'checkIn');
          setRecognitionMessage(`Attendance marked for ${matchedUser.name}`);
        } else {
          setRecognitionMessage(`Seen ${matchedUser.name} recently — waiting before re-marking.`);
        }
      } else {
        setCurrentUser(null);
        setRecognitionMessage('No match found — keep your face visible.');
      }
    } catch (err) {
      setRecognitionMessage(err.response?.data?.error || err.message || 'Recognition failed');
    } finally {
      setScanning(false);
    }
  }, [captureImage, scanning]);

  useEffect(() => {
    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) return;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setIsLive(true);
      } catch {
        setRecognitionMessage('Unable to access webcam.');
      }
    };

    startCamera();

    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (!isLive || !recognitionEnabled) return;
    intervalRef.current = window.setInterval(() => {
      recognizeFrame();
    }, AUTO_CAPTURE_INTERVAL);

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [isLive, recognizeFrame, recognitionEnabled]);

  const recentEvents = useMemo(() => events.slice(0, 10), [events]);

  return (
    <div className="page-shell">
        <section className="hero-card live-hero">
        <div className="realtime-status">
          <div>
            <p className="eyebrow">Live recognition</p>
            <h2 className="gradient-heading" style={{ fontSize: '1.8rem' }}>Realtime attendance feed</h2>
            <p className="hero-copy">Camera frames are captured automatically and matched against enrolled faces.</p>
          </div>
          <div className="live-badges">
            <span className={`status-pill ${isLive ? 'live-pill' : ''}`}>
              <Camera size={15} />
              {isLive ? 'Camera live' : 'Camera idle'}
            </span>
            <span className={`status-pill ${connected ? 'live-pill' : ''}`}>
              <Radio size={15} />
              {connected ? 'Stream connected' : 'Reconnecting…'}
            </span>
          </div>
        </div>
      </section>

      <div className="live-grid">
        <section className={`video-panel ${isLive ? 'is-live' : ''}`}>
          <video ref={videoRef} autoPlay muted playsInline />
          {scanning && <div className="scan-line" />}
          <div className="video-overlay">
            <div className="overlay-status">
              <Scan size={16} />
              <p>{recognitionMessage}</p>
            </div>
            {currentUser && (
              <div className="overlay-user">
                <UserCheck size={18} />
                <strong>{currentUser.name}</strong>
              </div>
            )}
          </div>
        </section>

        <section className="panel-card activity-panel">
          <div className="panel-head">
            <div>
              <p className="eyebrow">Events</p>
              <h3>Recent check-ins</h3>
            </div>
            <div className="live-controls">
              <button className="button secondary refresh-btn" type="button" onClick={recognizeFrame} disabled={scanning}>
                <Scan size={15} />
                Capture now
              </button>
              <button
                className={`button ${recognitionEnabled ? 'primary' : 'secondary'} refresh-btn`}
                type="button"
                onClick={() => setRecognitionEnabled((s) => !s)}
              >
                Auto: {recognitionEnabled ? 'On' : 'Off'}
              </button>
            </div>
          </div>

          <ul className="activity-feed live-event-feed">
            <AnimatePresence initial={false}>
              {recentEvents.length === 0 ? (
                <li className="activity-item empty">
                  <p>No live attendance yet.</p>
                  <span>Events appear here the moment someone checks in.</span>
                </li>
              ) : (
                recentEvents.map((ev) => (
                  <motion.li
                    key={ev._id}
                    className="activity-item"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    layout
                  >
                    <div className="activity-avatar">
                      {(ev.user?.name || '?').charAt(0).toUpperCase()}
                    </div>
                    <div className="activity-body">
                      <strong>{ev.user?.name || 'Unknown'}</strong>
                      <span>
                        {new Date(ev.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {' · '}
                        <em className={`status-tag ${ev.status}`}>{ev.status}</em>
                      </span>
                    </div>
                  </motion.li>
                ))
              )}
            </AnimatePresence>
          </ul>
        </section>
      </div>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}
