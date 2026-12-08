import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

// ---------- герои ----------
const HIKER: Look = {
  skin: "#e9b894",
  skinShade: "#c98f68",
  hair: "#3b2a22",
  top: "#e8453c",
  topDark: "#a82a26",
  pants: "#2f3a52",
  cap: "#f2c14e",
  pack: "#3d7a5a",
};
const FRIEND: Look = {
  skin: "#d9a47e",
  skinShade: "#b98260",
  hair: "#2a2a2a",
  top: "#4a9bd9",
  topDark: "#2f6ea0",
  pants: "#454a5c",
  cap: "#e8453c",
};

const G: React.FC<{
  xc: number;
  s?: number;
  emotion?: Emotion;
  action?: Action;
  look?: Look;
  flip?: boolean;
  ground?: number;
  dy?: number;
  tint?: string;
}> = ({ xc, s = 0.6, emotion = "calm", action = "idle", look = HIKER, flip, ground = 1200, dy = 0, tint }) => (
  <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground + 8 - 728 * s + dy} scale={s} flip={flip} tint={tint} />
);

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// абсолютное время озвучки (сек) внутри сцены
const useT = () => {
  const f = useCurrentFrame();
  const st = React.useContext(SceneStart);
  return { f, t: (st + f) / 30, st };
};
// пружина, стартующая в абсолютное время t0
const usePop = (t0: number, damping = 10) => {
  const { f, st } = useT();
  return spring({ frame: Math.max(0, f - Math.round(t0 * 30 - st)), fps: 30, config: { damping, mass: 0.6 } });
};
const pulse = (t: number, t0: number, len = 0.2) => (t >= t0 && t < t0 + len ? 1 - (t - t0) / len : 0);

// ---------- горы ----------
const ridge = (scroll: number, cell: number, minH: number, maxH: number, seed: number, base: number) => {
  const pts: string[] = [];
  const lin = (a: number, b: number, t: number) => a + (b - a) * t;
  for (let x = -80; x <= W + 80; x += 30) {
    const wx = (x + scroll) / cell;
    const i = Math.floor(wx);
    const n1 = lin(hash(i + seed), hash(i + 1 + seed), wx - i);
    const wx2 = wx * 3.1;
    const j = Math.floor(wx2);
    const n2 = lin(hash(j + seed + 40), hash(j + 1 + seed + 40), wx2 - j);
    const h = minH + (0.72 * n1 + 0.28 * n2) * (maxH - minH);
    pts.push(`${x},${(base - h).toFixed(1)}`);
  }
  return pts;
};

type Tone = "dusk" | "gold" | "night" | "red";
const TONES: Record<Tone, { sky: [string, string, string]; far: string; mid: string; near: string; rim: string }> = {
  dusk: { sky: ["#1b2352", "#8a4a86", "#f59a62"], far: "#6b4a8a", mid: "#46326e", near: "#2a1f4a", rim: "#ffc89a" },
  gold: { sky: ["#3b66a8", "#f2a56b", "#ffe6a8"], far: "#8a7aa8", mid: "#5e5a8a", near: "#3a3a66", rim: "#fff1c4" },
  night: { sky: ["#03051a", "#0b1240", "#1c2a6a"], far: "#1c2860", mid: "#121a46", near: "#0a0f2c", rim: "#8fb4ff" },
  red: { sky: ["#2a0610", "#6b1022", "#c1352f"], far: "#52182c", mid: "#36101f", near: "#210a14", rim: "#ff9a8a" },
};

