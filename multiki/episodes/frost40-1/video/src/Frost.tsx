import React, { useId } from "react";
import { Sequence, interpolate, interpolateColors, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

// ---------- герой: водитель в ушанке ----------
export const IRA: Look = {
  skin: "#f2cba6",
  skinShade: "#d4a07c",
  hair: "#6b3b24",
  top: "#e5484d",
  topDark: "#a82c35",
  pants: "#2d3447",
  hat: "#efe6d6",
};

const GROUND = 1240;
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; flip?: boolean; ground?: number; body?: boolean; dy?: number }> = ({
  xc,
  s = 0.85,
  emotion = "calm",
  action = "idle",
  flip,
  ground = GROUND,
  body = true,
  dy = 0,
}) => <Hero emotion={emotion} action={action} look={IRA} x={xc - 200 * s} y={ground + 8 - 728 * s + dy} scale={s} flip={flip} body={body} />;

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- фон: ночная трасса, ёлки, северное сияние ----------
const Pines: React.FC<{ scroll: number; period: number; fill: string; minH: number; maxH: number; seed: number; base: number }> = ({ scroll, period, fill, minH, maxH, seed, base }) => {
  const b = Math.floor(scroll / period);
  const off = scroll - b * period;
  const out: React.ReactNode[] = [];
  for (let i = -1; i <= Math.ceil(W / period) + 1; i++) {
    const idx = i + b;
    const h = minH + hash(idx + seed) * (maxH - minH);
    const x = i * period - off + period / 2;
    const w = period * 0.46;
    out.push(
      <g key={i}>
        <polygon points={`${x - w},${base} ${x},${base - h} ${x + w},${base}`} fill={fill} />
        <polygon points={`${x - w * 0.8},${base - h * 0.35} ${x},${base - h * 1.02} ${x + w * 0.8},${base - h * 0.35}`} fill={fill} />
        <polygon points={`${x - 16},${base - h + 40} ${x},${base - h} ${x + 16},${base - h + 40}`} fill="#dff0ff" opacity={0.5} />
      </g>
    );
  }
  return <>{out}</>;
};

const Bg: React.FC<{ scroll?: number; sunrise?: number }> = ({ scroll = 0, sunrise = 0 }) => {
  const f = useCurrentFrame();
  const c = (a: string, b: string) => interpolateColors(sunrise, [0, 1], [a, b]);
  return (
    <Svg>
      <defs>
        <linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c("#030a1c", "#27406e")} />
          <stop offset="0.55" stopColor={c("#0d2a50", "#e07a5f")} />
          <stop offset="1" stopColor={c("#2d6a96", "#ffd9a0")} />
        </linearGradient>
        <linearGradient id="faur" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3dffb0" stopOpacity={0} />
          <stop offset="0.5" stopColor="#3dffb0" stopOpacity={0.55} />
          <stop offset="1" stopColor="#7a5cff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="fsnow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c("#a9c8e0", "#f3dfc8")} />
          <stop offset="1" stopColor={c("#5f86a8", "#c9a98c")} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#fsky)" />
      <g opacity={1 - sunrise}>
        {Array.from({ length: 40 }).map((_, i) => (
          <circle key={i} cx={hash(i) * W} cy={40 + hash(i + 50) * 620} r={1.4 + hash(i + 9) * 2.2} fill="#fff" opacity={0.3 + hash(i + 3) * 0.6 * (0.6 + 0.4 * Math.sin(f / 9 + i))} />
        ))}
        {[0, 1].map((k) => (
          <path
            key={k}
            d={`M -50 ${420 + k * 90} Q 250 ${300 + k * 60 + Math.sin(f / 22 + k) * 40} 540 ${430 + k * 70} T 1130 ${380 + k * 80} L 1130 ${560 + k * 80} Q 800 ${470 + k * 60} 540 ${560 + k * 70} T -50 ${540 + k * 90} Z`}
            fill="url(#faur)"
            opacity={0.65}
          />
        ))}
      </g>
      <circle cx={830} cy={interpolate(sunrise, [0, 1], [330, 930])} r={interpolate(sunrise, [0, 1], [58, 120])} fill={c("#f4f1e4", "#fff1bf")} />
      <circle cx={830} cy={interpolate(sunrise, [0, 1], [330, 930])} r={interpolate(sunrise, [0, 1], [150, 300])} fill={c("#f4f1e4", "#ffb766")} opacity={0.16} />
      <Pines scroll={scroll * 0.3} period={260} fill={c("#0a2038", "#4a3a5a")} minH={160} maxH={340} seed={3} base={1120} />
      <Pines scroll={scroll * 0.6} period={200} fill={c("#06142a", "#2d2540")} minH={120} maxH={260} seed={8} base={1150} />
      <rect x={0} y={1120} width={W} height={H - 1120} fill="url(#fsnow)" />
      <rect x={0} y={1150} width={W} height={150} fill={c("#232b3a", "#3a3340")} />
      <rect x={0} y={1146} width={W} height={10} fill={c("#e6f2fb", "#fff3e0")} />
      <rect x={0} y={1296} width={W} height={10} fill={c("#e6f2fb", "#fff3e0")} />
      {Array.from({ length: 8 }).map((_, i) => {
        const x = ((i * 220 - (scroll * 1.0) % 220) + 220) % 1760 - 220;
        return <rect key={i} x={x} y={1218} width={110} height={10} rx={5} fill="#f2c94c" opacity={0.85} />;
      })}
    </Svg>
  );
};

