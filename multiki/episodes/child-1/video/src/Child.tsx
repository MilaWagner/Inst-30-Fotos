import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

const DAD: Look = {
  skin: "#f0c4a0",
  skinShade: "#d4a07c",
  hair: "#4a3b32",
  top: "#6fb7d6",
  topDark: "#4f8fb0",
  pants: "#8a7a64",
  beard: "#3a2e26",
};
const KID: Look = {
  skin: "#f6cfae",
  skinShade: "#dba883",
  hair: "#8a5a3a",
  top: "#ffd23f",
  topDark: "#e0a800",
  pants: "#4a5a8a",
  cap: "#e63946",
};
const GUARD: Look = {
  skin: "#e9b894",
  skinShade: "#cc9670",
  hair: "#3a3a44",
  top: "#3b5b8a",
  topDark: "#27406a",
  pants: "#27406a",
  cap: "#1f2f4f",
  mustache: true,
};

const GROUND = 1250;
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; look?: Look; flip?: boolean; ground?: number; dy?: number }> = ({
  xc,
  s = 0.9,
  emotion = "calm",
  action = "idle",
  look = DAD,
  flip,
  ground = GROUND,
  dy = 0,
}) => <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground + 8 - 728 * s + dy} scale={s} flip={flip} />;

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- пастельный парк ----------
const Park: React.FC<{ scroll?: number; warm?: number }> = ({ scroll = 0, warm = 0 }) => {
  const f = useCurrentFrame();
  const treePeriod = 420;
  const base = Math.floor((scroll * 0.6) / treePeriod);
  const off = scroll * 0.6 - base * treePeriod;
  const trees: React.ReactNode[] = [];
  for (let i = -1; i <= Math.ceil(W / treePeriod) + 1; i++) {
    const idx = i + base;
    const x = i * treePeriod - off + 120;
    const h = 220 + hash(idx) * 140;
    trees.push(
      <g key={i}>
        <rect x={x - 14} y={1180 - h * 0.6} width={28} height={h * 0.6 + 40} fill="#b58a6a" />
        <circle cx={x} cy={1180 - h * 0.7} r={h * 0.5} fill={["#a8dba0", "#b9e6a8", "#98d1a0"][idx & 1 ? 0 : hash(idx + 2) > 0.5 ? 1 : 2]} />
        <circle cx={x - h * 0.28} cy={1180 - h * 0.55} r={h * 0.32} fill="#bfe8b0" />
        <circle cx={x + h * 0.3} cy={1180 - h * 0.58} r={h * 0.3} fill="#a3d89b" />
      </g>
    );
  }
  return (
    <Svg>
      <defs>
        <linearGradient id="psky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={warm > 0 ? "#ffd9b8" : "#cfe9ff"} />
          <stop offset="1" stopColor={warm > 0 ? "#ffb4a2" : "#fff1dc"} />
        </linearGradient>
        <linearGradient id="pgrass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c6ebb4" />
          <stop offset="1" stopColor="#9fd49a" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#psky)" />
      <circle cx={860} cy={300} r={rad(warm)} fill={warm > 0 ? "#fff0c2" : "#fff7cc"} opacity={0.9} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${((i * 480 + f * 0.4 - scroll * 0.2) % 1400) - 200} ${220 + i * 90})`} opacity={0.9}>
          <ellipse cx={0} cy={0} rx={130} ry={44} fill="#fff" />
          <ellipse cx={70} cy={-20} rx={80} ry={38} fill="#fff" />
          <ellipse cx={-70} cy={-12} rx={70} ry={34} fill="#fff" />
        </g>
      ))}
      <ellipse cx={300} cy={1190} rx={620} ry={200} fill="#b5e3a8" />
      <ellipse cx={900} cy={1210} rx={640} ry={190} fill="#a9dc9f" />
      {trees}
      <rect x={0} y={1180} width={W} height={H - 1180} fill="url(#pgrass)" />
      <path d={`M 0 1300 Q 540 1240 ${W} 1300 L ${W} 1620 Q 540 1560 0 1620 Z`} fill="#f3e3c3" />
      {Array.from({ length: 22 }).map((_, i) => (
        <circle key={i} cx={((hash(i) * 1300 - scroll * 0.9) % 1300 + 1300) % 1300 - 100} cy={1650 + hash(i + 9) * 230} r={6 + hash(i + 3) * 6} fill={["#ffadc2", "#fff3a0", "#ffffff"][i % 3]} />
      ))}
    </Svg>
  );
};
const rad = (warm: number) => (warm > 0 ? 130 : 80);

// ---------- прохожие ----------
const Crowd: React.FC<{ n?: number; speed?: number; seed?: number; alpha?: number }> = ({ n = 12, speed = 1, seed = 1, alpha = 1 }) => {
  const f = useCurrentFrame();
  const cols = ["#ffb3c1", "#b8c0ff", "#ffd6a5", "#caffbf", "#9bf6ff", "#fdffb6", "#d0bfff"];
  return (
    <g opacity={alpha}>
      {Array.from({ length: n }).map((_, i) => {
        const dir = hash(i + seed) > 0.5 ? 1 : -1;
        const sp = (0.8 + hash(i + 7 + seed) * 1.6) * speed;
        const x = ((hash(i * 3 + seed) * 1500 + dir * f * sp * 3) % 1500 + 1500) % 1500 - 210;
        const y = 1290 + hash(i + 21 + seed) * 190;
        const sc = 0.62 + (y - 1290) / 520;
        const sw = Math.sin(f / 4 + i) * 12;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc * dir} ${sc})`}>
            <ellipse cx={0} cy={0} rx={50} ry={10} fill="#000" opacity={0.15} />
            <rect x={-22} y={-110} width={18} height={110} rx={8} fill="#6b6f8a" transform={`rotate(${sw} -13 -110)`} />
            <rect x={4} y={-110} width={18} height={110} rx={8} fill="#6b6f8a" transform={`rotate(${-sw} 13 -110)`} />
            <rect x={-34} y={-250} width={68} height={150} rx={26} fill={cols[i % cols.length]} stroke="#8d7f8f" strokeWidth={3} />
            <circle cx={0} cy={-290} r={32} fill="#f6d2b4" stroke="#8d7f8f" strokeWidth={3} />
            <path d={`M -32 -296 Q 0 -340 32 -296`} fill={["#6b4a3a", "#2e2a30", "#c9a063", "#a0522d"][i % 4]} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- ребёнок-пиктограмма ----------
