import React, { useState } from 'react';
import { recognizeFace, markAttendance } from '../services/auth';

export default function Recognition(){
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const [attendanceMessage, setAttendanceMessage] = useState('');

  const handleFile = (event) => {
    setFile(event.target.files[0] || null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file) {
      setMessage('Please select a photo to recognize.');
      return;
    }
    setMessage('Recognizing face...');
    setAttendanceMessage('');
    try {
      const res = await recognizeFace(file);
      setResult(res.data);
      setMessage(res.data.error ? res.data.error : 'Recognition completed.');
    } catch (err) {
      setResult(null);
      setMessage(err.response?.data?.error || err.message);
    }
  };

  const handleAttendance = async (userId) => {
    setAttendanceMessage('Marking attendance...');
    try {
      const res = await markAttendance(userId, 'checkIn');
      setAttendanceMessage(`Attendance marked for ${res.data.attendance.user.name}.`);
    } catch (err) {
      setAttendanceMessage(err.response?.data?.error || err.message);
    }
  };

  const matchedUser = result?.user;
  const recognized = result?.ai?.matched;
  const best = result?.ai?.best;

  return (
    <div className="form-page">
      <div className="form-card">
        <h1>Live Face Recognition</h1>
        <p>Upload a photo and match it against enrolled users.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label>Photo</label>
            <input type="file" accept="image/*" onChange={handleFile} />
          </div>
          <button className="button primary" type="submit">Recognize</button>
        </form>
        {message && <p className="info-text">{message}</p>}
        {result && !result.error && (
          <div className="panel-card">
            <h2>Recognition Result</h2>
            <p><strong>Status:</strong> {recognized ? 'Matched' : 'No match'}</p>
            {best && (
              <p><strong>Best score:</strong> {best.distance.toFixed(4)}</p>
            )}
            {matchedUser ? (
              <>
                <p><strong>User:</strong> {matchedUser.name}</p>
                <p><strong>Email:</strong> {matchedUser.email}</p>
                <button className="button primary" type="button" onClick={() => handleAttendance(matchedUser._id)}>
                  Mark Check-in
                </button>
                {attendanceMessage && <p className="info-text">{attendanceMessage}</p>}
              </>
            ) : (
              <p>No enrolled user matched the photo.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
