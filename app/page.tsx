"use client";

import { useEffect, useRef, useState } from "react";
import {
  CATEGORIES,
  LEVELS,
  getCategory,
  getPool,
  pickRandom,
  type CategoryId,
  type Question,
} from "../lib/questions";

const LETTERS = ["A", "B", "C", "D"];

// 0 = sin límite de tiempo
const TIMER_OPTIONS = [
  { seconds: 0, label: "Sin límite" },
  { seconds: 45, label: "0:45" },
  { seconds: 60, label: "1:00" },
  { seconds: 75, label: "1:15" },
  { seconds: 90, label: "1:30" },
];

function formatTime(totalSeconds: number) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return `${m}:${rest.toString().padStart(2, "0")}`;
}

export default function Home() {
  const [screen, setScreen] = useState<"home" | "question">("home");
  const [level, setLevel] = useState(1);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerStarted, setTimerStarted] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [categoryId, setCategoryId] = useState<CategoryId | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [asked, setAsked] = useState<Record<string, string[]>>({});
  const [poolReset, setPoolReset] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const deadlineRef = useRef<number | null>(null);

  const category = categoryId ? getCategory(categoryId) : null;
  const levelName = LEVELS.find((l) => l.level === level)?.name ?? "";
  const isAnswered = selected !== null || timedOut;

  // Recuerda la opción de timer elegida entre visitas
  useEffect(() => {
    const saved = Number(localStorage.getItem("trivial-timer"));
    if (TIMER_OPTIONS.some((o) => o.seconds === saved)) {
      setTimerSeconds(saved);
    }
  }, []);

  function chooseTimer(seconds: number) {
    setTimerSeconds(seconds);
    localStorage.setItem("trivial-timer", String(seconds));
  }

  const key = (cat: CategoryId, lvl: number) => `${cat}-${lvl}`;

  function drawQuestion(cat: CategoryId, lvl: number) {
    const pool = getPool(cat, lvl);
    const askedIds = asked[key(cat, lvl)] ?? [];
    let remaining = pool.filter((q) => !askedIds.includes(q.id));
    let reset = false;
    if (remaining.length === 0) {
      remaining = pool;
      reset = true;
      setAsked((prev) => ({ ...prev, [key(cat, lvl)]: [] }));
    }
    setPoolReset(reset);
    setQuestion(pickRandom(remaining));
    setSelected(null);
    setTimedOut(false);
    setTimerStarted(false);
    setTimeLeft(timerSeconds);
    deadlineRef.current = null;
    setCategoryId(cat);
    setScreen("question");
  }

  // El que lee la pregunta decide cuándo empieza la cuenta atrás
  function startTimer() {
    if (timerSeconds === 0 || timerStarted || isAnswered) return;
    setTimeLeft(timerSeconds);
    deadlineRef.current = Date.now() + timerSeconds * 1000;
    setTimerStarted(true);
  }

  function registerAnswer(q: Question, cat: CategoryId) {
    setAnswered((n) => n + 1);
    setAsked((prev) => ({
      ...prev,
      [key(cat, level)]: [...(prev[key(cat, level)] ?? []), q.id],
    }));
  }

  function answer(i: number) {
    if (isAnswered || !question || !categoryId) return;
    if (timerSeconds > 0 && !timerStarted) return;
    deadlineRef.current = null;
    setSelected(i);
    registerAnswer(question, categoryId);
    if (i === question.answer) {
      setCorrect((n) => n + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  }

  // Cuenta atrás una vez que el lector le da a empezar
  useEffect(() => {
    if (screen !== "question" || isAnswered || !timerStarted) return;
    const interval = setInterval(() => {
      if (deadlineRef.current === null) return;
      const remaining = (deadlineRef.current - Date.now()) / 1000;
      if (remaining <= 0) {
        setTimeLeft(0);
        deadlineRef.current = null;
        if (question && categoryId) {
          setTimedOut(true);
          registerAnswer(question, categoryId);
          setStreak(0);
        }
      } else {
        setTimeLeft(remaining);
      }
    }, 100);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, isAnswered, timerStarted, question, categoryId]);

  function nextQuestion() {
    if (categoryId) drawQuestion(categoryId, level);
  }

  function backHome() {
    deadlineRef.current = null;
    setScreen("home");
    setQuestion(null);
    setSelected(null);
    setTimedOut(false);
    setTimerStarted(false);
  }

  const remainingInPool =
    categoryId && question
      ? getPool(categoryId, level).length -
        (asked[key(categoryId, level)] ?? []).length
      : 0;

  const timerFraction =
    timerSeconds > 0 ? Math.max(0, Math.min(1, timeLeft / timerSeconds)) : 0;
  const timerUrgent =
    timerSeconds > 0 && timerStarted && !isAnswered && timeLeft <= 10;
  const waitingToStart = timerSeconds > 0 && !timerStarted && !isAnswered;

  return (
    <main className="page">
      <header className="header">
        <div className="logo">
          <span className="logo-mark">?</span>
          <div>
            <h1>TRIVIAL</h1>
            <p>El juego de preguntas</p>
          </div>
        </div>
        <div className="score">
          <div className="score-item">
            <span className="score-number">{correct}</span>
            <span className="score-label">aciertos</span>
          </div>
          <div className="score-item">
            <span className="score-number">{answered}</span>
            <span className="score-label">jugadas</span>
          </div>
          <div className="score-item">
            <span className="score-number">{streak}</span>
            <span className="score-label">racha</span>
          </div>
        </div>
      </header>

      {screen === "home" && (
        <section className="home">
          <h2>Elige dificultad y categoría</h2>
          <p className="subtitle">
            Toca un color y te sale una pregunta. 900 preguntas en 6 categorías
            y 5 niveles.
          </p>

          <div className="levels" role="group" aria-label="Dificultad">
            {LEVELS.map((l) => (
              <button
                key={l.level}
                className={`level-chip${level === l.level ? " active" : ""}`}
                onClick={() => setLevel(l.level)}
              >
                <span className="level-number">{l.level}</span>
                {l.name}
              </button>
            ))}
          </div>

          <p className="timer-label">Tiempo para responder</p>
          <div className="levels" role="group" aria-label="Tiempo para responder">
            {TIMER_OPTIONS.map((o) => (
              <button
                key={o.seconds}
                className={`level-chip${timerSeconds === o.seconds ? " active" : ""}`}
                onClick={() => chooseTimer(o.seconds)}
              >
                {o.seconds > 0 && <span aria-hidden="true">⏱</span>}
                {o.label}
              </button>
            ))}
          </div>

          <div className="board">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                className="tile"
                style={{ background: c.color, color: c.darkText ? "#3e2723" : "#fff" }}
                onClick={() => drawQuestion(c.id, level)}
              >
                <span className="tile-short">{c.short}</span>
                <span className="tile-name">{c.name}</span>
                <span className="tile-hint">Nivel {level} · {levelName}</span>
              </button>
            ))}
          </div>

          {bestStreak > 0 && (
            <p className="best-streak">Mejor racha de la sesión: {bestStreak}</p>
          )}
        </section>
      )}

      {screen === "question" && category && question && (
        <section className="quiz">
          <button className="back" onClick={backHome}>
            ← Categorías
          </button>

          <div
            className="category-banner"
            style={{ background: category.color, color: category.darkText ? "#3e2723" : "#fff" }}
          >
            <span>{category.name}</span>
            <span className="banner-level">
              Nivel {level} · {levelName}
            </span>
          </div>

          {poolReset && (
            <p className="pool-note">
              Ya habías agotado las preguntas de este nivel: empezamos de nuevo
              desde el principio.
            </p>
          )}

          <div className="question-card">
            <p className="question-count">
              Quedan {remainingInPool} de {getPool(category.id, level).length} en
              este nivel
            </p>

            {timerSeconds > 0 && (
              <div
                className={`timer${timerUrgent ? " urgent" : ""}`}
                role="timer"
                aria-label={`Quedan ${formatTime(timeLeft)}`}
              >
                <span className="timer-clock" aria-hidden="true">⏱</span>
                <div className="timer-track">
                  <div
                    className="timer-bar"
                    style={{
                      width: `${timerFraction * 100}%`,
                      background: timerUrgent ? "var(--red)" : category.color,
                    }}
                  />
                </div>
                <span className="timer-text">{formatTime(timeLeft)}</span>
              </div>
            )}

            {waitingToStart && (
              <button
                className="btn-start-timer"
                style={{ background: category.color }}
                onClick={startTimer}
              >
                ▶ Empezar cuenta atrás
              </button>
            )}

            <h2 className="question-text">{question.question}</h2>

            <div className="options">
              {question.options.map((opt, i) => {
                const isCorrect = i === question.answer;
                const isSelected = i === selected;
                const cls = [
                  "option",
                  waitingToStart ? "waiting" : "",
                  isAnswered && isCorrect ? "correct" : "",
                  isAnswered && isSelected && !isCorrect ? "wrong" : "",
                  isAnswered && !isCorrect && !isSelected ? "dimmed" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <button
                    key={i}
                    className={cls}
                    onClick={() => answer(i)}
                    disabled={isAnswered || waitingToStart}
                  >
                    <span className="option-letter">{LETTERS[i]}</span>
                    <span className="option-text">{opt}</span>
                    {isAnswered && isCorrect && (
                      <span className="option-mark">✓</span>
                    )}
                    {isAnswered && isSelected && !isCorrect && (
                      <span className="option-mark">✗</span>
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div
                className={`feedback ${selected === question.answer ? "good" : "bad"}`}
              >
                <p className="feedback-title">
                  {timedOut
                    ? `¡Tiempo agotado! La correcta era: ${question.options[question.answer]}`
                    : selected === question.answer
                      ? "¡Correcto!"
                      : `Fallaste. La correcta era: ${question.options[question.answer]}`}
                </p>
                <p className="feedback-explanation">{question.explanation}</p>
              </div>
            )}
          </div>

          {isAnswered && (
            <div className="actions">
              <button
                className="btn-primary"
                style={{ background: category.color }}
                onClick={nextQuestion}
              >
                Otra pregunta
              </button>
              <button className="btn-secondary" onClick={backHome}>
                Cambiar de categoría
              </button>
            </div>
          )}
        </section>
      )}

      <footer className="footer">
        900 preguntas · 6 categorías · 5 niveles · Sin registro, sin anuncios
      </footer>
    </main>
  );
}
