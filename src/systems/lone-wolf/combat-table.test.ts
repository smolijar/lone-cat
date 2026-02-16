import { test, expect, describe } from "bun:test";
import { getCombatResult, COMBAT_TABLE } from "./combat-table";

describe("getCombatResult", () => {
  test("returns correct result for ratio +10, roll 9", () => {
    const result = getCombatResult(10, 9);
    expect(result).toEqual({ enemyDamage: 6, playerDamage: 0 });
  });

  test("returns correct result for ratio -10, roll 0", () => {
    const result = getCombatResult(-10, 0);
    expect(result).toEqual({ enemyDamage: 0, playerDamage: 11 });
  });

  test("returns correct result for ratio 0, roll 5", () => {
    const result = getCombatResult(0, 5);
    expect(result).toEqual({ enemyDamage: 3, playerDamage: 3 });
  });

  test("clamps ratio above +10 to +10", () => {
    const result1 = getCombatResult(15, 5);
    const result2 = getCombatResult(10, 5);
    expect(result1).toEqual(result2);
    expect(result1).toEqual({ enemyDamage: 6, playerDamage: 0 });
  });

  test("clamps ratio below -10 to -10", () => {
    const result1 = getCombatResult(-15, 5);
    const result2 = getCombatResult(-10, 5);
    expect(result1).toEqual(result2);
    expect(result1).toEqual({ enemyDamage: 0, playerDamage: 13 });
  });

  test("handles all valid dice rolls (0-9)", () => {
    for (let roll = 0; roll <= 9; roll++) {
      const result = getCombatResult(0, roll);
      expect(result.enemyDamage).toBeGreaterThanOrEqual(0);
      expect(result.playerDamage).toBeGreaterThanOrEqual(0);
    }
  });

  test("handles all valid ratios (-10 to +10)", () => {
    for (let ratio = -10; ratio <= 10; ratio++) {
      const result = getCombatResult(ratio, 5);
      expect(result.enemyDamage).toBeGreaterThanOrEqual(0);
      expect(result.playerDamage).toBeGreaterThanOrEqual(0);
    }
  });

  test("player advantage increases enemy damage", () => {
    // At ratio +5, enemy should take more damage than at ratio 0
    const neutralResult = getCombatResult(0, 5);
    const advantageResult = getCombatResult(5, 5);
    expect(advantageResult.enemyDamage).toBeGreaterThanOrEqual(neutralResult.enemyDamage);
  });

  test("enemy advantage increases player damage", () => {
    // At ratio -5, player should take more damage than at ratio 0
    const neutralResult = getCombatResult(0, 5);
    const disadvantageResult = getCombatResult(-5, 5);
    expect(disadvantageResult.playerDamage).toBeGreaterThanOrEqual(neutralResult.playerDamage);
  });

  test("higher rolls generally favor enemy", () => {
    // At equal ratio, higher rolls should be worse for player
    const lowRoll = getCombatResult(0, 0);
    const highRoll = getCombatResult(0, 9);
    expect(highRoll.playerDamage).toBeGreaterThanOrEqual(lowRoll.playerDamage);
  });

  test("returns zero damage when invalid roll", () => {
    const result = getCombatResult(0, 10); // Invalid roll
    expect(result).toEqual({ enemyDamage: 0, playerDamage: 0 });
  });

  test("specific known results from Lone Wolf rulebook", () => {
    // Sample known values from the official table
    expect(getCombatResult(-9, 0)).toEqual({ enemyDamage: 1, playerDamage: 10 });
    expect(getCombatResult(-1, 0)).toEqual({ enemyDamage: 5, playerDamage: 2 });
    expect(getCombatResult(1, 0)).toEqual({ enemyDamage: 6, playerDamage: 0 });
    expect(getCombatResult(5, 5)).toEqual({ enemyDamage: 5, playerDamage: 0 });
  });
});

describe("COMBAT_TABLE structure", () => {
  test("has 21 ratio rows (-10 to +10)", () => {
    expect(COMBAT_TABLE).toHaveLength(21);
  });

  test("each row has 10 dice outcomes (0-9)", () => {
    COMBAT_TABLE.forEach((row, index) => {
      expect(row).toHaveLength(10);
    });
  });

  test("each outcome has [enemyDamage, playerDamage] format", () => {
    COMBAT_TABLE.forEach((row) => {
      row.forEach((outcome) => {
        expect(outcome).toHaveLength(2);
        expect(typeof outcome[0]).toBe("number");
        expect(typeof outcome[1]).toBe("number");
      });
    });
  });

  test("all damage values are non-negative", () => {
    COMBAT_TABLE.forEach((row) => {
      row.forEach(([enemyDmg, playerDmg]) => {
        expect(enemyDmg).toBeGreaterThanOrEqual(0);
        expect(playerDmg).toBeGreaterThanOrEqual(0);
      });
    });
  });

  test("max enemy damage is 6", () => {
    const maxEnemyDamage = COMBAT_TABLE.flat().reduce((max, [enemyDmg]) => Math.max(max, enemyDmg), 0);
    expect(maxEnemyDamage).toBe(6);
  });

  test("max player damage is 15", () => {
    const maxPlayerDamage = COMBAT_TABLE.flat().reduce((max, [, playerDmg]) => Math.max(max, playerDmg), 0);
    expect(maxPlayerDamage).toBe(15);
  });

  test("at maximum advantage (+10), player takes no damage", () => {
    const row = COMBAT_TABLE[20]; // Index 20 = ratio +10
    if (!row) throw new Error("Row not found");
    row.forEach(([, playerDmg]) => {
      expect(playerDmg).toBe(0);
    });
  });

  test("at maximum disadvantage (-10), enemy takes minimal damage", () => {
    const row = COMBAT_TABLE[0]; // Index 0 = ratio -10
    if (!row) throw new Error("Row not found");
    row.forEach(([enemyDmg]) => {
      expect(enemyDmg).toBeLessThanOrEqual(1);
    });
  });
});
