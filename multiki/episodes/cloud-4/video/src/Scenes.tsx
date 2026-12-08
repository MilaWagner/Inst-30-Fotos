import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, clamp, out } from "./Common";

export const HUD_LABEL = "ХЛОР";
export const HUD_COLOR = "#d7f04a";
export const VIG = (p: number) => `rgba(50,50,0,${p})`;

const HERO: Look = {
  skin: "#d9a67c",
  skinShade: "#b98458",
  hair: "#2a2320",
  top: "#e5782b",
  topDark: "#a9501a",
  pants: "#3d4a6b",
};
const NEIGH: Look[] = [
  { skin: "#f0c3a0", skinShade: "#d19b75", hair: "#7b4a2a", top: "#6b4fa0", topDark: "#493570", pants: "#2e3345" },
  { skin: "#efc09a", skinShade: "#d29a72", hair: "#cfcfd4", top: "#3a8d5c", topDark: "#27633f", pants: "#4a3f35", glasses: true },
  { skin: "#c58e66", skinShade: "#a56f49", hair: "#1c1814", top: "#c94a5a", topDark: "#8f2f3d", pants: "#2e3a52" },
  { skin: "#f4cfae", skinShade: "#d8a984", hair: "#d8b25a", top: "#2f7fb8", topDark: "#1f5a85", pants: "#3b3b46" },
];

const GROUND = 1180;
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; flip?: boolean; dy?: number }> = ({
  xc,
  s = 0.85,
  emotion = "calm",
  action = "idle",
  flip,
  dy = 0,
}) => <Hero emotion={emotion} action={action} look={HERO} x={xc - 200 * s} y={GROUND + 8 - 728 * s + dy} scale={s} flip={flip} speak />;

// точка в координатах героя (hx,hy) -> экран
const hp = (xc: number, s: number, hx: number, hy: number) => ({ x: xc - 200 * s + hx * s, y: GROUND + 8 - 728 * s + hy * s });

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (f: number, a: number[], b: number[]) => interpolate(f, a, b, clamp);

// ---------- комната ----------
const Room: React.FC<{ glow?: number; children?: React.ReactNode; wall?: [string, string]; floor?: [string, string] }> = ({
  glow = 0.25,
  children,
  wall = ["#efe2cc", "#d8c4a0"],
  floor = ["#8b6b50", "#4f3a2b"],
}) => (
  <Svg>
    <defs>
      <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={wall[0]} />
        <stop offset="1" stopColor={wall[1]} />
      </linearGradient>
      <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={floor[0]} />
        <stop offset="1" stopColor={floor[1]} />
      </linearGradient>
      <linearGradient id="glowg" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#d7f04a" stopOpacity={glow} />
        <stop offset="1" stopColor="#d7f04a" stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={1190} fill="url(#wl)" />
    <rect x={0} y={1190} width={W} height={H - 1190} fill="url(#fl)" />
    <rect x={0} y={1176} width={W} height={20} fill="#fff8ea" opacity={0.85} />
    {Array.from({ length: 9 }).map((_, i) => (
      <line key={i} x1={i * 150 - 60} y1={1196} x2={i * 190 - 380} y2={H} stroke="#000" opacity={0.12} strokeWidth={4} />
    ))}
    {children}
  </Svg>
);

// окно: open 1 = открыто (створка сдвинута, в комнату летит жёлтая взвесь)
const Win: React.FC<{ x: number; y: number; w: number; h: number; open: number; seed?: number }> = ({ x, y, w, h, open, seed = 1 }) => {
  const f = useCurrentFrame();
  const sash = open * w * 0.46;
  const parts = open > 0.05 ? Array.from({ length: 9 }) : [];
  return (
    <g>
      <rect x={x - 16} y={y - 16} width={w + 32} height={h + 32} rx={10} fill="#8b6b50" stroke={INK} strokeWidth={6} />
      <rect x={x} y={y} width={w} height={h} fill="#c8de3c" />
      <rect x={x} y={y} width={w} height={h * 0.5} fill="#e2ee70" opacity={0.7} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x + ((i * 0.37 + f / 260 + seed * 0.2) % 1.2) * w - 20} cy={y + h * (0.25 + i * 0.22)} r={w * 0.22} fill="#b3c92b" opacity={0.7} />
      ))}
      {/* створка */}
      <g transform={`translate(${sash} 0)`}>
        <rect x={x} y={y} width={w * 0.6} height={h} fill="#cfeefc" opacity={0.35} stroke="#fff" strokeWidth={10} />
        <rect x={x} y={y} width={w * 0.6} height={h} fill="none" stroke={INK} strokeWidth={4} />
        <line x1={x + w * 0.3} y1={y} x2={x + w * 0.3} y2={y + h} stroke="#fff" strokeWidth={6} />
      </g>
      <rect x={x + w * 0.6} y={y} width={w * 0.4} height={h} fill="#cfeefc" opacity={0.25} stroke="#fff" strokeWidth={8} />
      <rect x={x - 16} y={y + h + 16} width={w + 32} height={16} rx={5} fill="#a98264" stroke={INK} strokeWidth={4} />
      {parts.map((_, i) => {
        const p = ((f * (0.6 + hash(i + seed) * 0.8)) % 140) / 140;
        return (
          <circle
            key={i}
            cx={x + w * 0.5 + p * 190 * (0.6 + hash(i * 3)) - 30}
            cy={y + h * (0.2 + hash(i + 9 + seed) * 0.7) + p * 80}
            r={7 + hash(i + 4) * 9}
            fill="#d7f04a"
            opacity={(1 - p) * 0.75 * Math.min(1, open * 1.5)}
          />
        );
      })}
    </g>
  );
};

