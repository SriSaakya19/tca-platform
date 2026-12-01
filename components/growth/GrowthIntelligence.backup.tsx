
"use client";

import type { ReactNode } from "react";

export type GrowthDimension =
  | "strengths"
  | "opportunities"
  | "pattern"
  | "focus";

type GrowthIntelligenceProps = {
  selectedDimension: GrowthDimension;
  onSelectDimension: (dimension: GrowthDimension) => void;
  content: ReactNode;
};

const DIMENSIONS: {
  id: GrowthDimension;
  number: string;
  title: string;
  subtitle: string;
  description: string;
}[] = [
  {
    id: "strengths",
    number: "01",
    title: "Your Strengths",
    subtitle: "What is working",
    description:
      "Explore contributions and performance patterns supported by recorded match evidence.",
  },
  {
    id: "opportunities",
    number: "02",
    title: "Opportunities",
    subtitle: "What to investigate",
    description:
      "Identify areas that deserve deeper analysis without making unsupported weakness labels.",
  },
  {
    id: "pattern",
    number: "03",
    title: "Game Pattern",
    subtitle: "How your game varies",
    description:
      "Understand differences across formats and performance contexts where data is available.",
  },
  {
    id: "focus",
    number: "04",
    title: "Your Next Focus",
    subtitle: "Where to look next",
    description:
      "Discover the next evidence and analysis needed to understand performance more deeply.",
  },
];

export default function GrowthIntelligence({
  selectedDimension,
  onSelectDimension,
  content,
}: GrowthIntelligenceProps) {
  return (
    <section className="growth-intelligence">
      <div className="gi-heading">
        <span className="gi-eyebrow">THE TCA GROWTH FRAMEWORK</span>
        <h2>Understand your game.</h2>
        <p>
          Four perspectives. One evidence-led understanding of performance.
        </p>
      </div>

      <div className="gi-grid">
        {DIMENSIONS.map((item) => {
          const active = selectedDimension === item.id;

          return (
            <button
              key={item.id}
              type="button"
              className={`gi-card ${active ? "is-active" : ""}`}
              onClick={() => onSelectDimension(item.id)}
              aria-pressed={active}
            >
              <span className="gi-number">{item.number}</span>

              <span className="gi-card-title">{item.title}</span>

              <span className="gi-subtitle">{item.subtitle}</span>

              <span className="gi-description">
                {item.description}
              </span>

              <span className="gi-action">
                {active ? "CURRENT VIEW" : "EXPLORE"}
                <span aria-hidden="true"> ↗</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="gi-content" aria-live="polite">
        {content}
      </div>

      <style jsx>{`
        .growth-intelligence {
          width: 100%;
          color: #f4e7d6;
        }

        .gi-heading {
          margin-bottom: 28px;
        }

        .gi-eyebrow {
          display: block;
          margin-bottom: 12px;
          color: #d2b48c;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2.2px;
        }

        .gi-heading h2 {
          margin: 0 0 10px;
          color: #f4e7d6;
          font-size: clamp(25px, 3vw, 36px);
          font-weight: 600;
          letter-spacing: -0.8px;
        }

        .gi-heading p {
          margin: 0;
          color: #b3cfe5;
          font-size: 14px;
          line-height: 1.8;
        }

        .gi-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          align-items: stretch;
        }

        .gi-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          min-width: 0;
          min-height: 250px;
          padding: 24px 21px;
          text-align: left;
          color: #f4e7d6;
          background: linear-gradient(145deg, #142f50, #102744);
          border: 1px solid rgba(179, 207, 229, 0.15);
          border-radius: 14px;
          cursor: pointer;
          transition:
            border-color 180ms ease,
            background 180ms ease,
            transform 180ms ease,
            box-shadow 180ms ease;
        }

        .gi-card:hover {
          border-color: rgba(210, 180, 140, 0.7);
          transform: translateY(-3px);
        }

        .gi-card:focus-visible {
          outline: 2px solid #d2b48c;
          outline-offset: 4px;
        }

        .gi-card.is-active {
          background: linear-gradient(145deg, #1c4168, #142f50);
          border-color: #d2b48c;
          box-shadow: 0 8px 28px rgba(0, 0, 0, 0.18);
        }

        .gi-number {
          margin-bottom: 25px;
          color: #d2b48c;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .gi-card-title {
          margin-bottom: 7px;
          color: #f4e7d6;
          font-size: 19px;
          font-weight: 600;
          line-height: 1.35;
        }

        .gi-subtitle {
          margin-bottom: 13px;
          color: #d2b48c;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.7px;
          text-transform: uppercase;
        }

        .gi-description {
          color: #b3cfe5;
          font-size: 12px;
          line-height: 1.8;
        }

        .gi-action {
          display: block;
          margin-top: auto;
          padding-top: 22px;
          color: #d2b48c;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.2px;
        }

        .gi-content {
          width: 100%;
          min-width: 0;
          margin-top: 28px;
          padding: 28px;
          background: #102744;
          border: 1px solid rgba(179, 207, 229, 0.13);
          border-radius: 14px;
        }

        @media (max-width: 1000px) {
          .gi-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .gi-grid {
            grid-template-columns: 1fr;
          }

          .gi-card {
            min-height: 210px;
          }

          .gi-content {
            padding: 18px;
          }
        }
      `}</style>
    </section>
  );
}
