import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import type { CreateResult, GameSnapshot, HostAction, HostSecret, PublicPlayer, TeamId } from "../../../shared/types";
import { emitAck, hostSession, resetGameState, serverNow, socket, takeNewEvents, useGame } from "../socket";
import { isMuted, setMuted, unlockAudio } from "../audio";
import { announce, playSfx, preloadClips, type Step, type VoiceId } from "../clips";
import { isMusicEnabled, playMusic, setMusicEnabled, syncMusicMute } from "../music";
import { Avatar } from "../components/Avatar";
import { Board, Confetti, FlipNumber, FlipText, Logo, Marquee, PlayerChip, Snow, StrikeFlash, StrikeRow, TimerRing, secondsLeft } from "../components/ui";
import { Icon } from "../components/Icons";

const act = (a: HostAction) => socket.emit("host:action", a);
const voicePref = () => {
  try {
    return localStorage.getItem("ss-voice") !== "0";
  } catch {
    return true;
  }
};

// ---------------------------------------------------------------- session

function useHostSession() {
  useEffect(() => {
    let cancelled = false;
    const connect = async () => {
      const s = hostSession.get();
      if (s) {
        const ok = await emitAck<boolean>("host:resume", s);
        if (ok || cancelled) return;
      }
      const r = await emitAck<CreateResult>("host:create");
      if (!cancelled) hostSession.set({ code: r.code, hostToken: r.hostToken });
    };
    if (socket.connected) connect();
    socket.on("connect", connect);
    return () => {
      cancelled = true;
      socket.off("connect", connect);
    };
  }, []);
}

export function newRoom() {
  hostSession.set(null);
  resetGameState();
  window.location.reload();
}