const Door: React.FC<{ x: number; y: number; angle?: number; light?: number }> = ({ x, y, angle = 0, light = 0 }) => (
  <g>
    <rect x={x - 12} y={y - 12} width={236} height={560} rx={8} fill="#6b4a33" stroke={INK} strokeWidth={5} />
    {light > 0 && <rect x={x} y={y} width={212} height={540} fill="#d7f04a" opacity={0.35 + light * 0.5} />}
    <g transform={`translate(${x + 212} ${y}) scale(${Math.cos((angle * Math.PI) / 180)} 1) translate(${-(x + 212)} ${-y})`}>
      <rect x={x} y={y} width={212} height={540} fill="#b4814f" stroke={INK} strokeWidth={5} />
      <rect x={x + 26} y={y + 36} width={160} height={200} rx={6} fill="#a2713f" stroke={INK} strokeWidth={4} />
      <rect x={x + 26} y={y + 280} width={160} height={200} rx={6} fill="#a2713f" stroke={INK} strokeWidth={4} />
      <circle cx={x + 24} cy={y + 290} r={14} fill="#f0c94a" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

const Pop: React.FC<{ at: number; children: React.ReactNode; ox?: number; oy?: number }> = ({ at, children, ox = 0, oy = 0 }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: out });
  const s = 0.4 + t * 0.6 + (t < 1 ? 0 : 0);
  return (
    <g opacity={t} transform={`translate(${ox} ${oy}) scale(${s}) translate(${-ox} ${-oy})`}>
      {children}
    </g>
  );
};

type P = { dur: number };

// ---------- 1. облако над районом ----------
export const C1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = f / dur;
  const blobs = Array.from({ length: 14 }).map((_, i) => {
    const bx = 120 + hash(i) * 840;
    const by = 380 + hash(i + 20) * 280;
    const r = 120 + hash(i + 40) * 150;
    return { x: bx + Math.sin(f / 18 + i) * 10, y: by + Math.cos(f / 22 + i) * 8 + (1 - t) * -80, r: r * (0.7 + t * 0.5) };
  });
  return (
    <>
      <Cam dur={dur} z0={1} z1={1.1} oy={700}>
        <Svg>
          <defs>
            <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={t > 0.3 ? "#b9c84a" : "#8fa7b8"} />
              <stop offset="1" stopColor="#e8e8b0" />
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#sky1)" />
          {blobs.map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={i % 2 ? "#cddf2e" : "#b6cc22"} opacity={0.88} />
          ))}
          {Array.from({ length: 7 }).map((_, i) => {
            const bx = i * 170 - 40;
            const bh = 300 + hash(i + 5) * 320;
            return (
              <g key={i}>
                <rect x={bx} y={1180 - bh} width={150} height={bh + 70} fill="#52607a" stroke={INK} strokeWidth={4} />
                {Array.from({ length: Math.floor(bh / 90) }).map((_, r) =>
                  [0, 1].map((c) => (
                    <rect key={`${r}${c}`} x={bx + 22 + c * 62} y={1180 - bh + 28 + r * 90} width={42} height={54} fill={hash(i * 9 + r + c) > 0.5 ? "#ffe9a0" : "#394560"} />
                  ))
                )}
              </g>
            );
          })}
          <rect x={0} y={1176} width={W} height={H} fill="#46392e" />
          {/* балкон */}
          <rect x={0} y={1130} width={W} height={20} fill="#2c2c3a" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 18 }).map((_, i) => (
            <rect key={i} x={i * 64 + 10} y={1150} width={10} height={90} fill="#2c2c3a" />
          ))}
        </Svg>
        <Svg>
          <G xc={lerp(f, [0, 30], [110, 300])} s={0.8} emotion={t < 0.4 ? "calm" : "shock"} action={f < 30 ? "march" : "point"} />
        </Svg>
      </Cam>
    </>
  );
};

// ---------- 2. не беги к выходу ----------
export const C2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const hx = lerp(f, [0, 28], [230, 560]);
  const moving = f < 30;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Room>
        <Win x={100} y={480} w={240} h={340} open={1} seed={2} />
        <rect x={420} y={300} width={400} height={80} rx={14} fill="#1c8a4a" stroke={INK} strokeWidth={5} opacity={0} />
        <Door x={760} y={640} />
        <rect x={768} y={560} width={196} height={58} rx={10} fill="#1c8a4a" stroke={INK} strokeWidth={5} />
        <text x={866} y={603} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#fff" fontWeight={900}>
          ВНИЗ
        </text>
        <Pop at={36} ox={866} oy={900}>
          <g stroke="#ff2f4f" strokeWidth={34} strokeLinecap="round">
            <line x1={760} y1={700} x2={972} y2={1120} />
            <line x1={972} y1={700} x2={760} y2={1120} />
          </g>
        </Pop>
        <g>
          <ellipse cx={540} cy={1250} rx={420} ry={26} fill="#000" opacity={0.0} />
        </g>
      </Room>
      <Svg>
        <G xc={hx} s={0.85} emotion={moving ? "scared" : "determined"} action={moving ? "march" : "idle"} />
      </Svg>
    </Cam>
  );
};

