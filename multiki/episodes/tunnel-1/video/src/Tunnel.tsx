import React, { useContext, useId } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

// ---------- герои ----------
const MAN: Look = {
  skin: "#dba883",
  skinShade: "#b98160",
  hair: "#2a1d14",
  top: "#7a8750",
  topDark: "#505a33",
  pants: "#343741",
  beard: "#3a2a1c",
  cap: "#2d3a2a",
};
const KID: Look = {
  skin: "#f3cfae",
  skinShade: "#d9a782",
  hair: "#a0522d",
  top: "#e04b6a",
  topDark: "#a02a47",
  pants: "#4a4f7a",
};

const GROUND = 1240;
const CEIL = 420;

const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; look?: Look; flip?: boolean; dy?: number; tint?: string }> = ({
  xc,
  s = 0.85,
  emotion = "calm",
  action = "idle",
  look = MAN,
  flip,
  dy = 0,
  tint,
}) => (
  <Svg>
    <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={GROUND + 8 - 728 * s + dy} scale={s} flip={flip} tint={tint} />
  </Svg>
);

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const useAbsT = () => {
  const f = useCurrentFrame();
  const start = useContext(SceneStart);
  return (start + f) / 30;
};

// удар в момент h (сек): 1 → 0 за 0.3 с
const hit = (t: number, h: number) => (t >= h ? Math.max(0, 1 - (t - h) / 0.3) : 0);

