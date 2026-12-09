import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, clamp } from "./Common";

export const HUD_LABEL = "ГРОЗА";
export const HUD_COLOR = "#ffd23f";
export const VIG = (p: number) => `rgba(10,6,30,${p})`;

// новый герой: турист Костя в рыжей куртке и зелёной кепке
const KOSTYA: Look = {
  skin: "#eebd96",
  skinShade: "#cf9670",
  hair: "#4a2f1e",
  top: "#f0842c",
  topDark: "#b95c18",
  pants: "#6b5b3e",
  cap: "#2f7a55",
  beard: "#4a2f1e",
};

const GROUND = 1230;
const HORIZON = 940;
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; flip?: boolean; ground?: number; speak?: boolean }> = ({ xc, s = 0.55, emotion = "calm", action = "idle", flip, ground = GROUND, speak }) => (
  <Hero emotion={emotion} action={action} look={KOSTYA} x={xc - 200 * s} y={ground + 2 - 728 * s} scale={s} flip={flip} speak={speak} />
);

const Rain: React.FC<{ n?: number; slant?: number; o?: number }> = ({ n = 46, slant = 26, o = 0.45 }) => {
  const f = useCurrentFrame();
  return (
    <g stroke="#bcd8ff" strokeWidth={4} strokeLinecap="round" opacity={o}>
      {Array.from({ length: n }).map((_, i) => {
        const x0 = (i * 211) % (W + 200);
        const k = ((f * 1.6 + i * 17) % 40) / 40;
        const y = -60 + k * (H + 80);
        const x = x0 - k * slant * 10;
        return <line key={i} x1={x} y1={y} x2={x - slant} y2={y + 70} />;
      })}
    </g>
  );
};

const Bolt: React.FC<{ x1: number; y1: number; x2: number; y2: number; seed?: number; w?: number; from?: number; len?: number }> = ({ x1, y1, x2, y2, seed = 0, w = 12, from = 0, len = 14 }) => {
  const f = useCurrentFrame() - from;
  if (f < 0 || f > len) return null;
  if (f % 6 >= 4 && f > 5) return null;
  const n = 9;
  const pts = Array.from({ length: n + 1 }).map((_, i) => {
    const t = i / n;
    const j = i === 0 || i === n ? 0 : ((i * 37 + seed * 29) % 70) - 35;
    return `${x1 + (x2 - x1) * t + j},${y1 + (y2 - y1) * t}`;
  });
  return (
    <>
      <polyline points={pts.join(" ")} fill="none" stroke="#fff6b0" strokeWidth={w + 14} opacity={0.4} strokeLinejoin="round" />
      <polyline points={pts.join(" ")} fill="none" stroke="#fff" strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
    </>
  );
};

const Cloud: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#3a3556" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <ellipse cx={0} cy={0} rx={190} ry={70} />
    <ellipse cx={-110} cy={20} rx={130} ry={60} />
    <ellipse cx={120} cy={24} rx={140} ry={60} />
    <ellipse cx={20} cy={-50} rx={120} ry={62} />
  </g>
);

const Tree: React.FC<{ x: number; base?: number; s?: number }> = ({ x, base = GROUND - 30, s = 1 }) => (
  <g transform={`translate(${x} ${base}) scale(${s})`}>
    <rect x={-22} y={-300} width={44} height={300} rx={10} fill="#6b4a2a" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-370} rx={150} ry={130} fill="#2f8a4f" stroke={INK} strokeWidth={6} />
    <ellipse cx={-70} cy={-320} rx={90} ry={80} fill="#38a05c" stroke={INK} strokeWidth={5} />
    <ellipse cx={80} cy={-330} rx={90} ry={76} fill="#277a45" stroke={INK} strokeWidth={5} />
  </g>
);