const Alps: React.FC<{ tone: Tone; horizon?: number; scroll?: number; sun?: boolean; moon?: boolean }> = ({ tone, horizon = 900, scroll = 0, sun, moon }) => {
  const c = TONES[tone];
  const id = `sky${tone}`;
  const far = ridge(scroll * 0.3, 260, 160, 460, 3, horizon);
  const mid = ridge(scroll * 0.6, 200, 110, 360, 9, horizon + 60);
  const near = ridge(scroll, 150, 60, 220, 17, horizon + 130);
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.sky[0]} />
          <stop offset="0.55" stopColor={c.sky[1]} />
          <stop offset="1" stopColor={c.sky[2]} />
        </linearGradient>
        <radialGradient id={`glow${tone}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.25" stopColor="#fff3cf" stopOpacity={0.95} />
          <stop offset="1" stopColor="#fff3cf" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
      {tone === "night" &&
        Array.from({ length: 46 }).map((_, i) => (
          <circle key={i} cx={hash(i) * W} cy={40 + hash(i + 50) * (horizon - 120)} r={1.4 + hash(i + 9) * 2.4} fill="#fff" opacity={0.3 + hash(i + 3) * 0.6} />
        ))}
      {sun && (
        <>
          <circle cx={800} cy={horizon - 60} r={230} fill="url(#glowdusk)" opacity={0.8} />
          <circle cx={800} cy={horizon - 60} r={84} fill="#ffe3b0" />
        </>
      )}
      {moon && (
        <>
          <circle cx={830} cy={330} r={190} fill="url(#glownight)" opacity={0.8} />
          <circle cx={830} cy={330} r={64} fill="#fff4cf" />
        </>
      )}
      <polygon points={`-80,${horizon + 200} ${far.join(" ")} ${W + 80},${horizon + 200}`} fill={c.far} />
      <polyline points={far.join(" ")} fill="none" stroke={c.rim} strokeWidth={3} opacity={0.35} />
      <polygon points={`-80,${horizon + 260} ${mid.join(" ")} ${W + 80},${horizon + 260}`} fill={c.mid} />
      <polyline points={mid.join(" ")} fill="none" stroke={c.rim} strokeWidth={3} opacity={0.25} />
      <polygon points={`-80,${horizon + 330} ${near.join(" ")} ${W + 80},${horizon + 330}`} fill={c.near} />
    </>
  );
};

const Pine: React.FC<{ x: number; y: number; s?: number; fill?: string }> = ({ x, y, s = 1, fill = "#16301f" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-7} y={-8} width={14} height={30} fill="#2a1a12" />
    <polygon points="0,-190 -52,-86 52,-86" fill={fill} />
    <polygon points="0,-140 -66,-40 66,-40" fill={fill} />
    <polygon points="0,-90 -78,8 78,8" fill={fill} />
  </g>
);

const Fog: React.FC<{ y: number; a?: number; drift?: number }> = ({ y, a = 0.35, drift = 0 }) => (
  <g opacity={a}>
    {[0, 1, 2, 3].map((i) => (
      <ellipse key={i} cx={((i * 360 + drift) % 1500) - 200} cy={y + (i % 2) * 40} rx={340} ry={70} fill="#e8eaff" />
    ))}
  </g>
);

const RuleBadge: React.FC<{ n: number; t0: number }> = ({ n, t0 }) => {
  const p = usePop(t0, 11);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        top: 345,
        transform: `scale(${p}) rotate(${-3 + (1 - p) * -10}deg)`,
        transformOrigin: "left center",
        background: "#ffd166",
        color: INK,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 54,
        padding: "8px 30px",
        borderRadius: 18,
        border: `6px solid ${INK}`,
        boxShadow: "0 8px 0 #120c1a",
      }}
    >
      ПРАВИЛО {n}
    </div>
  );
};

const Waves: React.FC<{ x: number; y: number; w: number; f: number; speed?: number; color?: string }> = ({ x, y, f, speed = 8, color = "#cfeaff" }) => (
  <g opacity={0.8}>
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${x} ${y + i * 26} q 40 -12 80 0 t 80 0 t 80 0 t 80 0`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeDasharray="70 50" strokeDashoffset={-(f * speed + i * 40)} />
    ))}
  </g>
);

// ============ СЦЕНЫ ============

