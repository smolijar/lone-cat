export function getMaxLevelForBook(bookVol: number): number {
  return Math.max(0, bookVol - 1);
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
  const normalizedLevel = Math.max(0, Math.min(getMaxLevelForBook(bookVol), Math.floor(level)));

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
