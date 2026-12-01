import type { AvatarConfig } from "./types";

/**
 * Avatar options. The art is DiceBear's "Avataaars" style (design by Pablo Stanley,
 * free for personal and commercial use - see client/src/components/Avatar.tsx).
 * Each option pairs a kid-friendly label with the DiceBear value it draws.
 * The order of every list is part of the saved data: append new options at the end.
 */
export interface AvatarOption {
  name: string;
  value: string;
}
const opt = (name: string, value: string): AvatarOption => ({ name, value });

export const AVATAR_COLORS = [
  { name: "Cranberry", hex: "#d7263d" },
  { name: "Pine", hex: "#1f8a55" },
  { name: "Gold", hex: "#f2b632" },
  { name: "Ice", hex: "#3fb8e6" },
  { name: "Plum", hex: "#8a3ffc" },
  { name: "Tangerine", hex: "#f77f00" },
  { name: "Bubblegum", hex: "#ff6fae" },
  { name: "Midnight", hex: "#2f4bb0" },
] as const;

export const AVATAR_HAIR = [
  opt("Short", "shortFlat"),
  opt("Wavy", "shortWaved"),
  opt("Curly", "shortCurly"),
  opt("Buzz Cut", "theCaesar"),
  opt("Shaggy", "shaggy"),
  opt("Afro", "fro"),
  opt("Bun", "bun"),
  opt("Bob", "bob"),
  opt("Long", "straight01"),
  opt("Long Curly", "curly"),
  opt("Bangs", "miaWallace"),
  opt("Locs", "dreads"),
  opt("Big Hair", "bigHair"),
  opt("Spiky", "frizzle"),
];

export const AVATAR_HAIR_COLORS = [
  opt("Black", "2c1b18"),
  opt("Dark Brown", "4a312c"),
  opt("Brown", "724133"),
  opt("Auburn", "a55728"),
  opt("Light Brown", "b58143"),
  opt("Blonde", "d6b370"),
  opt("Platinum", "ecdcbf"),
  opt("Red", "c93305"),
  opt("Silver", "e8e1e1"),
  opt("Pink", "f59797"),
];

export const AVATAR_SKINS = [
  opt("Tone 1", "ffdbb4"),
  opt("Tone 2", "edb98a"),
  opt("Tone 3", "d08b5b"),
  opt("Tone 4", "ae5d29"),
  opt("Tone 5", "614335"),
  opt("Tone 6", "f8d25c"),
  opt("Tone 7", "fd9841"),
];

/** "santa" is always drawn red; the other hats take the player's color. "" = no hat. */
export const AVATAR_HATS = [
  opt("None", ""),
  opt("Santa Hat", "santa"),
  opt("Pom-pom Hat", "winterHat03"),
  opt("Knit Hat", "winterHat02"),
  opt("Trapper Hat", "winterHat1"),
  opt("Kitty Santa Hat", "winterHat04"),
  opt("Fedora", "hat"),
  opt("Hijab", "hijab"),
  opt("Turban", "turban"),
];

export const AVATAR_GLASSES = [
  opt("None", ""),
  opt("Round", "round"),
  opt("Reading", "prescription02"),
  opt("Square", "prescription01"),
  opt("Sunglasses", "sunglasses"),
  opt("Wayfarers", "wayfarers"),
  opt("Big Shades", "kurt"),
];

/** value = "eyes/mouth/eyebrows" */
export const AVATAR_FACES = [
  opt("Happy", "happy/smile/defaultNatural"),
  opt("Smile", "default/smile/defaultNatural"),
  opt("Wink", "wink/twinkle/defaultNatural"),
  opt("Surprised", "surprised/screamOpen/raisedExcitedNatural"),
  opt("Cool", "squint/serious/flatNatural"),
  opt("Love", "hearts/smile/raisedExcitedNatural"),
  opt("Silly", "winkWacky/tongue/upDownNatural"),
  opt("Sleepy", "closed/default/defaultNatural"),
];

export const AVATAR_OUTFITS = [
  opt("Hoodie", "hoodie"),
  opt("Sweater", "collarAndSweater"),
  opt("Reindeer Tee", "graphicShirt"),
  opt("Overalls", "overall"),
  opt("Blazer", "blazerAndSweater"),
  opt("Crew Neck", "shirtCrewNeck"),
  opt("V-Neck", "shirtVNeck"),
];

export const AVATAR_OPTION_COUNTS: Record<keyof AvatarConfig, number> = {
  hair: AVATAR_HAIR.length,
  hairColor: AVATAR_HAIR_COLORS.length,
  skin: AVATAR_SKINS.length,
  hat: AVATAR_HATS.length,
  glasses: AVATAR_GLASSES.length,
  face: AVATAR_FACES.length,
  outfit: AVATAR_OUTFITS.length,
  color: AVATAR_COLORS.length,
};

const KEYS = Object.keys(AVATAR_OPTION_COUNTS) as (keyof AvatarConfig)[];

export function randomAvatar(): AvatarConfig {
  const r = (n: number) => Math.floor(Math.random() * n);
  const out = {} as AvatarConfig;
  for (const k of KEYS) out[k] = r(AVATAR_OPTION_COUNTS[k]);
  // most random players look better without a hat or glasses covering everything
  if (Math.random() < 0.5) out.hat = 0;
  if (Math.random() < 0.6) out.glasses = 0;
  return out;
}

/** Clamp anything a client sends (or an old saved profile) to valid option indexes. */
export function sanitizeAvatar(a: Partial<AvatarConfig> | undefined): AvatarConfig {
  const out = {} as AvatarConfig;
  for (const k of KEYS) {
    const v = a?.[k];
    out[k] = Number.isInteger(v) && (v as number) >= 0 && (v as number) < AVATAR_OPTION_COUNTS[k] ? (v as number) : 0;
  }
  return out;
}
