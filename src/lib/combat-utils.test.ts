import { test, expect, describe } from "bun:test";
import type { Character, Item } from "@/char";
import type { CombatModifier } from "@/types/combat";
import { WeaponType, WearableType } from "@/systems/lone-wolf";
import {
  calculateCombatRatio,
  getInitialCombatModifiers,
  calculateEpBonus,
  createDefaultEnemy,
  determineCombatStatus,
  validateManualCharacterValues,
  CHARACTER_CREATION_CONSTRAINTS,
} from "./combat-utils";

describe("calculateCombatRatio", () => {
  test("calculates basic ratio without modifiers", () => {
    const result = calculateCombatRatio(15, [], 12);
    expect(result.baseCS).toBe(15);
    expect(result.modifierCS).toBe(0);
    expect(result.effectiveCS).toBe(15);
    expect(result.calculatedRatio).toBe(3);
    expect(result.clampedRatio).toBe(3);
    expect(result.finalRatio).toBe(3);
  });

  test("includes enabled modifiers", () => {
    const modifiers: CombatModifier[] = [
      { itemId: "sword", name: "Sword", attribute: "cs", value: 2, enabled: true, source: "equipment" },
      { itemId: "helm", name: "Helm", attribute: "cs", value: 1, enabled: true, source: "equipment" },
    ];
    const result = calculateCombatRatio(15, modifiers, 12);
    expect(result.modifierCS).toBe(3);
    expect(result.effectiveCS).toBe(18);
    expect(result.calculatedRatio).toBe(6);
  });

  test("ignores disabled modifiers", () => {
    const modifiers: CombatModifier[] = [
      { itemId: "sword", name: "Sword", attribute: "cs", value: 2, enabled: true, source: "equipment" },
      { itemId: "helm", name: "Helm", attribute: "cs", value: 1, enabled: false, source: "equipment" },
    ];
    const result = calculateCombatRatio(15, modifiers, 12);
    expect(result.modifierCS).toBe(2);
    expect(result.effectiveCS).toBe(17);
  });

  test("ignores EP modifiers", () => {
    const modifiers: CombatModifier[] = [
      { itemId: "armor", name: "Armor", attribute: "ep", value: 5, enabled: true, source: "equipment" },
    ];
    const result = calculateCombatRatio(15, modifiers, 12);
    expect(result.modifierCS).toBe(0);
  });

  test("clamps ratio to -11", () => {
    const result = calculateCombatRatio(5, [], 20);
    expect(result.calculatedRatio).toBe(-15);
    expect(result.clampedRatio).toBe(-11);
    expect(result.finalRatio).toBe(-11);
  });

  test("clamps ratio to +11", () => {
    const result = calculateCombatRatio(25, [], 10);
    expect(result.calculatedRatio).toBe(15);
    expect(result.clampedRatio).toBe(11);
    expect(result.finalRatio).toBe(11);
  });

  test("applies CS override", () => {
    const result = calculateCombatRatio(15, [], 12, 20, null);
    expect(result.effectiveCS).toBe(20);
    expect(result.calculatedRatio).toBe(8);
  });

  test("applies ratio override", () => {
    const result = calculateCombatRatio(15, [], 12, null, 5);
    expect(result.calculatedRatio).toBe(3);
    expect(result.clampedRatio).toBe(3);
    expect(result.finalRatio).toBe(5);
  });

  test("handles negative ratios", () => {
    const result = calculateCombatRatio(10, [], 15);
    expect(result.calculatedRatio).toBe(-5);
    expect(result.clampedRatio).toBe(-5);
  });
});

