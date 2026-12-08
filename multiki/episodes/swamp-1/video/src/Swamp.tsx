import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

// ---------- герой: грибник в жёлтом дождевике ----------
export const MAN: Look = {
  skin: "#e0ae86",
  skinShade: "#b98660",
  hair: "#3a2a1c",
  top: "#f2c230",
  topDark: "#b8861a",
  pants: "#3d5a30",
  beard: "#4a3220",
};

export const MUD = 1000; // линия болота

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type Tone = "dusk" | "night" | "dawn";
const PAL: Record<Tone, { a: string; b: string; c: string; sun: string; tree: string }> = {
  dusk: { a: "#1a2733", b: "#3c5a4c", c: "#e0aa5c", sun: "#ffd88a", tree: "#0d1614" },
  night: { a: "#04080e", b: "#0f2030", c: "#2a4a58", sun: "#cfe3ff", tree: "#05090a" },
  dawn: { a: "#2c4a5a", b: "#86b08d", c: "#f6dc92", sun: "#fff3c2", tree: "#1d3328" },
};

// герой: xc — центр, s — масштаб, sink — на сколько px ступни ниже линии болота
const G: React.FC<{ xc: number; s?: number; sink?: number; emotion?: Emotion; action?: Action; flip?: boolean; dy?: number; ground?: number }> = ({
  xc,
  s = 1,
  sink = 0,
  emotion = "calm",
  action = "idle",
  flip,
  dy = 0,
  ground = MUD,
}) => <Hero emotion={emotion} action={action} look={MAN} x={xc - 200 * s} y={ground + sink - 728 * s + 8 + dy} scale={s} flip={flip} />;

const Defs: React.FC<{ tone: Tone }> = ({ tone }) => {
  const p = PAL[tone];
  return (
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={p.a} />
        <stop offset="0.62" stopColor={p.b} />
        <stop offset="1" stopColor={p.c} />
      </linearGradient>
      <linearGradient id="wat" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a4a2a" />
        <stop offset="0.35" stopColor="#222c19" />
        <stop offset="1" stopColor="#0d120a" />
      </linearGradient>
      <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4d7a34" />
        <stop offset="1" stopColor="#1c2d14" />
      </linearGradient>
      <filter id="bl" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="30" />
      </filter>
    </defs>
  );
};

const Tree: React.FC<{ x: number; h: number; w: number; col: string; lean?: number; base?: number }> = ({ x, h, w, col, lean = 0, base = MUD }) => (
  <g stroke={col} strokeLinecap="round" fill="none" strokeWidth={w}>
    <path d={`M ${x} ${base} Q ${x + lean} ${base - h * 0.5} ${x + lean * 1.6} ${base - h}`} />
    <path d={`M ${x + lean * 0.9} ${base - h * 0.55} L ${x - h * 0.22} ${base - h * 0.78}`} strokeWidth={w * 0.6} />
    <path d={`M ${x + lean * 1.2} ${base - h * 0.7} L ${x + h * 0.25} ${base - h * 0.92}`} strokeWidth={w * 0.6} />
    <path d={`M ${x + lean * 0.6} ${base - h * 0.38} L ${x + h * 0.18} ${base - h * 0.56}`} strokeWidth={w * 0.45} />
  </g>
);

const Reeds: React.FC<{ y?: number; count: number; seed: number; hMin: number; hMax: number; col: string; x0?: number; x1?: number; sway?: number; tails?: boolean; sx?: number }> = ({
  y = MUD,
  count,
  seed,
  hMin,
  hMax,
  col,
  x0 = -40,
  x1 = W + 40,
  sway = 22,
  tails = true,
  sx = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const x = x0 + hash(i + seed) * (x1 - x0) - sx;
        const h = hMin + hash(i * 3 + seed) * (hMax - hMin);
        const sw = Math.sin(f / 24 + i * 1.7) * sway * 0.4 + (hash(i + seed * 2) - 0.5) * 40;
        const tx = x + sw;
        const ty = y - h;
        return (
          <g key={i}>
            <path d={`M ${x} ${y + 10} Q ${x + sw * 0.3} ${y - h * 0.55} ${tx} ${ty}`} stroke={col} strokeWidth={6} fill="none" strokeLinecap="round" />
            {tails && hash(i + seed * 5) > 0.45 && <ellipse cx={tx} cy={ty + 16} rx={9} ry={28} fill="#4a2f18" stroke={col} strokeWidth={3} transform={`rotate(${sw * 0.4} ${tx} ${ty + 16})`} />}
          </g>
        );
      })}
    </g>
  );
};

