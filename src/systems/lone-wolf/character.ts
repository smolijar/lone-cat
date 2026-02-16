import type { Character, Book, AttributeValue } from "@/char";
import { GameSystemId } from "../types";

/**
 * Lone Wolf specific character creation utilities
 */

export type LoneWolfAttributes = {
  cs: AttributeValue;
  ep: AttributeValue;
  rn: AttributeValue;
};

export function createLoneWolfAttributes(
  params:
    | { rolls: { cs: number; ep: number } }
    | { values: { cs: number; ep: number } }
): Record<string, AttributeValue> {
  const cs = "values" in params ? params.values.cs : 10 + params.rolls.cs;
  const ep = "values" in params ? params.values.ep : 20 + params.rolls.ep;

  return {
    cs: { base: cs },
    ep: { base: ep, current: ep },
    rn: { base: 0 },
  };
}

export function createLoneWolfCharacter(
  name: string,
  book: Book,
  params:
    | { rolls: { cs: number; ep: number }; skills?: string[]; skillDetails?: Character["skillDetails"]; level?: number }
    | { values: { cs: number; ep: number }; skills?: string[]; skillDetails?: Character["skillDetails"]; level?: number }
): Character {
  const maxLevel = Math.max(0, book.vol - 1);
  const level = Math.max(0, Math.min(maxLevel, Math.floor(params.level ?? maxLevel)));

  return {
    id: crypto.randomUUID(),
    name,
    system: GameSystemId.LoneWolf,
    book,
    level,
    pageRef: 1,
    attributes: createLoneWolfAttributes(params),
    createdAt: Date.now(),
    skills: params.skills ?? [],
    skillDetails: params.skillDetails ?? {},
    items: [],
    inventory: {
      weapons: [],
      special: [],
      backpack: [],
    },
    equipped: {},
    equippedWeapon: null,
    combatLog: [],
    pinnedItems: [],
    snapshots: [],
    deathLog: [],
  };
}