const KidFig: React.FC<{ x: number; y: number; s?: number; walk?: boolean; alpha?: number }> = ({ x, y, s = 1, walk, alpha = 1 }) => {
  const f = useCurrentFrame();
  const sw = walk ? Math.sin(f / 4) * 16 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={alpha}>
      <ellipse cx={0} cy={0} rx={60} ry={10} fill="#000" opacity={0.15} />
      <rect x={-28} y={-120} width={22} height={120} rx={10} fill="#4a5a8a" transform={`rotate(${sw} -17 -120)`} />
      <rect x={6} y={-120} width={22} height={120} rx={10} fill="#4a5a8a" transform={`rotate(${-sw} 17 -120)`} />
      <rect x={-44} y={-270} width={88} height={160} rx={30} fill="#ffd23f" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-320} r={46} fill="#f6cfae" stroke={INK} strokeWidth={5} />
      <path d="M -48 -330 Q 0 -400 48 -330 Z" fill="#e63946" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-388} r={12} fill="#e63946" stroke={INK} strokeWidth={4} />
      <circle cx={-16} cy={-316} r={5} fill={INK} />
      <circle cx={16} cy={-316} r={5} fill={INK} />
    </g>
  );
};

const Pill: React.FC<{ x: number; y: number; w: number; text: string; fill: string; color?: string; sc?: number; size?: number }> = ({ x, y, w, text, fill, color = "#3a3050", sc = 1, size = 44 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <rect x={-w / 2} y={-44} width={w} height={88} rx={44} fill={fill} stroke={INK} strokeWidth={5} />
    <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={color}>
      {text}
    </text>
  </g>
);

const Slash: React.FC<{ cx: number; cy: number; r: number; t: number }> = ({ cx, cy, r, t }) => {
  const k = spring({ frame: t, fps: 30, config: { damping: 12 } });
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      <circle r={r} fill="#fff" fillOpacity={0.85} stroke="#ff5d73" strokeWidth={12} />
      <line x1={-r * 0.7} y1={r * 0.7} x2={r * 0.7} y2={-r * 0.7} stroke="#ff5d73" strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};

type P = { dur: number };

// 1. Где, блядь, мой сын
export const C1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const kx = 900 + f * 3.5;
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={400} oy={1000}>
      <Park />
      <Svg>
        <Crowd n={13} speed={0.8} seed={2} />
        <KidFig x={kx} y={1330} s={0.5} walk alpha={Math.max(0.3, 1 - f / 60)} />
        <G xc={320} s={0.92} emotion="shock" action="panic" />
        <text x={560} y={640} fontFamily={FONT} fontSize={150} fill="#ff5d73" stroke={INK} strokeWidth={10} paintOrder="stroke" opacity={interpolate(f, [10, 16], [0, 1], clamp)}>
          ?!
        </text>
      </Svg>
    </Cam>
  );
};

