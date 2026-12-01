
"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type Category = "International" | "Emerging" | "Legend";
type RoleGroup = "Batter" | "Wicketkeeper" | "All-rounder" | "Bowler";

type Player = {
  number: number;
  name: string;
  slug: string;
  filename: string;
  role: string;
  roleGroup: RoleGroup;
  category: Category;
};

const players: Player[] = [
  // 01 — INTERNATIONAL (36)

  { number: 1, name: "Shubman Gill", slug: "shubman-gill", filename: "shubman-gill.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 2, name: "Virat Kohli", slug: "virat-kohli", filename: "virat-kohli.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 3, name: "Rohit Sharma", slug: "rohit-sharma", filename: "rohit-sharma.jpg", role: "Opening Batter", roleGroup: "Batter", category: "International" },
  { number: 4, name: "KL Rahul", slug: "kl-rahul", filename: "kl-rahul.jpg", role: "Batter / Wicketkeeper", roleGroup: "Wicketkeeper", category: "International" },
  { number: 5, name: "Shreyas Iyer", slug: "shreyas-iyer", filename: "shreyas-iyer.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 6, name: "Yashasvi Jaiswal", slug: "yashasvi-jaiswal", filename: "yashasvi-jaiswal.jpg", role: "Opening Batter", roleGroup: "Batter", category: "International" },
  { number: 7, name: "Ruturaj Gaikwad", slug: "ruturaj-gaikwad", filename: "ruturaj-gaikwad.jpg", role: "Opening Batter", roleGroup: "Batter", category: "International" },
  { number: 8, name: "Sai Sudharsan", slug: "sai-sudharsan", filename: "sai-sudharsan.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 9, name: "Devdutt Padikkal", slug: "devdutt-padikkal", filename: "devdutt-padikkal.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 10, name: "Tilak Varma", slug: "tilak-varma", filename: "tilak-varma.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 11, name: "Abhishek Sharma", slug: "abhishek-sharma", filename: "abhishek-sharma.jpg", role: "Opening Batter / Spin", roleGroup: "All-rounder", category: "International" },
  { number: 12, name: "Suryakumar Yadav", slug: "suryakumar-yadav", filename: "suryakumar-yadav.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "International" },
  { number: 13, name: "Ishan Kishan", slug: "ishan-kishan", filename: "ishan-kishan.jpg", role: "Wicketkeeper-Batter", roleGroup: "Wicketkeeper", category: "International" },
  { number: 14, name: "Rishabh Pant", slug: "rishabh-pant", filename: "rishabh-pant.jpg", role: "Wicketkeeper-Batter", roleGroup: "Wicketkeeper", category: "International" },
  { number: 15, name: "Dhruv Jurel", slug: "dhruv-jurel", filename: "dhruv-jurel.jpg", role: "Wicketkeeper-Batter", roleGroup: "Wicketkeeper", category: "International" },
  { number: 16, name: "Sanju Samson", slug: "sanju-samson", filename: "sanju-samson.jpg", role: "Wicketkeeper-Batter", roleGroup: "Wicketkeeper", category: "International" },
  { number: 17, name: "Hardik Pandya", slug: "hardik-pandya", filename: "hardik-pandya.jpg", role: "Pace All-Rounder", roleGroup: "All-rounder", category: "International" },
  { number: 18, name: "Nitish Kumar Reddy", slug: "nitish-kumar-reddy", filename: "nitish-kumar-reddy.jpg", role: "Pace All-Rounder", roleGroup: "All-rounder", category: "International" },
  { number: 19, name: "Ravindra Jadeja", slug: "ravindra-jadeja", filename: "ravindra-jadeja.jpg", role: "Spin All-Rounder", roleGroup: "All-rounder", category: "International" },
  { number: 20, name: "Axar Patel", slug: "axar-patel", filename: "axar-patel.jpg", role: "Spin All-Rounder", roleGroup: "All-rounder", category: "International" },
  { number: 21, name: "Washington Sundar", slug: "washington-sundar", filename: "washington-sundar.jpg", role: "Spin All-Rounder", roleGroup: "All-rounder", category: "International" },
  { number: 22, name: "Shivam Dube", slug: "shivam-dube", filename: "shivam-dube.jpg", role: "Batting All-Rounder", roleGroup: "All-rounder", category: "International" },
  { number: 23, name: "Jasprit Bumrah", slug: "jasprit-bumrah", filename: "jasprit-bumrah.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 24, name: "Mohammed Siraj", slug: "mohammed-siraj", filename: "mohammed-siraj.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 25, name: "Mohammed Shami", slug: "mohammed-shami", filename: "mohammed-shami.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 26, name: "Bhuvneshwar Kumar", slug: "bhuvneshwar-kumar", filename: "bhuvneshwar-kumar.jpg", role: "Swing Bowler", roleGroup: "Bowler", category: "International" },
  { number: 27, name: "Arshdeep Singh", slug: "arshdeep-singh", filename: "arshdeep-singh.jpg", role: "Left-Arm Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 28, name: "Prasidh Krishna", slug: "prasidh-krishna", filename: "prasidh-krishna.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 29, name: "Akash Deep", slug: "akash-deep", filename: "akash-deep.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 30, name: "Anshul Kamboj", slug: "anshul-kamboj", filename: "anshul-kamboj.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 31, name: "Gurnoor Brar", slug: "gurnoor-brar", filename: "gurnoor-brar.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 32, name: "Mayank Yadav", slug: "mayank-yadav", filename: "mayank-yadav.jpg", role: "Express Fast Bowler", roleGroup: "Bowler", category: "International" },
  { number: 33, name: "Kuldeep Yadav", slug: "kuldeep-yadav", filename: "kuldeep-yadav.jpg", role: "Left-Arm Wrist Spinner", roleGroup: "Bowler", category: "International" },
  { number: 34, name: "Ravi Bishnoi", slug: "ravi-bishnoi", filename: "ravi-bishnoi.jpg", role: "Leg-Spinner", roleGroup: "Bowler", category: "International" },
  { number: 35, name: "Varun Chakaravarthy", slug: "varun-chakaravarthy", filename: "varun-chakaravarthy.jpg", role: "Mystery Spinner", roleGroup: "Bowler", category: "International" },
  { number: 36, name: "Yuzvendra Chahal", slug: "yuzvendra-chahal", filename: "yuzvendra-chahal.jpg", role: "Leg-Spinner", roleGroup: "Bowler", category: "International" },

  // 02 — EMERGING (6)

  { number: 37, name: "Vaibhav Sooryavanshi", slug: "vaibhav-sooryavanshi", filename: "vaibhav-sooryavanshi.jpg", role: "Opening Batter", roleGroup: "Batter", category: "Emerging" },
  { number: 38, name: "Rinku Singh", slug: "rinku-singh", filename: "rinku-singh.jpg", role: "Finisher / Middle-Order", roleGroup: "Batter", category: "Emerging" },
  { number: 39, name: "Rajat Patidar", slug: "rajat-patidar", filename: "rajat-patidar.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "Emerging" },
  { number: 40, name: "Sarfaraz Khan", slug: "sarfaraz-khan", filename: "sarfaraz-khan.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "Emerging" },
  { number: 41, name: "Riyan Parag", slug: "riyan-parag", filename: "riyan-parag.jpg", role: "Batting All-Rounder", roleGroup: "All-rounder", category: "Emerging" },
  { number: 42, name: "Harshit Rana", slug: "harshit-rana", filename: "harshit-rana.jpg", role: "Fast Bowler", roleGroup: "Bowler", category: "Emerging" },

  // 03 — LEGENDS (18)

  { number: 43, name: "MS Dhoni", slug: "ms-dhoni", filename: "ms-dhoni.jpg", role: "Wicketkeeper-Batter / Captain", roleGroup: "Wicketkeeper", category: "Legend" },
  { number: 44, name: "Sachin Tendulkar", slug: "sachin-tendulkar", filename: "sachin-tendulkar.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "Legend" },
  { number: 45, name: "Yuvraj Singh", slug: "yuvraj-singh", filename: "yuvraj-singh.jpg", role: "All-Rounder", roleGroup: "All-rounder", category: "Legend" },
  { number: 46, name: "Rahul Dravid", slug: "rahul-dravid", filename: "rahul-dravid.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "Legend" },
  { number: 47, name: "Sourav Ganguly", slug: "sourav-ganguly", filename: "sourav-ganguly.jpg", role: "Opening Batter / Captain", roleGroup: "Batter", category: "Legend" },
  { number: 48, name: "Virender Sehwag", slug: "virender-sehwag", filename: "virender-sehwag.jpg", role: "Opening Batter", roleGroup: "Batter", category: "Legend" },
  { number: 49, name: "Shikhar Dhawan", slug: "shikhar-dhawan", filename: "shikhar-dhawan.jpg", role: "Opening Batter", roleGroup: "Batter", category: "Legend" },
  { number: 50, name: "Suresh Raina", slug: "suresh-raina", filename: "suresh-raina.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "Legend" },
  { number: 51, name: "Sunil Gavaskar", slug: "sunil-gavaskar", filename: "sunil-gavaskar.jpg", role: "Opening Batter", roleGroup: "Batter", category: "Legend" },
  { number: 52, name: "VVS Laxman", slug: "vvs-laxman", filename: "vvs-laxman.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "Legend" },
  { number: 53, name: "Cheteshwar Pujara", slug: "cheteshwar-pujara", filename: "cheteshwar-pujara.jpg", role: "Top-Order Batter", roleGroup: "Batter", category: "Legend" },
  { number: 54, name: "Ajinkya Rahane", slug: "ajinkya-rahane", filename: "ajinkya-rahane.jpg", role: "Middle-Order Batter", roleGroup: "Batter", category: "Legend" },
  { number: 55, name: "Gautam Gambhir", slug: "gautam-gambhir", filename: "gautam-gambhir.jpg", role: "Opening Batter", roleGroup: "Batter", category: "Legend" },
  { number: 56, name: "Kapil Dev", slug: "kapil-dev", filename: "kapil-dev.jpg", role: "Pace All-Rounder / Captain", roleGroup: "All-rounder", category: "Legend" },
  { number: 57, name: "Ravichandran Ashwin", slug: "ravichandran-ashwin", filename: "ravichandran-ashwin.jpg", role: "Off-Spin All-Rounder", roleGroup: "All-rounder", category: "Legend" },
  { number: 58, name: "Anil Kumble", slug: "anil-kumble", filename: "anil-kumble.jpg", role: "Leg-Spinner", roleGroup: "Bowler", category: "Legend" },
  { number: 59, name: "Zaheer Khan", slug: "zaheer-khan", filename: "zaheer-khan.jpg", role: "Left-Arm Fast Bowler", roleGroup: "Bowler", category: "Legend" },
  { number: 60, name: "Harbhajan Singh", slug: "harbhajan-singh", filename: "harbhajan-singh.jpg", role: "Off-Spinner", roleGroup: "Bowler", category: "Legend" },
];

const categories = ["All", "International", "Emerging", "Legend"];

const roles = [
  "All roles",
  "Batter",
  "Wicketkeeper",
  "All-rounder",
  "Bowler",
];

function RoleIcon({ role }: { role: RoleGroup }) {
  const common = {
    viewBox: "0 0 48 48",
    width: 28,
    height: 28,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (role) {
    case "Batter":
      return (
        <svg {...common}>
          <path d="M13 39 31 8l6 4-18 31z" />
          <path d="m26 16 6 3M22 23l6 3M18 30l6 3" />
          <path d="M11 41h8" />
        </svg>
      );

    case "Wicketkeeper":
      return (
        <svg {...common}>
          <path d="M15 39V17c0-2 3-2 3 0v9-15c0-3 4-3 4 0v14-17c0-3 4-3 4 0v17-13c0-3 4-3 4 0v16l4-6c2-3 5 0 3 3l-8 13c-2 3-5 4-8 4z" />
          <path d="M15 28h15" />
        </svg>
      );

    case "All-rounder":
      return (
        <svg {...common}>
          <path d="M10 36 27 8l6 4-17 28z" />
          <circle cx="34" cy="33" r="7" />
          <path d="M30 29c3 2 5 5 7 8" />
        </svg>
      );

    case "Bowler":
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="15" />
          <path d="M15 13c7 5 12 14 15 23M12 19c7 3 14 3 24 1" />
        </svg>
      );
  }
}

function PlayerMonogram({ name }: { name: string }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#D2B48C",
        fontFamily: "Georgia, serif",
        fontSize: "42px",
        letterSpacing: "3px",
        zIndex: 0,
      }}
    >
      {name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")}
    </div>
  );
}

export default function PlayersPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [role, setRole] = useState("All roles");

  const filteredPlayers = useMemo(() => {
    return players.filter((player) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        player.name.toLowerCase().includes(query) ||
        player.role.toLowerCase().includes(query);

      const matchesCategory =
        category === "All" || player.category === category;

      const matchesRole =
        role === "All roles" || player.roleGroup === role;

      return matchesSearch && matchesCategory && matchesRole;
    });
  }, [search, category, role]);

  return (
    <main
      className="india-directory"
      style={{
        background: "#0A1931",
        color: "#E8D5B5",
        minHeight: "100vh",
        overflowX: "hidden",
      }}
    >
      {/* HERO */}
      <section
        className="directory-hero"
        style={{
          padding: "clamp(76px, 10vw, 120px) 6% 64px",
          maxWidth: "1440px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: "0",
        }}
      >
        <p
          className="directory-eyebrow"
          style={{
            color: "#D2B48C",
            fontSize: "11px",
            letterSpacing: "3px",
            lineHeight: 1.6,
            margin: "0 0 26px",
            display: "block",
          }}
        >
          TCA / PLAYER DATABASE / INDIA
        </p>

        <h1
          style={{
            color: "#F4E7D6",
            fontFamily: "Georgia, serif",
            fontSize: "clamp(38px, 6.2vw, 76px)",
            fontWeight: 400,
            lineHeight: 1.12,
            letterSpacing: "-1.8px",
            margin: "0 0 25px",
            maxWidth: "100%",
          }}
        >
          THE INDIAN
          <br />
          <span style={{ color: "#D2B48C" }}>PLAYER DIRECTORY.</span>
        </h1>

        <p
          style={{
            color: "#B3CFE5",
            fontSize: "clamp(14px, 1.3vw, 16px)",
            lineHeight: 1.85,
            maxWidth: "590px",
            margin: "0 0 38px",
          }}
        >
          Explore India&apos;s international players, emerging talent
          and the legends who shaped the game.
        </p>

        <div
          className="directory-count"
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            columnGap: "18px",
            rowGap: "8px",
            paddingTop: "22px",
            borderTop: "1px solid rgba(210,180,140,0.28)",
            width: "100%",
            maxWidth: "440px",
          }}
        >
          <strong
            style={{
              color: "#D2B48C",
              fontFamily: "Georgia, serif",
              fontSize: "42px",
              fontWeight: 400,
              lineHeight: 1,
              flexShrink: 0,
            }}
          >
            {players.length.toString().padStart(2, "0")}
          </strong>

          <span
            style={{
              color: "#B3CFE5",
              fontSize: "10px",
              letterSpacing: "1.8px",
              lineHeight: 1.7,
              display: "block",
              maxWidth: "230px",
            }}
          >
            PLAYER PROFILES IN THE INITIAL COLLECTION
          </span>
        </div>
      </section>

      {/* DIRECTORY CONTENT */}
      <section
        className="directory-content"
        style={{
          maxWidth: "1440px",
          margin: "0 auto",
          padding: "35px 6% 80px",
        }}
      >
        {/* SECTION HEADING */}
        <div
          className="directory-heading"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: "18px",
            marginBottom: "30px",
          }}
        >
          <div>
            <p
              className="directory-eyebrow"
              style={{
                color: "#D2B48C",
                fontSize: "10px",
                letterSpacing: "2.5px",
                margin: "0 0 12px",
                lineHeight: 1.5,
              }}
            >
              THE PLAYER INDEX
            </p>

            <h2
              style={{
                color: "#F4E7D6",
                fontFamily: "Georgia, serif",
                fontWeight: 400,
                fontSize: "clamp(25px, 3vw, 36px)",
                lineHeight: 1.2,
                margin: 0,
              }}
            >
              Explore the players.
            </h2>
          </div>

          <span
            style={{
              color: "#D2B48C",
              fontSize: "11px",
              letterSpacing: "1.5px",
              whiteSpace: "nowrap",
            }}
          >
            {filteredPlayers.length} RESULTS
          </span>
        </div>

        {/* SEARCH */}
        <div
          style={{
            width: "100%",
            marginBottom: "22px",
          }}
        >
          <input
            className="directory-search"
            type="search"
            placeholder="Search a player or role..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search players by name or role"
            style={{
              display: "block",
              width: "100%",
              minHeight: "52px",
              boxSizing: "border-box",
              padding: "14px 18px",
              border: "1px solid rgba(210,180,140,0.35)",
              borderRadius: "8px",
              background: "#102744",
              color: "#F4E7D6",
              fontSize: "14px",
              outline: "none",
            }}
          />
        </div>

        {/* FILTERS */}
        <div
          className="directory-filters"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "18px",
            width: "100%",
            marginBottom: "34px",
          }}
        >
          <div
            className="directory-category-tabs"
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
              width: "auto",
              maxWidth: "100%",
            }}
          >
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                className={category === item ? "active" : ""}
                onClick={() => setCategory(item)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flex: "0 0 auto",
                  whiteSpace: "nowrap",
                  padding: "11px 18px",
                  minHeight: "40px",
                  borderRadius: "999px",
                  border: "1px solid rgba(210,180,140,0.45)",
                  background:
                    category === item ? "#D2B48C" : "transparent",
                  color: category === item ? "#0A1931" : "#D2B48C",
                  fontSize: "12px",
                  letterSpacing: "0.4px",
                  cursor: "pointer",
                  transition: "all 0.25s ease",
                }}
              >
                {item}
              </button>
            ))}
          </div>

          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
            aria-label="Filter players by role"
            style={{
              display: "block",
              width: "190px",
              maxWidth: "100%",
              minHeight: "42px",
              padding: "10px 36px 10px 14px",
              border: "1px solid rgba(210,180,140,0.4)",
              borderRadius: "8px",
              background: "#102744",
              color: "#E8D5B5",
              fontSize: "13px",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            {roles.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* PLAYER GRID — CLICKABLE PROFILES */}
        <div className="directory-grid">
          {filteredPlayers.map((player) => (
            <a
              key={player.slug}
              href={`/players/${player.slug}`}
              aria-label={`View ${player.name} profile`}
              style={{
                display: "block",
                minWidth: 0,
                color: "inherit",
                textDecoration: "none",
              }}
            >
              <article className="directory-card">
                <div className="directory-card-top">
                  <span>
                    {String(player.number).padStart(2, "0")}
                  </span>

                  <span className="player-category">
                    {player.category === "Legend"
                      ? "LEGEND"
                      : player.category.toUpperCase()}
                  </span>
                </div>

                {/* Uniform 4:5 portrait frame */}
                <div
                  className="directory-player-photo-uniform"
                  style={{
                    position: "relative",
                    display: "block",
                    width: "100%",
                    aspectRatio: "4 / 5",
                    height: "auto",
                    overflow: "hidden",
                    isolation: "isolate",
                    borderRadius: "9px",
                    background:
                      "radial-gradient(ellipse at 50% 25%, rgba(74,127,167,0.28), transparent 68%), linear-gradient(145deg, #1A3D63 0%, #102744 55%, #0A1931 100%)",
                    border: "1px solid rgba(210,180,140,0.28)",
                  }}
                >
                  <PlayerMonogram name={player.name} />

                  <Image
                    src={`/images/${player.filename}`}
                    alt={`${player.name} cricket portrait`}
                    fill
                    sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 280px"
                    className="directory-player-image-uniform"
                    unoptimized
                    style={{
                      objectFit: "cover",
                      objectPosition: "center 12%",
                      width: "100%",
                      height: "100%",
                      padding: 0,
                      zIndex: 1,
                    }}
                  />

                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      inset: "9px",
                      border: "1px solid rgba(210,180,140,0.18)",
                      borderRadius: "5px",
                      pointerEvents: "none",
                      zIndex: 2,
                    }}
                  />
                </div>

                <div className="directory-role-icon">
                  <RoleIcon role={player.roleGroup} />
                </div>

                <h3>{player.name}</h3>

                <p className="player-note">{player.role}</p>

                <div className="player-meta">
                  <span>{player.roleGroup}</span>
                  <span>{player.category}</span>
                </div>

                <div className="player-card-bottom">
                  <span>PROFILE INDEXED</span>
                  <span className="player-index-mark">
                    TCA / {String(player.number).padStart(2, "0")}
                  </span>
                </div>
              </article>
            </a>
          ))}
        </div>

        {/* EMPTY SEARCH STATE */}
        {filteredPlayers.length === 0 && (
          <div className="directory-empty">
            No players match your search. Try another name or filter.
          </div>
        )}

        {/* DISCLAIMER */}
        <p className="directory-disclaimer">
          This is an initial curated directory, not a complete official
          squad list. Categories describe the collection&apos;s editorial
          grouping and should not be interpreted as current selection
          status. Player performance statistics and growth assessments
          will be added only after source verification.
        </p>
      </section>

      {/* FOOTER */}
      <footer className="directory-footer">
        <span>THE CRICKET ALCHEMIST</span>
        <span>CRICKET, UNDERSTOOD.</span>
        <span>© 2026 TCA</span>
      </footer>

      {/* RESPONSIVE LAYOUT FIXES */}
      <style jsx>{`
        .directory-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 24px;
        }

        .directory-grid > a {
          min-width: 0;
        }

        .directory-player-photo-uniform {
          width: 100%;
        }

        .directory-grid > a:focus-visible {
          outline: 2px solid #D2B48C;
          outline-offset: 5px;
          border-radius: 9px;
        }

        @media (max-width: 1100px) {
          .directory-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 20px;
          }
        }

        @media (max-width: 760px) {
          .directory-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px;
          }
        }

        @media (max-width: 480px) {
          .directory-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }
        }
      `}</style>
    </main>
  );
}
