import { test, expect, describe } from "bun:test";
import type { Character } from "@/char";
import { WeaponType, WearableType } from "@/systems/lone-wolf";
import {
  calculateAttributeModifier,
  getEquippedModifiers,
  calculateEpChangeOnEquip,
  calculateEpChangeOnUnequip,
  calculateEffectiveMaxEp,
  calculateEffectiveCs,
  calculateEpPercentage,
  isItemEquipped,
} from "./character-utils";

// Helper to create a test character
function createTestCharacter(overrides?: Partial<Character>): Character {
  return {
    id: "test-char-1",
    name: "Test Character",
    attributes: {
      cs: { base: 15 },
      ep: { base: 25, current: 25 },
      rn: { base: 0 },
    },
    book: { series: "lw", vol: 1 },
    pageRef: 1,
    createdAt: Date.now(),
    items: [],
    inventory: { backpack: [], special: [], weapons: [] },
    equipped: {},
    equippedWeapon: null,
    combatLog: [],
    ...overrides,
  };
}

describe("calculateAttributeModifier", () => {
  test("returns 0 when no items equipped", () => {
    const character = createTestCharacter();
    expect(calculateAttributeModifier(character, "cs")).toBe(0);
    expect(calculateAttributeModifier(character, "ep")).toBe(0);
  });

  test("calculates CS modifier from equipped weapon", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "sword-1",
          name: "Magic Sword",
          type: "weapon",
          weaponType: WeaponType.Sword,
          modifiers: [{ attribute: "cs", value: 2 }],
        },
      ],
      equippedWeapon: "sword-1",
    });
    expect(calculateAttributeModifier(character, "cs")).toBe(2);
  });

  test("calculates EP modifier from equipped wearable", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "armor-1",
          name: "Chain Mail",
          type: "wearable",
          wearableType: WearableType.Chest,
          modifiers: [{ attribute: "ep", value: 5 }],
        },
      ],
      equipped: { [WearableType.Chest]: "armor-1" },
    });
    expect(calculateAttributeModifier(character, "ep")).toBe(5);
  });

  test("stacks multiple modifiers from different items", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "sword-1",
          name: "Magic Sword",
          type: "weapon",
          weaponType: WeaponType.Sword,
          modifiers: [{ attribute: "cs", value: 2 }],
        },
        {
          id: "helm-1",
          name: "Helmet of Power",
          type: "wearable",
          wearableType: WearableType.Head,
          modifiers: [{ attribute: "cs", value: 1 }],
        },
      ],
      equippedWeapon: "sword-1",
      equipped: { [WearableType.Head]: "helm-1" },
    });
    expect(calculateAttributeModifier(character, "cs")).toBe(3);
  });

  test("handles negative modifiers", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "cursed-1",
          name: "Cursed Blade",
          type: "weapon",
          weaponType: WeaponType.Sword,
          modifiers: [{ attribute: "cs", value: -1 }],
        },
      ],
      equippedWeapon: "cursed-1",
    });
    expect(calculateAttributeModifier(character, "cs")).toBe(-1);
  });
});

describe("getEquippedModifiers", () => {
  test("returns empty array when no items equipped", () => {
    const character = createTestCharacter();
    expect(getEquippedModifiers(character, "cs")).toEqual([]);
  });

  test("returns modifier details with item names", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "sword-1",
          name: "Sommerswerd",
          type: "weapon",
          weaponType: WeaponType.Sword,
          modifiers: [{ attribute: "cs", value: 10 }],
        },
      ],
      equippedWeapon: "sword-1",
    });
    const modifiers = getEquippedModifiers(character, "cs");
    expect(modifiers).toEqual([{ itemName: "Sommerswerd", value: 10 }]);
  });

  test("returns multiple modifiers from different items", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "sword-1",
          name: "Sommerswerd",
          type: "weapon",
          weaponType: WeaponType.Sword,
          modifiers: [{ attribute: "cs", value: 10 }],
        },
        {
          id: "helm-1",
          name: "Helmet",
          type: "wearable",
          wearableType: WearableType.Head,
          modifiers: [{ attribute: "cs", value: 1 }],
        },
      ],
      equippedWeapon: "sword-1",
      equipped: { [WearableType.Head]: "helm-1" },
    });
    const modifiers = getEquippedModifiers(character, "cs");
    expect(modifiers).toHaveLength(2);
    expect(modifiers).toContainEqual({ itemName: "Sommerswerd", value: 10 });
    expect(modifiers).toContainEqual({ itemName: "Helmet", value: 1 });
  });
});

