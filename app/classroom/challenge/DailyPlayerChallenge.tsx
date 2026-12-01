
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { players } from "@/lib/players";

type Player = (typeof players)[number];

type SavedResult = {
  playerSlug: string;
  points: number;
  completed: boolean;
};

function getDateKey() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function getDailyIndex(dateKey: string, length: number) {
  const numericDate = Number(dateKey.replaceAll("-", ""));
  return length > 0 ? numericDate % length : 0;
}

function getDailyOptions(
  allPlayers: Player[],
  answer: Player,
  dateKey: string
) {
  if (allPlayers.length <= 4) {
    return allPlayers;
  }

  const answerIndex = allPlayers.findIndex(
    (player) => player.slug === answer.slug
  );

  const offsets = [0, 7, 19, 31];

  const options = offsets
    .map((offset) => allPlayers[(answerIndex + offset) % allPlayers.length])
    .filter(
      (player, index, array) =>
        player &&
        array.findIndex((item) => item.slug === player.slug) === index
    );

  return options.sort((a, b) => {
    const hashA = `${dateKey}:${a.slug}`.split("").reduce(
      (total, character) => total + character.charCodeAt(0),
      0
    );

    const hashB = `${dateKey}:${b.slug}`.split("").reduce(
      (total, character) => total + character.charCodeAt(0),
      0
    );

    return hashA - hashB;
  });
}

function getHints(player: Player) {
  return [
    {
      title: "THE PLAYER'S ROLE",
      description: `My primary playing role is ${player.role || "listed in the TCA player directory"}.`,
    },
    {
      title: "THE PLAYING CATEGORY",
      description: `My TCA role group is ${player.roleGroup || "part of the player directory"}.`,
    },
    {
      title: "THE TCA COLLECTION",
      description: `I belong to the ${player.category || "TCA"} collection. My player index is ${player.number}.`,
    },
  ];
}

function pointsForHints(hintLevel: number) {
  const scores: Record<number, number> = {
    0: 100,
    1: 75,
    2: 50,
    3: 25,
  };

  return scores[hintLevel] ?? 25;
}