// ---------- 3. сначала окна ----------
export const C3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const ring = 1 + Math.sin(f / 3) * 0.04;
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={640} oy={720}>
      <Room glow={0.4}>
        <Win x={560} y={420} w={380} h={520} open={0.8} seed={3} />
        <g transform={`translate(750 680) scale(${ring}) translate(-750 -680)`}>
          <ellipse cx={750} cy={680} rx={290} ry={350} fill="none" stroke="#ff3355" strokeWidth={14} strokeDasharray="30 18" />
        </g>
      </Room>
      <Svg>
        <G xc={lerp(f, [0, 22], [90, 270])} s={0.85} emotion="determined" action={f < 22 ? "march" : "point"} />
      </Svg>
    </Cam>
  );
};

// ---------- 4. закрой все окна ----------
export const C4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const o1 = lerp(f, [8, 22], [1, 0]);
  const o2 = lerp(f, [30, 44], [1, 0]);
  const o3 = lerp(f, [52, 66], [1, 0]);
  const hx = interpolate(f, [0, 8, 30, 36, 52, 66], [130, 190, 490, 520, 830, 880], clamp);
  const moving = (f > 0 && f < 8) || (f > 24 && f < 30 ? true : false) || (f > 44 && f < 52);
  return (
    <Cam dur={dur} z0={1} z1={1.05} oy={800}>
      <Room glow={0.35}>
        <Win x={70} y={540} w={230} h={330} open={o1} seed={4} />
        <Win x={420} y={500} w={260} h={400} open={o2} seed={5} />
        <Win x={790} y={560} w={220} h={300} open={o3} seed={6} />
      </Room>
      <Svg>
        <G xc={hx} s={0.8} emotion="determined" action={moving ? "march" : "press"} />
      </Svg>
    </Cam>
  );
};

// ---------- 5. щели мокрой тряпкой ----------
export const C5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = lerp(f, [6, 56], [0, 1]);
  const len = 2 * (420 + 560);
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={640} oy={760}>
      <Room glow={0.3}>
        <Win x={420} y={380} w={420} h={560} open={0} seed={7} />
        <rect x={400} y={360} width={460} height={600} fill="none" stroke="#c9ccd6" strokeWidth={24} strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={0.97} />
        <rect x={400} y={360} width={460} height={600} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - p)} opacity={0.5} />
        <text x={630} y={1040} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke" fontWeight={900} opacity={p}>СКОТЧ НА ЩЕЛИ</text>
      </Room>
      <Svg>
        <G xc={210} s={0.8} emotion="determined" action="press" />
      </Svg>
    </Cam>
  );
};

// ---------- 6. выключи вентиляцию ----------
export const C6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const on = f < 24;
  const speed = on ? 0.5 : Math.max(0, 0.5 - (f - 24) * 0.04);
  const rot = (f < 24 ? f * 0.5 * 30 : 24 * 0.5 * 30 + (f - 24) * speed * 30) % 360;
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={700} oy={640}>
      <Room>
        <g transform="translate(740 560)">
          <rect x={-150} y={-150} width={300} height={300} rx={20} fill="#c9c9d4" stroke={INK} strokeWidth={6} />
          <circle r={118} fill="#2a2a38" stroke={INK} strokeWidth={5} />
          <g transform={`rotate(${rot})`}>
            {[0, 90, 180, 270].map((a) => (
              <path key={a} transform={`rotate(${a})`} d="M 0 0 Q 70 -30 100 -90 Q 30 -80 0 0 Z" fill="#8f94b0" stroke={INK} strokeWidth={4} />
            ))}
          </g>
          <circle r={16} fill="#444" stroke={INK} strokeWidth={4} />
          {on &&
            Array.from({ length: 8 }).map((_, i) => {
              const q = ((f * 1.4 + i * 14) % 90) / 90;
              return <circle key={i} cx={-60 + i * 18 - q * 160} cy={140 + q * 260} r={9} fill="#d7f04a" opacity={(1 - q) * 0.8} />;
            })}
        </g>
        <g transform="translate(470 830)">
          <rect width={80} height={120} rx={12} fill="#fff" stroke={INK} strokeWidth={5} />
          <rect x={22} y={f < 24 ? 18 : 62} width={36} height={40} rx={8} fill={f < 24 ? "#35c46a" : "#ff4d5e"} stroke={INK} strokeWidth={4} />
        </g>
      </Room>
      <Svg>
        <G xc={lerp(f, [0, 18], [110, 330])} s={0.85} emotion="determined" action={f < 18 ? "march" : "point"} />
      </Svg>
    </Cam>
  );
};

