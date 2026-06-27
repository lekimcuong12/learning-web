import React from 'react';

export default function Header({ xp, streak, soundEnabled, setSoundEnabled, onReset, onLogoClick }) {
  return (
    <header className="glass-panel d-flex align-items-center justify-content-between px-4 py-2 border-bottom">
      {/* Logo */}
      <div className="logo-container d-flex align-items-center gap-2" onClick={onLogoClick}>
        <div className="logo-icon d-flex align-items-center justify-content-center fw-bold">T</div>
        <div className="logo-text fw-bold">TreeMaster</div>
      </div>
      
      {/* Stats Board */}
      <div className="stats-container d-flex align-items-center gap-3">
        {/* Sound toggle button */}
        <button 
          className="sound-toggle-btn btn btn-link p-2" 
          onClick={() => setSoundEnabled(!soundEnabled)}
          title="Toggle Sound Effects"
        >
          {soundEnabled ? (
            <svg style={{ width: '18px', height: '18px', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
            </svg>
          ) : (
            <svg style={{ width: '18px', height: '18px', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.21.05-.42.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
            </svg>
          )}
        </button>

        {/* Streak */}
        <div className="stat-badge streak-badge" title="Daily streak tracker">
          <svg style={{ width: '18px', height: '18px', fill: 'currentColor' }} viewBox="0 0 24 24">
            <path d="M17.55 11.2C16 9.7 16.1 7.4 16.2 5.6c0-1.7-1-3.2-2.6-3.8-1.7-.7-3.6-.1-4.7 1.3L4.2 9.6c-2.3 2.8-2 6.9.7 9.3 2.7 2.4 6.9 2.1 9.2-.7l3.8-4.7c1.1-1.3.8-3.4-.4-4.3zM12 18c-2.2 0-4-1.8-4-4s4-5 4-5 4 2.8 4 5-1.8 4-4 4z"/>
          </svg>
          <span>{streak} day streak</span>
        </div>

        {/* XP */}
        <div className="stat-badge xp-badge" title="Your Experience Points">
          <svg style={{ width: '18px', height: '18px', fill: 'currentColor' }} viewBox="0 0 24 24">
            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27z"/>
          </svg>
          <span>{xp} XP</span>
        </div>

        <button className="btn-reset" onClick={onReset}>Reset</button>
      </div>
    </header>
  );
}