// 2. Секунду назад держал за руку
export const C2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const g = 0.55 + Math.sin(f / 5) * 0.12;
  return (
    <Cam dur={dur} z0={1.05} z1={1.15} ox={400} oy={1000}>
      <Park />
      <Svg>
        <Crowd n={9} speed={0.4} seed={5} alpha={0.9} />
        <G xc={520} s={0.92} emotion="sad" action="idle" />
        {/* призрак ребёнка у руки */}
        <g opacity={g}>
          <KidFig x={300} y={1280} s={0.55} />
        </g>
        <path d="M 400 1090 Q 430 1060 460 1090" fill="none" stroke="#ff5d73" strokeWidth={8} strokeDasharray="10 14" />
        <rect width={W} height={H} fill="#fff" opacity={interpolate(f, [0, 8], [0.6, 0], clamp)} />
      </Svg>
    </Cam>
  );
};

// 3. Я не стал метаться
export const C3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={1000}>
      <Park />
      <Svg>
        <Crowd n={16} speed={2.6} seed={9} alpha={0.75} />
        {Array.from({ length: 5 }).map((_, i) => (
          <rect key={i} x={((i * 300 - f * 70) % 1400 + 1400) % 1400 - 200} y={1300 + (i % 3) * 70} width={220} height={7} rx={4} fill="#fff" opacity={0.5} />
        ))}
        <G xc={540} s={0.95} emotion="determined" action="idle" />
        <g transform="translate(780 520)">
          <polyline points="-90,40 -30,-40 20,40 80,-40" fill="none" stroke="#ff5d73" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Slash cx={780} cy={520} r={118} t={Math.max(0, f - 10)} />
      </Svg>
    </Cam>
  );
};

// 4. Замер и вспомнил, во что он одет
export const C4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const b = spring({ frame: Math.max(0, f - 6), fps: 30, config: { damping: 13 } });
  const c1 = spring({ frame: Math.max(0, f - 60), fps: 30, config: { damping: 9 } });
  const c2 = spring({ frame: Math.max(0, f - 96), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={400} oy={900}>
      <Park />
      <Svg>
        <Crowd n={7} speed={0.3} seed={3} alpha={0.5} />
        <G xc={290} s={0.95} emotion="determined" action="idle" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={430 + i * 46} cy={760 - i * 34} r={12 + i * 8} fill="#fff" stroke="#c9b6d9" strokeWidth={4} opacity={b} />
        ))}
        <g transform={`translate(700 530) scale(${b})`}>
          <path d="M -300 20 Q -340 -120 -190 -140 Q -150 -250 -20 -230 Q 110 -290 200 -190 Q 340 -190 330 -50 Q 380 90 250 150 Q 200 260 60 230 Q -60 290 -160 210 Q -300 200 -300 20 Z" fill="#fff" stroke="#c9b6d9" strokeWidth={8} />
          <KidFig x={0} y={150} s={0.62} />
        </g>
        <Pill x={500} y={930} w={250} text="жёлтая" fill="#ffd23f" sc={c1} />
        <Pill x={830} y={930} w={250} text="красная" fill="#ff6b6b" color="#fff" sc={c2} />
      </Svg>
    </Cam>
  );
};