describe("calculateEpChangeOnEquip", () => {
  test("returns 0 change when item has no EP modifier", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "sword-1",
          name: "Sword",
          type: "weapon",
          weaponType: WeaponType.Sword,
          modifiers: [{ attribute: "cs", value: 2 }],
        },
      ],
    });
    const result = calculateEpChangeOnEquip(character, "sword-1");
    expect(result.epChange).toBe(0);
    expect(result.newEp).toBe(25);
  });

  test("returns positive change when equipping item with EP bonus", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "armor-1",
          name: "Chain Mail",
          type: "wearable",
          wearableType: WearableType.Chest,
          modifiers: [{ attribute: "ep", value: 5 }],
        },
      ],
    });
    const result = calculateEpChangeOnEquip(character, "armor-1");
    expect(result.epChange).toBe(5);
    expect(result.newEp).toBe(30);
  });

  test("calculates difference when replacing equipped item", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "armor-old",
          name: "Leather Armor",
          type: "wearable",
          wearableType: WearableType.Chest,
          modifiers: [{ attribute: "ep", value: 2 }],
        },
        {
          id: "armor-new",
          name: "Chain Mail",
          type: "wearable",
          wearableType: WearableType.Chest,
          modifiers: [{ attribute: "ep", value: 5 }],
        },
      ],
      equipped: { [WearableType.Chest]: "armor-old" },
      attributes: {
        cs: { base: 15 },
        ep: { base: 25, current: 27 }, // 25 + 2 from old armor
        rn: { base: 0 },
      },
    });
    const result = calculateEpChangeOnEquip(character, "armor-new");
    expect(result.epChange).toBe(3); // 5 - 2
    expect(result.newEp).toBe(30); // 27 + 3
  });

  test("handles downgrade (negative change)", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "armor-old",
          name: "Chain Mail",
          type: "wearable",
          wearableType: WearableType.Chest,
          modifiers: [{ attribute: "ep", value: 5 }],
        },
        {
          id: "armor-new",
          name: "Leather Armor",
          type: "wearable",
          wearableType: WearableType.Chest,
          modifiers: [{ attribute: "ep", value: 2 }],
        },
      ],
      equipped: { [WearableType.Chest]: "armor-old" },
      attributes: {
        cs: { base: 15 },
        ep: { base: 25, current: 30 }, // 25 + 5 from old armor
        rn: { base: 0 },
      },
    });
    const result = calculateEpChangeOnEquip(character, "armor-new");
    expect(result.epChange).toBe(-3); // 2 - 5
    expect(result.newEp).toBe(27); // 30 - 3
  });
});

describe("calculateEpChangeOnUnequip", () => {
  test("returns 0 when item has no EP modifier", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "sword-1",
          name: "Sword",
          type: "weapon",
          weaponType: WeaponType.Sword,
        },
      ],
    });
    const result = calculateEpChangeOnUnequip(character, "sword-1");
    expect(result.epChange).toBe(0);
  });

  test("decreases EP when unequipping item with EP bonus", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "armor-1",
          name: "Chain Mail",
          type: "wearable",
          wearableType: WearableType.Chest,
          modifiers: [{ attribute: "ep", value: 5 }],
        },
      ],
      attributes: {
        cs: { base: 15 },
        ep: { base: 25, current: 30 },
        rn: { base: 0 },
      },
    });
    const result = calculateEpChangeOnUnequip(character, "armor-1");
    expect(result.epChange).toBe(-5);
    expect(result.newEp).toBe(25);
  });

  test("clamps to 0 minimum", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "armor-1",
          name: "Chain Mail",
          type: "wearable",
          wearableType: WearableType.Chest,
          modifiers: [{ attribute: "ep", value: 10 }],
        },
      ],
      attributes: {
        cs: { base: 15 },
        ep: { base: 25, current: 5 }, // Less than modifier
        rn: { base: 0 },
      },
    });
    const result = calculateEpChangeOnUnequip(character, "armor-1");
    expect(result.newEp).toBe(0);
  });
});

