import type { GameSystem, BookDefinition, SkillDefinition } from "../types";
import { GameSystemId } from "../types";
import { attributes } from "./attributes";
import { inventoryConfig } from "./inventory";
import { weaponTypes, wearableSlots } from "./items";

import booksEn from "./books/en.json";
import booksCs from "./books/cs.json";
import kaiSkillsEn from "./skills/en.json";
import kaiSkillsCs from "./skills/cs.json";
import magnakaiSkillsEn from "./skills/magnakai/en.json";
import magnakaiSkillsCs from "./skills/magnakai/cs.json";
import grandMasterSkillsEn from "./skills/grand-master/en.json";
import grandMasterSkillsCs from "./skills/grand-master/cs.json";

export * from "./enums";

const KAI_SKILL_IDS = (kaiSkillsEn as SkillDefinition[]).map(skill => skill.id);
const MAGNAKAI_SKILL_IDS = (magnakaiSkillsEn as SkillDefinition[]).map(skill => skill.id);

export function getAutoAcquiredSkillIds(bookVol: number): string[] {
  if (bookVol <= 5) return [];
  if (bookVol <= 12) return KAI_SKILL_IDS;
  return [...KAI_SKILL_IDS, ...MAGNAKAI_SKILL_IDS];
}

/**
 * Lone Wolf Game System Implementation
 */
export const loneWolfSystem: GameSystem = {
  id: GameSystemId.LoneWolf,
  name: "Lone Wolf",

  getBooks(locale: string): BookDefinition[] {
    const books = locale === "cs" ? booksCs : booksEn;
    return books as BookDefinition[];
  },

  getSkills(locale: string): SkillDefinition[] {
    const kai = locale === "cs" ? kaiSkillsCs : kaiSkillsEn;
    const magnakai = locale === "cs" ? magnakaiSkillsCs : magnakaiSkillsEn;
    const grandMaster = locale === "cs" ? grandMasterSkillsCs : grandMasterSkillsEn;

    return dedupeSkillsById([
      ...(kai as SkillDefinition[]),
      ...(magnakai as SkillDefinition[]),
      ...(grandMaster as SkillDefinition[]),
    ]);
  },

  /**
   * Returns available skills based on book progression and character level
   * 
   * For Lone Wolf:
   * - Books 1-5: Kai Disciplines
   * - Books 6-12: Kai + Magnakai Disciplines
   * - Books 13+: Kai + Magnakai + Grand Master Disciplines
   * 
   * @param book - Current book reference
   * @param characterLevel - Character's level/books completed
   * @param locale - Language locale
   */
  availableSkills(
    book: { id: string; vol: number },
    characterLevel: number,
    locale: string
  ): SkillDefinition[] {
    const _characterLevel = characterLevel;
    void _characterLevel;

    const kai = (locale === "cs" ? kaiSkillsCs : kaiSkillsEn) as SkillDefinition[];
    const magnakai = (locale === "cs" ? magnakaiSkillsCs : magnakaiSkillsEn) as SkillDefinition[];
    const grandMaster = (locale === "cs" ? grandMasterSkillsCs : grandMasterSkillsEn) as SkillDefinition[];

    if (book.vol <= 5) {
      return dedupeSkillsById(kai);
    }

    if (book.vol <= 12) {
      return dedupeSkillsById([...kai, ...magnakai]);
    }

    return dedupeSkillsById([...kai, ...magnakai, ...grandMaster]);
  },

  attributes,
  inventoryConfig,
  weaponTypes,
  wearableSlots,

  features: {
    hasSkills: true,
    hasCombat: true,
  },
};

function dedupeSkillsById(skills: SkillDefinition[]): SkillDefinition[] {
  const byId = new Map<string, SkillDefinition>();

  for (const skill of skills) {
    if (!byId.has(skill.id)) {
      byId.set(skill.id, skill);
    }
  }

  return Array.from(byId.values());
}