// ---------- туннель ----------
const Tun: React.FC<{ scroll?: number; dim?: number }> = ({ scroll = 0, dim = 0 }) => {
  const id = useId().replace(/:/g, "");
  const items: React.ReactNode[] = [];
  const period = 300;
  const base = Math.floor(scroll / period);
  for (let i = -1; i < 5; i++) {
    const x = (i + base) * period - scroll;
    items.push(
      <g key={i}>
        <rect x={x - 14} y={0} width={28} height={CEIL + 20} fill="#070a14" />
        <rect x={x - 22} y={CEIL - 14} width={44} height={34} rx={6} fill="#10162a" />
        <circle cx={x + 150} cy={477} r={7} fill="#6e7aa0" />
        <circle cx={x + 150} cy={531} r={5} fill="#6e7aa0" />
      </g>
    );
  }
  return (
    <>
      <Svg>
        <defs>
          <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1d2540" />
            <stop offset="1" stopColor="#0c1122" />
          </linearGradient>
          <linearGradient id={`fl${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2b2536" />
            <stop offset="1" stopColor="#0d0a14" />
          </linearGradient>
          <pattern id={`br${id}`} width={120} height={60} patternUnits="userSpaceOnUse" patternTransform={`translate(${-scroll} 0)`}>
            <rect width={120} height={60} fill="none" />
            <path d="M0 0H120M0 30H120" stroke="#0a0e1c" strokeWidth={4} opacity={0.6} />
            <path d="M0 0V30M60 30V60" stroke="#0a0e1c" strokeWidth={4} opacity={0.6} />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="#06080f" />
        <rect y={CEIL} width={W} height={GROUND - CEIL} fill={`url(#w${id})`} />
        <rect y={CEIL} width={W} height={GROUND - CEIL} fill={`url(#br${id})`} />
        <rect width={W} height={CEIL} fill="#090c18" />
        {items}
        <rect y={462} width={W} height={34} fill="#37425f" stroke="#0a0e1c" strokeWidth={4} />
        <rect y={466} width={W} height={8} fill="#6a7699" opacity={0.5} />
        <rect y={516} width={W} height={22} fill="#2c3550" stroke="#0a0e1c" strokeWidth={4} />
        <rect y={GROUND} width={W} height={H - GROUND} fill={`url(#fl${id})`} />
        <rect y={GROUND - 8} width={W} height={16} fill="#3d3550" />
        <ellipse cx={780 - (scroll % 1200)} cy={GROUND + 70} rx={200} ry={20} fill="#1b2a44" opacity={0.7} />
      </Svg>
      {dim > 0 && <AbsoluteFill style={{ background: `rgba(1,3,12,${dim})` }} />}
    </>
  );
};

// ---------- свет фонаря ----------
const Beam: React.FC<{ x: number; y: number; len?: number; on?: number; dir?: 1 | -1; spread?: number }> = ({ x, y, len = 560, on = 1, dir = 1, spread = 170 }) => {
  const id = useId().replace(/:/g, "");
  if (on <= 0.01) return null;
  return (
    <Svg>
      <defs>
        <linearGradient id={`bm${id}`} x1={dir === 1 ? 0 : 1} y1="0" x2={dir === 1 ? 1 : 0} y2="0">
          <stop offset="0" stopColor="#fff6c2" stopOpacity={0.75 * on} />
          <stop offset="1" stopColor="#fff6c2" stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={`${x},${y - 14} ${x + dir * len},${y - spread} ${x + dir * len},${y + spread} ${x},${y + 14}`} fill={`url(#bm${id})`} />
      <circle cx={x} cy={y} r={20} fill="#fff6c2" opacity={on} />
    </Svg>
  );
};

// ---------- солдат (силуэт) ----------
const Soldier: React.FC<{ x: number; y: number; s?: number; phase?: number; flip?: boolean; tone?: string }> = ({ x, y, s = 1, phase = 0, flip, tone = "#080a12" }) => {
  const f = useCurrentFrame();
  const p = (f + phase) / 5;
  const sw = Math.sin(p) * 26;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <g transform={`rotate(${sw} 0 0)`}>
        <rect x={-14} y={0} width={28} height={110} rx={12} fill={tone} />
      </g>
      <g transform={`rotate(${-sw} 0 0)`}>
        <rect x={-14} y={0} width={28} height={110} rx={12} fill={tone} />
      </g>
      <rect x={-34} y={-130} width={68} height={140} rx={24} fill={tone} />
      <circle cx={0} cy={-158} r={30} fill={tone} />
      <path d="M -38 -166 Q 0 -214 38 -166 L 44 -158 L -44 -158 Z" fill={tone} />
      <rect x={20} y={-110} width={14} height={110} rx={6} fill={tone} transform="rotate(14 20 -110)" />
      <rect x={30} y={-150} width={10} height={170} rx={4} fill={tone} transform="rotate(14 30 -150)" />
    </g>
  );
};

const Dust: React.FC<{ n?: number; x0?: number; x1?: number; y0?: number; y1?: number; amount?: number }> = ({ n = 36, x0 = 100, x1 = 980, y0 = 300, y1 = 1240, amount = 1 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {Array.from({ length: n }).map((_, i) => {
        const sp = 2 + hash(i) * 5;
        const y = y0 + ((hash(i + 9) * (y1 - y0) + f * sp) % (y1 - y0));
        const x = x0 + hash(i + 3) * (x1 - x0) + Math.sin(f / 12 + i) * 8;
        return <circle key={i} cx={x} cy={y} r={2 + hash(i + 5) * 4} fill="#cdbfa8" opacity={(0.25 + hash(i + 7) * 0.4) * amount} />;
      })}
    </Svg>
  );
};

const Pop: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const p = spring({ frame: f - at, fps: 30, config: { damping: 9, mass: 0.6 } });
  if (f < at) return null;
  return <g transform={`scale(${interpolate(p, [0, 1], [0.4, 1])})`} opacity={Math.min(1, p * 2)}>{children}</g>;
};

// знак «фонарь запрещён»
const NoLight: React.FC<{ cx: number; cy: number; r: number; spin?: number }> = ({ cx, cy, r, spin = 0 }) => (
  <g transform={`translate(${cx} ${cy}) rotate(${spin})`}>
    <circle r={r} fill="#14182a" stroke="#ff3b5c" strokeWidth={r * 0.14} />
    <g transform={`rotate(-30) scale(${r / 150})`}>
      <polygon points="-40,-90 40,-90 70,-150 -70,-150" fill="#fff6c2" />
      <rect x={-40} y={-90} width={80} height={46} rx={8} fill="#e6c34a" stroke={INK} strokeWidth={6} />
      <rect x={-34} y={-44} width={68} height={140} rx={14} fill="#4a5470" stroke={INK} strokeWidth={6} />
      <rect x={-12} y={-4} width={24} height={34} rx={10} fill="#9aa8d0" />
    </g>
    <line x1={-r * 0.72} y1={-r * 0.72} x2={r * 0.72} y2={r * 0.72} stroke="#ff3b5c" strokeWidth={r * 0.16} strokeLinecap="round" />
  </g>
);

