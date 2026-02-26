import { describe, expect, test } from "bun:test";
import { getDisciplineLimit, getLevelName, getMaxLevelForBook } from "./progression";

describe("Lone Wolf progression helpers", () => {
  test("caps level by current book", () => {
    expect(getMaxLevelForBook(1)).toBe(0);
    expect(getMaxLevelForBook(6)).toBe(5);
    expect(getMaxLevelForBook(13)).toBe(12);
  });

  test("applies Kai discipline progression", () => {
    expect(getDisciplineLimit(1, 0, 10)).toBe(5);
    expect(getDisciplineLimit(5, 4, 10)).toBe(9);
    expect(getDisciplineLimit(6, 5, 20)).toBe(13);
  });

  test("applies Magnakai discipline progression", () => {
    expect(getDisciplineLimit(6, 5, 20)).toBe(13);
    expect(getDisciplineLimit(12, 11, 20)).toBe(19);
    expect(getDisciplineLimit(13, 12, 30)).toBe(24);
  });

  test("applies Grand Master discipline progression", () => {
    expect(getDisciplineLimit(13, 12, 30)).toBe(24);
    expect(getDisciplineLimit(20, 19, 30)).toBe(30);
  });

  test("uses official Czech Magnakai rank names", () => {
    expect(getLevelName(6, 5, "cs")).toBe("Vyšší mistr Kai");
    expect(getLevelName(8, 7, "cs")).toBe("Patron Kai");
    expect(getLevelName(12, 11, "cs")).toBe("Arcimistr Kai");
  });
});
