"use client";

import { useState } from "react";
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

export default function Home() {
  const [screen, setScreen] = useState<"home" | "question">("home");
  const [level, setLevel] = useState(1);
  const [categoryId, setCategoryId] = useState<CategoryId | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [asked, setAsked] = useState<Record<string, string[]>>({});
  const [poolReset, setPoolReset] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const category = categoryId ? getCategory(categoryId) : null;
  const levelName = LEVELS.find((l) => l.level === level)?.name ?? "";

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
    setCategoryId(cat);
    setScreen("question");
  }

  function answer(i: number) {
    if (selected !== null || !question || !categoryId) return;
    setSelected(i);
    setAnswered((n) => n + 1);
    setAsked((prev) => ({
      ...prev,
      [key(categoryId, level)]: [...(prev[key(categoryId, level)] ?? []), question.id],
    }));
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

  function nextQuestion() {
    if (categoryId) drawQuestion(categoryId, level);
  }

  function backHome() {
    setScreen("home");
    setQuestion(null);
    setSelected(null);
  }

  const remainingInPool =
    categoryId && question
      ? getPool(categoryId, level).length -
        (asked[key(categoryId, level)] ?? []).length
      : 0;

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
            <h2 className="question-text">{question.question}</h2>

            <div className="options">
              {question.options.map((opt, i) => {
                const isCorrect = i === question.answer;
                const isSelected = i === selected;
                const answeredState = selected !== null;
                const cls = [
                  "option",
                  answeredState && isCorrect ? "correct" : "",
                  answeredState && isSelected && !isCorrect ? "wrong" : "",
                  answeredState && !isCorrect && !isSelected ? "dimmed" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <button
                    key={i}
                    className={cls}
                    onClick={() => answer(i)}
                    disabled={answeredState}
                  >
                    <span className="option-letter">{LETTERS[i]}</span>
                    <span className="option-text">{opt}</span>
                    {answeredState && isCorrect && (
                      <span className="option-mark">✓</span>
                    )}
                    {answeredState && isSelected && !isCorrect && (
                      <span className="option-mark">✗</span>
                    )}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div
                className={`feedback ${selected === question.answer ? "good" : "bad"}`}
              >
                <p className="feedback-title">
                  {selected === question.answer
                    ? "¡Correcto!"
                    : `Fallaste. La correcta era: ${question.options[question.answer]}`}
                </p>
                <p className="feedback-explanation">{question.explanation}</p>
              </div>
            )}
          </div>

          {selected !== null && (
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