describe("getInitialCombatModifiers", () => {
  function createTestCharacter(items: Item[], equippedWeapon: string | null, equipped: Record<string, string>): Character {
    return {
      id: "test",
      name: "Test",
      attributes: { cs: { base: 15 }, ep: { base: 25, current: 25 }, rn: { base: 0 } },
      book: { series: "lw", vol: 1 },
      pageRef: 1,
      createdAt: Date.now(),
      items,
      inventory: { backpack: [], special: [], weapons: [] },
      equipped,
      equippedWeapon,
      combatLog: [],
    };
  }

  test("returns empty array when no equipment", () => {
    const character = createTestCharacter([], null, {});
    expect(getInitialCombatModifiers(character)).toEqual([]);
  });

  test("includes weapon CS modifier", () => {
    const items: Item[] = [
      {
        id: "sword-1",
        name: "Sword",
        type: "weapon",
        weaponType: WeaponType.Sword,
        modifiers: [{ attribute: "cs", value: 2 }],
      },
    ];
    const character = createTestCharacter(items, "sword-1", {});
    const modifiers = getInitialCombatModifiers(character);
    
    expect(modifiers).toHaveLength(1);
    expect(modifiers[0]).toMatchObject({
      itemId: "sword-1",
      name: "Sword",
      attribute: "cs",
      value: 2,
      enabled: true,
      source: "equipment",
    });
  });

  test("includes wearable EP modifier", () => {
    const items: Item[] = [
      {
        id: "armor-1",
        name: "Chain Mail",
        type: "wearable",
        wearableType: WearableType.Chest,
        modifiers: [{ attribute: "ep", value: 5 }],
      },
    ];
    const character = createTestCharacter(items, null, { [WearableType.Chest]: "armor-1" });
    const modifiers = getInitialCombatModifiers(character);
    
    expect(modifiers).toHaveLength(1);
    expect(modifiers[0]).toMatchObject({
      attribute: "ep",
      value: 5,
    });
  });

  test("includes multiple items", () => {
    const items: Item[] = [
      {
        id: "sword-1",
        name: "Sword",
        type: "weapon",
        weaponType: WeaponType.Sword,
        modifiers: [{ attribute: "cs", value: 2 }],
      },
      {
        id: "helm-1",
        name: "Helmet",
        type: "wearable",
        wearableType: WearableType.Head,
        modifiers: [{ attribute: "cs", value: 1 }],
      },
    ];
    const character = createTestCharacter(items, "sword-1", { [WearableType.Head]: "helm-1" });
    const modifiers = getInitialCombatModifiers(character);
    
    expect(modifiers).toHaveLength(2);
  });

  test("filters out non-combat attributes (RN)", () => {
    const items: Item[] = [
      {
        id: "luckstone",
        name: "Luckstone",
        type: "misc",
        modifiers: [{ attribute: "rn", value: 1 }],
      },
    ];
    const character = createTestCharacter(items, null, {});
    const modifiers = getInitialCombatModifiers(character);
    
    expect(modifiers).toHaveLength(0);
  });
});

describe("calculateEpBonus", () => {
  test("returns 0 for empty modifiers", () => {
    expect(calculateEpBonus([])).toBe(0);
  });

  test("sums enabled EP modifiers", () => {
    const modifiers: CombatModifier[] = [
      { itemId: "armor", name: "Armor", attribute: "ep", value: 5, enabled: true, source: "equipment" },
      { itemId: "ring", name: "Ring", attribute: "ep", value: 2, enabled: true, source: "equipment" },
    ];
    expect(calculateEpBonus(modifiers)).toBe(7);
  });

  test("ignores disabled modifiers", () => {
    const modifiers: CombatModifier[] = [
      { itemId: "armor", name: "Armor", attribute: "ep", value: 5, enabled: true, source: "equipment" },
      { itemId: "ring", name: "Ring", attribute: "ep", value: 2, enabled: false, source: "equipment" },
    ];
    expect(calculateEpBonus(modifiers)).toBe(5);
  });

  test("ignores CS modifiers", () => {
    const modifiers: CombatModifier[] = [
      { itemId: "sword", name: "Sword", attribute: "cs", value: 2, enabled: true, source: "equipment" },
      { itemId: "armor", name: "Armor", attribute: "ep", value: 5, enabled: true, source: "equipment" },
    ];
    expect(calculateEpBonus(modifiers)).toBe(5);
  });
});

