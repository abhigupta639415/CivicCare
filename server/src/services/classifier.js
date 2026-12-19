import { env } from "../config/env.js";
import { CATEGORY_TO_DEPARTMENT, CATEGORY_TO_ROLE, PRIORITY_BASE_SCORE } from "../config/constants.js";

// English + Hindi keyword rules for automatic categorization and prioritization.
const CRITICAL_RULES = [
  { regex: /open\s*manhole|uncovered\s*manhole|खुला\s*मैनहोल|ढक्कन\s*नहीं/i, category: "Drainage", reason: "Open manhole poses an immediate life-safety hazard" },
  { regex: /live\s*wire|exposed\s*wire|electric\s*shock|short\s*circuit|sparking|transformer\s*(blast|fire)|नंगा\s*तार|खुला\s*तार|करंट|बिजली\s*का\s*झटका|शॉर्ट\s*सर्किट/i, category: "Streetlight / Electrical", reason: "Live electrical hazard requires urgent intervention" },
  { regex: /water\s*main\s*break|main\s*pipe\s*burst|major\s*leak|flooding\s*road|मुख्य\s*पाइप\s*फट|बड़ा\s*लीकेज|पानी\s*का\s*मुख्य\s*पाइप/i, category: "Water Leakage", reason: "Major water main break risks flooding and supply outage" },
  { regex: /bridge\s*collapse|road\s*cave|sinkhole|सड़क\s*धंस|गहरा\s*गड्ढा/i, category: "Pothole / Roads", reason: "Severe road collapse / sinkhole poses accident risk" },
  { regex: /sewage\s*overflow|toxic\s*waste|medical\s*waste|अस्पताल\s*कचरा|सीवर\s*ओवरफ्लो/i, category: "Garbage / Sanitation", reason: "Biohazard / sewage overflow requires immediate cleanup" },
];

const CATEGORY_RULES = [
  {
    category: "Streetlight / Electrical",
    keywords: [
      "streetlight", "street light", "light pole", "electric", "electricity", "power", "wire", "cable",
      "pole", "transformer", "dark", "flicker", "bulb", "led", "shock", "spark",
      "स्ट्रीटलाइट", "स्ट्रीट लाइट", "बिजली", "लाइट", "खंभा", "तार", "अंधेरा", "बल्ब", "ट्रांसफार्मर",
    ],
  },
  {
    category: "Water Leakage",
    keywords: [
      "water", "leak", "leakage", "pipe", "pipeline", "tap", "supply", "burst", "contaminated water", "dirty water",
      "पानी", "जल", "पाइप", "लीकेज", "रिसाव", "नल", "फट", "गंदा पानी",
    ],
  },
  {
    category: "Drainage",
    keywords: [
      "drain", "drainage", "sewer", "gutter", "manhole", "waterlogging", "clog", "blocked drain", "nala", "nali",
      "नाला", "नाली", "जलभराव", "सीवर", "मैनहोल", "जाम", "गटर",
    ],
  },
  {
    category: "Pothole / Roads",
    keywords: [
      "pothole", "road", "street", "crack", "asphalt", "speed breaker", "footpath", "pavement", "divider", "accident",
      "गड्ढा", "गड्ढे", "सड़क", "रास्ता", "फुटपाथ", "टूटी सड़क", "डामर",
    ],
  },
  {
    category: "Garbage / Sanitation",
    keywords: [
      "garbage", "trash", "waste", "dump", "bin", "dustbin", "dirty", "smell", "stink", "sanitation", "dead animal", "sweeping", "litter",
      "कचरा", "कूड़ा", "गंदगी", "बदबू", "डस्टबिन", "सफाई", "मृत पशु", "कूड़ेदान",
    ],
  },
];

const HIGH_WORDS = /accident|school|hospital|highway|main road|urgent|danger|leaning|falling|overflow|blocked|broken|week|days|बच्चे|स्कूल|अस्पताल|दुर्घटना|खतरनाक|हाईवे|गिरने|टूटा/i;
const LOW_WORDS = /minor|small|paint|cosmetic|suggestion|request|छोटा|मामूली|सुझाव/i;

