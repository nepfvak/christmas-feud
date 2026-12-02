import type { AvatarConfig } from "../../../shared/types";
import {
  AVATAR_COLORS, AVATAR_FACES, AVATAR_GLASSES, AVATAR_HAIR, AVATAR_HAIR_COLORS, AVATAR_HATS, AVATAR_OUTFITS, AVATAR_SKINS,
  randomAvatar, type AvatarOption,
} from "../../../shared/avatar";
import { Avatar } from "./Avatar";
import { Icon } from "./Icons";

const ROWS: { key: keyof AvatarConfig; label: string; options: AvatarOption[] }[] = [
  { key: "hat", label: "Hat", options: AVATAR_HATS },
  { key: "hair", label: "Hair", options: AVATAR_HAIR },
  { key: "hairColor", label: "Hair Color", options: AVATAR_HAIR_COLORS },
  { key: "skin", label: "Skin", options: AVATAR_SKINS },
  { key: "face", label: "Face", options: AVATAR_FACES },
  { key: "glasses", label: "Glasses", options: AVATAR_GLASSES },
  { key: "outfit", label: "Outfit", options: AVATAR_OUTFITS },
];

export function AvatarEditor({ value, onChange }: { value: AvatarConfig; onChange: (a: AvatarConfig) => void }) {
  const step = (key: keyof AvatarConfig, n: number, dir: number) => onChange({ ...value, [key]: (value[key] + dir + n) % n });
  return (
    <div className="avatar-editor">
      <div className="avatar-preview">
        <Avatar config={value} size={148} />
        <button type="button" className="btn-ghost dice" onClick={() => onChange(randomAvatar())} aria-label="Randomize avatar">
          <Icon name="dice" /> Surprise me
        </button>
      </div>
      <div className="avatar-rows">
        {ROWS.map((row) => {
          // hair is hidden under a hat, so say so instead of looking broken
          const hidden = (row.key === "hair" || row.key === "hairColor") && value.hat > 0;
          return (
            <div className={`avatar-row ${hidden ? "dimmed" : ""}`} key={row.key}>
              <button type="button" className="arrow" aria-label={`Previous ${row.label}`} onClick={() => step(row.key, row.options.length, -1)}><Icon name="left" size={24} /></button>
              <div className="avatar-row-text">
                <span className="avatar-row-label">{row.label}{hidden ? " (under hat)" : ""}</span>
                <span className="avatar-row-value">{row.options[value[row.key]]?.name}</span>
              </div>
              <button type="button" className="arrow" aria-label={`Next ${row.label}`} onClick={() => step(row.key, row.options.length, 1)}><Icon name="right" size={24} /></button>
            </div>
          );
        })}
        <div className="swatches" role="radiogroup" aria-label="Color">
          {AVATAR_COLORS.map((c, i) => (
            <button
              type="button"
              key={c.name}
              role="radio"
              aria-checked={value.color === i}
              aria-label={c.name}
              className={`swatch ${value.color === i ? "on" : ""}`}
              style={{ background: c.hex }}
              onClick={() => onChange({ ...value, color: i })}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
