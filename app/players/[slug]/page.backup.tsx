
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { players } from "@/lib/players";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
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

export default async function PlayerProfilePage({
  params,
}: PageProps) {
  const { slug } = await params;

  const player = players.find((item) => item.slug === slug);

  if (!player) {
    notFound();
  }

  return (
    <main className="tca-profile">
      {/* TOP NAVIGATION */}
      <div className="profile-topbar">
        <Link href="/players" className="back-link">
          <span>â†</span> PLAYER DIRECTORY
        </Link>

        <span className="topbar-brand">
          THE CRICKET ALCHEMIST
        </span>

        <span className="topbar-index">
          TCA / {String(player.number).padStart(2, "0")}
        </span>
      </div>

      {/* PLAYER HERO */}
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
            EXPLORE PLAYER INTELLIGENCE <span>â†“</span>
          </a>
        </div>

        <div className="hero-portrait">
          <div className="portrait-frame">
            <div className="portrait-monogram">
              {player.name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")}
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

      {/* PLAYER OVERVIEW */}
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
          <p className="eyebrow">02 / PERFORMANCE INTELLIGENCE</p>
          <h2>Beyond the numbers.</h2>
          <p>
            TCA separates performance evidence from interpretation.
            Each assessment will be published only after source
            verification.
          </p>
        </div>

        <div className="intelligence-grid">
          <article className="intelligence-card">
            <div className="card-number">01</div>
            <div className="intelligence-icon">â†—</div>
            <p className="card-label">BATTING INTELLIGENCE</p>
            <h3>How does the player score?</h3>
            <p className="card-description">
              Batting performance, scoring patterns, format-wise
              statistics and situational analysis.
            </p>
            <span className="data-status">
              NOT YET PUBLISHED
            </span>
          </article>

          <article className="intelligence-card">
            <div className="card-number">02</div>
            <div className="intelligence-icon">â—Ž</div>
            <p className="card-label">BOWLING INTELLIGENCE</p>
            <h3>How does the player contribute?</h3>
            <p className="card-description">
              Bowling performance, economy, wicket-taking patterns
              and relevant match situations.
            </p>
            <span className="data-status">
              NOT YET PUBLISHED
            </span>
          </article>

          <article className="intelligence-card">
            <div className="card-number">03</div>
            <div className="intelligence-icon">âŒ</div>
            <p className="card-label">VIDEO INTELLIGENCE</p>
            <h3>What does the game reveal?</h3>
            <p className="card-description">
              Match footage observations, technical patterns
              and tactical sequences.
            </p>
            <span className="data-status">
              NOT YET PUBLISHED
            </span>
          </article>

          <article className="intelligence-card">
            <div className="card-number">04</div>
            <div className="intelligence-icon">âœ³</div>
            <p className="card-label">GROWTH INTELLIGENCE</p>
            <h3>Where can the player develop?</h3>
            <p className="card-description">
              Evidence-led opportunities, role context
              and actionable development priorities.
            </p>
            <span className="data-status">
              NOT YET PUBLISHED
            </span>
          </article>
        </div>
      </section>

      {/* TCA METHODOLOGY */}
      <section className="methodology-section">
        <p className="eyebrow">03 / THE TCA APPROACH</p>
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

      {/* PROFILE FOOTER */}
      <section className="profile-footer">
        <p className="eyebrow">THE CRICKET ALCHEMIST</p>
        <h2>Cricket, understood.</h2>
        <p>
          Independent cricket intelligence.
          Built on verified data and meaningful insights.
        </p>

        <Link href="/players" className="footer-button">
          â† RETURN TO PLAYER DIRECTORY
        </Link>
      </section>

      <footer className="profile-copyright">
        <span>THE CRICKET ALCHEMIST</span>
        <span>TCA PLAYER INTELLIGENCE</span>
        <span>Â© 2026 TCA</span>
      </footer>

      <style>{`
        .tca-profile {
          min-height: 100vh;
          background: #0a1931;
          color: #f4e7d6;
          overflow: hidden;
        }

        .profile-topbar {
          min-height: 68px;
          padding: 0 6%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          border-bottom: 1px solid rgba(210, 180, 140, 0.2);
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
          grid-template-columns: 1.05fr 0.95fr;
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
          border: 1px solid rgba(210, 180, 140, 0.4);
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
          transition: 0.25s ease;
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
          border: 1px solid rgba(210, 180, 140, 0.5);
          border-radius: 4px;
          background: linear-gradient(145deg, #1a3d63, #102744, #0a1931);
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
            rgba(10, 25, 49, 0.85),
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

        .profile-overview,
        .performance-section,
        .methodology-section {
          max-width: 1440px;
          margin: auto;
          padding: 75px 7%;
        }

        .profile-overview {
          border-top: 1px solid rgba(210, 180, 140, 0.2);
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
          font-size: clamp(30px, 4vw, 48px);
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
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
        }

        .identity-card {
          padding: 25px 20px;
          min-width: 0;
          border: 1px solid rgba(210, 180, 140, 0.22);
          background: rgba(26, 61, 99, 0.3);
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
          padding-left: max(7%, calc((100% - 1240px) / 2));
          padding-right: max(7%, calc((100% - 1240px) / 2));
        }

        .intelligence-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }

        .intelligence-card {
          position: relative;
          min-width: 0;
          padding: 30px;
          border: 1px solid rgba(210, 180, 140, 0.22);
          background: rgba(10, 25, 49, 0.65);
        }

        .card-number {
          position: absolute;
          right: 25px;
          top: 22px;
          color: rgba(210, 180, 140, 0.45);
          font-family: Georgia, serif;
          font-size: 23px;
        }

        .intelligence-icon {
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 32px;
          margin-bottom: 25px;
        }

        .card-label {
          color: #6ea6cd;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .intelligence-card h3 {
          font-family: Georgia, serif;
          font-size: 24px;
          font-weight: 400;
          line-height: 1.3;
          margin: 14px 0;
        }

        .card-description {
          min-height: 65px;
          color: #b3cfe5;
          font-size: 13px;
          line-height: 1.8;
        }

        .data-status {
          display: inline-block;
          margin-top: 20px;
          padding-top: 14px;
          border-top: 1px solid rgba(210, 180, 140, 0.3);
          color: #d2b48c;
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .methodology-section {
          padding-top: 90px;
          padding-bottom: 95px;
        }

        .principles-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 35px;
          margin-top: 45px;
        }

        .principles-grid > div {
          border-top: 1px solid rgba(210, 180, 140, 0.4);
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
          border-top: 1px solid rgba(210, 180, 140, 0.25);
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
          border-top: 1px solid rgba(210, 180, 140, 0.2);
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
            grid-template-columns: repeat(2, minmax(0, 1fr));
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

          .intelligence-grid {
            grid-template-columns: 1fr;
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

          .intelligence-card {
            padding: 23px;
          }

          .profile-copyright {
            flex-direction: column;
            text-align: center;
          }

          .hero-copy h1 {
            font-size: 45px;
          }
        }
      `}</style>
    </main>
  );
}

