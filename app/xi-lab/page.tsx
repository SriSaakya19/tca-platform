
"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Award,
  Check,
  ChevronDown,
  CircleHelp,
  Copy,
  Crown,
  Gauge,
  Search,
  ShieldCheck,
  Sparkles,
  Swords,
  Target,
  Users,
  Wallet,
  X,
} from "lucide-react";

import { players } from "@/lib/players";

type Player = (typeof players)[number];
type Mode = "alltime" | "current" | "credits";
type Pitch = "chepauk" | "perth" | "wankhede";

const SLOT_COUNT = 11;
const CREDIT_LIMIT = 100;

const SLOT_LABELS = [
  "Opener 01",
  "Opener 02",
  "No. 3",
  "No. 4",
  "No. 5",
  "No. 6",
  "No. 7",
  "Bowler 01",
  "Bowler 02",
  "Bowler 03",
  "Bowler 04",
];

const PRESET_NAMES: Record<Exclude<Mode, "credits">, string[]> = {
  alltime: [
    "Sachin Tendulkar",
    "Virat Kohli",
    "Rohit Sharma",
    "MS Dhoni",
    "Kapil Dev",
    "Yuvraj Singh",
    "Anil Kumble",
    "Jasprit Bumrah",
    "Zaheer Khan",
    "Ravindra Jadeja",
    "Rahul Dravid",
  ],
  current: [
    "Shubman Gill",
    "Yashasvi Jaiswal",
    "Virat Kohli",
    "Suryakumar Yadav",
    "Rishabh Pant",
    "Hardik Pandya",
    "Nitish Kumar Reddy",
    "Ravindra Jadeja",
    "Jasprit Bumrah",
    "Arshdeep Singh",
    "Kuldeep Yadav",
  ],
};

const CREDIT_VALUES: Record<string, number> = {
  "virat-kohli": 10.5,
  "jasprit-bumrah": 10.5,
  "rohit-sharma": 10,
  "ms-dhoni": 10,
  "sachin-tendulkar": 10.5,
  "shubman-gill": 9.5,
  "yashasvi-jaiswal": 9,
  "hardik-pandya": 9.5,
  "ravindra-jadeja": 9.5,
  "suryakumar-yadav": 9.5,
  "rishabh-pant": 9,
  "kuldeep-yadav": 9,
  "arshdeep-singh": 8.5,
  "nitish-kumar-reddy": 8.5,
};

function getCredits(player: Player) {
  if (CREDIT_VALUES[player.slug]) {
    return CREDIT_VALUES[player.slug];
  }

  const role = player.roleGroup;

  if (role === "All-rounder") return 8.5;
  if (role === "Wicketkeeper") return 8;
  if (role === "Bowler") return 8;
  return 8;
}

function isBatter(player: Player) {
  return (
    player.roleGroup === "Batter" ||
    player.roleGroup === "Wicketkeeper"
  );
}

function isBowlingOption(player: Player) {
  return (
    player.roleGroup === "Bowler" ||
    player.roleGroup === "All-rounder"
  );
}

function isPaceRole(player: Player) {
  return /pace|fast|seam/i.test(player.role);
}

function isSpinRole(player: Player) {
  return /spin|off.?break|leg.?break|left.?arm orthodox/i.test(
    player.role
  );
}

function uniquePlayers(list: Player[]) {
  return list.filter(
    (player, index, self) =>
      self.findIndex((item) => item.slug === player.slug) === index
  );
}

function buildPreset(mode: Exclude<Mode, "credits">) {
  const available = [...players];
  const selected: Player[] = [];

  const addPlayer = (player: Player | undefined) => {
    if (
      player &&
      selected.length < SLOT_COUNT &&
      !selected.some((item) => item.slug === player.slug)
    ) {
      selected.push(player);
    }
  };

  PRESET_NAMES[mode].forEach((name) => {
    addPlayer(
      available.find(
        (player) =>
          player.name.toLowerCase() === name.toLowerCase()
      )
    );
  });

  const roleOrder: Player["roleGroup"][] = [
    "Wicketkeeper",
    "Batter",
    "All-rounder",
    "Bowler",
  ];

  roleOrder.forEach((role) => {
    available
      .filter((player) => {
        if (player.roleGroup !== role) return false;

        if (
          mode === "current" &&
          player.category === "Legend"
        ) {
          return false;
        }

        return true;
      })
      .forEach(addPlayer);
  });

  return selected.slice(0, SLOT_COUNT);
}

function formatScore(score: number) {
  return Math.round(score);
}