function useJoinUrl(code: string | undefined) {
  const [base, setBase] = useState(window.location.origin);
  useEffect(() => {
    if (!["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) return;
    fetch("/api/info")
      .then((r) => r.json())
      .then((d: { lanIps: string[] }) => {
        const ip = d.lanIps.find((x) => x.startsWith("192.168.") || x.startsWith("10.")) ?? d.lanIps[0];
        if (ip) setBase(`${window.location.protocol}//${ip}${window.location.port ? ":" + window.location.port : ""}`);
      })
      .catch(() => {});
  }, []);
  const url = code ? `${base}/play?code=${code}` : "";
  const [qr, setQr] = useState("");
  useEffect(() => {
    if (!url) return;
    QRCode.toDataURL(url, { margin: 1, width: 360, color: { dark: "#2b1510", light: "#ffffff" } }).then(setQr).catch(() => {});
  }, [url]);
  return { url, base, display: base.replace(/^https?:\/\//, ""), qr };
}

// ---------------------------------------------------------------- sounds

function useHostSounds(snap: GameSnapshot | null, voice: boolean) {
  const seen = useRef<number>(-1);
  const lastSpoken = useRef<string>("");
  const lastTick = useRef<number>(-1);

  // Recorded clips (public/audio/...) are detected once; anything missing falls back to the synth.
  useEffect(() => {
    preloadClips();
  }, []);

  useEffect(() => {
    const r = snap?.round;
    // voice lines respect the host's Voice toggle; music stingers always play
    const v = (id: VoiceId): Step[] => (voice ? [{ voice: id }] : []);
    for (const e of takeNewEvents(snap, seen)) {
      switch (e.type) {
        case "reveal":
          playSfx("reveal");
          if (e.team != null) {
            if (e.slot === 0) announce(v("topAnswer"), { ifIdle: true });
            else if (Math.random() < 0.35) announce(v("goodAnswer"), { ifIdle: true });
          }
          break;
        case "fmReveal": playSfx("reveal"); break;
        case "strike":
          playSfx("strike");
          if (r?.lastGuess?.result === "timeout") announce(v("timesUp"), { ifIdle: true });
          break;
        case "buzz": playSfx("buzz"); break;
        case "dupe": playSfx("dupe"); break;
        case "fmDupe": playSfx("dupe"); announce(v("tryAgain"), { ifIdle: true }); break;
        case "join": case "control": playSfx("yourTurn"); break;
        case "faceoffWin":
          playSfx("yourTurn");
          if (snap?.phase === "playOrPass") announce(v("playOrPass"));
          break;
        case "roundStart":
          // the round call-out runs during the 3s intro card; "Face-off!" + the question queue up behind it
          if (!voice) announce([{ sfx: "theme" }], { interrupt: true });
          else if (r?.suddenDeath) announce(v("suddenDeath"), { interrupt: true });
          else if (r?.number === 1) announce([...v("welcome"), ...v("round1")], { interrupt: true });
          else if (r) announce(v(`round${Math.min(r.number, 4)}` as VoiceId), { interrupt: true });
          break;
        case "stealStart":
          // the 3rd lump of coal arrives in the same update as the steal
          playSfx("strike");
          announce(v("steal"));
          break;
        case "roundWin": if (e.team != null) announce([{ sfx: "fanfare" }]); break;
        case "gameWin": announce([...v("winner"), { sfx: "fanfare" }, { sfx: "theme" }], { interrupt: true }); break;
        case "fmWin": announce([...v("sprintWin"), { sfx: "fanfare" }], { interrupt: true }); break;
        case "fmLose": announce([{ sfx: "sad" }], { interrupt: true }); break;
        case "fmZero": playSfx("zero"); break;
        case "fmStart":
          playSfx("yourTurn");
          if (!e.playerId) announce(v("sprint"), { interrupt: true }); // the intro, not each player's turn
          break;
      }
    }
  }, [snap?.event?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // "The sleigh says..." before the Snowball Sprint answers flip
  useEffect(() => {
    if (voice && snap?.phase === "fmReveal") announce([{ voice: "sleighSays" }], { interrupt: true });
  }, [snap?.phase, snap?.fm?.turn]); // eslint-disable-line react-hooks/exhaustive-deps

  // "Face-off!" once per new question (queued after the round call-out)
  useEffect(() => {
    const q = snap?.round?.question;
    if (!voice || snap?.phase !== "faceoff" || !q || lastSpoken.current === q) return;
    lastSpoken.current = q;
    announce([{ voice: "faceoff" }]);
  }, [snap?.phase, snap?.round?.question, voice]);

  // countdown ticks for the last five seconds
  useEffect(() => {
    const t = setInterval(() => {
      const s = Math.ceil(secondsLeft(snap?.timer ?? null));
      if (snap?.timer && s > 0 && s <= 5 && s !== lastTick.current) {
        lastTick.current = s;
        playSfx("tick");
      }
    }, 150);
    return () => clearInterval(t);
  }, [snap?.timer?.endsAt]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Cozy lofi in the lobby and between games, a softer bed under the board during play. */
function useHostMusic(phase: GameSnapshot["phase"] | undefined) {
  useEffect(() => {
    if (!phase) return;
    playMusic(phase === "lobby" || phase === "gameOver" || phase === "fmEnd" ? "lobby" : "game");
  }, [phase]);
  useEffect(() => () => playMusic(null), []);
}

// ---------------------------------------------------------------- main

export function Host() {
  useHostSession();
  const { snap, secret, connected } = useGame();
  const [voice, setVoice] = useState(voicePref);
  const [muted, setMutedState] = useState(isMuted());
  const [music, setMusic] = useState(isMusicEnabled);
  useHostSounds(snap, voice && !muted);
  useHostMusic(snap?.phase);
  const join = useJoinUrl(snap?.code);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT" || (e.target as HTMLElement)?.tagName === "SELECT") return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        unlockAudio();
        act({ type: "next" });
      } else if (e.key.toLowerCase() === "f") toggleFullscreen();
      else if (e.key.toLowerCase() === "m") {
        setMuted(!isMuted());
        setMutedState(isMuted());
        syncMusicMute();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!snap) {
    return (
      <div className="host stage loading-screen">
        <Snow />
        <Logo size="lg" />
        <p className="muted">{connected ? "Setting up the stage…" : "Connecting to the North Pole…"}</p>
      </div>
    );
  }

  const fmPhase = snap.phase.startsWith("fm");
  return (
    <div className="host stage" onPointerDown={unlockAudio}>
      <Snow />
      {snap.phase === "lobby" ? (
        <HostLobby snap={snap} join={join} />
      ) : snap.phase === "gameOver" ? (
        <GameOver snap={snap} />
      ) : fmPhase ? (
        <FastMoneyScreen snap={snap} code={snap.code} />
      ) : (
        <GameScreen snap={snap} code={snap.code} joinDisplay={join.display} />
      )}
      <HostDock
        snap={snap}
        secret={secret}
        joinBase={join.base}
        voice={voice}
        music={music}
        muted={muted}
        onVoice={() => {
          const v = !voice;
          setVoice(v);
          try { localStorage.setItem("ss-voice", v ? "1" : "0"); } catch {}
        }}
        onMusic={() => {
          setMusicEnabled(!music);
          setMusic(!music);
        }}
        onMute={() => {
          setMuted(!muted);
          setMutedState(!muted);
          syncMusicMute();
        }}
      />
      {!connected && <div className="conn-banner">Reconnecting…</div>}
    </div>
  );
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen?.().catch(() => {});
}

// ---------------------------------------------------------------- lobby

function HostLobby({ snap, join }: { snap: GameSnapshot; join: ReturnType<typeof useJoinUrl> }) {
  const teams: TeamId[] = [0, 1];
  const ready = teams.every((t) => snap.players.some((p) => p.team === t && p.connected));
  return (
    <div className="lobby">
      <Marquee as="section" className="lobby-join cue">
        <Logo size="lg" />
        <div className="join-steps">
          <div className="join-qr">{join.qr && <img src={join.qr} alt={`QR code to join game ${snap.code}`} />}</div>
          <div className="join-text">
            <span className="join-line">Scan the code, or go to</span>
            <span className="join-url">{join.display}</span>
            <span className="join-line">and type in</span>
            <FlipText className="join-code" text={snap.code} label={`Game code ${snap.code.split("").join(" ")}`} />
          </div>
        </div>
      </Marquee>

      <section className="lobby-teams">
        {teams.map((t) => {
          const members = snap.players.filter((p) => p.team === t);
          return (
            <Marquee as="div" className={`tower lobby-tower team-${t} ${members.length <= 6 ? "roomy" : ""}`} key={t} live={members.length > 0}>
              <div className="tower-plate">
                <input
                  className="team-name-input"
                  defaultValue={snap.teams[t].name}
                  key={snap.teams[t].name}
                  maxLength={16}
                  aria-label={`Team ${t + 1} name (click to rename)`}
                  title="Click to rename"
                  onBlur={(e) => e.target.value.trim() && e.target.value !== snap.teams[t].name && act({ type: "setTeamName", team: t, name: e.target.value })}
                  onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                />
              </div>
              <span className="team-count">{members.length} {members.length === 1 ? "player" : "players"}</span>
              <div className="team-members">
                {members.map((p) => (
                  <div className="member" key={p.id}>
                    <PlayerChip p={p} size={64} onClick={() => act({ type: "movePlayer", playerId: p.id, team: t === 0 ? 1 : 0 })} title="Click to switch teams" />
                    <button className="kick" aria-label={`Remove ${p.name}`} onClick={() => confirm(`Remove ${p.name}?`) && act({ type: "kick", playerId: p.id })}><Icon name="x" size="0.9em" /></button>
                  </div>
                ))}
                {/* open seats show where the next players will appear */}
                {Array.from({ length: Math.max(0, 8 - members.length) }, (_, i) => (
                  <div className="seat" key={`seat-${i}`} aria-hidden="true">
                    <span className="seat-ring" />
                    <span className="seat-label">{i === 0 && members.length === 0 ? "Join on your phone" : "Open seat"}</span>
                  </div>
                ))}
              </div>
            </Marquee>
          );
        })}
      </section>

      <footer className="lobby-footer">
        <label className="select-wrap">
          Play to
          <select value={snap.targetScore} onChange={(e) => act({ type: "setTarget", target: Number(e.target.value) })}>
            {[150, 200, 300, 400, 500].map((n) => <option key={n} value={n}>{n} points</option>)}
          </select>
        </label>
        <button className="btn-ghost" onClick={() => act({ type: "shuffleTeams" })}><Icon name="shuffle" /> Shuffle teams</button>
        <button className="btn-primary big" disabled={!ready} onClick={() => { unlockAudio(); act({ type: "start" }); }}>
          {ready ? "Start the show" : "Need a player on each team"}
        </button>
      </footer>
    </div>
  );
}

// ---------------------------------------------------------------- game board screen

function playerName(snap: GameSnapshot, id: string | null | undefined) {
  return snap.players.find((p) => p.id === id)?.name ?? "Someone";
}

function RoundPill({ snap }: { snap: GameSnapshot }) {
  const r = snap.round;
  if (!r) return null;
  const label = r.suddenDeath ? "Sudden Death" : `Round ${r.number} of ${snap.totalRounds}`;
  const mult = r.multiplier === 2 ? "Double points" : r.multiplier === 3 ? "Triple points" : null;
  return (
    <div className="round-pill">
      <span>{label}</span>
      {mult && <span className="mult">{mult}</span>}
    </div>
  );
}

function TeamPanel({ snap, team }: { snap: GameSnapshot; team: TeamId }) {
  const r = snap.round;
  const members = snap.players.filter((p) => p.team === team);
  const controlling = r?.controlling === team && (snap.phase === "play" || snap.phase === "steal");
  const playing = controlling && snap.phase === "play";
  const stealing = snap.phase === "steal" && r?.controlling !== team;
  const won = snap.phase === "roundEnd" && r?.outcome?.team === team;
  const inFaceoff = snap.phase === "faceoff" && members.some((p) => r?.faceoff.players.includes(p.id));
  // once someone buzzed in, only the answering player's team is on air
  const answeringId = snap.phase === "faceoff" && r?.faceoff.stage !== "ready" && r?.faceoff.stage !== "live" ? r?.activePlayerId : null;
  const answering = !!answeringId && members.some((p) => p.id === answeringId);
  const otherAnswering = !!answeringId && !answering;
  const live = playing || stealing || won || answering;
  // a classroom team can be big: shrink the roster rows so everyone fits
  const avatarSize = members.length > 10 ? 28 : members.length > 7 ? 34 : 44;
  return (
    <Marquee as="aside" className={`tower team-${team} ${members.length > 7 ? "crowded" : ""} ${stealing ? "stealing" : ""} ${won ? "won" : ""} ${live || (inFaceoff && !otherAnswering) ? "" : "dim"}`} live={live}>
      <div className="tower-plate"><span className="tower-name">{snap.teams[team].name}</span></div>
      <AnimatedNumber value={snap.teams[team].score} render={(n) => <FlipNumber className="tower-score" value={n} digits={1} />} />
      <div className="team-badges">
        {playing && <span className="badge">In control</span>}
        {stealing && <span className="badge steal">Steal!</span>}
        {won && <span className="badge win">+{r?.outcome?.points}</span>}
      </div>
      {r && controlling && <StrikeRow count={r.strikes} size={42} />}
      <ul className="team-list">
        {members.map((p) => {
          const active = r?.activePlayerId === p.id;
          const faceoff = snap.phase === "faceoff" && r?.faceoff.players.includes(p.id);
          return (
            <li key={p.id} className={`${active ? "active" : ""} ${faceoff ? "faceoff" : ""} ${p.connected ? "" : "offline"}`}>
              <Avatar config={p.avatar} size={avatarSize} />
              <span>{p.name}</span>
              {active && <span className="speaking" aria-label="answering" />}
            </li>
          );
        })}
      </ul>
    </Marquee>
  );
}

function AnimatedNumber({ value, className, render }: { value: number; className?: string; render?: (n: number) => React.ReactNode }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 900);
      const eased = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(a + (value - a) * eased));
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return render ? <>{render(shown)}</> : <span className={className}>{shown}</span>;
}

function GameScreen({ snap, code, joinDisplay }: { snap: GameSnapshot; code: string; joinDisplay: string }) {
  const r = snap.round!;
  const strikeEvent = [...snap.events].reverse().find((e) => e.type === "strike" || e.type === "stealStart")?.id ?? null;
  const strikeCount = snap.phase === "play" || (snap.phase === "steal" && r.strikes >= 3) ? r.strikes : 1;
  const boardLive = (snap.phase === "faceoff" && r.faceoff.stage === "live") || snap.phase === "roundEnd";
  return (
    <div className="game">
      <header className="host-top">
        <Logo size="sm" />
        <RoundPill snap={snap} />
        <div className="join-badge">
          <span>Join at {joinDisplay}</span>
          <FlipText text={code} label={`Game code ${code.split("").join(" ")}`} />
        </div>
      </header>
      <div className={`question-card ${snap.phase === "roundIntro" ? "hidden" : ""}`}>
        <p>{r.question}</p>
      </div>
      <main className="host-main">
        <TeamPanel snap={snap} team={0} />
        <section className="center">
          <Marquee className="board-frame" live={boardLive}>
            <div className="board-head">
              <div className="bank">
                <span className="label">In the stocking</span>
                <AnimatedNumber value={r.bank} render={(n) => <FlipNumber value={n} />} />
              </div>
            </div>
            <Board slots={r.slots} multiplier={r.multiplier} />
            <StatusBar snap={snap} />
          </Marquee>
          <div className="data-note">{snap.dataNote}</div>
        </section>
        <TeamPanel snap={snap} team={1} />
      </main>
      {snap.phase === "roundIntro" && <RoundIntro snap={snap} />}
      <StrikeFlash eventId={strikeEvent} count={strikeCount} />
    </div>
  );
}

function RoundIntro({ snap }: { snap: GameSnapshot }) {
  const r = snap.round!;
  return (
    <div className="overlay round-intro">
      <Marquee className="title-card cue" live>
        <h1 className="show-title">{r.suddenDeath ? "Sudden Death" : `Round ${r.number}`}</h1>
        <p className="title-sub">
          {r.suddenDeath ? "Only the #1 answer counts" : r.multiplier === 1 ? "Single points" : r.multiplier === 2 ? "Double points" : "Triple points"}
        </p>
        {r.suddenDeath && <p className="title-note">Nobody reached {snap.targetScore}, so it's triple points for the top answer.</p>}
      </Marquee>
    </div>
  );
}

function GuessBubble({ snap }: { snap: GameSnapshot }) {
  const g = snap.round?.lastGuess;
  if (!g || !g.text) {
    if (g?.result !== "timeout") return null;
    return (
      <div className="guess timeout" key={snap.event?.id}>
        <span className="guess-mark"><Icon name="clock" size="0.95em" /></span>
        <span className="guess-verdict">{playerName(snap, g.playerId)} ran out of time</span>
      </div>
    );
  }
  const who = playerName(snap, g.playerId);
  let verdict: string;
  if (g.result === "hit") verdict = `#${(g.slot ?? 0) + 1} on the board!`;
  else if (g.result === "dupe") verdict = "is already up there. Try again";
  else if (g.offBoard) verdict = `is a real answer (${g.offBoard.points} pts) but not on the board`;
  else verdict = "is not on the board";
  return (
    <div className={`guess ${g.result}`} key={snap.event?.id}>
      <span className="guess-mark" aria-hidden="true"><Icon name={g.result === "hit" ? "check" : g.result === "dupe" ? "equal" : "x"} size="0.85em" /></span>
      <span>{who}:</span> <span className="guess-text">“{g.text}”</span> <span className="guess-verdict">{verdict}</span>
    </div>
  );
}

function StatusBar({ snap }: { snap: GameSnapshot }) {
  const r = snap.round!;
  const fo = r.faceoff;
  let msg: React.ReactNode = null;
  const team = (id: string | null) => {
    const t = snap.players.find((p) => p.id === id)?.team;
    return t == null ? "" : snap.teams[t].name;
  };
  switch (snap.phase) {
    case "faceoff": {
      const [a, b] = fo.players.map((id) => snap.players.find((p) => p.id === id));
      if (fo.stage === "ready" || fo.stage === "live") {
        msg = (
          <div className="versus">
            {a && <PlayerChip p={a} size={56} />}
            <span className={`vs ${fo.stage === "live" ? "live" : ""}`}>{fo.stage === "live" ? "BUZZ!" : "VS"}</span>
            {b && <PlayerChip p={b} size={56} />}
          </div>
        );
      } else msg = <span><b>{playerName(snap, r.activePlayerId)}</b> is answering for {team(r.activePlayerId)}…</span>;
      break;
    }
    case "playOrPass":
      msg = <span><b>{playerName(snap, r.faceoffWinner)}</b> won the face-off! Play or pass?</span>;
      break;
    case "play":
      msg = <span><b>{playerName(snap, r.activePlayerId)}</b>'s turn · {snap.teams[r.controlling!].name}</span>;
      break;
    case "steal":
      {
        const stealTeam = r.controlling === 0 ? 1 : 0;
        const solo = snap.players.filter((p) => p.team === stealTeam && p.connected).length < 2;
        msg = solo
          ? <span className="steal-msg"><b>{snap.teams[stealTeam].name}</b> can steal! <b>{playerName(snap, r.stealPlayerId)}</b> gets one guess.</span>
          : <span className="steal-msg"><b>{snap.teams[stealTeam].name}</b> can steal! Huddle up, then <b>{playerName(snap, r.stealPlayerId)}</b> answers.</span>;
      }
      break;
    case "roundEnd": {
      const o = r.outcome!;
      const hidden = r.slots.some((s) => !s.revealed);
      const how = { cleared: "cleared the board", stolen: "stole it", defended: "held on", suddenDeath: "wins sudden death", skipped: "" }[o.reason];
      msg = (
        <span>
          {o.team == null ? "Round skipped." : <><b>{snap.teams[o.team].name}</b> {how} · <b>+{o.points}</b></>}
          {hidden && <span className="muted"> · Press Next to reveal the rest</span>}
        </span>
      );
      break;
    }
  }
  const showTimer = snap.timer && ["faceoff", "playOrPass", "play", "steal"].includes(snap.phase) && !(snap.phase === "faceoff" && fo.stage === "ready");
  return (
    <div className="ticker">
      <div className="status-main">{msg}</div>
      {showTimer && <TimerRing timer={snap.timer} size={72} />}
      <GuessBubble snap={snap} />
    </div>
  );
}

// ---------------------------------------------------------------- game over

function GameOver({ snap }: { snap: GameSnapshot }) {
  const w = snap.winner ?? 0;
  const members = snap.players.filter((p) => p.team === w);
  return (
    <div className="center-screen">
      <Confetti active />
      <Marquee className="title-card winner-card cue" live>
        <img className="trophy" src="/ui/trophy.webp" alt="" width={442} height={460} />
        <h1 className="show-title">{snap.teams[w].name} wins!</h1>
        <div className="final-scores">
          {[0, 1].map((t) => (
            <div key={t} className={`final-score ${t === w ? "win" : ""}`}>
              <span className="label">{snap.teams[t].name}</span>
              <FlipNumber value={snap.teams[t].score} />
            </div>
          ))}
        </div>
        <div className="winner-avatars">
          {members.map((p) => <PlayerChip key={p.id} p={p} size={72} />)}
        </div>
        <p className="bonus-note">Up next: the <b>Bonus Round</b>! {members.length < 2 ? `${members[0]?.name ?? "Their player"} takes` : `Two players from ${snap.teams[w].name} take`} on the Snowball Sprint: five quick survey questions, 200 points to win.</p>
      </Marquee>
    </div>
  );
}

// ---------------------------------------------------------------- snowball sprint (fast money)

function FastMoneyScreen({ snap, code }: { snap: GameSnapshot; code: string }) {
  const fm = snap.fm!;
  const players = fm.players.map((id) => snap.players.find((p) => p.id === id));
  const members = snap.players.filter((p) => p.team === fm.team && p.connected);
  const ready = snap.phase === "fmPlay" && snap.timer ? serverNow() < snap.timer.endsAt - fm.turnMs : false;
  // pick a teammate for a slot; choosing the person already in the other slot swaps them
  const pick = (slot: 0 | 1, id: string) => {
    const next = [...fm.players] as [string, string];
    const other = slot === 0 ? 1 : 0;
    if (next[other] === id) next[other] = next[slot];
    next[slot] = id;
    socket.emit("host:fmPlayers", { p1: next[0], p2: next[1] });
  };
  return (
    <div className="fm">
      <header className="host-top">
        <Logo size="sm" />
        <div className="round-pill"><span>Bonus Round</span><span className="mult">{snap.teams[fm.team].name}</span></div>
        <div className="join-badge"><FlipText text={code} label={`Game code ${code.split("").join(" ")}`} /></div>
      </header>

      {snap.phase === "fmIntro" ? (
        <Marquee className="title-card fm-intro cue" live>
          <img className="snowball" src="/ui/snowball.webp" alt="" width={300} height={251} />
          <h1 className="show-title">Snowball Sprint</h1>
          {fm.solo ? (
            <p className="lede">{players[0]?.name ?? "Their player"} takes both turns: <b>20 seconds</b> for five survey questions, then <b>25 more</b> to answer them again without repeating. Score <b className="gold">{fm.target} points</b> to win!</p>
          ) : (
            <p className="lede">Five quick survey questions. Player one gets <b>20 seconds</b>, player two gets <b>25</b> and can't repeat an answer. Together, score <b className="gold">{fm.target} points</b> to win!</p>
          )}
          <div className="fm-pickers">
            {(fm.solo && members.length < 2 ? [0] : [0, 1]).map((i) => (
              <label key={i} className="fm-picker">
                <span className="label">{fm.solo && members.length < 2 ? "Plays both turns" : `Player ${i + 1}`}</span>
                {players[i] && <Avatar config={players[i]!.avatar} size={96} />}
                <select value={fm.players[i]} onChange={(e) => pick(i as 0 | 1, e.target.value)}>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </label>
            ))}
          </div>
          {!fm.solo && <p className="title-note">Player 2: look away from the screen while Player 1 answers!</p>}
        </Marquee>
      ) : (
        <Marquee className="fm-board" live={snap.phase === "fmReveal"}>
          <div className="fm-top">
            <div className="fm-total">
              <span className="label">Total</span>
              <AnimatedNumber value={fm.total} render={(n) => <FlipNumber value={n} />} />
              <span className="fm-target">/ {fm.target}</span>
            </div>
            {snap.phase === "fmPlay" && (
              <div className="fm-now">
                {players[fm.turn] && <Avatar config={players[fm.turn]!.avatar} size={72} ring="var(--bulb)" />}
                <span className="fm-now-name">{players[fm.turn]?.name} is up</span>
                {ready ? <div className="fm-ready">Get ready…</div> : <TimerRing timer={snap.timer} size={92} offsetMs={3000} />}
              </div>
            )}
          </div>
          <div className="fm-grid">
            <div className="fm-head"></div>
            <div className="fm-head">{fm.solo ? `${players[0]?.name}: 1st turn` : players[0]?.name}</div>
            <div className="fm-head">{fm.solo ? "2nd turn" : players[1]?.name}</div>
            {fm.prompts.map((prompt, i) => (
              <FmRow key={i} i={i} prompt={prompt} snap={snap} />
            ))}
          </div>
        </Marquee>
      )}
      {snap.phase === "fmEnd" && (
        <div className="overlay">
          <Confetti active={!!fm.won} />
          <Marquee className="title-card cue" live={!!fm.won}>
            {fm.won && <img className="trophy" src="/ui/trophy.webp" alt="" width={442} height={460} />}
            <h1 className="show-title">{fm.won ? "You did it!" : "So close!"}</h1>
            <p className="title-sub">{fm.total} points</p>
            <p className="title-note">{fm.won ? `${snap.teams[fm.team].name} won the bonus round!` : `Needed ${fm.target}. What a game, everyone!`}</p>
          </Marquee>
        </div>
      )}
    </div>
  );
}

function FmRow({ i, prompt, snap }: { i: number; prompt: string; snap: GameSnapshot }) {
  const fm = snap.fm!;
  const active = snap.phase === "fmPlay" && fm.cursor === i;
  const cell = (turn: 0 | 1) => {
    const a = fm.answers[turn][i];
    // player 1's answers are hidden while player 2 plays (a solo player already knows theirs)
    const covered = snap.phase === "fmPlay" && (turn === 0 ? fm.turn === 1 && !fm.solo : true);
    if (covered || !a.revealed)
      return <div className={`fm-cell ${covered && turn === 0 && fm.turn === 1 ? "covered" : ""}`}><span className="fm-text" /><span className="fm-pts" /></div>;
    return (
      <div className={`fm-cell shown ${a.points ? "" : "zero"}`}>
        <span className="fm-text">{a.text}{a.label && a.label.toLowerCase() !== (a.text ?? "").toLowerCase() && <small className="fm-sub"><Icon name="next" size="0.9em" /> {a.label}</small>}</span>
        <span className="fm-pts">{a.points}</span>
      </div>
    );
  };
  return (
    <>
      <div className={`fm-prompt ${active ? "active" : ""}`}>{prompt}</div>
      {cell(0)}
      {cell(1)}
    </>
  );
}

// ---------------------------------------------------------------- host controls

function nextLabel(snap: GameSnapshot): string | null {
  const r = snap.round;
  switch (snap.phase) {
    case "roundIntro": return "Skip intro";
    case "roundEnd": return r && r.slots.some((s) => !s.revealed) ? "Reveal answer" : "Continue";
    case "gameOver": return "Bonus round";
    case "fmIntro": return snap.fm?.solo ? "Start 1st turn" : "Start player 1";
    case "fmReveal": return snap.fm && snap.fm.turn === 0 && snap.fm.revealStep >= 5 ? (snap.fm.solo ? "Start 2nd turn" : "Start player 2") : null;
    case "fmEnd": return "Back to lobby";
    default: return null;
  }
}

function HostDock({ snap, secret, joinBase, voice, music, muted, onVoice, onMusic, onMute }: {
  snap: GameSnapshot; secret: HostSecret | null; joinBase: string; voice: boolean; music: boolean; muted: boolean; onVoice: () => void; onMusic: () => void; onMute: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [remote, setRemote] = useState(false);
  const label = nextLabel(snap);
  const r = snap.round;
  const inRound = ["faceoff", "playOrPass", "play", "steal", "roundEnd"].includes(snap.phase);
  if (snap.phase === "lobby") {
    return (
      <div className="dock">
        <button className="icon-btn" onClick={onMute} aria-label={muted ? "Unmute" : "Mute"} title={muted ? "Unmute (M)" : "Mute (M)"}><Icon name={muted ? "mute" : "volume"} /></button>
        <button className={`icon-btn ${music ? "" : "off"}`} onClick={onMusic} aria-label={music ? "Turn music off" : "Turn music on"} aria-pressed={music} title={music ? "Music on" : "Music off"}><Icon name="music" /></button>
        <button className="icon-btn" onClick={toggleFullscreen} aria-label="Fullscreen" title="Fullscreen (F)"><Icon name="expand" /></button>
        <button className="icon-btn" onClick={() => setRemote(true)} aria-label="Host remote" title="Phone remote"><Icon name="phone" /></button>
        {remote && <RemoteModal code={snap.code} base={joinBase} onClose={() => setRemote(false)} />}
      </div>
    );
  }
  return (
    <div className="dock">
      {open && (
        <div className="dock-menu">
          {inRound && r && (
            <>
              <h3>Judge's override</h3>
              <div className="award-grid">
                {r.slots.map((s, i) => (
                  <button key={i} disabled={s.revealed} onClick={() => act({ type: "award", slot: i })} title={secret?.answers[i]?.label}>
                    Reveal #{i + 1}
                  </button>
                ))}
              </div>
              <div className="dock-row">
                <button disabled={!(snap.phase === "play" && r.strikes > 0) && snap.phase !== "steal"} onClick={() => act({ type: "undoStrike" })}><Icon name="undo" /> Undo strike</button>
                <button disabled={snap.phase === "roundEnd"} onClick={() => confirm("Skip this round? No points awarded.") && act({ type: "skipRound" })}><Icon name="skip" /> Skip round</button>
              </div>
              {snap.phase === "faceoff" && (
                <div className="dock-row">
                  {[0, 1].map((t) => (
                    <button key={t} onClick={() => act({ type: "faceoffWinner", team: t as TeamId })}>Face-off to {snap.teams[t].name}</button>
                  ))}
                </div>
              )}
            </>
          )}
          <div className="dock-row">
            <button onClick={() => setRemote(true)}><Icon name="phone" /> Phone remote</button>
            <button onClick={() => confirm("End this game and go back to the lobby?") && act({ type: "toLobby" })}><Icon name="home" /> Lobby</button>
          </div>
          <div className="dock-row">
            <button onClick={onVoice}><Icon name={voice ? "voice" : "voiceOff"} /> {voice ? "Voice on" : "Voice off"}</button>
            <button onClick={onMusic}><Icon name="music" /> {music ? "Music on" : "Music off"}</button>
            <button onClick={() => confirm("Close this room and make a brand new one? Players will need the new code.") && newRoom()}><Icon name="sparkle" /> New room</button>
          </div>
          <p className="dock-hint">Shortcuts: Space = next · F = fullscreen · M = mute</p>
        </div>
      )}
      <button className="icon-btn" onClick={onMute} aria-label={muted ? "Unmute" : "Mute"} title={muted ? "Unmute (M)" : "Mute (M)"}><Icon name={muted ? "mute" : "volume"} /></button>
      <button className={`icon-btn ${open ? "on" : ""}`} onClick={() => setOpen(!open)} aria-label="Host menu" aria-expanded={open}><Icon name={open ? "x" : "menu"} /></button>
      {label && (
        <button className="btn-primary" onClick={() => { unlockAudio(); act({ type: "next" }); }}>
          {label} <kbd>Space</kbd>
        </button>
      )}
      {remote && <RemoteModal code={snap.code} base={joinBase} onClose={() => setRemote(false)} />}
    </div>
  );
}

function RemoteModal({ code, base, onClose }: { code: string; base: string; onClose: () => void }) {
  const [qr, setQr] = useState("");
  const session = hostSession.get();
  const url = useMemo(() => `${base}/remote#code=${code}&t=${session?.hostToken ?? ""}`, [base, code, session?.hostToken]);
  useEffect(() => {
    QRCode.toDataURL(url, { margin: 1, width: 300, color: { dark: "#2b1510", light: "#ffffff" } }).then(setQr).catch(() => {});
  }, [url]);
  return (
    <div className="overlay" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        <Marquee className="remote-modal cue">
          <h2>Host remote</h2>
          <p>Scan with <b>your</b> phone to see every answer and judge from anywhere in the room. Don't show this to players!</p>
          {qr && <img src={qr} alt="QR code for the host remote" />}
          <button className="btn-primary" onClick={onClose}>Done</button>
        </Marquee>
      </div>
    </div>
  );
}

export type { PublicPlayer };
