
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { players } from "@/lib/players";
import { getPlayerCareerStatisticsByName } from "@/lib/statistics";

import PlayerPerformanceDashboard from "./PlayerPerformanceDashboard";
import PlayerCharts from "@/app/components/PlayerCharts";

export const instant = false;

function glanceNumber(
  value: number | null | undefined,
  digits = 0
): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return "—";
  }

  return value.toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return players.map((player) => ({
    slug: player.slug,
  }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const player = players.find((item) => item.slug === slug);

  return {
    title: player
      ? `${player.name} | TCA Player Intelligence`
      : "Player Profile | TCA",
    description: player
      ? `Explore the TCA cricket intelligence profile of ${player.name}.`
      : "TCA Cricket Intelligence Player Profile",
  };
}

export default function PlayerProfilePage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="tca-profile">
          <div className="profile-loading">
            Loading player intelligence...
          </div>
        </main>
      }
    >
      <PlayerProfileContent params={params} />
    </Suspense>
  );
}

async function PlayerProfileContent({ params }: PageProps) {
  const { slug } = await params;

  const player = players.find((item) => item.slug === slug);

  if (!player) {
    notFound();
  }

  const career = await getPlayerCareerStatisticsByName(
    player.name,
    "male",
    { slug: player.slug }
  );

  const initials = player.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  // Choose a comparison suggestion.
  // These are navigation suggestions, not performance rankings.
  const comparisonPlayer =
    player.slug === "hardik-pandya"
      ? players.find((item) => item.slug === "virat-kohli")
      : players.find((item) => item.slug === "hardik-pandya");

  const growthHref =
    `/growth?player=${encodeURIComponent(player.name)}` +
    "&focus=strengths";

  const battleHref = comparisonPlayer
    ? `/arena/battle?player1=${encodeURIComponent(player.slug)}` +
      `&player2=${encodeURIComponent(comparisonPlayer.slug)}`
    : "/arena/battle";

  return (
    <main className="tca-profile">
      <div className="profile-topbar">
        <Link href="/players" className="back-link">
          <span>←</span> PLAYER DIRECTORY
        </Link>

        <span className="topbar-brand">
          THE CRICKET ALCHEMIST
        </span>

        <span className="topbar-index">
          TCA / {String(player.number).padStart(2, "0")}
        </span>
      </div>

      {/* HERO */}

      <section className="profile-hero">
        <div className="hero-copy">
          <p className="eyebrow">
            TCA CRICKET INTELLIGENCE / PLAYER PROFILE
          </p>

          <p className="player-number">
            PLAYER INDEX {String(player.number).padStart(2, "0")}
          </p>

          <h1>{player.name}</h1>

          <div className="hero-divider" />

          <p className="player-role">{player.role}</p>

          <div className="identity-tags">
            <span>{player.roleGroup}</span>
            <span>{player.category}</span>
            <span>INDIA</span>
          </div>

          <p className="hero-description">
            A dedicated cricket intelligence profile built around
            verified information, performance context and evidence-led
            analysis.
          </p>

          <a href="#performance" className="hero-button">
            EXPLORE PLAYER INTELLIGENCE <span>↓</span>
          </a>
        </div>

        <div className="hero-portrait">
          <div className="portrait-frame">
            <div className="portrait-monogram">
              {initials}
            </div>

            <Image
              src={`/images/${player.filename}`}
              alt={`${player.name} cricket portrait`}
              fill
              priority
              unoptimized
              sizes="(max-width: 760px) 90vw, 520px"
              className="profile-image"
            />

            <div className="portrait-overlay" />

            <div className="portrait-caption">
              <span>TCA PLAYER INDEX</span>
              <span>
                {String(player.number).padStart(2, "0")}
              </span>
            </div>
          </div>

          <p className="portrait-footnote">
            CRICKET, UNDERSTOOD.
          </p>
        </div>
      </section>

      {/* CAREER AT A GLANCE */}

      {career && (
        <section className="glance" aria-label="Career at a glance">
          <div className="glance-head">
            <span>CAREER AT A GLANCE</span>
            <small>
              Verified records only · missing data is never shown as zero
            </small>
          </div>

          <div className="glance-grid">
            <div className="glance-card">
              <span>TOTAL RUNS</span>
              <strong>{glanceNumber(career.batting?.runs)}</strong>
              <small>Test · ODI · T20I · IPL</small>
            </div>

            <div className="glance-card">
              <span>BATTING AVERAGE</span>
              <strong>
                {glanceNumber(career.batting?.average, 2)}
              </strong>
              <small>Runs per dismissal</small>
            </div>

            <div className="glance-card">
              <span>STRIKE RATE</span>
              <strong>
                {glanceNumber(career.batting?.strike_rate, 1)}
              </strong>
              <small>Runs per 100 balls</small>
            </div>

            <div className="glance-card">
              <span>WICKETS</span>
              <strong>
                {glanceNumber(career.bowling?.wickets)}
              </strong>
              <small>Combined bowling records</small>
            </div>

            <div className="glance-card">
              <span>FORMAT COVERAGE</span>
              <strong>
                {
                  (["TEST", "ODI", "T20I", "IPL"] as const).filter(
                    (format) =>
                      career.formats[format].batting ||
                      career.formats[format].bowling
                  ).length
                }{" "}
                / 4
              </strong>
              <small>Formats with verified records</small>
            </div>
          </div>
        </section>
      )}

      {/* PLAYER IDENTITY */}

      <section className="profile-overview">
        <div className="section-heading">
          <p className="eyebrow">01 / PLAYER IDENTITY</p>

          <h2>Know the player.</h2>

          <p>
            The verified identity information currently available
            in the TCA player database.
          </p>
        </div>

        <div className="identity-grid">
          <div className="identity-card">
            <span>PLAYER</span>
            <strong>{player.name}</strong>
          </div>

          <div className="identity-card">
            <span>PRIMARY ROLE</span>
            <strong>{player.role}</strong>
          </div>

          <div className="identity-card">
            <span>ROLE GROUP</span>
            <strong>{player.roleGroup}</strong>
          </div>

          <div className="identity-card">
            <span>COLLECTION</span>
            <strong>{player.category}</strong>
          </div>
        </div>
      </section>

      {/* PERFORMANCE INTELLIGENCE */}

      <section className="performance-section" id="performance">
        <div className="section-heading">
          <p className="eyebrow">
            02 / PERFORMANCE INTELLIGENCE
          </p>

          <h2>Beyond the numbers.</h2>

          <p>
            Explore available career statistics across Test, ODI,
            T20I and IPL formats. TCA separates statistical evidence
            from interpretation.
          </p>
        </div>

        <PlayerPerformanceDashboard
          playerName={player.name}
          career={career}
          roleGroup={player.roleGroup}
        />

        <PlayerCharts
          playerName={player.name}
          career={career}
        />

        {career && (
          <p className="match-note">
            DATA SOURCE: matched in the Cricsheet datasets as{" "}
            <strong>
              {career.identity.sourceNames.join(" · ")}
            </strong>{" "}
            (ID {career.identity.playerId},{" "}
            {career.identity.method}).
          </p>
        )}
      </section>

      {/* PLAYER ACTION CENTRE */}

      <section className="player-action-section">
        <div className="action-heading">
          <p className="eyebrow">
            03 / CONTINUE THE JOURNEY
          </p>

          <h2>Go beyond the profile.</h2>

          <p>
            A player's numbers are only the beginning.
            Explore performance from different perspectives,
            discover patterns and investigate meaningful comparisons.
          </p>
        </div>

        <div className="player-action-grid">
          <Link
            href={growthHref}
            className="player-action-card growth-action"
          >
            <div className="action-card-top">
              <span>01 / PLAYER DEVELOPMENT</span>
              <span className="action-icon">✦</span>
            </div>

            <div className="action-card-content">
              <h3>Explore Growth Diagnostics</h3>

              <p>
                Discover strengths, investigate opportunities,
                understand performance patterns and identify
                the next direction for deeper analysis.
              </p>
            </div>

            <span className="action-cta">
              EXPLORE PLAYER GROWTH
              <span>↗</span>
            </span>
          </Link>

          <Link
            href={battleHref}
            className="player-action-card battle-action"
          >
            <div className="action-card-top">
              <span>02 / HEAD-TO-HEAD INTELLIGENCE</span>
              <span className="action-icon">⚔</span>
            </div>

            <div className="action-card-content">
              <h3>
                Compare with{" "}
                {comparisonPlayer?.name ?? "Another Player"}
              </h3>

              <p>
                Explore batting and bowling records, compare
                format-wise contributions and understand
                how different player roles shape performance.
              </p>
            </div>

            <span className="action-cta">
              ENTER PLAYER BATTLE
              <span>↗</span>
            </span>
          </Link>
        </div>

        <p className="action-footnote">
          TCA ANALYSIS PRINCIPLE / DIFFERENT PLAYERS ·
          DIFFERENT ROLES · CONTEXT ALWAYS MATTERS
        </p>
      </section>

      {/* METHODOLOGY */}

      <section className="methodology-section">
        <p className="eyebrow">04 / THE TCA APPROACH</p>

        <h2>Evidence first. Context matters.</h2>

        <div className="principles-grid">
          <div>
            <span>01</span>
            <h3>Evidence First</h3>
            <p>
              Every published statistic and observation must
              have a verifiable source.
            </p>
          </div>

          <div>
            <span>02</span>
            <h3>Context Matters</h3>
            <p>
              Numbers are interpreted within format, role
              and match circumstances.
            </p>
          </div>

          <div>
            <span>03</span>
            <h3>Growth Over Labels</h3>
            <p>
              Analysis should create understanding, not
              reduce a player to a rating.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}

      <section className="profile-footer">
        <p className="eyebrow">
          THE CRICKET ALCHEMIST
        </p>

        <h2>Cricket, understood.</h2>

        <p>
          Independent cricket intelligence.
          Built on verified data and meaningful insights.
        </p>

        <Link href="/players" className="footer-button">
          ← RETURN TO PLAYER DIRECTORY
        </Link>
      </section>

      <footer className="profile-copyright">
        <span>THE CRICKET ALCHEMIST</span>
        <span>TCA PLAYER INTELLIGENCE</span>
        <span>© 2026 TCA</span>
      </footer>

      <style>{`
        .tca-profile {
          min-height: 100vh;
          background: #0a1931;
          color: #f4e7d6;
          overflow: hidden;
        }

        .profile-loading {
          min-height: 100vh;
          display: grid;
          place-items: center;
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 20px;
        }

        .profile-topbar {
          min-height: 68px;
          padding: 0 6%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          border-bottom: 1px solid rgba(210,180,140,.2);
        }

        .back-link,
        .topbar-brand,
        .topbar-index {
          color: #d2b48c;
          font-size: 10px;
          letter-spacing: 1.8px;
          text-decoration: none;
        }

        .back-link {
          display: inline-flex;
          gap: 9px;
          align-items: center;
        }

        .back-link:hover {
          color: #f4e7d6;
        }

        .topbar-brand {
          text-align: center;
        }

        .topbar-index {
          white-space: nowrap;
        }

        .profile-hero {
          max-width: 1440px;
          margin: auto;
          padding: 85px 7% 100px;
          display: grid;
          grid-template-columns: 1.05fr .95fr;
          align-items: center;
          gap: 65px;
        }

        .eyebrow {
          color: #d2b48c;
          font-size: 10px;
          letter-spacing: 2.7px;
          line-height: 1.8;
        }

        .player-number {
          color: #6ea6cd;
          font-size: 11px;
          letter-spacing: 2px;
          margin-top: 42px;
        }

        .hero-copy h1 {
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: clamp(43px, 6vw, 82px);
          line-height: 1.05;
          letter-spacing: -2px;
          margin: 16px 0 24px;
          overflow-wrap: anywhere;
        }

        .hero-divider {
          height: 1px;
          width: 75px;
          background: #d2b48c;
          margin: 30px 0 22px;
        }

        .player-role {
          font-family: Georgia, serif;
          color: #d2b48c;
          font-size: 21px;
        }

        .identity-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 25px;
        }

        .identity-tags span {
          border: 1px solid rgba(210,180,140,.4);
          border-radius: 30px;
          padding: 9px 14px;
          color: #c3d3e0;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .hero-description {
          color: #b3cfe5;
          font-size: 14px;
          line-height: 1.9;
          max-width: 470px;
          margin: 30px 0;
        }

        .hero-button,
        .footer-button {
          display: inline-flex;
          align-items: center;
          gap: 20px;
          padding: 15px 19px;
          border: 1px solid #d2b48c;
          color: #d2b48c;
          text-decoration: none;
          font-size: 10px;
          letter-spacing: 1.5px;
          transition: .25s ease;
        }

        .hero-button:hover,
        .footer-button:hover {
          background: #d2b48c;
          color: #0a1931;
        }

        .hero-portrait {
          width: 100%;
          max-width: 490px;
          justify-self: end;
        }

        .portrait-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 5;
          overflow: hidden;
          isolation: isolate;
          border: 1px solid rgba(210,180,140,.5);
          border-radius: 4px;
          background: linear-gradient(
            145deg,
            #1a3d63,
            #102744,
            #0a1931
          );
          box-shadow:
            0 30px 70px rgba(0,0,0,.35),
            0 0 80px rgba(74,127,167,.14);
        }

        .portrait-monogram {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          font-family: Georgia, serif;
          font-size: 75px;
          color: #d2b48c;
          z-index: 0;
        }

        .profile-image {
          object-fit: cover;
          object-position: center 12%;
          z-index: 1;
        }

        .portrait-overlay {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          background: linear-gradient(
            to top,
            rgba(10,25,49,.85),
            transparent 35%
          );
        }

        .portrait-caption {
          position: absolute;
          z-index: 3;
          bottom: 20px;
          left: 22px;
          right: 22px;
          display: flex;
          justify-content: space-between;
          color: #f4e7d6;
          font-size: 10px;
          letter-spacing: 2px;
        }

        .portrait-footnote {
          color: #6ea6cd;
          text-align: right;
          font-size: 9px;
          letter-spacing: 3px;
          margin-top: 17px;
        }

        .glance {
          max-width: 1440px;
          margin: -20px auto 0;
          padding: 0 7% 70px;
        }

        .glance-head {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 14px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }

        .glance-head span {
          color: #d2b48c;
          font-size: 10px;
          letter-spacing: 2.7px;
        }

        .glance-head small {
          color: #8da9c2;
          font-size: 10px;
          letter-spacing: .6px;
        }

        .glance-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 12px;
        }

        .glance-card {
          position: relative;
          min-width: 0;
          padding: 22px 20px;
          overflow: hidden;
          border: 1px solid rgba(210,180,140,.25);
          background: linear-gradient(
            145deg,
            rgba(26,61,99,.55),
            rgba(10,25,49,.9)
          );
          transition:
            transform .3s ease,
            border-color .3s ease,
            box-shadow .3s ease;
          animation: glanceRise .6s ease both;
        }

        .glance-card::before {
          content: "";
          position: absolute;
          inset: 0 0 auto 0;
          height: 2px;
          background: linear-gradient(
            90deg,
            #d2b48c,
            #6ea6cd
          );
        }

        .glance-card:hover {
          transform: translateY(-5px);
          border-color: #d2b48c;
          box-shadow: 0 16px 34px rgba(0,0,0,.28);
        }

        .glance-card span {
          display: block;
          color: #6ea6cd;
          font-size: 9px;
          letter-spacing: 1.7px;
        }

        .glance-card strong {
          display: block;
          margin: 14px 0 8px;
          color: #f0d6b5;
          font-family: Georgia, serif;
          font-size: clamp(26px, 3vw, 36px);
          font-weight: 400;
          letter-spacing: -1px;
          overflow-wrap: anywhere;
        }

        .glance-card small {
          color: #8da9c2;
          font-size: 10px;
          line-height: 1.6;
        }

        .glance-card:nth-child(2) {
          animation-delay: .06s;
        }

        .glance-card:nth-child(3) {
          animation-delay: .12s;
        }

        .glance-card:nth-child(4) {
          animation-delay: .18s;
        }

        .glance-card:nth-child(5) {
          animation-delay: .24s;
        }

        @keyframes glanceRise {
          from {
            opacity: 0;
            transform: translateY(14px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 1000px) {
          .glance-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 760px) {
          .glance {
            padding: 0 6% 55px;
            margin-top: 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .glance-card {
            animation: none;
            transition: none;
          }
        }

        .profile-overview,
        .performance-section,
        .methodology-section {
          max-width: 1440px;
          margin: auto;
          padding: 75px 7%;
        }

        .profile-overview {
          border-top: 1px solid rgba(210,180,140,.2);
        }

        .section-heading {
          max-width: 650px;
          margin-bottom: 40px;
        }

        .section-heading h2,
        .methodology-section h2,
        .profile-footer h2 {
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: clamp(30px,4vw,48px);
          line-height: 1.2;
          margin: 12px 0;
        }

        .section-heading > p:last-child {
          color: #b3cfe5;
          font-size: 13px;
          line-height: 1.8;
        }

        .identity-grid {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 15px;
        }

        .identity-card {
          padding: 25px 20px;
          min-width: 0;
          border: 1px solid rgba(210,180,140,.22);
          background: rgba(26,61,99,.3);
        }

        .identity-card span {
          display: block;
          color: #6ea6cd;
          font-size: 9px;
          letter-spacing: 1.7px;
          margin-bottom: 14px;
        }

        .identity-card strong {
          display: block;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 17px;
          font-weight: 400;
          overflow-wrap: anywhere;
        }

        .performance-section {
          background: #0d203b;
          max-width: none;
          padding-left: max(7%,calc((100% - 1240px)/2));
          padding-right: max(7%,calc((100% - 1240px)/2));
        }

        .match-note {
          margin-top: 26px;
          color: #8da9c2;
          font-size: 10px;
          letter-spacing: .8px;
          line-height: 1.8;
        }

        .match-note strong {
          color: #d2b48c;
          font-weight: 600;
        }

        /* PLAYER ACTION CENTRE */

        .player-action-section {
          max-width: 1440px;
          margin: auto;
          padding: 85px 7%;
          border-top: 1px solid rgba(210,180,140,.2);
          background:
            radial-gradient(
              ellipse at 50% 100%,
              rgba(26,61,99,.35),
              transparent 65%
            );
        }

        .action-heading {
          max-width: 680px;
          margin-bottom: 38px;
        }

        .action-heading h2 {
          margin: 12px 0;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: clamp(32px, 4vw, 49px);
          font-weight: 400;
          line-height: 1.2;
        }

        .action-heading > p:last-child {
          color: #b3cfe5;
          font-size: 13px;
          line-height: 1.9;
        }

        .player-action-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .player-action-card {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-width: 0;
          min-height: 270px;
          padding: 28px;
          color: #f4e7d6;
          background: linear-gradient(
            145deg,
            #142f50,
            #0d203b
          );
          border: 1px solid rgba(210,180,140,.25);
          border-top: 3px solid #d2b48c;
          border-radius: 7px;
          text-decoration: none;
          transition:
            transform .25s ease,
            border-color .25s ease,
            box-shadow .25s ease;
        }

        .player-action-card:hover {
          transform: translateY(-6px);
          border-color: #d2b48c;
          box-shadow: 0 18px 40px rgba(0,0,0,.28);
        }

        .battle-action {
          border-top-color: #6ea6cd;
        }

        .battle-action:hover {
          border-color: #6ea6cd;
          box-shadow: 0 18px 40px rgba(48,104,150,.16);
        }

        .action-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          color: #d2b48c;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.6px;
        }

        .battle-action .action-card-top {
          color: #6ea6cd;
        }

        .action-icon {
          font-size: 25px;
        }

        .player-action-card h3 {
          margin: 35px 0 12px;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: clamp(22px, 2.5vw, 29px);
          font-weight: 400;
          line-height: 1.3;
        }

        .player-action-card p {
          max-width: 460px;
          color: #b3cfe5;
          font-size: 12px;
          line-height: 1.9;
        }

        .action-cta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-top: 30px;
          padding-top: 17px;
          color: #d2b48c;
          border-top: 1px solid rgba(210,180,140,.2);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .battle-action .action-cta {
          color: #6ea6cd;
          border-top-color: rgba(110,166,205,.25);
        }

        .action-footnote {
          margin-top: 25px;
          color: #8da9c2;
          font-size: 9px;
          letter-spacing: 1.3px;
          line-height: 1.8;
          text-align: center;
        }

        .player-action-card:focus-visible {
          outline: 2px solid #d2b48c;
          outline-offset: 4px;
        }

        .methodology-section {
          padding-top: 90px;
          padding-bottom: 95px;
        }

        .principles-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 35px;
          margin-top: 45px;
        }

        .principles-grid > div {
          border-top: 1px solid rgba(210,180,140,.4);
          padding-top: 20px;
        }

        .principles-grid span {
          color: #6ea6cd;
          font-size: 11px;
        }

        .principles-grid h3 {
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: 23px;
          margin: 15px 0;
        }

        .principles-grid p {
          color: #b3cfe5;
          font-size: 13px;
          line-height: 1.8;
        }

        .profile-footer {
          padding: 80px 7%;
          text-align: center;
          border-top: 1px solid rgba(210,180,140,.25);
          background: #0d203b;
        }

        .profile-footer > p:not(.eyebrow) {
          max-width: 490px;
          margin: 15px auto 30px;
          color: #b3cfe5;
          font-size: 13px;
          line-height: 1.8;
        }

        .profile-copyright {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 14px;
          padding: 22px 6%;
          border-top: 1px solid rgba(210,180,140,.2);
          color: #8da9c2;
          font-size: 9px;
          letter-spacing: 1.4px;
        }

        @media (max-width: 900px) {
          .profile-hero {
            gap: 35px;
            padding-left: 6%;
            padding-right: 6%;
          }

          .identity-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }
        }

        @media (max-width: 760px) {
          .profile-topbar {
            padding: 0 5%;
          }

          .topbar-brand {
            display: none;
          }

          .profile-hero {
            grid-template-columns: 1fr;
            padding: 60px 6% 70px;
          }

          .hero-portrait {
            justify-self: center;
            max-width: 430px;
          }

          .player-number {
            margin-top: 28px;
          }

          .profile-overview,
          .performance-section,
          .methodology-section {
            padding: 60px 6%;
          }

          .player-action-section {
            padding: 60px 6%;
          }

          .player-action-grid {
            grid-template-columns: 1fr;
          }

          .player-action-card {
            min-height: 245px;
            padding: 23px;
          }

          .principles-grid {
            grid-template-columns: 1fr;
            gap: 25px;
          }
        }

        @media (max-width: 480px) {
          .identity-grid {
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }

          .identity-card {
            padding: 18px 13px;
          }

          .identity-card strong {
            font-size: 15px;
          }

          .profile-copyright {
            flex-direction: column;
            text-align: center;
          }

          .hero-copy h1 {
            font-size: 45px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .player-action-card {
            transition: none;
          }

          .player-action-card:hover {
            transform: none;
          }
        }
      `}</style>
    </main>
  );
}