export default function XILabPage() {
  const [mode, setMode] = useState<Mode>("current");
  const [pitch, setPitch] = useState<Pitch>("chepauk");
  const [slots, setSlots] = useState<string[]>(
    Array(SLOT_COUNT).fill("")
  );
  const [captain, setCaptain] = useState("");
  const [viceCaptain, setViceCaptain] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [notice, setNotice] = useState("");
  const [showCard, setShowCard] = useState(false);

  const selectedPlayers = useMemo(
    () =>
      slots
        .map((slug) => players.find((player) => player.slug === slug))
        .filter((player): player is Player => Boolean(player)),
    [slots]
  );

  const selectedSlugs = selectedPlayers.map((player) => player.slug);

  const totalCredits = selectedPlayers.reduce(
    (total, player) => total + getCredits(player),
    0
  );

  const remainingCredits = CREDIT_LIMIT - totalCredits;

  const availablePlayers = useMemo(() => {
    return players.filter((player) => {
      const matchesSearch =
        player.name.toLowerCase().includes(search.toLowerCase()) ||
        player.role.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || player.category === category;

      const matchesRole =
        roleFilter === "All" || player.roleGroup === roleFilter;

      return matchesSearch && matchesCategory && matchesRole;
    });
  }, [search, category, roleFilter]);

  const battingCount = selectedPlayers.filter(isBatter).length;
  const bowlingCount = selectedPlayers.filter(isBowlingOption).length;
  const allRounderCount = selectedPlayers.filter(
    (player) => player.roleGroup === "All-rounder"
  ).length;
  const wicketkeeperCount = selectedPlayers.filter(
    (player) => player.roleGroup === "Wicketkeeper"
  ).length;

  const paceCount = selectedPlayers.filter(isPaceRole).length;
  const spinCount = selectedPlayers.filter(isSpinRole).length;

  const filledSlots = selectedPlayers.length;
  const isComplete = filledSlots === SLOT_COUNT;

  const chemistryScore = useMemo(() => {
    let score = 45;

    score += Math.min(battingCount, 7) * 3;
    score += Math.min(bowlingCount, 6) * 4;
    score += Math.min(allRounderCount, 3) * 3;

    if (wicketkeeperCount > 0) score += 8;
    if (bowlingCount >= 6) score += 8;
    if (battingCount >= 6) score += 5;
    if (isComplete) score += 4;

    if (wicketkeeperCount === 0) score -= 8;
    if (bowlingCount < 5) score -= 8;

    return Math.max(0, Math.min(100, score));
  }, [
    battingCount,
    bowlingCount,
    allRounderCount,
    wicketkeeperCount,
    isComplete,
  ]);

  const pitchAnalysis = useMemo(() => {
    if (pitch === "chepauk") {
      const score = Math.min(
        100,
        50 + spinCount * 12 + allRounderCount * 4
      );

      return {
        name: "CHEPAUK · TURN & GRIP",
        score,
        warning:
          spinCount < 2
            ? "Limited spin-role representation for a turning-track combination."
            : "The squad includes multiple players whose listed roles indicate spin options.",
        recommendation:
          "Review your spin options and batting depth before finalising this combination.",
      };
    }

    if (pitch === "perth") {
      const score = Math.min(
        100,
        50 + paceCount * 10 + allRounderCount * 5
      );

      return {
        name: "PERTH · PACE & BOUNCE",
        score,
        warning:
          paceCount < 3
            ? "Limited pace-role representation for a pace-oriented surface."
            : "The listed player roles provide several pace options.",
        recommendation:
          "Consider the balance between pace options, batting depth and all-rounders.",
      };
    }

    const score = Math.min(
      100,
      50 + battingCount * 5 + allRounderCount * 4
    );

    return {
      name: "WANKHEDE · HIGH-SCORING",
      score,
      warning:
        battingCount < 6
          ? "The selected squad has fewer than six batter or wicketkeeper roles."
          : "The squad has a reasonable number of batter and wicketkeeper roles.",
      recommendation:
        "Consider batting depth and the number of available bowling options.",
    };
  }, [
    pitch,
    spinCount,
    paceCount,
    battingCount,
    allRounderCount,
  ]);

  const alerts = useMemo(() => {
    const items: {
      type: "warning" | "success" | "info";
      title: string;
      description: string;
    }[] = [];

    if (!isComplete) {
      items.push({
        type: "info",
        title: "Squad incomplete",
        description: `Select ${SLOT_COUNT - filledSlots} more player(s) to complete your XI.`,
      });
    }

    if (isComplete && wicketkeeperCount === 0) {
      items.push({
        type: "warning",
        title: "Wicketkeeping role missing",
        description:
          "No player listed as a wicketkeeper is selected.",
      });
    }

    if (isComplete && bowlingCount < 5) {
      items.push({
        type: "warning",
        title: "Limited bowling options",
        description:
          "Fewer than five selected players have a Bowler or All-rounder role.",
      });
    } else if (isComplete && bowlingCount < 6) {
      items.push({
        type: "warning",
        title: "Bowling depth to review",
        description:
          "The squad has fewer than six listed bowling options.",
      });
    } else if (isComplete) {
      items.push({
        type: "success",
        title: "Bowling depth indicator",
        description:
          "At least six selected players have a Bowler or All-rounder role.",
      });
    }

    const tailPlayers = slots
      .slice(6)
      .map((slug) => players.find((player) => player.slug === slug))
      .filter((player): player is Player => Boolean(player));

    const tailBatters = tailPlayers.filter(isBatter).length;

    if (isComplete && tailBatters === 0) {
      items.push({
        type: "warning",
        title: "Lower-order batting depth",
        description:
          "No selected batter or wicketkeeper appears in slots 8–11. Review your batting depth.",
      });
    }

    if (isComplete && spinCount === 0) {
      items.push({
        type: "warning",
        title: "No identifiable spin role",
        description:
          "No selected player's listed role explicitly identifies spin.",
      });
    }

    if (isComplete && paceCount === 0) {
      items.push({
        type: "warning",
        title: "No identifiable pace role",
        description:
          "No selected player's listed role explicitly identifies pace, fast bowling or seam.",
      });
    }

    if (isComplete) {
      items.push({
        type: "info",
        title: "Handedness and bowling-style data unavailable",
        description:
          "The current player directory does not contain batting hand, bowling arm or detailed bowling style. Those matchups are not scored.",
      });
    }

    return items;
  }, [
    slots,
    isComplete,
    filledSlots,
    wicketkeeperCount,
    bowlingCount,
    spinCount,
    paceCount,
  ]);

  const handleSelectPlayer = (index: number, slug: string) => {
    const existingIndex = slots.findIndex((item) => item === slug);

    if (slug && existingIndex !== -1 && existingIndex !== index) {
      setNotice("This player is already selected in another slot.");
      return;
    }

    const player = players.find((item) => item.slug === slug);

    if (mode === "credits" && player) {
      const oldSlug = slots[index];
      const oldPlayer = players.find((item) => item.slug === oldSlug);

      const nextTotal =
        totalCredits -
        (oldPlayer ? getCredits(oldPlayer) : 0) +
        getCredits(player);

      if (nextTotal > CREDIT_LIMIT) {
        setNotice(
          `Credit limit exceeded. You need ${(nextTotal - CREDIT_LIMIT).toFixed(1)} credits less.`
        );
        return;
      }
    }

    const next = [...slots];
    next[index] = slug;
    setSlots(next);
    setNotice("");

    if (captain === slug || viceCaptain === slug) {
      setNotice("Remember to review your captain and vice-captain choices.");
    }
  };

  const addPlayer = (player: Player) => {
    if (selectedSlugs.includes(player.slug)) {
      setNotice("This player is already in your XI.");
      return;
    }

    if (mode === "credits" && totalCredits + getCredits(player) > CREDIT_LIMIT) {
      setNotice("Not enough credits remaining for this player.");
      return;
    }

    const emptyIndex = slots.findIndex((slug) => !slug);

    if (emptyIndex === -1) {
      setNotice("All 11 slots are filled. Remove a player before adding another.");
      return;
    }

    const next = [...slots];
    next[emptyIndex] = player.slug;
    setSlots(next);
    setNotice(`${player.name} added to your XI.`);
  };

  const clearSquad = () => {
    setSlots(Array(SLOT_COUNT).fill(""));
    setCaptain("");
    setViceCaptain("");
    setShowCard(false);
    setNotice("Your squad has been cleared.");
  };

  const applyPreset = (preset: Exclude<Mode, "credits">) => {
    const squad = buildPreset(preset);
    const next = Array(SLOT_COUNT).fill("");

    let creditTotal = 0;

    squad.forEach((player, index) => {
      if (mode === "credits") {
        const cost = getCredits(player);
        if (creditTotal + cost > CREDIT_LIMIT) return;
        creditTotal += cost;
      }

      next[index] = player.slug;
    });

    setSlots(next);
    setCaptain("");
    setViceCaptain("");
    setShowCard(false);

    setNotice(
      `${preset === "alltime" ? "All-Time" : "Current"} preset loaded. Review the selected players and fill any remaining slots.`
    );
  };

  const handleModeChange = (nextMode: Mode) => {
    setMode(nextMode);
    setNotice(
      nextMode === "credits"
        ? "100-credit challenge activated. Your squad must stay within the cap."
        : "Mode changed. You can load a suggested squad or build your own XI."
    );
  };

  const shareText = `My TCA XI 🏏

${selectedPlayers
  .map((player, index) => `${index + 1}. ${player.name}`)
  .join("\n")}

Captain: ${players.find((p) => p.slug === captain)?.name ?? "Not selected"}
Vice-Captain: ${players.find((p) => p.slug === viceCaptain)?.name ?? "Not selected"}

Alchemist Chemistry: ${formatScore(chemistryScore)}/100
Built with The Cricket Alchemist — TCA XI Lab`;

  const shareSquad = async () => {
    if (!isComplete) {
      setNotice("Complete all 11 slots before sharing your XI.");
      return;
    }

    if (!captain || !viceCaptain) {
      setNotice("Select both a captain and vice-captain before sharing.");
      return;
    }

    if (captain === viceCaptain) {
      setNotice("Captain and vice-captain must be different players.");
      return;
    }

    try {
      if (navigator.share) {
        await navigator.share({
          title: "My TCA Playing XI",
          text: shareText,
        });
        setNotice("Your TCA XI is ready to share!");
      } else {
        await navigator.clipboard.writeText(shareText);
        setNotice("Your TCA XI details have been copied.");
      }
    } catch {
      try {
        await navigator.clipboard.writeText(shareText);
        setNotice("Your TCA XI details have been copied.");
      } catch {
        setNotice("Sharing is unavailable in this browser.");
      }
    }
  };

  const playerForSlug = (slug: string) =>
    players.find((player) => player.slug === slug);

  return (
    <main className="xi-page">
      <div className="xi-shell">
        <section className="xi-hero">
          <div className="xi-hero-content">
            <div className="xi-eyebrow">
              <span className="xi-eyebrow-line" />
              TCA CRICKET INTELLIGENCE
              <span className="xi-eyebrow-line" />
            </div>

            <div className="xi-hero-icon">
              <Swords size={25} />
            </div>

            <h1>
              THE <span>XI LAB</span>
            </h1>

            <p className="xi-hero-subtitle">
              THE ALCHEMIST WAR ROOM
            </p>

            <p className="xi-hero-description">
              Build your squad. Test your balance. Challenge your
              cricketing instincts.
            </p>

            <div className="xi-hero-tags">
              <span>01 · SELECT</span>
              <span>02 · ANALYSE</span>
              <span>03 · REFINE</span>
            </div>
          </div>
        </section>

        <section className="xi-mode-section">
          <div className="xi-section-heading">
            <div>
              <span className="xi-kicker">CHOOSE YOUR CHALLENGE</span>
              <h2>Enter the War Room</h2>
            </div>
            <span className="xi-live-label">
              <span /> INTERACTIVE LAB
            </span>
          </div>

          <div className="xi-mode-grid">
            <button
              className={`xi-mode-card ${mode === "alltime" ? "selected" : ""}`}
              onClick={() => handleModeChange("alltime")}
              type="button"
            >
              <Crown size={22} />
              <span className="xi-mode-name">ALL-TIME INDIA XI</span>
              <span className="xi-mode-copy">
                Build your dream combination across eras.
              </span>
              <span className="xi-mode-action">
                {mode === "alltime" ? "SELECTED" : "CHOOSE MODE"}
              </span>
            </button>

            <button
              className={`xi-mode-card ${mode === "current" ? "selected" : ""}`}
              onClick={() => handleModeChange("current")}
              type="button"
            >
              <Users size={22} />
              <span className="xi-mode-name">CURRENT 2026 XI</span>
              <span className="xi-mode-copy">
                Create a contemporary India combination.
              </span>
              <span className="xi-mode-action">
                {mode === "current" ? "SELECTED" : "CHOOSE MODE"}
              </span>
            </button>

            <button
              className={`xi-mode-card ${mode === "credits" ? "selected" : ""}`}
              onClick={() => handleModeChange("credits")}
              type="button"
            >
              <Wallet size={22} />
              <span className="xi-mode-name">100 CREDIT CHALLENGE</span>
              <span className="xi-mode-copy">
                Build your strongest XI within a fixed budget.
              </span>
              <span className="xi-mode-action">
                {mode === "credits" ? "SELECTED" : "CHOOSE MODE"}
              </span>
            </button>
          </div>

          <div className="xi-preset-row">
            <span>QUICK START</span>
            <button
              type="button"
              onClick={() => applyPreset("alltime")}
            >
              <Crown size={14} /> Load All-Time suggestion
            </button>
            <button
              type="button"
              onClick={() => applyPreset("current")}
            >
              <Sparkles size={14} /> Load Current suggestion
            </button>
            <button type="button" onClick={clearSquad}>
              <X size={14} /> Clear squad
            </button>
          </div>
        </section>

        <section className="xi-workspace">
          <div className="xi-workspace-heading">
            <div>
              <span className="xi-kicker">SQUAD CONSTRUCTION</span>
              <h2>Build Your Playing XI</h2>
              <p>
                Select players from the existing TCA Indian Player
                Directory.
              </p>
            </div>

            <div className="xi-progress">
              <strong>{filledSlots}/11</strong>
              <span>PLAYERS SELECTED</span>
              <div className="xi-progress-track">
                <span
                  style={{
                    width: `${(filledSlots / SLOT_COUNT) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {mode === "credits" && (
            <div className="xi-credit-panel">
              <div className="xi-credit-icon">
                <Wallet size={23} />
              </div>
              <div>
                <span className="xi-kicker">SQUAD BUDGET</span>
                <strong>
                  {totalCredits.toFixed(1)}
                  <small> / {CREDIT_LIMIT} CREDITS</small>
                </strong>
                <span className="xi-credit-remaining">
                  {remainingCredits.toFixed(1)} credits remaining
                </span>
              </div>
              <div className="xi-credit-bar">
                <span
                  style={{
                    width: `${Math.min(100, (totalCredits / CREDIT_LIMIT) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          <div className="xi-builder-grid">
            <div className="xi-squad-panel">
              <div className="xi-panel-title">
                <div>
                  <span className="xi-kicker">YOUR TEAM</span>
                  <h3>Playing XI</h3>
                </div>
                <ShieldCheck size={21} />
              </div>

              <div className="xi-slot-list">
                {SLOT_LABELS.map((label, index) => {
                  const player = playerForSlug(slots[index]);

                  return (
                    <div className="xi-slot" key={label}>
                      <span className="xi-slot-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="xi-slot-main">
                        <span className="xi-slot-label">{label}</span>
                        <select
                          value={slots[index]}
                          onChange={(event) =>
                            handleSelectPlayer(index, event.target.value)
                          }
                          aria-label={`Select player for ${label}`}
                        >
                          <option value="">Select a player</option>
                          {players
                            .filter(
                              (item) =>
                                !selectedSlugs.includes(item.slug) ||
                                item.slug === slots[index]
                            )
                            .map((item) => (
                              <option key={item.slug} value={item.slug}>
                                {item.name} · {item.roleGroup}
                              </option>
                            ))}
                        </select>
                      </div>

                      {player && (
                        <div className="xi-slot-credit">
                          {mode === "credits"
                            ? `${getCredits(player).toFixed(1)} CR`
                            : player.roleGroup}
                        </div>
                      )}

                      {player && (
                        <button
                          type="button"
                          className="xi-remove-player"
                          aria-label={`Remove ${player.name}`}
                          onClick={() => handleSelectPlayer(index, "")}
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="xi-squad-footer">
                <span>
                  <Users size={15} /> {filledSlots} of 11 players
                </span>
                <button type="button" onClick={clearSquad}>
                  RESET XI
                </button>
              </div>
            </div>

            <div className="xi-player-pool">
              <div className="xi-panel-title">
                <div>
                  <span className="xi-kicker">PLAYER DIRECTORY</span>
                  <h3>Select Your Players</h3>
                </div>
                <span className="xi-pool-count">
                  {availablePlayers.length} PLAYERS
                </span>
              </div>

              <div className="xi-search">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search player or role..."
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="xi-filters">
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="All">All categories</option>
                  <option value="International">International</option>
                  <option value="Emerging">Emerging</option>
                  <option value="Legend">Legend</option>
                </select>

                <select
                  value={roleFilter}
                  onChange={(event) => setRoleFilter(event.target.value)}
                  aria-label="Filter by role"
                >
                  <option value="All">All roles</option>
                  <option value="Batter">Batter</option>
                  <option value="Wicketkeeper">Wicketkeeper</option>
                  <option value="All-rounder">All-rounder</option>
                  <option value="Bowler">Bowler</option>
                </select>
              </div>

              <div className="xi-player-list">
                {availablePlayers.map((player) => {
                  const isSelected = selectedSlugs.includes(player.slug);
                  const cost = getCredits(player);

                  return (
                    <div className="xi-player-option" key={player.slug}>
                      <div className="xi-player-avatar">
                        {player.number}
                      </div>

                      <div className="xi-player-info">
                        <strong>{player.name}</strong>
                        <span>
                          {player.role} · {player.category}
                        </span>
                      </div>

                      {mode === "credits" && (
                        <span className="xi-player-cost">
                          {cost.toFixed(1)}
                        </span>
                      )}

                      <button
                        type="button"
                        disabled={
                          isSelected ||
                          (mode === "credits" &&
                            totalCredits + cost > CREDIT_LIMIT)
                        }
                        onClick={() => addPlayer(player)}
                        className="xi-add-button"
                      >
                        {isSelected ? (
                          <Check size={16} />
                        ) : (
                          <span>+</span>
                        )}
                      </button>
                    </div>
                  );
                })}

                {availablePlayers.length === 0 && (
                  <div className="xi-empty">
                    <Search size={25} />
                    <strong>No players found</strong>
                    <span>Try another name or filter.</span>
                  </div>
                )}
              </div>

              <p className="xi-directory-note">
                Player roles and categories are taken from the existing
                TCA directory. Credit values are TCA game-balancing
                values, not salaries or market valuations.
              </p>
            </div>
          </div>

          {notice && (
            <div className="xi-notice" role="status">
              <CircleHelp size={17} />
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Dismiss message"
              >
                <X size={15} />
              </button>
            </div>
          )}
        </section>

        <section className="xi-analysis-section">
          <div className="xi-section-heading">
            <div>
              <span className="xi-kicker">THE ALCHEMIST ENGINE</span>
              <h2>Team Chemistry Dashboard</h2>
              <p>
                A squad-composition assessment based on the selected
                players' listed directory roles.
              </p>
            </div>
            <Activity size={27} />
          </div>

          <div className="xi-analysis-grid">
            <div className="xi-score-card">
              <span className="xi-kicker">CHEMISTRY INDICATOR</span>
              <div className="xi-score-circle">
                <div>
                  <strong>{formatScore(chemistryScore)}</strong>
                  <span>/100</span>
                </div>
              </div>
              <h3>
                {chemistryScore >= 80
                  ? "Promising Balance"
                  : chemistryScore >= 60
                    ? "Combination in Progress"
                    : "Needs Refinement"}
              </h3>
              <p>
                This is a rule-based squad balance indicator, not a
                match-win probability or player performance rating.
              </p>
            </div>

            <div className="xi-balance-card">
              <div className="xi-panel-title">
                <div>
                  <span className="xi-kicker">ROLE DISTRIBUTION</span>
                  <h3>Batting vs Bowling</h3>
                </div>
                <Gauge size={20} />
              </div>

              <div className="xi-stat-row">
                <div>
                  <span>Batters + Wicketkeepers</span>
                  <strong>{battingCount}</strong>
                </div>
                <div className="xi-stat-track">
                  <span
                    style={{
                      width: `${(battingCount / 11) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="xi-stat-row">
                <div>
                  <span>Bowlers + All-rounders</span>
                  <strong>{bowlingCount}</strong>
                </div>
                <div className="xi-stat-track bowling">
                  <span
                    style={{
                      width: `${(bowlingCount / 11) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="xi-mini-stats">
                <div>
                  <strong>{allRounderCount}</strong>
                  <span>ALL-ROUNDERS</span>
                </div>
                <div>
                  <strong>{wicketkeeperCount}</strong>
                  <span>KEEPERS</span>
                </div>
                <div>
                  <strong>{paceCount}</strong>
                  <span>PACE ROLES</span>
                </div>
                <div>
                  <strong>{spinCount}</strong>
                  <span>SPIN ROLES</span>
                </div>
              </div>

              <div className="xi-handedness-note">
                <CircleHelp size={16} />
                <span>
                  Left-hand / right-hand ratio is not calculated
                  because batting-hand data is not present in the
                  current player directory.
                </span>
              </div>
            </div>
          </div>

          <div className="xi-phase-card">
            <div className="xi-panel-title">
              <div>
                <span className="xi-kicker">ROLE-BASED INDICATORS</span>
                <h3>Phase Coverage</h3>
              </div>
              <Target size={21} />
            </div>

            <div className="xi-phase-grid">
              <div className="xi-phase">
                <span className="xi-phase-number">01</span>
                <strong>POWERPLAY</strong>
                <span>New-ball pace-role options</span>
                <div className="xi-phase-result">
                  {paceCount >= 2 ? (
                    <><Check size={15} /> {paceCount} pace-role players</>
                  ) : (
                    <><AlertTriangle size={15} /> Limited identifiable pace roles</>
                  )}
                </div>
              </div>

              <div className="xi-phase">
                <span className="xi-phase-number">02</span>
                <strong>MIDDLE OVERS</strong>
                <span>Spin-role options</span>
                <div className="xi-phase-result">
                  {spinCount >= 1 ? (
                    <><Check size={15} /> {spinCount} spin-role players</>
                  ) : (
                    <><AlertTriangle size={15} /> No identifiable spin role</>
                  )}
                </div>
              </div>

              <div className="xi-phase">
                <span className="xi-phase-number">03</span>
                <strong>DEATH OVERS</strong>
                <span>Pace and all-rounder role options</span>
                <div className="xi-phase-result">
                  {paceCount + allRounderCount >= 3 ? (
                    <><Check size={15} /> Multiple role options</>
                  ) : (
                    <><AlertTriangle size={15} /> Review late-innings options</>
                  )}
                </div>
              </div>
            </div>

            <p className="xi-method-note">
              These are role-based indicators only. The current
              directory does not verify new-ball skill, spin
              effectiveness, yorker execution or death-over performance.
            </p>
          </div>
        </section>

        <section className="xi-pitch-section">
          <div className="xi-section-heading">
            <div>
              <span className="xi-kicker">CONDITIONS SIMULATOR</span>
              <h2>Test Your XI Against the Pitch</h2>
              <p>
                Explore how your selected role combination fits
                different playing conditions.
              </p>
            </div>
            <Target size={26} />
          </div>

          <div className="xi-pitch-tabs">
            <button
              type="button"
              className={pitch === "chepauk" ? "active" : ""}
              onClick={() => setPitch("chepauk")}
            >
              <span>🇮🇳</span>
              <strong>CHEPAUK</strong>
              <small>TURN & GRIP</small>
            </button>

            <button
              type="button"
              className={pitch === "perth" ? "active" : ""}
              onClick={() => setPitch("perth")}
            >
              <span>🇦🇺</span>
              <strong>PERTH</strong>
              <small>PACE & BOUNCE</small>
            </button>

            <button
              type="button"
              className={pitch === "wankhede" ? "active" : ""}
              onClick={() => setPitch("wankhede")}
            >
              <span>🇮🇳</span>
              <strong>WANKHEDE</strong>
              <small>HIGH-SCORING</small>
            </button>
          </div>

          <div className="xi-pitch-result">
            <div className="xi-pitch-result-main">
              <span className="xi-kicker">SELECTED CONDITIONS</span>
              <h3>{pitchAnalysis.name}</h3>
              <div className="xi-pitch-score">
                <strong>{pitchAnalysis.score}</strong>
                <span>/100</span>
              </div>
              <p>Role-composition suitability indicator</p>
            </div>

            <div className="xi-pitch-feedback">
              <div className="xi-feedback-item">
                <AlertTriangle size={19} />
                <div>
                  <strong>CONDITIONS CHECK</strong>
                  <p>{pitchAnalysis.warning}</p>
                </div>
              </div>
              <div className="xi-feedback-item">
                <Sparkles size={19} />
                <div>
                  <strong>ALCHEMIST SUGGESTION</strong>
                  <p>{pitchAnalysis.recommendation}</p>
                </div>
              </div>
            </div>
          </div>

          <p className="xi-method-note">
            Pitch scores are illustrative composition heuristics.
            They are not measured venue statistics, historical
            outcomes or predictions of match results.
          </p>
        </section>

        <section className="xi-blindspot-section">
          <div className="xi-section-heading">
            <div>
              <span className="xi-kicker">EVIDENCE FIRST · CONTEXT MATTERS</span>
              <h2>Alchemist Blind-Spot Detector</h2>
              <p>
                Identify squad-composition gaps before you finalise
                your team.
              </p>
            </div>
            <ShieldCheck size={26} />
          </div>

          <div className="xi-alert-list">
            {alerts.map((alert, index) => (
              <div
                className={`xi-alert ${alert.type}`}
                key={`${alert.title}-${index}`}
              >
                <div className="xi-alert-icon">
                  {alert.type === "success" ? (
                    <Check size={19} />
                  ) : alert.type === "warning" ? (
                    <AlertTriangle size={19} />
                  ) : (
                    <CircleHelp size={19} />
                  )}
                </div>
                <div>
                  <strong>{alert.title}</strong>
                  <p>{alert.description}</p>
                </div>
              </div>
            ))}

            {alerts.length === 0 && (
              <div className="xi-alert success">
                <Check size={19} />
                <div>
                  <strong>No composition alerts</strong>
                  <p>
                    Continue reviewing the squad before finalising it.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="xi-captain-section">
          <div className="xi-section-heading">
            <div>
              <span className="xi-kicker">LEADERSHIP & IDENTITY</span>
              <h2>Choose Your Leaders</h2>
              <p>
                Assign a captain and vice-captain from your selected XI.
              </p>
            </div>
            <Crown size={26} />
          </div>

          <div className="xi-leader-grid">
            <label className="xi-leader-field">
              <span><Crown size={16} /> CAPTAIN</span>
              <select
                value={captain}
                onChange={(event) => setCaptain(event.target.value)}
              >
                <option value="">Select captain</option>
                {selectedPlayers.map((player) => (
                  <option key={player.slug} value={player.slug}>
                    {player.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="xi-leader-field">
              <span><Award size={16} /> VICE-CAPTAIN</span>
              <select
                value={viceCaptain}
                onChange={(event) => setViceCaptain(event.target.value)}
              >
                <option value="">Select vice-captain</option>
                {selectedPlayers.map((player) => (
                  <option key={player.slug} value={player.slug}>
                    {player.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="xi-share-area">
            <div>
              <span className="xi-kicker">YOUR TEAM. YOUR CALL.</span>
              <h3>Ready to reveal your XI?</h3>
              <p>
                Create your TCA team card and share your selection.
              </p>
            </div>

            <button
              type="button"
              className="xi-share-button"
              onClick={() => setShowCard(!showCard)}
            >
              <Sparkles size={17} />
              {showCard ? "HIDE XI CARD" : "GENERATE XI CARD"}
            </button>
          </div>

          {showCard && (
            <div className="xi-share-card">
              <div className="xi-card-top">
                <div>
                  <span className="xi-card-brand">TCA</span>
                  <span className="xi-card-brand-sub">
                    THE CRICKET ALCHEMIST
                  </span>
                </div>
                <span className="xi-card-edition">THE XI LAB</span>
              </div>

              <div className="xi-card-title">
                <span>YOUR DREAM COMBINATION</span>
                <h3>THE PLAYING XI</h3>
              </div>

              <div className="xi-card-players">
                {selectedPlayers.map((player, index) => (
                  <div className="xi-card-player" key={player.slug}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <strong>{player.name}</strong>
                    <small>
                      {player.slug === captain
                        ? "CAPTAIN"
                        : player.slug === viceCaptain
                          ? "VICE-CAPTAIN"
                          : player.roleGroup.toUpperCase()}
                    </small>
                  </div>
                ))}
              </div>

              <div className="xi-card-score">
                <div>
                  <span>ALCHEMIST CHEMISTRY</span>
                  <strong>{formatScore(chemistryScore)}/100</strong>
                </div>
                <div>
                  <span>CAPTAIN</span>
                  <strong>
                    {playerForSlug(captain)?.name ?? "Not selected"}
                  </strong>
                </div>
                <div>
                  <span>VICE-CAPTAIN</span>
                  <strong>
                    {playerForSlug(viceCaptain)?.name ?? "Not selected"}
                  </strong>
                </div>
              </div>

              <div className="xi-card-footer">
                EVIDENCE FIRST · CONTEXT MATTERS
                <span>THECRICKETALCHEMIST</span>
              </div>
            </div>
          )}

          <button
            type="button"
            className="xi-copy-button"
            onClick={shareSquad}
          >
            <Copy size={16} />
            SHARE / COPY MY TCA XI
          </button>
        </section>

        <footer className="xi-footer">
          <span className="xi-footer-mark">TCA</span>
          <p>THE CRICKET ALCHEMIST</p>
          <span>CRICKET, UNDERSTOOD.</span>
          <small>
            Squad analysis based on available directory information.
            Not a prediction of match outcomes.
          </small>
        </footer>
      </div>

      <style jsx global>{`
        .xi-page {
          min-height: 100vh;
          background: #071426;
          color: #f4e7d6;
          padding: 36px 22px 70px;
          font-family: inherit;
        }

        .xi-shell {
          max-width: 1320px;
          margin: 0 auto;
        }

        .xi-page * {
          box-sizing: border-box;
        }

        .xi-page button,
        .xi-page input,
        .xi-page select {
          font: inherit;
        }

        .xi-hero {
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(210, 180, 140, 0.3);
          border-radius: 20px;
          background:
            radial-gradient(circle at 50% 10%, rgba(67, 111, 153, 0.28), transparent 40%),
            linear-gradient(135deg, #102a48, #081629 65%, #142b43);
          padding: 76px 24px 68px;
          text-align: center;
        }

        .xi-hero::before,
        .xi-hero::after {
          content: "";
          position: absolute;
          width: 260px;
          height: 260px;
          border: 1px solid rgba(210, 180, 140, 0.11);
          border-radius: 50%;
          pointer-events: none;
        }

        .xi-hero::before {
          top: -150px;
          left: -100px;
        }

        .xi-hero::after {
          right: -110px;
          bottom: -170px;
        }

        .xi-hero-content {
          position: relative;
          z-index: 1;
        }

        .xi-eyebrow {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: #d2b48c;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 3px;
        }

        .xi-eyebrow-line {
          width: 30px;
          height: 1px;
          background: #d2b48c;
        }

        .xi-hero-icon {
          display: grid;
          place-items: center;
          width: 55px;
          height: 55px;
          margin: 28px auto 17px;
          color: #d2b48c;
          border: 1px solid rgba(210, 180, 140, 0.55);
          border-radius: 50%;
        }

        .xi-hero h1 {
          margin: 0;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: clamp(44px, 8vw, 83px);
          font-weight: 500;
          letter-spacing: 5px;
          line-height: 1;
        }

        .xi-hero h1 span {
          color: #d2b48c;
        }

        .xi-hero-subtitle {
          margin: 17px 0 0;
          color: #d2b48c;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 5px;
        }

        .xi-hero-description {
          margin: 22px 0 0;
          color: #b8c9d9;
          font-size: 14px;
        }

        .xi-hero-tags {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 30px;
        }

        .xi-hero-tags span {
          padding: 9px 13px;
          border: 1px solid rgba(210, 180, 140, 0.24);
          border-radius: 30px;
          color: #d9c6a9;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .xi-mode-section,
        .xi-workspace,
        .xi-analysis-section,
        .xi-pitch-section,
        .xi-blindspot-section,
        .xi-captain-section {
          margin-top: 56px;
        }

        .xi-section-heading,
        .xi-workspace-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 23px;
        }

        .xi-kicker {
          display: block;
          color: #d2b48c;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .xi-section-heading h2,
        .xi-workspace-heading h2 {
          margin: 8px 0 0;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: clamp(25px, 4vw, 36px);
          font-weight: 500;
        }

        .xi-section-heading p,
        .xi-workspace-heading p {
          margin: 9px 0 0;
          color: #91a7bc;
          font-size: 12px;
          line-height: 1.7;
        }

        .xi-live-label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #b8c9d9;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .xi-live-label span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #80c9a4;
          box-shadow: 0 0 12px rgba(128, 201, 164, 0.6);
        }

        .xi-mode-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
        }

        .xi-mode-card {
          display: flex;
          min-height: 190px;
          flex-direction: column;
          align-items: flex-start;
          padding: 23px;
          border: 1px solid #263c52;
          border-radius: 13px;
          background: #0c2036;
          color: #d2b48c;
          text-align: left;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .xi-mode-card:hover,
        .xi-mode-card.selected {
          border-color: #d2b48c;
          background: linear-gradient(145deg, #17334f, #0b1d31);
          transform: translateY(-2px);
        }

        .xi-mode-name {
          margin-top: 19px;
          color: #f4e7d6;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .xi-mode-copy {
          margin-top: 8px;
          color: #9aafc3;
          font-size: 11px;
          line-height: 1.6;
        }

        .xi-mode-action {
          margin-top: auto;
          padding-top: 17px;
          color: #d2b48c;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1.5px;
        }

        .xi-preset-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 16px;
        }

        .xi-preset-row > span {
          margin-right: 5px;
          color: #728ba4;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1.5px;
        }

        .xi-preset-row button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 9px 12px;
          border: 1px solid #2a4055;
          border-radius: 7px;
          background: #0b1d31;
          color: #c9d4df;
          font-size: 10px;
          cursor: pointer;
        }

        .xi-preset-row button:hover {
          border-color: #d2b48c;
          color: #d2b48c;
        }

        .xi-progress {
          width: 165px;
          flex-shrink: 0;
          text-align: right;
        }

        .xi-progress strong {
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 26px;
        }

        .xi-progress > span {
          display: block;
          margin-top: 3px;
          color: #8097ad;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .xi-progress-track,
        .xi-credit-bar,
        .xi-stat-track {
          overflow: hidden;
          height: 5px;
          border-radius: 8px;
          background: #26394d;
        }

        .xi-progress-track {
          margin-top: 11px;
        }

        .xi-progress-track span,
        .xi-credit-bar span,
        .xi-stat-track span {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: linear-gradient(90deg, #a78355, #e5c99e);
          transition: width 0.2s ease;
        }

        .xi-credit-panel {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 18px;
          padding: 18px;
          border: 1px solid rgba(210, 180, 140, 0.3);
          border-radius: 11px;
          background: #102842;
        }

        .xi-credit-icon {
          display: grid;
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 10px;
          background: rgba(210, 180, 140, 0.12);
          color: #d2b48c;
        }

        .xi-credit-panel strong {
          display: block;
          margin-top: 4px;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 25px;
        }

        .xi-credit-panel strong small {
          color: #91a7bc;
          font-family: inherit;
          font-size: 11px;
        }

        .xi-credit-remaining {
          display: block;
          margin-top: 4px;
          color: #a9c9b7;
          font-size: 10px;
        }

        .xi-credit-bar {
          flex: 1;
          max-width: 350px;
          margin-left: auto;
        }

        .xi-builder-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
          align-items: start;
          gap: 18px;
        }

        .xi-squad-panel,
        .xi-player-pool,
        .xi-score-card,
        .xi-balance-card,
        .xi-phase-card,
        .xi-pitch-result,
        .xi-share-area {
          border: 1px solid #263c52;
          border-radius: 13px;
          background: #0b1e32;
        }

        .xi-squad-panel,
        .xi-player-pool {
          min-width: 0;
          padding: 20px;
        }

        .xi-panel-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 17px;
          color: #d2b48c;
        }

        .xi-panel-title h3 {
          margin: 6px 0 0;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 21px;
          font-weight: 500;
        }

        .xi-slot-list {
          display: grid;
          gap: 8px;
        }

        .xi-slot {
          display: flex;
          align-items: center;
          gap: 11px;
          min-width: 0;
          padding: 10px;
          border: 1px solid #233a50;
          border-radius: 8px;
          background: #10263e;
        }

        .xi-slot-number {
          display: grid;
          width: 29px;
          height: 29px;
          flex-shrink: 0;
          place-items: center;
          border: 1px solid rgba(210, 180, 140, 0.35);
          border-radius: 6px;
          color: #d2b48c;
          font-size: 10px;
          font-weight: 900;
        }

        .xi-slot-main {
          display: flex;
          min-width: 0;
          flex: 1;
          flex-direction: column;
          gap: 4px;
        }

        .xi-slot-label {
          color: #839ab0;
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .xi-slot select,
        .xi-filters select,
        .xi-leader-field select {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #f4e7d6;
          font-size: 11px;
        }

        .xi-slot select option,
        .xi-filters select option,
        .xi-leader-field select option {
          background: #10263e;
          color: #f4e7d6;
        }

        .xi-slot-credit {
          flex-shrink: 0;
          color: #d2b48c;
          font-size: 9px;
          font-weight: 800;
        }

        .xi-remove-player {
          display: grid;
          width: 27px;
          height: 27px;
          flex-shrink: 0;
          place-items: center;
          border: 1px solid #35495c;
          border-radius: 6px;
          background: transparent;
          color: #91a7bc;
          cursor: pointer;
        }

        .xi-remove-player:hover {
          border-color: #cf8d82;
          color: #cf8d82;
        }

        .xi-squad-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 16px;
          padding-top: 14px;
          border-top: 1px solid #253a4e;
        }

        .xi-squad-footer span {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #91a7bc;
          font-size: 10px;
        }

        .xi-squad-footer button {
          border: 0;
          background: transparent;
          color: #d2b48c;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
        }

        .xi-pool-count {
          color: #91a7bc;
          font-size: 9px;
          font-weight: 800;
        }

        .xi-search {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 12px;
          border: 1px solid #2b4359;
          border-radius: 8px;
          color: #d2b48c;
          background: #10263e;
        }

        .xi-search input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #f4e7d6;
          font-size: 11px;
        }

        .xi-search input::placeholder {
          color: #71879c;
        }

        .xi-search button {
          display: grid;
          place-items: center;
          border: 0;
          background: transparent;
          color: #91a7bc;
          cursor: pointer;
        }

        .xi-filters {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 10px;
        }

        .xi-filters select {
          padding: 10px;
          border: 1px solid #2b4359;
          border-radius: 7px;
          background: #10263e;
          font-size: 10px;
        }

        .xi-player-list {
          display: grid;
          max-height: 530px;
          overflow-y: auto;
          gap: 7px;
          margin-top: 12px;
          padding-right: 3px;
        }

        .xi-player-list::-webkit-scrollbar {
          width: 5px;
        }

        .xi-player-list::-webkit-scrollbar-thumb {
          border-radius: 5px;
          background: #40566c;
        }

        .xi-player-option {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
          padding: 9px;
          border: 1px solid #223a50;
          border-radius: 8px;
          background: #10263e;
        }

        .xi-player-avatar {
          display: grid;
          width: 32px;
          height: 32px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 7px;
          background: #1a3855;
          color: #d2b48c;
          font-size: 10px;
          font-weight: 900;
        }

        .xi-player-info {
          display: flex;
          min-width: 0;
          flex: 1;
          flex-direction: column;
          gap: 4px;
        }

        .xi-player-info strong {
          overflow: hidden;
          color: #f4e7d6;
          font-size: 11px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .xi-player-info span {
          overflow: hidden;
          color: #8da4b9;
          font-size: 9px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .xi-player-cost {
          color: #d2b48c;
          font-size: 10px;
          font-weight: 900;
        }

        .xi-add-button {
          display: grid;
          width: 29px;
          height: 29px;
          flex-shrink: 0;
          place-items: center;
          border: 1px solid #9c805d;
          border-radius: 7px;
          background: rgba(210, 180, 140, 0.08);
          color: #d2b48c;
          font-size: 19px;
          cursor: pointer;
        }

        .xi-add-button:disabled {
          border-color: #304356;
          background: #172b3e;
          color: #6e8499;
          cursor: not-allowed;
        }

        .xi-directory-note,
        .xi-method-note {
          color: #8197ab;
          font-size: 10px;
          line-height: 1.7;
        }

        .xi-empty {
          display: grid;
          justify-items: center;
          gap: 8px;
          padding: 35px 10px;
          color: #839ab0;
          text-align: center;
        }

        .xi-empty strong {
          color: #e7d9c6;
          font-size: 12px;
        }

        .xi-empty span {
          font-size: 10px;
        }

        .xi-notice {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 15px;
          padding: 12px 14px;
          border: 1px solid rgba(210, 180, 140, 0.3);
          border-radius: 8px;
          background: #102842;
          color: #e4d5c0;
          font-size: 11px;
        }

        .xi-notice > span {
          flex: 1;
        }

        .xi-notice button {
          display: grid;
          place-items: center;
          border: 0;
          background: transparent;
          color: #d2b48c;
          cursor: pointer;
        }

        .xi-analysis-grid {
          display: grid;
          grid-template-columns: minmax(240px, 0.75fr) minmax(0, 1.25fr);
          gap: 16px;
        }

        .xi-score-card,
        .xi-balance-card {
          padding: 22px;
        }

        .xi-score-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .xi-score-circle {
          display: grid;
          width: 150px;
          height: 150px;
          margin-top: 20px;
          place-items: center;
          border: 7px solid #b9976d;
          border-radius: 50%;
          background: radial-gradient(circle, #193651, #0b1e32 70%);
          box-shadow: 0 0 35px rgba(210, 180, 140, 0.09);
        }

        .xi-score-circle strong {
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 48px;
          font-weight: 500;
        }

        .xi-score-circle span {
          color: #a7b9c9;
          font-size: 11px;
        }

        .xi-score-card h3 {
          margin: 18px 0 0;
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 19px;
          font-weight: 500;
        }

        .xi-score-card p {
          max-width: 260px;
          margin: 10px 0 0;
          color: #91a7bc;
          font-size: 10px;
          line-height: 1.7;
        }

        .xi-balance-card .xi-panel-title {
          margin-bottom: 25px;
        }

        .xi-stat-row {
          margin-top: 18px;
        }

        .xi-stat-row > div:first-child {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 9px;
          color: #a9bbcb;
          font-size: 10px;
        }

        .xi-stat-row strong {
          color: #d2b48c;
          font-size: 12px;
        }

        .xi-stat-track {
          height: 7px;
        }

        .xi-stat-track.bowling span {
          background: linear-gradient(90deg, #5e9bb7, #a6c9d8);
        }

        .xi-mini-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          margin-top: 26px;
        }

        .xi-mini-stats div {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 12px 7px;
          border: 1px solid #2a4055;
          border-radius: 8px;
          text-align: center;
        }

        .xi-mini-stats strong {
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 23px;
        }

        .xi-mini-stats span {
          color: #8da4b9;
          font-size: 7px;
          font-weight: 900;
          letter-spacing: 0.6px;
        }

        .xi-handedness-note {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          margin-top: 20px;
          padding: 11px;
          border-radius: 7px;
          background: #102842;
          color: #a8bbca;
          font-size: 10px;
          line-height: 1.6;
        }

        .xi-handedness-note svg {
          flex-shrink: 0;
          color: #d2b48c;
        }

        .xi-phase-card {
          margin-top: 16px;
          padding: 22px;
        }

        .xi-phase-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        .xi-phase {
          display: flex;
          flex-direction: column;
          min-height: 155px;
          padding: 16px;
          border: 1px solid #2a4055;
          border-radius: 9px;
          background: #10263e;
        }

        .xi-phase-number {
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 22px;
        }

        .xi-phase strong {
          margin-top: 12px;
          color: #f4e7d6;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .xi-phase > span:nth-of-type(2) {
          margin-top: 6px;
          color: #91a7bc;
          font-size: 10px;
        }

        .xi-phase-result {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: auto;
          padding-top: 15px;
          color: #d2b48c;
          font-size: 9px;
          line-height: 1.5;
        }

        .xi-method-note {
          margin: 14px 0 0;
        }

        .xi-pitch-tabs {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }

        .xi-pitch-tabs button {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 19px 12px;
          border: 1px solid #2a4055;
          border-radius: 10px;
          background: #0b1e32;
          color: #f4e7d6;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .xi-pitch-tabs button.active {
          border-color: #d2b48c;
          background: #17334f;
          box-shadow: inset 0 0 20px rgba(210, 180, 140, 0.06);
        }

        .xi-pitch-tabs button > span {
          font-size: 23px;
        }

        .xi-pitch-tabs button strong {
          font-size: 10px;
          letter-spacing: 1.3px;
        }

        .xi-pitch-tabs button small {
          color: #9aafc3;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .xi-pitch-result {
          display: grid;
          grid-template-columns: 0.8fr 1.2fr;
          gap: 20px;
          margin-top: 13px;
          padding: 23px;
        }

        .xi-pitch-result-main h3 {
          margin: 9px 0;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 19px;
          font-weight: 500;
        }

        .xi-pitch-score {
          display: flex;
          align-items: baseline;
          gap: 5px;
        }

        .xi-pitch-score strong {
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 50px;
          font-weight: 500;
        }

        .xi-pitch-score span,
        .xi-pitch-result-main > p {
          color: #91a7bc;
          font-size: 10px;
        }

        .xi-pitch-feedback {
          display: grid;
          align-content: center;
          gap: 13px;
        }

        .xi-feedback-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px;
          border: 1px solid #2a4055;
          border-radius: 8px;
          background: #10263e;
        }

        .xi-feedback-item svg {
          flex-shrink: 0;
          color: #d2b48c;
        }

        .xi-feedback-item strong {
          color: #d2b48c;
          font-size: 9px;
          letter-spacing: 1px;
        }

        .xi-feedback-item p {
          margin: 6px 0 0;
          color: #b3c2cf;
          font-size: 10px;
          line-height: 1.6;
        }

        .xi-alert-list {
          display: grid;
          gap: 9px;
        }

        .xi-alert {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 14px;
          border: 1px solid #2a4055;
          border-radius: 9px;
          background: #0b1e32;
        }

        .xi-alert-icon {
          display: grid;
          width: 32px;
          height: 32px;
          flex-shrink: 0;
          place-items: center;
          border-radius: 8px;
          background: #18324a;
          color: #d2b48c;
        }

        .xi-alert.warning .xi-alert-icon {
          color: #e2b77f;
          background: rgba(226, 183, 127, 0.1);
        }

        .xi-alert.success .xi-alert-icon {
          color: #8fc9a7;
          background: rgba(143, 201, 167, 0.1);
        }

        .xi-alert strong {
          color: #f4e7d6;
          font-size: 11px;
        }

        .xi-alert p {
          margin: 5px 0 0;
          color: #91a7bc;
          font-size: 10px;
          line-height: 1.6;
        }

        .xi-leader-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .xi-leader-field {
          display: flex;
          flex-direction: column;
          gap: 11px;
          padding: 17px;
          border: 1px solid #2a4055;
          border-radius: 9px;
          background: #0b1e32;
        }

        .xi-leader-field > span {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #d2b48c;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1.5px;
        }

        .xi-leader-field select {
          padding: 10px;
          border: 1px solid #2a4055;
          border-radius: 7px;
          background: #10263e;
        }

        .xi-share-area {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-top: 18px;
          padding: 23px;
          background: linear-gradient(110deg, #102842, #0b1e32);
        }

        .xi-share-area h3 {
          margin: 7px 0;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 21px;
          font-weight: 500;
        }

        .xi-share-area p {
          margin: 0;
          color: #91a7bc;
          font-size: 10px;
        }

        .xi-share-button,
        .xi-copy-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 13px 17px;
          border: 1px solid #d2b48c;
          border-radius: 7px;
          background: #d2b48c;
          color: #0a1931;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .xi-share-button:hover,
        .xi-copy-button:hover {
          background: #f0d8b5;
        }

        .xi-share-card {
          max-width: 620px;
          margin: 18px auto;
          padding: 25px;
          border: 1px solid #b9976d;
          border-radius: 12px;
          background:
            radial-gradient(circle at 90% 0%, rgba(70, 107, 139, 0.25), transparent 35%),
            linear-gradient(145deg, #102a48, #071426);
          box-shadow: 0 15px 45px rgba(0, 0, 0, 0.25);
        }

        .xi-card-top,
        .xi-card-score,
        .xi-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .xi-card-brand {
          display: block;
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 28px;
          font-weight: 800;
        }

        .xi-card-brand-sub,
        .xi-card-edition {
          color: #a7b9c9;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .xi-card-title {
          margin: 25px 0 17px;
          padding-bottom: 17px;
          border-bottom: 1px solid rgba(210, 180, 140, 0.3);
        }

        .xi-card-title > span {
          color: #d2b48c;
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .xi-card-title h3 {
          margin: 7px 0 0;
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 27px;
          font-weight: 500;
          letter-spacing: 1px;
        }

        .xi-card-players {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 7px 14px;
        }

        .xi-card-player {
          display: grid;
          grid-template-columns: 23px minmax(0, 1fr);
          align-items: center;
          gap: 5px;
          padding: 8px 0;
          border-bottom: 1px solid rgba(210, 180, 140, 0.12);
        }

        .xi-card-player > span {
          color: #d2b48c;
          font-size: 9px;
        }

        .xi-card-player strong {
          overflow: hidden;
          color: #f4e7d6;
          font-size: 10px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .xi-card-player small {
          grid-column: 2;
          color: #9aafc3;
          font-size: 7px;
          letter-spacing: 0.7px;
        }

        .xi-card-score {
          flex-wrap: wrap;
          align-items: flex-start;
          margin-top: 20px;
          padding: 15px 0;
          border-top: 1px solid rgba(210, 180, 140, 0.3);
          border-bottom: 1px solid rgba(210, 180, 140, 0.3);
        }

        .xi-card-score div {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .xi-card-score span {
          color: #d2b48c;
          font-size: 7px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .xi-card-score strong {
          color: #f4e7d6;
          font-family: Georgia, serif;
          font-size: 13px;
          font-weight: 500;
        }

        .xi-card-footer {
          margin-top: 17px;
          color: #d2b48c;
          font-size: 7px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .xi-copy-button {
          width: 100%;
          margin-top: 12px;
          background: transparent;
          color: #d2b48c;
        }

        .xi-copy-button:hover {
          background: rgba(210, 180, 140, 0.1);
          color: #f4e7d6;
        }

        .xi-footer {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          margin-top: 70px;
          padding-top: 27px;
          border-top: 1px solid #263c52;
          text-align: center;
        }

        .xi-footer-mark {
          color: #d2b48c;
          font-family: Georgia, serif;
          font-size: 32px;
          font-weight: 800;
        }

        .xi-footer p {
          margin: 0;
          color: #f4e7d6;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .xi-footer > span:nth-of-type(2) {
          color: #d2b48c;
          font-size: 8px;
          letter-spacing: 2px;
        }

        .xi-footer small {
          margin-top: 8px;
          color: #728ba4;
          font-size: 9px;
        }

        @media (max-width: 850px) {
          .xi-builder-grid {
            grid-template-columns: 1fr;
          }

          .xi-analysis-grid {
            grid-template-columns: 1fr;
          }

          .xi-score-card {
            min-height: 300px;
          }
        }

        @media (max-width: 600px) {
          .xi-page {
            padding: 18px 12px 45px;
          }

          .xi-hero {
            padding: 53px 15px;
          }

          .xi-hero h1 {
            letter-spacing: 2px;
          }

          .xi-hero-subtitle {
            font-size: 10px;
            letter-spacing: 3px;
          }

          .xi-hero-description {
            font-size: 12px;
            line-height: 1.7;
          }

          .xi-mode-grid {
            grid-template-columns: 1fr;
          }

          .xi-mode-card {
            min-height: 150px;
          }

          .xi-section-heading,
          .xi-workspace-heading {
            align-items: flex-start;
          }

          .xi-section-heading > svg {
            flex-shrink: 0;
          }

          .xi-live-label {
            display: none;
          }

          .xi-progress {
            width: 105px;
          }

          .xi-progress strong {
            font-size: 21px;
          }

          .xi-progress > span {
            font-size: 7px;
          }

          .xi-credit-panel {
            flex-wrap: wrap;
          }

          .xi-credit-bar {
            flex-basis: 100%;
            max-width: none;
            margin-left: 0;
          }

          .xi-squad-panel,
          .xi-player-pool,
          .xi-score-card,
          .xi-balance-card,
          .xi-phase-card {
            padding: 14px;
          }

          .xi-slot {
            gap: 7px;
            padding: 8px 6px;
          }

          .xi-slot-number {
            width: 25px;
            height: 25px;
          }

          .xi-slot-credit {
            font-size: 8px;
          }

          .xi-remove-player {
            width: 24px;
            height: 24px;
          }

          .xi-phase-grid {
            grid-template-columns: 1fr;
          }

          .xi-phase {
            min-height: 130px;
          }

          .xi-pitch-result {
            grid-template-columns: 1fr;
          }

          .xi-pitch-tabs {
            gap: 6px;
          }

          .xi-pitch-tabs button {
            padding: 13px 5px;
          }

          .xi-pitch-tabs button strong {
            font-size: 8px;
          }

          .xi-pitch-tabs button small {
            font-size: 7px;
          }

          .xi-mini-stats {
            grid-template-columns: 1fr 1fr;
          }

          .xi-leader-grid {
            grid-template-columns: 1fr;
          }

          .xi-share-area {
            align-items: flex-start;
            flex-direction: column;
            padding: 17px;
          }

          .xi-share-button {
            width: 100%;
          }

          .xi-share-card {
            padding: 16px;
          }

          .xi-card-players {
            grid-template-columns: 1fr;
          }

          .xi-card-score {
            gap: 14px;
          }

          .xi-preset-row {
            align-items: stretch;
          }

          .xi-preset-row > span {
            width: 100%;
          }
        }
      `}</style>
    </main>
  );
}
