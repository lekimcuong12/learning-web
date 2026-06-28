import React, { useState, useEffect } from 'react';

export default function Quiz({ slide, onVerify }) {
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [numValue, setNumValue] = useState("");
  const [status, setStatus] = useState("idle"); // idle, incorrect, correct, show-answer
  const [shake, setShake] = useState(false);

  // Support both old (quiz) and new (quizzes) format
  const quizzes = slide.quizzes || (slide.quiz ? [slide.quiz] : []);
  const q = quizzes[quizIndex];
  const totalQuizzes = quizzes.length;

  // Restore quiz progress when slide changes
  useEffect(() => {
    const savedIndexVal = localStorage.getItem('tm_quiz_index_' + slide.id);
    const isCompleted = localStorage.getItem('tm_quiz_completed_' + slide.id) === 'true';
    
    let savedIndex = savedIndexVal ? parseInt(savedIndexVal) : 0;
    
    if (isCompleted) {
      setQuizIndex(0);
    } else {
      if (savedIndex >= quizzes.length) {
        savedIndex = 0;
      }
      setQuizIndex(savedIndex);
    }
    
    setSelectedOption(null);
    setNumValue("");
    setStatus("idle");
    setShake(false);
  }, [slide.id]);

  // Pre-fill answers for already completed quiz questions
  useEffect(() => {
    const savedIndexVal = localStorage.getItem('tm_quiz_index_' + slide.id);
    const savedQuizIndex = savedIndexVal ? parseInt(savedIndexVal) : 0;
    const isCompleted = localStorage.getItem('tm_quiz_completed_' + slide.id) === 'true';

    if (isCompleted || quizIndex < savedQuizIndex) {
      const currentQ = quizzes[quizIndex];
      if (currentQ) {
        if (currentQ.options) {
          const correctIdx = currentQ.options.findIndex(opt => opt.isCorrect);
          setSelectedOption(correctIdx !== -1 ? correctIdx : null);
        } else if (currentQ.correctAnswer !== undefined) {
          setNumValue(currentQ.correctAnswer.toString());
        }
        setStatus("correct");
      }
    } else {
      setSelectedOption(null);
      setNumValue("");
      setStatus("idle");
    }
  }, [quizIndex, slide.id]);

  if (!q) return null;

  const isButtonDisabled = q.options
    ? selectedOption === null
    : numValue.trim() === "";

  const handleCheck = () => {
    if (status === "correct" || status === "show-answer") {
      // Move to next quiz question or finish
      const nextIndex = quizIndex + 1;
      if (nextIndex < totalQuizzes) {
        localStorage.setItem('tm_quiz_index_' + slide.id, nextIndex);
        setQuizIndex(nextIndex);
        setSelectedOption(null);
        setNumValue("");
        setStatus("idle");
        setShake(false);
        onVerify("retry"); // reset mascot speech
      } else {
        localStorage.setItem('tm_quiz_index_' + slide.id, totalQuizzes);
        localStorage.setItem('tm_quiz_completed_' + slide.id, 'true');
        onVerify("continue");
      }
      return;
    }

    let isCorrect = false;
    if (q.options) {
      isCorrect = q.options[selectedOption].isCorrect;
    } else {
      isCorrect = (parseInt(numValue.trim()) === q.correctAnswer);
    }

    if (isCorrect) {
      setStatus("correct");
      onVerify("correct", q.explanation);
    } else {
      setStatus("incorrect");
      setShake(true);
      onVerify("incorrect", q.explanation);
    }
  };

  const handleTryAgain = () => {
    setStatus("idle");
    setSelectedOption(null);
    setNumValue("");
    onVerify("retry");
  };

  const handleShowAnswer = () => {
    setStatus("show-answer");
    onVerify("show-answer-revealed");
  };

  const handleSkip = () => {
    const nextIndex = quizIndex + 1;
    if (nextIndex < totalQuizzes) {
      setQuizIndex(nextIndex);
      setSelectedOption(null);
      setNumValue("");
      setStatus("idle");
      setShake(false);
      onVerify("retry");
    } else {
      onVerify("skip");
    }
  };

  const getOptionClass = (idx) => {
    if (status === "idle") {
      return selectedOption === idx ? "selected" : "";
    }

    const isOptionCorrect = q.options[idx].isCorrect;
    const isSelected = selectedOption === idx;

    if (status === "correct" && isOptionCorrect) {
      return "option-correct";
    }

    if (status === "show-answer") {
      if (isOptionCorrect) return "option-correct";
      if (isSelected && !isOptionCorrect) return "option-incorrect";
    }

    if (status === "incorrect" && isSelected) {
      return "option-selected-wrong";
    }

    return "";
  };

  const continueLabel = quizIndex + 1 < totalQuizzes ? "Next Question" : "Continue";

  return (
    <div
      className={`quiz-box card border-secondary bg-dark text-white p-3 m-3 shadow ${shake ? 'shake' : ''}`}
      onAnimationEnd={() => setShake(false)}
    >
      {/* Quiz progress indicator */}
      {totalQuizzes > 1 && (
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600, letterSpacing: '0.5px' }}>
          Question {quizIndex + 1} / {totalQuizzes}
        </div>
      )}

      <div className="quiz-question mb-2 fs-6 fw-bold">{q.question}</div>

      {q.image && (
        <div className="quiz-image-container text-center mb-3">
          <img 
            src={q.image} 
            alt="Quiz Diagram" 
            style={{ 
              maxWidth: '100%', 
              maxHeight: '160px', 
              borderRadius: '8px', 
              border: '1px solid var(--border-color)',
              background: '#ffffff',
              padding: '6px'
            }} 
          />
        </div>
      )}

      <div className="quiz-options d-flex flex-column gap-2 mb-3">
        {q.options ? (
          q.options.map((opt, i) => (
            <button
              key={i}
              className={`quiz-option btn btn-outline-secondary w-100 text-start py-2 px-3 d-flex align-items-center gap-2 ${getOptionClass(i)}`}
              onClick={() => status === "idle" && setSelectedOption(i)}
              disabled={status !== "idle"}
            >
              {opt.text}
            </button>
          ))
        ) : (
          <div className="number-input-container d-flex gap-2 align-items-center">
            <input
              type="number"
              className="number-quiz-input form-control text-center text-white"
              style={{ width: '80px', fontSize: '1.1rem', fontWeight: 800, background: 'var(--bg-panel)', borderColor: 'var(--border-color)', padding: '0.4rem' }}
              value={numValue}
              onChange={(e) => status === "idle" && setNumValue(e.target.value)}
              disabled={status !== "idle"}
              placeholder="?"
            />
            <span className="text-secondary" style={{ fontSize: '0.8rem' }}>Type the integer value</span>
          </div>
        )}
      </div>

      {/* Explanation */}
      {(status === "correct" || status === "show-answer") && (
        <div className="explanation-box p-3 rounded mb-3 border border-success">
          <strong className="explanation-title">Explanation:</strong>
          <div className="explanation-text">{q.explanation}</div>
        </div>
      )}

      {/* Action buttons */}
      <div className="quiz-actions d-flex justify-content-between align-items-center">
        {status === "incorrect" ? (
          <div className="d-flex gap-2 w-100 justify-content-between">
            <button className="btn btn-outline-warning py-1.5 px-3 fs-7" onClick={handleTryAgain}>
              Try Again
            </button>
            <button className="btn btn-outline-info py-1.5 px-3 fs-7" onClick={handleShowAnswer}>
              Show Answer
            </button>
          </div>
        ) : (
          <button
            className="btn btn-primary py-1.5 px-3 fs-7 ms-auto"
            onClick={handleCheck}
            disabled={status === "idle" && isButtonDisabled}
          >
            {status === "idle" ? "Check Answer" : continueLabel}
          </button>
        )}
      </div>
    </div>
  );
}
