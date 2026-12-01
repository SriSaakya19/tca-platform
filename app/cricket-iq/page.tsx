"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Trophy, Flame, Target, Zap, BookOpen, Globe2,
  CheckCircle2, XCircle, ArrowRight, RotateCcw,
  Crown, Sparkles, Clock3, Award
} from "lucide-react";

type Language = "en" | "te" | "hi";
type Category = "IPL" | "International" | "Rules" | "Women's Cricket" | "Tactics" | "Legends";

type Question = {
  id: number;
  category: Category;
  difficulty: "Easy" | "Medium" | "Hard";
  q: [string, string, string];
  options: [string, string, string][];
  answer: number;
  explanation: [string, string, string];
};

const BANK: Question[] = [
  {
    id: 1, category: "IPL", difficulty: "Easy",
    q: ["In which year did the first IPL season take place?", "మొదటి IPL సీజన్ ఏ సంవత్సరంలో జరిగింది?", "पहला IPL सीज़न किस वर्ष हुआ था?"],
    options: [
      ["2007", "2007", "2007"],
      ["2008", "2008", "2008"],
      ["2009", "2009", "2009"],
      ["2010", "2010", "2010"]
    ],
    answer: 1,
    explanation: ["The inaugural IPL season was held in 2008.", "మొదటి IPL సీజన్ 2008లో జరిగింది.", "पहला IPL सीज़न 2008 में आयोजित हुआ था."]
  },
  {
    id: 2, category: "IPL", difficulty: "Medium",
    q: ["Which team won the inaugural IPL title in 2008?", "2008లో జరిగిన మొదటి IPL టైటిల్‌ను ఏ జట్టు గెలుచుకుంది?", "2008 में पहला IPL खिताब किस टीम ने जीता?"],
    options: [
      ["Chennai Super Kings", "చెన్నై సూపర్ కింగ్స్", "चेन्नई सुपर किंग्स"],
      ["Rajasthan Royals", "రాజస్థాన్ రాయల్స్", "राजस्थान रॉयल्स"],
      ["Mumbai Indians", "ముంబై ఇండియన్స్", "मुंबई इंडियंस"],
      ["Royal Challengers Bengaluru", "రాయల్ ఛాలెంజర్స్ బెంగళూరు", "रॉयल चैलेंजर्स बेंगलुरु"]
    ],
    answer: 1,
    explanation: ["Rajasthan Royals won the inaugural IPL final against Chennai Super Kings.", "మొదటి IPL ఫైనల్లో చెన్నై సూపర్ కింగ్స్‌పై రాజస్థాన్ రాయల్స్ గెలిచింది.", "राजस्थान रॉयल्स ने पहले IPL फाइनल में चेन्नई सुपर किंग्स को हराया था."]
  },
  {
    id: 3, category: "IPL", difficulty: "Easy",
    q: ["Which player is widely known by the nickname 'King Kohli'?", "'కింగ్ కోహ్లీ' అనే పేరుతో ప్రసిద్ధి చెందిన ఆటగాడు ఎవరు?", "'किंग कोहली' के नाम से कौन प्रसिद्ध हैं?"],
    options: [
      ["Rohit Sharma", "రోహిత్ శర్మ", "रोहित शर्मा"],
      ["Virat Kohli", "విరాట్ కోహ్లీ", "विराट कोहली"],
      ["Shubman Gill", "శుభ్‌మన్ గిల్", "शुभमन गिल"],
      ["Suryakumar Yadav", "సూర్యకుమార్ యాదవ్", "सूर्यकुमार यादव"]
    ],
    answer: 1,
    explanation: ["Virat Kohli is widely known as King Kohli. Nicknames are popular usage, not official IPL titles.", "విరాట్ కోహ్లీని సాధారణంగా కింగ్ కోహ్లీ అని పిలుస్తారు. ఇది ప్రజాదరణ పొందిన బిరుదు, అధికారిక IPL టైటిల్ కాదు.", "विराट कोहली को लोकप्रिय रूप से किंग कोहली कहा जाता है। यह लोकप्रिय उपनाम है, आधिकारिक IPL खिताब नहीं."]
  },
  {
    id: 4, category: "International", difficulty: "Easy",
    q: ["In which year did India win its first men's Cricket World Cup?", "భారత పురుషుల జట్టు మొదటి క్రికెట్ ప్రపంచకప్‌ను ఏ సంవత్సరంలో గెలుచుకుంది?", "भारत ने अपना पहला पुरुष क्रिकेट विश्व कप किस वर्ष जीता?"],
    options: [
      ["1975", "1975", "1975"],
      ["1983", "1983", "1983"],
      ["1987", "1987", "1987"],
      ["1992", "1992", "1992"]
    ],
    answer: 1,
    explanation: ["India won the 1983 World Cup under Kapil Dev's captaincy.", "కపిల్ దేవ్ కెప్టెన్సీలో భారత్ 1983 ప్రపంచకప్ గెలిచింది.", "कपिल देव की कप्तानी में भारत ने 1983 विश्व कप जीता था."]
  },
  {
    id: 5, category: "International", difficulty: "Medium",
    q: ["When did India win the inaugural men's T20 World Cup?", "మొదటి పురుషుల T20 ప్రపంచకప్‌ను భారత్ ఎప్పుడు గెలుచుకుంది?", "भारत ने पहला पुरुष T20 विश्व कप कब जीता?"],
    options: [
      ["2005", "2005", "2005"],
      ["2007", "2007", "2007"],
      ["2009", "2009", "2009"],
      ["2011", "2011", "2011"]
    ],
    answer: 1,
    explanation: ["India won the inaugural men's T20 World Cup in 2007, defeating Pakistan in the final.", "2007లో జరిగిన మొదటి పురుషుల T20 ప్రపంచకప్ ఫైనల్లో పాకిస్థాన్‌ను ఓడించి భారత్ గెలిచింది.", "भारत ने 2007 के पहले पुरुष T20 विश्व कप फाइनल में पाकिस्तान को हराया था."]
  },
  {
    id: 6, category: "International", difficulty: "Easy",
    q: ["The Ashes is a famous Test cricket contest between which two countries?", "యాషెస్ ప్రసిద్ధ టెస్ట్ క్రికెట్ పోటీ ఏ రెండు దేశాల మధ్య జరుగుతుంది?", "एशेज़ टेस्ट क्रिकेट प्रतियोगिता किन दो देशों के बीच होती है?"],
    options: [
      ["India and Australia", "భారత్ మరియు ఆస్ట్రేలియా", "भारत और ऑस्ट्रेलिया"],
      ["England and Australia", "ఇంగ్లాండ్ మరియు ఆస్ట్రేలియా", "इंग्लैंड और ऑस्ट्रेलिया"],
      ["England and India", "ఇంగ్లాండ్ మరియు భారత్", "इंग्लैंड और भारत"],
      ["South Africa and Australia", "దక్షిణాఫ్రికా మరియు ఆస్ట్రేలియా", "दक्षिण अफ्रीका और ऑस्ट्रेलिया"]
    ],
    answer: 1,
    explanation: ["The Ashes is contested between England and Australia.", "యాషెస్ ఇంగ్లాండ్ మరియు ఆస్ట్రేలియా మధ్య జరుగుతుంది.", "एशेज़ इंग्लैंड और ऑस्ट्रेलिया के बीच खेली जाती है."]
  },
  {
    id: 7, category: "Rules", difficulty: "Easy",
    q: ["How many legal balls are normally bowled in one over?", "ఒక సాధారణ ఓవర్‌లో ఎన్ని చెల్లుబాటు అయ్యే బంతులు ఉంటాయి?", "एक सामान्य ओवर में कितनी वैध गेंदें होती हैं?"],
    options: [
      ["Four", "నాలుగు", "चार"],
      ["Five", "ఐదు", "पाँच"],
      ["Six", "ఆరు", "छह"],
      ["Eight", "ఎనిమిది", "आठ"]
    ],
    answer: 2,
    explanation: ["A standard over consists of six legal deliveries. No-balls and wides do not count as legal balls.", "ఒక సాధారణ ఓవర్‌లో ఆరు చెల్లుబాటు అయ్యే బంతులు ఉంటాయి. నో-బాల్స్, వైడ్స్ లెక్కలోకి రావు.", "एक सामान्य ओवर में छह वैध गेंदें होती हैं। नो-बॉल और वाइड वैध गेंदों में नहीं गिनी जातीं."]
  },
  {
    id: 8, category: "Rules", difficulty: "Medium",
    q: ["What does LBW stand for in cricket?", "క్రికెట్‌లో LBW అంటే ఏమిటి?", "क्रिकेट में LBW का पूरा नाम क्या है?"],
    options: [
      ["Leg Before Wicket", "లెగ్ బిఫోర్ వికెట్", "लेग बिफोर विकेट"],
      ["Long Ball Wicket", "లాంగ్ బాల్ వికెట్", "लॉन्ग बॉल विकेट"],
      ["Last Batter Warning", "లాస్ట్ బ్యాటర్ వార్నింగ్", "लास्ट बैटर वार्निंग"],
      ["Leg Behind Wicket", "లెగ్ బిహైండ్ వికెట్", "लेग बिहाइंड विकेट"]
    ],
    answer: 0,
    explanation: ["LBW stands for Leg Before Wicket, a dismissal governed by specific ball, impact and pitching conditions.", "LBW అంటే Leg Before Wicket. ఈ ఔట్‌కు బంతి, ఇంపాక్ట్, పిచింగ్‌కు సంబంధించిన నిర్దిష్ట నియమాలు ఉంటాయి.", "LBW का अर्थ Leg Before Wicket है। इस आउट के लिए गेंद, प्रभाव और पिचिंग से जुड़े विशेष नियम हैं."]
  },
  {
    id: 9, category: "Rules", difficulty: "Medium",
    q: ["How long is the cricket pitch between the two sets of stumps?", "రెండు వికెట్ల మధ్య క్రికెట్ పిచ్ పొడవు ఎంత?", "दोनों विकेटों के बीच क्रिकेट पिच की लंबाई कितनी होती है?"],
    options: [
      ["18 yards", "18 గజాలు", "18 गज"],
      ["20 yards", "20 గజాలు", "20 गज"],
      ["22 yards", "22 గజాలు", "22 गज"],
      ["24 yards", "24 గజాలు", "24 गज"]
    ],
    answer: 2,
    explanation: ["The pitch is 22 yards long, measured between the bowling creases.", "బౌలింగ్ క్రీజ్‌ల మధ్య పిచ్ పొడవు 22 గజాలు.", "बॉलिंग क्रीज़ के बीच पिच की लंबाई 22 गज होती है."]
  },
  {
    id: 10, category: "Rules", difficulty: "Easy",
    q: ["What is a batter's score of zero called?", "బ్యాటర్ సున్నా పరుగులతో ఔటైతే దాన్ని ఏమంటారు?", "जब बल्लेबाज़ शून्य पर आउट होता है, तो उसे क्या कहते हैं?"],
    options: [
      ["Maiden", "మేడెన్", "मेडन"],
      ["Duck", "డక్", "डक"],
      ["Yorker", "యార్కర్", "यॉर्कर"],
      ["Bye", "బై", "बाय"]
    ],
    answer: 1,
    explanation: ["A batter dismissed without scoring is said to have made a duck.", "పరుగులు చేయకుండానే ఔటైన బ్యాటర్ స్కోరును డక్ అంటారు.", "बिना रन बनाए आउट होने वाले बल्लेबाज़ के स्कोर को डक कहते हैं."]
  },
  {
    id: 11, category: "Rules", difficulty: "Medium",
    q: ["What does DRS stand for?", "క్రికెట్‌లో DRS పూర్తి రూపం ఏమిటి?", "क्रिकेट में DRS का पूरा नाम क्या है?"],
    options: [
      ["Decision Review System", "డెసిషన్ రివ్యూ సిస్టమ్", "डिसीजन रिव्यू सिस्टम"],
      ["Direct Run System", "డైరెక్ట్ రన్ సిస్టమ్", "डायरेक्ट रन सिस्टम"],
      ["Delivery Rotation System", "డెలివరీ రొటేషన్ సిస్టమ్", "डिलीवरी रोटेशन सिस्टम"],
      ["Decision Replay Score", "డెసిషన్ రీప్లే స్కోర్", "डिसीजन रिप्ले स्कोर"]
    ],
    answer: 0,
    explanation: ["DRS means Decision Review System, which allows eligible reviews of on-field decisions.", "DRS అంటే Decision Review System. దీనితో అర్హత ఉన్న సందర్భాల్లో అంపైర్ నిర్ణయాన్ని సమీక్షించవచ్చు.", "DRS का अर्थ Decision Review System है। इसके तहत पात्र मामलों में मैदानी अंपायर के फैसले की समीक्षा हो सकती है."]
  },
  {
    id: 12, category: "Tactics", difficulty: "Medium",
    q: ["A bowler delivers a ball that pitches near the batter's feet. What is this delivery commonly called?", "బ్యాటర్ పాదాల దగ్గర పిచ్ అయ్యే బంతిని సాధారణంగా ఏమంటారు?", "बल्लेबाज़ के पैरों के पास पिच होने वाली गेंद को आम तौर पर क्या कहते हैं?"],
    options: [
      ["Bouncer", "బౌన్సర్", "बाउंसर"],
      ["Yorker", "యార్కర్", "यॉर्कर"],
      ["Googly", "గూగ్లీ", "गुगली"],
      ["Doosra", "దూస్రా", "दूसरा"]
    ],
    answer: 1,
    explanation: ["A yorker is aimed at the base of the stumps or the batter's feet.", "యార్కర్ సాధారణంగా వికెట్ల అడుగు భాగం లేదా బ్యాటర్ పాదాల వైపు వేయబడుతుంది.", "यॉर्कर आम तौर पर स्टंप्स के निचले हिस्से या बल्लेबाज़ के पैरों की ओर डाली जाती है."]
  },
  {
    id: 13, category: "Tactics", difficulty: "Hard",
    q: ["A batter scores 60 runs from 40 balls. What is the strike rate?", "ఒక బ్యాటర్ 40 బంతుల్లో 60 పరుగులు చేశాడు. అతని స్ట్రైక్ రేట్ ఎంత?", "एक बल्लेबाज़ ने 40 गेंदों पर 60 रन बनाए। उसका स्ट्राइक रेट कितना है?"],
    options: [
      ["120", "120", "120"],
      ["140", "140", "140"],
      ["150", "150", "150"],
      ["160", "160", "160"]
    ],
    answer: 2,
    explanation: ["Strike rate = (60 ÷ 40) × 100 = 150 runs per 100 balls.", "స్ట్రైక్ రేట్ = (60 ÷ 40) × 100 = 150.", "स्ट्राइक रेट = (60 ÷ 40) × 100 = 150."]
  },
  {
    id: 14, category: "Women's Cricket", difficulty: "Easy",
    q: ["What is the name of India's premier women's franchise T20 league?", "భారతదేశంలోని ప్రముఖ మహిళల ఫ్రాంచైజీ T20 లీగ్ పేరు ఏమిటి?", "भारत की प्रमुख महिला फ्रेंचाइज़ी T20 लीग का नाम क्या है?"],
    options: [
      ["Women's Premier League", "ఉమెన్స్ ప్రీమియర్ లీగ్", "विमेंस प्रीमियर लीग"],
      ["Women's Test League", "ఉమెన్స్ టెస్ట్ లీగ్", "विमेंस टेस्ट लीग"],
      ["India Cricket Series", "ఇండియా క్రికెట్ సిరీస్", "इंडिया क्रिकेट सीरीज़"],
      ["National Super Cup", "నేషనల్ సూపర్ కప్", "नेशनल सुपर कप"]
    ],
    answer: 0,
    explanation: ["The Women's Premier League (WPL) is India's women's franchise T20 competition.", "ఉమెన్స్ ప్రీమియర్ లీగ్ (WPL) భారతదేశ మహిళల ఫ్రాంచైజీ T20 పోటీ.", "विमेंस प्रीमियर लीग (WPL) भारत की महिला फ्रेंचाइज़ी T20 प्रतियोगिता है."]
  },
  {
    id: 15, category: "Legends", difficulty: "Easy",
    q: ["Which Indian cricketer is popularly known as the 'Master Blaster'?", "'మాస్టర్ బ్లాస్టర్'గా ప్రసిద్ధి చెందిన భారత క్రికెటర్ ఎవరు?", "'मास्टर ब्लास्टर' के नाम से प्रसिद्ध भारतीय क्रिकेटर कौन हैं?"],
    options: [
      ["Sunil Gavaskar", "సునీల్ గవాస్కర్", "सुनील गावस्कर"],
      ["Kapil Dev", "కపిల్ దేవ్", "कपिल देव"],
      ["Sachin Tendulkar", "సచిన్ టెండూల్కర్", "सचिन तेंदुलकर"],
      ["Rahul Dravid", "రాహుల్ ద్రవిడ్", "राहुल द्रविड़"]
    ],
    answer: 2,
    explanation: ["Sachin Tendulkar is widely known as the Master Blaster.", "సచిన్ టెండూల్కర్‌ను మాస్టర్ బ్లాస్టర్ అని విస్తృతంగా పిలుస్తారు.", "सचिन तेंदुलकर को व्यापक रूप से मास्टर ब्लास्टर कहा जाता है."]
  },
  {
    id: 16, category: "International", difficulty: "Medium",
    q: ["How many overs does each team normally receive in a standard men's ODI innings?", "సాధారణ పురుషుల ODI ఇన్నింగ్స్‌లో ఒక్కో జట్టుకు ఎన్ని ఓవర్లు ఉంటాయి?", "एक सामान्य पुरुष ODI पारी में प्रत्येक टीम को कितने ओवर मिलते हैं?"],
    options: [
      ["20", "20", "20"],
      ["40", "40", "40"],
      ["50", "50", "50"],
      ["60", "60", "60"]
    ],
    answer: 2,
    explanation: ["A standard men's One Day International is scheduled for 50 overs per side, subject to match conditions and interruptions.", "సాధారణ పురుషుల వన్డేలో ఒక్కో జట్టుకు 50 ఓవర్లు కేటాయిస్తారు. వర్షం లేదా ఇతర పరిస్థితుల్లో మార్పులు ఉండవచ్చు.", "एक सामान्य पुरुष वनडे में प्रत्येक टीम के लिए 50 ओवर निर्धारित होते हैं। परिस्थितियों के अनुसार बदलाव हो सकते हैं."]
  }
];