const Field: React.FC<{ flash?: number; rain?: boolean; clear?: number; children?: React.ReactNode; hill?: boolean }> = ({ flash = 0, rain = true, clear = 0, children, hill }) => (
  <Svg>
    <defs>
      <linearGradient id="skyS" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={clear > 0 ? "#6aa6d8" : "#1e1840"} />
        <stop offset="1" stopColor={clear > 0 ? "#cfe6f5" : "#4d4478"} />
      </linearGradient>
      <linearGradient id="grassS" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4a8a3c" />
        <stop offset="1" stopColor="#2c5a2a" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#skyS)" />
    {clear < 1 && (
      <g opacity={1 - clear}>
        <Cloud x={200} y={420} s={1.5} />
        <Cloud x={760} y={380} s={1.7} c="#2c2848" />
        <Cloud x={500} y={560} s={1.3} c="#47406a" />
        <Cloud x={960} y={600} s={1.2} c="#3a3556" />
      </g>
    )}
    {clear > 0 && (
      <g opacity={clear}>
        <circle cx={800} cy={470} r={110} fill="#ffe27a" />
        <Cloud x={260} y={520} s={0.9} c="#ffffff" />
      </g>
    )}
    <path d={`M 0 ${HORIZON} Q 280 ${HORIZON - 90} 560 ${HORIZON - 10} T 1080 ${HORIZON - 50} L 1080 ${H} L 0 ${H} Z`} fill="#2f6a35" stroke={INK} strokeWidth={5} />
    <rect y={HORIZON + 40} width={W} height={H - HORIZON} fill="url(#grassS)" />
    {hill && <path d={`M -40 ${GROUND + 40} Q 280 ${GROUND - 260} 640 ${GROUND - 20} Q 800 ${GROUND + 10} 900 ${GROUND + 40} Z`} fill="#3f8040" stroke={INK} strokeWidth={6} />}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <path key={i} d={`M ${60 + i * 160} ${GROUND + 120 + (i % 3) * 60} q 6 -30 12 0 M ${74 + i * 160} ${GROUND + 120 + (i % 3) * 60} q 6 -36 12 0`} stroke="#2a5a2a" strokeWidth={5} fill="none" />
    ))}
    {children}
    {rain && <Rain o={0.4 * (1 - clear)} />}
    {flash > 0 && <rect width={W} height={H} fill="#fff" opacity={flash} />}
  </Svg>
);

const Ban: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 120 }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f, fps: 30, config: { damping: 9 } });
  return (
    <g transform={`translate(${x} ${y}) scale(${pop * (1 + Math.sin(f / 5) * 0.04)})`}>
      <circle r={r} fill="rgba(255,255,255,0.12)" stroke="#e03e3e" strokeWidth={18} />
      <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} stroke="#e03e3e" strokeWidth={18} strokeLinecap="round" />
    </g>
  );
};

const flashAt = (f: number, at: number, len = 10) => (f >= at && f < at + len ? 0.75 * (1 - (f - at) / len) : 0);

type P = { dur: number };

// 1. Спрячешься под деревом в поле — ты труп!
export const S1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const hit = 64; // «труп»
  const sh = f >= hit;
  return (
    <Cam dur={dur} z0={1.0} z1={1.08} ox={540} oy={900}>
      <Field flash={flashAt(f, hit, 12)}>
        <Tree x={640} />
        <G xc={470} emotion={sh ? "shock" : "scared"} action={sh ? "panic" : "idle"} speak />
        <Bolt x1={640} y1={-20} x2={650} y2={GROUND - 640} from={hit} seed={1} w={16} len={16} />
        {sh && <ellipse cx={650} cy={GROUND - 640} rx={60 + (f - hit) * 4} ry={30} fill="#fff6b0" opacity={Math.max(0, 0.6 - (f - hit) / 30)} />}
      </Field>
    </Cam>
  );
};

// 2. В грозу молния бьёт в самое высокое: дерево или ты
export const S2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = spring({ frame: Math.max(0, f - 60), fps: 30, config: { damping: 10 } });
  const hit = 168;
  const shock = f >= hit;
  return (
    <Cam dur={dur} z0={1.0} z1={1.1} ox={540} oy={850}>
      <Field flash={flashAt(f, hit, 10) + flashAt(f, 40, 6) * 0.6}>
        <G xc={740} s={0.5} emotion={shock ? "shock" : "scared"} action={shock ? "panic" : "idle"} />
        <g transform={`translate(740 ${GROUND - 440}) scale(${a})`}>
          <path d="M 0 40 L -40 -10 L -14 -10 L -14 -60 L 14 -60 L 14 -10 L 40 -10 Z" fill="#ffd23f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
        <Bolt x1={730} y1={-20} x2={740} y2={GROUND - 420} from={hit} seed={4} w={14} len={14} />
        <Bolt x1={300} y1={-20} x2={330} y2={620} from={40} seed={2} w={10} len={8} />
      </Field>
    </Cam>
  );
};