const Birds: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g stroke="#0a0f10" strokeWidth={5} fill="none" strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const x = ((i * 380 + f * (1.4 + i * 0.4)) % (W + 300)) - 150;
        const y = 380 + i * 70 + Math.sin(f / 9 + i) * 10;
        const fl = Math.sin(f / 3 + i) * 8;
        return <path key={i} d={`M ${x - 26} ${y - fl} Q ${x - 10} ${y - 12} ${x} ${y} Q ${x + 10} ${y - 12} ${x + 26} ${y - fl}`} />;
      })}
    </g>
  );
};

// ---------- небо, деревья, туман, вода ----------
export const Backdrop: React.FC<{ tone?: Tone; sx?: number; sunX?: number; birds?: boolean; bankStart?: number }> = ({ tone = "dusk", sx = 0, sunX = 250, birds = true }) => {
  const f = useCurrentFrame();
  const p = PAL[tone];
  return (
    <Svg>
      <Defs tone={tone} />
      <rect width={W} height={MUD + 4} fill="url(#sky)" />
      <circle cx={sunX} cy={650} r={280} fill={p.sun} opacity={0.2} filter="url(#bl)" />
      <circle cx={sunX} cy={650} r={tone === "night" ? 70 : 96} fill={p.sun} opacity={0.92} />
      {tone === "night" && <circle cx={sunX + 22} cy={634} r={62} fill="#0f2030" opacity={0.55} />}
      {birds && tone !== "night" && <Birds />}
      <g opacity={0.5}>
        {[-60, 220, 470, 700, 960, 1180].map((x, i) => (
          <Tree key={i} x={x - sx * 0.25} h={320 + hash(i) * 160} w={14} col={p.tree} lean={(i % 2 ? 1 : -1) * 30} />
        ))}
      </g>
      <g opacity={0.8}>
        {[120, 640, 1020].map((x, i) => (
          <Tree key={i} x={x - sx * 0.5} h={470 + i * 70} w={22} col={p.tree} lean={(i % 2 ? -1 : 1) * 40} />
        ))}
      </g>
      <Reeds count={26} seed={3} hMin={90} hMax={200} col={p.tree} sway={14} tails={false} sx={sx * 0.6} />
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          cx={((i * 520 + f * (0.7 + i * 0.35)) % (W + 900)) - 450}
          cy={MUD - 50 - i * 80}
          rx={560}
          ry={64}
          fill={tone === "night" ? "#9fb7c5" : "#dfeee3"}
          opacity={tone === "night" ? 0.09 : 0.15}
          filter="url(#bl)"
        />
      ))}
      <rect y={MUD} width={W} height={H - MUD} fill="url(#wat)" />
      {/* отражение солнца */}
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={sunX - (90 - i * 6) + Math.sin(f / 12 + i) * 10} y={MUD + 18 + i * 46} width={(90 - i * 6) * 2} height={7} rx={3} fill={p.sun} opacity={0.34 - i * 0.03} />
      ))}
    </Svg>
  );
};

