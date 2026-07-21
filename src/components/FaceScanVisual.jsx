import React from 'react';

export default function FaceScanVisual({ connected = false }) {
  return (
    <div className={`face-scan-visual ${connected ? 'is-active' : ''}`}>
      <div className="face-scan-visual__glow" />
      <svg viewBox="0 0 320 360" fill="none" xmlns="http://www.w3.org/2000/svg" className="face-scan-visual__svg">
        <defs>
          <linearGradient id="scanGrad" x1="0" y1="0" x2="320" y2="360">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#a78bfa" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.8" />
          </linearGradient>
          <radialGradient id="faceGlow" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="160" cy="175" rx="110" ry="130" fill="url(#faceGlow)" />

        {/* Face outline */}
        <path
          d="M160 55 C115 55 82 95 82 155 C82 210 105 265 160 295 C215 265 238 210 238 155 C238 95 205 55 160 55Z"
          stroke="url(#scanGrad)"
          strokeWidth="2"
          strokeDasharray="8 6"
          fill="rgba(15,23,42,0.4)"
        />

        {/* Corner brackets */}
        <path d="M95 100 H75 V120" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        <path d="M225 100 H245 V120" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        <path d="M95 250 H75 V230" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        <path d="M225 250 H245 V230" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />

        {/* Feature points */}
        {[
          [130, 145], [190, 145], [160, 175], [140, 210], [180, 210],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="3" fill="#34d399" opacity="0.9">
            <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
          </circle>
        ))}

        {/* Scan line — CSS animated */}
        <line x1="70" x2="250" y1="120" y2="120" stroke="#22d3ee" strokeWidth="1.5" strokeOpacity="0.6" className="face-scan-line" />
      </svg>

      <div className="face-scan-visual__stats">
        <div className="scan-stat">
          <span className="scan-stat__label">Detection</span>
          <span className="scan-stat__value">Active</span>
        </div>
        <div className="scan-stat">
          <span className="scan-stat__label">Model</span>
          <span className="scan-stat__value">FaceNet</span>
        </div>
        <div className="scan-stat">
          <span className="scan-stat__label">Mode</span>
          <span className={`scan-stat__value ${connected ? 'text-live' : ''}`}>
            {connected ? 'Live' : 'Standby'}
          </span>
        </div>
      </div>
    </div>
  );
}
