
"use client";

import { useMemo, useState } from "react";

type TcaLanguage = "en" | "te" | "hi";
type TcaLevel = "fan" | "analyst";

type InsightStudioProps = {
  playerA: string;
  playerB: string;
  strikeRateA: number | null | undefined;
  strikeRateB: number | null | undefined;
};

const languageLabels: Record<TcaLanguage, string> = {
  en: "English",
  te: "తెలుగు",
  hi: "हिन्दी",
};

const levelLabels: Record<TcaLanguage, { fan: string; analyst: string }> = {
  en: { fan: "Fan Friendly", analyst: "Analyst" },
  te: { fan: "అభిమానుల కోసం", analyst: "విశ్లేషణ" },
  hi: { fan: "आसान भाषा", analyst: "विश्लेषण" },
};

function formatRate(value: number | null | undefined): string {
  return typeof value === "number" && Number.isFinite(value)
    ? value.toFixed(2)
    : "—";
}

export default function InsightStudio({
  playerA,
  playerB,
  strikeRateA,
  strikeRateB,
}: InsightStudioProps) {
  const [language, setLanguage] = useState<TcaLanguage>("en");
  const [level, setLevel] = useState<TcaLevel>("fan");

  const insight = useMemo(() => {
    const aValid =
      typeof strikeRateA === "number" && Number.isFinite(strikeRateA);
    const bValid =
      typeof strikeRateB === "number" && Number.isFinite(strikeRateB);

    if (!aValid || !bValid) {
      const messages = {
        en: {
          fan: "There is not enough verified strike-rate data for both players in this format to make a comparison.",
          analyst:
            "A comparative strike-rate interpretation is unavailable because one or both player records do not contain a valid strike-rate value for this format.",
        },
        te: {
          fan: "ఈ ఫార్మాట్‌లో ఇద్దరు ఆటగాళ్ల Strike Rate డేటా పూర్తిగా అందుబాటులో లేదు. అందుకే పోలిక చేయలేము.",
          analyst:
            "ఈ ఫార్మాట్‌లో ఒకరు లేదా ఇద్దరి రికార్డుల్లో సరైన Strike Rate విలువ లేదు. కాబట్టి విశ్లేషణకు తగిన డేటా అందుబాటులో లేదు.",
        },
        hi: {
          fan: "इस फॉर्मेट में दोनों खिलाड़ियों का Strike Rate डेटा उपलब्ध नहीं है, इसलिए तुलना नहीं की जा सकती।",
          analyst:
            "इस फॉर्मेट में एक या दोनों खिलाड़ियों के रिकॉर्ड में वैध Strike Rate उपलब्ध नहीं है। इसलिए तुलनात्मक विश्लेषण संभव नहीं है।",
        },
      };

      return {
        title: {
          en: "More data needed",
          te: "మరింత డేటా అవసరం",
          hi: "अधिक डेटा आवश्यक",
        }[language],
        description: messages[language][level],
      };
    }

    const a = strikeRateA as number;
    const b = strikeRateB as number;
    const difference = Math.abs(a - b);
    const leader = a >= b ? playerA : playerB;

    const descriptions = {
      en: {
        fan:
          difference === 0
            ? `${playerA} and ${playerB} have the same recorded Strike Rate in this format.`
            : `${leader} has the higher recorded Strike Rate by ${difference.toFixed(2)} points in this format. Strike Rate tells us how quickly a batter scores runs.`,
        analyst:
          difference === 0
            ? `Both players record an identical Strike Rate (${a.toFixed(2)}) in this format. This is a descriptive comparison, not a conclusion about overall batting quality.`
            : `${leader} records a higher Strike Rate by ${difference.toFixed(2)} points. Interpret this alongside batting role, innings context, balls faced and sample size; Strike Rate alone does not establish overall batting superiority.`,
      },
      te: {
        fan:
          difference === 0
            ? `ఈ ఫార్మాట్‌లో ${playerA}, ${playerB} ఇద్దరి Strike Rate ఒకేలా ఉంది.`
            : `ఈ ఫార్మాట్‌లో ${leader} Strike Rate ${difference.toFixed(2)} పాయింట్లు ఎక్కువగా ఉంది. Strike Rate అంటే బ్యాటర్ ఎంత వేగంగా పరుగులు సాధిస్తున్నాడో తెలిపే కొలమానం.`,
        analyst:
          difference === 0
            ? `ఈ ఫార్మాట్‌లో ఇద్దరి Strike Rate (${a.toFixed(2)}) సమానంగా ఉంది. ఇది గణాంకాల ఆధారిత పోలిక మాత్రమే; మొత్తం బ్యాటింగ్ సామర్థ్యంపై తుది నిర్ణయం కాదు.`
            : `${leader} Strike Rate ${difference.toFixed(2)} పాయింట్లు ఎక్కువగా నమోదు చేశాడు. దీన్ని బ్యాటింగ్ పాత్ర, ఇన్నింగ్స్ సందర్భం, ఎదుర్కొన్న బంతులు, sample size తో కలిపి విశ్లేషించాలి. Strike Rate ఒక్కటే మొత్తం బ్యాటింగ్ నాణ్యతను నిర్ణయించదు.`,
      },
      hi: {
        fan:
          difference === 0
            ? `इस फॉर्मेट में ${playerA} और ${playerB} का Strike Rate समान है।`
            : `इस फॉर्मेट में ${leader} का दर्ज Strike Rate ${difference.toFixed(2)} अंक अधिक है। Strike Rate बताता है कि बल्लेबाज़ कितनी तेज़ी से रन बनाता है।`,
        analyst:
          difference === 0
            ? `इस फॉर्मेट में दोनों खिलाड़ियों का Strike Rate (${a.toFixed(2)}) समान है। यह केवल आँकड़ों की तुलना है, समग्र बल्लेबाज़ी क्षमता का निष्कर्ष नहीं।`
            : `${leader} का Strike Rate ${difference.toFixed(2)} अंक अधिक दर्ज हुआ है। इसकी व्याख्या बल्लेबाज़ की भूमिका, पारी के संदर्भ, खेली गई गेंदों और sample size के साथ करनी चाहिए। केवल Strike Rate से समग्र बल्लेबाज़ी श्रेष्ठता तय नहीं होती।`,
      },
    };

    return {
      title: {
        en: "Strike Rate Insight",
        te: "Strike Rate విశ్లేషణ",
        hi: "Strike Rate विश्लेषण",
      }[language],
      description: descriptions[language][level],
    };
  }, [language, level, playerA, playerB, strikeRateA, strikeRateB]);

  return (
    <section className="overflow-hidden rounded-2xl border border-[#C9A86A]/30 bg-[#0A1931] text-[#F4E7D6] shadow-xl">
      <div className="border-b border-[#C9A86A]/20 bg-gradient-to-r from-[#142F50] to-[#0A1931] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D2B48C]">
              TCA Intelligence
            </p>
            <h3 className="mt-2 text-xl font-bold sm:text-2xl">
              Insight Studio
            </h3>
            <p className="mt-1 text-sm text-[#B3CFE5]">
              Cricket insights, explained your way.
            </p>
          </div>
          <span className="rounded-full border border-[#D2B48C]/40 px-3 py-1 text-xs font-semibold text-[#D2B48C]">
            MULTILINGUAL
          </span>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-7">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#B3CFE5]">
            Choose language
          </p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(languageLabels) as TcaLanguage[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setLanguage(item)}
                className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                  language === item
                    ? "border-[#D2B48C] bg-[#D2B48C] text-[#0A1931]"
                    : "border-[#B3CFE5]/25 bg-[#142F50] text-[#F4E7D6] hover:border-[#D2B48C]"
                }`}
              >
                {languageLabels[item]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#B3CFE5]">
            Explanation level
          </p>
          <div className="flex flex-wrap gap-2">
            {(["fan", "analyst"] as TcaLevel[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setLevel(item)}
                className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                  level === item
                    ? "border-[#D2B48C] bg-[#D2B48C] text-[#0A1931]"
                    : "border-[#B3CFE5]/25 bg-[#142F50] text-[#F4E7D6] hover:border-[#D2B48C]"
                }`}
              >
                {levelLabels[language][item]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#B3CFE5]/15 bg-[#142F50]/70 p-4">
            <p className="truncate text-xs text-[#B3CFE5]">{playerA}</p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-[#F4E7D6]">
              {formatRate(strikeRateA)}
            </p>
            <p className="mt-1 text-xs text-[#B3CFE5]">Strike Rate</p>
          </div>
          <div className="rounded-xl border border-[#B3CFE5]/15 bg-[#142F50]/70 p-4">
            <p className="truncate text-xs text-[#B3CFE5]">{playerB}</p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-[#F4E7D6]">
              {formatRate(strikeRateB)}
            </p>
            <p className="mt-1 text-xs text-[#B3CFE5]">Strike Rate</p>
          </div>
        </div>

        <div className="rounded-xl border border-[#D2B48C]/30 bg-[#142F50]/60 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D2B48C]">
            {insight.title}
          </p>
          <p className="mt-3 text-sm leading-7 text-[#F4E7D6]">
            {insight.description}
          </p>
        </div>

        <p className="text-xs leading-5 text-[#B3CFE5]/75">
          Evidence first. Context matters. Growth over labels. This comparison
          describes the available recorded data and does not declare an overall
          winner.
        </p>
      </div>
    </section>
  );
}