// 3. Первое: не ложись на землю — ток по земле заденет всё тело
export const S3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const ripple = (k: number) => ((f * 3 + k * 40) % 160) / 160;
  return (
    <Cam dur={dur} z0={1.0} z1={1.08} ox={540} oy={950}>
      <Field>
        {[0, 1, 2].map((k) => (
          <ellipse key={k} cx={300} cy={GROUND + 6} rx={60 + ripple(k) * 520} ry={10 + ripple(k) * 36} fill="none" stroke="#ffe600" strokeWidth={7} opacity={(1 - ripple(k)) * 0.9} />
        ))}
        <g transform={`rotate(-90 640 ${GROUND - 70}) translate(0 -20)`}>
          <G xc={640} s={0.5} emotion="scared" action="idle" />
        </g>
        <Ban x={560} y={800} r={150} />
      </Field>
    </Cam>
  );
};

// 4. Второе: уйди с бугра, держись подальше от одинокого дерева
export const S4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const walk = interpolate(f, [10, dur], [200, 560], clamp);
  return (
    <Cam dur={dur} z0={1.0} z1={1.07} ox={540} oy={900}>
      <Field hill>
        <Tree x={900} s={0.8} />
        <Ban x={900} y={700} r={110} />
        <G xc={walk} s={0.5} emotion="determined" action="march" ground={GROUND + 6 - interpolate(f, [10, dur], [150, 0], clamp)} />
        <g transform="translate(760 1060)">
          <path d="M -70 0 L 20 0 L 20 -34 L 80 14 L 20 62 L 20 28 L -70 28 Z" fill="#6cc4ff" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={0.0} />
        </g>
      </Field>
    </Cam>
  );
};

// 5. Третье: присядь на корточки в ложбине, обхвати ноги руками
export const S5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const down = interpolate(f, [8, 40], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1.0} z1={1.1} ox={540} oy={1000}>
      <Field>
        <g transform={`translate(0 ${down * 90})`}>
          <G xc={540} s={0.5} emotion="scared" action="hug" />
        </g>
        {/* ложбина: земля перекрывает ноги */}
        <path d={`M 0 ${GROUND - 50} Q 200 ${GROUND - 60} 340 ${GROUND + 20} Q 540 ${GROUND + 70} 740 ${GROUND + 20} Q 880 ${GROUND - 60} 1080 ${GROUND - 50} L 1080 2000 L 0 2000 Z`} fill="#3a7336" stroke={INK} strokeWidth={6} />
        <path d={`M 340 ${GROUND + 20} Q 540 ${GROUND + 70} 740 ${GROUND + 20}`} fill="none" stroke="#244d22" strokeWidth={8} />
      </Field>
    </Cam>
  );
};