// ---------- 7. уйди в комнату без окон ----------
export const C7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const hx = lerp(f, [0, 40], [190, 800]);
  return (
    <Cam dur={dur} z0={1} z1={1.0} px={-80} oy={800}>
      <Room>
        <Win x={90} y={500} w={260} h={360} open={0} seed={8} />
        {/* вторая комната */}
        <rect x={520} y={0} width={560} height={1190} fill="#5b4a6e" />
        <rect x={520} y={0} width={28} height={1190} fill="#3a2f4a" stroke={INK} strokeWidth={4} />
        <rect x={548} y={1176} width={532} height={20} fill="#2c2438" />
        <g opacity={f > 30 ? 1 : 0.0}>
          <rect x={700} y={330} width={280} height={96} rx={14} fill="#1c8a4a" stroke={INK} strokeWidth={5} />
          <text x={840} y={393} textAnchor="middle" fontFamily={FONT} fontSize={42} fill="#fff">
            БЕЗ ОКОН
          </text>
        </g>
        <rect x={588} y={480} width={150} height={150} fill="#44385a" stroke={INK} strokeWidth={5} />
        <line x1={588} y1={480} x2={738} y2={630} stroke="#ff3355" strokeWidth={10} />
        <line x1={738} y1={480} x2={588} y2={630} stroke="#ff3355" strokeWidth={10} />
        <ellipse cx={540} cy={700} rx={40} ry={420} fill="#efe2cc" opacity={0} />
        <ellipse cx={870} cy={1130} rx={190} ry={22} fill="#000" opacity={0.2} />
      </Room>
      <Svg>
        <G xc={hx} s={0.8} emotion="determined" action={f < 40 ? "march" : "idle"} />
      </Svg>
    </Cam>
  );
};

// ---------- 8. набери воду ----------
export const C8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const lvl = lerp(f, [14, 64], [1150, 1000]);
  const wob = Math.sin(f / 5) * 5;
  return (
    <Cam dur={dur} z0={1} z1={1.08} oy={900}>
      <Room wall={["#bfe1e8", "#9ccdd6"]} floor={["#7c8da0", "#46556a"]}>
        {Array.from({ length: 6 }).map((_, c) =>
          Array.from({ length: 11 }).map((_, r) => <rect key={`${c}${r}`} x={c * 190 - 20} y={r * 110 + 20} width={186} height={106} fill="none" stroke="#fff" strokeWidth={3} opacity={0.4} />)
        )}
        <rect x={290} y={640} width={80} height={60} rx={14} fill="#c9c9d4" stroke={INK} strokeWidth={5} />
        <path d="M 330 700 L 330 740" stroke="#c9c9d4" strokeWidth={26} strokeLinecap="round" />
        {f > 10 && <rect x={322} y={736} width={16} height={lvl - 736 + 30} fill="#6ec3f5" opacity={0.9} />}
        {/* ванна */}
        <path d={`M 90 960 L 790 960 L 758 1170 L 122 1170 Z`} fill="#fdfdff" stroke={INK} strokeWidth={6} />
        <clipPath id="tub">
          <path d="M 100 970 L 780 970 L 750 1162 L 130 1162 Z" />
        </clipPath>
        <g clipPath="url(#tub)">
          <path d={`M 90 ${lvl + wob} Q 260 ${lvl - 14 - wob} 440 ${lvl + wob} T 800 ${lvl + wob} L 800 1200 L 90 1200 Z`} fill="#4aa8e8" opacity={0.92} />
        </g>
        <rect x={80} y={948} width={720} height={26} rx={12} fill="#fff" stroke={INK} strokeWidth={5} />
      </Room>
      <Svg>
        <G xc={900} s={0.72} emotion="determined" action="point" flip />
      </Svg>
    </Cam>
  );
};

// ---------- 9. ткань на лицо, радио ----------
export const C9: React.FC<P & { radio?: boolean }> = ({ dur, radio = true }) => {
  const f = useCurrentFrame();
  const s = 0.85;
  const xc = 360;
  const c = hp(xc, s, 200, 210);
  const k = interpolate(f, [18, 28], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Room glow={0.1}>
        <rect x={640} y={940} width={360} height={240} rx={12} fill="#7a5638" stroke={INK} strokeWidth={5} />
        <rect x={650} y={1180} width={30} height={60} fill="#5a3f28" />
        <rect x={960} y={1180} width={30} height={60} fill="#5a3f28" />
        {radio && <g transform="translate(700 760)">
          <line x1={240} y1={20} x2={300} y2={-120} stroke={INK} strokeWidth={6} />
          <rect width={300} height={180} rx={22} fill="#e35b4d" stroke={INK} strokeWidth={6} />
          <circle cx={90} cy={90} r={56} fill="#2a2a38" stroke={INK} strokeWidth={5} />
          <circle cx={90} cy={90} r={22} fill="#555" />
          <rect x={180} y={40} width={90} height={34} rx={8} fill="#f6e49b" stroke={INK} strokeWidth={4} />
          <circle cx={225} cy={120} r={22} fill="#f0c94a" stroke={INK} strokeWidth={4} />
        </g>}
        {radio && [0, 1, 2].map((i) => {
          const q = ((f / 24 + i / 3) % 1);
          return <path key={i} d={`M ${1010 + q * 70} ${810 - q * 30} q 30 -30 0 -60`} fill="none" stroke="#2a2a38" strokeWidth={6} strokeLinecap="round" opacity={1 - q} transform={`translate(${-(q * 20)} 0)`} />;
        })}
      </Room>
      <Svg>
        <G xc={xc} s={s} emotion="determined" action="idle" />
        <g opacity={k} transform={`translate(${c.x} ${c.y}) scale(${0.5 + k * 0.5}) translate(${-c.x} ${-c.y})`}>
          <path d={`M ${c.x - 120 * s} ${c.y - 30 * s} L ${c.x + 120 * s} ${c.y - 30 * s} L ${c.x + 100 * s} ${c.y + 110 * s} Q ${c.x} ${c.y + 140 * s} ${c.x - 100 * s} ${c.y + 110 * s} Z`} fill="#7fc8f0" stroke={INK} strokeWidth={5} />
          <ellipse cx={c.x - 40} cy={c.y + 130 * s + ((f * 3) % 40)} rx={7} ry={11} fill="#6ec3f5" stroke={INK} strokeWidth={3} opacity={0.9} />
        </g>
      </Svg>
    </Cam>
  );
};