// ---------- передний слой болота: закрывает всё ниже линии ----------
export const Front: React.FC<{ rings?: { cx: number; t0: number; amp?: number }[]; xray?: number; bubbles?: boolean; reedsSx?: number; reedsFront?: boolean; calm?: boolean }> = ({
  rings = [],
  xray = 0,
  bubbles = true,
  reedsSx = 0,
  reedsFront = true,
  calm = false,
}) => {
  const f = useCurrentFrame();
  const pts: string[] = [];
  for (let x = -20; x <= W + 40; x += 40) pts.push(`${x} ${MUD + Math.sin(x / 70 + f / 20) * (calm ? 2 : 5)}`);
  const top = `M ${pts[0]} ${pts.slice(1).map((p) => `L ${p}`).join(" ")} L ${W + 40} ${H} L -20 ${H} Z`;
  return (
    <Svg>
      <Defs tone="dusk" />
      <path d={top} fill="url(#wat)" opacity={xray ? 1 - xray : 0.97} />
      {xray > 0 && <path d={top} fill="#2b3820" opacity={xray * 0.9} />}
      {/* бугры и тина */}
      {Array.from({ length: 22 }).map((_, i) => {
        const x = hash(i + 40) * W;
        const y = MUD + 60 + hash(i + 9) * (H - MUD - 120);
        return <ellipse key={i} cx={x} cy={y} rx={50 + hash(i) * 90} ry={8 + hash(i + 2) * 12} fill={i % 3 ? "#0b1008" : "#556a36"} opacity={0.22} />;
      })}
      {/* круги на поверхности */}
      {rings.map((r, k) => {
        const age = f - r.t0;
        if (age < 0 || age > 46) return null;
        const rr = 40 + age * 9;
        return <ellipse key={k} cx={r.cx} cy={MUD + 10} rx={rr} ry={rr * 0.16} fill="none" stroke="#bcd0a0" strokeWidth={5 * (1 - age / 46) + 1} opacity={(1 - age / 46) * (r.amp ?? 0.8)} />;
      })}
      {bubbles &&
        Array.from({ length: 9 }).map((_, i) => {
          const per = 70 + hash(i) * 60;
          const t = ((f + hash(i + 7) * per) % per) / per;
          const x = 120 + hash(i + 3) * 840 + Math.sin(f / 9 + i) * 8;
          const y = MUD + 340 - t * 330;
          return <circle key={i} cx={x} cy={y} r={6 + hash(i + 11) * 9} fill="none" stroke="#d5e8b8" strokeWidth={3} opacity={0.65 * (1 - t * 0.5)} />;
        })}
      {reedsFront && (
        <>
          <Reeds y={H - 40} count={5} seed={77} hMin={700} hMax={960} col="#0b140b" x0={-60} x1={120} sway={46} sx={reedsSx} />
          <Reeds y={H - 40} count={5} seed={91} hMin={640} hMax={900} col="#0b140b" x0={930} x1={1140} sway={46} sx={reedsSx} />
        </>
      )}
    </Svg>
  );
};

export const Ground: React.FC<{ y?: number }> = ({ y = MUD }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <Defs tone="dusk" />
      <rect y={y} width={W} height={H - y} fill="url(#grass)" />
      {Array.from({ length: 34 }).map((_, i) => {
        const x = i * 34 + hash(i) * 20;
        const sw = Math.sin(f / 18 + i) * 6;
        return <path key={i} d={`M ${x} ${y + 8} L ${x + 8 + sw} ${y - 30 - hash(i + 3) * 24} L ${x + 18} ${y + 8} Z`} fill="#5a8a3a" stroke="#1a2a12" strokeWidth={2} />;
      })}
    </Svg>
  );
};

const Mushroom: React.FC<{ x: number; y: number; s?: number; cap?: string }> = ({ x, y, s = 1, cap = "#d63b3b" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-12} y={-26} width={24} height={30} rx={8} fill="#f2e6cc" stroke={INK} strokeWidth={4} />
    <path d="M -42 -22 Q -40 -74 0 -74 Q 40 -74 42 -22 Z" fill={cap} stroke={INK} strokeWidth={4} />
    <circle cx={-16} cy={-46} r={6} fill="#fff" />
    <circle cx={10} cy={-54} r={7} fill="#fff" />
    <circle cx={22} cy={-36} r={5} fill="#fff" />
  </g>
);

// =====================================================================
// СЦЕНЫ
// =====================================================================
type P = { dur: number };

