
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  CalendarDays,
  Check,
  ChevronRight,
  Eye,
  Flame,
  HelpCircle,
  Image as ImageIcon,
  Lightbulb,
  LockKeyhole,
  Medal,
  RotateCcw,
  ScanEye,
  Shield,
  Sparkles,
  Star,
  Trophy,
  Users,
  Zap,
} from "lucide-react";

type Mode = "silhouette" | "jersey" | "zoom" | "stats" | "moment";
type Difficulty = "Easy" | "Medium" | "Expert";

type Player = {
  id: string;
  name: string;
  jersey: string;
  role: string;
  difficulty: Difficulty;
  image: string;
  clues: [string, string, string];
  statClue: string;
  momentClue: string;
};

type ScoreEntry = {
  name: string;
  points: number;
  date: string;
  player: string;
  mode: Mode;
};

const PLAYERS: Player[] = [
  {
    id: "dhoni",
    name: "MS Dhoni",
    jersey: "7",
    role: "Wicketkeeper-batter",
    difficulty: "Easy",
    image: "/images/ms-dhoni.jpg",
    clues: [
      "Known for finishing matches under pressure.",
      "A former India captain and an iconic wicketkeeper.",
      "His helicopter shot became a signature image.",
    ],
    statClue: "This Indian wicketkeeper-captain led India to major ICC trophies.",
    momentClue: "Think of the 2011 World Cup final and a famous six at Wankhede.",
  },
  {
    id: "kohli",
    name: "Virat Kohli",
    jersey: "18",
    role: "Top-order batter",
    difficulty: "Easy",
    image: "/images/virat-kohli.jpg",
    clues: [
      "Known for intensity, consistency and run chases.",
      "A former India captain and top-order batter.",
      "His cover drive is one of his signature shots.",
    ],
    statClue: "This batter is one of the leading run-scorers in international cricket.",
    momentClue: "Think of the unforgettable T20 World Cup chase against Pakistan in 2022.",
  },
  {
    id: "rohit",
    name: "Rohit Sharma",
    jersey: "45",
    role: "Opening batter",
    difficulty: "Easy",
    image: "/images/rohit-sharma.jpg",
    clues: [
      "Known for elegant timing and effortless six-hitting.",
      "A former India captain and opening batter.",
      "He is famously associated with the pull shot.",
    ],
    statClue: "This Indian batter has scored multiple ODI double-centuries.",
    momentClue: "Think of the 2024 T20 World Cup-winning India captain.",
  },
  {
    id: "bumrah",
    name: "Jasprit Bumrah",
    jersey: "93",
    role: "Fast bowler",
    difficulty: "Medium",
    image: "/images/jasprit-bumrah.jpg",
    clues: [
      "A fast bowler with an unusual action.",
      "Known for yorkers and control at the death.",
      "His run-up and release are highly distinctive.",
    ],
    statClue: "This Indian fast bowler is known for performing across all three formats.",
    momentClue: "Think of the match-winning spells in India's 2024 T20 World Cup campaign.",
  },
  {
    id: "hardik",
    name: "Hardik Pandya",
    jersey: "33",
    role: "All-rounder",
    difficulty: "Medium",
    image: "/images/hardik-pandya.jpg",
    clues: [
      "An all-rounder who can change a match with bat or ball.",
      "Known for powerful hitting and seam bowling.",
      "Often features in the middle and death overs.",
    ],
    statClue: "This Indian all-rounder has played important finishing roles in limited-overs cricket.",
    momentClue: "Think of the final over of the 2024 T20 World Cup final.",
  },
  {
    id: "jadeja",
    name: "Ravindra Jadeja",
    jersey: "8",
    role: "All-rounder",
    difficulty: "Medium",
    image: "/images/ravindra-jadeja.jpg",
    clues: [
      "A left-handed batter and left-arm spin bowler.",
      "Known for athletic fielding and direct hits.",
      "Often called one of India's finest fielders.",
    ],
    statClue: "This Indian all-rounder contributes with batting, spin bowling and elite fielding.",
    momentClue: "Think of the dramatic finish to the 2023 IPL final.",
  },
  {
    id: "gill",
    name: "Shubman Gill",
    jersey: "77",
    role: "Top-order batter",
    difficulty: "Medium",
    image: "/images/shubman-gill.jpg",
    clues: [
      "A stylish top-order batter.",
      "Known for elegant stroke play and timing.",
      "Has captained an IPL franchise.",
    ],
    statClue: "This batter scored a double-century in ODI cricket at a young age.",
    momentClue: "Think of the 2023 ODI World Cup and India's top order.",
  },
  {
    id: "pant",
    name: "Rishabh Pant",
    jersey: "17",
    role: "Wicketkeeper-batter",
    difficulty: "Medium",
    image: "/images/rishabh-pant.jpg",
    clues: [
      "A left-handed wicketkeeper-batter.",
      "Known for unconventional attacking shots.",
      "Can change the tempo of a Test match.",
    ],
    statClue: "This Indian wicketkeeper-batter has scored memorable overseas Test centuries.",
    momentClue: "Think of India's famous 2021 Test series win in Australia.",
  },
  {
    id: "sky",
    name: "Suryakumar Yadav",
    jersey: "63",
    role: "Middle-order batter",
    difficulty: "Expert",
    image: "/images/suryakumar-yadav.jpg",
    clues: [
      "A 360-degree batter who plays shots all around the ground.",
      "Known for innovative shots behind square.",
      "He has captained India in T20 internationals.",
    ],
    statClue: "This Indian batter has been ranked among the top T20I batters in the world.",
    momentClue: "Think of the spectacular catch in the 2024 T20 World Cup final.",
  },
  {
    id: "siraj",
    name: "Mohammed Siraj",
    jersey: "73",
    role: "Fast bowler",
    difficulty: "Expert",
    image: "/images/mohammed-siraj.jpg",
    clues: [
      "An energetic Indian fast bowler.",
      "Known for attacking the stumps and building pressure.",
      "Has delivered important spells in overseas conditions.",
    ],
    statClue: "This fast bowler has taken a memorable ODI five-wicket haul at Lord's.",
    momentClue: "Think of India's 2023 Asia Cup final against Sri Lanka.",
  },
  {
    id: "tilak",
    name: "Tilak Varma",
    jersey: "72",
    role: "Middle-order batter",
    difficulty: "Expert",
    image: "/images/tilak-varma.jpg",
    clues: [
      "A left-handed Indian middle-order batter.",
      "Known for composure in pressure situations.",
      "Has represented India in T20 internationals.",
    ],
    statClue: "This young Indian batter has played important middle-order roles in T20 cricket.",
    momentClue: "Think of India's recent T20I middle-order batting group.",
  },
  {
    id: "nitish",
    name: "Nitish Kumar Reddy",
    jersey: "na",
    role: "All-rounder",
    difficulty: "Expert",
    image: "/images/nitish-kumar-reddy.jpg",
    clues: [
      "A young Indian seam-bowling all-rounder.",
      "Known for contributing in the middle order.",
      "Made his international debut in 2024.",
    ],
    statClue: "This Indian all-rounder scored a maiden Test century in Australia.",
    momentClue: "Think of the Boxing Day Test at the MCG in 2024.",
  },
];

