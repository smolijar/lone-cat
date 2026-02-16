import { describe, expect, test } from "bun:test";
import { loneWolfSystem } from "./index";

describe("loneWolfSystem.availableSkills", () => {
  test("returns Kai only for books 1-5", () => {
    const skills = loneWolfSystem.availableSkills({ id: "lw05", vol: 5 }, 0, "en");
    expect(skills).toHaveLength(10);
    expect(skills.some(skill => skill.id === "camouflage")).toBe(true);
    expect(skills.some(skill => skill.id === "huntmastery")).toBe(false);
    expect(skills.some(skill => skill.id === "grand_weaponmastery")).toBe(false);
  });

  test("returns Kai + Magnakai for books 6-12", () => {
    const skills = loneWolfSystem.availableSkills({ id: "lw06", vol: 6 }, 0, "en");
    expect(skills).toHaveLength(20);
    expect(skills.some(skill => skill.id === "camouflage")).toBe(true);
    expect(skills.some(skill => skill.id === "huntmastery")).toBe(true);
    expect(skills.some(skill => skill.id === "grand_weaponmastery")).toBe(false);
  });

  test("returns all tiers for books 13+", () => {
    const skills = loneWolfSystem.availableSkills({ id: "lw13", vol: 13 }, 0, "en");
    expect(skills).toHaveLength(30);
    expect(skills.some(skill => skill.id === "camouflage")).toBe(true);
    expect(skills.some(skill => skill.id === "huntmastery")).toBe(true);
    expect(skills.some(skill => skill.id === "grand_weaponmastery")).toBe(true);
  });

  test("includes Grand Master at the boundary (book 12 vs 13)", () => {
    const book12 = loneWolfSystem.availableSkills({ id: "lw12", vol: 12 }, 0, "en");
    const book13 = loneWolfSystem.availableSkills({ id: "lw13", vol: 13 }, 0, "en");

    expect(book12).toHaveLength(20);
    expect(book12.some(skill => skill.id === "grand_weaponmastery")).toBe(false);

    expect(book13).toHaveLength(30);
    expect(book13.some(skill => skill.id === "grand_weaponmastery")).toBe(true);
  });

  test("keeps locale skill IDs and order aligned", () => {
    const enIds = loneWolfSystem.getSkills("en").map(skill => skill.id);
    const csIds = loneWolfSystem.getSkills("cs").map(skill => skill.id);

    expect(csIds).toEqual(enIds);
  });
});