// 1 — хук: запрещающий знак над ручьём
export const M1: React.FC<{ dur: number }> = ({ dur }) => {
  const { f } = useT();
  const sign = usePop(1.55, 9);
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={540} oy={1000}>
      <Svg>
        <Alps tone="dusk" horizon={900} scroll={f * 0.6} sun />
        <defs>
          <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b5a3a" />
            <stop offset="1" stopColor="#14241c" />
          </linearGradient>
          <linearGradient id="cr" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fd8ff" />
            <stop offset="1" stopColor="#2f86c8" />
          </linearGradient>
        </defs>
        <polygon points="0,900 1080,900 1080,1920 0,1920" fill="url(#g1)" />
        {[60, 160, 880, 990].map((x, i) => (
          <Pine key={i} x={x} y={930 + (i % 2) * 24} s={0.5 + (i % 2) * 0.2} />
        ))}
        <polygon points="526,900 556,900 880,1920 330,1920" fill="url(#cr)" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const k = ((f * 0.02 + i / 6) % 1);
          const y = 910 + k * k * 900;
          const half = 14 + (y - 900) * 0.3;
          return <rect key={i} x={541 + (y - 900) * 0.18 - half * 0.5} y={y} width={half} height={4 + k * 8} rx={3} fill="#fff" opacity={0.6} />;
        })}
        <Fog y={930} a={0.25} drift={f * 1.2} />
        <g transform={`translate(700 1010) scale(${sign})`} opacity={Math.min(1, sign * 2)}>
          <circle r={180} fill="rgba(20,10,30,0.35)" />
          <circle r={160} fill="none" stroke="#ff2f4d" strokeWidth={34} />
          <path d="M -26 -60 q 30 -22 52 0 t 52 0" transform="translate(-26 0)" fill="none" stroke="#bfe6ff" strokeWidth={14} strokeLinecap="round" />
          <path d="M -80 10 q 30 -22 52 0 t 52 0 t 52 0" fill="none" stroke="#bfe6ff" strokeWidth={14} strokeLinecap="round" />
          <path d="M -80 60 q 30 -22 52 0 t 52 0 t 52 0" fill="none" stroke="#bfe6ff" strokeWidth={14} strokeLinecap="round" />
          <line x1={-112} y1={-112} x2={112} y2={112} stroke="#ff2f4d" strokeWidth={34} strokeLinecap="round" />
        </g>
        <G xc={230} s={0.58} ground={1160} emotion="determined" action="march" />
      </Svg>
    </Cam>
  );
};

// 2 — заблудился: туман, развилка
export const M2: React.FC<{ dur: number }> = ({ dur }) => {
  const { f } = useT();
  return (
    <Cam dur={dur} z0={1} z1={1.12} ox={540} oy={900}>
      <Svg>
        <Alps tone="dusk" horizon={880} scroll={f * 0.3} />
        <rect x={0} y={880} width={W} height={H - 880} fill="#1d2a24" />
        <ellipse cx={540} cy={1230} rx={420} ry={60} fill="#3a3326" />
        {/* столб с тремя стрелками без надписей */}
        <rect x={792} y={760} width={22} height={470} fill="#4a3322" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((i) => (
          <polygon key={i} points={`${i % 2 ? 750 : 814},${800 + i * 90} ${i % 2 ? 940 : 1010},${800 + i * 90} ${i % 2 ? 940 : 1010},${850 + i * 90} ${i % 2 ? 750 : 814},${850 + i * 90}`} fill="#8c6a43" stroke={INK} strokeWidth={5} transform={`rotate(${(i - 1) * 8} 800 ${825 + i * 90})`} />
        ))}
        <Pine x={140} y={1210} s={1.0} fill="#10241a" />
        <Pine x={280} y={1180} s={0.7} fill="#10241a" />
        <G xc={470} s={0.74} ground={1210} emotion="scared" action="idle" />
        {[0, 1, 2].map((i) => (
          <text key={i} x={300 + i * 190} y={640 + Math.sin(f / 9 + i * 2) * 14 - i * 24} fontFamily={FONT} fontSize={120 - i * 12} fill="#ffd166" stroke={INK} strokeWidth={8} paintOrder="stroke" transform={`rotate(${Math.sin(f / 10 + i) * 8} ${300 + i * 190} 640)`}>
            ?
          </text>
        ))}
        <Fog y={1000} a={0.4} drift={f * 2} />
        <Fog y={1230} a={0.3} drift={-f * 1.5 + 700} />
      </Svg>
    </Cam>
  );
};

