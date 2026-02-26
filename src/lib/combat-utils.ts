import type { CombatModifier, CombatState } from "@/types/combat";
import type { Character } from "@/char";
import { getActiveLoreCircles } from "@/systems/lone-wolf/lore-circles";

const LORE_CIRCLE_MODIFIER_NAME: Record<string, string> = {
  fire: "Circle of Fire",
  light: "Circle of Light",
  solaris: "Circle of Solaris",
  spirit: "Circle of the Spirit",
};

export interface CombatRatioCalculation {
  baseCS: number;
  modifierCS: number;
  effectiveCS: number;
  calculatedRatio: number;
  clampedRatio: number;
  finalRatio: number;
}

/**
 * Calculate all combat ratio values given current state
 */
export function calculateCombatRatio(
  baseCS: number,
  modifiers: CombatModifier[],
  enemyCS: number,
  csOverride: number | null = null,
  ratioOverride: number | null = null
): CombatRatioCalculation {
  // Sum all enabled CS modifiers
  const modifierCS = modifiers
    .filter(m => m.enabled && m.attribute === "cs")
    .reduce((sum, m) => sum + m.value, 0);

  // Calculate effective CS (with optional override)
  const effectiveCS = csOverride ?? (baseCS + modifierCS);

  // Calculate raw ratio
  const calculatedRatio = effectiveCS - enemyCS;

  // Clamp to game rules (-11 to +11)
  const clampedRatio = Math.max(-11, Math.min(11, calculatedRatio));

  // Apply ratio override if present
  const finalRatio = ratioOverride ?? clampedRatio;

  return {
    baseCS,
    modifierCS,
    effectiveCS,
    calculatedRatio,
    clampedRatio,
    finalRatio,
  };
}

/**
 * Calculate combat modifiers from character's equipped items
 */
export function getInitialCombatModifiers(character: Character): CombatModifier[] {
  const modifiers: CombatModifier[] = [];
  const equippedWeapon = character.equippedWeapon
    ? character.items.find(i => i.id === character.equippedWeapon)
    : undefined;
  const equippedWeaponType = equippedWeapon?.weaponType;

  // Get equipped weapon modifiers
  if (equippedWeapon) {
    if (equippedWeapon.modifiers) {
      equippedWeapon.modifiers.filter(m => m.attribute === "cs" || m.attribute === "ep").forEach(m => {
        modifiers.push({
          itemId: equippedWeapon.id,
          name: equippedWeapon.name,
          attribute: m.attribute as "cs" | "ep",
          value: m.value,
          enabled: true,
          source: "equipment",
        });
      });
    }
  }

  // Get equipped wearables modifiers
  Object.values(character.equipped).forEach(itemId => {
    const item = character.items.find(i => i.id === itemId);
    if (item?.modifiers) {
      item.modifiers.filter(m => m.attribute === "cs" || m.attribute === "ep").forEach(m => {
        modifiers.push({
          itemId: item.id,
          name: item.name,
          attribute: m.attribute as "cs" | "ep",
          value: m.value,
          enabled: true,
          source: "equipment",
        });
      });
    }
  });

  if (character.skills?.includes("weaponskill") && equippedWeaponType) {
    const selectedWeaponType = character.skillDetails.weaponskill?.weaponType;
    if (selectedWeaponType === equippedWeaponType) {
      modifiers.push({
        itemId: "skill-weaponskill",
        name: "Weaponskill",
        attribute: "cs",
        value: 2,
        enabled: true,
        source: "equipment",
      });
    }
  }

  if (character.skills?.includes("weaponmastery") && equippedWeaponType) {
    const masteryTypes = character.skillDetails.weaponmastery?.weaponTypes ?? [];
    if (masteryTypes.includes(equippedWeaponType)) {
      modifiers.push({
        itemId: "skill-weaponmastery",
        name: "Weaponmastery",
        attribute: "cs",
        value: 3,
        enabled: true,
        source: "equipment",
      });
    }
  }

  const activeLoreCircles = getActiveLoreCircles(character);
  activeLoreCircles.forEach(circle => {
    if (circle.csBonus > 0) {
      modifiers.push({
        itemId: `skill-lore-circle-${circle.id}-cs`,
        name: LORE_CIRCLE_MODIFIER_NAME[circle.id] ?? circle.id,
        attribute: "cs",
        value: circle.csBonus,
        enabled: true,
        source: "equipment",
      });
    }
    if (circle.epBonus > 0) {
      modifiers.push({
        itemId: `skill-lore-circle-${circle.id}-ep`,
        name: LORE_CIRCLE_MODIFIER_NAME[circle.id] ?? circle.id,
        attribute: "ep",
        value: circle.epBonus,
        enabled: true,
        source: "equipment",
      });
    }
  });

  return modifiers;
}

