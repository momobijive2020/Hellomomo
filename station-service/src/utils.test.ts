import { describe, it, expect } from "vitest";
import { formatFCFA, formatLitres, formatDate, estAujourdhui } from "./utils";

describe("formatFCFA", () => {
  it("formats a round number with FCFA suffix", () => {
    expect(formatFCFA(1000)).toMatch(/1[\s\u202f]000 FCFA/);
  });

  it("rounds decimal values", () => {
    expect(formatFCFA(1234.56)).toMatch(/1[\s\u202f]235 FCFA/);
  });

  it("formats zero", () => {
    expect(formatFCFA(0)).toBe("0 FCFA");
  });

  it("formats large amounts", () => {
    const result = formatFCFA(1500000);
    expect(result).toMatch(/1[\s\u202f]500[\s\u202f]000 FCFA/);
  });

  it("formats negative amounts", () => {
    const result = formatFCFA(-500);
    expect(result).toContain("500 FCFA");
  });
});

describe("formatLitres", () => {
  it("formats integer litres with L suffix", () => {
    expect(formatLitres(100)).toBe("100 L");
  });

  it("formats decimal litres with up to 1 decimal place", () => {
    expect(formatLitres(25.5)).toBe("25,5 L");
  });

  it("formats zero", () => {
    expect(formatLitres(0)).toBe("0 L");
  });

  it("rounds to 1 decimal", () => {
    const result = formatLitres(12.789);
    expect(result).toBe("12,8 L");
  });

  it("formats large values with grouping", () => {
    const result = formatLitres(20000);
    expect(result).toMatch(/20[\s\u202f]000 L/);
  });
});

describe("formatDate", () => {
  it("formats an ISO date string in French locale", () => {
    const result = formatDate("2024-03-15T14:30:00.000Z");
    expect(result).toContain("2024");
    expect(result).toMatch(/\d{2}\/\d{2}\/\d{4}/);
  });

  it("includes time in the output", () => {
    const result = formatDate("2024-06-01T09:15:00.000Z");
    expect(result).toMatch(/\d{2}:\d{2}/);
  });
});

describe("estAujourdhui", () => {
  it("returns true for today's date", () => {
    const now = new Date().toISOString();
    expect(estAujourdhui(now)).toBe(true);
  });

  it("returns false for yesterday", () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(estAujourdhui(yesterday.toISOString())).toBe(false);
  });

  it("returns false for a date far in the past", () => {
    expect(estAujourdhui("2020-01-01T00:00:00.000Z")).toBe(false);
  });

  it("returns true for a date earlier today", () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expect(estAujourdhui(today.toISOString())).toBe(true);
  });
});