// 5. Сказал охраннику, закрыть ворота
export const C5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const close = interpolate(f, [60, dur - 8], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.02} z1={1.1} ox={500} oy={1000}>
      <Park />
      <Svg>
        <defs>
          <clipPath id="gateclip">
            <rect x={700} y={760} width={340} height={500} />
          </clipPath>
        </defs>
        <rect x={670} y={700} width={40} height={560} fill="#d9c7a6" stroke={INK} strokeWidth={5} />
        <rect x={1030} y={700} width={40} height={560} fill="#d9c7a6" stroke={INK} strokeWidth={5} />
        <rect x={670} y={690} width={400} height={50} rx={14} fill="#c4b08a" stroke={INK} strokeWidth={5} />
        <g clipPath="url(#gateclip)">
          {[0, 1].map((k) => {
            const x0 = k === 0 ? 700 - 170 * (1 - close) : 870 + 170 * (1 - close);
            return (
              <g key={k}>
                <rect x={x0} y={780} width={170} height={470} fill="#6fa58d" fillOpacity={0.9} stroke={INK} strokeWidth={5} />
                {Array.from({ length: 6 }).map((_, i) => (
                  <line key={i} x1={x0 + 14 + i * 28} y1={790} x2={x0 + 14 + i * 28} y2={1240} stroke="#3d6b57" strokeWidth={8} />
                ))}
              </g>
            );
          })}
        </g>
        <G xc={190} s={0.86} emotion="determined" action="point" />
        <G xc={470} s={0.86} look={GUARD} emotion="calm" action="idle" flip />
        <Pill x={470} y={460} w={330} text="ЗАКРОЙТЕ ВОРОТА" fill="#fff" size={34} sc={spring({ frame: Math.max(0, f - 40), fps: 30, config: { damping: 10 } })} />
      </Svg>
    </Cam>
  );
};