// ================= НОВЫЕ СЦЕНЫ (cloud-4) =================
const GasPuff: React.FC<{ x: number; y: number; r: number; i: number; o?: number }> = ({ x, y, r, i, o = 0.85 }) => (
  <circle cx={x} cy={y} r={r} fill={i % 2 ? "#cddf2e" : "#b6cc22"} opacity={o} />
);

// ---- 3. химзавод, лопнула цистерна ----
export const N1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [18, dur], [0, 1], clamp);
  const flash = Math.sin(f / 3) > 0 ? 0.35 : 0.1;
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={420} oy={1000}>
      <Svg>
        <defs>
          <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1328" /><stop offset="1" stopColor="#2f2a45" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#nsky)" />
        {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={hash(i) * 1080} cy={60 + hash(i + 7) * 520} r={2 + hash(i + 3) * 3} fill="#fff" opacity={0.7} />)}
        {/* далёкий район */}
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={640 + i * 70} y={1000 - hash(i + 2) * 160} width={60} height={300} fill="#232a45" stroke={INK} strokeWidth={4} />
        ))}
        <rect x={0} y={1180} width={W} height={H} fill="#1c1a24" />
        {/* завод */}
        <rect x={60} y={900} width={380} height={290} fill="#4a4d63" stroke={INK} strokeWidth={6} />
        <rect x={110} y={560} width={70} height={350} fill="#6a6d85" stroke={INK} strokeWidth={6} />
        <rect x={250} y={640} width={70} height={270} fill="#6a6d85" stroke={INK} strokeWidth={6} />
        <rect x={110} y={600} width={70} height={30} fill="#ff4d5e" />
        {/* цистерна */}
        <ellipse cx={560} cy={1080} rx={150} ry={110} fill="#aab2c4" stroke={INK} strokeWidth={6} />
        <rect x={410} y={1080} width={300} height={100} fill="#aab2c4" />
        <path d="M 520 1000 L 560 1060 L 530 1090 L 580 1160" fill="none" stroke="#161320" strokeWidth={10} strokeLinecap="round" />
        {/* облако */}
        {Array.from({ length: 14 }).map((_, i) => (
          <GasPuff key={i} i={i} x={530 + t * (hash(i) * 600 - 80) + Math.sin(f / 15 + i) * 8} y={1050 - t * (200 + hash(i + 9) * 520)} r={(40 + hash(i + 5) * 70) * (0.4 + t * 1.2)} o={0.55 + t * 0.35} />
        ))}
        <rect width={W} height={H} fill="#ff2f4f" opacity={flash * 0.18} />
      </Svg>
    </Cam>
  );
};

// ---- здание в разрезе ----
const FL = 100;
const GY = 1250;
const Building: React.FC<{ gas: number; hero?: boolean; f: number }> = ({ gas, hero, f }) => {
  const gasTop = GY + 200 - gas * (FL * 3 + 200);
  return (
    <Svg>
      <defs>
        <linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fa7b8" /><stop offset="1" stopColor="#d9dfb0" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#bsky)" />
      <rect x={0} y={GY} width={W} height={H} fill="#46392e" />
      <rect x={200} y={GY - FL * 9} width={680} height={FL * 9} fill="#5c6a88" stroke={INK} strokeWidth={6} />
      <rect x={200} y={GY} width={680} height={220} fill="#2e3042" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={200} y1={GY - i * FL} x2={880} y2={GY - i * FL} stroke={INK} strokeWidth={4} />)}
      {Array.from({ length: 9 }).map((_, r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={236 + c * 160} y={GY - (r + 1) * FL + 24} width={100} height={52} fill={hero && r === 6 && c === 1 ? "#ffe9a0" : "#394560"} />))}
      <text x={540} y={GY + 130} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#8a8fb0" fontWeight={900}>ПОДВАЛ</text>
      {/* газ внизу */}
      <clipPath id="gc"><rect x={0} y={gasTop} width={W} height={H} /></clipPath>
      <g clipPath="url(#gc)">
        <rect x={0} y={GY - 20} width={W} height={H} fill="#c8de3c" opacity={0.9} />
        {Array.from({ length: 16 }).map((_, i) => <GasPuff key={i} i={i} x={hash(i) * 1100 - 20 + Math.sin(f / 20 + i) * 10} y={gasTop + 30 + hash(i + 8) * 140} r={60 + hash(i + 3) * 60} />)}
        <rect x={200} y={gasTop} width={680} height={H} fill="#d7f04a" opacity={0.35} />
      </g>
      {/* стрелки вниз */}
      {[320, 540, 760].map((x, i) => (
        <path key={i} d={`M ${x} ${GY - 330 + ((f * 3 + i * 20) % 60)} l 0 70 m -28 -28 l 28 28 l 28 -28`} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
      ))}
    </Svg>
  );
};

