import { readFileSync } from "node:fs";
import path from "node:path";

export interface Answer {
  label: string;
  points: number;
  views: number;
  excess: number;
  aliases: string[];
  articles: string[];
}
export interface Question {
  id: string;
  prompt: string;
  short: string;
  answers: Answer[];
}
interface QuestionFile {
  generatedAt: string;
  method: { source: string; window: string; surveyAlpha: number; note: string };
  questions: Question[];
}

const file = path.resolve(import.meta.dirname, "..", "data", "questions.json");
export const QUESTION_DATA: QuestionFile = JSON.parse(readFileSync(file, "utf8"));
export const QUESTIONS = QUESTION_DATA.questions.filter((q) => q.answers.length >= 8);
export const DATA_NOTE = `Survey points from ${QUESTION_DATA.method.source} · ${QUESTION_DATA.method.window}`;

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Questions that feel alike. A single game deals at most one question from each
 * group, so nobody gets "Christmas movie" and "animated Christmas movie" back to back.
 */
const GROUPS: string[][] = [
  ["xmas-movie", "animated-movie", "tv-special", "movie-character", "xmas-actor", "streaming"],
  ["radio-song", "carol", "xmas-singer", "frozen-song", "instrument"],
  ["dessert", "cookie", "pie", "gingerbread-house", "baking-ingredient", "dunk", "santa-snack"],
  ["xmas-dinner", "side-dish", "winter-food", "soup", "xmas-breakfast", "movie-snack"],
  ["hot-drink", "cocoa-topping", "holiday-flavor", "holiday-smell"],
  ["red-things", "green-things", "light-colors", "white-things", "sparkles"],
  ["snow-words", "ice-words", "made-of-ice", "melts", "cold-things"],
  ["gift", "stocking-stuffer", "gift-card", "teacher-gift", "classic-toy", "console", "video-game", "wrapping"],
  ["winter-clothing", "keeps-warm", "hat", "xmas-pajamas", "ugly-sweater", "cold-body-part"],
  ["snow-activity", "winter-sport", "snowman-parts", "winter-weather"],
  ["winter-animal", "hibernate", "winter-bird"],
  ["decoration", "holiday-plant", "xmas-tradition", "snow-globe", "cozy-room"],
  ["santa", "character", "famous-elf", "naughty-list"],
  ["cold-place", "winter-trip", "nyc-xmas", "holiday-travel"],
  ["winter-holiday", "with-gifts", "new-years", "resolution"],
  ["party-game", "board-game"],
  ["xmas-candy", "candy-cane-stripes"],
  ["winter-fruit", "nut"],
];
const groupOf = new Map<string, number>();
GROUPS.forEach((ids, g) => ids.forEach((id) => groupOf.set(id, g)));

/** Picks `count` questions from an already-shuffled pool, at most one per group when possible. */
export function dealVaried(pool: Question[], count: number): Question[] {
  const picked: Question[] = [];
  const usedGroups = new Set<number>();
  for (const q of pool) {
    if (picked.length >= count) break;
    const g = groupOf.get(q.id);
    if (g !== undefined && usedGroups.has(g)) continue;
    if (g !== undefined) usedGroups.add(g);
    picked.push(q);
  }
  // not enough variety left in this pool: top up with whatever remains
  for (const q of pool) {
    if (picked.length >= count) break;
    if (!picked.includes(q)) picked.push(q);
  }
  return picked;
}
