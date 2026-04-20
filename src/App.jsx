import { useState, useEffect } from 'react';
import { generators } from './equations';
import './App.css';

const LEVELS = [
  { label: 'Level 1', desc: 'Solve for x' },
  { label: 'Level 2', desc: 'Variables on both sides' },
  { label: 'Level 3', desc: 'Distributive property' },
  { label: 'Level 4', desc: 'Fractions' },
];

function newEquation(levelIdx) {
  return generators[levelIdx]();
}

export default function App() {
  const [screen, setScreen] = useState('home');
  const [levelIdx, setLevelIdx] = useState(0);
  const [scores, setScores] = useState([0, 0, 0, 0]);
  const [eq, setEq] = useState(null);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [showSteps, setShowSteps] = useState(false);
  const [streak, setStreak] = useState(0);

  function startLevel(idx) {
    setLevelIdx(idx);
    setEq(newEquation(idx));
    setInput('');
    setFeedback(null);
    setShowSteps(false);
    setScreen('play');
  }

  function nextQuestion() {
    setEq(newEquation(levelIdx));
    setInput('');
    setFeedback(null);
    setShowSteps(false);
  }

  function checkAnswer() {
    if (!input.trim() || !eq) return;
    const parsed = parseFloat(input.trim());
    const correct = Math.abs(parsed - eq.answer) < 0.001;
    setFeedback(correct ? 'correct' : 'wrong');
    if (correct) {
      setScores(s => s.map((v, i) => i === levelIdx ? v + 1 : v));
      setStreak(n => n + 1);
    } else {
      setStreak(0);
    }
  }

  function handleKey(k) {
    if (feedback) return;
    if (k === 'DEL') {
      setInput(s => s.slice(0, -1));
    } else if (k === '-') {
      setInput(s => s.startsWith('-') ? s.slice(1) : '-' + s);
    } else if (k === '.') {
      setInput(s => s.includes('.') ? s : s + '.');
    } else if (k === 'GO') {
      checkAnswer();
    } else {
      setInput(s => s.length < 8 ? s + k : s);
    }
  }

  useEffect(() => {
    if (screen !== 'play') return;
    function onKey(e) {
      if (feedback) return;
      if (e.key >= '0' && e.key <= '9') handleKey(e.key);
      else if (e.key === '-') handleKey('-');
      else if (e.key === '.') handleKey('.');
      else if (e.key === 'Backspace') handleKey('DEL');
      else if (e.key === 'Enter') checkAnswer();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (screen === 'home') {
    return (
      <div className="app">
        <div className="home-header">
          <h1 className="app-title">Linear Equations</h1>
          <p className="app-subtitle">Solve for x at your level</p>
        </div>
        <div className="level-grid">
          {LEVELS.map((lv, i) => (
            <button key={i} className="level-card" onClick={() => startLevel(i)}>
              <span className="lv-num">{i + 1}</span>
              <div className="lv-info">
                <span className="lv-label">{lv.label}</span>
                <span className="lv-desc">{lv.desc}</span>
              </div>
              <span className="lv-score">{scores[i]}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="app play-screen">
      <div className="play-header">
        <button className="back-btn" onClick={() => setScreen('home')}>← Back</button>
        <span className="play-level">{LEVELS[levelIdx].label}</span>
        <span className="play-score">✓ {scores[levelIdx]}</span>
      </div>

      {streak >= 3 && (
        <div className="streak-banner">🔥 {streak} in a row!</div>
      )}

      <div className="eq-box">
        <div className="eq-text">{eq?.display}</div>
        <div className="eq-hint">Find the value of x</div>
      </div>

      <div className={`answer-display ${feedback ?? ''}`}>
        <span className="ans-label">x =</span>
        <span className="ans-value">{input || <span className="placeholder">?</span>}</span>
      </div>

      {!feedback && <Keypad onKey={handleKey} />}

      {feedback === 'correct' && (
        <div className="feedback correct-fb">
          <div className="fb-badge correct-badge">✓ Correct!</div>
          <div className="fb-answer">x = {eq.answer}</div>
          <button className="next-btn" onClick={nextQuestion}>Next question →</button>
        </div>
      )}

      {feedback === 'wrong' && (
        <div className="feedback wrong-fb">
          <div className="fb-badge wrong-badge">✗ Not quite</div>
          <div className="fb-answer">Answer: x = {eq.answer}</div>
          <button className="steps-btn" onClick={() => setShowSteps(s => !s)}>
            {showSteps ? 'Hide solution' : 'Show step-by-step solution'}
          </button>
          {showSteps && (
            <ol className="steps-list">
              {eq.steps.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          )}
          <button className="next-btn" onClick={nextQuestion}>Try another →</button>
        </div>
      )}
    </div>
  );
}

const KEYS = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
  ['-', '0', '.'],
  ['DEL', 'GO'],
];

function Keypad({ onKey }) {
  return (
    <div className="keypad">
      {KEYS.map((row, r) => (
        <div key={r} className="key-row">
          {row.map(k => (
            <button
              key={k}
              className={`key${k === 'GO' ? ' key-go' : ''}${k === 'DEL' ? ' key-del' : ''}`}
              onPointerDown={e => { e.preventDefault(); onKey(k); }}
            >
              {k === 'DEL' ? '⌫' : k === 'GO' ? 'Check' : k}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
