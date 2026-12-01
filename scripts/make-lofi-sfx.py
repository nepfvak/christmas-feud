"""
Synthesizes the mellow "lofi" versions of four game sounds (pure Python, no deps):
  buzz   - buzz-in: a soft two-note kalimba "bloop" going up
  strike - wrong answer: a gentle low two-note "bwomp" going down
  reveal - correct answer: a warm electric-piano Dmaj7 roll with tremolo
  tick   - countdown tick: a soft, muted wooden "tok"
Each gets a warm low-pass, a little room reverb and faint vinyl crackle, then is
encoded to AAC (.m4a) with macOS afconvert into client/public/audio/sfx/.

    python3 scripts/make-lofi-sfx.py
"""
import math, os, random, struct, subprocess, tempfile, wave

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "client", "public", "audio", "sfx")
random.seed(7)


def silence(sec):
    return [0.0] * int(sec * SR)


def add(buf, tone, at):
    i0 = int(at * SR)
    if len(buf) < i0 + len(tone):
        buf.extend([0.0] * (i0 + len(tone) - len(buf)))
    for i, v in enumerate(tone):
        buf[i0 + i] += v


def epiano(freq, dur, amp=1.0, tau=0.6):
    """Rhodes-ish: fundamental + fast-decaying 2nd harmonic + a soft 'tine' click."""
    out = []
    for i in range(int(dur * SR)):
        t = i / SR
        env = min(1.0, t / 0.006) * math.exp(-t / tau)
        trem = 1 + 0.07 * math.sin(2 * math.pi * 4.8 * t)
        v = (math.sin(2 * math.pi * freq * t)
             + 0.32 * math.exp(-t / 0.18) * math.sin(2 * math.pi * 2 * freq * t)
             + 0.07 * math.exp(-t / 0.4) * math.sin(2 * math.pi * 3 * freq * t)
             + 0.05 * math.exp(-t / 0.012) * math.sin(2 * math.pi * 7 * freq * t))
        out.append(amp * env * trem * v)
    return out


def kalimba(freq, dur, amp=1.0, tau=0.2):
    out = []
    for i in range(int(dur * SR)):
        t = i / SR
        env = min(1.0, t / 0.003) * math.exp(-t / tau)
        v = math.sin(2 * math.pi * freq * t) + 0.25 * math.exp(-t / 0.05) * math.sin(2 * math.pi * 2.76 * freq * t)
        out.append(amp * env * v)
    return out


def soft_low(freq, dur, amp=1.0, tau=0.25, bend=0.04):
    """Muted bass-ish note that sags slightly in pitch (the 'bwomp')."""
    out, phase = [], 0.0
    for i in range(int(dur * SR)):
        t = i / SR
        f = freq * (1 - bend * min(1.0, t / dur))
        phase += 2 * math.pi * f / SR
        env = min(1.0, t / 0.012) * math.exp(-t / tau)
        v = math.sin(phase) + 0.18 * math.sin(2 * phase) + 0.06 * math.sin(3 * phase)
        out.append(amp * env * v)
    return out


def woodblock(freq, dur=0.3, amp=1.0):
    """Muted wooden 'tok': a short body tone plus an inharmonic knock that dies fast."""
    out = []
    for i in range(int(dur * SR)):
        t = i / SR
        env = min(1.0, t / 0.002) * math.exp(-t / 0.045)
        v = (math.sin(2 * math.pi * freq * t)
             + 0.35 * math.exp(-t / 0.012) * math.sin(2 * math.pi * 2.31 * freq * t)
             + 0.25 * math.exp(-t / 0.06) * math.sin(2 * math.pi * 0.5 * freq * t))
        out.append(amp * env * v)
    return out


def thump(dur=0.18, amp=0.6):
    out = []
    for i in range(int(dur * SR)):
        t = i / SR
        f = 95 * (1 - 0.3 * t / dur)
        out.append(amp * math.exp(-t / 0.05) * math.sin(2 * math.pi * f * t))
    return out


