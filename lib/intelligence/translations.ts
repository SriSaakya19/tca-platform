
export type TcaLanguage = "en" | "te" | "hi";
export type TcaLevel = "fan" | "analyst";

export type StrikeRateInsightInput = {
  playerA: string;
  playerB: string;
  strikeRateA: number | null | undefined;
  strikeRateB: number | null | undefined;
};

export type LocalizedInsight = {
  title: string;
  fan: string;
  analyst: string;
};

export type TcaInsightResult = Record<TcaLanguage, LocalizedInsight>;

const messages = {
  en: {
    title: "Understanding the strike rate",
    missing: "There is not enough verified strike-rate data to compare these players.",
    similar: "Both players have recorded similar strike rates. This suggests that their scoring speeds have been close in the available data.",
    aHigher: (a: string, b: string) =>
      `${a} has a higher recorded strike rate than ${b}. This means ${a} scored runs faster per 100 balls in this dataset.`,
    bHigher: (a: string, b: string) =>
      `${b} has a higher recorded strike rate than ${a}. This means ${b} scored runs faster per 100 balls in this dataset.`,
    analyst:
      "This is a descriptive comparison, not a complete performance verdict. Balls faced, batting position, role, opposition, match situation and sample size should also be considered.",
    fanNote:
      "Strike rate tells us how quickly a batter scores. For example, a strike rate of 150 means 150 runs per 100 balls.",
    analystNote:
      "Strike rate = (Runs scored ÷ Balls faced) × 100. A higher value indicates a faster scoring rate, but does not automatically mean a better innings or player.",
  },
  te: {
    title: "స్ట్రైక్ రేట్‌ను అర్థం చేసుకుందాం",
    missing: "ఈ ఇద్దరు ఆటగాళ్ల స్ట్రైక్ రేట్‌ను పోల్చడానికి సరిపడా ధృవీకరించిన సమాచారం అందుబాటులో లేదు.",
    similar: "ఇద్దరు ఆటగాళ్ల స్ట్రైక్ రేట్లు దాదాపు ఒకేలా ఉన్నాయి. అందుబాటులో ఉన్న డేటా ప్రకారం వారి పరుగులు చేసే వేగం దగ్గరగా ఉంది.",
    aHigher: (a: string, b: string) =>
      `${b}తో పోలిస్తే ${a} స్ట్రైక్ రేట్ ఎక్కువగా ఉంది. అంటే ఈ డేటాలో ప్రతి 100 బంతులకు ${a} వేగంగా పరుగులు చేశాడు.`,
    bHigher: (a: string, b: string) =>
      `${a}తో పోలిస్తే ${b} స్ట్రైక్ రేట్ ఎక్కువగా ఉంది. అంటే ఈ డేటాలో ప్రతి 100 బంతులకు ${b} వేగంగా పరుగులు చేశాడు.`,
    analyst:
      "ఇది గణాంకాల ఆధారంగా చేసిన పోలిక మాత్రమే; పూర్తి ప్రదర్శన తీర్పు కాదు. ఎదుర్కొన్న బంతులు, బ్యాటింగ్ స్థానం, ఆటగాడి పాత్ర, ప్రత్యర్థి జట్టు, మ్యాచ్ పరిస్థితులు, డేటా పరిమాణం కూడా పరిశీలించాలి.",
    fanNote:
      "స్ట్రైక్ రేట్ అంటే ఒక బ్యాటర్ ఎంత వేగంగా పరుగులు చేస్తున్నాడో తెలిపే గణాంకం. ఉదాహరణకు, 150 స్ట్రైక్ రేట్ అంటే ప్రతి 100 బంతులకు 150 పరుగులు.",
    analystNote:
      "స్ట్రైక్ రేట్ = (చేసిన పరుగులు ÷ ఎదుర్కొన్న బంతులు) × 100. ఎక్కువ విలువ వేగంగా పరుగులు చేసినట్లు సూచిస్తుంది. కానీ అది ఒక్కటే మెరుగైన ఇన్నింగ్స్ లేదా ఆటగాడిని నిర్ధారించదు.",
  },
  hi: {
    title: "स्ट्राइक रेट को समझें",
    missing: "इन दोनों खिलाड़ियों के स्ट्राइक रेट की तुलना करने के लिए पर्याप्त सत्यापित जानकारी उपलब्ध नहीं है।",
    similar: "दोनों खिलाड़ियों का स्ट्राइक रेट लगभग समान है। उपलब्ध आंकड़ों के अनुसार, उनके रन बनाने की गति करीब-करीब एक जैसी रही है।",
    aHigher: (a: string, b: string) =>
      `${b} की तुलना में ${a} का स्ट्राइक रेट अधिक है। इसका मतलब है कि इस डेटा में ${a} ने हर 100 गेंदों पर अधिक तेजी से रन बनाए।`,
    bHigher: (a: string, b: string) =>
      `${a} की तुलना में ${b} का स्ट्राइक रेट अधिक है। इसका मतलब है कि इस डेटा में ${b} ने हर 100 गेंदों पर अधिक तेजी से रन बनाए।`,
    analyst:
      "यह आंकड़ों पर आधारित तुलना है, संपूर्ण प्रदर्शन का फैसला नहीं। गेंदों की संख्या, बल्लेबाजी क्रम, खिलाड़ी की भूमिका, विपक्षी टीम, मैच की स्थिति और नमूने का आकार भी देखना चाहिए।",
    fanNote:
      "स्ट्राइक रेट बताता है कि बल्लेबाज़ कितनी तेजी से रन बनाता है। उदाहरण के लिए, 150 का स्ट्राइक रेट यानी हर 100 गेंदों पर 150 रन।",
    analystNote:
      "स्ट्राइक रेट = (बनाए गए रन ÷ खेली गई गेंदें) × 100। अधिक स्ट्राइक रेट तेज़ रन बनाने का संकेत देता है, लेकिन इससे अकेले बेहतर पारी या खिलाड़ी तय नहीं होता।",
  },
} as const;

function validNumber(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function buildStrikeRateInsight(
  input: StrikeRateInsightInput
): TcaInsightResult {
  const { playerA, playerB, strikeRateA, strikeRateB } = input;

  const hasA = validNumber(strikeRateA);
  const hasB = validNumber(strikeRateB);

  const comparison =
    !hasA || !hasB
      ? "missing"
      : Math.abs(strikeRateA - strikeRateB) < 1
        ? "similar"
        : strikeRateA > strikeRateB
          ? "aHigher"
          : "bHigher";

  const makeResult = (language: TcaLanguage): LocalizedInsight => {
    const copy = messages[language];

    let fan: string;

    if (comparison === "missing") {
      fan = copy.missing;
    } else if (comparison === "similar") {
      fan = copy.similar;
    } else if (comparison === "aHigher") {
      fan = copy.aHigher(playerA, playerB);
    } else {
      fan = copy.bHigher(playerA, playerB);
    }

    return {
      title: copy.title,
      fan: `${fan} ${copy.fanNote}`,
      analyst: `${fan} ${copy.analyst} ${copy.analystNote}`,
    };
  };

  return {
    en: makeResult("en"),
    te: makeResult("te"),
    hi: makeResult("hi"),
  };
}
