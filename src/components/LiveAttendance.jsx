import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { recognizeFace, markAttendance } from '../services/auth'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001'
const AUTO_CAPTURE_INTERVAL = 4000
const RECOGNITION_COOLDOWN_MS = 15000

export default function LiveAttendance(){
  const [events, setEvents] = useState([])
  const [status, setStatus] = useState('Connecting to live events...')
  const [recognitionMessage, setRecognitionMessage] = useState('Waiting for a face...')
  const [currentUser, setCurrentUser] = useState(null)
  const [isLive, setIsLive] = useState(false)
  const [recognitionEnabled, setRecognitionEnabled] = useState(true)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const socketRef = useRef(null)
  const intervalRef = useRef(null)
  const cooldownRef = useRef({})

  const addEvent = useCallback((attendance) => {
    setEvents((prev) => [attendance, ...prev].slice(0, 50))
  }, [])

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] })
    socketRef.current = socket

    socket.on('connect', () => setStatus(`Connected to live events (${socket.id})`))
    socket.on('connect_error', (err) => setStatus(`Socket error: ${err.message}`))
    socket.on('attendance:marked', (payload) => addEvent(payload.attendance))
    socket.on('disconnect', () => setStatus('Disconnected from live events'))

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [addEvent])

  const captureImage = useCallback(async () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || video.readyState < 2) return null

    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.8)
    })
  }, [])

  const recognizeFrame = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return
    const blob = await captureImage()
    if (!blob) return

    try {
      setRecognitionMessage('Recognizing face...')
      const res = await recognizeFace(blob)
      const matchedUser = res.data?.user
      const matched = res.data?.ai?.matched

      if (matched && matchedUser) {
        setCurrentUser(matchedUser)
        setRecognitionMessage(`Matched ${matchedUser.name}. Marking attendance...`)

        const lastTime = cooldownRef.current[matchedUser._id] || 0
        if (Date.now() - lastTime > RECOGNITION_COOLDOWN_MS) {
          cooldownRef.current[matchedUser._id] = Date.now()
          await markAttendance(matchedUser._id, 'checkIn')
          setRecognitionMessage(`Attendance marked for ${matchedUser.name}`)
        } else {
          setRecognitionMessage(`Seen ${matchedUser.name} recently, waiting before re-marking.`)
        }
      } else {
        setCurrentUser(null)
        setRecognitionMessage('No face match found, keep camera visible.')
      }
    } catch (err) {
      setRecognitionMessage(err.response?.data?.error || err.message || 'Recognition failed')
    }
  }, [captureImage])

  useEffect(() => {
    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('Webcam unavailable. Use a supported browser.')
        return
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
        setIsLive(true)
      } catch (err) {
        setStatus('Unable to access webcam.')
      }
    }

    startCamera()

    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  useEffect(() => {
    if (!isLive || !recognitionEnabled) return
    intervalRef.current = window.setInterval(() => {
      recognizeFrame()
    }, AUTO_CAPTURE_INTERVAL)

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current)
    }
  }, [isLive, recognizeFrame, recognitionEnabled])

  const handleManualCheck = async () => {
    await recognizeFrame()
  }

  const recentEvents = useMemo(() => events.slice(0, 10), [events])

  return (
    <div className="page-shell">
      <section className="hero-card">
        <div className="realtime-status">
          <div>
            <h2>Live Attendance</h2>
            <p>{status}</p>
          </div>
          <span className="status-pill">{isLive ? 'Camera live' : 'Camera idle'}</span>
        </div>
        <p className="hero-copy">The system captures camera frames automatically and recognizes faces in realtime.</p>
      </section>

      <div className="live-grid">
        <section className="video-panel">
          <video ref={videoRef} autoPlay muted playsInline />
          <div className="video-overlay">
            <p>{recognitionMessage}</p>
            {currentUser && <strong>{currentUser.name}</strong>}
          </div>
        </section>

        <section className="panel-card">
          <div className="realtime-status">
            <div>
              <h3>Recent attendance events</h3>
              <p>Events are pushed the moment attendance is marked.</p>
            </div>
            <div style={{display: 'flex', gap: 8, alignItems: 'center'}}>
              <button className="button secondary" type="button" onClick={handleManualCheck}>Manual capture</button>
              <button
                className="button secondary"
                type="button"
                onClick={() => setRecognitionEnabled((s) => !s)}
              >
                Auto: {recognitionEnabled ? 'On' : 'Off'}
              </button>
            </div>
          </div>
          <ul className="event-list">
            {recentEvents.length === 0 ? (
              <li className="event-item">No live attendance yet.</li>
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
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  )
}