const TX: React.FC<{ x: number; y: number; size: number; fill: string; children: React.ReactNode; anchor?: "middle" | "start" }> = ({ x, y, size, fill, children, anchor = "middle" }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={size} fill={fill} stroke="#120c1a" strokeWidth={size * 0.14} paintOrder="stroke fill" strokeLinejoin="round">
    {children}
  </text>
);

type P = { dur: number };

// 1. Хук: фонарь под запретом
export const T1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const flick = 0.75 + Math.sin(f / 3) * 0.1;
  return (
    <>
      <Cam dur={dur} z0={1} z1={1.1} ox={540} oy={900}>
        <Tun scroll={f * 1.5} />
        <Beam x={650} y={1000} on={flick} />
        <G xc={470} s={0.85} emotion="determined" action="point" />
        <Svg>
          <Pop at={4}>
            <NoLight cx={540} cy={690} r={190} spin={Math.sin(f / 7) * 3} />
          </Pop>
        </Svg>
      </Cam>
    </>
  );
};

// 2. Сидели в туннеле
export const T2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const flick = 0.8 + Math.sin(f / 4) * 0.08;
  return (
    <Cam dur={dur} z0={1.12} z1={1} ox={540} oy={900}>
      <Tun scroll={0} dim={0.25} />
      <Svg>
        <ellipse cx={560} cy={GROUND + 6} rx={200} ry={26} fill="#ffe08a" opacity={0.25 * flick} />
        <rect x={528} y={GROUND - 54} width={64} height={60} rx={10} fill="#4a5470" stroke={INK} strokeWidth={5} />
        <ellipse cx={560} cy={GROUND - 56} rx={40} ry={9} fill="#fff6c2" />
      </Svg>
      <G xc={330} s={0.85} emotion="calm" action="idle" />
      <G xc={790} s={0.52} emotion="scared" action="idle" look={KID} flip />
    </Cam>
  );
};

// 3. Наверху солдаты — разрез города
export const T3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={800}>
      <Svg>
        <defs>
          <linearGradient id={`sk${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a1f3a" />
            <stop offset="1" stopColor="#d86b52" />
          </linearGradient>
        </defs>
        <rect width={W} height={760} fill={`url(#sk${id})`} />
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={i} x={i * 130 - 20} y={300 + hash(i) * 160} width={110} height={460} fill="#1a1020" />
        ))}
        <rect y={760} width={W} height={24} fill="#0c0a12" />
        <rect y={784} width={W} height={H - 784} fill="#0b0e1a" />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={i * 140 + 20} y={770} width={90} height={14} fill="#05060c" />
        ))}
        {[0, 1, 2].map((i) => (
          <Soldier key={i} x={((f * 5 + i * 380) % 1500) - 200} y={600 - (i % 2) * 12} s={0.85} phase={i * 3} />
        ))}
        {/* туннель под землёй */}
        <rect x={0} y={1000} width={W} height={240} fill="#05070e" />
        <rect y={1000} width={W} height={10} fill="#1d2540" />
        <rect y={1230} width={W} height={10} fill="#1d2540" />
      </Svg>
      <G xc={330} s={0.34} emotion="scared" action="idle" dy={-8} />
      <G xc={420} s={0.2} emotion="scared" action="idle" look={KID} dy={-8} />
    </Cam>
  );
};