// 3 — «все думают»: мысль о ручье, который выведет к людям
export const M3: React.FC<{ dur: number }> = ({ dur }) => {
  const { f } = useT();
  const b = usePop(5.9, 12);
  return (
    <Cam dur={dur} z0={1.04} z1={1} ox={540} oy={900}>
      <Svg>
        <Alps tone="dusk" horizon={940} scroll={f * 0.2} sun />
        <rect x={0} y={940} width={W} height={H - 940} fill="#26382a" />
        <Pine x={940} y={1180} s={0.9} />
        <Pine x={1030} y={1150} s={0.6} />
        <G xc={260} s={0.64} ground={1220} emotion="calm" action="point" />
        <defs>
          <clipPath id="bub">
            <ellipse cx={680} cy={560} rx={310} ry={230} />
          </clipPath>
        </defs>
        <circle cx={430} cy={820} r={16 * b} fill="#fff" stroke={INK} strokeWidth={4} />
        <circle cx={480} cy={740} r={26 * b} fill="#fff" stroke={INK} strokeWidth={4} />
        <g transform={`translate(680 560) scale(${b}) translate(-680 -560)`}>
          <ellipse cx={680} cy={560} rx={314} ry={234} fill="#fff" stroke={INK} strokeWidth={7} />
          <g clipPath="url(#bub)">
            <rect x={360} y={330} width={640} height={460} fill="#8fd0ff" />
            <polygon points="360,600 520,420 640,560 760,400 1000,640 1000,800 360,800" fill="#7aa58a" />
            <polygon points="360,700 1000,700 1000,800 360,800" fill="#5f9a62" />
            <path d="M 480 430 Q 560 560 640 620 T 760 720 L 700 720 Q 620 650 560 600 Q 500 540 460 440 Z" fill="#3fa0e8" />
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${780 + i * 70} ${690 - (i % 2) * 18})`}>
                <rect x={-24} y={-30} width={48} height={40} fill="#f1d6a8" stroke={INK} strokeWidth={4} />
                <polygon points="-30,-30 0,-60 30,-30" fill="#c9503e" stroke={INK} strokeWidth={4} />
                <rect x={-7} y={-20} width={14} height={14} fill="#ffd25e" />
              </g>
            ))}
            <circle cx={840} cy={600 - ((f * 1.2) % 40)} r={14} fill="#fff" opacity={0.5} />
          </g>
        </g>
        <Fog y={1250} a={0.18} drift={f} />
      </Svg>
    </Cam>
  );
};

// 4 — «Нет.»
export const M4: React.FC<{ dur: number }> = ({ dur }) => {
  const { f } = useT();
  const p = spring({ frame: f, fps: 30, config: { damping: 7, mass: 0.7 } });
  const shake = f < 14 ? (hash(f) - 0.5) * 22 : 0;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Svg>
        <Alps tone="red" horizon={940} />
        <rect x={0} y={940} width={W} height={H - 940} fill="#1a0810" />
        <g transform={`translate(${shake} ${-shake * 0.6})`}>
          <g transform={`translate(540 800) rotate(${-7 + (1 - p) * 20}) scale(${0.3 + p * 0.7})`}>
            <text textAnchor="middle" y={130} fontFamily={FONT} fontWeight={900} fontSize={400} fill="#ff2f4d" stroke="#fff" strokeWidth={22} paintOrder="stroke" style={{ textShadow: "0 18px 0 #120c1a" }}>
              НЕТ
            </text>
          </g>
        </g>
        <G xc={540} s={0.52} ground={1200} emotion="shock" action="idle" />
      </Svg>
    </Cam>
  );
};

// 5 — ручей идёт к обрыву (панорама вправо)
export const M5: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, t } = useT();
  const k = interpolate(f, [0, dur], [0, 1], clamp);
  const warn = usePop(10.28, 9);
  const heroX = 120 + k * 560;
  return (
    <Cam dur={dur} z0={1} z1={1.05} px={-330} ox={540} oy={900}>
      <Svg>
        <Alps tone="dusk" horizon={860} scroll={f * 0.5} sun />
        <defs>
          <linearGradient id="abyss" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a2a5c" />
            <stop offset="1" stopColor="#0b0a1c" />
          </linearGradient>
          <linearGradient id="plat" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a4a52" />
            <stop offset="1" stopColor="#22222c" />
          </linearGradient>
        </defs>
        <rect x={900} y={980} width={1000} height={940} fill="url(#abyss)" />
        <Fog y={1500} a={0.45} drift={f * 1.4} />
        <polygon points="-200,1000 960,1000 930,1920 -200,1920" fill="url(#plat)" />
        <rect x={-200} y={1000} width={1160} height={14} fill="#7a7a86" />
        {/* ручей */}
        <path d="M -200 1090 Q 200 1070 520 1100 T 940 1090 L 940 1180 Q 600 1190 300 1175 T -200 1180 Z" fill="#4aa6ec" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${-100 + ((f * 9 + i * 280) % 1100)} ${1110 + (i % 2) * 36} l 70 -6`} stroke="#d8f0ff" strokeWidth={6} strokeLinecap="round" />
        ))}
        <path d="M 940 1090 q 40 4 60 60 l -60 30 Z" fill="#4aa6ec" />
        {/* знак опасности у края */}
        <g transform={`translate(930 900) scale(${warn})`}>
          <polygon points="0,-110 100,60 -100,60" fill="#ffd166" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <text textAnchor="middle" y={34} fontFamily={FONT} fontSize={110} fill={INK}>
            !
          </text>
        </g>
        <G xc={heroX} s={0.42} ground={1070} emotion={t > 10.1 ? "scared" : "calm"} action="march" />
      </Svg>
    </Cam>
  );
};