// ---- 4. хлор тяжелее воздуха ----
export const N2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const gas = lerp(f, [0, dur - 10], [0.12, 1]);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={1000}>
      <Building gas={gas} f={f} />
      <Svg>
        <rect x={120} y={190} width={840} height={120} rx={30} fill="#16120f" stroke="#d7f04a" strokeWidth={7} opacity={0.94} />
        <text x={540} y={272} textAnchor="middle" fontFamily={FONT} fontSize={50} fill="#d7f04a" fontWeight={900}>ХЛОР ТЯЖЕЛЕЕ ВОЗДУХА</text>
      </Svg>
    </Cam>
  );
};

// ---- 5. Андрей на седьмом этаже ----
export const N3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const z = lerp(f, [0, 30], [1, 1.9]);
  const gx = 160 + 160 + 50;
  return (
    <Cam dur={dur} z0={z} z1={z + 0.15} ox={400} oy={GY - FL * 6.5}>
      <Building gas={0.9} f={f} hero />
      <Svg>
        <Hero emotion="calm" action="idle" look={HERO} x={gx - 200 * 0.26} y={GY - FL * 6 - 18 - 728 * 0.26} scale={0.26} speak />
        <g transform={`translate(${gx + 80} ${GY - FL * 6 - 150})`}>
          <rect width={220} height={64} rx={20} fill="#e5782b" stroke={INK} strokeWidth={5} />
          <text x={110} y={45} textAnchor="middle" fontFamily={FONT} fontSize={36} fill="#fff" fontWeight={900}>7 ЭТАЖ</text>
        </g>
      </Svg>
    </Cam>
  );
};

// ---- 6. соседи бегут вниз, во двор ----
export const N4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#3a3550" />
        <rect x={0} y={0} width={W} height={1190} fill="#4c4a68" />
        <rect x={0} y={1190} width={W} height={H} fill="#2a2a3a" />
        <rect x={0} y={1176} width={W} height={20} fill="#6b6b82" />
        {/* дверь подъезда */}
        <rect x={60} y={640} width={250} height={540} fill="#6b4a33" stroke={INK} strokeWidth={6} />
        <rect x={80} y={660} width={210} height={500} fill="#b4814f" stroke={INK} strokeWidth={5} />
        {/* жёлтая дымка у земли */}
        <rect x={0} y={1060} width={W} height={140} fill="#d7f04a" opacity={0.25} />
        <rect x={150} y={420} width={780} height={110} rx={30} fill="#16120f" stroke="#ff6b6b" strokeWidth={7} opacity={0.92} />
        <text x={540} y={500} textAnchor="middle" fontFamily={FONT} fontSize={60} fill="#ff6b6b" fontWeight={900}>ВСЕ БЕГУТ ВНИЗ</text>
      </Svg>
      <Svg>
        {NEIGH.map((L, i) => {
          const x0 = 160 + i * 20;
          const xc = x0 + lerp(f, [0, dur], [0, 520 + i * 60]);
          const s = 0.5;
          return <Hero key={i} emotion="scared" action="march" look={L} x={xc - 200 * s} y={GROUND + 8 - 728 * s} scale={s} />;
        })}
      </Svg>
    </Cam>
  );
};

// ---- 7. не побежал: газ тяжёлый, внизу больше ----
export const N5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={640} oy={760}>
      <Room glow={0.15}>
        <Win x={90} y={500} w={300} h={400} open={0} seed={9} />
        <Pop at={22} ox={720} oy={560}>
          <g>
            <rect x={470} y={320} width={520} height={470} rx={50} fill="#16120f" stroke="#d7f04a" strokeWidth={8} opacity={0.95} />
            <rect x={560} y={380} width={150} height={300} fill="#5c6a88" stroke={INK} strokeWidth={5} />
            <rect x={540} y={600} width={190} height={90} fill="#c8de3c" opacity={0.95} />
            <path d="M 860 400 L 860 640 M 820 600 L 860 650 L 900 600" fill="none" stroke="#ff6b6b" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
            <text x={730} y={760} textAnchor="middle" fontFamily={FONT} fontSize={52} fill="#fff" fontWeight={900}>ВНИЗУ БОЛЬШЕ</text>
          </g>
        </Pop>
      </Room>
      <Svg>
        <G xc={230} s={0.85} emotion="determined" action="idle" />
      </Svg>
    </Cam>
  );
};