// S1 — «Никогда не дёргай ногой»: герой увяз, рывки — круги по воде, значок запрета
export const S1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const tugs = [51, 63, 75];
  const sink = 250 + tugs.reduce((a, t) => a + interpolate(f, [t, t + 6], [0, 24], clamp), 0);
  const pop = spring({ frame: f - 40, fps: 30, config: { damping: 9, mass: 0.6 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.1} ox={540} oy={1000}>
      <Backdrop tone="dusk" sunX={240} />
      <Svg>
        <G xc={540} s={1.05} sink={sink} emotion="scared" action="panic" />
      </Svg>
      <Front rings={tugs.map((t) => ({ cx: 540, t0: t }))} />
      <Svg>
        <g transform={`translate(790 620) scale(${Math.max(0.01, pop)}) rotate(${Math.sin(f / 4) * 3})`} opacity={f > 40 ? 1 : 0}>
          <circle r={96} fill="rgba(20,10,20,0.78)" stroke="#ff4d6d" strokeWidth={16} />
          {/* нога-сапог */}
          <rect x={-20} y={-62} width={40} height={74} rx={14} fill="#e8e4dc" stroke={INK} strokeWidth={4} />
          <path d="M -20 8 L 40 8 Q 58 8 58 32 L 58 40 L -20 40 Z" fill="#e8e4dc" stroke={INK} strokeWidth={4} />
          <line x1={-68} y1={-68} x2={68} y2={68} stroke="#ff4d6d" strokeWidth={16} strokeLinecap="round" />
        </g>
      </Svg>
    </Cam>
  );
};

// S2 — «Каждый рывок — ещё на ладонь вниз»: рентген, линейка глубины
export const S2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const steps = [12, 34, 54];
  const k = steps.reduce((a, t) => a + interpolate(f, [t, t + 7], [0, 1], clamp), 0);
  const sink = 230 + k * 34;
  const my = 960 + k * 94; // маркер на линейке
  return (
    <Cam dur={dur} z0={1.08} z1={1.0} ox={540} oy={1100} px={0} py={-20}>
      <Backdrop tone="dusk" sunX={820} sx={60} />
      <Svg>
        <G xc={660} s={0.95} sink={sink} emotion="shock" action="yank" />
      </Svg>
      <Front xray={0.5} rings={steps.map((t) => ({ cx: 660, t0: t }))} reedsFront={false} />
      <Svg>
        {/* линейка глубины */}
        <rect x={116} y={930} width={20} height={330} rx={10} fill="rgba(15,10,20,0.75)" stroke="#fff" strokeWidth={3} />
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={i} x1={136} y1={950 + i * 36} x2={i % 2 ? 160 : 178} y2={950 + i * 36} stroke="#fff" strokeWidth={4} />
        ))}
        <g transform={`translate(104 ${Math.min(my, 1230)})`}>
          <path d="M 0 -20 L 38 0 L 0 20 Z" fill="#ff4d6d" stroke={INK} strokeWidth={4} transform="translate(-40 0)" />
        </g>
        {steps.map((t, i) => {
          const a = interpolate(f, [t, t + 5, t + 22], [0, 1, 0], clamp);
          return (
            <text key={i} x={200} y={965 + (i + 1) * 94 - 8} fill="#ff4d6d" stroke={INK} strokeWidth={9} paintOrder="stroke" fontFamily={FONT} fontSize={58} fontWeight={900} opacity={a}>
              ↓ +10 см
            </text>
          );
        })}
      </Svg>
    </Cam>
  );
};

// S3 — «Первое: замри и выдохни»: тишина, кольцо дыхания, огромная «1»
export const S3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const ring = (off: number) => {
    const t = ((f + off) % 56) / 56;
    return { r: 40 + t * 260, o: (1 - t) * 0.7 };
  };
  const puff = (f % 70) / 70;
  return (
    <Cam dur={dur} z0={1.16} z1={1.0} ox={540} oy={820}>
      <Backdrop tone="dusk" sunX={540} sx={0} />
      <Svg>
        <text x={540} y={880} textAnchor="middle" fontFamily={FONT} fontSize={900} fontWeight={900} fill="#fff" opacity={0.12}>
          1
        </text>
      </Svg>
      <Svg>
        <G xc={540} s={0.82} sink={250} emotion="determined" action="idle" />
        {[0, 19, 38].map((o) => {
          const r = ring(o);
          return <circle key={o} cx={540} cy={800} r={r.r} fill="none" stroke="#5ee7ff" strokeWidth={5} opacity={r.o} />;
        })}
        {f > 40 &&
          [0, 1, 2].map((i) => (
            <circle key={i} cx={470 - puff * 70 - i * 18} cy={700 - puff * 90 - i * 10} r={14 + puff * 26 + i * 5} fill="#fff" opacity={(1 - puff) * 0.32} />
          ))}
      </Svg>
      <Front calm bubbles={false} />
    </Cam>
  );
};

