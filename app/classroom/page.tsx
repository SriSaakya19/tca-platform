
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  Lightbulb,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  X,
} from "lucide-react";

type Category =
  | "Basics"
  | "Batting"
  | "Bowling"
  | "Tactics"
  | "Advanced"
  | "Rules";

type Level = "Beginner" | "Intermediate" | "Advanced";

type Lesson = {
  id: number;
  category: Category;
  level: Level;
  question: string;
  shortAnswer: string;
  explanation: string;
  example: string;
  takeaway: string;
  readTime: string;
};

const lessons: Lesson[] = [
  {
    id: 1,
    category: "Basics",
    level: "Beginner",
    question: "What is an over in cricket?",
    shortAnswer:
      "An over consists of six legal deliveries bowled by one bowler.",
    explanation:
      "In a standard over, a bowler delivers six legal balls from one end of the pitch. After the over is completed, another bowler delivers from the opposite end. Wides and no-balls do not count towards the six legal deliveries.",
    example:
      "If a bowler delivers five legal balls and one wide, the over is not complete. The bowler must deliver one more legal ball.",
    takeaway:
      "An over means six legal deliveries, not necessarily six total deliveries.",
    readTime: "2 min",
  },
  {
    id: 2,
    category: "Basics",
    level: "Beginner",
    question: "What is the difference between an innings and overs?",
    shortAnswer:
      "An innings is a team's turn to bat. Overs describe how many sets of six legal deliveries are bowled.",
    explanation:
      "An innings is the period in which a team bats and attempts to score runs. The number of overs available depends on the format. A Test innings has no fixed over limit, while an ODI innings is normally limited to 50 overs and a T20 innings to 20 overs.",
    example:
      "In a T20 match, a team may score 175 runs in its 20-over innings.",
    takeaway:
      "An innings is the team's batting opportunity; overs measure the bowling workload within it.",
    readTime: "2 min",
  },
  {
    id: 3,
    category: "Batting",
    level: "Beginner",
    question: "What is batting average?",
    shortAnswer:
      "Batting average is total runs scored divided by the number of times a batter is dismissed.",
    explanation:
      "Batting average gives an indication of how many runs a batter scores per dismissal. Not-outs are not counted as dismissals, which is why the number of innings and dismissals can be different.",
    example:
      "A batter scores 300 runs and is dismissed 10 times. The batting average is 30.",
    takeaway:
      "Average describes runs per dismissal. It should be considered alongside format, role and sample size.",
    readTime: "3 min",
  },
  {
    id: 4,
    category: "Batting",
    level: "Beginner",
    question: "What is batting strike rate?",
    shortAnswer:
      "Strike rate measures how many runs a batter scores per 100 balls faced.",
    explanation:
      "Strike rate describes scoring speed. It is calculated by dividing runs scored by balls faced and multiplying by 100. Its interpretation depends on the format, batting position and match situation.",
    example:
      "A batter scores 60 runs from 40 balls. The strike rate is 150.",
    takeaway:
      "Strike rate describes scoring pace; a higher number is not automatically better in every format or situation.",
    readTime: "3 min",
  },
  {
    id: 5,
    category: "Batting",
    level: "Intermediate",
    question: "What is the difference between a four and a boundary?",
    shortAnswer:
      "A four is one type of boundary. A six is another.",
    explanation:
      "A boundary is scored when the ball reaches or crosses the boundary rope. If the ball reaches the boundary after touching the ground, the batting side normally receives four runs. If it crosses the boundary without touching the ground, the batting side normally receives six.",
    example:
      "A ball rolls to the boundary for four. A clean hit that clears the boundary without bouncing is six.",
    takeaway:
      "Four and six are both boundary scores, but they describe different outcomes.",
    readTime: "3 min",
  },
  {
    id: 6,
    category: "Bowling",
    level: "Beginner",
    question: "What is bowling economy?",
    shortAnswer:
      "Economy measures how many runs a bowler concedes per over.",
    explanation:
      "A bowler's economy rate is calculated by dividing the runs conceded by the number of overs bowled. It describes the rate at which runs are conceded, and should be interpreted in the context of format, role and match conditions.",
    example:
      "A bowler concedes 30 runs in 5 overs. The economy rate is 6 runs per over.",
    takeaway:
      "Economy describes runs conceded per over, not wickets taken.",
    readTime: "3 min",
  },
  {
    id: 7,
    category: "Bowling",
    level: "Intermediate",
    question: "What is the difference between bowling average and economy?",
    shortAnswer:
      "Bowling average measures runs conceded per wicket. Economy measures runs conceded per over.",
    explanation:
      "Bowling average is calculated by dividing runs conceded by wickets taken. Economy is calculated by dividing runs conceded by overs bowled. These metrics answer different questions: one relates runs to wickets, while the other relates runs to bowling workload.",
    example:
      "A bowler concedes 120 runs and takes 4 wickets. Their bowling average is 30. If they bowl 20 overs, their economy is 6.",
    takeaway:
      "Average and economy describe different aspects of bowling and should be read together with role and context.",
    readTime: "4 min",
  },
  {
    id: 8,
    category: "Bowling",
    level: "Advanced",
    question: "What is the difference between swing and seam bowling?",
    shortAnswer:
      "Swing is movement through the air. Seam movement occurs after the ball pitches.",
    explanation:
      "Swing bowling uses the ball's condition, seam orientation and airflow to create movement before the ball reaches the pitch. Seam movement occurs when the ball makes contact with the surface and deviates after pitching. Conditions and the bowler's skill influence both.",
    example:
      "A delivery that moves away from the batter while travelling through the air is swing. A delivery that changes direction after pitching because of the seam or surface is seam movement.",
    takeaway:
      "Swing happens in the air; seam movement happens off the pitch.",
    readTime: "4 min",
  },
  {
    id: 9,
    category: "Tactics",
    level: "Intermediate",
    question: "What is the powerplay in limited-overs cricket?",
    shortAnswer:
      "The powerplay is a period with specific fielding restrictions.",
    explanation:
      "During the powerplay, restrictions limit the number of fielders allowed outside the inner fielding circle. The exact overs and restrictions depend on the format and playing conditions. Teams use this phase to balance attacking batting with bowling plans.",
    example:
      "In a standard men's T20 international, the first six overs form the powerplay.",
    takeaway:
      "Powerplay is a fielding-restriction phase, not simply a period when batters must attack.",
    readTime: "3 min",
  },
  {
    id: 10,
    category: "Tactics",
    level: "Advanced",
    question: "How do field placements influence a bowling plan?",
    shortAnswer:
      "Field placements support a bowler's intended line, length and dismissal strategy.",
    explanation:
      "A captain and bowler work together to create a plan. Fielders can protect likely scoring areas, create catching opportunities or encourage a batter to play a particular shot. The best field depends on the batter, bowler, pitch, match situation and format.",
    example:
      "A captain may place a catcher in the slip cordon when a bowler is targeting an outside edge.",
    takeaway:
      "A field should support a bowling plan rather than be selected without considering the delivery strategy.",
    readTime: "5 min",
  },
  {
    id: 11,
    category: "Rules",
    level: "Intermediate",
    question: "What is LBW?",
    shortAnswer:
      "LBW means Leg Before Wicket. It is a dismissal governed by specific conditions in the Laws of Cricket.",
    explanation:
      "A batter can be given out LBW when the ball hits the batter's person rather than the bat, subject to the ball's pitching location, impact location, the relationship to the stumps and whether it would have hit the stumps. There are important exceptions, including the first point of contact being the bat.",
    example:
      "A legal delivery pitches in line, hits the batter's pad before the bat, and would have hit the stumps. Subject to the other conditions, the batter may be out LBW.",
    takeaway:
      "LBW is not simply a ball hitting the pad. The full dismissal conditions must be satisfied.",
    readTime: "4 min",
  },
  {
    id: 12,
    category: "Advanced",
    level: "Advanced",
    question: "How do analysts study phase-wise performance?",
    shortAnswer:
      "They divide an innings into meaningful phases and compare performance within each phase.",
    explanation:
      "Phase-wise analysis can separate powerplay, middle overs and death overs. Batting analysis may examine runs, balls faced, boundaries and dismissals. Bowling analysis may examine runs conceded, wickets, economy and delivery volume. The phase definitions should match the format and dataset.",
    example:
      "An analyst might compare a batter's scoring rate in the powerplay with their scoring rate in the middle overs, while also checking the number of balls faced in each phase.",
    takeaway:
      "Phase-wise analysis adds match context to statistics. Always check the sample size and the phase definitions.",
    readTime: "5 min",
  },
];