// ---- 11. радио ----
export const N6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={700} oy={760}>
      <Room glow={0.1}>
        <rect x={420} y={940} width={560} height={240} rx={12} fill="#7a5638" stroke={INK} strokeWidth={5} />
        <g transform="translate(470 560)">
          <line x1={330} y1={30} x2={420} y2={-160} stroke={INK} strokeWidth={7} />
          <rect width={430} height={260} rx={28} fill="#e35b4d" stroke={INK} strokeWidth={7} />
          <circle cx={130} cy={130} r={80} fill="#2a2a38" stroke={INK} strokeWidth={6} />
          <circle cx={130} cy={130} r={30} fill="#555" />
          <rect x={260} y={56} width={130} height={46} rx={10} fill="#f6e49b" stroke={INK} strokeWidth={5} />
          <circle cx={325} cy={170} r={32} fill="#f0c94a" stroke={INK} strokeWidth={5} />
        </g>
        {[0, 1, 2].map((i) => {
          const q = (f / 24 + i / 3) % 1;
          return <path key={i} d={`M ${930 + q * 90} ${720 - q * 40} q 40 -40 0 -80`} fill="none" stroke="#2a2a38" strokeWidth={8} strokeLinecap="round" opacity={1 - q} />;
        })}
      </Room>
      <Svg>
        <G xc={200} s={0.85} emotion="determined" action="idle" />
      </Svg>
    </Cam>
  );
};

// ---- 12. выбежавшие во дворе в плотном облаке ----
export const N7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#4a5a38" />
        <rect x={0} y={0} width={W} height={1190} fill="#7d8f4a" />
        <rect x={0} y={1190} width={W} height={H} fill="#3a3a2c" />
        <rect x={0} y={1176} width={W} height={20} fill="#6b6b4a" />
      </Svg>
      <Svg>
        {NEIGH.map((L, i) => {
          const s = 0.52;
          const xc = 190 + i * 210 + Math.sin(f / 9 + i * 2) * 8;
          return <Hero key={i} emotion="shock" action="panic" look={L} x={xc - 200 * s} y={GROUND + 8 - 728 * s} scale={s} />;
        })}
      </Svg>
      <Svg>
        <rect x={0} y={760} width={W} height={H} fill="#cddf2e" opacity={0.5} />
        {Array.from({ length: 18 }).map((_, i) => <GasPuff key={i} i={i} x={hash(i) * 1100 - 20 + Math.sin(f / 18 + i) * 14} y={900 + hash(i + 8) * 420} r={90 + hash(i + 3) * 80} o={0.55} />)}
        <rect x={150} y={330} width={780} height={120} rx={30} fill="#16120f" stroke="#ff6b6b" strokeWidth={7} opacity={0.94} />
        <text x={540} y={412} textAnchor="middle" fontFamily={FONT} fontSize={58} fill="#ff6b6b" fontWeight={900}>ТАМ ГАЗ ГУЩЕ ВСЕГО</text>
      </Svg>
    </Cam>
  );
};

// ---- 13. Андрей наверху, помощь приехала ----
export const N8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const blue = Math.sin(f / 4) > 0;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={620} oy={720}>
      <Room glow={0.1}>
        <Win x={560} y={420} w={380} h={520} open={0} seed={11} />
        <rect x={560} y={420} width={380} height={520} fill={blue ? "#3d7bff" : "#ff3d5e"} opacity={0.35} />
      </Room>
      <Svg>
        <G xc={250} s={0.85} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

// ---- 14. идти поперёк ветра ----
export const N9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const drift = (f * 3) % 1300;
  return (
    <Cam dur={dur} z0={1} z1={1.05} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#22402f" />
        <rect x={420} y={0} width={240} height={H} fill="#3b3b44" />
        {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={534} y={i * 150 + 20} width={12} height={70} fill="#e8e8e8" opacity={0.6} />)}
        {Array.from({ length: 10 }).map((_, i) => <GasPuff key={i} i={i} x={-300 + drift + hash(i) * 400} y={150 + hash(i + 4) * 1200} r={110 + hash(i + 2) * 70} o={0.5} />)}
        {/* ветер */}
        <g transform="translate(0 330)">
          <line x1={80} y1={0} x2={900} y2={0} stroke="#fff" strokeWidth={26} strokeLinecap="round" />
          <path d="M 820 -60 L 940 0 L 820 60" fill="none" stroke="#fff" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
          <text x={500} y={-50} textAnchor="middle" fontFamily={FONT} fontSize={64} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke" fontWeight={900}>ВЕТЕР</text>
        </g>
        {/* путь поперёк */}
        <g>
          <line x1={540} y1={1500} x2={540} y2={900} stroke="#35c46a" strokeWidth={34} strokeLinecap="round" />
          <path d="M 470 980 L 540 880 L 610 980" fill="none" stroke="#35c46a" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
          <text x={540} y={1590} textAnchor="middle" fontFamily={FONT} fontSize={64} fill="#35c46a" stroke={INK} strokeWidth={14} paintOrder="stroke" fontWeight={900}>ПОПЕРЁК</text>
        </g>
        {/* не по ветру */}
        <g opacity={0.95}>
          <line x1={120} y1={1100} x2={380} y2={1100} stroke="#ff4d5e" strokeWidth={24} strokeLinecap="round" />
          <path d="M 320 1050 L 390 1100 L 320 1150" fill="none" stroke="#ff4d5e" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
          <line x1={150} y1={1040} x2={350} y2={1160} stroke="#ff4d5e" strokeWidth={14} />
          <line x1={150} y1={1160} x2={350} y2={1040} stroke="#ff4d5e" strokeWidth={14} />
        </g>
      </Svg>
    </Cam>
  );
};

