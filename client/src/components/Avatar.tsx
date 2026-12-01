import { useId, useMemo } from "react";
import { createAvatar } from "@dicebear/core";
import * as avataaars from "@dicebear/avataaars";
import type { AvatarConfig } from "../../../shared/types";
import {
  AVATAR_COLORS, AVATAR_FACES, AVATAR_GLASSES, AVATAR_HAIR, AVATAR_HAIR_COLORS, AVATAR_HATS, AVATAR_OUTFITS, AVATAR_SKINS,
} from "../../../shared/avatar";

/**
 * Player avatar drawn with DiceBear's "Avataaars" style, entirely in the browser
 * (no network calls, no generated art to pay for). Every part is designed to fit the
 * same face, so any combination looks right.
 *
 * Art: "Avataaars" by Pablo Stanley (https://avataaars.com/), free for personal and
 * commercial use. Code: DiceBear (https://www.dicebear.com/), MIT.
 */

const SANTA_RED = "d7263d";
const pick = <T,>(list: readonly T[], i: number) => list[i] ?? list[0];

// The same few looks get drawn many times (lobby chips, team lists, game board),
// so cache the generated image per look.
const cache = new Map<string, string>();

function avatarUri(c: AvatarConfig): string {
  const key = JSON.stringify(c);
  const hit = cache.get(key);
  if (hit) return hit;
  const color = pick(AVATAR_COLORS, c.color).hex.slice(1);
  const hat = pick(AVATAR_HATS, c.hat).value;
  const glasses = pick(AVATAR_GLASSES, c.glasses).value;
  const [eyes, mouth, eyebrows] = pick(AVATAR_FACES, c.face).value.split("/");
  const outfit = pick(AVATAR_OUTFITS, c.outfit).value;
  const uri = createAvatar(avataaars, {
    seed: key,
    top: [(hat === "santa" ? "winterHat03" : hat || pick(AVATAR_HAIR, c.hair).value) as never],
    topProbability: 100,
    hairColor: [pick(AVATAR_HAIR_COLORS, c.hairColor).value],
    hatColor: [hat === "santa" ? SANTA_RED : color],
    skinColor: [pick(AVATAR_SKINS, c.skin).value],
    eyes: [eyes as never],
    mouth: [mouth as never],
    eyebrows: [eyebrows as never],
    accessories: glasses ? [glasses as never] : undefined,
    accessoriesProbability: glasses ? 100 : 0,
    accessoriesColor: ["262e33"],
    facialHairProbability: 0,
    clothing: [outfit as never],
    clothingGraphic: ["deer"],
    clothesColor: [color],
  }).toDataUri();
  cache.set(key, uri);
  return uri;
}

export function Avatar({ config, size = 64, ring, className }: { config: AvatarConfig; size?: number; ring?: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  const color = pick(AVATAR_COLORS, config.color).hex;
  const uri = useMemo(() => avatarUri(config), [config]);
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 120 120" role="img" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="100%" stopColor={color} stopOpacity="0.6" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx="60" cy="60" r="60" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect width="120" height="120" fill={`url(#${id}-bg)`} />
        {/* Avataaars art is 280x280 with the head near the top; nudge it down a touch
            so hats stay inside the circle and the shoulders fill the bottom */}
        <image href={uri} x="-2" y="6" width="124" height="124" />
      </g>
      {ring && <circle cx="60" cy="60" r="57" fill="none" stroke={ring} strokeWidth="6" />}
    </svg>
  );
}