// 6. Сам пошёл по кругу — карта
export const C6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pts: [number, number][] = [
    [540, 1480],
    [330, 1100],
    [780, 760],
  ];
  const t = interpolate(f, [4, dur - 4], [0, 2], clamp);
  const seg = Math.min(1, Math.floor(t));
  const k = t - seg > 0 && t < 2 ? t - seg : t >= 2 ? 1 : t - seg;
  const a = pts[seg];
  const b = pts[Math.min(2, seg + 1)];
  const px = a[0] + (b[0] - a[0]) * (t >= 2 ? 1 : k);
  const py = a[1] + (b[1] - a[1]) * (t >= 2 ? 1 : k);
  const pulse = (f % 24) / 24;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#f6ecd9" />
        <path d="M 40 360 Q 540 240 1040 380 L 1040 1600 Q 540 1700 40 1600 Z" fill="#cfeac0" stroke="#8cbf86" strokeWidth={8} />
        <path d="M 540 1600 L 540 1480 L 330 1100 L 560 940 L 780 760 L 560 520 L 330 1100 M 780 760 L 900 1100 L 540 1480" fill="none" stroke="#fff6df" strokeWidth={46} strokeLinejoin="round" strokeLinecap="round" />
        {/* фонтан */}
        <circle cx={330} cy={1100} r={84} fill="#9fd8ff" stroke={INK} strokeWidth={5} />
        <circle cx={330} cy={1100} r={36} fill="#d3eeff" />
        {/* качели */}
        <g transform="translate(780 760)">
          <rect x={-70} y={-60} width={140} height={14} fill="#c98a5c" />
          <line x1={-40} y1={-46} x2={-40} y2={30} stroke="#555" strokeWidth={6} />
          <line x1={40} y1={-46} x2={40} y2={30} stroke="#555" strokeWidth={6} />
          <rect x={-56} y={30} width={112} height={14} rx={6} fill="#e8505b" />
        </g>
        {/* карусель — ещё не проверена */}
        <g transform="translate(560 520)">
          <circle r={72} fill="#ffe2a8" stroke={INK} strokeWidth={5} />
          <circle r={72 + pulse * 60} fill="none" stroke="#ff5d73" strokeWidth={5} opacity={1 - pulse} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={70} fill="#ff5d73">
            ?
          </text>
        </g>
        {/* вход */}
        <text x={540} y={1650} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#6b5a40">
          ВХОД
        </text>
        {/* пройденный путь */}
        <polyline points={`540,1480 ${px},${py}`} fill="none" stroke="#ff7a8a" strokeWidth={14} strokeDasharray="26 18" strokeLinecap="round" />
        <circle cx={px} cy={py} r={34} fill="#ff7a8a" stroke={INK} strokeWidth={6} />
        {t >= 1 && (
          <g transform="translate(330 980)">
            <circle r={30} fill="#3ddc84" stroke={INK} strokeWidth={5} />
            <path d="M -14 0 L -3 12 L 16 -10" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {t >= 2 && (
          <g transform="translate(900 700)">
            <circle r={30} fill="#3ddc84" stroke={INK} strokeWidth={5} />
            <path d="M -14 0 L -3 12 L 16 -10" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </Svg>
    </Cam>
  );
};

// 7. Ребёнок обычно стоит там... или идёт к тому, что видел
export const C7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = spring({ frame: Math.max(0, f - 4), fps: 30, config: { damping: 13 } });
  const b = spring({ frame: Math.max(0, f - 84), fps: 30, config: { damping: 13 } });
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={800}>
      <Svg>
        <rect width={W} height={H} fill="#fff3d6" />
        {Array.from({ length: 16 }).map((_, i) => (
          <circle key={i} cx={hash(i) * W} cy={hash(i + 4) * 1300} r={14 + hash(i + 8) * 30} fill={["#ffd6e0", "#d6f0ff", "#e6ffd6"][i % 3]} opacity={0.7} />
        ))}
        <g transform={`translate(${-900 * (1 - a)} 0)`}>
          <rect x={80} y={340} width={920} height={400} rx={50} fill="#fff" stroke={INK} strokeWidth={6} />
          <g transform="translate(250 700)">
            <KidFig x={0} y={0} s={0.5} />
          </g>
          <g transform="translate(470 520)">
            <path d="M 0 0 C -50 -70 -40 -120 0 -120 C 40 -120 50 -70 0 0 Z" fill="#ff5d73" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={-84} r={14} fill="#fff" />
          </g>
          <text x={700} y={500} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#3a3050">
            ЖДЁТ
          </text>
          <text x={700} y={590} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#ff5d73">
            НА МЕСТЕ
          </text>
        </g>
        <g transform={`translate(${900 * (1 - b)} 0)`}>
          <rect x={80} y={820} width={920} height={400} rx={50} fill="#fff" stroke={INK} strokeWidth={6} />
          <g transform="translate(210 1180)">
            <KidFig x={0} y={0} s={0.5} walk />
          </g>
          <path d="M 330 1000 L 520 1000" stroke="#ff5d73" strokeWidth={12} strokeLinecap="round" strokeDasharray="8 18" />
          <polygon points="520,970 570,1000 520,1030" fill="#ff5d73" />
          <g transform="translate(680 1020)">
            <ellipse cx={0} cy={24} rx={44} ry={30} fill="#b9bfd0" stroke={INK} strokeWidth={4} />
            <circle cx={36} cy={-8} r={20} fill="#b9bfd0" stroke={INK} strokeWidth={4} />
            <polygon points="54,-10 76,-4 54,0" fill="#ffb347" />
            <path d="M -30 10 Q -60 -20 -78 6 Q -56 20 -30 30 Z" fill="#a0a6bc" stroke={INK} strokeWidth={4} />
          </g>
          <text x={840} y={1010} textAnchor="middle" fontFamily={FONT} fontSize={42} fill="#3a3050">
            ИДЁТ К
          </text>
          <text x={840} y={1080} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#ff5d73">
            ИНТЕРЕСНОМУ
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 8. У карусели увидел красную шапку
export const C8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const spot = spring({ frame: Math.max(0, f - 46), fps: 30, config: { damping: 8 } });
  const pulse = (f % 20) / 20;
  const rot = f * 3;
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={640} oy={900}>
      <Park />
      <Svg>
        <g transform="translate(700 980)">
          <ellipse cx={0} cy={260} rx={360} ry={50} fill="#000" opacity={0.15} />
          <rect x={-300} y={160} width={600} height={90} rx={30} fill="#ffd6a5" stroke={INK} strokeWidth={6} />
          {/* шапка за каруселью */}
          <g transform={`translate(${120 - (1 - spot) * 60} ${150 + (1 - spot) * 80})`}>
            <rect x={-50} y={10} width={100} height={90} rx={20} fill="#ffd23f" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={-20} r={44} fill="#f6cfae" stroke={INK} strokeWidth={5} />
            <path d="M -48 -30 Q 0 -100 48 -30 Z" fill="#e63946" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={-88} r={12} fill="#e63946" stroke={INK} strokeWidth={4} />
          </g>
          <rect x={-300} y={190} width={600} height={60} fill="#ffd6a5" stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3, 4].map((i) => {
            const ang = ((rot + i * 72) * Math.PI) / 180;
            const px = Math.cos(ang) * 220;
            const dz = Math.sin(ang);
            return (
              <g key={i} transform={`translate(${px} ${130 + dz * 14})`} opacity={dz > -0.9 ? 1 : 0.6}>
                <line x1={0} y1={-190} x2={0} y2={-10} stroke="#c0a070" strokeWidth={8} />
                <ellipse cx={0} cy={20} rx={52} ry={38} fill={["#ff8fab", "#8fd3ff", "#ffe066", "#b8f2a8", "#d0b8ff"][i]} stroke={INK} strokeWidth={5} />
              </g>
            );
          })}
          <polygon points="-340,-180 340,-180 0,-380" fill="#ff8fab" stroke={INK} strokeWidth={6} />
          <polygon points="-340,-180 -170,-180 0,-380" fill="#fff" opacity={0.35} />
          <polygon points="0,-380 170,-180 340,-180" fill="#fff" opacity={0.35} />
          <circle cx={0} cy={-394} r={18} fill="#ffe066" stroke={INK} strokeWidth={5} />
        </g>
        <circle cx={820} cy={1130} r={70 + pulse * 70} fill="none" stroke="#ff5d73" strokeWidth={8} opacity={(1 - pulse) * spot} />
        <G xc={210} s={0.88} emotion="calm" action={f > 44 ? "point" : "march"} />
      </Svg>
    </Cam>
  );
};