// 6 — водопад, герой соскальзывает
export const M6: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, t } = useT();
  const slip = Math.max(0, t - 13.7);
  const dy = slip * slip * 1700;
  return (
    <Cam dur={dur} z0={1.02} z1={1.0} ox={540} oy={1000}>
      <Svg>
        <Alps tone="dusk" horizon={700} scroll={0} />
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2d2a3c" />
            <stop offset="1" stopColor="#14131f" />
          </linearGradient>
          <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e6f6ff" />
            <stop offset="1" stopColor="#8fc8f0" stopOpacity={0.6} />
          </linearGradient>
        </defs>
        <rect x={0} y={760} width={W} height={H - 760} fill="url(#wall)" />
        <rect x={0} y={750} width={620} height={30} fill="#5a5870" />
        <path d="M 0 710 L 620 710 L 660 760 L 0 760 Z" fill="#4aa6ec" opacity={0.95} />
        <rect x={620} y={740} width={190} height={900} fill="url(#fall)" />
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={i} x={630 + i * 20} y={760 + ((f * (26 + (i % 3) * 7) + i * 140) % 880)} width={6} height={90} rx={3} fill="#fff" opacity={0.8} />
        ))}
        <ellipse cx={715} cy={1630} rx={280} ry={80} fill="#e8f6ff" opacity={0.5} />
        <polygon points="810,740 1080,640 1080,1920 810,1920" fill="#201e30" />
        <G xc={470} s={0.5} ground={780} emotion="scared" action="panic" dy={dy} />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={560 + i * 14} cy={790 + ((f * 7 + i * 60) % 400) * (t > 13.4 ? 1 : 0)} r={6 + i} fill="#6b6980" />
        ))}
      </Svg>
    </Cam>
  );
};

// 7 — правило 1: наверх, на гребень
export const M7: React.FC<{ dur: number }> = ({ dur }) => {
  const { f } = useT();
  const k = interpolate(f, [0, dur], [0, 1], clamp);
  const x = 230 + k * 520;
  const gy = 1390 - 0.5 * x;
  const s = 0.64 - k * 0.2;
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={600} oy={1000}>
      <Svg>
        <Alps tone="gold" horizon={820} scroll={f * 0.4} sun />
        <polygon points="0,1390 1080,850 1080,1920 0,1920" fill="#3b4a3a" />
        <polygon points="0,1390 1080,850 1080,880 0,1420" fill="#8a7a58" />
        {[130, 330, 560].map((px, i) => (
          <Pine key={i} x={px} y={1480 - px * 0.42 + 160} s={0.7 - i * 0.12} />
        ))}
        {/* флажок на гребне */}
        <g transform={`translate(985 ${850 - 6})`}>
          <rect x={-3} y={-110} width={6} height={110} fill={INK} />
          <polygon points="3,-110 70,-90 3,-70" fill="#ffd166" stroke={INK} strokeWidth={4} />
        </g>
        <G xc={x} s={s} ground={gy + 10} emotion="determined" action="march" />
        <RuleBadge n={1} t0={14.5} />
      </Svg>
    </Cam>
  );
};