// S4 — «Второе: ляг на спину и раскинь руки»: вид сверху
export const S4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const lie = interpolate(f, [0, 22], [0, 1], { ...clamp, easing: out });
  const glow = 0.18 + Math.sin(f / 7) * 0.05;
  const rot = -90 * lie;
  return (
    <Cam dur={dur} z0={1.0} z1={1.07} ox={540} oy={800}>
      <Svg>
        <defs>
          <radialGradient id="td" cx="0.5" cy="0.45" r="0.8">
            <stop offset="0" stopColor="#4a5a2e" />
            <stop offset="1" stopColor="#1b2412" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#td)" />
        {Array.from({ length: 36 }).map((_, i) => (
          <ellipse key={i} cx={hash(i) * W} cy={hash(i + 5) * H} rx={40 + hash(i + 2) * 110} ry={20 + hash(i + 3) * 60} fill={i % 3 ? "#2a3519" : "#6b8a3e"} opacity={0.3} />
        ))}
        {Array.from({ length: 70 }).map((_, i) => (
          <circle key={i} cx={hash(i + 99) * W} cy={hash(i + 33) * H} r={4 + hash(i) * 6} fill="#9dd05a" opacity={0.5} />
        ))}
        {/* круги */}
        {[0, 22, 44].map((o) => {
          const t = ((f + o) % 66) / 66;
          return <ellipse key={o} cx={540} cy={800} rx={330 + t * 420} ry={220 + t * 280} fill="none" stroke="#c4dc9c" strokeWidth={5} opacity={(1 - t) * 0.5} />;
        })}
        <ellipse cx={540} cy={800} rx={470} ry={330} fill="#5ee7ff" opacity={glow} />
        {/* ступни остаются в грязи */}
        <ellipse cx={880} cy={800} rx={150} ry={130} fill="#1a200f" />
        {/* тростник по краям */}
        {Array.from({ length: 16 }).map((_, i) => {
          const left = i % 2 === 0;
          const y = 120 + hash(i + 8) * 1700;
          const L = 160 + hash(i) * 240;
          const x = left ? -20 : W + 20;
          const sw = Math.sin(f / 26 + i) * 14;
          return <path key={i} d={`M ${x} ${y} Q ${x + (left ? L * 0.5 : -L * 0.5)} ${y + sw} ${x + (left ? L : -L)} ${y - 40 + sw}`} stroke="#0f1a0b" strokeWidth={9} fill="none" strokeLinecap="round" />;
        })}
        <g transform={`translate(540 ${780 + (1 - lie) * 180}) rotate(${rot})`} opacity={1}>
          <Hero emotion="calm" action={lie > 0.6 ? "spread" : "idle"} look={MAN} x={-200 * 0.9} y={-364 * 0.9} scale={0.9} />
        </g>
        <ellipse cx={880} cy={800} rx={120} ry={106} fill="#1a200f" opacity={0.92} />
        {/* стрелки на руки */}
        {lie > 0.9 &&
          [-1, 1].map((d) => (
            <g key={d} transform={`translate(486 ${790 + d * 330 + d * Math.sin(f / 5) * 8}) rotate(${d > 0 ? 180 : 0})`}>
              <path d="M 0 -40 L 36 8 L 12 8 L 12 44 L -12 44 L -12 8 L -36 8 Z" fill="#5ee7ff" stroke={INK} strokeWidth={4} />
            </g>
          ))}
      </Svg>
    </Cam>
  );
};