// 9. Он стоял и смотрел на голубей
export const C9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur - 10], [0, 1], { ...clamp, easing: out });
  const hx = -80 + t * 330;
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={1000}>
      <Park />
      <Svg>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const fl = Math.floor(f / 9 + i) % 8 === 0;
          const x = 780 + (i % 3) * 90 + (hash(i) - 0.5) * 40 + (fl ? Math.sin(f) * 8 : 0);
          const y = 1210 + Math.floor(i / 3) * 40 - (fl ? 24 : 0);
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <ellipse cx={0} cy={0} rx={34} ry={22} fill="#b9bfd0" stroke={INK} strokeWidth={4} />
              <circle cx={26} cy={-14} r={14} fill="#b9bfd0" stroke={INK} strokeWidth={4} />
              <polygon points="38,-16 52,-12 38,-8" fill="#ffb347" />
              <path d={`M -10 -6 Q -40 ${-30 - (fl ? 20 : 0)} -50 -4 Z`} fill="#a0a6bc" stroke={INK} strokeWidth={3} />
            </g>
          );
        })}
        <G xc={560} s={0.52} look={KID} emotion="calm" action="idle" ground={1330} />
        <G xc={hx} s={0.9} emotion={t > 0.85 ? "relieved" : "scared"} action={t > 0.9 ? "idle" : "march"} />
      </Svg>
    </Cam>
  );
};