// 8 — с гребня видно дорогу
export const M8: React.FC<{ dur: number }> = ({ dur }) => {
  const { f } = useT();
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Svg>
        <Alps tone="gold" horizon={840} scroll={0} sun />
        <rect x={0} y={840} width={W} height={H - 840} fill="#46603f" />
        <rect x={0} y={840} width={W} height={70} fill="#9fb8a0" opacity={0.65} />
        {/* дорога вдали */}
        <polygon points="520,860 640,860 1080,1030 1080,1070" fill="#555566" />
        <polygon points="430,860 520,860 140,1060 0,1060 0,1010" fill="#555566" opacity={0} />
        <path d="M 520 862 L 1080 1050" stroke="#e8e8f0" strokeWidth={4} strokeDasharray="22 26" strokeDashoffset={-f * 3} />
        {[0, 1, 2].map((i) => {
          const k = ((f * 0.012 + i / 3) % 1);
          return <circle key={i} cx={560 + k * 420} cy={868 + k * 150} r={4 + k * 8} fill="#fff6c0" />;
        })}
        <circle cx={800} cy={940} r={120} fill="none" stroke="#ffd166" strokeWidth={8} strokeDasharray="14 14" opacity={0.9} strokeDashoffset={-f} />
        <polygon points="-40,1140 420,1100 560,1920 -40,1920" fill="#2e3e30" stroke="#1a2420" strokeWidth={6} />
        <Pine x={90} y={1130} s={0.8} />
        <G xc={290} s={0.62} ground={1160} emotion="relieved" action="point" />
      </Svg>
    </Cam>
  );
};

// 9 — правило 2: три сигнала
export const M9: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, t } = useT();
  const num = usePop(19.2, 8);
  const glow = Math.max(pulse(t, 19.95), pulse(t, 20.3), pulse(t, 20.65));
  const s = 0.62;
  const xc = 330;
  const gy = 1190;
  const hx = xc - 200 * s + 510 * s;
  const hy = gy + 8 - 728 * s + 308 * s;
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={1000}>
      <Svg>
        <Alps tone="night" horizon={900} scroll={f * 0.2} moon />
        <rect x={0} y={900} width={W} height={H - 900} fill="#0d1226" />
        <polygon points="120,1210 250,1110 470,1100 560,1210" fill="#262b45" stroke={INK} strokeWidth={5} />
        <polygon points={`${hx},${hy} ${hx + 520},${hy - 520} ${hx + 600},${hy - 380}`} fill="#fff4b0" opacity={glow * 0.55} />
        <circle cx={hx + 6} cy={hy - 2} r={14 + glow * 16} fill="#fff9d0" opacity={0.55 + glow * 0.4} />
        <G xc={xc} s={s} ground={gy} emotion="determined" action="point" />
        <g transform={`translate(780 640) scale(${num}) rotate(${(1 - num) * 20})`}>
          <text textAnchor="middle" y={150} fontFamily={FONT} fontWeight={900} fontSize={430} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke" opacity={0.95 + glow * 0.05} style={{ filter: `drop-shadow(0 0 ${20 + glow * 40}px rgba(255,209,102,0.9))` }}>
            3
          </text>
        </g>
        <RuleBadge n={2} t0={18.9} />
      </Svg>
    </Cam>
  );
};

