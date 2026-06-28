import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Mascot from './components/Mascot';
import Quiz from './components/Quiz';
import Visualizer from './components/Visualizer';
import { lessonsData } from './data/lessons';

export default function App() {
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [unlockedLessons, setUnlockedLessons] = useState([1]);
  const [isFirstCompletion, setIsFirstCompletion] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isLightTheme, setIsLightTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem('tm_theme');
      return savedTheme === 'light';
    } catch (e) {
      return false;
    }
  });

  // Apply theme class to body
  useEffect(() => {
    try {
      if (isLightTheme) {
        document.body.classList.add('light-theme');
      } else {
        document.body.classList.remove('light-theme');
      }
    } catch (e) {
      console.error(e);
    }
  }, [isLightTheme]);

  const toggleTheme = () => {
    setIsLightTheme(prev => {
      const next = !prev;
      try {
        localStorage.setItem('tm_theme', next ? 'light' : 'dark');
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  // Layout routing state
  const [currentLesson, setCurrentLesson] = useState(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  // Workspace mode: 'learn' (theory + full screen visual) or 'quiz' (theory + visual & quiz split)
  const [workspaceMode, setWorkspaceMode] = useState('learn');
  const [speechState, setSpeechState] = useState('idle');

  // Background particles canvas ref
  const particlesCanvasRef = useRef(null);

  // --- LOCAL STORAGE STATE HANDLING ---
  useEffect(() => {
    try {
      const savedXp = localStorage.getItem('tm_xp');
      const savedStreak = localStorage.getItem('tm_streak');
      const savedUnlock = localStorage.getItem('tm_unlocked');
      const savedSound = localStorage.getItem('tm_sound');
      const lastCompletedDate = localStorage.getItem('tm_last_completed');

      if (savedXp) setXp(parseInt(savedXp));
      if (savedStreak) setStreak(parseInt(savedStreak));
      if (savedUnlock) setUnlockedLessons(JSON.parse(savedUnlock));
      if (savedSound) setSoundEnabled(savedSound === 'true');

      // Streak check
      if (lastCompletedDate) {
        const lastDate = new Date(lastCompletedDate);
        const today = new Date();
        const diffTime = Math.abs(today - lastDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays > 2) {
          setStreak(0);
        }
      }
    } catch (e) {
      console.error("Local storage error.", e);
    }
  }, []);

  const saveState = (newXp, newStreak, newUnlock, newSound) => {
    try {
      localStorage.setItem('tm_xp', newXp);
      localStorage.setItem('tm_streak', newStreak);
      localStorage.setItem('tm_unlocked', JSON.stringify(newUnlock));
      localStorage.setItem('tm_sound', newSound);
    } catch (e) {
      console.error("Save state error.", e);
    }
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all progress, streak, and XP?")) {
      localStorage.clear();
      setXp(0);
      setStreak(0);
      setUnlockedLessons([1]);
      setSoundEnabled(true);
      setCurrentLesson(null);
      setSpeechState('idle');
      setWorkspaceMode('learn');
      playAppSound('success');
    }
  };

  // --- AUDIO SYNTHESIS FX ---
  const playAppSound = (type) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'success') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        osc.frequency.exponentialRampToValueAtTime(784, audioCtx.currentTime + 0.08); // G5
        osc.frequency.exponentialRampToValueAtTime(1046.5, audioCtx.currentTime + 0.16); // C6
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(60, audioCtx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      } else if (type === 'fanfare') {
        const notes = [261.63, 329.63, 392.00, 523.25];
        notes.forEach((freq, idx) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.connect(g);
          g.connect(audioCtx.destination);
          o.type = 'triangle';
          o.frequency.setValueAtTime(freq, audioCtx.currentTime + idx * 0.08);
          g.gain.setValueAtTime(0.08, audioCtx.currentTime + idx * 0.08);
          g.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + idx * 0.08 + 0.35);
          o.start(audioCtx.currentTime + idx * 0.08);
          o.stop(audioCtx.currentTime + idx * 0.08 + 0.4);
        });
      }
    } catch (e) {
      console.warn("Synth audio blocked.", e);
    }
  };

  // --- BACKGROUND PARTICLES MOUNT EFFECT ---
  useEffect(() => {
    const canvas = particlesCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    const count = 40;
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2 + 1,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4
      });
    }

    const anim = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(99, 102, 241, 0.1)';
      
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.strokeStyle = 'rgba(99, 102, 241, 0.025)';
      ctx.lineWidth = 1;
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(anim);
    };

    anim();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  // Set visual mode back to learn and save slide index when switching slides
  useEffect(() => {
    setWorkspaceMode('learn');
    if (currentLesson) {
      localStorage.setItem('tm_slide_index_' + currentLesson.id, currentSlideIndex);
    }
  }, [currentSlideIndex, currentLesson]);

  // --- ACTIONS ---
  const handleVerify = (actionType, desc = "") => {
    if (actionType === "correct") {
      playAppSound('success');
      setSpeechState('correct');
      
      const newXp = xp + 10;
      setXp(newXp);
      saveState(newXp, streak, unlockedLessons, soundEnabled);
    } 
    
    else if (actionType === "incorrect") {
      playAppSound('error');
      setSpeechState('incorrect');
      const newXp = Math.max(0, xp - 5);
      setXp(newXp);
      saveState(newXp, streak, unlockedLessons, soundEnabled);
    } 
    
    else if (actionType === "retry") {
      setSpeechState('idle');
    }

    else if (actionType === "show-answer-revealed") {
      setSpeechState('correct');
    }
    
    else if (actionType === "continue" || actionType === "skip") {
      setSpeechState('idle');
      setWorkspaceMode('learn');
      
      const nextIndex = currentSlideIndex + 1;
      if (nextIndex < currentLesson.slides.length) {
        setCurrentSlideIndex(nextIndex);
      } else {
        // Complete Lesson
        const nextId = currentLesson.id + 1;
        const alreadyCompleted = unlockedLessons.includes(nextId);
        
        let newUnlock = [...unlockedLessons];
        if (!newUnlock.includes(nextId)) {
          newUnlock.push(nextId);
        }
        
        if (!alreadyCompleted) {
          const newXp = xp + 50;
          const newStreak = streak + 1;
          setXp(newXp);
          setStreak(newStreak);
          setUnlockedLessons(newUnlock);
          localStorage.setItem('tm_last_completed', new Date().toISOString());
          saveState(newXp, newStreak, newUnlock, soundEnabled);
          playAppSound('fanfare');
        } else {
          setUnlockedLessons(newUnlock);
          saveState(xp, streak, newUnlock, soundEnabled);
          playAppSound('success');
        }
        
        // Show congrats modal
        setCurrentSlideIndex(currentLesson.slides.length);
      }
    }
  };

  const handleBack = () => {
    if (workspaceMode === 'quiz') {
      setWorkspaceMode('learn');
      setSpeechState('idle');
    } else if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1);
    }
  };

  const handleLessonStart = (lesson) => {
    setCurrentLesson(lesson);
    const isCompleted = unlockedLessons.includes(lesson.id + 1);
    setIsFirstCompletion(!isCompleted);
    
    let savedSlide = 0;
    if (!isCompleted) {
      savedSlide = parseInt(localStorage.getItem('tm_slide_index_' + lesson.id) || '0');
      if (savedSlide >= lesson.slides.length) {
        savedSlide = 0;
      }
    }
    setCurrentSlideIndex(savedSlide);
    setSpeechState('idle');
    setWorkspaceMode('learn');
  };

  const exitLesson = () => {
    setCurrentLesson(null);
    setCurrentSlideIndex(0);
    setSpeechState('idle');
    setWorkspaceMode('learn');
  };

  // Helper variables
  const isLessonMode = currentLesson !== null;
  const isSlideActive = isLessonMode && currentSlideIndex < currentLesson.slides.length;
  const currentSlide = isSlideActive ? currentLesson.slides[currentSlideIndex] : null;
  const showCongrats = isLessonMode && currentSlideIndex >= currentLesson.slides.length;

  return (
    <>
      {/* Background Particles Canvas */}
      <canvas ref={particlesCanvasRef} className="particles-bg" />

      {/* Header bar */}
      <Header 
        xp={xp}
        streak={streak}
        soundEnabled={soundEnabled}
        setSoundEnabled={(val) => {
          setSoundEnabled(val);
          saveState(xp, streak, unlockedLessons, val);
        }}
        isLightTheme={isLightTheme}
        onThemeToggle={toggleTheme}
        onReset={handleReset}
        onLogoClick={exitLesson}
      />

      {/* Primary Workspace Routes */}
      {!isLessonMode ? (
        <Dashboard 
          lessons={lessonsData}
          unlockedLessons={unlockedLessons}
          xp={xp}
          onLessonStart={handleLessonStart}
        />
      ) : (
        <div className="lesson-container position-relative d-flex w-100 flex-column flex-lg-row">
          <button className="back-to-dashboard" onClick={exitLesson}>
            <svg style={{ width: '16px', height: '16px', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
            </svg>
            Dashboard
          </button>

          {/* Left panel: Mascot, theory slide text */}
          <section className="pane-left d-flex flex-column justify-content-between">
            <div>
              <Mascot speechState={speechState} />
              {currentSlide && (
                <>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {currentLesson.title.split(':')[0]}
                  </div>
                  <h2 className="slide-title mb-3 fs-3">{currentSlide.title}</h2>
                  <div className="slide-body fs-6 mb-4" dangerouslySetInnerHTML={{ __html: currentSlide.content }} />
                </>
              )}
            </div>

            {/* Navigation buttons at the bottom of the Left Panel */}
            {currentSlide && (
              <div className="mt-3">
                {workspaceMode === 'learn' ? (
                  <div className="d-flex gap-2">
                    {currentSlideIndex > 0 && (
                      <button 
                        className="btn btn-outline-secondary px-3 py-2.5 fs-6 fw-bold"
                        onClick={handleBack}
                        style={{ flex: '0 0 auto', borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
                      >
                        ← Back
                      </button>
                    )}
                    {(currentSlide.quiz || (currentSlide.quizzes && currentSlide.quizzes.length > 0)) ? (
                      <button 
                        className="btn btn-primary px-4 py-2.5 w-100 fs-6 fw-bold"
                        style={{ flex: 1 }}
                        onClick={() => setWorkspaceMode('quiz')}
                      >
                        Next: Practice Quiz →
                      </button>
                    ) : (
                      <button 
                        className="btn btn-primary px-4 py-2.5 w-100 fs-6 fw-bold"
                        style={{ flex: 1 }}
                        onClick={() => handleVerify("continue")}
                      >
                        Next Slide →
                      </button>
                    )}
                  </div>
                ) : (
                  <div>
                    <button 
                      className="btn btn-outline-secondary px-4 py-2.5 w-100 fs-6 fw-bold"
                      onClick={handleBack}
                      style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
                    >
                      ← Back to Theory
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Right panel: Graphic visualizer OR quiz layout */}
          <section className="pane-right d-flex flex-column">
            {currentSlide && (
              <>
                {/* Visualizer occupies 100% in learn mode */}
                {workspaceMode === 'learn' ? (
                  <div 
                    className="visualizer-container-split" 
                    style={{ 
                      height: '100%', 
                      width: '100%', 
                      position: 'relative'
                    }}
                  >
                    <Visualizer visualType={currentSlide.visualType} soundEnabled={soundEnabled} />
                  </div>
                ) : (
                  /* Quiz occupies 100% in quiz mode and is centered */
                  <div 
                    className="quiz-container-split"
                    style={{ 
                      height: '100%', 
                      width: '100%', 
                      overflowY: 'auto',
                      background: 'rgba(9, 12, 21, 0.6)',
                      animation: 'slide-up-quiz 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <div style={{ width: '100%', maxWidth: '600px' }}>
                      <Quiz 
                        slide={currentSlide}
                        onVerify={handleVerify}
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}

      {/* Congrats Complete overlay modal */}
      {showCongrats && (
        <div className="congrats-overlay show">
          <div className="congrats-modal glass-panel p-5 text-center d-flex flex-column align-items-center">
            <div className="congrats-trophy mb-3">🏆</div>
            <h2 className="congrats-title text-warning mb-2 fs-2">Lesson Completed!</h2>
            <p className="congrats-subtitle text-secondary mb-4">You have successfully mastered this section! Keep going to complete the entire Tree Structures curriculum.</p>
            
            <div className="congrats-rewards d-flex gap-3 mb-4">
              <div className="reward-card xp p-3 rounded text-center">
                <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>XP Gained</div>
                <div className="reward-val">{isFirstCompletion ? "+50 XP" : "+0 XP (Claimed)"}</div>
              </div>
              <div className="reward-card streak p-3 rounded text-center">
                <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Streak</div>
                <div className="reward-val">{isFirstCompletion ? "+1 day" : "+0 days"}</div>
              </div>
            </div>

            <button className="btn btn-primary px-4 py-2 w-100 fs-5 fw-bold" onClick={exitLesson}>
              Continue to Dashboard
            </button>
          </div>
        </div>
      )}
    </>
  );
}