// 6. Четвёртое: жди полчаса после последнего грома
export const S6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const clear = interpolate(f, [dur - 50, dur - 6], [0, 1], clamp);
  const sweep = interpolate(f, [0, 40], [0, 1], clamp);
  const hand = (f / dur) * 300;
  return (
    <Cam dur={dur} z0={1.0} z1={1.07} ox={540} oy={850}>
      <Field clear={clear} rain={clear < 0.5}>
        <g transform="translate(730 560)">
          <circle r={190} fill="#fff" stroke={INK} strokeWidth={12} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
            <line key={i} x1={0} y1={-170} x2={0} y2={-150} stroke={INK} strokeWidth={8} transform={`rotate(${i * 30})`} />
          ))}
          <path d="M 0 0 L 0 -150 A 150 150 0 0 1 130 -75 Z" fill="#ff6b6b" opacity={0.0} />
          <line x1={0} y1={0} x2={0} y2={-140} stroke="#d63a3a" strokeWidth={12} strokeLinecap="round" transform={`rotate(${hand * 1.2})`} />
          <line x1={0} y1={0} x2={80} y2={0} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${hand * 0.1 - 90})`} />
          <circle r={14} fill={INK} />
          <text y={280} textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
            30 МИН
          </text>
        </g>
        <g transform={`translate(${200 - sweep * 0}, 0)`}>
          <G xc={260} s={0.5} emotion={clear > 0.6 ? "relieved" : "scared"} action="idle" ground={GROUND} />
        </g>
      </Field>
    </Cam>
  );
};

// 7. В следующем видео — потерялся ребёнок в толпе
export const S7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: Math.max(0, f - 6), fps: 30, config: { damping: 9 } });
  const crowd = [140, 260, 380, 520, 640, 760, 880, 980];
  return (
    <Cam dur={dur} z0={1.0} z1={1.06} ox={540} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#1b2a44" />
        <rect y={GROUND} width={W} height={H - GROUND} fill="#10192b" />
        <g transform={`translate(540 560) scale(${pop}) rotate(-3)`}>
          <rect x={-360} y={-70} width={720} height={140} rx={28} fill="#ffd23f" stroke={INK} strokeWidth={8} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={64} fill={INK}>
            СЛЕДУЮЩЕЕ ВИДЕО
          </text>
        </g>
        {crowd.map((x, i) => (
          <g key={i} transform={`translate(${x} ${GROUND - 60 + (i % 2) * 14})`}>
            <rect x={-50} y={-250} width={100} height={250} rx={40} fill={["#6b7fa8", "#9b59b6", "#2ea67a", "#d9694f"][i % 4]} stroke={INK} strokeWidth={6} />
            <circle cy={-300} r={52} fill="#efc09a" stroke={INK} strokeWidth={6} />
          </g>
        ))}
        <g transform={`translate(640 ${GROUND - 20})`}>
          <rect x={-26} y={-120} width={52} height={120} rx={22} fill="#ffd23f" stroke={INK} strokeWidth={5} />
          <circle cy={-150} r={34} fill="#efc09a" stroke={INK} strokeWidth={5} />
          <text y={-210} textAnchor="middle" fontFamily={FONT} fontSize={64} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
            ?
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 8. Перешли тому, кто ходит в походы, и подпишись
export const S8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = spring({ frame: Math.max(0, f - 4), fps: 30, config: { damping: 9 } });
  const b = spring({ frame: Math.max(0, f - 70), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur + 80} z0={1.0} z1={1.05} ox={540} oy={900}>
      <Field clear={1} rain={false}>
        <G xc={300} emotion="relieved" action="wave" />
        <g transform={`translate(740 640) scale(${a})`}>
          <circle r={110} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <path d="M -50 10 L 56 -40 L 20 54 L 2 14 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
        <g transform={`translate(740 900) scale(${b})`}>
          <rect x={-190} y={-60} width={380} height={120} rx={60} fill="#e03e3e" stroke={INK} strokeWidth={8} />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontSize={52} fill="#fff">
            ПОДПИШИСЬ
          </text>
        </g>
      </Field>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [S1, S2, S3, S4, S5, S6, S7, S8];
export const ANCHORS = ["Спрячешься", "грозу", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];

// звуки: только из multiki/library (sonniss, reel-sfx), t — секунды
export const makeEvents = (T: (i: number) => number): { f: string; t: number; vol: number }[] => {
  const E = (t: number, f: string, vol = 1) => ({ t, f, vol });
  return [
    E(0.0, "dive.wav", 0.8),
    E(2.12, "zap.wav", 1.0),
    E(2.16, "crack.wav", 1.2),
    E(2.2, "boom1.wav", 1.2),
    E(3.1, "wind.wav", 0.5),
    E(8.78, "zap.wav", 1.0),
    E(8.82, "crack.wav", 1.2),
    E(8.86, "boom2.wav", 1.2),
    E(T(2) + 0.1, "pop.wav", 0.9),
    E(12.3, "rustle.wav", 0.8),
    E(T(3) + 0.1, "pop.wav", 0.9),
    E(15.7, "rustle.wav", 0.7),
    E(T(4) + 0.1, "pop.wav", 0.9),
    E(21.0, "thud.wav", 0.6),
    E(T(5) + 0.1, "pop.wav", 0.9),
    E(25.9, "boom3.wav", 0.35),
    E(27.7, "ding.wav", 0.8),
    E(T(6) + 0.1, "pop.wav", 0.8),
    E(T(7) + 0.1, "pop.wav", 0.8),
    E(T(7) + 2.6, "pop.wav", 0.8),
    ...[0, 5, 10, 15, 20, 25].map((t) => E(t, "ambient.wav", 0.25)),
  ];
};