describe("calculateEffectiveMaxEp", () => {
  test("returns base EP when no equipment", () => {
    const character = createTestCharacter();
    expect(calculateEffectiveMaxEp(character)).toBe(25);
  });

  test("adds EP modifier from equipment", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "armor-1",
          name: "Chain Mail",
          type: "wearable",
          wearableType: WearableType.Chest,
          modifiers: [{ attribute: "ep", value: 5 }],
        },
      ],
      equipped: { [WearableType.Chest]: "armor-1" },
    });
    expect(calculateEffectiveMaxEp(character)).toBe(30);
  });
});

describe("calculateEffectiveCs", () => {
  test("returns base CS when no equipment", () => {
    const character = createTestCharacter();
    expect(calculateEffectiveCs(character)).toBe(15);
  });

  test("adds CS modifier from equipment", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "sword-1",
          name: "Magic Sword",
          type: "weapon",
          weaponType: WeaponType.Sword,
          modifiers: [{ attribute: "cs", value: 2 }],
        },
      ],
      equippedWeapon: "sword-1",
    });
    expect(calculateEffectiveCs(character)).toBe(17);
  });
});

describe("calculateEpPercentage", () => {
  test("returns 100 when at full health", () => {
    const character = createTestCharacter();
    expect(calculateEpPercentage(character)).toBe(100);
  });

  test("returns 50 when at half health", () => {
    const character = createTestCharacter({
      attributes: {
        cs: { base: 15 },
        ep: { base: 20, current: 10 },
        rn: { base: 0 },
      },
    });
    expect(calculateEpPercentage(character)).toBe(50);
  });

  test("accounts for equipment in max EP", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "armor-1",
          name: "Chain Mail",
          type: "wearable",
          wearableType: WearableType.Chest,
          modifiers: [{ attribute: "ep", value: 5 }],
        },
      ],
      equipped: { [WearableType.Chest]: "armor-1" },
      attributes: {
        cs: { base: 15 },
        ep: { base: 20, current: 25 },
        rn: { base: 0 },
      },
    });
    // Max is 25 (20 + 5), current is 25, so 100%
    expect(calculateEpPercentage(character)).toBe(100);
  });

  test("rounds percentage", () => {
    const character = createTestCharacter({
      attributes: {
        cs: { base: 15 },
        ep: { base: 30, current: 20 },
        rn: { base: 0 },
      },
    });
    // 20/30 = 66.666... should round to 67
    expect(calculateEpPercentage(character)).toBe(67);
  });
});

describe("isItemEquipped", () => {
  test("returns false when item not equipped", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "sword-1",
          name: "Sword",
          type: "weapon",
          weaponType: WeaponType.Sword,
        },
      ],
    });
    expect(isItemEquipped(character, "sword-1")).toBe(false);
  });

  test("returns true when weapon is equipped", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "sword-1",
          name: "Sword",
          type: "weapon",
          weaponType: WeaponType.Sword,
        },
      ],
      equippedWeapon: "sword-1",
    });
    expect(isItemEquipped(character, "sword-1")).toBe(true);
  });

  test("returns true when wearable is equipped", () => {
    const character = createTestCharacter({
      items: [
        {
          id: "armor-1",
          name: "Chain Mail",
          type: "wearable",
          wearableType: WearableType.Chest,
        },
      ],
      equipped: { [WearableType.Chest]: "armor-1" },
    });
    expect(isItemEquipped(character, "armor-1")).toBe(true);
  });

  test("returns false for non-existent item", () => {
    const character = createTestCharacter();
    expect(isItemEquipped(character, "non-existent")).toBe(false);
  });
});