// 4. Сапоги прямо над нами
export const T4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbsT();
  const steps = [8.3, 8.75, 9.2, 9.65];
  const sh = steps.reduce((a, s) => a + hit(t, s), 0);
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={900}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${sh * 5}px)` }}>
        <Tun scroll={0} dim={0.35} />
        <Svg>
          {/* решётка наверху */}
          <rect x={0} y={0} width={W} height={CEIL + 20} fill="#06070d" />
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={i * 130 + 10} y={0} width={36} height={CEIL + 10} fill="#fff1b0" opacity={0.45} />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={"b" + i} x={i * 130 + 46} y={0} width={94} height={CEIL + 10} fill="#0a0c14" />
          ))}
          {/* сапоги */}
          {[0, 1].map((k) => {
            const x = ((f * 9 + k * 600) % 1500) - 200;
            return (
              <g key={k}>
                <rect x={x} y={80 + k * 60} width={200} height={110} rx={40} fill="#020204" />
                <rect x={x + 100} y={180 + k * 60} width={150} height={50} rx={24} fill="#020204" />
              </g>
            );
          })}
        </Svg>
        <Dust n={18} y0={CEIL} y1={GROUND} amount={0.6 + sh} />
        <G xc={360} s={0.85} emotion="scared" action="hug" />
        <G xc={560} s={0.5} emotion="scared" action="hug" look={KID} flip />
      </div>
    </Cam>
  );
};

// 5. С потолка сыплется пыль
export const T5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={540} oy={800}>
      <Tun scroll={0} dim={0.4} />
      <Svg>
        <path d="M 420 0 L 440 150 L 400 260 L 460 380 L 430 440" stroke="#000" strokeWidth={10} fill="none" />
        <path d="M 440 150 L 520 200 L 560 300" stroke="#000" strokeWidth={6} fill="none" />
        <rect x={400} y={CEIL - 4} width={90} height={26 + (f % 8)} fill="#7b6e5c" opacity={0.5} />
      </Svg>
      <Dust n={70} x0={300} x1={780} y0={380} y1={1240} amount={1.3} />
      <G xc={470} s={0.85} emotion="scared" action="panic" tint="#7b6e5c" />
    </Cam>
  );
};

// 6. Я выключил фонарь. И замер.
export const T6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbsT();
  const off = t >= 12.85;
  const dark = off ? Math.min(0.88, 0.2 + (t - 12.85) * 4) : 0.2;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Tun scroll={0} />
      <Beam x={690} y={1000} on={off ? 0 : 0.9} />
      <G xc={470} s={0.85} emotion={off ? "shock" : "determined"} action={off ? "idle" : "press"} tint={off ? "#3b6bff" : undefined} />
      <G xc={300} s={0.5} emotion="scared" action="idle" look={KID} tint={off ? "#3b6bff" : undefined} />
      <AbsoluteFill style={{ background: `rgba(1,3,12,${dark})` }} />
      {off && (
        <Svg>
          <circle cx={690} cy={1000} r={14 + Math.max(0, 30 - (f % 60)) * 0.2} fill="#fff6c2" opacity={Math.max(0, 0.9 - (t - 12.85) * 3)} />
        </Svg>
      )}
    </Cam>
  );
};

// 7. Дышать только носом
export const T7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const beat = Math.max(0, 1 - ((f % 24) / 24));
  return (
    <Cam dur={dur} z0={1.1} z1={1} ox={540} oy={900}>
      <Tun scroll={0} dim={0.7} />
      <G xc={400} s={0.85} emotion="scared" action="hug" tint="#3b6bff" />
      <G xc={640} s={0.5} emotion="scared" action="hug" look={KID} flip tint="#3b6bff" />
      <Svg>
        <circle cx={400} cy={1000} r={40 + (1 - beat) * 160} fill="none" stroke="#ff3b5c" strokeWidth={6} opacity={beat * 0.8} />
        {[0, 1, 2].map((i) => {
          const q = ((f + i * 20) % 60) / 60;
          return <circle key={i} cx={470 + q * 70} cy={640 - q * 40} r={10 + q * 26} fill="#bcd4ff" opacity={(1 - q) * 0.5} />;
        })}
      </Svg>
    </Cam>
  );
};

// люк + приклад
const HatchScene: React.FC<{ dur: number; hits: number[]; showNums?: boolean; fade?: number; relief?: boolean }> = ({ dur, hits, showNums, fade = 1, relief }) => {
  const t = useAbsT();
  const f = useCurrentFrame();
  const hv = hits.reduce((a, h) => a + hit(t, h), 0);
  const butt = hits.reduce((a, h) => Math.max(a, t >= h - 0.25 && t < h + 0.2 ? 1 : 0), 0);
  const shake = Math.sin(f * 2.3) * hv * 7;
  const slit = (0.35 + hv * 0.65) * fade;
  const id = useId().replace(/:/g, "");
  return (
    <Cam dur={dur} z0={1.04} z1={1} ox={540} oy={700}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, ${hv * 4}px)` }}>
        <Tun scroll={0} dim={0.7} />
        <Svg>
          <defs>
            <linearGradient id={`lb${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffe9a0" stopOpacity={0.55 * slit} />
              <stop offset="1" stopColor="#ffe9a0" stopOpacity={0} />
            </linearGradient>
          </defs>
          <polygon points={`430,380 650,380 880,${GROUND} 200,${GROUND}`} fill={`url(#lb${id})`} />
          <rect x={380} y={330} width={320} height={64} rx={10} fill="#1a2036" stroke="#05070e" strokeWidth={6} />
          <rect x={392} y={344} width={296} height={36} rx={8} fill="#2b3350" />
          <rect x={380} y={392} width={320} height={7} fill="#ffe9a0" opacity={slit} />
          <rect x={372} y={338} width={8} height={50} fill="#ffe9a0" opacity={slit} />
          <rect x={700} y={338} width={8} height={50} fill="#ffe9a0" opacity={slit} />
          <circle cx={540} cy={362} r={13} fill="#6b7596" stroke="#05070e" strokeWidth={4} />
          {butt > 0 && (
            <g transform={`translate(540 ${300 - 140 + (t >= hits[0] - 0.25 ? 0 : 0)})`}>
              <rect x={-40} y={-120} width={80} height={250} rx={26} fill="#5a3a22" stroke="#05070e" strokeWidth={6} />
              <rect x={-26} y={110} width={52} height={22} rx={8} fill="#2a2d38" />
            </g>
          )}
        </Svg>
        <Dust n={26} x0={380} x1={700} y0={400} y1={GROUND} amount={hv * 1.5 + 0.3} />
        <G xc={360} s={0.85} emotion="scared" action={relief ? "idle" : "press"} tint="#3b6bff" />
        <G xc={680} s={0.5} emotion={relief ? "relieved" : "scared"} action="hug" look={KID} flip tint="#3b6bff" />
        {showNums && (
          <Svg>
            {[19.12, 20.08, 21.12].map((h, i) => {
              if (t < h || (i < 2 && t >= [19.12, 20.08, 21.12][i + 1])) return null;
              const k = hit(t, h);
              return (
                <g key={i} transform={`translate(790 760) scale(${1 + k * 0.35})`}>
                  <TX x={0} y={0} size={300} fill="#ff4d6d">{String(i + 1)}</TX>
                </g>
              );
            })}
          </Svg>
        )}
      </div>
    </Cam>
  );
};

