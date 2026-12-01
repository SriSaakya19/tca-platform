
const CricketIcon = ({
  type,
}: {
  type: "bat" | "compass" | "stumps" | "target" | "evidence" | "layers" | "growth";
}) => {
  const common = {
    width: 28,
    height: 28,
    viewBox: "0 0 48 48",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (type) {
    case "bat":
      return (
        <svg {...common}>
          <path d="M13 39 31 8l6 4-18 31z" />
          <path d="m26 16 6 3M22 23l6 3M18 30l6 3" />
          <path d="m10 40 5-1" />
        </svg>
      );

    case "compass":
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="17" />
          <path d="m30 17-4 9-8 5 4-9z" />
          <path d="M24 4v4M24 40v4M4 24h4M40 24h4" />
        </svg>
      );

    case "stumps":
      return (
        <svg {...common}>
          <path d="M14 13v27M24 13v27M34 13v27" />
          <path d="M11 13h26M12 40h24" />
          <path d="M13 9h8M27 9h8" />
        </svg>
      );

    case "target":
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="17" />
          <circle cx="24" cy="24" r="10" />
          <circle cx="24" cy="24" r="3" />
          <path d="M24 3v7M24 38v7M3 24h7M38 24h7" />
        </svg>
      );

    case "evidence":
      return (
        <svg {...common}>
          <circle cx="20" cy="20" r="12" />
          <path d="m29 29 10 10" />
          <path d="m15 20 4 4 7-8" />
        </svg>
      );

    case "layers":
      return (
        <svg {...common}>
          <path d="m24 7 17 10-17 10L7 17z" />
          <path d="m7 25 17 10 17-10" />
          <path d="m7 33 17 10 17-10" />
        </svg>
      );

    case "growth":
      return (
        <svg {...common}>
          <path d="M24 41V19" />
          <path d="M24 29C12 29 8 22 8 12c10 0 16 6 16 17Z" />
          <path d="M24 23c0-10 6-16 16-16 0 10-6 16-16 16Z" />
          <path d="m24 29-9-10M24 23l9-9" />
        </svg>
      );
  }
};

const pillars = [
  {
    number: "01",
    title: "Your Strengths",
    description:
      "Discover the skills and performance patterns that consistently work in your game.",
    detail: "WHAT IS WORKING",
    icon: "bat" as const,
  },
  {
    number: "02",
    title: "Opportunities",
    description:
      "Identify areas where evidence suggests there is room to improve.",
    detail: "WHERE TO DEVELOP",
    icon: "compass" as const,
  },
  {
    number: "03",
    title: "Game Pattern",
    description:
      "Understand how your performance changes across situations, formats and phases.",
    detail: "HOW YOU PLAY",
    icon: "stumps" as const,
  },
  {
    number: "04",
    title: "Your Next Focus",
    description:
      "Translate performance evidence into clear and practical development priorities.",
    detail: "WHAT COMES NEXT",
    icon: "target" as const,
  },
];

const principles = [
  {
    number: "01",
    title: "Evidence First",
    description:
      "Every insight connects to relevant performance data, a defined sample and a transparent source.",
    icon: "evidence" as const,
  },
  {
    number: "02",
    title: "Context Matters",
    description:
      "Format, role, opposition and match situation shape how performance should be understood.",
    icon: "layers" as const,
  },
  {
    number: "03",
    title: "Growth Over Labels",
    description:
      "The objective is to support development, not reduce a player to a ranking or a single number.",
    icon: "growth" as const,
  },
];