const UI = {
  en: {
    eyebrow: "THE CRICKET ALCHEMIST / FAN EXPERIENCE",
    title: "CRICKET IQ", sub: "ARENA",
    tagline: "Think like a fan. Answer like an analyst.",
    daily: "DAILY CHALLENGE", dailySub: "A fresh cricket challenge every day.",
    endless: "ENDLESS PRACTICE", endlessSub: "Keep playing. Build your cricket IQ.",
    categories: "EXPLORE CATEGORIES", all: "All Cricket",
    start: "START CHALLENGE", practice: "START PRACTICE",
    question: "QUESTION", of: "OF", points: "POINTS",
    next: "NEXT QUESTION", finish: "FINISH CHALLENGE",
    explanation: "THE CRICKET EXPLANATION",
    correct: "Brilliant! That's correct.",
    wrong: "Not quite. Learn from the explanation.",
    result: "CHALLENGE COMPLETE", earned: "POINTS EARNED",
    accuracy: "ACCURACY", again: "PLAY AGAIN",
    home: "BACK TO ARENA", leaderboard: "LEADERBOARD",
    today: "TODAY", allTime: "ALL TIME", noScores: "No scores yet. Be the first!",
    language: "LANGUAGE", player: "PLAYER NAME", enterName: "Enter your name",
    choose: "Choose a category", easy: "Easy", medium: "Medium", hard: "Hard",
    xp: "XP", streak: "DAY STREAK", bank: "CURATED QUESTION BANK",
    disclaimer: "Scores are saved in this browser. Global competition will be introduced with player accounts.",
    answer: "Select your answer", selected: "ANSWER LOCKED",
    dailyDone: "You have completed today's challenge in this session. You can still practise!",
    dailyInfo: "10 questions · 10 points each",
    categoryOptions: ["All Cricket", "IPL", "International", "Rules", "Women's Cricket", "Tactics", "Legends"]
  },
  te: {
    eyebrow: "ది క్రికెట్ ఆల్కెమిస్ట్ / అభిమానుల అనుభవం",
    title: "క్రికెట్ IQ", sub: "అరేనా",
    tagline: "అభిమానిలా ఆలోచించు. విశ్లేషకుడిలా సమాధానం చెప్పు.",
    daily: "నేటి ఛాలెంజ్", dailySub: "ప్రతిరోజూ కొత్త క్రికెట్ ఛాలెంజ్.",
    endless: "ఎండ్‌లెస్ ప్రాక్టీస్", endlessSub: "ఆడుతూ ఉండు. నీ క్రికెట్ పరిజ్ఞానాన్ని పెంచుకో.",
    categories: "కేటగిరీలను అన్వేషించు", all: "అన్ని క్రికెట్",
    start: "ఛాలెంజ్ ప్రారంభించు", practice: "ప్రాక్టీస్ ప్రారంభించు",
    question: "ప్రశ్న", of: "లో", points: "పాయింట్లు",
    next: "తదుపరి ప్రశ్న", finish: "ఛాలెంజ్ ముగించు",
    explanation: "క్రికెట్ వివరణ",
    correct: "అద్భుతం! సరైన సమాధానం.",
    wrong: "పర్లేదు! వివరణ ద్వారా నేర్చుకో.",
    result: "ఛాలెంజ్ పూర్తయింది", earned: "సంపాదించిన పాయింట్లు",
    accuracy: "ఖచ్చితత్వం", again: "మళ్లీ ఆడు",
    home: "అరేనాకు తిరిగి వెళ్లు", leaderboard: "లీడర్‌బోర్డ్",
    today: "ఈ రోజు", allTime: "ఆల్ టైమ్", noScores: "ఇంకా స్కోర్లు లేవు. మొదటిగా నిలవండి!",
    language: "భాష", player: "ప్లేయర్ పేరు", enterName: "నీ పేరు నమోదు చేయి",
    choose: "కేటగిరీ ఎంచుకో", easy: "సులభం", medium: "మధ్యస్థం", hard: "కష్టం",
    xp: "XP", streak: "రోజుల స్ట్రీక్", bank: "ప్రశ్నల సేకరణ",
    disclaimer: "స్కోర్లు ఈ బ్రౌజర్‌లో సేవ్ అవుతాయి. గ్లోబల్ పోటీ కోసం ప్లేయర్ అకౌంట్లు తర్వాత జోడిస్తాము.",
    answer: "నీ సమాధానాన్ని ఎంచుకో", selected: "సమాధానం లాక్ అయింది",
    dailyDone: "ఈ సెషన్‌లో నేటి ఛాలెంజ్ పూర్తయింది. ప్రాక్టీస్ కొనసాగించవచ్చు!",
    dailyInfo: "10 ప్రశ్నలు · ఒక్కొక్కటి 10 పాయింట్లు",
    categoryOptions: ["అన్ని క్రికెట్", "IPL", "అంతర్జాతీయ", "నియమాలు", "మహిళల క్రికెట్", "వ్యూహాలు", "లెజెండ్స్"]
  },
  hi: {
    eyebrow: "द क्रिकेट अल्केमिस्ट / फैन अनुभव",
    title: "क्रिकेट IQ", sub: "अरीना",
    tagline: "फैन की तरह सोचें। विश्लेषक की तरह जवाब दें।",
    daily: "आज की चुनौती", dailySub: "हर दिन एक नई क्रिकेट चुनौती।",
    endless: "एंडलेस प्रैक्टिस", endlessSub: "खेलते रहें। अपना क्रिकेट ज्ञान बढ़ाएं।",
    categories: "श्रेणियां चुनें", all: "संपूर्ण क्रिकेट",
    start: "चुनौती शुरू करें", practice: "प्रैक्टिस शुरू करें",
    question: "प्रश्न", of: "में से", points: "अंक",
    next: "अगला प्रश्न", finish: "चुनौती समाप्त करें",
    explanation: "क्रिकेट की व्याख्या",
    correct: "शानदार! सही जवाब।",
    wrong: "कोई बात नहीं। व्याख्या से सीखें।",
    result: "चुनौती पूरी हुई", earned: "अर्जित अंक",
    accuracy: "सटीकता", again: "फिर खेलें",
    home: "अरीना पर वापस जाएं", leaderboard: "लीडरबोर्ड",
    today: "आज", allTime: "सभी समय", noScores: "अभी कोई स्कोर नहीं। पहले बनें!",
    language: "भाषा", player: "खिलाड़ी का नाम", enterName: "अपना नाम लिखें",
    choose: "श्रेणी चुनें", easy: "आसान", medium: "मध्यम", hard: "कठिन",
    xp: "XP", streak: "दिनों की स्ट्रीक", bank: "प्रश्न संग्रह",
    disclaimer: "स्कोर इसी ब्राउज़र में सेव होते हैं। वैश्विक प्रतियोगिता के लिए खिलाड़ी खाते बाद में जोड़े जाएंगे।",
    answer: "अपना जवाब चुनें", selected: "जवाब लॉक हो गया",
    dailyDone: "इस सत्र में आज की चुनौती पूरी हो गई है। आप अभ्यास जारी रख सकते हैं!",
    dailyInfo: "10 प्रश्न · प्रत्येक के 10 अंक",
    categoryOptions: ["संपूर्ण क्रिकेट", "IPL", "अंतरराष्ट्रीय", "नियम", "महिला क्रिकेट", "रणनीति", "दिग्गज"]
  }
};