const Snow: React.FC<{ n?: number; speed?: number }> = ({ n = 70, speed = 5 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {Array.from({ length: n }).map((_, i) => {
        const r = 2 + hash(i + 2) * 5;
        const x = (hash(i) * W + Math.sin(f / 20 + i) * 30 + f * speed * 0.4 * (0.4 + hash(i + 7))) % W;
        const y = (hash(i + 20) * H + f * speed * (0.5 + hash(i + 5))) % H;
        return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.4 + hash(i + 11) * 0.5} />;
      })}
    </Svg>
  );
};

// ---------- машина сбоку; win — что видно в окне (герой) ----------
const CAR_BODY = "M -270 -40 L -270 -108 Q -270 -135 -240 -140 L -135 -148 L -92 -255 Q -84 -278 -60 -278 L 84 -278 Q 108 -278 120 -255 L 168 -148 L 240 -138 Q 272 -132 272 -105 L 272 -40 Z";
const CAR_WIN = "M -112 -150 L -80 -250 L -62 -266 L 80 -266 L 100 -250 L 138 -150 Z";
const Car: React.FC<{
  x: number;
  y?: number;
  s?: number;
  hood?: boolean;
  lights?: boolean;
  frost?: boolean;
  win?: React.ReactNode;
  body?: string;
  exhaust?: boolean;
}> = ({ x, y = GROUND, s = 1, hood, lights, frost, win, body = "#cfd8e3", exhaust }) => {
  const f = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={310} ry={20} fill="#000" opacity={0.35} />
      {lights && <polygon points="268,-100 900,-30 900,-190" fill="#fff6c9" opacity={0.18} />}
      {hood && (
        <>
          <polygon points="168,-148 272,-132 300,-228 196,-246" fill="#9aa6b6" stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => {
            const k = ((f + i * 14) % 56) / 56;
            return <circle key={i} cx={230 + Math.sin(f / 7 + i) * 24} cy={-170 - k * 190} r={24 + k * 40} fill="#fff" opacity={(1 - k) * 0.7} />;
          })}
        </>
      )}
      <path d={CAR_BODY} fill={body} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -270 -66 L 272 -66" stroke={INK} strokeWidth={4} opacity={0.25} />
      <clipPath id={`cw${id}`}>
        <path d={CAR_WIN} />
      </clipPath>
      <path d={CAR_WIN} fill="#0b1c30" />
      <g clipPath={`url(#cw${id})`}>{win}</g>
      <path d={CAR_WIN} fill="#8cc4ee" opacity={frost ? 0.5 : 0.18} stroke={INK} strokeWidth={6} />
      {frost && (
        <g stroke="#fff" strokeWidth={4} opacity={0.7} strokeLinecap="round">
          {[-80, -30, 30, 80].map((px, i) => (
            <g key={i} transform={`translate(${px} ${-190 + (i % 2) * 20})`}>
              <path d="M -16 0 L 16 0 M 0 -16 L 0 16 M -11 -11 L 11 11 M -11 11 L 11 -11" />
            </g>
          ))}
        </g>
      )}
      <path d="M -60 -278 Q 0 -300 70 -278 Q 0 -286 -60 -278 Z" fill="#fff" />
      {[-165, 170].map((wx) => (
        <g key={wx} transform={`translate(${wx} -40)`}>
          <circle r={50} fill="#14161f" stroke={INK} strokeWidth={6} />
          <circle r={24} fill="#aab4c4" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <rect x={-278} y={-110} width={14} height={28} rx={6} fill="#ff3d4f" />
      <rect x={258} y={-116} width={18} height={30} rx={8} fill={lights ? "#fff6c9" : "#8b8f99"} stroke={INK} strokeWidth={3} />
      {exhaust && <rect x={-300} y={-56} width={34} height={16} rx={6} fill="#6c7380" stroke={INK} strokeWidth={4} />}
    </g>
  );
};

// ---------- герой в окне машины ----------
const InCar: React.FC<{ emotion?: Emotion; droop?: number; action?: Action }> = ({ emotion = "calm", droop = 0, action = "idle" }) => {
  const hs = 0.4;
  return (
    <g transform={`rotate(${droop} 10 -140)`}>
      <Hero emotion={emotion} action={action} look={IRA} x={10 - 200 * hs} y={-205 - 140 * hs} scale={hs} />
    </g>
  );
};

const Txt: React.FC<{ x: number; y: number; size: number; fill?: string; children: React.ReactNode; anchor?: "middle" | "start"; op?: number; stroke?: number; rot?: number }> = ({
  x,
  y,
  size,
  fill = "#fff",
  children,
  anchor = "middle",
  op = 1,
  stroke = 14,
  rot = 0,
}) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    fontFamily={FONT}
    fontSize={size}
    fill={fill}
    opacity={op}
    stroke={INK}
    strokeWidth={stroke}
    paintOrder="stroke fill"
    strokeLinejoin="round"
    transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}
  >
    {children}
  </text>
);