// S5 — «Третье: ногу тяни медленно… крути ступнёй»: рентген, нога + стрелка-вращение
export const S5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const spin = f * 9;
  const mk = 1215 - Math.floor(f / 20) * 14 - (f % 20) * 0.4;
  return (
    <Cam dur={dur} z0={1.0} z1={1.1} ox={500} oy={1150}>
      <Backdrop tone="dusk" sunX={300} sx={30} />
      <Svg>
        <G xc={560} s={1.0} sink={200} emotion="determined" action="pull" />
      </Svg>
      <Front xray={0.46} reedsFront={false} />
      <Svg>
        <g transform={`translate(520 1175) rotate(${spin})`}>
          <path d="M 70 0 A 70 70 0 1 1 0 -70" fill="none" stroke="#5ee7ff" strokeWidth={10} strokeLinecap="round" />
          <path d="M -14 -92 L 14 -70 L -14 -48 Z" fill="#5ee7ff" stroke={INK} strokeWidth={3} />
        </g>
        {/* линейка «по сантиметру» */}
        <rect x={868} y={1020} width={16} height={200} rx={8} fill="rgba(15,10,20,0.75)" stroke="#fff" strokeWidth={3} />
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={i} x1={884} y1={1040 + i * 34} x2={904} y2={1040 + i * 34} stroke="#fff" strokeWidth={4} />
        ))}
        <path d={`M 840 ${mk - 20} L 862 ${mk} L 840 ${mk + 20} Z`} fill="#5ee7ff" stroke={INK} strokeWidth={4} />
      </Svg>
    </Cam>
  );
};

