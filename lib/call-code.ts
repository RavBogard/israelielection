import type { Side } from "./seat-sides";

/**
 * A reader's call on a vote, as it travels in a link: a letter a party in the call's own frozen order, or "0" for no
 * vote in time. The page opens it only after the reader has made a call of their own, so the letters are not words.
 */
export type Guess = "none" | Record<string, Side>;
const LETTER: Record<Side, string> = { for: "k", against: "m", out: "w" };

export const writeGuess = (units: readonly string[], g: Guess) => (g === "none" ? "0" : units.map((u) => LETTER[g[u]]).join(""));
export function readGuess(units: readonly string[], code: string | null | undefined): Guess | null {
  if (code === "0") return "none";
  if (!code || code.length !== units.length) return null;
  const sides = [...code].map((c) => (Object.keys(LETTER) as Side[]).find((s) => LETTER[s] === c));
  return sides.every(Boolean) ? Object.fromEntries(units.map((u, i) => [u, sides[i]!])) : null;
}
/** Passing takes more votes for than against. */
export const passes = (n: Record<Side, number>) => n.for > n.against;
