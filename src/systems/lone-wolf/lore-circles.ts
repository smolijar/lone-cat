import type { Character } from "@/char";

export interface LoreCircleDefinition {
  id: "fire" | "light" | "solaris" | "spirit";
  skillIds: string[];
  csBonus: number;
  epBonus: number;
}

export const loreCircles: LoreCircleDefinition[] = [
  {
    id: "fire",
    skillIds: ["weaponmastery", "huntmastery"],
    csBonus: 1,
    epBonus: 2,
  },
  {
    id: "light",
    skillIds: ["animal_control", "curing"],
    csBonus: 0,
    epBonus: 3,
  },
  {
    id: "solaris",
    skillIds: ["invisibility", "huntmastery", "pathsmanship"],
    csBonus: 1,
    epBonus: 3,
  },
  {
    id: "spirit",
    skillIds: ["psisurge", "psiscreen", "nexus", "divination"],
    csBonus: 3,
    epBonus: 3,
  },
];

export function getActiveLoreCircles(character: Character): LoreCircleDefinition[] {
  if (character.book.vol < 6 || character.book.vol > 12) return [];

  const selectedSkills = new Set(character.skills ?? []);
  return loreCircles.filter(circle => circle.skillIds.every(skillId => selectedSkills.has(skillId)));
}

export function getLoreCircleBonuses(character: Character): { cs: number; ep: number } {
  return getActiveLoreCircles(character).reduce(
    (acc, circle) => ({
      cs: acc.cs + circle.csBonus,
      ep: acc.ep + circle.epBonus,
    }),
    { cs: 0, ep: 0 },
  );
}
