import React from 'react';

export default function Dashboard({ lessons, unlockedLessons, xp, onLessonStart }) {
  // Leaderboard ranking logic
  const getRank = () => {
    if (xp >= 340) return { num: "1 🏆", text: "1st" };
    if (xp >= 180) return { num: "2 🥈", text: "2nd" };
    return { num: "3", text: "3rd" };
  };

  return (
    <main id="dashboard-view" className="dashboard-container py-4">
      {/* Hero Banner */}
      <div className="dashboard-hero glass-panel p-4 mb-4 d-flex align-items-center gap-4">
        <div className="hero-avatar">🌲</div>
        <div className="hero-content">
          <h1 className="fw-bold">Tree Structures in Discrete Math</h1>
          <p className="mb-0">Master node relationships, tree properties, DFS traversals, and syntax expression trees through premium interactive visual animations and gamified quizzes.</p>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="dashboard-workspace-grid">
        {/* Snake Map */}
        <div className="map-container" id="dashboard-map">
          {lessons.map((l, index) => {
            const isCompleted = xp > 0 && unlockedLessons.includes(l.id + 1);
            const isUnlocked = unlockedLessons.includes(l.id);
            let statusClass = 'locked';

            if (isCompleted) statusClass = 'completed';
            else if (isUnlocked) statusClass = 'unlocked';

            return (
              <div key={l.id} className="course-node-wrapper">
                <div 
                  className={`course-node ${statusClass}`}
                  id={`node-lesson-${l.id}`}
                  onClick={() => isUnlocked ? onLessonStart(l) : alert("This lesson is locked. Complete the previous lesson to unlock!")}
                >
                  {statusClass === 'locked' ? (
                    <svg className="lock-icon" viewBox="0 0 24 24">
                      <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                    </svg>
                  ) : (
                    <span className="course-node-num">{l.id}</span>
                  )}
                  <div className="node-tooltip">{l.title.split(':')[0]}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sidebar panels */}
        <div className="sidebar-panel glass-panel p-4 d-flex flex-column gap-4">
          {/* Quests section */}
          <div className="sidebar-section">
            <h3 className="fw-bold mb-3 pb-2 border-bottom text-white fs-5">🎯 Daily Quests</h3>
            <div className="quest-item d-flex align-items-center gap-3 p-3 border rounded mb-2">
              <span className="quest-bullet">✓</span>
              <div className="quest-details">
                <strong className="text-white">Initiation</strong>
                <span className="text-muted d-block" style={{ fontSize: '0.75rem' }}>Start your first lesson</span>
              </div>
            </div>
            <div className={`quest-item d-flex align-items-center gap-3 p-3 border rounded ${xp < 50 ? 'locked opacity-50' : ''}`}>
              <span className="quest-bullet">{xp >= 50 ? '✓' : '○'}</span>
              <div className="quest-details">
                <strong className="text-white">Perfect Traversal</strong>
                <span className="text-muted d-block" style={{ fontSize: '0.75rem' }}>Achieve 50 XP to unlock</span>
              </div>
            </div>
          </div>

          {/* Leaderboard section */}
          <div className="sidebar-section">
            <h3 className="fw-bold mb-3 pb-2 border-bottom text-white fs-5">🏆 Leaderboard</h3>
            <div className="leaderboard-item top-rank d-flex align-items-center gap-3 p-2 rounded mb-2" style={{ background: 'rgba(251, 191, 36, 0.08)', border: '1px solid rgba(251, 191, 36, 0.15)' }}>
              <span className="rank fw-bold text-warning">1 🏆</span>
              <span className="rank-name flex-grow-1 text-white">BinaryNinja 🐉</span>
              <span className="rank-xp text-info fw-bold">340 XP</span>
            </div>
            <div className="leaderboard-item d-flex align-items-center gap-3 p-2 rounded mb-2" style={{ background: xp >= 180 ? 'rgba(99, 102, 241, 0.1)' : 'transparent', border: xp >= 180 ? '1px solid rgba(99, 102, 241, 0.25)' : 'none' }}>
              <span className="rank fw-bold text-muted">{xp >= 340 ? '2' : '2'}</span>
              <span className="rank-name flex-grow-1 text-white">GraphExplorer 🧭</span>
              <span className="rank-xp text-info fw-bold">180 XP</span>
            </div>
            <div className="leaderboard-item active-user d-flex align-items-center gap-3 p-2 rounded" style={{ background: xp < 180 ? 'rgba(99, 102, 241, 0.1)' : 'transparent', border: xp < 180 ? '1px solid rgba(99, 102, 241, 0.25)' : 'none' }}>
              <span className="rank fw-bold text-muted" style={{ color: 'var(--color-primary)' }}>{getRank().num}</span>
              <span className="rank-name flex-grow-1 fw-bold text-white">You (Student)</span>
              <span className="rank-xp text-info fw-bold">{xp} XP</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