const categories: ("All" | Category)[] = [
  "All",
  "Basics",
  "Batting",
  "Bowling",
  "Tactics",
  "Advanced",
  "Rules",
];

const levels: ("All" | Level)[] = [
  "All",
  "Beginner",
  "Intermediate",
  "Advanced",
];

const categoryIcons: Record<Category, typeof BookOpen> = {
  Basics: BookOpen,
  Batting: Target,
  Bowling: ShieldCheck,
  Tactics: Brain,
  Advanced: Sparkles,
  Rules: CheckCircle2,
};

export default function ClassroomPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | Category>("All");
  const [level, setLevel] = useState<"All" | Level>("All");
  const [expanded, setExpanded] = useState<number | null>(1);

  const filteredLessons = useMemo(() => {
    const query = search.trim().toLowerCase();

    return lessons.filter((lesson) => {
      const matchesCategory =
        category === "All" || lesson.category === category;

      const matchesLevel =
        level === "All" || lesson.level === level;

      const searchableText = [
        lesson.question,
        lesson.shortAnswer,
        lesson.explanation,
        lesson.example,
        lesson.takeaway,
        lesson.category,
        lesson.level,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      return matchesCategory && matchesLevel && matchesSearch;
    });
  }, [search, category, level]);

  useEffect(() => {
    if (filteredLessons.length === 0) {
      setExpanded(null);
      return;
    }

    const expandedLessonStillVisible = filteredLessons.some(
      (lesson) => lesson.id === expanded
    );

    if (!expandedLessonStillVisible) {
      setExpanded(filteredLessons[0].id);
    }
  }, [filteredLessons, expanded]);

  const beginnerCount = lessons.filter(
    (lesson) => lesson.level === "Beginner"
  ).length;

  const intermediateCount = lessons.filter(
    (lesson) => lesson.level === "Intermediate"
  ).length;

  const advancedCount = lessons.filter(
    (lesson) => lesson.level === "Advanced"
  ).length;

  function clearFilters() {
    setSearch("");
    setCategory("All");
    setLevel("All");
    setExpanded(lessons[0].id);
  }

  return (
    <main className="classroom-page">
      <section className="classroom-hero">
        <div className="classroom-hero-inner">
          <div className="classroom-eyebrow">
            <span className="eyebrow-line" />
            THE CRICKET ALCHEMIST
            <span className="eyebrow-line" />
          </div>

          <h1>
            THE CRICKET
            <span>CLASSROOM</span>
          </h1>

          <p className="classroom-hero-description">
            Understand the game beyond the scoreboard.
            Learn the language, logic and tactics of cricket
            through clear explanations and meaningful examples.
          </p>

          <div className="classroom-hero-stats">
            <div>
              <strong>{lessons.length}</strong>
              <span>LESSONS</span>
            </div>
            <div>
              <strong>03</strong>
              <span>LEARNING LEVELS</span>
            </div>
            <div>
              <strong>06</strong>
              <span>CRICKET TOPICS</span>
            </div>
          </div>
        </div>
      </section>

      <div className="classroom-main">
        <section className="daily-challenge-card">
          <div className="challenge-card-content">
            <div className="challenge-card-eyebrow">
              <Sparkles size={14} />
              TCA ORIGINAL INTERACTIVE EXPERIENCE
            </div>

            <h2>
              THE ALCHEMIST:
              <span> WHO'S THE PLAYER?</span>
            </h2>

            <p>
              A mystery Indian cricketer. A hidden silhouette.
              Three clues. A progressive photo reveal.
              Can you identify the player?
            </p>

            <div className="challenge-card-meta">
              <span>
                <Trophy size={14} />
                EARN UP TO 100 POINTS
              </span>
              <span>
                <Clock3 size={14} />
                NEW DAILY CHALLENGE
              </span>
            </div>

            <Link
              href="/classroom/challenge"
              className="challenge-play-button"
            >
              PLAY TODAY'S CHALLENGE
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="challenge-card-art" aria-hidden="true">
            <div className="challenge-orbit orbit-one" />
            <div className="challenge-orbit orbit-two" />
            <div className="challenge-question-mark">?</div>
            <div className="challenge-art-label">
              WHO AM I?
            </div>
            <div className="challenge-art-number">
              TCA / 001
            </div>
          </div>
        </section>

        <section className="classroom-intro">
          <div>
            <p className="section-eyebrow">LEARN THE GAME</p>
            <h2>Cricket, made understandable.</h2>
            <p>
              Start with the fundamentals, explore the
              techniques and gradually understand the
              decisions that shape a cricket match.
            </p>
          </div>

          <div className="intro-decoration">
            <BookOpen size={32} strokeWidth={1.2} />
            <span>LEARN / UNDERSTAND / APPLY</span>
          </div>
        </section>

        <section className="learning-overview">
          <div className="learning-overview-heading">
            <div>
              <p className="section-eyebrow">YOUR LEARNING PATH</p>
              <h2>Choose your level.</h2>
            </div>
            <span className="lesson-total">
              {lessons.length} LESSONS AVAILABLE
            </span>
          </div>

          <div className="level-overview-grid">
            <button
              type="button"
              className={`level-overview-card beginner-card ${
                level === "Beginner" ? "level-card-active" : ""
              }`}
              onClick={() => {
                setLevel("Beginner");
                setCategory("All");
                setSearch("");
              }}
            >
              <span className="level-card-number">01</span>
              <span className="level-card-title">Beginner</span>
              <span className="level-card-description">
                Build your cricket foundations.
              </span>
              <strong>{beginnerCount} LESSONS</strong>
            </button>

            <button
              type="button"
              className={`level-overview-card intermediate-card ${
                level === "Intermediate" ? "level-card-active" : ""
              }`}
              onClick={() => {
                setLevel("Intermediate");
                setCategory("All");
                setSearch("");
              }}
            >
              <span className="level-card-number">02</span>
              <span className="level-card-title">Intermediate</span>
              <span className="level-card-description">
                Understand metrics and match situations.
              </span>
              <strong>{intermediateCount} LESSONS</strong>
            </button>

            <button
              type="button"
              className={`level-overview-card advanced-card ${
                level === "Advanced" ? "level-card-active" : ""
              }`}
              onClick={() => {
                setLevel("Advanced");
                setCategory("All");
                setSearch("");
              }}
            >
              <span className="level-card-number">03</span>
              <span className="level-card-title">Advanced</span>
              <span className="level-card-description">
                Explore tactics and analytical thinking.
              </span>
              <strong>{advancedCount} LESSONS</strong>
            </button>
          </div>
        </section>

        <section className="lesson-library">
          <div className="library-heading">
            <div>
              <p className="section-eyebrow">THE KNOWLEDGE LIBRARY</p>
              <h2>Explore cricket concepts.</h2>
              <p>
                Search, filter and open a lesson to learn more.
              </p>
            </div>

            <div className="library-count">
              <strong>{filteredLessons.length}</strong>
              <span> / {lessons.length} LESSONS</span>
            </div>
          </div>

          <div className="lesson-search">
            <Search size={18} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search cricket concepts, metrics or tactics..."
              aria-label="Search lessons"
            />

            {search && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="filter-section">
            <div className="filter-label">
              <span>TOPIC</span>
              <span className="filter-divider" />
            </div>

            <div className="filter-list">
              {categories.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`filter-chip ${
                    category === item ? "filter-chip-active" : ""
                  }`}
                  onClick={() => {
                    setCategory(item);
                    setLevel("All");
                    setSearch("");
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section level-filter-section">
            <div className="filter-label">
              <span>DIFFICULTY</span>
              <span className="filter-divider" />
            </div>

            <div className="filter-list">
              {levels.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`filter-chip level-chip ${
                    level === item ? "filter-chip-active" : ""
                  }`}
                  onClick={() => {
                    setLevel(item);
                    setCategory("All");
                    setSearch("");
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {(category !== "All" || level !== "All" || search) && (
            <div className="active-filters">
              <span>
                Showing:
                {category !== "All" ? ` ${category}` : ""}
                {level !== "All" ? ` · ${level}` : ""}
                {search ? ` · "${search}"` : ""}
              </span>

              <button type="button" onClick={clearFilters}>
                CLEAR ALL FILTERS
                <X size={13} />
              </button>
            </div>
          )}

          <div className="lesson-list">
            {filteredLessons.length > 0 ? (
              filteredLessons.map((lesson, index) => {
                const isExpanded = expanded === lesson.id;
                const CategoryIcon = categoryIcons[lesson.category];

                return (
                  <article
                    className={`lesson-card ${
                      isExpanded ? "lesson-card-expanded" : ""
                    }`}
                    key={lesson.id}
                  >
                    <button
                      type="button"
                      className="lesson-card-trigger"
                      onClick={() =>
                        setExpanded(isExpanded ? null : lesson.id)
                      }
                      aria-expanded={isExpanded}
                    >
                      <div className="lesson-number">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="lesson-main">
                        <div className="lesson-meta">
                          <span className="lesson-category">
                            <CategoryIcon size={12} />
                            {lesson.category}
                          </span>

                          <span className={`lesson-level level-${lesson.level.toLowerCase()}`}>
                            {lesson.level}
                          </span>

                          <span className="lesson-read-time">
                            <Clock3 size={12} />
                            {lesson.readTime}
                          </span>
                        </div>

                        <h3>{lesson.question}</h3>
                        <p className="lesson-short-answer">
                          {lesson.shortAnswer}
                        </p>
                      </div>

                      <div className="lesson-expand-icon">
                        {isExpanded ? (
                          <ChevronUp size={19} />
                        ) : (
                          <ChevronDown size={19} />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="lesson-expanded-content">
                        <div className="lesson-explanation">
                          <span className="content-label">
                            UNDERSTANDING THE CONCEPT
                          </span>
                          <p>{lesson.explanation}</p>
                        </div>

                        <div className="lesson-example">
                          <span className="content-label">
                            CRICKET EXAMPLE
                          </span>
                          <p>{lesson.example}</p>
                        </div>

                        <div className="lesson-takeaway">
                          <Lightbulb size={18} />
                          <div>
                            <span className="content-label">
                              THE KEY TAKEAWAY
                            </span>
                            <p>{lesson.takeaway}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            ) : (
              <div className="empty-lessons">
                <Search size={30} strokeWidth={1.3} />
                <h3>No lessons found.</h3>
                <p>
                  Try another search or clear your filters
                  to explore all available lessons.
                </p>
                <button type="button" onClick={clearFilters}>
                  SHOW ALL LESSONS
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="classroom-principle">
          <div className="principle-icon">
            <Brain size={25} strokeWidth={1.3} />
          </div>
          <div>
            <p className="section-eyebrow">THE TCA APPROACH</p>
            <h2>Understand the game. Think beyond the numbers.</h2>
            <p>
              Cricket intelligence begins with understanding
              context. Learn the concepts first, then explore
              how evidence helps explain the game.
            </p>
          </div>
        </section>
      </div>

      <footer className="classroom-footer">
        <p className="section-eyebrow">THE CRICKET ALCHEMIST</p>
        <h2>Cricket, understood.</h2>
        <p>
          Evidence first. Context matters. Growth over labels.
        </p>
        <Link href="/" className="classroom-home-link">
          BACK TO HOME <ArrowRight size={14} />
        </Link>
      </footer>

      <style jsx global>{`
        .classroom-page {
          min-height: 100vh;
          background: #0a1931;
          color: #f4e7d6;
          overflow: hidden;
        }

        .classroom-page * {
          box-sizing: border-box;
        }

        .classroom-hero {
          position: relative;
          padding: 85px 24px 75px;
          overflow: hidden;
          border-bottom: 1px solid rgba(210,180,140,.2);
          background:
            radial-gradient(ellipse at 50% 10%, rgba(46,88,127,.32), transparent 60%),
            linear-gradient(145deg, #142f50, #0a1931 72%);
          text-align: center;
        }

        .classroom-hero::before,
        .classroom-hero::after {
          position: absolute;
          content: "";
          width: 300px;
          height: 300px;
          border: 1px solid rgba(210,180,140,.08);
          border-radius: 50%;
          pointer-events: none;
        }

        .classroom-hero::before {
          top: -190px;
          left: -100px;
        }

        .classroom-hero::after {
          right: -100px;
          bottom: -220px;
        }

        .classroom-hero-inner {
          position: relative;
          z-index: 1;
          max-width: 900px;
          margin: auto;
        }

        .classroom-eyebrow {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 13px;
          color: #d2b48c;
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 3px;
        }

        .eyebrow-line {
          width: 32px;
          height: 1px;
          background: #d2b48c;
          opacity: .6;
        }

        .classroom-hero h1 {
          margin: 30px 0 20px;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: clamp(47px, 8vw, 88px);
          font-weight: 400;
          letter-spacing: -2px;
          line-height: .98;
        }

        .classroom-hero h1 span {
          display: block;
          margin-top: 12px;
          color: #d2b48c;
          font-size: .68em;
          letter-spacing: 5px;
        }

        .classroom-hero-description {
          max-width: 590px;
          margin: 0 auto;
          color: #b3cfe5;
          font-size: 13px;
          line-height: 1.9;
        }

        .classroom-hero-stats {
          display: flex;
          justify-content: center;
          gap: 65px;
          margin-top: 45px;
        }

        .classroom-hero-stats div {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .classroom-hero-stats strong {
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 28px;
          font-weight: 400;
        }

        .classroom-hero-stats span {
          color: #8da9c2;
          font-size: 8px;
          letter-spacing: 1.7px;
        }

        .classroom-main {
          max-width: 1160px;
          margin: auto;
          padding: 50px 28px 90px;
        }

        .daily-challenge-card {
          position: relative;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 30px;
          min-height: 270px;
          padding: 38px 42px;
          overflow: hidden;
          border: 1px solid rgba(210,180,140,.42);
          border-radius: 7px;
          background:
            radial-gradient(ellipse at 85% 50%, rgba(76,119,158,.28), transparent 48%),
            linear-gradient(115deg, #173858, #0c203a 65%, #0a1931);
        }

        .challenge-card-content {
          position: relative;
          z-index: 2;
          max-width: 660px;
        }

        .challenge-card-eyebrow {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #d2b48c;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .challenge-card h2 {
          margin: 18px 0 12px;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: clamp(27px, 4vw, 43px);
          font-weight: 400;
          line-height: 1.15;
        }

        .challenge-card h2 span {
          color: #d2b48c;
        }

        .challenge-card-content > p {
          max-width: 570px;
          color: #b3cfe5;
          font-size: 12px;
          line-height: 1.9;
        }

        .challenge-card-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          margin-top: 20px;
        }

        .challenge-card-meta span {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #9db8d0;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .challenge-card-meta svg {
          color: #d2b48c;
        }

        .challenge-play-button {
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 20px;
          margin-top: 24px;
          padding: 14px 19px;
          border: 1px solid #d2b48c;
          border-radius: 3px;
          color: #d2b48c;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.4px;
          text-decoration: none;
          transition: background .25s ease, color .25s ease;
        }

        .challenge-play-button:hover {
          background: #d2b48c;
          color: #0a1931;
        }

        .challenge-card-art {
          position: relative;
          display: grid;
          place-items: center;
          width: 230px;
          height: 210px;
          flex: 0 0 230px;
        }

        .challenge-orbit {
          position: absolute;
          border: 1px solid rgba(210,180,140,.25);
          border-radius: 50%;
        }

        .orbit-one {
          width: 190px;
          height: 190px;
        }

        .orbit-two {
          width: 145px;
          height: 145px;
          border-style: dashed;
          animation: classroom-orbit 28s linear infinite;
        }

        .challenge-question-mark {
          display: grid;
          place-items: center;
          width: 105px;
          height: 125px;
          border: 1px solid rgba(210,180,140,.5);
          border-radius: 50% 50% 8px 8px;
          background: linear-gradient(145deg, rgba(210,180,140,.2), rgba(10,25,49,.8));
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 80px;
          box-shadow: 0 0 45px rgba(210,180,140,.12);
        }

        .challenge-art-label,
        .challenge-art-number {
          position: absolute;
          color: #d2b48c;
          font-size: 8px;
          letter-spacing: 2px;
        }

        .challenge-art-label {
          bottom: -3px;
        }

        .challenge-art-number {
          top: 0;
          right: 0;
          color: #8da9c2;
        }

        @keyframes classroom-orbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .classroom-intro {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 30px;
          margin: 85px 0 45px;
        }

        .section-eyebrow {
          color: #d2b48c;
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 2.3px;
        }

        .classroom-intro h2,
        .learning-overview h2,
        .library-heading h2 {
          margin: 12px 0;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: clamp(27px, 4vw, 38px);
          font-weight: 400;
        }

        .classroom-intro > div:first-child > p:last-child,
        .library-heading > div:first-child > p:last-child {
          max-width: 610px;
          color: #9db8d0;
          font-size: 12px;
          line-height: 1.9;
        }

        .intro-decoration {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #d2b48c;
        }

        .intro-decoration span {
          max-width: 100px;
          color: #8da9c2;
          font-size: 8px;
          line-height: 1.7;
          letter-spacing: 1px;
        }

        .learning-overview {
          padding: 36px 0 70px;
          border-top: 1px solid rgba(210,180,140,.2);
          border-bottom: 1px solid rgba(210,180,140,.2);
        }

        .learning-overview-heading,
        .library-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-bottom: 25px;
        }

        .lesson-total {
          padding-bottom: 12px;
          color: #8da9c2;
          font-size: 8px;
          letter-spacing: 1.5px;
        }

        .level-overview-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0,1fr));
          gap: 14px;
        }

        .level-overview-card {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          min-height: 175px;
          padding: 23px;
          border: 1px solid rgba(195,211,224,.17);
          border-radius: 5px;
          background: linear-gradient(145deg, rgba(26,61,99,.55), rgba(10,25,49,.75));
          text-align: left;
          cursor: pointer;
          transition: border-color .25s ease, transform .25s ease, background .25s ease;
        }

        .level-overview-card:hover,
        .level-card-active {
          transform: translateY(-3px);
          border-color: #d2b48c;
          background: linear-gradient(145deg, rgba(43,77,108,.7), rgba(10,25,49,.9));
        }

        .level-card-number {
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 12px;
        }

        .level-card-title {
          margin-top: 16px;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 23px;
        }

        .level-card-description {
          margin-top: 7px;
          color: #9db8d0;
          font-size: 10px;
          line-height: 1.6;
        }

        .level-overview-card strong {
          margin-top: auto;
          padding-top: 20px;
          color: #d2b48c;
          font-size: 8px;
          letter-spacing: 1.5px;
        }

        .lesson-library {
          padding-top: 75px;
        }

        .library-count {
          padding-bottom: 14px;
          color: #8da9c2;
          font-size: 10px;
          letter-spacing: 1px;
          white-space: nowrap;
        }

        .library-count strong {
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 26px;
          font-weight: 400;
        }

        .lesson-search {
          display: flex;
          align-items: center;
          gap: 13px;
          margin: 30px 0 25px;
          padding: 0 17px;
          min-height: 53px;
          border: 1px solid rgba(195,211,224,.2);
          border-radius: 4px;
          background: rgba(20,47,80,.42);
          color: #8da9c2;
        }

        .lesson-search:focus-within {
          border-color: rgba(210,180,140,.7);
        }

        .lesson-search input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #f4e7d6;
          font-size: 12px;
        }

        .lesson-search input::placeholder {
          color: #718ba5;
        }

        .lesson-search input::-webkit-search-cancel-button {
          display: none;
        }

        .clear-search {
          display: grid;
          place-items: center;
          border: 0;
          background: transparent;
          color: #d2b48c;
          cursor: pointer;
        }

        .filter-section {
          display: flex;
          align-items: center;
          gap: 20px;
          margin: 18px 0;
        }

        .filter-label {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 95px;
          color: #8da9c2;
          font-size: 8px;
          letter-spacing: 1.5px;
        }

        .filter-divider {
          width: 20px;
          height: 1px;
          background: rgba(210,180,140,.4);
        }

        .filter-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .filter-chip {
          padding: 9px 14px;
          border: 1px solid rgba(195,211,224,.18);
          border-radius: 30px;
          background: transparent;
          color: #9db8d0;
          font-size: 9px;
          cursor: pointer;
          transition: all .2s ease;
        }

        .filter-chip:hover,
        .filter-chip-active {
          border-color: #d2b48c;
          background: rgba(210,180,140,.12);
          color: #d2b48c;
        }

        .active-filters {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin: 24px 0 15px;
          padding: 12px 15px;
          border: 1px solid rgba(210,180,140,.2);
          border-radius: 4px;
          background: rgba(210,180,140,.05);
          color: #b3cfe5;
          font-size: 10px;
        }

        .active-filters button {
          display: flex;
          align-items: center;
          gap: 6px;
          border: 0;
          background: transparent;
          color: #d2b48c;
          font-size: 8px;
          letter-spacing: 1px;
          cursor: pointer;
          white-space: nowrap;
        }

        .lesson-list {
          display: grid;
          gap: 11px;
          margin-top: 25px;
        }

        .lesson-card {
          overflow: hidden;
          border: 1px solid rgba(195,211,224,.16);
          border-radius: 5px;
          background: linear-gradient(110deg, rgba(20,47,80,.55), rgba(10,25,49,.72));
          transition: border-color .2s ease;
        }

        .lesson-card-expanded {
          border-color: rgba(210,180,140,.5);
        }

        .lesson-card-trigger {
          display: grid;
          grid-template-columns: 43px 1fr 30px;
          align-items: center;
          gap: 16px;
          width: 100%;
          padding: 22px;
          border: 0;
          background: transparent;
          text-align: left;
          cursor: pointer;
        }

        .lesson-number {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          border: 1px solid rgba(210,180,140,.35);
          border-radius: 50%;
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 12px;
        }

        .lesson-main {
          min-width: 0;
        }

        .lesson-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 13px;
          margin-bottom: 10px;
        }

        .lesson-category,
        .lesson-read-time {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #8da9c2;
          font-size: 8px;
          letter-spacing: .7px;
        }

        .lesson-category svg {
          color: #d2b48c;
        }

        .lesson-level {
          padding: 4px 8px;
          border-radius: 20px;
          font-size: 8px;
          letter-spacing: .5px;
        }

        .level-beginner {
          background: rgba(110,166,205,.13);
          color: #8fc1e2;
        }

        .level-intermediate {
          background: rgba(210,180,140,.13);
          color: #d2b48c;
        }

        .level-advanced {
          background: rgba(176,153,204,.13);
          color: #c5a9df;
        }

        .lesson-main h3 {
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 19px;
          font-weight: 400;
          line-height: 1.45;
        }

        .lesson-short-answer {
          margin-top: 6px;
          color: #9db8d0;
          font-size: 11px;
          line-height: 1.7;
        }

        .lesson-expand-icon {
          display: grid;
          place-items: center;
          color: #d2b48c;
        }

        .lesson-expanded-content {
          display: grid;
          gap: 15px;
          padding: 0 25px 25px 81px;
          animation: classroom-fade-in .25s ease;
        }

        @keyframes classroom-fade-in {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .lesson-explanation,
        .lesson-example {
          padding: 18px;
          border: 1px solid rgba(195,211,224,.12);
          border-radius: 4px;
          background: rgba(7,20,38,.36);
        }

        .content-label {
          display: block;
          margin-bottom: 9px;
          color: #d2b48c;
          font-size: 8px;
          font-weight: 600;
          letter-spacing: 1.5px;
        }

        .lesson-explanation p,
        .lesson-example p,
        .lesson-takeaway p {
          color: #b3cfe5;
          font-size: 11px;
          line-height: 1.9;
        }

        .lesson-takeaway {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 17px;
          border-left: 2px solid #d2b48c;
          background: rgba(210,180,140,.07);
        }

        .lesson-takeaway > svg {
          flex: 0 0 auto;
          color: #d2b48c;
        }

        .empty-lessons {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 65px 20px;
          border: 1px dashed rgba(210,180,140,.3);
          border-radius: 5px;
          color: #8da9c2;
          text-align: center;
        }

        .empty-lessons h3 {
          margin-top: 17px;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 25px;
          font-weight: 400;
        }

        .empty-lessons p {
          max-width: 380px;
          margin-top: 10px;
          font-size: 11px;
          line-height: 1.8;
        }

        .empty-lessons button {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 22px;
          padding: 12px 17px;
          border: 1px solid #d2b48c;
          background: transparent;
          color: #d2b48c;
          font-size: 9px;
          letter-spacing: 1px;
          cursor: pointer;
        }

        .classroom-principle {
          display: flex;
          align-items: flex-start;
          gap: 22px;
          margin-top: 85px;
          padding: 32px;
          border: 1px solid rgba(210,180,140,.22);
          border-radius: 5px;
          background: linear-gradient(110deg, rgba(26,61,99,.45), rgba(10,25,49,.7));
        }

        .principle-icon {
          display: grid;
          place-items: center;
          width: 50px;
          height: 50px;
          flex: 0 0 50px;
          border: 1px solid rgba(210,180,140,.4);
          border-radius: 50%;
          color: #d2b48c;
        }

        .classroom-principle h2 {
          margin: 9px 0;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 23px;
          font-weight: 400;
          line-height: 1.4;
        }

        .classroom-principle > div:last-child > p:last-child {
          max-width: 700px;
          color: #9db8d0;
          font-size: 11px;
          line-height: 1.9;
        }

        .classroom-footer {
          padding: 65px 24px;
          border-top: 1px solid rgba(210,180,140,.2);
          background: #0d203b;
          text-align: center;
        }

        .classroom-footer h2 {
          margin: 12px 0;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 34px;
          font-weight: 400;
        }

        .classroom-footer > p:not(.section-eyebrow) {
          color: #9db8d0;
          font-size: 11px;
        }

        .classroom-home-link {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-top: 24px;
          color: #d2b48c;
          font-size: 9px;
          letter-spacing: 1.5px;
          text-decoration: none;
        }

        @media (max-width: 760px) {
          .classroom-hero {
            padding: 65px 20px;
          }

          .classroom-main {
            padding: 35px 20px 65px;
          }

          .daily-challenge-card {
            padding: 28px;
          }

          .challenge-card-art {
            width: 150px;
            height: 170px;
            flex-basis: 150px;
          }

          .orbit-one {
            width: 145px;
            height: 145px;
          }

          .orbit-two {
            width: 115px;
            height: 115px;
          }

          .challenge-question-mark {
            width: 80px;
            height: 100px;
            font-size: 60px;
          }

          .classroom-intro {
            margin-top: 65px;
          }

          .filter-section {
            align-items: flex-start;
            flex-direction: column;
            gap: 11px;
          }

          .filter-label {
            min-width: 0;
          }

          .lesson-expanded-content {
            padding-left: 25px;
          }
        }

        @media (max-width: 560px) {
          .classroom-hero h1 {
            letter-spacing: -1px;
          }

          .classroom-hero h1 span {
            letter-spacing: 3px;
          }

          .classroom-hero-stats {
            gap: 25px;
          }

          .classroom-hero-stats strong {
            font-size: 23px;
          }

          .classroom-hero-stats span {
            font-size: 7px;
            letter-spacing: 1px;
          }

          .daily-challenge-card {
            min-height: auto;
            padding: 25px 20px;
          }

          .challenge-card-art {
            display: none;
          }

          .challenge-card-meta {
            flex-direction: column;
            gap: 10px;
          }

          .classroom-intro {
            align-items: flex-start;
          }

          .intro-decoration {
            display: none;
          }

          .learning-overview-heading,
          .library-heading {
            align-items: flex-start;
            flex-direction: column;
            gap: 4px;
          }

          .level-overview-grid {
            grid-template-columns: 1fr;
          }

          .level-overview-card {
            min-height: 145px;
          }

          .lesson-card-trigger {
            grid-template-columns: 34px 1fr 22px;
            gap: 10px;
            padding: 16px 12px;
          }

          .lesson-number {
            width: 32px;
            height: 32px;
            font-size: 10px;
          }

          .lesson-main h3 {
            font-size: 16px;
          }

          .lesson-short-answer {
            font-size: 10px;
          }

          .lesson-meta {
            gap: 8px;
          }

          .lesson-read-time {
            display: none;
          }

          .lesson-expanded-content {
            padding: 0 12px 16px;
          }

          .active-filters {
            align-items: flex-start;
            flex-direction: column;
          }

          .classroom-principle {
            padding: 22px 18px;
            gap: 14px;
          }

          .classroom-principle h2 {
            font-size: 19px;
          }

          .principle-icon {
            width: 40px;
            height: 40px;
            flex-basis: 40px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .classroom-page *,
          .classroom-page *::before,
          .classroom-page *::after {
            scroll-behavior: auto !important;
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
