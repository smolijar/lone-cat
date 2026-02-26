export function getMaxLevelForBook(bookVol: number): number {
  return Math.max(0, bookVol - 1);
}

const KAI_RANKS = {
  en: ["Novice", "Intuite", "Doan", "Acolyte", "Initiate"],
  cs: ["Novic", "Intuit", "Doan", "Akolyta", "Iniciat"],
} as const;

const MAGNAKAI_RANKS = {
  en: ["Primate", "Tutelary", "Principalin", "Mentora", "Scion-kai", "Archmaster", "Elder Magi"],
  cs: [
    "Vyšší mistr Kai",
    "Učitel Kai",
    "Patron Kai",
    "Mentor Kai",
    "Vědátor Kai",
    "Primas Kai",
    "Arcimistr Kai",
  ],
} as const;

const GRAND_MASTER_RANKS = {
  en: ["Grand Initiate", "Grand Guardian", "Grand Blade", "Grand Sage", "Grand Lord", "Sun Lord", "Supreme Master"],
  cs: ["Velký iniciát", "Velký strážce", "Velký meč", "Velký mudrc", "Velký pán", "Pán slunce", "Nejvyšší mistr"],
} as const;

function clampLevel(bookVol: number, level: number): number {
  return Math.max(0, Math.min(getMaxLevelForBook(bookVol), Math.floor(level)));
}

function getRankFromList(ranks: readonly string[], index: number): string {
  return ranks[Math.max(0, Math.min(ranks.length - 1, index))];
}

export function getLevelName(bookVol: number, level: number, locale: "en" | "cs" = "en"): string {
  const normalizedLevel = clampLevel(bookVol, level);

  if (bookVol <= 5) {
    return getRankFromList(KAI_RANKS[locale], normalizedLevel);
  }

  if (bookVol <= 12) {
    return getRankFromList(MAGNAKAI_RANKS[locale], normalizedLevel - 5);
  }

  return getRankFromList(GRAND_MASTER_RANKS[locale], normalizedLevel - 12);
}

function getKaiLimit(level: number): number {
  return Math.min(10, 5 + Math.max(0, level));
}

function getMagnakaiLimit(level: number): number {
  return Math.min(10, 3 + Math.max(0, level - 5));
}

function getGrandMasterLimit(level: number): number {
  return Math.min(10, 4 + Math.max(0, level - 12));
}

export function getDisciplineLimit(bookVol: number, level: number, availableSkillCount: number): number {
  const normalizedLevel = clampLevel(bookVol, level);

  let limit = 0;
  if (bookVol <= 5) {
    limit = getKaiLimit(normalizedLevel);
  } else if (bookVol <= 12) {
    limit = 10 + getMagnakaiLimit(normalizedLevel);
  } else {
    limit = 20 + getGrandMasterLimit(normalizedLevel);
  }

  return Math.min(limit, availableSkillCount);
}