describe("createDefaultEnemy", () => {
  function createTestCharacter(): Character {
    return {
      id: "test",
      name: "Test",
      attributes: { cs: { base: 15 }, ep: { base: 25, current: 20 }, rn: { base: 0 } },
      book: { series: "lw", vol: 1 },
      pageRef: 42,
      createdAt: Date.now(),
      items: [],
      inventory: { backpack: [], special: [], weapons: [] },
      equipped: {},
      equippedWeapon: null,
      combatLog: [],
    };
  }

  test("creates enemy with default stats matching player", () => {
    const character = createTestCharacter();
    const modifiers: CombatModifier[] = [];
    const enemy = createDefaultEnemy(character, modifiers);

    expect(enemy.name).toBe("Enemy at §42");
    expect(enemy.cs).toBe(15);
    expect(enemy.ep).toBe(20);
    expect(enemy.maxEp).toBe(20);
  });

  test("includes modifiers in enemy CS", () => {
    const character = createTestCharacter();
    const modifiers: CombatModifier[] = [
      { itemId: "sword", name: "Sword", attribute: "cs", value: 3, enabled: true, source: "equipment" },
    ];
    const enemy = createDefaultEnemy(character, modifiers);

    expect(enemy.cs).toBe(18); // 15 + 3
  });
});

describe("determineCombatStatus", () => {
  test("returns active when both alive", () => {
    expect(determineCombatStatus(10, 15)).toBe("active");
  });

  test("returns victory when enemy dead and player alive", () => {
    expect(determineCombatStatus(0, 15)).toBe("victory");
  });

  test("returns defeat when player dead and enemy alive", () => {
    expect(determineCombatStatus(10, 0)).toBe("defeat");
  });

  test("returns defeat when both dead", () => {
    expect(determineCombatStatus(0, 0)).toBe("defeat");
  });

  test("handles negative EP as dead", () => {
    expect(determineCombatStatus(-5, 10)).toBe("victory");
    expect(determineCombatStatus(10, -5)).toBe("defeat");
  });
});

describe("validateManualCharacterValues", () => {
  test("validates correct values", () => {
    const result = validateManualCharacterValues("15", "25");
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test("rejects empty CS", () => {
    const result = validateManualCharacterValues("", "25");
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain("Combat Skill is required");
  });

  test("rejects empty EP", () => {
    const result = validateManualCharacterValues("15", "");
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain("Endurance is required");
  });

  test("rejects CS below minimum", () => {
    const result = validateManualCharacterValues("9", "25");
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.includes("at least 10"))).toBe(true);
  });

  test("rejects CS above maximum", () => {
    const result = validateManualCharacterValues("20", "25");
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.includes("at most 19"))).toBe(true);
  });

  test("rejects EP below minimum", () => {
    const result = validateManualCharacterValues("15", "19");
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.includes("at least 20"))).toBe(true);
  });

  test("rejects EP above maximum", () => {
    const result = validateManualCharacterValues("15", "30");
    expect(result.isValid).toBe(false);
    expect(result.errors.some(e => e.includes("at most 29"))).toBe(true);
  });

  test("accepts values at boundaries", () => {
    expect(validateManualCharacterValues("10", "20").isValid).toBe(true);
    expect(validateManualCharacterValues("19", "29").isValid).toBe(true);
  });

  test("handles non-numeric input", () => {
    const result = validateManualCharacterValues("abc", "xyz");
    expect(result.isValid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  test("collects multiple errors", () => {
    const result = validateManualCharacterValues("", "");
    expect(result.isValid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(2);
  });
});

describe("CHARACTER_CREATION_CONSTRAINTS", () => {
  test("has correct CS bounds", () => {
    expect(CHARACTER_CREATION_CONSTRAINTS.CS_MIN).toBe(10);
    expect(CHARACTER_CREATION_CONSTRAINTS.CS_MAX).toBe(19);
  });

  test("has correct EP bounds", () => {
    expect(CHARACTER_CREATION_CONSTRAINTS.EP_MIN).toBe(20);
    expect(CHARACTER_CREATION_CONSTRAINTS.EP_MAX).toBe(29);
  });

  test("has correct roll bounds", () => {
    expect(CHARACTER_CREATION_CONSTRAINTS.ROLL_MIN).toBe(0);
    expect(CHARACTER_CREATION_CONSTRAINTS.ROLL_MAX).toBe(9);
  });
});
