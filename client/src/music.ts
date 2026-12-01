/**
 * Background music for the host screen (phones never load it).
 *
 * Two looping Christmas lofi tracks from Pixabay (see public/audio/music/CREDITS.txt):
 *  - "lobby": cozy, a bit louder, while people join and between games
 *  - "game":  softer bed under the board so the announcer and sound effects stay clear
 * Switching tracks crossfades. The music dips ("ducks") while the announcer speaks and
 * follows the global mute plus its own Music toggle in the host menu.
 */
import { isMuted } from "./audio";

export type Track = "lobby" | "game";
const SRC: Record<Track, string> = { lobby: "/audio/music/lobby.m4a", game: "/audio/music/game.m4a" };
const VOLUME: Record<Track, number> = { lobby: 0.4, game: 0.18 };
const DUCK = 0.35; // fraction of normal volume while the announcer talks
const FADE_MS = 1200;

let enabled = true;
try {
  enabled = localStorage.getItem("ss-music") !== "0";
} catch {}

const players = new Map<Track, HTMLAudioElement>();
let current: Track | null = null;
let ducked = false;
const fades = new Map<HTMLAudioElement, number>();

function player(t: Track) {
  let a = players.get(t);
  if (!a) {
    a = new Audio(SRC[t]);
    a.loop = true;
    a.preload = "auto";
    a.volume = 0;
    players.set(t, a);
  }
  return a;
}

function target(t: Track) {
  if (!enabled || isMuted() || t !== current) return 0;
  return VOLUME[t] * (ducked ? DUCK : 1);
}

// Fades run on a timer, not requestAnimationFrame, so they still finish (and mute still
// works) when the host window is in the background.
function fadeTo(a: HTMLAudioElement, to: number, ms = FADE_MS) {
  clearInterval(fades.get(a));
  const from = a.volume;
  const start = performance.now();
  if (to > 0 && a.paused) a.play().catch(() => armRetry());
  const tick = () => {
    const k = Math.min(1, (performance.now() - start) / ms);
    a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
    if (k >= 1) {
      clearInterval(fades.get(a));
      fades.delete(a);
      if (to === 0) a.pause();
    }
  };
  fades.set(a, window.setInterval(tick, 30));
  tick();
}

/** Browsers block autoplay until a click/keypress; retry on the next one. */
let retryArmed = false;
function armRetry() {
  if (retryArmed) return;
  retryArmed = true;
  const retry = () => {
    retryArmed = false;
    window.removeEventListener("pointerdown", retry);
    window.removeEventListener("keydown", retry);
    refresh();
  };
  window.addEventListener("pointerdown", retry, { once: true });
  window.addEventListener("keydown", retry, { once: true });
}

function refresh(ms = FADE_MS) {
  for (const t of Object.keys(SRC) as Track[]) {
    const want = target(t);
    const a = players.get(t);
    if (want > 0) fadeTo(player(t), want, ms);
    else if (a && !a.paused) fadeTo(a, 0, ms);
  }
}

/** Play a track (crossfading from the other one), or pass null to fade out. */
export function playMusic(t: Track | null) {
  if (t === current) return;
  current = t;
  refresh();
}

/** Lower the music while the announcer speaks. */
export function duckMusic(on: boolean) {
  if (on === ducked) return;
  ducked = on;
  refresh(on ? 250 : 900);
}

export function isMusicEnabled() {
  return enabled;
}
export function setMusicEnabled(v: boolean) {
  enabled = v;
  try {
    localStorage.setItem("ss-music", v ? "1" : "0");
  } catch {}
  refresh(500);
}

/** Call after the global mute changes so the music follows it. */
export function syncMusicMute() {
  refresh(300);
}