// S6 — «Паника топит быстрее трясины»
export const S6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sink = 270 + interpolate(f, [4, 60], [0, 150], { ...clamp, easing: out });
  const sh = { x: Math.sin(f * 3.1) * 7, y: Math.cos(f * 2.7) * 6 };
  const red = 0.18 + Math.max(0, Math.sin(f / 3)) * 0.2;
  const rings = [4, 14, 24, 34, 44, 54].map((t) => ({ cx: 540, t0: t, amp: 1 }));
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${sh.x}px, ${sh.y}px)` }}>
      <Cam dur={dur} z0={1.0} z1={1.14} ox={540} oy={900}>
        <Backdrop tone="night" sunX={800} birds={false} />
        <Svg>
          <G xc={540} s={1.08} sink={sink} emotion="shock" action="panic" />
        </Svg>
        <Front rings={rings} />
        <Svg>
          {Array.from({ length: 16 }).map((_, i) => {
            const t0 = [4, 14, 24, 34, 44, 54][i % 6];
            const a = f - t0;
            if (a < 0 || a > 30) return null;
            const vx = (hash(i) - 0.5) * 22;
            const vy = -(10 + hash(i + 4) * 14);
            return <circle key={i} cx={540 + vx * a * 1.4} cy={MUD + vy * a + a * a * 0.6} r={7 + hash(i + 2) * 8} fill="#4a5a2a" stroke="#1a200f" strokeWidth={3} opacity={1 - a / 30} />;
          })}
          <rect width={W} height={H} fill="#ff1f3d" opacity={red} />
        </Svg>
      </Cam>
    </div>
  );
};

// S7 — «Выбрался — не вставай, ползи к твёрдой земле»
export const S7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, dur - 10], [150, 640], clamp);
  return (
    <Cam dur={dur} z0={1.0} z1={1.0} px={-90} ox={540} oy={900}>
      <Backdrop tone="dusk" sunX={200} sx={interpolate(f, [0, dur], [0, 80], clamp)} />
      <Svg>
        <Defs tone="dusk" />
        {/* берег */}
        <path d={`M 700 ${MUD + 80} Q 760 ${MUD - 80} 900 ${MUD - 96} L 1300 ${MUD - 96} L 1300 ${H} L 700 ${H} Z`} fill="url(#grass)" stroke="#12200c" strokeWidth={5} />
        {Array.from({ length: 12 }).map((_, i) => {
          const gx = 820 + i * 32;
          return <path key={i} d={`M ${gx} ${MUD - 94} L ${gx + 8} ${MUD - 140 - hash(i) * 30} L ${gx + 18} ${MUD - 94} Z`} fill="#6a9e44" stroke="#12200c" strokeWidth={2} />;
        })}
        <Tree x={1020} h={500} w={30} col="#0d1614" lean={-30} base={MUD - 90} />
        <Mushroom x={880} y={MUD - 92} s={0.9} />
        <Mushroom x={940} y={MUD - 92} s={0.6} cap="#e08a2a" />
        <g transform={`translate(${x} ${MUD - 70}) rotate(90)`}>
          <Hero emotion="determined" action="crawl" look={MAN} x={-200 * 0.62} y={-364 * 0.62} scale={0.62} />
        </g>
      </Svg>
      <Front bubbles={false} reedsFront={false} calm rings={[{ cx: x - 40, t0: 0 }, { cx: x - 80, t0: 22 }, { cx: x - 120, t0: 44 }, { cx: x - 160, t0: 66 }]} />
    </Cam>
  );
};

// S8 — «Часть вторая — скоро»: тизер, глаза в камышах
export const S8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const grow = interpolate(f, [18, dur], [0.5, 1.5], { ...clamp, easing: out });
  const appear = interpolate(f, [14, 24], [0, 1], clamp);
  const blink = f % 53 > 49 ? 0.1 : 1;
  const tx = spring({ frame: f - 6, fps: 30, config: { damping: 10, mass: 0.7 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.08} ox={540} oy={900}>
      <Backdrop tone="night" sunX={330} birds={false} />
      <Svg>
        <Reeds y={MUD + 4} count={46} seed={12} hMin={230} hMax={430} col="#04080a" x0={560} x1={1100} sway={24} tails={false} />
        <g opacity={appear} transform={`translate(810 ${MUD - 150}) scale(${grow})`}>
          {[-34, 34].map((dx) => (
            <g key={dx}>
              <ellipse cx={dx} cy={0} rx={30} ry={18 * blink} fill="#ffe14d" opacity={0.28} />
              <ellipse cx={dx} cy={0} rx={15} ry={9 * blink} fill="#ffe14d" />
            </g>
          ))}
        </g>
      </Svg>
      <Ground />
      <Svg>
        <G xc={250} s={0.78} emotion="scared" action="idle" ground={MUD + 40} />
        <g transform={`translate(540 560) scale(${tx})`}>
          <text textAnchor="middle" y={0} fontFamily={FONT} fontSize={230} fontWeight={900} fill="#ffd166" stroke={INK} strokeWidth={26} paintOrder="stroke" transform="rotate(-4)">
            ЧАСТЬ 2
          </text>
          <text textAnchor="middle" y={150} fontFamily={FONT} fontSize={130} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={20} paintOrder="stroke" transform="rotate(-4)">
            СКОРО
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// S9 — «Перешли тому, кто ходит за грибами»
export const S9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f - 4, fps: 30, config: { damping: 8, mass: 0.7 } });
  const bounce = Math.abs(Math.sin(f / 8)) * 20;
  return (
    <Cam dur={dur} z0={1.04} z1={1.0} ox={540} oy={900}>
      <Backdrop tone="dawn" sunX={820} />
      <Ground />
      <Svg>
        <G xc={330} s={0.9} emotion="relieved" action="wave" ground={MUD + 40} />
        {/* корзина с грибами */}
        <g transform={`translate(600 ${MUD + 30})`}>
          <path d="M -90 -80 L 90 -80 L 66 20 L -66 20 Z" fill="#a8743a" stroke={INK} strokeWidth={5} />
          <path d="M -80 -50 L 80 -50 M -74 -20 L 74 -20" stroke="#6e4720" strokeWidth={5} />
          <Mushroom x={-40} y={-70} s={0.9} />
          <Mushroom x={30} y={-76} s={1.0} cap="#e08a2a" />
          <Mushroom x={78} y={-70} s={0.6} />
        </g>
        {/* «переслать» */}
        <g transform={`translate(700 ${520 - bounce}) scale(${Math.max(0.01, pop)})`}>
          <circle r={150} fill="#ffd166" stroke={INK} strokeWidth={10} />
          <path d="M -70 20 Q -70 -70 30 -70 L 30 -110 L 100 -36 L 30 38 L 30 0 Q -30 -4 -70 60 Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        </g>
        {[0, 1, 2].map((i) => {
          const t = ((f * 1.6 + i * 22) % 66) / 66;
          return <path key={i} d="M 0 -18 L 36 0 L 0 18 Z" fill="#fff" stroke={INK} strokeWidth={4} transform={`translate(${760 + t * 150} ${700 + i * 30 - t * 60})`} opacity={1 - t} />;
        })}
      </Svg>
    </Cam>
  );
};