const C9b: React.FC<P> = (p) => <C9 {...p} radio={false} />;
// ---------- 10. в следующем видео ----------
export const C10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const ang = lerp(f, [0, dur], [10, 55]);
  const pulse = 1 + Math.sin(f / 4) * 0.02;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Room glow={0.2}>
        <Door x={620} y={640} angle={ang} light={Math.min(1, f / 60)} />
        {Array.from({ length: 6 }).map((_, i) => (
          <ellipse key={i} cx={680 + i * 60 + Math.sin(f / 20 + i) * 20} cy={1215} rx={120} ry={20} fill="#d7f04a" opacity={0.28} />
        ))}
        <Pop at={2} ox={540} oy={470}>
          <g transform={`translate(540 470) scale(${pulse}) translate(-540 -470)`}>
            <rect x={90} y={350} width={900} height={240} rx={40} fill="#16120f" stroke="#d7f04a" strokeWidth={8} opacity={0.94} />
            <text x={540} y={448} textAnchor="middle" fontFamily={FONT} fontSize={70} fill="#d7f04a" fontWeight={900}>
              В СЛЕДУЮЩЕМ ВИДЕО:
            </text>
            <text x={540} y={535} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#fff" fontWeight={900}>
              ПРОПАЛА СВЯЗЬ
            </text>
          </g>
        </Pop>
      </Room>
      <Svg>
        <G xc={330} s={0.8} emotion="scared" action="panic" />
      </Svg>
    </Cam>
  );
};

// ---------- 11. перешли, подпишись ----------
export const C11: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 4) * 0.03;
  const bell = Math.sin(f / 3) * 12;
  return (
    <Cam dur={dur} z0={1} z1={1.05} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="bg11" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1f3a35" />
            <stop offset="1" stopColor="#101a19" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#bg11)" />
        <rect x={0} y={1248} width={W} height={H - 1248} fill="#0b1211" />
        <Pop at={4} ox={540} oy={420}>
          <g transform={`translate(540 420) scale(${pulse}) translate(-540 -420)`}>
            <rect x={90} y={340} width={900} height={160} rx={44} fill="#d7f04a" stroke={INK} strokeWidth={8} />
            <text x={540} y={450} textAnchor="middle" fontFamily={FONT} fontSize={100} fill={INK} fontWeight={900}>
              ПЕРЕШЛИ
            </text>
          </g>
        </Pop>
        <Pop at={44} ox={540} oy={600}>
          <g transform={`translate(540 600) scale(${pulse}) translate(-540 -600)`}>
            <rect x={90} y={520} width={900} height={160} rx={44} fill="#ff3d5e" stroke={INK} strokeWidth={8} />
            <text x={500} y={625} textAnchor="middle" fontFamily={FONT} fontSize={84} fill="#fff" fontWeight={900}>
              ПОДПИШИСЬ
            </text>
            <g transform={`translate(918 600) rotate(${bell})`}>
              <path d="M -26 14 Q -26 -34 0 -38 Q 26 -34 26 14 L 36 28 L -36 28 Z" fill="#ffe066" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <circle cx={0} cy={38} r={9} fill="#ffe066" stroke={INK} strokeWidth={4} />
            </g>
          </g>
        </Pop>
      </Svg>
      <Svg>
        <G xc={540} s={0.78} emotion="calm" action="wave" />
      </Svg>
    </Cam>
  );
};


export const ORDER: React.FC<P>[] = [C1, C2, N1, N2, N3, N4, N5, C5, C6, C9b, N6, N7, N8, N9, C10, C11];
export const ANCHORS = ["Над", "Не", "Ночью", "Он", "Андрей", "Из", "не", "Закрыл", "Выключил", "Смочил", "Включил", "Те", "А", "Если", "В", "Перешли"];

export const makeEvents = (T: (i: number) => number): { f: string; t: number; vol: number }[] => [
  { f: "braamdark", t: 0, vol: 0.7 },
  { f: "riser", t: 0.3, vol: 0.4 },
  { f: "warn", t: T(1), vol: 0.5 },
  { f: "boom", t: T(2) + 0.6, vol: 0.5 },
  { f: "sweep", t: T(3), vol: 0.5 },
  { f: "tick", t: T(4) + 0.4, vol: 0.4 },
  { f: "whoosh", t: T(5) + 0.2, vol: 0.5 },
  { f: "thud", t: T(6) + 0.8, vol: 0.5 },
  { f: "press", t: T(7) + 0.3, vol: 0.5 },
  { f: "press", t: T(7) + 1.0, vol: 0.5 },
  { f: "buzz", t: T(8), vol: 0.35 },
  { f: "click", t: T(8) + 0.8, vol: 0.7 },
  { f: "pop", t: T(9) + 0.6, vol: 0.5 },
  { f: "notify", t: T(10) + 0.4, vol: 0.5 },
  { f: "braam", t: T(11), vol: 0.5 },
  { f: "chime", t: T(12) + 0.3, vol: 0.5 },
  { f: "sweep", t: T(13), vol: 0.4 },
  { f: "ding", t: T(14) + 0.2, vol: 0.6 },
  { f: "chime", t: T(14) + 0.5, vol: 0.5 },
  { f: "ding", t: T(15) + 0.4, vol: 0.5 },
];