const Slash: React.FC<{ cx: number; cy: number; r: number; t: number; children?: React.ReactNode }> = ({ cx, cy, r, t, children }) => {
  const k = spring({ frame: t, fps: 30, config: { damping: 11 } });
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      <circle r={r} fill="#0b1a30" stroke="#ff4d6d" strokeWidth={14} />
      {children}
      <line x1={-r * 0.7} y1={r * 0.7} x2={r * 0.7} y2={-r * 0.7} stroke="#ff4d6d" strokeWidth={16} strokeLinecap="round" />
    </g>
  );
};
const Check: React.FC<{ cx: number; cy: number; r: number; t: number }> = ({ cx, cy, r, t }) => {
  const k = spring({ frame: t, fps: 30, config: { damping: 11 } });
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      <circle r={r} fill="#0f3d2a" stroke="#4ade80" strokeWidth={14} />
      <path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.38} L ${r * 0.52} ${-r * 0.38}`} fill="none" stroke="#4ade80" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

type P = { dur: number };
const pop = (f: number, at: number) => spring({ frame: Math.max(0, f - at), fps: 30, config: { damping: 11, mass: 0.6 } });

// 1. Минус сорок, блядь, и машина встала
export const F1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const merc = interpolate(f, [0, 36], [260, 14], { ...clamp, easing: out });
  const shake = Math.sin(f * 1.7) * (f > 30 ? 3 : 0);
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={540} oy={1000}>
      <Bg />
      <Svg>
        <Car x={720} s={0.95} hood lights />
        <G xc={250} s={0.88} emotion="scared" action="hug" />
        <g transform="translate(860 330)">
          <rect x={-24} y={0} width={48} height={300} rx={24} fill="#eaf6ff" stroke={INK} strokeWidth={6} />
          <rect x={-12} y={300 - merc - 10} width={24} height={merc + 10} rx={12} fill="#ff4d6d" />
          <circle cx={0} cy={318} r={44} fill="#ff4d6d" stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={-58} y1={30 + i * 56} x2={-30} y2={30 + i * 56} stroke="#eaf6ff" strokeWidth={5} />
          ))}
        </g>
        <g transform={`translate(${shake} 0) scale(${0.6 + 0.4 * pop(f, 10)})`} style={{ transformOrigin: "430px 420px" }}>
          <Txt x={430} y={470} size={210} fill="#bfe9ff" stroke={20}>
            −40°
          </Txt>
        </g>
      </Svg>
      <Snow />
    </Cam>
  );
};

// 2. Не спи: это главное
export const F2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const droop = interpolate(f, [0, dur], [4, 26], clamp) + Math.sin(f / 9) * 3;
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={1000}>
      <Bg />
      <Svg>
        <Car x={540} s={1.72} frost win={<InCar emotion="sad" droop={droop} />} />
        {[0, 1, 2].map((i) => {
          const k = ((f + i * 18) % 54) / 54;
          return (
            <Txt key={i} x={700 + i * 40 + k * 20} y={760 - k * 150} size={70 + i * 22} fill="#cfe8ff" op={(1 - k) * 0.9} stroke={10}>
              {i === 0 ? "z" : i === 1 ? "Z" : "Z"}
            </Txt>
          );
        })}
        <Slash cx={540} cy={470} r={150} t={Math.max(0, f - 6)}>
          <Txt x={0} y={46} size={150} fill="#cfe8ff" stroke={10}>
            Zz
          </Txt>
        </Slash>
      </Svg>
      <Snow n={50} />
    </Cam>
  );
};

// 3. Первое. Не выходи ходить по трассе. Сиди в машине, дверь закрыта.
const F3a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 80], [0, 1], { ...clamp, easing: out });
  const s = interpolate(k, [0, 1], [0.9, 0.34]);
  const xc = interpolate(k, [0, 1], [470, 860]);
  const gy = interpolate(k, [0, 1], [GROUND + 10, 1170]);
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={640} oy={1000}>
      <Bg />
      <Svg>
        <Car x={230} s={0.8} />
        <G xc={xc} s={s} ground={gy} emotion="determined" action="march" flip />
        {[0, 1].map((i) => (
          <g key={i} opacity={f > 36 ? 0.5 + 0.5 * Math.sin(f / 5 + i * 2) : 0}>
            <ellipse cx={930 + i * 46} cy={1090} rx={14} ry={8} fill="#ffd23f" />
          </g>
        ))}
        <Slash cx={540} cy={560} r={170} t={Math.max(0, f - 34)}>
          <Txt x={0} y={44} size={110} fill="#fff" stroke={10}>
            ХОДИТЬ
          </Txt>
        </Slash>
      </Svg>
      <Snow />
    </Cam>
  );
};
const F3b: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.04} z1={1.12} ox={540} oy={1000}>
      <Bg />
      <Svg>
        <Car x={540} s={1.6} frost win={<InCar emotion="calm" />} />
        <Check cx={540} cy={560} r={130} t={Math.max(0, f - 10)} />
        <g opacity={interpolate(f, [20, 30], [0, 1], clamp)}>
          <rect x={470} y={720} width={140} height={110} rx={22} fill="#ffd23f" stroke={INK} strokeWidth={8} />
          <path d="M 495 720 V 690 Q 495 645 540 645 Q 585 645 585 690 V 720" fill="none" stroke={INK} strokeWidth={14} />
          <circle cx={540} cy={768} r={14} fill={INK} />
        </g>
      </Svg>
      <Snow n={50} />
    </Cam>
  );
};
export const F3: React.FC<P> = ({ dur }) => (
  <>
    <Sequence durationInFrames={86} layout="none">
      <F3a dur={86} />
    </Sequence>
    <Sequence from={86} layout="none">
      <F3b dur={dur - 86} />
    </Sequence>
  </>
);

// 4. Второе. Мотор на десять минут в час. Проверь, что выхлоп не засыпан снегом.
const F4a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, dur], [0, 360], clamp);
  const wedge = (deg: number) => {
    const rad = (d: number) => ((d - 90) * Math.PI) / 180;
    const x = 540 + 210 * Math.cos(rad(deg));
    const y = 600 + 210 * Math.sin(rad(deg));
    return `M 540 600 L 540 390 A 210 210 0 0 1 ${x} ${y} Z`;
  };
  const p = 0.5 + 0.5 * Math.sin(f / 4);
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Bg />
      <Svg>
        <circle cx={540} cy={600} r={226} fill="#0b1a30" stroke="#eaf6ff" strokeWidth={14} />
        <path d={wedge(60)} fill="#ff9f1c" opacity={0.85 + 0.15 * p} />
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1={540 + 190 * Math.sin((i * Math.PI) / 6)} y1={600 - 190 * Math.cos((i * Math.PI) / 6)} x2={540 + 214 * Math.sin((i * Math.PI) / 6)} y2={600 - 214 * Math.cos((i * Math.PI) / 6)} stroke="#eaf6ff" strokeWidth={6} />
        ))}
        <line x1={540} y1={600} x2={540 + 180 * Math.sin((a * Math.PI) / 180)} y2={600 - 180 * Math.cos((a * Math.PI) / 180)} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
        <circle cx={540} cy={600} r={14} fill="#fff" />
        <Txt x={640} y={560} size={96} fill="#fff" stroke={12}>
          10
        </Txt>
        <Txt x={640} y={632} size={44} fill="#ffe3b0" stroke={8}>
          мин
        </Txt>
        <Txt x={540} y={900} size={64} fill="#bfe9ff" stroke={10}>
          из каждого часа
        </Txt>
        <Car x={540} s={0.62} lights exhaust />
        {[0, 1, 2].map((i) => {
          const k = ((f + i * 10) % 30) / 30;
          return <circle key={i} cx={540 - 300 * 0.62 - k * 70} cy={GROUND - 36 - k * 20} r={10 + k * 26} fill="#dfe6ee" opacity={(1 - k) * 0.8} />;
        })}
      </Svg>
      <Snow n={40} />
    </Cam>
  );
};
const F4b: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const mound = interpolate(f, [30, 90], [1, 0.05], { ...clamp, easing: out });
  const digging = f > 20 && f < 100;
  const puff = f > 96;
  return (
    <Cam dur={dur} z0={1.1} z1={1.22} ox={300} oy={1150}>
      <Bg />
      <Svg>
        <Car x={700} s={1.5} exhaust />
        <g transform={`translate(${700 - 300 * 1.5} ${GROUND - 48 * 1.5})`}>
          <ellipse cx={30} cy={40} rx={120 * mound + 10} ry={70 * mound + 6} fill="#f4faff" stroke="#bcd7ee" strokeWidth={6} />
          {puff &&
            [0, 1, 2].map((i) => {
              const k = ((f + i * 9) % 28) / 28;
              return <circle key={i} cx={-30 - k * 80} cy={14 - k * 16} r={12 + k * 26} fill="#cdd5df" opacity={(1 - k) * 0.85} />;
            })}
          {mound > 0.3 && (
            <g transform={`translate(30 -60) scale(${0.9 + 0.1 * Math.sin(f / 5)})`}>
              <path d="M 0 0 L 60 100 L -60 100 Z" fill="#ff4d6d" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
              <Txt x={0} y={86} size={70} fill="#fff" stroke={6}>
                !
              </Txt>
            </g>
          )}
        </g>
        {digging && (
          <g transform={`translate(${260 + Math.sin(f / 3) * 14} ${GROUND - 120}) rotate(${-25 + Math.sin(f / 3) * 12})`}>
            <rect x={-8} y={-160} width={16} height={190} rx={6} fill="#8a5a33" stroke={INK} strokeWidth={5} />
            <path d="M -42 30 L 42 30 L 28 96 L -28 96 Z" fill="#9fb0c4" stroke={INK} strokeWidth={6} />
          </g>
        )}
      </Svg>
      <Snow n={40} />
    </Cam>
  );
};
export const F4: React.FC<P> = ({ dur }) => (
  <>
    <Sequence durationInFrames={104} layout="none">
      <F4a dur={104} />
    </Sequence>
    <Sequence from={104} layout="none">
      <F4b dur={dur - 104} />
    </Sequence>
  </>
);

// 5. Третье. Звони сто двенадцать, называй километр. Шевели пальцами.
const F5a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={1000}>
      <Bg />
      <Svg>
        <Car x={820} s={0.7} lights={false} />
        <G xc={260} s={0.88} emotion="determined" action="phone" />
        {[0, 1, 2].map((i) => {
          const k = ((f + i * 14) % 42) / 42;
          return <circle key={i} cx={640} cy={640} r={140 + k * 120} fill="none" stroke="#ff4d6d" strokeWidth={8} opacity={(1 - k) * 0.7} />;
        })}
        <g transform={`translate(640 640) scale(${0.85 + 0.15 * pop(f, 24)})`}>
          <circle r={150} fill="#e5384d" stroke={INK} strokeWidth={10} />
          <Txt x={0} y={44} size={130} fill="#fff" stroke={10}>
            112
          </Txt>
        </g>
        <g transform={`translate(640 960) scale(${pop(f, 80)})`}>
          <rect x={-190} y={-70} width={380} height={140} rx={20} fill="#1f7a4a" stroke="#fff" strokeWidth={10} />
          <Txt x={0} y={30} size={80} fill="#fff" stroke={4}>
            КМ 247
          </Txt>
        </g>
      </Svg>
      <Snow n={40} />
    </Cam>
  );
};
const F5b: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={540} oy={800}>
      <Bg />
      <Svg>
        <rect x={0} y={200} width={W} height={1000} fill="#0b1a30" opacity={0.55} />
        <g transform="translate(540 560)">
          <rect x={-150} y={0} width={300} height={260} rx={90} fill="#f2cba6" stroke={INK} strokeWidth={8} />
          {[-108, -36, 36, 108].map((fx, i) => (
            <g key={i} transform={`translate(${fx} 20) rotate(${[-14, -5, 5, 14][i] + Math.sin(f / 2.2 + i * 1.7) * 22})`}>
              <rect x={-24} y={-210 + (i === 0 || i === 3 ? 40 : 0)} width={48} height={230 - (i === 0 || i === 3 ? 40 : 0)} rx={24} fill="#f2cba6" stroke={INK} strokeWidth={8} />
            </g>
          ))}
          <g transform={`translate(-150 130) rotate(${-60 + Math.sin(f / 2.4) * 12})`}>
            <rect x={-28} y={-150} width={56} height={160} rx={28} fill="#f2cba6" stroke={INK} strokeWidth={8} />
          </g>
          <path d="M -150 260 L 150 260 L 170 340 L -170 340 Z" fill="#a82c35" stroke={INK} strokeWidth={8} />
        </g>
        {[0, 1, 2, 3].map((i) => (
          <text key={i} x={200 + i * 230} y={420 + (i % 2) * 40 + Math.sin(f / 6 + i) * 8} fontSize={70} fill="#bfe9ff" opacity={0.6 + 0.4 * Math.sin(f / 5 + i)} fontFamily={FONT}>
            ✻
          </text>
        ))}
      </Svg>
    </Cam>
  );
};
export const F5: React.FC<P> = ({ dur }) => (
  <>
    <Sequence durationInFrames={106} layout="none">
      <F5a dur={106} />
    </Sequence>
    <Sequence from={106} layout="none">
      <F5b dur={dur - 106} />
    </Sequence>
  </>
);

// 6. К утру за тобой приедут
export const F6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sun = interpolate(f, [0, dur], [0.4, 1], clamp);
  const tx = interpolate(f, [0, dur - 6], [-420, 190], { ...clamp, easing: out });
  const beacon = Math.floor(f / 4) % 2;
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={1000}>
      <Bg sunrise={sun} scroll={f * 4} />
      <Svg>
        <Car x={880} s={0.72} />
        <G xc={560} s={0.84} emotion="relieved" action="wave" />
        <g transform={`translate(${tx} ${GROUND}) scale(0.95)`}>
          <ellipse cx={0} cy={6} rx={300} ry={18} fill="#000" opacity={0.3} />
          <rect x={-260} y={-110} width={290} height={34} rx={8} fill="#8a96a8" stroke={INK} strokeWidth={6} />
          <path d="M 30 -76 L 30 -210 L 120 -210 L 190 -140 L 250 -130 L 250 -50 L 30 -50 Z" fill="#ffb703" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 50 -190 L 112 -190 L 160 -140 L 50 -140 Z" fill="#8cc4ee" stroke={INK} strokeWidth={5} />
          <rect x={60} y={-232} width={44} height={22} rx={8} fill={beacon ? "#ff9f1c" : "#7a5a1a"} stroke={INK} strokeWidth={4} />
          {beacon === 1 && <circle cx={82} cy={-222} r={70} fill="#ffcf5c" opacity={0.35} />}
          {[-170, -60, 110, 190].map((wx) => (
            <g key={wx} transform={`translate(${wx} -38)`}>
              <circle r={40} fill="#14161f" stroke={INK} strokeWidth={6} />
              <circle r={18} fill="#aab4c4" stroke={INK} strokeWidth={4} />
            </g>
          ))}
        </g>
      </Svg>
      <Snow n={40} />
    </Cam>
  );
};

// 7. Во второй части — как согреться, когда кончился бензин
export const F7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const needle = -90 + Math.sin(f * 1.6) * (f > 20 ? 4 : 0) + interpolate(f, [0, 20], [60, 0], { ...clamp, easing: out });
  const blink = Math.floor(f / 8) % 2;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Bg />
      <Svg>
        <g transform="translate(540 600)">
          <path d="M -220 0 A 220 220 0 0 1 220 0" fill="#0b1a30" stroke="#eaf6ff" strokeWidth={14} />
          <path d="M -220 0 A 220 220 0 0 1 -150 -164" fill="none" stroke="#ff4d6d" strokeWidth={26} />
          {[-90, -60, -30, 0, 30, 60, 90].map((a) => (
            <line key={a} x1={170 * Math.sin((a * Math.PI) / 180)} y1={-170 * Math.cos((a * Math.PI) / 180)} x2={200 * Math.sin((a * Math.PI) / 180)} y2={-200 * Math.cos((a * Math.PI) / 180)} stroke="#eaf6ff" strokeWidth={6} />
          ))}
          <g transform={`rotate(${needle})`}>
            <path d="M -10 0 L 0 -190 L 10 0 Z" fill="#fff" stroke={INK} strokeWidth={4} />
          </g>
          <circle r={20} fill="#fff" stroke={INK} strokeWidth={5} />
          <Txt x={-190} y={60} size={64} fill={blink ? "#ff4d6d" : "#ffb3bf"} stroke={8}>
            E
          </Txt>
          <Txt x={190} y={60} size={64} fill="#bfe9ff" stroke={8}>
            F
          </Txt>
        </g>
        <g transform={`translate(540 880) scale(${0.7 + 0.3 * pop(f, 12)})`}>
          <rect x={-250} y={-70} width={500} height={140} rx={40} fill="#ff9f1c" stroke={INK} strokeWidth={10} />
          <Txt x={0} y={36} size={100} fill="#fff" stroke={10}>
            ЧАСТЬ 2
          </Txt>
        </g>
        <Txt x={540} y={1010} size={60} fill="#bfe9ff" stroke={8} op={interpolate(f, [24, 34], [0, 1], clamp)}>
          скоро
        </Txt>
        <Car x={540} s={0.5} frost win={<InCar emotion="scared" />} y={1200} />
      </Svg>
      <Snow n={50} />
    </Cam>
  );
};

// 8. Перешли тому, кто ездит по трассе
export const F8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [8, 50], [0, 1], { ...clamp, easing: out });
  const px = interpolate(k, [0, 1], [170, 820]);
  const py = interpolate(k, [0, 1], [1010, 400]) - Math.sin(k * Math.PI) * 120;
  const rot = interpolate(k, [0, 1], [-10, -42]);
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={900}>
      <Bg />
      <Svg>
        <path d="M 170 1010 Q 420 500 820 400" fill="none" stroke="#7fd1ff" strokeWidth={8} strokeDasharray="6 22" strokeLinecap="round" opacity={0.7} />
        <g transform={`translate(${px} ${py}) rotate(${rot}) scale(${1.5 + 0.1 * Math.sin(f / 5)})`}>
          <path d="M -90 0 L 100 -64 L 40 70 L 6 22 Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 6 22 L 100 -64" stroke={INK} strokeWidth={6} />
          <path d="M 6 22 L -10 76 L 40 70" fill="#cfe3f2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
        <g transform={`scale(${0.7 + 0.3 * pop(f, 6)})`} style={{ transformOrigin: "540px 560px" }}>
          <Txt x={540} y={600} size={168} fill="#ffd23f" stroke={22}>
            ПЕРЕШЛИ
          </Txt>
        </g>
        <Txt x={540} y={700} size={58} fill="#fff" stroke={9} op={interpolate(f, [14, 26], [0, 1], clamp)}>
          тому, кто ездит по трассе
        </Txt>
        <Car x={540} s={0.5} frost win={<InCar emotion="relieved" action="wave" />} y={1200} />
      </Svg>
      <Snow n={40} />
    </Cam>
  );
};

// ---------- обложка ----------
export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#030a1c" }}>
    <Bg />
    <Svg>
      <rect x={0} y={0} width={W} height={H} fill="#000" opacity={0.12} />
      <Car x={540} y={1560} s={1.75} frost win={<InCar emotion="sad" droop={9} />} />
      <Txt x={540} y={470} size={300} fill="#bfe9ff" stroke={30}>
        −40°
      </Txt>
      <Txt x={540} y={770} size={250} fill="#ffd23f" stroke={30}>
        НЕ СПИ
      </Txt>
      <Slash cx={850} cy={1000} r={120} t={30}>
        <Txt x={0} y={44} size={140} fill="#cfe8ff" stroke={10}>
          Zz
        </Txt>
      </Slash>
      <Txt x={540} y={1760} size={70} fill="#fff" stroke={10}>
        ВЫЖИВАНИЕ · ЧАСТЬ 1
      </Txt>
    </Svg>
    <Snow n={90} />
  </div>
);