// 10. Обнял
export const C10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.05} z1={1.12} ox={540} oy={1000}>
      <Park />
      <Svg>
        <G xc={460} s={0.95} emotion="relieved" action="hug" />
        <G xc={470} s={0.58} look={KID} emotion="relieved" action="idle" ground={1330} />
        {[0, 1, 2, 3, 4].map((i) => {
          const k = ((f + i * 14) % 70) / 70;
          return (
            <path
              key={i}
              transform={`translate(${380 + i * 60} ${760 - k * 280}) scale(${0.6 + (i % 2) * 0.3})`}
              d="M 0 0 C -30 -30 -40 -60 -20 -70 C -8 -76 0 -66 0 -60 C 0 -66 8 -76 20 -70 C 40 -60 30 -30 0 0 Z"
              fill="#ff7a8a"
              stroke={INK}
              strokeWidth={4}
              opacity={1 - k}
            />
          );
        })}
      </Svg>
    </Cam>
  );
};

// 11. Мороженое и домой
export const C11: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 5) * 10;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={1000}>
      <Park scroll={f * 7} warm={0} />
      <Svg>
        <G xc={400} s={0.9} emotion="relieved" action="march" />
        <G xc={640} s={0.52} look={KID} emotion="relieved" action="march" ground={1320} />
        <g transform={`translate(520 ${480 + bob})`}>
          <polygon points="-34,0 34,0 0,110" fill="#e0a85a" stroke={INK} strokeWidth={6} />
          <circle cx={-18} cy={-18} r={40} fill="#ffb3c7" stroke={INK} strokeWidth={6} />
          <circle cx={20} cy={-18} r={40} fill="#fff4b8" stroke={INK} strokeWidth={6} />
          <circle cx={0} cy={-58} r={36} fill="#b8f2e6" stroke={INK} strokeWidth={6} />
        </g>
      </Svg>
    </Cam>
  );
};

// 12. Я пережил этот день
export const C12: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur + 60], [0, 1], clamp);
  const word = spring({ frame: Math.max(0, f - 20), fps: 30, config: { damping: 9 } });
  const x = 330 + t * 120;
  const sc = 1 - t * 0.25;
  return (
    <Cam dur={dur + 60} z0={1} z1={1.06} ox={540} oy={900}>
      <Park warm={1} />
      <Svg>
        <rect width={W} height={H} fill="#ff8a65" opacity={0.15} />
        <g transform={`translate(${x} 1320) scale(${sc})`} fill="#4a3a58">
          {/* силуэты: папа и ребёнок, держатся за руки */}
          <ellipse cx={0} cy={0} rx={170} ry={16} fill="#000" opacity={0.2} />
          <rect x={-72} y={-250} width={50} height={250} rx={22} />
          <rect x={-10} y={-250} width={50} height={250} rx={22} />
          <rect x={-88} y={-560} width={150} height={330} rx={60} />
          <circle cx={-12} cy={-620} r={64} />
          <rect x={30} y={-440} width={150} height={26} rx={13} />
          <g transform="translate(190 0)">
            <rect x={-22} y={-140} width={24} height={140} rx={10} />
            <rect x={10} y={-140} width={24} height={140} rx={10} />
            <rect x={-34} y={-300} width={74} height={170} rx={30} />
            <circle cx={4} cy={-340} r={40} />
            <path d="M -40 -350 Q 4 -410 48 -350 Z" fill="#e63946" />
          </g>
        </g>
        <g transform={`translate(540 560) scale(${word})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#fff" stroke="#e05a6e" strokeWidth={16} paintOrder="stroke">
            НАШЁЛСЯ
          </text>
        </g>
      </Svg>
    </Cam>
  );
};