def lowpass(buf, cutoff):
    a = 1 - math.exp(-2 * math.pi * cutoff / SR)
    y, out = 0.0, []
    for x in buf:
        y += a * (x - y)
        out.append(y)
    # second pass = gentler 12 dB/oct roll-off, warmer than a single pole
    y, out2 = 0.0, []
    for x in out:
        y += a * (x - y)
        out2.append(y)
    return out2


def reverb(buf, wet=0.22, tail=0.6):
    """Small Schroeder-style room: 4 combs + 1 allpass."""
    buf = buf + [0.0] * int(tail * SR)
    combs = [(0.0297, 0.78), (0.0371, 0.76), (0.0411, 0.74), (0.0437, 0.72)]
    rev = [0.0] * len(buf)
    for delay, fb in combs:
        d = int(delay * SR)
        line = [0.0] * len(buf)
        for i in range(len(buf)):
            line[i] = buf[i] + (fb * line[i - d] if i >= d else 0.0)
            rev[i] += line[i] * 0.25
    d, g = int(0.005 * SR), 0.5
    ap = [0.0] * len(rev)
    for i in range(len(rev)):
        xd = rev[i - d] if i >= d else 0.0
        yd = ap[i - d] if i >= d else 0.0
        ap[i] = -g * rev[i] + xd + g * yd
    return [(1 - wet) * x + wet * r for x, r in zip(buf, ap)]


def crackle(n, level=0.006):
    out = []
    for _ in range(n):
        v = random.gauss(0, level * 0.25)
        if random.random() < 0.0009:
            v += random.choice((-1, 1)) * level * 4
        out.append(v)
    return lowpass(out, 3500)


def finish(buf, rms_target, cutoff, wet=0.22, tail=0.6):
    buf = lowpass(buf, cutoff)
    buf = reverb(buf, wet, tail)
    cr = crackle(len(buf))
    buf = [x + c for x, c in zip(buf, cr)]
    # fade out the last 80 ms so nothing clicks
    f = int(0.08 * SR)
    for i in range(f):
        buf[-1 - i] *= i / f
    rms = math.sqrt(sum(x * x for x in buf) / len(buf)) or 1
    k = rms_target / rms
    buf = [max(-0.98, min(0.98, x * k)) for x in buf]
    return buf


def write(name, buf):
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, f"{name}.wav")
        with wave.open(wav, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(b"".join(struct.pack("<h", int(x * 32767)) for x in buf))
        out = os.path.join(OUT, f"{name}.m4a")
        subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "96000", wav, out], check=True)
    print(f"wrote {out}  ({len(buf) / SR:.2f}s)")


# buzz-in: G5 -> D6 kalimba bloop
buzz = silence(0.5)
add(buzz, kalimba(783.99, 0.45, 0.8), 0.0)
add(buzz, kalimba(1174.66, 0.5, 0.7), 0.07)
write("buzz", finish(buzz, 0.06, 3600))

# wrong answer: soft thump + A3 -> F3 'bwomp'
strike = silence(0.9)
add(strike, thump(), 0.0)
add(strike, soft_low(220.0, 0.32, 0.8, tau=0.16), 0.0)
add(strike, soft_low(174.61, 0.6, 0.85, tau=0.28, bend=0.06), 0.17)
write("strike", finish(strike, 0.06, 1100))

# correct answer: Dmaj7 electric piano roll (D5 F#5 A5 C#6)
reveal = silence(1.3)
for k, f in enumerate((587.33, 739.99, 880.0, 1108.73)):
    add(reveal, epiano(f, 1.2 - k * 0.08, 0.55), k * 0.055)
write("reveal", finish(reveal, 0.045, 3000))

# countdown tick: soft muted woodblock, short echo so five in a row don't smear
tick = silence(0.25)
add(tick, woodblock(740.0, 0.25, 0.9), 0.0)
write("tick", finish(tick, 0.03, 2200, wet=0.15, tail=0.2))