export const T8: React.FC<P> = ({ dur }) => <HatchScene dur={dur} hits={[18.3]} />;
export const T9: React.FC<P> = ({ dur }) => <HatchScene dur={dur} hits={[19.14, 20.1, 21.14]} showNums />;
export const T10: React.FC<P> = ({ dur }) => {
  const t = useAbsT();
  return <HatchScene dur={dur} hits={[]} fade={Math.max(0, 1 - (t - 22.2) * 1.2)} relief />;
};

// 11. Ждали ещё час: часы
export const T11: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={800}>
      <Tun scroll={0} dim={0.62} />
      <Svg>
        <g transform="translate(170 80) scale(0.85)">
        <circle cx={540} cy={760} r={210} fill="#e9e4d4" stroke="#05070e" strokeWidth={14} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={536} y={566} width={8} height={i % 3 === 0 ? 36 : 20} fill="#1b1424" transform={`rotate(${i * 30} 540 760)`} />
        ))}
        <rect x={535} y={600} width={10} height={160} rx={5} fill="#c4263f" transform={`rotate(${f * 12} 540 760)`} />
        <rect x={531} y={650} width={14} height={110} rx={6} fill="#1b1424" transform={`rotate(${f} 540 760)`} />
        <circle cx={540} cy={760} r={14} fill="#1b1424" />
        </g>
      </Svg>
      <G xc={230} s={0.7} emotion="calm" action="idle" tint="#3b6bff" />
      <G xc={880} s={0.42} emotion="sad" action="idle" look={KID} flip tint="#3b6bff" />
    </Cam>
  );
};

