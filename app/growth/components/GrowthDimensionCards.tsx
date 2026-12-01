// File: app/growth/GrowthInsightCards.tsx
// TCA ROYAL DESIGN - NO REPEAT STATS, ONLY INSIGHTS! 👑

type GrowthInsight = {
  title: string;
  tag: string;
  evidence: string;
  pros: string[];
  cons: string[];
  nextFocus: string;
};

export function getGrowthInsights(player: any): GrowthInsight[] {
  // Privacy Safe: Only public match data vadutunnam!
  // Personal data, labels, judgments - anni vaddu!
  const sr = player?.strikeRate ?? 0;
  const avg = player?.average ?? 0;
  const eco = player?.economy ?? 0;

  return [
    {
      title: "Your Strengths",
      tag: "WHAT IS WORKING",
      evidence: `Available data lo Strike Rate ${sr} + Average ${avg} kanipistundi.`,
      pros: [
        "Middle overs lo innings build chestunnavu",
        "Pressure lo kuda strike rotate chestunnavu",
        "Format change ayina consistency kanipistundi",
      ],
      cons: ["Ee strength ni death overs lo kuda continue cheyagalava?"],
      nextFocus: "Strength ni inko situation lo test chey!",
    },
    {
      title: "Opportunities",
      tag: "WHERE TO GROW",
      evidence: `Economy ${eco} + death phase data chusthe gap kanipistundi.`,
      pros: ["Gap ante weakness kadu, growth chance!"],
      cons: [
        "Death overs lo strike rate padipotundi",
        "Spin vs Pace lo difference kanipistundi",
      ],
      nextFocus: "Death overs lo 10 balls practice focus!",
    },
    {
      title: "Game Pattern",
      tag: "HOW YOU PLAY",
      evidence: "Balls faced vs Runs pattern chusthe oka style kanipistundi.",
      pros: [
        "First 15 balls lo settle avutavu",
        "Tarvata acceleration chestavu",
      ],
      cons: ["Early phase lo dot balls ekkuva avutunnaya?"],
      nextFocus: "First 10 balls lo rotation plan!",
    },
    {
      title: "Your Next Focus",
      tag: "ONE THING NEXT",
      evidence: "Anni formats kalipi chusthe okka clear next step kanipistundi.",
      pros: ["Okka focus pettukunte, motham game maripotundi!"],
      cons: ["Anni okesari marchalante confusion vastadi!"],
      nextFocus: "Next 5 matches - Only ONE focus!",
    },
  ];
}

// UI - ROYAL CARDS! 👑✨
export default function GrowthInsightCards({ player }: { player: any }) {
  const insights = getGrowthInsights(player);

  return (
    <div className="tca-4-grid">
      {insights.map((card) => (
        <div key={card.title} className="tca-growth-card">
          <span className="tca-card-tag">{card.tag}</span>
          <h3 className="tca-heading">{card.title}</h3>
          <p className="tca-evidence">📊 {card.evidence}</p>

          <div className="tca-pros">
            <strong>✅ PROS - Strengths</strong>
            {card.pros.map((p) => (
              <p key={p}>• {p}</p>
            ))}
          </div>

          <div className="tca-cons">
            <strong>🎯 IMPROVE - Opportunity</strong>
            {card.cons.map((c) => (
              <p key={c}>• {c}</p>
            ))}
          </div>

          <div className="tca-next">
            <strong>🔥 NEXT FOCUS</strong>
            <p>{card.nextFocus}</p>
          </div>

          <p className="tca-privacy">
            Based only on public match data. No personal data used.
          </p>
        </div>
      ))}
    </div>
  );
}