/**
 * Calculate total EP bonus from enabled modifiers
 */
export function calculateEpBonus(modifiers: CombatModifier[]): number {
  return modifiers
    .filter(m => m.enabled && m.attribute === "ep")
    .reduce((sum, m) => sum + m.value, 0);
}

/**
 * Create initial enemy stats based on character
 */
export function createDefaultEnemy(character: Character, modifiers: CombatModifier[]) {
  const baseCS = character.attributes.cs.base;
  const modifierCS = modifiers
    .filter(m => m.enabled && m.attribute === "cs")
    .reduce((sum, m) => sum + m.value, 0);
  const effectiveCS = baseCS + modifierCS;
  const playerEP = character.attributes.ep.current;

  return {
    name: `Enemy at §${character.pageRef}`,
    cs: effectiveCS,
    ep: playerEP,
    maxEp: playerEP,
  };
}

/**
 * Determine combat status from EP values
 */
export function determineCombatStatus(
  enemyEp: number,
  playerEp: number
): "active" | "victory" | "defeat" {
  if (enemyEp <= 0 && playerEp <= 0) {
    return "defeat"; // Both die, player loses
  }
  if (enemyEp <= 0) {
    return "victory";
  }
  if (playerEp <= 0) {
    return "defeat";
  }
  return "active";
}

/**
 * Validate character creation values
 */
export const CHARACTER_CREATION_CONSTRAINTS = {
  CS_MIN: 10,
  CS_MAX: 19,
  EP_MIN: 20,
  EP_MAX: 29,
  ROLL_MIN: 0,
  ROLL_MAX: 9,
};

export interface CharacterCreationValidation {
  isValid: boolean;
  errors: string[];
}

export function validateManualCharacterValues(
  cs: string,
  ep: string
): CharacterCreationValidation {
  const errors: string[] = [];

  const csNum = parseInt(cs);
  const epNum = parseInt(ep);

  if (cs === "" || isNaN(csNum)) {
    errors.push("Combat Skill is required");
  } else if (csNum < CHARACTER_CREATION_CONSTRAINTS.CS_MIN) {
    errors.push(`Combat Skill must be at least ${CHARACTER_CREATION_CONSTRAINTS.CS_MIN}`);
  } else if (csNum > CHARACTER_CREATION_CONSTRAINTS.CS_MAX) {
    errors.push(`Combat Skill must be at most ${CHARACTER_CREATION_CONSTRAINTS.CS_MAX}`);
  }

  if (ep === "" || isNaN(epNum)) {
    errors.push("Endurance is required");
  } else if (epNum < CHARACTER_CREATION_CONSTRAINTS.EP_MIN) {
    errors.push(`Endurance must be at least ${CHARACTER_CREATION_CONSTRAINTS.EP_MIN}`);
  } else if (epNum > CHARACTER_CREATION_CONSTRAINTS.EP_MAX) {
    errors.push(`Endurance must be at most ${CHARACTER_CREATION_CONSTRAINTS.EP_MAX}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
