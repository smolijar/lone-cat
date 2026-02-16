import type { AttributeDefinition } from "../types";

/**
 * Lone Wolf attribute definitions
 * 
 * CS (Combat Skill): 10-19 base range
 * EP (Endurance Points): 20-29 base range
 * RN (Random Number): Placeholder for future use
 */
export const attributes: AttributeDefinition[] = [
  {
    id: "cs",
    type: "static",
    baseRange: { min: 0, max: 9 },
    rollFormula: (roll: number) => 10 + roll,
  },
  {
    id: "ep",
    type: "dynamic",
    baseRange: { min: 0, max: 9 },
    rollFormula: (roll: number) => 20 + roll,
  },
  {
    id: "rn",
    type: "static",
    baseRange: { min: 0, max: 0 },
    rollFormula: () => 0, // Placeholder
  },
];