type ScoreEntry = {
  name: string;
  date: string;
  points: number;
  total: number;
  accuracy: number;
  mode: string;
};

function shuffle<T,>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function localDateKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function CricketIQPage() {
  const [language, setLanguage] = useState<Language>("en");
  const [category, setCategory] = useState("All Cricket");
  const [playerName, setPlayerName] = useState("Cricket Fan");
  const [nameInput, setNameInput] = useState("Cricket Fan");
  const [today, setToday] = useState("");
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [mode, setMode] = useState<"daily" | "endless" | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [points, setPoints] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [boardMode, setBoardMode] = useState<"daily" | "all">("daily");

  const t = UI[language];
  const current = activeQuestions[questionIndex];

  useEffect(() => {
    setToday(localDateKey());
    try {
      const saved = localStorage.getItem("tca-cricket-iq-scores");
      if (saved) setScores(JSON.parse(saved));
      const savedName = localStorage.getItem("tca-cricket-iq-name");
      if (savedName) {
        setPlayerName(savedName);
        setNameInput(savedName);
      }
      const savedLanguage = localStorage.getItem("tca-cricket-iq-language");
      if (savedLanguage === "en" || savedLanguage === "te" || savedLanguage === "hi") {
        setLanguage(savedLanguage);
      }
    } catch {
      // Keep the game playable if local storage is unavailable.
    }
  }, []);

  const filteredBank = useMemo(() => {
    if (category === "All Cricket") return BANK;
    return BANK.filter((q) => q.category === category);
  }, [category]);

  const dailyBoard = useMemo(
    () => scores.filter((s) => s.date === today).sort((a, b) => b.points - a.points),
    [scores, today]
  );

  const allTimeBoard = useMemo(
    () => [...scores].sort((a, b) => b.points - a.points || b.accuracy - a.accuracy),
    [scores]
  );

  const streak = useMemo(() => {
    const days = new Set(scores.map((s) => s.date));
    if (!today || !days.has(today)) return 0;
    let count = 0;
    const cursor = new Date(`${today}T12:00:00`);
    while (days.has(localDateKeyFor(cursor))) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }, [scores, today]);

  function localDateKeyFor(date: Date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function saveName() {
    const clean = nameInput.trim().slice(0, 24) || "Cricket Fan";
    setPlayerName(clean);
    localStorage.setItem("tca-cricket-iq-name", clean);
  }

  function startDaily() {
    if (!today) return;
    const seed = Number(today.replaceAll("-", ""));
    const dailySet = Array.from({ length: 10 }, (_, i) => BANK[(seed + i * 7) % BANK.length]);
    setActiveQuestions(dailySet);
    setMode("daily");
    setQuestionIndex(0);
    setSelected(null);
    setPoints(0);
    setCorrectCount(0);
    setFinished(false);
  }

  function startEndless() {
    const pool = filteredBank.length ? filteredBank : BANK;
    setActiveQuestions(shuffle(pool));
    setMode("endless");
    setQuestionIndex(0);
    setSelected(null);
    setPoints(0);
    setCorrectCount(0);
    setFinished(false);
  }

  function chooseAnswer(optionIndex: number) {
    if (selected !== null || !current) return;
    setSelected(optionIndex);
    if (optionIndex === current.answer) {
      setPoints((value) => value + 10);
      setCorrectCount((value) => value + 1);
    }
  }

  function nextQuestion() {
    if (selected === null) return;
    if (questionIndex < activeQuestions.length - 1) {
      setQuestionIndex((value) => value + 1);
      setSelected(null);
      return;
    }

    const total = activeQuestions.length;
    const finalPoints = points;
    const finalCorrect = correctCount;
    const entry: ScoreEntry = {
      name: playerName,
      date: today,
      points: finalPoints,
      total,
      accuracy: Math.round((finalCorrect / total) * 100),
      mode: mode || "practice"
    };
    const updated = [entry, ...scores].slice(0, 200);
    setScores(updated);
    try {
      localStorage.setItem("tca-cricket-iq-scores", JSON.stringify(updated));
    } catch {
      // The result remains visible even if storage is unavailable.
    }
    setFinished(true);
  }

  function resetArena() {
    setMode(null);
    setActiveQuestions([]);
    setQuestionIndex(0);
    setSelected(null);
    setPoints(0);
    setCorrectCount(0);
    setFinished(false);
  }

  function changeLanguage(value: Language) {
    setLanguage(value);
    try {
      localStorage.setItem("tca-cricket-iq-language", value);
    } catch {
      // Language selection still works for this visit.
    }
  }

  const categoryValues: (Category | "All Cricket")[] = [
    "All Cricket", "IPL", "International", "Rules", "Women's Cricket", "Tactics", "Legends"
  ];

  const categoryLabels = t.categoryOptions;

  return (
    <main className="min-h-screen bg-[#071426] text-[#F4E7D6]">
      <div className="relative overflow-hidden border-b border-[#D2B48C]/20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(210,180,140,0.16),transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-[#D2B48C]">
              <Trophy size={21} />
              <span className="text-xs font-semibold tracking-[0.28em]">THE CRICKET ALCHEMIST</span>
            </div>
            <label className="flex items-center gap-2 rounded-full border border-[#D2B48C]/30 bg-[#10233B] px-3 py-2 text-sm">
              <Globe2 size={16} className="text-[#D2B48C]" />
              <span className="sr-only">{t.language}</span>
              <select
                value={language}
                onChange={(e) => changeLanguage(e.target.value as Language)}
                className="bg-transparent text-[#F4E7D6] outline-none"
                aria-label={t.language}
              >
                <option className="bg-[#10233B]" value="en">English</option>
                <option className="bg-[#10233B]" value="te">తెలుగు</option>
                <option className="bg-[#10233B]" value="hi">हिन्दी</option>
              </select>
            </label>
          </div>

          <p className="mt-12 text-xs font-semibold tracking-[0.3em] text-[#B3CFE5]">{t.eyebrow}</p>
          <h1 className="mt-4 font-serif text-5xl font-semibold leading-[0.98] tracking-tight md:text-8xl">
            {t.title}
            <span className="block text-[#D2B48C]">{t.sub}.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-[#B3CFE5] md:text-xl">{t.tagline}</p>

          <div className="mt-9 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-full border border-[#D2B48C]/25 bg-[#10233B]/80 px-4 py-2 text-sm">
              <BookOpen size={16} className="text-[#D2B48C]" />
              {BANK.length} {t.bank}
            </div>
            <div className="flex items-center gap-2 rounded-full border border-[#D2B48C]/25 bg-[#10233B]/80 px-4 py-2 text-sm">
              <Flame size={16} className="text-[#D2B48C]" />
              {streak} {t.streak}
            </div>
            <div className="flex items-center gap-2 rounded-full border border-[#D2B48C]/25 bg-[#10233B]/80 px-4 py-2 text-sm">
              <Zap size={16} className="text-[#D2B48C]" />
              {scores.reduce((sum, item) => sum + item.points, 0)} {t.xp}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 md:px-10 lg:grid-cols-[1.5fr_0.8fr]">
        <section className="min-w-0">
          {!mode && (
            <>
              <div className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-[#D2B48C]">
                <Sparkles size={16} /> {t.categories}
              </div>
              <div className="mb-8 flex flex-wrap gap-2">
                {categoryValues.map((value, index) => (
                  <button
                    key={value}
                    onClick={() => setCategory(value)}
                    className={`rounded-full border px-4 py-2 text-sm transition ${
                      category === value
                        ? "border-[#D2B48C] bg-[#D2B48C] text-[#071426]"
                        : "border-[#B3CFE5]/20 bg-[#10233B] text-[#B3CFE5] hover:border-[#D2B48C]/60"
                    }`}
                  >
                    {categoryLabels[index]}
                  </button>
                ))}
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <article className="group relative overflow-hidden rounded-2xl border border-[#D2B48C]/40 bg-gradient-to-br from-[#183758] to-[#0D1C30] p-6 md:p-8">
                  <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-[#D2B48C]/10" />
                  <div className="relative">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D2B48C]/15 text-[#D2B48C]">
                      <Trophy size={25} />
                    </div>
                    <p className="mt-6 text-xs font-semibold tracking-[0.22em] text-[#D2B48C]">{t.daily}</p>
                    <h2 className="mt-3 text-2xl font-semibold">{t.dailySub}</h2>
                    <p className="mt-3 text-sm text-[#B3CFE5]">{t.dailyInfo}</p>
                    <button
                      onClick={startDaily}
                      disabled={!today}
                      className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-[#D2B48C] px-5 py-3 font-semibold text-[#071426] transition hover:bg-[#F4E7D6] disabled:opacity-50"
                    >
                      {t.start} <ArrowRight size={17} />
                    </button>
                  </div>
                </article>

                <article className="relative overflow-hidden rounded-2xl border border-[#B3CFE5]/20 bg-[#10233B] p-6 md:p-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#B3CFE5]/10 text-[#B3CFE5]">
                    <Zap size={25} />
                  </div>
                  <p className="mt-6 text-xs font-semibold tracking-[0.22em] text-[#B3CFE5]">{t.endless}</p>
                  <h2 className="mt-3 text-2xl font-semibold">{t.endlessSub}</h2>
                  <p className="mt-3 text-sm text-[#B3CFE5]">
                    {filteredBank.length} questions · {category === "All Cricket" ? t.all : category}
                  </p>
                  <button
                    onClick={startEndless}
                    className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg border border-[#D2B48C]/60 px-5 py-3 font-semibold text-[#D2B48C] transition hover:bg-[#D2B48C] hover:text-[#071426]"
                  >
                    {t.practice} <ArrowRight size={17} />
                  </button>
                </article>
              </div>

              <div className="mt-8 rounded-2xl border border-[#B3CFE5]/15 bg-[#0D1C30] p-5 md:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">{t.player}</h3>
                  <Award size={19} className="text-[#D2B48C]" />
                </div>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <input
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onBlur={saveName}
                    onKeyDown={(e) => e.key === "Enter" && saveName()}
                    maxLength={24}
                    placeholder={t.enterName}
                    className="min-w-0 flex-1 rounded-lg border border-[#B3CFE5]/20 bg-[#071426] px-4 py-3 text-[#F4E7D6] outline-none focus:border-[#D2B48C]"
                  />
                  <button onClick={saveName} className="rounded-lg border border-[#D2B48C]/50 px-5 py-3 text-sm font-semibold text-[#D2B48C] hover:bg-[#D2B48C] hover:text-[#071426]">
                    Save name
                  </button>
                </div>
              </div>
            </>
          )}

          {mode && current && !finished && (
            <div className="overflow-hidden rounded-2xl border border-[#D2B48C]/25 bg-[#0D1C30]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B3CFE5]/10 px-5 py-4">
                <div>
                  <p className="text-xs tracking-[0.2em] text-[#D2B48C]">{mode === "daily" ? t.daily : t.endless}</p>
                  <p className="mt-1 text-sm text-[#B3CFE5]">{t.question} {questionIndex + 1} {t.of} {activeQuestions.length}</p>
                </div>
                <div className="rounded-full bg-[#D2B48C]/10 px-4 py-2 text-sm font-semibold text-[#D2B48C]">
                  {points} / {activeQuestions.length * 10} {t.points}
                </div>
              </div>

              <div className="p-5 md:p-8">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#D2B48C]/10 px-3 py-1 text-xs text-[#D2B48C]">{current.category}</span>
                  <span className="rounded-full bg-[#B3CFE5]/10 px-3 py-1 text-xs text-[#B3CFE5]">{current.difficulty}</span>
                </div>
                <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-[#B3CFE5]/10">
                  <div className="h-full rounded-full bg-[#D2B48C] transition-all" style={{ width: `${((questionIndex + 1) / activeQuestions.length) * 100}%` }} />
                </div>
                <h2 className="mt-7 text-2xl font-semibold leading-relaxed md:text-3xl">{current.q[language === "en" ? 0 : language === "te" ? 1 : 2]}</h2>
                <p className="mt-3 text-sm text-[#B3CFE5]">{t.answer}</p>

                <div className="mt-6 grid gap-3">
                  {current.options.map((option, index) => {
                    const label = option[language === "en" ? 0 : language === "te" ? 1 : 2];
                    const isCorrect = index === current.answer;
                    const isSelected = selected === index;
                    let style = "border-[#B3CFE5]/20 bg-[#10233B] hover:border-[#D2B48C]/70";
                    if (selected !== null && isCorrect) style = "border-emerald-500/70 bg-emerald-500/10";
                    else if (isSelected && !isCorrect) style = "border-rose-500/70 bg-rose-500/10";
                    return (
                      <button
                        key={`${current.id}-${index}`}
                        onClick={() => chooseAnswer(index)}
                        disabled={selected !== null}
                        className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${style} disabled:cursor-default`}
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-current/20 text-sm font-bold text-[#D2B48C]">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="flex-1 font-medium">{label}</span>
                        {selected !== null && isCorrect && <CheckCircle2 className="text-emerald-400" size={20} />}
                        {isSelected && !isCorrect && <XCircle className="text-rose-400" size={20} />}
                      </button>
                    );
                  })}
                </div>

                {selected !== null && (
                  <div className={`mt-6 rounded-xl border p-5 ${selected === current.answer ? "border-emerald-500/30 bg-emerald-500/5" : "border-[#D2B48C]/30 bg-[#D2B48C]/5"}`}>
                    <div className="flex items-center gap-2 font-semibold">
                      {selected === current.answer ? <CheckCircle2 className="text-emerald-400" /> : <XCircle className="text-rose-400" />}
                      {selected === current.answer ? t.correct : t.wrong}
                    </div>
                    <p className="mt-3 text-xs font-semibold tracking-[0.15em] text-[#D2B48C]">{t.explanation}</p>
                    <p className="mt-2 leading-7 text-[#B3CFE5]">{current.explanation[language === "en" ? 0 : language === "te" ? 1 : 2]}</p>
                  </div>
                )}

                <button
                  onClick={nextQuestion}
                  disabled={selected === null}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-lg bg-[#D2B48C] px-5 py-4 font-semibold text-[#071426] transition hover:bg-[#F4E7D6] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {questionIndex === activeQuestions.length - 1 ? t.finish : t.next}
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          )}

          {mode && finished && (
            <div className="rounded-2xl border border-[#D2B48C]/30 bg-gradient-to-br from-[#183758] to-[#0D1C30] p-6 text-center md:p-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#D2B48C]/15 text-[#D2B48C]">
                <Trophy size={32} />
              </div>
              <p className="mt-6 text-xs font-semibold tracking-[0.25em] text-[#D2B48C]">{t.result}</p>
              <h2 className="mt-3 text-3xl font-semibold">{playerName}</h2>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#071426]/60 p-5">
                  <p className="text-xs text-[#B3CFE5]">{t.earned}</p>
                  <p className="mt-2 text-4xl font-bold text-[#D2B48C]">{points}</p>
                </div>
                <div className="rounded-xl bg-[#071426]/60 p-5">
                  <p className="text-xs text-[#B3CFE5]">{t.accuracy}</p>
                  <p className="mt-2 text-4xl font-bold text-[#D2B48C]">{Math.round((correctCount / activeQuestions.length) * 100)}%</p>
                </div>
              </div>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <button onClick={resetArena} className="rounded-lg border border-[#D2B48C]/50 px-6 py-3 font-semibold text-[#D2B48C] hover:bg-[#D2B48C] hover:text-[#071426]">
                  {t.home}
                </button>
                <button onClick={mode === "daily" ? startDaily : startEndless} className="flex items-center justify-center gap-2 rounded-lg bg-[#D2B48C] px-6 py-3 font-semibold text-[#071426] hover:bg-[#F4E7D6]">
                  <RotateCcw size={17} /> {t.again}
                </button>
              </div>
            </div>
          )}
        </section>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-[#D2B48C]/25 bg-[#0D1C30] p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">{t.leaderboard}</h2>
              <Crown className="text-[#D2B48C]" size={20} />
            </div>
            <div className="mt-5 grid grid-cols-2 rounded-lg bg-[#071426] p-1">
              <button onClick={() => setBoardMode("daily")} className={`rounded-md py-2 text-sm ${boardMode === "daily" ? "bg-[#D2B48C] font-semibold text-[#071426]" : "text-[#B3CFE5]"}`}>{t.today}</button>
              <button onClick={() => setBoardMode("all")} className={`rounded-md py-2 text-sm ${boardMode === "all" ? "bg-[#D2B48C] font-semibold text-[#071426]" : "text-[#B3CFE5]"}`}>{t.allTime}</button>
            </div>
            <div className="mt-4 space-y-3">
              {(boardMode === "daily" ? dailyBoard : allTimeBoard).slice(0, 10).map((entry, index) => (
                <div key={`${entry.date}-${entry.name}-${index}`} className="flex items-center gap-3 rounded-lg bg-[#10233B] p-3">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${index === 0 ? "bg-[#D2B48C] text-[#071426]" : "bg-[#071426] text-[#B3CFE5]"}`}>{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{entry.name}</p>
                    <p className="text-xs text-[#B3CFE5]">{entry.accuracy}% · {entry.date}</p>
                  </div>
                  <span className="font-bold text-[#D2B48C]">{entry.points}</span>
                </div>
              ))}
              {(boardMode === "daily" ? dailyBoard : allTimeBoard).length === 0 && (
                <p className="rounded-lg bg-[#10233B] p-5 text-center text-sm text-[#B3CFE5]">{t.noScores}</p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-[#B3CFE5]/15 bg-[#0D1C30] p-5">
            <div className="flex items-center gap-2 text-[#D2B48C]">
              <Target size={19} />
              <h3 className="font-semibold">TCA GAME RULES</h3>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-[#B3CFE5]">
              <li>• Every correct answer earns 10 points.</li>
              <li>• Read the explanation after every answer.</li>
              <li>• Daily challenge uses a date-based question set.</li>
              <li>• Practice shuffles your selected category.</li>
              <li>• Questions repeat only after a practice cycle ends.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-[#D2B48C]/20 bg-[#10233B] p-5">
            <div className="flex items-center gap-2 text-[#D2B48C]">
              <Clock3 size={18} />
              <h3 className="font-semibold">EVIDENCE FIRST</h3>
            </div>
            <p className="mt-3 text-sm leading-6 text-[#B3CFE5]">
              Cricket facts and explanations are curated. Opinion-based fan debates are kept separate from objectively scored questions.
            </p>
          </section>
        </aside>
      </div>

      <footer className="border-t border-[#D2B48C]/15 px-5 py-8 text-center">
        <p className="text-xs font-semibold tracking-[0.25em] text-[#D2B48C]">THE CRICKET ALCHEMIST</p>
        <p className="mt-2 text-xs text-[#B3CFE5]">CRICKET, UNDERSTOOD.</p>
        <p className="mx-auto mt-4 max-w-2xl text-xs leading-6 text-[#829BB4]">{t.disclaimer}</p>
      </footer>
    </main>
  );
}