// 12. Пошли дальше, держась за стену
export const T12: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const r = 22 + (f / dur) * 70;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Tun scroll={f * 9} dim={0.5} />
      <Svg>
        <defs>
          <radialGradient id="ex12">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.35" stopColor="#bfe3ff" stopOpacity={0.9} />
            <stop offset="1" stopColor="#bfe3ff" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={980} cy={800} r={r * 3.2} fill="url(#ex12)" />
      </Svg>
      <G xc={700} s={0.5} emotion="scared" action="march" look={KID} tint="#3b6bff" />
      <G xc={440} s={0.85} emotion="determined" action="march" tint="#3b6bff" />
    </Cam>
  );
};

// 13. Часть 2 — скоро / Перешли
export const T13: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbsT();
  const p1 = spring({ frame: f - 6, fps: 30, config: { damping: 10, mass: 0.7 } });
  const p2 = spring({ frame: f - Math.round((32.5 - 29.28) * 30), fps: 30, config: { damping: 10, mass: 0.7 } });
  const gx = interpolate(f, [0, dur], [330, 600], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1} ox={540} oy={900}>
      <Tun scroll={f * 3} dim={0.4} />
      <Svg>
        <defs>
          <radialGradient id="ex13">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.3" stopColor="#bfe3ff" stopOpacity={0.9} />
            <stop offset="1" stopColor="#bfe3ff" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={1000} cy={800} r={330 + Math.sin(f / 6) * 10} fill="url(#ex13)" />
      </Svg>
      <G xc={gx + 200} s={0.42} emotion="relieved" action="march" look={KID} tint="#3b6bff" />
      <G xc={gx} s={0.7} emotion="relieved" action="march" tint="#3b6bff" />
      <Svg>
        <g transform={`translate(540 450) scale(${interpolate(p1, [0, 1], [0.5, 1])})`} opacity={Math.min(1, p1 * 2)}>
          <rect x={-420} y={-80} width={840} height={160} rx={40} fill="#ffd166" stroke="#120c1a" strokeWidth={10} />
          <TX x={0} y={28} size={80} fill="#1b1424">ЧАСТЬ 2 — СКОРО</TX>
        </g>
        {t >= 32.5 && (
          <g transform={`translate(540 650) scale(${interpolate(p2, [0, 1], [0.5, 1])})`} opacity={Math.min(1, p2 * 2)}>
            <rect x={-420} y={-100} width={840} height={200} rx={40} fill="#5ee7ff" stroke="#120c1a" strokeWidth={10} />
            <TX x={0} y={-8} size={58} fill="#1b1424">ПЕРЕШЛИ ТОМУ,</TX>
            <TX x={0} y={64} size={58} fill="#1b1424">КОМУ ПРИГОДИТСЯ</TX>
          </g>
        )}
      </Svg>
    </Cam>
  );
};

// ---------- обложка ----------
export const Cover: React.FC = () => {
  const id = useId().replace(/:/g, "");
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Tun scroll={0} dim={0.25} />
      <Svg>
        <rect x={0} y={0} width={W} height={CEIL + 20} fill="#06070d" />
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={i} x={i * 130 + 10} y={0} width={36} height={CEIL + 10} fill="#fff1b0" opacity={0.55} />
        ))}
        {[0, 1].map((k) => (
          <g key={k}>
            <rect x={140 + k * 560} y={120 + k * 70} width={230} height={120} rx={44} fill="#020204" />
            <rect x={250 + k * 560} y={230 + k * 70} width={170} height={54} rx={26} fill="#020204" />
          </g>
        ))}
      </Svg>
      <Dust n={30} y0={CEIL} y1={GROUND} amount={1} />
      <G xc={260} s={0.7} emotion="scared" action="hug" />
      <G xc={470} s={0.42} emotion="scared" action="hug" look={KID} flip />
      <Svg>
        <defs>
          <radialGradient id={`gl${id}`}>
            <stop offset="0" stopColor="#ff3b5c" stopOpacity={0.5} />
            <stop offset="1" stopColor="#ff3b5c" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={790} cy={1020} r={300} fill={`url(#gl${id})`} />
        <NoLight cx={800} cy={1020} r={170} spin={-8} />
        <TX x={500} y={570} size={140} fill="#ff4d6d">НЕ ВКЛЮЧАЙ</TX>
        <TX x={500} y={735} size={185} fill="#ffffff">ФОНАРЬ</TX>
      </Svg>
    </AbsoluteFill>
  );
};
