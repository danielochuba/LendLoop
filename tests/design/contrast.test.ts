import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Guards the brand palette: every text/background pair the UI uses must meet
// WCAG 2.2 AA (4.5:1 for normal text). Values are read from the real token file.
const css = readFileSync("src/styles/tokens.css", "utf8");

function token(name: string): string {
  const match = css.match(new RegExp(`--ll-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match) throw new Error(`Missing token --ll-${name}`);
  return match[1];
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
  );
  const [r, g, b] = channels.map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const AA = 4.5;

const PAIRS: Array<[text: string, background: string]> = [
  ["navy", "paper"],
  ["navy", "white"],
  ["indigo", "paper"],
  ["white", "indigo"],
  ["navy", "lavender"],
  ["indigo", "lavender"],
  ["navy", "cream"],
  ["paper", "navy"],
  ["paper", "slate"],
  ["muted-ink", "paper"],
  ["status-available", "paper"],
  ["status-pending", "paper"],
  ["status-danger", "paper"],
  ["status-neutral", "paper"],
];

describe("brand palette contrast", () => {
  it.each(PAIRS)("%s text on %s meets WCAG AA", (text, background) => {
    expect(contrast(token(text), token(background))).toBeGreaterThanOrEqual(AA);
  });
});