const MODES: {
  id: Mode;
  title: string;
  description: string;
  icon: typeof ScanEye;
  tag: string;
}[] = [
  {
    id: "silhouette",
    title: "Silhouette Mystery",
    description: "Recognise the player from their actual cricket pose.",
    icon: ScanEye,
    tag: "FLAGSHIP",
  },
  {
    id: "jersey",
    title: "Decode the Jersey",
    description: "Identify the player from their jersey number.",
    icon: Shield,
    tag: "QUICK PLAY",
  },
  {
    id: "zoom",
    title: "The Zoom Mystery",
    description: "Study a close-up crop of the player's photograph.",
    icon: Eye,
    tag: "VISUAL",
  },
  {
    id: "stats",
    title: "Stat Detective",
    description: "Solve the identity using cricket clues.",
    icon: Lightbulb,
    tag: "KNOWLEDGE",
  },
  {
    id: "moment",
    title: "Name That Moment",
    description: "Identify the player from a famous cricket moment.",
    icon: Zap,
    tag: "MEMORY",
  },
];

const STORAGE_KEY = "tca-guess-player-scores-v1";
const NAME_KEY = "tca-guess-player-name-v1";
const STREAK_KEY = "tca-guess-player-streak-v1";

function getToday(): string {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDailyPlayer(date: string): Player {
  const numericDate = Number(date.replaceAll("-", ""));
  return PLAYERS[numericDate % PLAYERS.length];
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function getPoints(revealStage: number): number {
  if (revealStage === 0) return 100;
  if (revealStage === 1) return 75;
  if (revealStage === 2) return 50;
  if (revealStage === 3) return 25;
  return 10;
}

function modeLabel(mode: Mode): string {
  return MODES.find((item) => item.id === mode)?.title ?? mode;
}

function formatDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

export default function GuessThePlayerPage() {
  // Date is deliberately empty during prerender.
  // The browser's local date is assigned after the component mounts.
  const [today, setToday] = useState("");

  const [mode, setMode] = useState<Mode>("silhouette");
  const [difficulty, setDifficulty] = useState<"Mixed" | Difficulty>("Mixed");
  const [activePlayer, setActivePlayer] = useState<Player>(PLAYERS[0]);
  const [isDaily, setIsDaily] = useState(true);
  const [revealStage, setRevealStage] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [playerName, setPlayerName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [leaderboardTab, setLeaderboardTab] = useState<"daily" | "all">("daily");
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [assetMissing, setAssetMissing] = useState(false);
  const [alreadyPlayedToday, setAlreadyPlayedToday] = useState(false);
  const [streak, setStreak] = useState(0);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const currentDate = getToday();

    setToday(currentDate);
    setActivePlayer(getDailyPlayer(currentDate));

    try {
      const savedScores = localStorage.getItem(STORAGE_KEY);
      const savedName = localStorage.getItem(NAME_KEY);
      const savedStreak = localStorage.getItem(STREAK_KEY);

      if (savedScores) {
        const parsed = JSON.parse(savedScores) as ScoreEntry[];

        if (Array.isArray(parsed)) {
          setScores(parsed);
        }
      }

      if (savedName) {
        setPlayerName(savedName);
        setNameInput(savedName);
      }

      if (savedStreak) {
        setStreak(Number(savedStreak) || 0);
      }
    } catch {
      setNotice("Your browser could not load saved game progress.");
    }
  }, []);

  const [options, setOptions] = useState<Player[]>([]);

  useEffect(() => {
    const otherPlayers = shuffle(
      PLAYERS.filter((player) => player.id !== activePlayer.id)
    ).slice(0, 3);

    setOptions(shuffle([activePlayer, ...otherPlayers]));
  }, [activePlayer]);

  const currentClue =
    activePlayer.clues[Math.min(Math.max(revealStage - 1, 0), 2)];

  const pointsAvailable = getPoints(revealStage);
  const correct = submitted && selectedAnswer === activePlayer.id;

  const dailyScores = scores
    .filter((entry) => today !== "" && entry.date === today)
    .sort((a, b) => b.points - a.points);

  const allTimeScores = [...scores]
    .sort((a, b) => b.points - a.points)
    .slice(0, 20);

  const leaderboard =
    leaderboardTab === "daily" ? dailyScores : allTimeScores;

  function savePlayerName() {
    const cleanName = nameInput.trim().slice(0, 24);

    if (!cleanName) {
      setNotice("Enter a display name before playing.");
      return;
    }

    try {
      localStorage.setItem(NAME_KEY, cleanName);
      setPlayerName(cleanName);
      setNotice("Display name saved on this device.");
    } catch {
      setNotice("Your browser could not save the display name.");
    }
  }

  function resetRound() {
    setRevealStage(0);
    setSelectedAnswer("");
    setSubmitted(false);
    setAssetMissing(false);
    setNotice("");
  }

  function startDailyChallenge() {
    if (!today) return;

    setActivePlayer(getDailyPlayer(today));
    setMode("silhouette");
    setIsDaily(true);
    setDifficulty("Mixed");
    resetRound();

    const played = scores.some(
      (entry) => entry.date === today && entry.mode === "silhouette"
    );

    setAlreadyPlayedToday(played);
  }

  function startMode(nextMode: Mode) {
    const eligiblePlayers =
      difficulty === "Mixed"
        ? PLAYERS
        : PLAYERS.filter((player) => player.difficulty === difficulty);

    const pool = eligiblePlayers.length > 0 ? eligiblePlayers : PLAYERS;
    const nextPlayer = pool[Math.floor(Math.random() * pool.length)];

    setActivePlayer(nextPlayer);
    setMode(nextMode);
    setIsDaily(false);
    setAlreadyPlayedToday(false);
    resetRound();
  }

  function revealNext() {
    if (submitted || revealStage >= 4) return;

    setRevealStage((stage) => Math.min(stage + 1, 4));
  }

  function submitGuess() {
    if (!selectedAnswer || submitted || !today) return;

    setSubmitted(true);

    if (selectedAnswer !== activePlayer.id) {
      setNotice("Not quite! The answer will be revealed.");
      if (isDaily) setAlreadyPlayedToday(true);
      return;
    }

    const points = pointsAvailable;

    const entry: ScoreEntry = {
      name: playerName || "Guest",
      points,
      date: today,
      player: activePlayer.name,
      mode,
    };

    const nextScores = [...scores, entry];

    setScores(nextScores);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextScores));

      const nextStreak = streak + 1;
      setStreak(nextStreak);

      localStorage.setItem(STREAK_KEY, String(nextStreak));
    } catch {
      setNotice("Your score could not be saved in this browser.");
    }

    if (isDaily) setAlreadyPlayedToday(true);

    setNotice(`Correct! You earned ${points} points. Brilliant work!`);
  }

  function playAgain() {
    startMode(mode);
  }

  if (!today) {
    return (
      <main className="guess-page guess-loading">
        <div className="guess-loading-content">
          <Sparkles size={32} />
          <h1>Preparing Today's Mystery</h1>
          <p>Getting your cricket challenge ready...</p>
        </div>

        <style jsx global>{`
          .guess-page {
            min-height: 100vh;
            background: #0a1931;
            color: #f4e7d6;
          }

          .guess-loading {
            display: grid;
            place-items: center;
            padding: 30px;
          }

          .guess-loading-content {
            text-align: center;
          }

          .guess-loading-content svg {
            margin: 0 auto 18px;
            color: #d2b48c;
          }

          .guess-loading-content h1 {
            font-family: Georgia, serif;
            font-size: 30px;
            font-weight: 400;
          }

          .guess-loading-content p {
            margin-top: 12px;
            color: #b3cfe5;
            font-size: 12px;
          }
        `}</style>
      </main>
    );
  }

  return (
    <main className="guess-page">
      <div className="guess-topline">
        <span>THE CRICKET ALCHEMIST</span>
        <span>CRICKET INTELLIGENCE Â· INTERACTIVE</span>
      </div>

      <header className="guess-hero">
        <div className="guess-hero-orbit orbit-a" />
        <div className="guess-hero-orbit orbit-b" />

        <div className="guess-hero-content">
          <div className="guess-eyebrow">
            <Sparkles size={14} />
            THE DAILY CRICKET IDENTITY GAME
          </div>

          <h1>
            WHO'S
            <span>THE PLAYER?</span>
          </h1>

          <p>
            One game. Five ways to test your cricket knowledge.
            Can you recognise India's finest?
          </p>

          <div className="guess-hero-pills">
            <span><CalendarDays size={13} /> DAILY MYSTERY</span>
            <span><Trophy size={13} /> EARN POINTS</span>
            <span><Flame size={13} /> BUILD YOUR STREAK</span>
          </div>
        </div>
      </header>

      <div className="guess-content">
        <section className="guess-dashboard">
          <div className="guess-welcome">
            <div>
              <p className="guess-section-label">WELCOME TO THE CHALLENGE</p>
              <h2>Think you know Indian cricket?</h2>
              <p>Look closely. Read the clues. Trust your cricket instincts.</p>
            </div>

            <div className="guess-player-name">
              <label htmlFor="guess-name">YOUR PLAYER NAME</label>
              <div className="guess-name-input">
                <input
                  id="guess-name"
                  value={nameInput}
                  onChange={(event) => setNameInput(event.target.value)}
                  placeholder="Enter your name"
                  maxLength={24}
                />
                <button type="button" onClick={savePlayerName}>SAVE</button>
              </div>
            </div>
          </div>

          <div className="guess-stat-grid">
            <div className="guess-stat-card">
              <CalendarDays size={18} />
              <strong>{dailyScores.length}</strong>
              <span>DAILY SCORES ON THIS DEVICE</span>
            </div>

            <div className="guess-stat-card">
              <Trophy size={18} />
              <strong>{scores.reduce((sum, item) => sum + item.points, 0)}</strong>
              <span>TOTAL POINTS</span>
            </div>

            <div className="guess-stat-card">
              <Flame size={18} />
              <strong>{streak}</strong>
              <span>CORRECT-GUESS STREAK</span>
            </div>
          </div>
        </section>

        <section className="guess-daily">
          <div className="guess-daily-heading">
            <div>
              <div className="guess-section-label">
                <Sparkles size={13} /> TODAY'S FEATURED CHALLENGE
              </div>
              <h2>The Daily Mystery</h2>
              <p>One Indian player. A fresh challenge every day.</p>
            </div>

            <div className="guess-date-stamp">
              <CalendarDays size={15} />
              {formatDate(today)}
            </div>
          </div>

          <div className="guess-daily-body">
            <div className="guess-daily-art">
              <div className="guess-daily-question">?</div>
              <span>INDIA EDITION</span>
            </div>

            <div className="guess-daily-copy">
              <span className="guess-gold-label">TODAY'S PLAYER IS HIDDEN</span>
              <h3>Can you identify the silhouette?</h3>
              <p>
                Start with the player's actual pose. Reveal clues one at a
                time, or uncover the original photo when you need help.
              </p>

              <div className="guess-daily-tags">
                <span>INDIAN PLAYERS</span>
                <span>MIXED DIFFICULTY</span>
                <span>UP TO 100 POINTS</span>
              </div>

              <button
                className="guess-primary-button"
                type="button"
                onClick={startDailyChallenge}
                disabled={alreadyPlayedToday}
              >
                {alreadyPlayedToday ? "DAILY CHALLENGE COMPLETED" : "PLAY TODAY'S CHALLENGE"}
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </section>

        <section className="guess-modes">
          <div className="guess-section-heading">
            <div>
              <p className="guess-section-label">CHOOSE YOUR GAME</p>
              <h2>Five ways to play.</h2>
              <p>Every mode tests a different kind of cricket knowledge.</p>
            </div>
            <div className="guess-mode-count">05 MODES</div>
          </div>

          <div className="guess-difficulty">
            <span>DIFFICULTY</span>
            {(["Mixed", "Easy", "Medium", "Expert"] as const).map((item) => (
              <button
                key={item}
                type="button"
                className={difficulty === item ? "selected" : ""}
                onClick={() => setDifficulty(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="guess-mode-grid">
            {MODES.map((item, index) => {
              const Icon = item.icon;

              return (
                <button
                  type="button"
                  className={`guess-mode-card ${
                    mode === item.id && !isDaily ? "mode-selected" : ""
                  }`}
                  key={item.id}
                  onClick={() => startMode(item.id)}
                >
                  <div className="guess-mode-top">
                    <span>0{index + 1}</span>
                    <span>{item.tag}</span>
                  </div>

                  <div className="guess-mode-icon">
                    <Icon size={25} strokeWidth={1.5} />
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <span className="guess-mode-play">
                    PLAY MODE <ChevronRight size={15} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="guess-game-panel" id="game">
          <div className="guess-game-heading">
            <div>
              <p className="guess-section-label">
                {isDaily ? "DAILY MYSTERY" : "FREE PLAY"}
              </p>
              <h2>{modeLabel(mode)}</h2>
              <p>
                {isDaily
                  ? "Today's featured Indian player challenge."
                  : "Your selected game mode is ready."}
              </p>
            </div>

            <span className="guess-round-badge">
              {isDaily ? "DAILY ROUND" : "PRACTICE ROUND"}
            </span>
          </div>

          <div className="guess-game-layout">
            <div className="guess-visual">
              <div className="guess-visual-top">
                <span><Eye size={13} /> PLAYER IDENTITY HIDDEN</span>
                <span>REVEAL {revealStage}/4</span>
              </div>

              <div className="guess-image-stage">
                {!assetMissing ? (
                  <img
                    src={activePlayer.image}
                    alt="Mystery Indian cricketer"
                    className={
                      revealStage === 0 && mode === "silhouette"
                        ? "player-photo player-silhouette"
                        : revealStage === 0 && mode === "zoom"
                          ? "player-photo player-zoom"
                          : "player-photo"
                    }
                    onError={() => setAssetMissing(true)}
                    style={{
                      clipPath:
                        revealStage > 0 && revealStage < 4
                          ? `inset(0 ${Math.max(0, 100 - revealStage * 25)}% 0 0)`
                          : undefined,
                    }}
                  />
                ) : (
                  <div className="guess-asset-placeholder">
                    <ImageIcon size={43} />
                    <strong>PLAYER PHOTO REQUIRED</strong>
                    <span>Add the permitted transparent player cutout to:</span>
                    <code>{activePlayer.image}</code>
                  </div>
                )}

                {mode === "jersey" && (
                  <div className="guess-jersey-overlay">
                    <span>JERSEY NUMBER</span>
                    <strong>{activePlayer.jersey === "na" ? "?" : activePlayer.jersey}</strong>
                    <small>INDIA</small>
                  </div>
                )}

                {mode === "stats" && (
                  <div className="guess-mode-clue-overlay">
                    <Lightbulb size={27} />
                    <span>STAT DETECTIVE</span>
                    <p>{activePlayer.statClue}</p>
                  </div>
                )}

                {mode === "moment" && (
                  <div className="guess-mode-clue-overlay">
                    <Star size={27} />
                    <span>NAME THAT MOMENT</span>
                    <p>{activePlayer.momentClue}</p>
                  </div>
                )}

                {revealStage === 4 && (
                  <div className="guess-reveal-stamp">IDENTITY REVEALED</div>
                )}
              </div>

              <div className="guess-reveal-progress">
                {[0, 1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={revealStage >= step ? "progress-active" : ""}
                  />
                ))}
              </div>

              <div className="guess-reveal-controls">
                <div>
                  <strong>{pointsAvailable}</strong>
                  <span>POINTS AVAILABLE</span>
                </div>

                <button
                  type="button"
                  onClick={revealNext}
                  disabled={revealStage >= 4 || submitted}
                >
                  <Eye size={15} />
                  {revealStage >= 4 ? "PHOTO REVEALED" : "REVEAL MORE"}
                </button>
              </div>
            </div>

            <div className="guess-answer-panel">
              <div className="guess-answer-title">
                <span>YOUR MISSION</span>
                <h3>Who is this cricketer?</h3>
                <p>Choose your answer. Each reveal reduces the points you can earn.</p>
              </div>

              {mode === "silhouette" && revealStage > 0 && (
                <div className="guess-clue-box">
                  <Lightbulb size={16} />
                  <p>{currentClue}</p>
                </div>
              )}

              {mode === "jersey" && (
                <div className="guess-clue-box">
                  <Shield size={16} />
                  <p>
                    Identify the Indian cricketer associated with the jersey
                    number shown in the image.
                  </p>
                </div>
              )}

              {mode === "zoom" && (
                <div className="guess-clue-box">
                  <ScanEye size={16} />
                  <p>
                    Study the zoomed photograph. Reveal more of the image if
                    you need another look.
                  </p>
                </div>
              )}

              {mode === "stats" && (
                <div className="guess-clue-box">
                  <Lightbulb size={16} />
                  <p>{activePlayer.statClue}</p>
                </div>
              )}

              {mode === "moment" && (
                <div className="guess-clue-box">
                  <Star size={16} />
                  <p>{activePlayer.momentClue}</p>
                </div>
              )}

              <div className="guess-options">
                {options.map((player, index) => (
                  <button
                    type="button"
                    key={player.id}
                    disabled={submitted}
                    className={`guess-option ${
                      selectedAnswer === player.id ? "option-selected" : ""
                    } ${
                      submitted && player.id === activePlayer.id
                        ? "option-correct"
                        : ""
                    } ${
                      submitted && selectedAnswer === player.id && !correct
                        ? "option-wrong"
                        : ""
                    }`}
                    onClick={() => setSelectedAnswer(player.id)}
                  >
                    <span>{String.fromCharCode(65 + index)}</span>
                    <strong>{player.name}</strong>
                    {submitted && player.id === activePlayer.id && <Check size={17} />}
                  </button>
                ))}
              </div>

              {!submitted ? (
                <button
                  type="button"
                  className="guess-submit-button"
                  disabled={!selectedAnswer}
                  onClick={submitGuess}
                >
                  LOCK MY ANSWER <ArrowRight size={16} />
                </button>
              ) : (
                <div className={`guess-result ${correct ? "result-correct" : "result-wrong"}`}>
                  {correct ? <Trophy size={22} /> : <HelpCircle size={22} />}
                  <div>
                    <strong>
                      {correct ? "BRILLIANT! CORRECT ANSWER." : "THE PLAYER WAS..."}
                    </strong>
                    <span>{activePlayer.name} Â· {activePlayer.role}</span>
                    {correct && <span>Points earned: {pointsAvailable}</span>}
                  </div>
                </div>
              )}

              {notice && <p className="guess-notice" role="status">{notice}</p>}

              {submitted && (
                <button
                  type="button"
                  className="guess-play-again"
                  onClick={playAgain}
                >
                  <RotateCcw size={15} /> PLAY ANOTHER ROUND
                </button>
              )}

              <div className="guess-rules-note">
                <LockKeyhole size={13} />
                <span>Demo version: scores are stored in this browser only.</span>
              </div>
            </div>
          </div>
        </section>

        <section className="guess-leaderboard">
          <div className="guess-section-heading">
            <div>
              <p className="guess-section-label">THE COMPETITION</p>
              <h2>Leaderboard.</h2>
              <p>See how your scores stack up on this device.</p>
            </div>

            <button
              type="button"
              className="guess-view-leaderboard"
              onClick={() => setShowLeaderboard(!showLeaderboard)}
            >
              {showLeaderboard ? "HIDE SCORES" : "VIEW SCORES"}
              <ArrowRight size={15} />
            </button>
          </div>

          {showLeaderboard && (
            <div className="guess-leaderboard-box">
              <div className="guess-leaderboard-tabs">
                <button
                  type="button"
                  className={leaderboardTab === "daily" ? "active" : ""}
                  onClick={() => setLeaderboardTab("daily")}
                >
                  <CalendarDays size={14} /> DAILY
                </button>

                <button
                  type="button"
                  className={leaderboardTab === "all" ? "active" : ""}
                  onClick={() => setLeaderboardTab("all")}
                >
                  <Trophy size={14} /> ALL-TIME
                </button>
              </div>

              {leaderboard.length > 0 ? (
                <div className="guess-score-list">
                  {leaderboard.map((entry, index) => (
                    <div
                      className="guess-score-row"
                      key={`${entry.date}-${entry.name}-${index}`}
                    >
                      <span className="guess-rank">
                        {index === 0 ? <Medal size={17} /> : `#${index + 1}`}
                      </span>

                      <div className="guess-score-player">
                        <strong>{entry.name}</strong>
                        <span>{entry.player} Â· {modeLabel(entry.mode)}</span>
                      </div>

                      <strong className="guess-score-points">{entry.points} PTS</strong>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="guess-empty-leaderboard">
                  <Trophy size={28} />
                  <strong>No scores yet.</strong>
                  <span>Play a challenge to start your leaderboard.</span>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="guess-how">
          <div>
            <p className="guess-section-label">HOW THE GAME WORKS</p>
            <h2>Observe. Decode. Identify.</h2>
          </div>

          <div className="guess-how-grid">
            <div><span>01</span><strong>OBSERVE</strong><p>Study the pose, jersey, photo or clue.</p></div>
            <div><span>02</span><strong>DECODE</strong><p>Use your cricket knowledge to narrow it down.</p></div>
            <div><span>03</span><strong>IDENTIFY</strong><p>Lock your answer and earn points.</p></div>
          </div>
        </section>
      </div>

      <footer className="guess-footer">
        <p>THE CRICKET ALCHEMIST</p>
        <h2>Cricket, understood.</h2>
        <span>EVIDENCE FIRST Â· CONTEXT MATTERS Â· GROWTH OVER LABELS</span>
      </footer>

      <style jsx global>{`
        .guess-page {
          min-height: 100vh;
          overflow: hidden;
          background: #0a1931;
          color: #f4e7d6;
        }
        .guess-page * { box-sizing: border-box; }
        .guess-topline {
          display:flex; justify-content:space-between; gap:15px;
          padding:14px 5.5%; border-bottom:1px solid rgba(210,180,140,.15);
          color:#8da9c2; font-size:8px; letter-spacing:2px;
        }
        .guess-hero {
          position:relative; display:flex; justify-content:center; align-items:center;
          min-height:410px; padding:75px 24px; overflow:hidden; text-align:center;
          background:radial-gradient(ellipse at 50% 0%,rgba(72,115,153,.34),transparent 65%),
          linear-gradient(145deg,#142f50,#0a1931 75%);
          border-bottom:1px solid rgba(210,180,140,.22);
        }
        .guess-hero-content {position:relative;z-index:1;max-width:800px}
        .guess-hero-orbit {
          position:absolute; width:390px;height:390px;border:1px solid rgba(210,180,140,.09);
          border-radius:50%;pointer-events:none;
        }
        .orbit-a {left:-180px;top:-220px}
        .orbit-b {right:-190px;bottom:-250px;width:500px;height:500px}
        .guess-eyebrow {
          display:flex;justify-content:center;align-items:center;gap:10px;
          color:#d2b48c;font-size:9px;letter-spacing:2.5px;
        }
        .guess-hero h1 {
          margin:26px 0 16px;font-family:Georgia,serif;font-weight:400;
          font-size:clamp(53px,9vw,95px);line-height:.94;letter-spacing:-2px;
        }
        .guess-hero h1 span {display:block;margin-top:12px;color:#d2b48c;font-size:.68em;letter-spacing:5px}
        .guess-hero-content>p {max-width:550px;margin:0 auto;color:#b3cfe5;font-size:13px;line-height:1.9}
        .guess-hero-pills {display:flex;justify-content:center;flex-wrap:wrap;gap:20px;margin-top:30px}
        .guess-hero-pills span {display:flex;align-items:center;gap:7px;color:#a9bfd2;font-size:8px;letter-spacing:1.2px}
        .guess-hero-pills svg {color:#d2b48c}
        .guess-content {max-width:1160px;margin:auto;padding:55px 28px 90px}
        .guess-welcome {display:flex;justify-content:space-between;align-items:flex-end;gap:30px}
        .guess-section-label {display:flex;align-items:center;gap:8px;color:#d2b48c;font-size:9px;letter-spacing:2px}
        .guess-welcome h2,.guess-section-heading h2,.guess-daily-heading h2,.guess-game-heading h2,.guess-how h2 {
          margin:11px 0;color:#f4e7d6;font-family:Georgia,serif;font-size:clamp(27px,4vw,37px);font-weight:400
        }
        .guess-welcome p:not(.guess-section-label),.guess-section-heading p,.guess-daily-heading p,.guess-game-heading p {
          color:#9db8d0;font-size:11px;line-height:1.8
        }
        .guess-player-name {width:min(320px,100%)}
        .guess-player-name label {display:block;margin-bottom:9px;color:#8da9c2;font-size:8px;letter-spacing:1.5px}
        .guess-name-input {display:flex;border:1px solid rgba(210,180,140,.3);border-radius:3px;overflow:hidden}
        .guess-name-input input {width:100%;min-width:0;padding:13px;background:#102844;border:0;outline:0;color:#f4e7d6;font-size:11px}
        .guess-name-input button {padding:0 15px;background:#d2b48c;border:0;color:#0a1931;font-size:9px;font-weight:700;letter-spacing:1px;cursor:pointer}
        .guess-stat-grid {display:grid;grid-template-columns:repeat(3,1fr);gap:13px;margin:30px 0 65px}
        .guess-stat-card {display:grid;grid-template-columns:25px 1fr;column-gap:12px;align-items:center;padding:18px;border:1px solid rgba(195,211,224,.15);background:rgba(20,47,80,.35)}
        .guess-stat-card svg {grid-row:span 2;color:#d2b48c}
        .guess-stat-card strong {color:#f4e7d6;font-family:Georgia,serif;font-size:24px;font-weight:400}
        .guess-stat-card span {color:#8da9c2;font-size:7px;letter-spacing:1px}
        .guess-daily {padding:30px;border:1px solid rgba(210,180,140,.4);border-radius:5px;background:radial-gradient(ellipse at 85% 45%,rgba(74,111,148,.3),transparent 45%),linear-gradient(115deg,#173858,#0a1931)}
        .guess-daily-heading {display:flex;justify-content:space-between;align-items:flex-start;gap:15px}
        .guess-date-stamp {display:flex;align-items:center;gap:8px;color:#d2b48c;font-size:9px;white-space:nowrap}
        .guess-daily-body {display:grid;grid-template-columns:220px 1fr;align-items:center;gap:35px;margin-top:25px}
        .guess-daily-art {position:relative;display:grid;place-items:center;min-height:190px;border:1px solid rgba(210,180,140,.25);background:linear-gradient(145deg,rgba(210,180,140,.09),rgba(4,14,29,.7))}
        .guess-daily-question {display:grid;place-items:center;width:110px;height:140px;border:1px solid rgba(210,180,140,.5);border-radius:48% 48% 8px 8px;color:#d2b48c;font-family:Georgia,serif;font-size:85px;background:rgba(210,180,140,.08)}
        .guess-daily-art>span {position:absolute;bottom:13px;color:#d2b48c;font-size:8px;letter-spacing:2px}
        .guess-gold-label {color:#d2b48c;font-size:8px;letter-spacing:1.8px}
        .guess-daily-copy h3 {margin:10px 0;color:#f4e7d6;font-family:Georgia,serif;font-size:27px;font-weight:400}
        .guess-daily-copy>p {max-width:590px;color:#a9bfd2;font-size:11px;line-height:1.8}
        .guess-daily-tags {display:flex;flex-wrap:wrap;gap:9px;margin-top:18px}
        .guess-daily-tags span {padding:7px 9px;border:1px solid rgba(210,180,140,.24);color:#d2b48c;font-size:7px;letter-spacing:1px}
        .guess-primary-button,.guess-submit-button {
          display:inline-flex;justify-content:center;align-items:center;gap:13px;margin-top:22px;padding:14px 18px;
          border:1px solid #d2b48c;border-radius:3px;background:#d2b48c;color:#0a1931;
          font-size:9px;font-weight:700;letter-spacing:1.2px;cursor:pointer;transition:.2s
        }
        .guess-primary-button:hover,.guess-submit-button:hover:not(:disabled) {background:#f4e7d6;border-color:#f4e7d6}
        .guess-primary-button:disabled {opacity:.5;cursor:not-allowed}
        .guess-section-heading {display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:24px}
        .guess-modes {padding-top:75px}
        .guess-mode-count {color:#d2b48c;font-size:9px;letter-spacing:1.5px}
        .guess-difficulty {display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:25px 0}
        .guess-difficulty>span {margin-right:8px;color:#8da9c2;font-size:8px;letter-spacing:1.5px}
        .guess-difficulty button {padding:8px 13px;border:1px solid rgba(195,211,224,.2);border-radius:30px;background:transparent;color:#9db8d0;font-size:9px;cursor:pointer}
        .guess-difficulty button.selected {border-color:#d2b48c;background:rgba(210,180,140,.12);color:#d2b48c}
        .guess-mode-grid {display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:11px}
        .guess-mode-card {min-height:220px;padding:17px 14px;border:1px solid rgba(195,211,224,.16);border-radius:4px;background:linear-gradient(145deg,rgba(20,47,80,.65),rgba(10,25,49,.8));color:inherit;text-align:left;cursor:pointer;transition:.2s}
        .guess-mode-card:hover,.guess-mode-card.mode-selected {transform:translateY(-3px);border-color:#d2b48c}
        .guess-mode-top {display:flex;justify-content:space-between;gap:5px;color:#8da9c2;font-size:7px;letter-spacing:1px}
        .guess-mode-top span:last-child {color:#d2b48c}
        .guess-mode-icon {display:grid;place-items:center;width:46px;height:46px;margin:21px 0 14px;border:1px solid rgba(210,180,140,.4);border-radius:50%;color:#d2b48c}
        .guess-mode-card h3 {min-height:39px;color:#f4e7d6;font-family:Georgia,serif;font-size:15px;font-weight:400;line-height:1.3}
        .guess-mode-card p {min-height:48px;margin-top:7px;color:#8da9c2;font-size:9px;line-height:1.7}
        .guess-mode-play {display:flex;align-items:center;gap:5px;margin-top:12px;color:#d2b48c;font-size:7px;letter-spacing:1px}
        .guess-game-panel {margin-top:80px;padding:30px;border:1px solid rgba(210,180,140,.3);border-radius:5px;background:linear-gradient(145deg,rgba(20,47,80,.48),rgba(10,25,49,.8))}
        .guess-game-heading {display:flex;justify-content:space-between;align-items:flex-start;gap:15px;margin-bottom:25px}
        .guess-round-badge {padding:8px 11px;border:1px solid rgba(210,180,140,.35);color:#d2b48c;font-size:8px;letter-spacing:1px}
        .guess-game-layout {display:grid;grid-template-columns:minmax(0,1.05fr) minmax(300px,.95fr);gap:25px}
        .guess-visual {min-width:0}
        .guess-visual-top {display:flex;justify-content:space-between;gap:10px;padding:12px;background:#071426;color:#8da9c2;font-size:8px;letter-spacing:1px}
        .guess-visual-top span {display:flex;align-items:center;gap:6px}
        .guess-image-stage {position:relative;display:grid;place-items:center;min-height:350px;overflow:hidden;background:radial-gradient(ellipse at 50% 70%,#244565,#0b1b30 65%);border:1px solid rgba(210,180,140,.15)}
        .player-photo {display:block;width:100%;height:350px;object-fit:contain;object-position:center bottom;transition:filter .5s,clip-path .5s}
        .player-silhouette {filter:brightness(0) saturate(100%)}
        .player-zoom {transform:scale(2.25);object-fit:cover}
        .guess-asset-placeholder {display:flex;flex-direction:column;align-items:center;gap:12px;max-width:290px;padding:25px;text-align:center;color:#d2b48c}
        .guess-asset-placeholder strong {font-size:10px;letter-spacing:1.5px}
        .guess-asset-placeholder span {color:#9db8d0;font-size:10px;line-height:1.6}
        .guess-asset-placeholder code {max-width:100%;overflow-wrap:anywhere;color:#f4e7d6;font-size:9px}
        .guess-jersey-overlay,.guess-mode-clue-overlay {position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:25px;background:rgba(7,20,38,.88);text-align:center}
        .guess-jersey-overlay span,.guess-mode-clue-overlay span {color:#d2b48c;font-size:9px;letter-spacing:2px}
        .guess-jersey-overlay strong {color:#f4e7d6;font-family:Georgia,serif;font-size:115px;font-weight:400}
        .guess-jersey-overlay small {color:#9db8d0;letter-spacing:4px}
        .guess-mode-clue-overlay svg {color:#d2b48c}
        .guess-mode-clue-overlay p {max-width:380px;color:#f4e7d6;font-family:Georgia,serif;font-size:21px;line-height:1.5}
        .guess-reveal-stamp {position:absolute;right:12px;bottom:12px;padding:9px 12px;background:#d2b48c;color:#0a1931;font-size:8px;font-weight:700;letter-spacing:1.3px}
        .guess-reveal-progress {display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-top:9px}
        .guess-reveal-progress span {height:3px;background:rgba(195,211,224,.17)}
        .guess-reveal-progress span.progress-active {background:#d2b48c}
        .guess-reveal-controls {display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:15px}
        .guess-reveal-controls>div {display:flex;align-items:center;gap:9px}
        .guess-reveal-controls strong {color:#d2b48c;font-family:Georgia,serif;font-size:25px;font-weight:400}
        .guess-reveal-controls span {color:#8da9c2;font-size:7px;letter-spacing:1px}
        .guess-reveal-controls button {display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid rgba(210,180,140,.4);background:transparent;color:#d2b48c;font-size:8px;letter-spacing:1px;cursor:pointer}
        .guess-reveal-controls button:disabled {opacity:.45;cursor:not-allowed}
        .guess-answer-panel {padding:22px;border:1px solid rgba(195,211,224,.13);background:rgba(5,17,33,.42)}
        .guess-answer-title>span {color:#d2b48c;font-size:8px;letter-spacing:2px}
        .guess-answer-title h3 {margin:10px 0;color:#f4e7d6;font-family:Georgia,serif;font-size:25px;font-weight:400}
        .guess-answer-title p {color:#8da9c2;font-size:10px;line-height:1.7}
        .guess-clue-box {display:flex;align-items:flex-start;gap:10px;margin:19px 0;padding:13px;border-left:2px solid #d2b48c;background:rgba(210,180,140,.07)}
        .guess-clue-box svg {flex:0 0 auto;color:#d2b48c}
        .guess-clue-box p {color:#b3cfe5;font-size:10px;line-height:1.7}
        .guess-options {display:grid;gap:8px;margin-top:20px}
        .guess-option {display:flex;align-items:center;gap:12px;width:100%;padding:13px;border:1px solid rgba(195,211,224,.17);background:rgba(20,47,80,.35);color:#f4e7d6;text-align:left;cursor:pointer}
        .guess-option>span {display:grid;place-items:center;width:25px;height:25px;border:1px solid rgba(210,180,140,.35);border-radius:50%;color:#d2b48c;font-size:9px}
        .guess-option strong {flex:1;font-size:10px;font-weight:500}
        .guess-option.option-selected {border-color:#d2b48c;background:rgba(210,180,140,.1)}
        .guess-option.option-correct {border-color:#6bbd91}
        .guess-option.option-correct>svg {color:#6bbd91}
        .guess-option.option-wrong {border-color:#d77e7e}
        .guess-option:disabled {cursor:default}
        .guess-submit-button {width:100%}
        .guess-submit-button:disabled {opacity:.4;cursor:not-allowed}
        .guess-result {display:flex;align-items:flex-start;gap:12px;margin-top:18px;padding:15px;border:1px solid rgba(210,180,140,.3);background:rgba(210,180,140,.07)}
        .guess-result svg {flex:0 0 auto;color:#d2b48c}
        .guess-result div {display:flex;flex-direction:column;gap:6px}
        .guess-result strong {color:#d2b48c;font-size:9px;letter-spacing:1px}
        .guess-result span {color:#b3cfe5;font-size:10px}
        .result-correct {border-color:rgba(107,189,145,.5)}
        .result-wrong {border-color:rgba(215,126,126,.5)}
        .guess-notice {margin-top:12px;color:#d2b48c;font-size:10px;line-height:1.6}
        .guess-play-again {display:flex;align-items:center;gap:8px;margin-top:16px;padding:10px 0;border:0;background:transparent;color:#d2b48c;font-size:8px;letter-spacing:1px;cursor:pointer}
        .guess-rules-note {display:flex;align-items:center;gap:7px;margin-top:20px;color:#718ba5;font-size:8px;line-height:1.5}
        .guess-leaderboard {padding-top:80px}
        .guess-view-leaderboard {display:flex;align-items:center;gap:9px;padding:11px 14px;border:1px solid rgba(210,180,140,.4);background:transparent;color:#d2b48c;font-size:8px;letter-spacing:1px;cursor:pointer}
        .guess-leaderboard-box {padding:20px;border:1px solid rgba(210,180,140,.25);background:rgba(20,47,80,.28)}
        .guess-leaderboard-tabs {display:flex;gap:8px;margin-bottom:15px}
        .guess-leaderboard-tabs button {display:flex;align-items:center;gap:8px;padding:10px 13px;border:1px solid rgba(195,211,224,.17);background:transparent;color:#9db8d0;font-size:8px;letter-spacing:1px;cursor:pointer}
        .guess-leaderboard-tabs button.active {border-color:#d2b48c;color:#d2b48c;background:rgba(210,180,140,.08)}
        .guess-score-row {display:flex;align-items:center;gap:15px;padding:14px 5px;border-bottom:1px solid rgba(195,211,224,.1)}
        .guess-rank {display:grid;place-items:center;width:28px;color:#d2b48c;font-size:11px}
        .guess-score-player {display:flex;flex:1;flex-direction:column;gap:5px}
        .guess-score-player strong {color:#f4e7d6;font-size:11px;font-weight:500}
        .guess-score-player span {color:#8da9c2;font-size:8px}
        .guess-score-points {color:#d2b48c;font-size:10px;letter-spacing:1px}
        .guess-empty-leaderboard {display:flex;flex-direction:column;align-items:center;gap:10px;padding:35px;color:#8da9c2;text-align:center}
        .guess-empty-leaderboard svg {color:#d2b48c}
        .guess-empty-leaderboard strong {color:#f4e7d6;font-family:Georgia,serif;font-size:19px;font-weight:400}
        .guess-empty-leaderboard span {font-size:9px}
        .guess-how {display:flex;justify-content:space-between;gap:35px;padding-top:80px}
        .guess-how-grid {display:grid;grid-template-columns:repeat(3,1fr);gap:17px;max-width:650px}
        .guess-how-grid div {display:flex;flex-direction:column;gap:8px}
        .guess-how-grid span {color:#d2b48c;font-family:Georgia,serif;font-size:19px}
        .guess-how-grid strong {color:#f4e7d6;font-size:8px;letter-spacing:1px}
        .guess-how-grid p {color:#8da9c2;font-size:9px;line-height:1.7}
        .guess-footer {padding:55px 20px;border-top:1px solid rgba(210,180,140,.2);background:#0d203b;text-align:center}
        .guess-footer p {color:#d2b48c;font-size:8px;letter-spacing:2px}
        .guess-footer h2 {margin:12px 0;color:#f4e7d6;font-family:Georgia,serif;font-size:32px;font-weight:400}
        .guess-footer span {color:#718ba5;font-size:7px;letter-spacing:1.5px}
        @media(max-width:900px) {
          .guess-mode-grid {grid-template-columns:repeat(3,minmax(0,1fr))}
          .guess-game-layout {grid-template-columns:1fr}
          .guess-how {flex-direction:column}
        }
        @media(max-width:620px) {
          .guess-topline {font-size:7px;letter-spacing:1px}
          .guess-hero {min-height:350px;padding:60px 20px}
          .guess-hero h1 {font-size:59px}
          .guess-hero h1 span {letter-spacing:2px}
          .guess-content {padding:35px 17px 65px}
          .guess-welcome {align-items:stretch;flex-direction:column}
          .guess-player-name {width:100%}
          .guess-stat-grid {gap:7px;margin-bottom:45px}
          .guess-stat-card {grid-template-columns:1fr;gap:6px;padding:12px}
          .guess-stat-card svg {grid-row:auto}
          .guess-stat-card strong {font-size:20px}
          .guess-stat-card span {font-size:6px;line-height:1.5}
          .guess-daily {padding:20px}
          .guess-daily-heading {flex-direction:column}
          .guess-daily-body {grid-template-columns:1fr;gap:20px}
          .guess-daily-art {min-height:150px}
          .guess-daily-question {width:80px;height:100px;font-size:60px}
          .guess-mode-grid {grid-template-columns:repeat(2,minmax(0,1fr))}
          .guess-mode-card {min-height:210px}
          .guess-game-panel {padding:17px}
          .guess-game-heading {flex-direction:column}
          .guess-image-stage {min-height:280px}
          .player-photo {height:280px}
          .guess-answer-panel {padding:16px}
          .guess-how-grid {grid-template-columns:1fr;gap:20px}
          .guess-section-heading {align-items:flex-start;flex-direction:column}
        }
        @media(prefers-reduced-motion:reduce) {
          .guess-page * {scroll-behavior:auto!important;transition:none!important;animation:none!important}
        }
      `}</style>
    </main>
  );
}