export default function DailyPlayerChallenge() {
  const [dateKey, setDateKey] = useState("");
  const [hintLevel, setHintLevel] = useState(0);
  const [selectedSlug, setSelectedSlug] = useState("");
  const [feedback, setFeedback] = useState("");
  const [completed, setCompleted] = useState(false);
  const [points, setPoints] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setDateKey(getDateKey());
  }, []);

  const eligiblePlayers = useMemo(() => {
    return players
      .filter(
        (player) =>
          Boolean(player.slug) &&
          Boolean(player.name)
      )
      .slice()
      .sort((a, b) => Number(a.number) - Number(b.number));
  }, []);

  const mysteryPlayer = useMemo(() => {
    if (!dateKey || eligiblePlayers.length === 0) {
      return null;
    }

    const index = getDailyIndex(dateKey, eligiblePlayers.length);

    return eligiblePlayers[index];
  }, [dateKey, eligiblePlayers]);

  const answerOptions = useMemo(() => {
    if (!mysteryPlayer || !dateKey) {
      return [];
    }

    return getDailyOptions(
      eligiblePlayers,
      mysteryPlayer,
      dateKey
    );
  }, [eligiblePlayers, mysteryPlayer, dateKey]);

  const hints = useMemo(() => {
    return mysteryPlayer ? getHints(mysteryPlayer) : [];
  }, [mysteryPlayer]);

  useEffect(() => {
    if (!dateKey || !mysteryPlayer) {
      return;
    }

    setHintLevel(0);
    setSelectedSlug("");
    setFeedback("");
    setCompleted(false);
    setPoints(0);
    setImageFailed(false);

    try {
      const stored = localStorage.getItem(
        `tca-alchemist-${dateKey}`
      );

      if (!stored) {
        return;
      }

      const result = JSON.parse(stored) as SavedResult;

      if (
        result.completed &&
        result.playerSlug === mysteryPlayer.slug
      ) {
        setCompleted(true);
        setPoints(result.points);
        setSelectedSlug(result.playerSlug);
        setHintLevel(3);
      }
    } catch {
      localStorage.removeItem(`tca-alchemist-${dateKey}`);
    }
  }, [dateKey, mysteryPlayer]);

  function revealNextHint() {
    if (completed || hintLevel >= 3) {
      return;
    }

    setHintLevel((current) => Math.min(current + 1, 3));
    setFeedback("");
  }

  function submitAnswer() {
    if (!mysteryPlayer || !selectedSlug || completed) {
      return;
    }

    if (selectedSlug !== mysteryPlayer.slug) {
      setFeedback(
        "Not quite! Think carefully and try another option."
      );
      return;
    }

    const earnedPoints = pointsForHints(hintLevel);

    setCompleted(true);
    setPoints(earnedPoints);
    setFeedback("Brilliant! You identified the mystery player.");

    const result: SavedResult = {
      playerSlug: mysteryPlayer.slug,
      points: earnedPoints,
      completed: true,
    };

    try {
      localStorage.setItem(
        `tca-alchemist-${dateKey}`,
        JSON.stringify(result)
      );
    } catch {
      // The game remains playable if browser storage is unavailable.
    }
  }

  if (!dateKey) {
    return (
      <main className="alchemist-page">
        <div className="alchemist-loading">
          Preparing today's mystery...
        </div>
        <style>{styles}</style>
      </main>
    );
  }

  if (!mysteryPlayer) {
    return (
      <main className="alchemist-page">
        <div className="alchemist-error">
          <p className="alchemist-eyebrow">
            THE CRICKET ALCHEMIST
          </p>
          <h1>No players available</h1>
          <p>
            Add player records to the TCA player directory
            to start the daily challenge.
          </p>
          <Link href="/players" className="alchemist-button">
            OPEN PLAYER DIRECTORY
          </Link>
        </div>
        <style>{styles}</style>
      </main>
    );
  }

  const photoProgress = completed
    ? 100
    : hintLevel === 0
      ? 0
      : hintLevel === 1
        ? 25
        : hintLevel === 2
          ? 55
          : 80;

  const photoClass = completed
    ? "reveal-complete"
    : `reveal-${hintLevel}`;

  return (
    <main className="alchemist-page">
      <header className="alchemist-topbar">
        <Link href="/classroom" className="alchemist-back">
          ← CRICKET CLASSROOM
        </Link>

        <span className="alchemist-brand">
          THE CRICKET ALCHEMIST
        </span>

        <span className="alchemist-date">
          {dateKey}
        </span>
      </header>

      <section className="alchemist-hero">
        <p className="alchemist-eyebrow">
          TCA ORIGINAL INTERACTIVE EXPERIENCE
        </p>

        <h1>
          THE ALCHEMIST
          <span>WHO'S THE PLAYER?</span>
        </h1>

        <p className="alchemist-intro">
          One mystery player. Three clues. One final reveal.
          How well do you know Indian cricket?
        </p>

        <div className="daily-label">
          <span className="daily-dot" />
          DAILY MYSTERY / INDIA EDITION
        </div>
      </section>

      <section className="game-layout">
        <div className="mystery-panel">
          <div className="panel-heading">
            <div>
              <p className="alchemist-eyebrow">
                THE MYSTERY PLAYER
              </p>
              <h2>Can you recognise me?</h2>
            </div>

            <span className="mystery-index">
              TCA / DAILY
            </span>
          </div>

          <div className="mystery-image-frame">
            {!imageFailed && mysteryPlayer.filename ? (
              <Image
                src={`/images/${mysteryPlayer.filename}`}
                alt={
                  completed
                    ? mysteryPlayer.name
                    : "Mystery Indian cricketer"
                }
                fill
                priority
                unoptimized
                sizes="(max-width: 760px) 92vw, 760px"
                className={`mystery-photo ${photoClass}`}
                onError={() => setImageFailed(true)}
              />
            ) : (
              <div className="photo-fallback">
                <span>?</span>
                <small>PLAYER PHOTO UNAVAILABLE</small>
              </div>
            )}

            {!completed && (
              <div className="mystery-image-overlay">
                <span>
                  {hintLevel === 0
                    ? "IDENTITY HIDDEN"
                    : `PHOTO REVEAL / ${photoProgress}%`}
                </span>
              </div>
            )}

            {completed && (
              <div className="photo-reveal-caption">
                <span>IDENTITY REVEALED</span>
                <span>THE ALCHEMIST</span>
              </div>
            )}
          </div>

          <div className="reveal-progress">
            <div className="progress-label">
              <span>PHOTO REVEAL</span>
              <strong>{photoProgress}%</strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${photoProgress}%` }}
              />
            </div>
          </div>

          {completed && (
            <div className="identity-reveal">
              <p className="alchemist-eyebrow">
                THE MYSTERY IS SOLVED
              </p>
              <h2>{mysteryPlayer.name}</h2>
              <p>
                {mysteryPlayer.role} · {mysteryPlayer.roleGroup}
              </p>
            </div>
          )}
        </div>

        <div className="challenge-panel">
          <div className="challenge-panel-heading">
            <p className="alchemist-eyebrow">
              YOUR MISSION
            </p>
            <h2>Find the player.</h2>
            <p>
              Study the clues, follow the photo reveal
              and make your selection.
            </p>
          </div>

          <div className="hint-list">
            {hints.map((hint, index) => {
              const unlocked = index < hintLevel || completed;

              return (
                <div
                  className={`hint-card ${unlocked ? "hint-unlocked" : ""}`}
                  key={hint.title}
                >
                  <div className="hint-number">
                    0{index + 1}
                  </div>

                  <div className="hint-content">
                    <span>{hint.title}</span>
                    <p>
                      {unlocked
                        ? hint.description
                        : "Unlock this clue to discover more."}
                    </p>
                  </div>

                  <div className="hint-status">
                    {unlocked ? "✓" : "LOCKED"}
                  </div>
                </div>
              );
            })}
          </div>

          {!completed && (
            <button
              type="button"
              className="reveal-button"
              onClick={revealNextHint}
              disabled={hintLevel >= 3}
            >
              {hintLevel === 0
                ? "REVEAL FIRST HINT"
                : hintLevel < 3
                  ? "REVEAL NEXT HINT"
                  : "ALL HINTS REVEALED"}
              <span>→</span>
            </button>
          )}

          <div className="answer-section">
            <div className="answer-heading">
              <p className="alchemist-eyebrow">
                MAKE YOUR GUESS
              </p>
              <span>SELECT ONE PLAYER</span>
            </div>

            <div className="answer-options">
              {answerOptions.map((option, index) => (
                <button
                  type="button"
                  key={option.slug}
                  className={`answer-option ${
                    selectedSlug === option.slug
                      ? "answer-selected"
                      : ""
                  } ${
                    completed && option.slug === mysteryPlayer.slug
                      ? "answer-correct"
                      : ""
                  }`}
                  onClick={() => {
                    if (completed) return;
                    setSelectedSlug(option.slug);
                    setFeedback("");
                  }}
                  disabled={completed}
                >
                  <span className="option-letter">
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span>{option.name}</span>

                  {completed && option.slug === mysteryPlayer.slug && (
                    <span className="option-check">✓</span>
                  )}

                  {!completed && selectedSlug === option.slug && (
                    <span className="option-check">✓</span>
                  )}
                </button>
              ))}
            </div>

            {!completed && (
              <button
                type="button"
                className="submit-button"
                onClick={submitAnswer}
                disabled={!selectedSlug}
              >
                LOCK MY ANSWER
                <span>↗</span>
              </button>
            )}

            {feedback && (
              <p
                className={`answer-feedback ${
                  completed ? "feedback-success" : "feedback-error"
                }`}
                role="status"
              >
                {feedback}
              </p>
            )}
          </div>

          {completed && (
            <div className="score-panel">
              <p className="alchemist-eyebrow">
                YOUR CHALLENGE RESULT
              </p>

              <strong>{points} POINTS</strong>

              <p>
                {points === 100
                  ? "Incredible! You identified the player without any hints."
                  : points === 75
                    ? "Excellent recognition! You solved it with one hint."
                    : points === 50
                      ? "Well played! Two clues helped you solve the mystery."
                      : "You made it! Keep sharpening your cricket knowledge."}
              </p>

              <Link
                href={`/players/${mysteryPlayer.slug}`}
                className="profile-result-link"
              >
                EXPLORE THIS PLAYER'S TCA PROFILE ↗
              </Link>

              <p className="completion-note">
                Today's challenge is complete.
                Come back tomorrow for a new mystery.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="scoring-section">
        <p className="alchemist-eyebrow">
          THE ALCHEMIST SCORING SYSTEM
        </p>

        <h2>Knowledge earns points.</h2>

        <div className="scoring-grid">
          {[
            { score: 100, label: "No hints" },
            { score: 75, label: "One hint" },
            { score: 50, label: "Two hints" },
            { score: 25, label: "Three hints" },
          ].map((item) => (
            <div className="scoring-card" key={item.score}>
              <strong>{item.score}</strong>
              <span>POINTS</span>
              <p>{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="alchemist-footer">
        <p className="alchemist-eyebrow">
          THE CRICKET ALCHEMIST
        </p>

        <h2>Cricket, understood.</h2>

        <p>
          Every player has a story. Every clue brings
          you closer to understanding the game.
        </p>

        <Link href="/classroom" className="alchemist-back-footer">
          ← BACK TO CRICKET CLASSROOM
        </Link>
      </footer>

      <style>{styles}</style>
    </main>
  );
}

const styles = `
  .alchemist-page {
    min-height: 100vh;
    overflow: hidden;
    background: #0a1931;
    color: #f4e7d6;
    font-family: Arial, sans-serif;
  }

  .alchemist-loading,
  .alchemist-error {
    min-height: 80vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 18px;
    padding: 30px;
    text-align: center;
  }

  .alchemist-loading {
    color: #d2b48c;
    font-family: Georgia, serif;
    font-size: 22px;
  }

  .alchemist-error h1 {
    font-family: Georgia, serif;
    font-size: 42px;
    font-weight: 400;
  }

  .alchemist-error p {
    color: #b3cfe5;
    line-height: 1.8;
  }

  .alchemist-topbar {
    min-height: 68px;
    padding: 0 6%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    border-bottom: 1px solid rgba(210,180,140,.2);
  }

  .alchemist-back,
  .alchemist-brand,
  .alchemist-date {
    color: #d2b48c;
    text-decoration: none;
    font-size: 9px;
    letter-spacing: 1.7px;
  }

  .alchemist-brand {
    text-align: center;
  }

  .alchemist-date {
    color: #8da9c2;
    white-space: nowrap;
  }

  .alchemist-hero {
    max-width: 1000px;
    margin: auto;
    padding: 78px 6% 55px;
    text-align: center;
  }

  .alchemist-eyebrow {
    color: #d2b48c;
    font-size: 9px;
    letter-spacing: 2.5px;
    line-height: 1.8;
  }

  .alchemist-hero h1 {
    margin: 22px 0;
    font-family: Georgia, serif;
    font-weight: 400;
    font-size: clamp(43px, 7vw, 78px);
    letter-spacing: -2px;
    line-height: 1.05;
  }

  .alchemist-hero h1 span {
    display: block;
    margin-top: 13px;
    color: #d2b48c;
    font-size: .56em;
    letter-spacing: 3px;
  }

  .alchemist-intro {
    max-width: 560px;
    margin: 22px auto;
    color: #b3cfe5;
    font-size: 13px;
    line-height: 1.9;
  }

  .daily-label {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin-top: 14px;
    padding: 10px 17px;
    border: 1px solid rgba(210,180,140,.3);
    border-radius: 40px;
    color: #d2b48c;
    font-size: 9px;
    letter-spacing: 1.5px;
  }

  .daily-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #d2b48c;
    box-shadow: 0 0 12px #d2b48c;
  }

  .game-layout {
    max-width: 1280px;
    margin: auto;
    padding: 20px 5% 80px;
    display: grid;
    grid-template-columns: 1.05fr .95fr;
    align-items: start;
    gap: 30px;
  }

  .mystery-panel,
  .challenge-panel {
    min-width: 0;
    padding: 25px;
    border: 1px solid rgba(210,180,140,.2);
    border-radius: 7px;
    background: linear-gradient(
      145deg,
      rgba(26,61,99,.48),
      rgba(10,25,49,.9)
    );
  }

  .panel-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 22px;
  }

  .panel-heading h2,
  .challenge-panel-heading h2 {
    margin-top: 8px;
    font-family: Georgia, serif;
    font-size: 27px;
    font-weight: 400;
  }

  .mystery-index {
    color: #8da9c2;
    font-size: 9px;
    letter-spacing: 1.5px;
    white-space: nowrap;
  }

  .mystery-image-frame {
    position: relative;
    width: 100%;
    aspect-ratio: 4 / 5;
    overflow: hidden;
    isolation: isolate;
    border: 1px solid rgba(210,180,140,.35);
    border-radius: 5px;
    background: #071426;
  }

  .mystery-photo {
    object-fit: cover;
    object-position: center 15%;
    transition:
      filter .9s ease,
      transform 1s ease,
      opacity .9s ease;
  }

  .reveal-0 {
    filter: grayscale(1) brightness(0) contrast(1.3);
    transform: scale(1.04);
  }

  .reveal-1 {
    filter: grayscale(1) blur(8px) brightness(.42);
    transform: scale(1.035);
  }

  .reveal-2 {
    filter: grayscale(.7) blur(4px) brightness(.65);
    transform: scale(1.025);
  }

  .reveal-3 {
    filter: blur(1.5px) brightness(.82);
    transform: scale(1.01);
  }

  .reveal-complete {
    filter: none;
    transform: scale(1);
  }

  .mystery-image-overlay {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding: 22px;
    background: linear-gradient(
      to top,
      rgba(7,20,38,.78),
      transparent 50%
    );
    pointer-events: none;
  }

  .mystery-image-overlay span,
  .photo-reveal-caption {
    color: #f4e7d6;
    font-size: 9px;
    letter-spacing: 2px;
  }

  .photo-reveal-caption {
    position: absolute;
    z-index: 3;
    bottom: 20px;
    left: 20px;
    right: 20px;
    display: flex;
    justify-content: space-between;
  }

  .photo-fallback {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    color: #d2b48c;
  }

  .photo-fallback span {
    font-family: Georgia, serif;
    font-size: 100px;
  }

  .photo-fallback small {
    font-size: 9px;
    letter-spacing: 2px;
  }

  .reveal-progress {
    margin-top: 20px;
  }

  .progress-label {
    display: flex;
    justify-content: space-between;
    color: #8da9c2;
    font-size: 9px;
    letter-spacing: 1.4px;
  }

  .progress-label strong {
    color: #d2b48c;
  }

  .progress-track {
    height: 4px;
    margin-top: 10px;
    overflow: hidden;
    border-radius: 10px;
    background: rgba(195,211,224,.15);
  }

  .progress-fill {
    height: 100%;
    border-radius: 10px;
    background: linear-gradient(90deg,#6ea6cd,#d2b48c);
    transition: width .8s ease;
  }

  .identity-reveal {
    margin-top: 23px;
    padding: 20px;
    border: 1px solid rgba(210,180,140,.35);
    background: rgba(210,180,140,.07);
  }

  .identity-reveal h2 {
    margin: 8px 0;
    color: #f4e7d6;
    font-family: Georgia, serif;
    font-size: 32px;
    font-weight: 400;
  }

  .identity-reveal > p:last-child {
    color: #b3cfe5;
    font-size: 12px;
  }

  .challenge-panel-heading {
    margin-bottom: 25px;
  }

  .challenge-panel-heading > p:last-child {
    margin-top: 10px;
    color: #b3cfe5;
    font-size: 12px;
    line-height: 1.8;
  }

  .hint-list {
    display: grid;
    gap: 12px;
  }

  .hint-card {
    display: grid;
    grid-template-columns: 35px 1fr auto;
    align-items: center;
    gap: 12px;
    min-height: 78px;
    padding: 14px;
    border: 1px solid rgba(195,211,224,.12);
    border-radius: 5px;
    background: rgba(10,25,49,.45);
    transition: border-color .3s ease, background .3s ease;
  }

  .hint-unlocked {
    border-color: rgba(210,180,140,.45);
    background: rgba(210,180,140,.07);
  }

  .hint-number {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border: 1px solid rgba(210,180,140,.4);
    border-radius: 50%;
    color: #d2b48c;
    font-family: Georgia, serif;
    font-size: 13px;
  }

  .hint-content {
    min-width: 0;
  }

  .hint-content span {
    color: #d2b48c;
    font-size: 8px;
    letter-spacing: 1.3px;
  }

  .hint-content p {
    margin-top: 5px;
    color: #b3cfe5;
    font-size: 11px;
    line-height: 1.6;
  }

  .hint-status {
    color: #6d8298;
    font-size: 8px;
    letter-spacing: .8px;
  }

  .hint-unlocked .hint-status {
    color: #d2b48c;
    font-size: 17px;
  }

  .reveal-button,
  .submit-button,
  .alchemist-button {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    margin-top: 17px;
    padding: 16px 18px;
    border: 1px solid #d2b48c;
    border-radius: 4px;
    background: transparent;
    color: #d2b48c;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 1.5px;
    text-decoration: none;
    cursor: pointer;
    transition: background .25s ease, color .25s ease;
  }

  .reveal-button:hover:not(:disabled),
  .submit-button:hover:not(:disabled),
  .alchemist-button:hover {
    background: #d2b48c;
    color: #0a1931;
  }

  .reveal-button:disabled,
  .submit-button:disabled {
    opacity: .45;
    cursor: not-allowed;
  }

  .answer-section {
    margin-top: 34px;
    padding-top: 24px;
    border-top: 1px solid rgba(210,180,140,.2);
  }

  .answer-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 15px;
  }

  .answer-heading > span {
    color: #8da9c2;
    font-size: 8px;
    letter-spacing: 1px;
  }

  .answer-options {
    display: grid;
    gap: 9px;
  }

  .answer-option {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 13px;
    border: 1px solid rgba(195,211,224,.16);
    border-radius: 4px;
    background: rgba(10,25,49,.55);
    color: #f4e7d6;
    text-align: left;
    font-size: 12px;
    cursor: pointer;
    transition: border-color .2s ease, background .2s ease;
  }

  .answer-option:hover:not(:disabled),
  .answer-selected {
    border-color: #d2b48c;
    background: rgba(210,180,140,.09);
  }

  .answer-option:disabled {
    cursor: default;
  }

  .option-letter {
    display: grid;
    place-items: center;
    width: 27px;
    height: 27px;
    flex: 0 0 27px;
    border: 1px solid rgba(210,180,140,.35);
    border-radius: 50%;
    color: #d2b48c;
    font-family: Georgia, serif;
  }

  .option-check {
    margin-left: auto;
    color: #d2b48c;
    font-size: 17px;
  }

  .answer-correct {
    border-color: #d2b48c;
    background: rgba(210,180,140,.13);
  }

  .submit-button {
    background: #d2b48c;
    color: #0a1931;
  }

  .submit-button:hover:not(:disabled) {
    background: #f4e7d6;
    color: #0a1931;
  }

  .answer-feedback {
    margin-top: 15px;
    font-size: 11px;
    line-height: 1.7;
  }

  .feedback-success {
    color: #d2b48c;
  }

  .feedback-error {
    color: #f0b7a7;
  }

  .score-panel {
    margin-top: 25px;
    padding: 23px;
    border: 1px solid rgba(210,180,140,.4);
    background: rgba(210,180,140,.07);
    text-align: center;
  }

  .score-panel > strong {
    display: block;
    margin: 12px 0;
    color: #d2b48c;
    font-family: Georgia, serif;
    font-size: 45px;
    font-weight: 400;
  }

  .score-panel > p:not(.alchemist-eyebrow) {
    color: #b3cfe5;
    font-size: 11px;
    line-height: 1.8;
  }

  .profile-result-link {
    display: block;
    margin-top: 20px;
    padding: 14px;
    border: 1px solid #d2b48c;
    color: #d2b48c;
    text-decoration: none;
    font-size: 9px;
    letter-spacing: 1px;
    line-height: 1.7;
  }

  .completion-note {
    margin-top: 15px;
    color: #8da9c2 !important;
  }

  .scoring-section {
    max-width: 1100px;
    margin: auto;
    padding: 65px 6% 90px;
    text-align: center;
    border-top: 1px solid rgba(210,180,140,.2);
  }

  .scoring-section h2 {
    margin: 12px 0 30px;
    font-family: Georgia, serif;
    font-size: clamp(30px,4vw,42px);
    font-weight: 400;
  }

  .scoring-grid {
    display: grid;
    grid-template-columns: repeat(4,minmax(0,1fr));
    gap: 12px;
  }

  .scoring-card {
    padding: 22px 12px;
    border: 1px solid rgba(210,180,140,.25);
    background: rgba(26,61,99,.25);
  }

  .scoring-card strong {
    display: block;
    color: #d2b48c;
    font-family: Georgia, serif;
    font-size: 34px;
    font-weight: 400;
  }

  .scoring-card span {
    display: block;
    margin-top: 5px;
    color: #6ea6cd;
    font-size: 8px;
    letter-spacing: 1.5px;
  }

  .scoring-card p {
    margin-top: 12px;
    color: #b3cfe5;
    font-size: 10px;
  }

  .alchemist-footer {
    padding: 70px 6%;
    border-top: 1px solid rgba(210,180,140,.2);
    background: #0d203b;
    text-align: center;
  }

  .alchemist-footer h2 {
    margin: 12px 0;
    font-family: Georgia, serif;
    font-size: 38px;
    font-weight: 400;
  }

  .alchemist-footer > p:not(.alchemist-eyebrow) {
    max-width: 480px;
    margin: 15px auto 25px;
    color: #b3cfe5;
    font-size: 12px;
    line-height: 1.8;
  }

  .alchemist-back-footer {
    display: inline-block;
    margin-top: 12px;
    color: #d2b48c;
    font-size: 9px;
    letter-spacing: 1.4px;
    text-decoration: none;
  }

  @media (max-width: 850px) {
    .game-layout {
      grid-template-columns: 1fr;
      max-width: 650px;
    }

    .mystery-image-frame {
      aspect-ratio: 16 / 11;
    }
  }

  @media (max-width: 560px) {
    .alchemist-topbar {
      padding: 0 4%;
    }

    .alchemist-brand {
      display: none;
    }

    .alchemist-back,
    .alchemist-date {
      font-size: 8px;
    }

    .alchemist-hero {
      padding-top: 55px;
    }

    .game-layout {
      padding-left: 4%;
      padding-right: 4%;
    }

    .mystery-panel,
    .challenge-panel {
      padding: 17px;
    }

    .mystery-image-frame {
      aspect-ratio: 4 / 5;
    }

    .scoring-grid {
      grid-template-columns: repeat(2,minmax(0,1fr));
    }

    .panel-heading h2 {
      font-size: 23px;
    }

    .hint-card {
      grid-template-columns: 30px 1fr;
    }

    .hint-status {
      grid-column: 2;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .mystery-photo,
    .progress-fill,
    .hint-card,
    .answer-option,
    .reveal-button,
    .submit-button {
      transition: none;
    }
  }
`;