// 10 — свисток и свет: три — пауза — три
export const M10: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, t } = useT();
  const pA = [22.9, 23.2, 23.5];
  const pB = [24.5, 24.82, 25.14];
  const all = [...pA, ...pB];
  const ring = Math.max(...all.map((x) => pulse(t, x, 0.35)));
  const lit = all.map((x) => t >= x);
  const s = 0.62;
  const xc = 540;
  const gy = 1200;
  const headX = xc;
  const headY = gy + 8 - 728 * s + 140 * s;
  return (
    <Cam dur={dur} z0={1.04} z1={1} ox={540} oy={1000}>
      <Svg>
        <Alps tone="night" horizon={950} scroll={f * 0.15} moon />
        <rect x={0} y={950} width={W} height={H - 950} fill="#0d1226" />
        <polygon points="300,1220 380,1130 700,1120 790,1220" fill="#262b45" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={headX + 30} cy={headY + 40} r={90 + ring * 260 + i * 90 * ring} fill="none" stroke="#bfe6ff" strokeWidth={10 - i * 2} opacity={ring * (0.8 - i * 0.2)} />
        ))}
        <G xc={xc} s={s} ground={gy} emotion="determined" action="phone" />
        <g transform={`translate(${headX + 50} ${headY + 78}) rotate(-20)`}>
          <rect x={-16} y={-8} width={36} height={16} rx={8} fill="#ffd166" stroke={INK} strokeWidth={4} />
        </g>
        {/* ряд: ●●● пауза ●●● */}
        <g transform="translate(540 520)">
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={-330 + i * 84} cy={0} r={34} fill={lit[i] ? "#ffd166" : "rgba(255,255,255,0.12)"} stroke={INK} strokeWidth={6} />
          ))}
          <g transform="translate(0 0)" opacity={t >= 23.6 && t < 24.5 ? 1 : 0.35}>
            <rect x={-30} y={-34} width={20} height={68} rx={6} fill="#fff" stroke={INK} strokeWidth={5} />
            <rect x={10} y={-34} width={20} height={68} rx={6} fill="#fff" stroke={INK} strokeWidth={5} />
          </g>
          {[3, 4, 5].map((i, j) => (
            <circle key={i} cx={96 + j * 84} cy={0} r={34} fill={lit[i] ? "#ffd166" : "rgba(255,255,255,0.12)"} stroke={INK} strokeWidth={6} />
          ))}
        </g>
      </Svg>
    </Cam>
  );
};

// 11 — правило 3: под скалу, подальше от воды
export const M11: React.FC<{ dur: number }> = ({ dur }) => {
  const { f } = useT();
  return (
    <Cam dur={dur} z0={1.1} z1={1} ox={400} oy={1000}>
      <Svg>
        <Alps tone="night" horizon={920} scroll={f * 0.1} moon />
        <rect x={0} y={920} width={W} height={H - 920} fill="#0b1022" />
        {/* ручей справа */}
        <path d="M 760 1010 Q 900 1040 1000 1000 L 1100 1010 L 1100 1200 L 700 1200 Z" fill="#2a6aa8" opacity={0.9} />
        <Waves x={720} y={1060} w={360} f={f} />
        <g transform="translate(900 960)">
          <line x1={-60} y1={-60} x2={60} y2={60} stroke="#ff2f4d" strokeWidth={18} strokeLinecap="round" />
          <line x1={60} y1={-60} x2={-60} y2={60} stroke="#ff2f4d" strokeWidth={18} strokeLinecap="round" />
        </g>
        {/* скала-навес */}
        <path d="M -40 1230 L -40 760 Q 220 700 520 800 Q 640 840 620 960 L 560 960 Q 520 900 420 890 L 300 1230 Z" fill="#2c2a40" stroke={INK} strokeWidth={6} />
        <path d="M 120 1230 Q 140 1000 300 980 Q 460 1000 480 1230 Z" fill="#121022" />
        <G xc={310} s={0.4} ground={1230} emotion="calm" action="idle" />
        <RuleBadge n={3} t0={25.5} />
        <Fog y={1180} a={0.15} drift={f} />
      </Svg>
    </Cam>
  );
};

