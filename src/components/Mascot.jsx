import React, { useEffect, useState, useRef } from 'react';

export default function Mascot({ speechState }) {
  const [speechText, setSpeechText] = useState("Let's master tree structures today!");
  const [popTrigger, setPopTrigger] = useState(0);
  const pupilLeftRef = useRef(null);
  const pupilRightRef = useRef(null);

  // Reaction phrases
  const phrases = {
    idle: [
      "Let's master Discrete Mathematics together!",
      "Did you know? Trees are cycle-free connected graphs!",
      "I love Binary Search Trees! They are incredibly fast.",
      "Hover over terms to highlight parts of the tree on the right!",
      "DFS and BFS are two amazing ways to explore tree nodes.",
      "Ready for another question? Take your time!"
    ],
    correct: [
      "Spot on! Brilliant explanation.",
      "Correct! You're a true math wizard.",
      "Exactly right! Excellent logic.",
      "Yes! Your neural networks are fully optimized."
    ],
    incorrect: [
      "Oh, not quite! Let's review the rule.",
      "Ah! A minor slip-up. Try again!",
      "Incorrect. Take a close look at the tree features."
    ],
    depleted: [
      "Oh dear, we ran out of lives! Let's review our materials."
    ]
  };

  useEffect(() => {
    const list = phrases[speechState] || phrases.idle;
    const randomText = list[Math.floor(Math.random() * list.length)];
    setSpeechText(randomText);
    // Retrigger pop animation
    setPopTrigger(prev => prev + 1);
  }, [speechState]);

  // Eye tracking mouse listener
  useEffect(() => {
    const handleMouseMove = (e) => {
      const pL = pupilLeftRef.current;
      const pR = pupilRightRef.current;
      if (!pL || !pR) return;

      const calcOffset = (el) => {
        const rect = el.getBoundingClientRect();
        const pCenterX = rect.left + rect.width / 2;
        const pCenterY = rect.top + rect.height / 2;

        const dx = e.clientX - pCenterX;
        const dy = e.clientY - pCenterY;
        const dist = Math.hypot(dx, dy);

        const maxOffset = 3.5;
        const ratio = Math.min(maxOffset, dist * 0.05) / (dist || 1);
        
        return {
          x: dx * ratio,
          y: dy * ratio
        };
      };

      const offL = calcOffset(pL);
      const offR = calcOffset(pR);

      pL.style.transform = `translate(${offL.x}px, ${offL.y}px)`;
      pR.style.transform = `translate(${offR.x}px, ${offR.y}px)`;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="mascot-wrapper d-flex flex-column align-items-center mb-4">
      {/* Speech bubble */}
      <div 
        key={popTrigger} 
        className="mascot-bubble"
        style={{ animation: 'pop-bubble 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards' }}
      >
        {speechText}
      </div>

      <div className="mascot-body-wrap" style={{ width: '85px', height: '85px' }}>
        <svg className="mascot-svg w-100 h-100" viewBox="0 0 100 100">
          {/* Feet */}
          <ellipse cx="40" cy="92" rx="6" ry="3" fill="#f59e0b" />
          <ellipse cx="60" cy="92" rx="6" ry="3" fill="#f59e0b" />
          
          {/* Body */}
          <path d="M 50 15 C 25 15 25 80 50 90 C 75 80 75 15 50 15 Z" fill="#6366f1" />
          <path d="M 50 30 C 35 30 35 75 50 85 C 65 75 65 30 50 30 Z" fill="#e0e7ff" opacity="0.85" />
          
          {/* Wings */}
          <path className="wing-left" d="M 27 45 C 15 50 15 70 27 75 Z" fill="#4f46e5" />
          <path className="wing-right" d="M 73 45 C 85 50 85 70 73 75 Z" fill="#4f46e5" />
          
          {/* Eyes */}
          <circle cx="38" cy="40" r="11" fill="white" />
          <circle cx="62" cy="40" r="11" fill="white" />
          
          {/* Pupils */}
          <circle ref={pupilLeftRef} cx="38" cy="40" r="5" fill="#1e1b4b" style={{ transformOrigin: '38px 40px' }} />
          <circle ref={pupilRightRef} cx="62" cy="40" r="5" fill="#1e1b4b" style={{ transformOrigin: '62px 40px' }} />
          
          <ellipse cx="36" cy="38" rx="2" ry="2" fill="white" />
          <ellipse cx="60" cy="38" rx="2" ry="2" fill="white" />
          
          {/* Beak */}
          <polygon points="50,45 46,53 54,53" fill="#f59e0b" />
          
          {/* Graduation Cap */}
          <polygon points="50,5 30,12 50,19 70,12" fill="#1e1b4b" />
          <rect x="47" y="12" width="6" height="5" fill="#1e1b4b" />
          <line x1="70" y1="12" x2="73" y2="28" stroke="#fbbf24" stroke-width="2" />
          <circle cx="73" cy="28" r="2.5" fill="#fbbf24" />
        </svg>
      </div>
    </div>
  );
}