export function classifyByRules({ title = "", description = "", selectedCategory = "" }) {
  const text = `${title} ${description}`.trim();

  // 1. Check critical safety hazards first
  for (const rule of CRITICAL_RULES) {
    if (rule.regex.test(text)) {
      const category = rule.category;
      return {
        category,
        priority: "Critical",
        priorityScore: PRIORITY_BASE_SCORE.Critical,
        department: CATEGORY_TO_DEPARTMENT[category] || "General",
        targetRole: CATEGORY_TO_ROLE[category] || "field_worker",
        reason: rule.reason,
        source: "rules",
      };
    }
  }

  // 2. Score categories by keyword matches
  const lower = text.toLowerCase();
  let bestCategory = selectedCategory && CATEGORY_TO_DEPARTMENT[selectedCategory] ? selectedCategory : "Other";
  let bestScore = 0;
  let matchedKeyword = "";

  for (const rule of CATEGORY_RULES) {
    let score = 0;
    let firstMatch = "";
    for (const kw of rule.keywords) {
      if (lower.includes(kw.toLowerCase())) {
        score += kw.includes(" ") ? 2 : 1;
        if (!firstMatch) firstMatch = kw;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = rule.category;
      matchedKeyword = firstMatch;
    }
  }

  // If citizen explicitly picked a specific category and text didn't strongly override it, keep citizen's choice
  const category =
    bestScore >= 2 || !selectedCategory || selectedCategory === "Other"
      ? bestCategory
      : selectedCategory;

  let priority = "Medium";
  let reason = matchedKeyword
    ? `Matched "${matchedKeyword}" (${category})`
    : `Categorized under ${category} by default rules`;

  if (HIGH_WORDS.test(text)) {
    priority = "High";
    reason = `Elevated to High priority due to safety/impact keywords (${matchedKeyword || category})`;
  } else if (LOW_WORDS.test(text)) {
    priority = "Low";
    reason = `Marked Low priority based on minor-impact keywords`;
  } else if (category === "Streetlight / Electrical") {
    priority = "High";
    reason = "Electrical issues default to High priority for nighttime safety";
  }

  return {
    category,
    priority,
    priorityScore: PRIORITY_BASE_SCORE[priority] || 20,
    department: CATEGORY_TO_DEPARTMENT[category] || "General",
    targetRole: CATEGORY_TO_ROLE[category] || "field_worker",
    reason,
    source: "rules",
  };
}

// Pluggable entry point: swap CLASSIFIER_PROVIDER env var to integrate Gemini/OpenAI later.
export async function classifyIssue(input) {
  if (env.classifier.provider === "gemini" && env.classifier.apiKey) {
    try {
      const prompt = `Classify this civic issue into JSON {category, priority, reason}.
Allowed categories: ${Object.keys(CATEGORY_TO_DEPARTMENT).join(", ")}.
Allowed priorities: Low, Medium, High, Critical (open manhole, live wire, major water main break MUST be Critical).
Title: ${input.title}
Description: ${input.description}`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.classifier.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          const category = CATEGORY_TO_DEPARTMENT[parsed.category] ? parsed.category : classifyByRules(input).category;
          const priority = PRIORITY_BASE_SCORE[parsed.priority] ? parsed.priority : "Medium";
          return {
            category,
            priority,
            priorityScore: PRIORITY_BASE_SCORE[priority],
            department: CATEGORY_TO_DEPARTMENT[category] || "General",
            targetRole: CATEGORY_TO_ROLE[category] || "field_worker",
            reason: parsed.reason || "Classified by AI provider",
            source: "gemini",
          };
        }
      }
    } catch (err) {
      console.warn("[classifier] AI fallback to rules:", err.message);
    }
  }
  return classifyByRules(input);
}