// 12 — связи нет
export const M12: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, t } = useT();
  const p = usePop(30.3, 8);
  const blink = Math.floor(f / 8) % 2 === 0;
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={1000}>
      <Svg>
        <Alps tone="night" horizon={900} scroll={0} />
        <rect x={0} y={900} width={W} height={H - 900} fill="#090d1c" />
        <Pine x={120} y={1230} s={1.1} fill="#0b1a14" />
        <Pine x={980} y={1220} s={0.9} fill="#0b1a14" />
        <G xc={330} s={0.7} ground={1230} emotion="shock" action="phone" />
        <g transform={`translate(760 640) scale(${p}) rotate(${(1 - p) * -14})`}>
          <rect x={-130} y={-230} width={260} height={460} rx={36} fill="#10131f" stroke="#cfd6ff" strokeWidth={10} />
          <rect x={-112} y={-206} width={224} height={412} rx={22} fill="#0b0f1d" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-76 + i * 38} y={-110 - i * 22} width={22} height={40 + i * 22} rx={4} fill="#4a5070" />
          ))}
          <line x1={-100} y1={-120} x2={100} y2={40} stroke="#ff2f4d" strokeWidth={16} strokeLinecap="round" opacity={blink ? 1 : 0.5} />
          <text textAnchor="middle" y={130} fontFamily={FONT} fontWeight={900} fontSize={46} fill="#ff6b8b" stroke={INK} strokeWidth={6} paintOrder="stroke">
            НЕТ СЕТИ
          </text>
        </g>
        <Fog y={1180} a={0.25} drift={f * 1.2} />
        {t > 0 && null}
      </Svg>
    </Cam>
  );
};

// 13 — Часть 2 — скоро
export const M13: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, t } = useT();
  const a = usePop(31.5, 9);
  const b = usePop(32.1, 9);
  const k = interpolate(f, [0, dur], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Svg>
        <Alps tone="night" horizon={1000} scroll={f * 0.5} moon />
        <rect x={0} y={1000} width={W} height={H - 1000} fill="#090d1c" />
        <polygon points="0,1920 480,1080 600,1080 1080,1920" fill="#14193a" />
        <g transform={`translate(540 640) scale(${a})`}>
          <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={220} fill="#fff" stroke={INK} strokeWidth={26} paintOrder="stroke" style={{ filter: "drop-shadow(0 0 30px rgba(143,180,255,0.8))" }}>
            ЧАСТЬ 2
          </text>
        </g>
        <g transform={`translate(540 840) scale(${b})`}>
          <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={140} fill="#ffd166" stroke={INK} strokeWidth={20} paintOrder="stroke" opacity={0.7 + Math.abs(Math.sin(f / 7)) * 0.3}>
            СКОРО
          </text>
        </g>
        <G xc={540} s={0.2 + (1 - k) * 0.08} ground={1250 - k * 140} emotion="calm" action="march" />
      </Svg>
    </Cam>
  );
};

// 14 — перешли тому, кому пригодится
export const M14: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, t, st } = useT();
  const k = interpolate(t, [33.9, 34.7], [0, 1], clamp);
  const ax = 330 + k * 430;
  const ay = 760 - Math.sin(k * Math.PI) * 220;
  const done = usePop(34.8, 9);
  void st;
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={900}>
      <Svg>
        <Alps tone="gold" horizon={930} scroll={f * 0.2} sun />
        <rect x={0} y={930} width={W} height={H - 930} fill="#46603f" />
        <Pine x={540} y={1100} s={0.5} />
        <g transform={`translate(540 560)`}>
          <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill="#fff" stroke={INK} strokeWidth={22} paintOrder="stroke">
            ПЕРЕШЛИ
          </text>
        </g>
        <G xc={250} s={0.6} ground={1210} emotion="relieved" action="wave" />
        <G xc={830} s={0.6} ground={1210} look={FRIEND} emotion={t > 34.7 ? "relieved" : "calm"} action="idle" flip />
        <g transform={`translate(${ax} ${ay}) rotate(${-20 + k * 30})`} opacity={k > 0 && k < 1 ? 1 : 0}>
          <polygon points="-50,-26 54,0 -50,26 -30,0" fill="#5ee7ff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
        <g transform={`translate(830 760) scale(${done})`}>
          <rect x={-110} y={-50} width={220} height={90} rx={34} fill="#5ee7ff" stroke={INK} strokeWidth={6} />
          <path d="M -40 0 l 26 26 l 56 -56" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Svg>
    </Cam>
  );
};