export default function Home() {
  return (
    <>
      <main>
        {/* HERO */}
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">
                INDEPENDENT CRICKET INTELLIGENCE
              </p>

              <h1>
                CRICKET,
                <br />
                <span>UNDERSTOOD.</span>
              </h1>

              <p className="hero-description">
                The game has a story beyond the scorecard.
                We turn verified cricket performance data
                into meaningful insights through evidence,
                context and analysis.
              </p>

              <a href="#growth" className="primary-button">
                DISCOVER PLAYER GROWTH <span>↗</span>
              </a>

              <p className="hero-caption">
                PERFORMANCE &nbsp;·&nbsp; CONTEXT &nbsp;·&nbsp; DEVELOPMENT
              </p>
            </div>

            <div className="hero-panel">
              <p className="panel-label">
                THE TCA PERSPECTIVE &nbsp; / &nbsp; 001
              </p>

              <div className="hero-visual">
                <div className="visual-orbit orbit-one" />
                <div className="visual-orbit orbit-two" />
                <div className="visual-center">
                  <span>TCA</span>
                  <strong>01</strong>
                </div>
                <span className="visual-label visual-label-one">
                  EVIDENCE
                </span>
                <span className="visual-label visual-label-two">
                  INSIGHT
                </span>
                <span className="visual-label visual-label-three">
                  GROWTH
                </span>
              </div>

              <div className="panel-line" />

              <h2>
                Beyond numbers.
                <br />
                Towards understanding.
              </h2>

              <p className="panel-note">
                Performance is not just what happened.
                It is understanding why, how and what
                can happen next.
              </p>
            </div>
          </div>

          <div className="hero-bottom">
            <span>ANALYSE THE GAME DIFFERENTLY</span>
            <span>EST. WITH PURPOSE &nbsp; / &nbsp; TCA</span>
          </div>
        </section>

        {/* EDITORIAL INTRO */}
        <section className="section intro-section" id="about">
          <div className="intro-meta">
            <p className="eyebrow">01 / THE VISION</p>
            <span>AN INDEPENDENT APPROACH</span>
          </div>

          <div className="intro-content">
            <h2 className="section-heading">
              Every performance
              <br />
              has a story worth
              <br />
              <span className="gold-text">understanding.</span>
            </h2>

            <p className="section-description">
              TCA Cricket Intelligence is an independent
              cricket analytics initiative built around
              one belief: data becomes powerful when it
              becomes understandable.
            </p>
          </div>
        </section>

        {/* PLAYER GROWTH */}
        <section className="growth-section" id="growth">
          <div className="section growth-inner">
            <div className="section-topline">
              <p className="eyebrow">02 / THE FIRST PRODUCT</p>
              <span>PLAYER DEVELOPMENT SERIES</span>
            </div>

            <div className="growth-heading-row">
              <div>
                <h2 className="section-heading">
                  TCA Player Growth
                </h2>
                <p className="section-description">
                  Understand your game. Recognise your strengths.
                  Find your next opportunity.
                </p>
              </div>

              <div className="growth-index">
                <span>THE FRAMEWORK</span>
                <strong>04</strong>
                <span>DIMENSIONS</span>
              </div>
            </div>

            <div className="pillar-grid">
              {pillars.map((pillar) => (
                <article
                  className="pillar-card"
                  key={pillar.number}
                >
                  <div className="tca-card-icon">
                    <CricketIcon type={pillar.icon} />
                  </div>

                  <p className="pillar-detail">
                    {pillar.detail}
                  </p>

                  <h3>{pillar.title}</h3>

                  <p>{pillar.description}</p>
                </article>
              ))}
            </div>

            <div className="growth-footer">
              <span>BUILT AROUND PERFORMANCE EVIDENCE</span>
              <span>UNDERSTANDING BEFORE JUDGEMENT</span>
            </div>
          </div>
        </section>

        {/* METHODOLOGY */}
        <section className="method-section" id="methodology">
          <div className="method-inner">
            <div className="section-topline">
              <p className="eyebrow">03 / OUR METHODOLOGY</p>
              <span>THE FOUNDATION OF TRUST</span>
            </div>

            <h2 className="section-heading">
              Intelligence
              <br />
              built on <span className="gold-text">trust.</span>
            </h2>

            <p className="method-intro">
              Good analysis is not about making bigger claims.
              It is about asking better questions and showing
              the evidence behind every answer.
            </p>

            <div className="method-grid">
              {principles.map((principle) => (
                <article
                  className="method-item"
                  key={principle.number}
                >
                  <div className="tca-card-icon">
                    <CricketIcon type={principle.icon} />
                  </div>

                  <span className="pillar-number">
                    {principle.number}
                  </span>

                  <h3>{principle.title}</h3>

                  <p>{principle.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CLOSING */}
        <section className="closing-section">
          <p className="eyebrow">THE CRICKET ALCHEMIST</p>

          <h2>
            The game is complex.
            <br />
            <span>Understanding shouldn't be.</span>
          </h2>

          <a href="#growth" className="primary-button">
            EXPLORE OUR APPROACH ↗
          </a>
        </section>
      </main>

      <footer className="site-footer">
        <p>THE CRICKET ALCHEMIST</p>
        <p>TCA CRICKET INTELLIGENCE</p>
        <p>CRICKET, UNDERSTOOD.</p>
        <p>© 2026 TCA. BUILT WITH PURPOSE.</p>
      </footer>
    </>
  );
}
