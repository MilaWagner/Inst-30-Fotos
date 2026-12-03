import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

const GUY: Look = { skin: "#e6b58e", skinShade: "#c48d66", hair: "#d8c27a", top: "#f2c230", topDark: "#b88b12", pants: "#3a3f66", beard: "#6a4a2a" };
const GR = 1250;
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; ground?: number; squat?: number; wet?: boolean }> = ({ xc, s = 0.7, emotion = "calm", action = "idle", ground = GR, squat = 1, wet }) => (
  <g transform={`translate(${xc} ${ground}) scale(1 ${squat}) translate(${-xc} ${-ground})`}>
    <Hero emotion={emotion} action={action} look={GUY} x={xc - 200 * s} y={ground + 8 - 728 * s} scale={s} tint={wet ? "#5a7aa8" : undefined} />
  </g>
);

const Bolt: React.FC<{ x: number; k: number }> = ({ x, k }) => {
  const pts: [number, number][] = [[x, 330]];
  let cx = x;
  for (let i = 1; i <= 8; i++) { cx += (hash(i + x) - 0.5) * 120; pts.push([cx, 330 + i * 120]); }
  const d = pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
  return (
    <g opacity={k}>
      <path d={d} fill="none" stroke="#b9a6ff" strokeWidth={34} strokeLinejoin="round" opacity={0.5} />
      <path d={d} fill="none" stroke="#fff" strokeWidth={12} strokeLinejoin="round" />
    </g>
  );
};

const Field: React.FC<{ flash?: number; boltX?: number; sun?: number; rain?: number; children?: React.ReactNode }> = ({ flash = 0, boltX, sun = 0, rain = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id="stsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sun > 0.5 ? "#6fb4ff" : "#14103a"} />
          <stop offset="0.7" stopColor={sun > 0.5 ? "#ffd9a0" : "#4a2a7a"} />
          <stop offset="1" stopColor={sun > 0.5 ? "#ffe9b8" : "#7a4a8a"} />
        </linearGradient>
        <linearGradient id="stgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f4a2e" /><stop offset="1" stopColor="#0d1a12" /></linearGradient>
        <radialGradient id="stsun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff2b0" stopOpacity={0.9} /><stop offset="1" stopColor="#fff2b0" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#stsky)" />
      {sun > 0 && <circle cx={820} cy={560} r={260} fill="url(#stsun)" opacity={sun} />}
      {Array.from({ length: 9 }).map((_, i) => {
        const x = ((i * 190 + f * (0.6 + (i % 3) * 0.3)) % 1500) - 200;
        return <g key={i} opacity={1 - sun * 0.85}><ellipse cx={x} cy={300 + (i % 4) * 120} rx={260} ry={90} fill={i % 2 ? "#1d1646" : "#2b1d5c"} /><ellipse cx={x + 120} cy={260 + (i % 4) * 120} rx={200} ry={80} fill="#33236e" opacity={0.8} /></g>;
      })}
      <rect x={0} y={1010} width={W} height={H - 1010} fill="url(#stgr)" />
      <path d="M 0 1010 Q 300 960 600 1010 T 1080 990 L 1080 1040 L 0 1040 Z" fill="#274028" />
      {/* дерево вдалеке */}
      <g transform="translate(900 1010)"><rect x={-14} y={-200} width={28} height={200} fill="#1c1410" /><ellipse cx={0} cy={-250} rx={110} ry={90} fill="#14301c" /><ellipse cx={-50} cy={-210} rx={80} ry={60} fill="#1b3d24" /></g>
      {Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M ${hash(i) * W} ${1100 + hash(i + 9) * 700} l -8 -34 M ${hash(i) * W} ${1100 + hash(i + 9) * 700} l 4 -40 M ${hash(i) * W} ${1100 + hash(i + 9) * 700} l 14 -30`} stroke="#3e6a3c" strokeWidth={4} strokeLinecap="round" />)}
      {boltX !== undefined && flash > 0 && <Bolt x={boltX} k={flash} />}
      {children}
      {rain > 0 && Array.from({ length: 60 }).map((_, i) => {
        const x = (hash(i) * 1300 - 100 + f * 8) % 1300;
        const y = (hash(i + 70) * H + f * 46) % H;
        return <line key={i} x1={x} y1={y} x2={x - 20} y2={y + 54} stroke="#cfe2ff" strokeWidth={3} opacity={0.35 * rain} />;
      })}
      {flash > 0 && <rect width={W} height={H} fill="#fff" opacity={flash * 0.6} />}
    </Svg>
  );
};

const Card: React.FC<{ n?: number; title?: string; t: number; children: React.ReactNode }> = ({ n, title, t, children }) => {
  const k = spring({ frame: t, fps: 30, config: { damping: 13, stiffness: 120 } });
  return (
    <g transform={`translate(0 ${-(1 - k) * 700})`}>
      <rect x={90} y={350} width={900} height={560} rx={44} fill="#1a1240" stroke="#ffd23f" strokeWidth={10} />
      <rect x={90} y={350} width={900} height={110} rx={44} fill="#ffd23f" />
      <rect x={90} y={420} width={900} height={40} fill="#ffd23f" />
      <text x={540} y={430} textAnchor="middle" fontFamily={FONT} fontSize={72} fill="#1a1240">{title ?? `ПРАВИЛО ${n}`}</text>
      <g transform="translate(540 700)">{children}</g>
    </g>
  );
};
const Ban: React.FC<{ r?: number; t: number; children?: React.ReactNode; ok?: boolean }> = ({ r = 150, t, children, ok }) => {
  const k = spring({ frame: Math.max(0, t), fps: 30, config: { damping: 9 } });
  return (
    <g transform={`scale(${k})`}>
      {children}
      {!ok && <circle r={r} fill="none" stroke="#ff4d5a" strokeWidth={18} />}
      {!ok && <line x1={-r * 0.7} y1={r * 0.7} x2={r * 0.7} y2={-r * 0.7} stroke="#ff4d5a" strokeWidth={18} strokeLinecap="round" />}
      {ok && <circle r={r} fill="none" stroke="#3ddc84" strokeWidth={18} />}
    </g>
  );
};
const TreeI: React.FC = () => (<g><rect x={-18} y={0} width={36} height={100} fill="#6b4a2a" /><circle cx={0} cy={-30} r={80} fill="#2f9a4c" /><circle cx={-50} cy={10} r={55} fill="#3bb35a" /><circle cx={52} cy={8} r={55} fill="#3bb35a" /></g>);
const UmbI: React.FC = () => (<g transform="translate(-130 0)"><path d="M -90 10 A 90 90 0 0 1 90 10 Z" fill="#e8372c" stroke={INK} strokeWidth={6} /><line x1={0} y1={10} x2={0} y2={100} stroke={INK} strokeWidth={9} /><path d="M 0 100 q 0 24 -28 22" fill="none" stroke={INK} strokeWidth={9} /></g>);
const MetalI: React.FC = () => (<g transform="translate(130 0)"><circle cx={0} cy={-60} r={50} fill="#9aa3b2" stroke={INK} strokeWidth={6} /><rect x={-16} y={-20} width={32} height={150} rx={10} fill="#9aa3b2" stroke={INK} strokeWidth={6} /><rect x={-14} y={-130} width={28} height={50} fill="#1a1240" /></g>);

type P = { dur: number };

// 1. Гроза, блядь, застала меня в чистом поле
export const S1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const fl = f > 20 && f < 34 ? (Math.floor(f / 3) % 2 ? 1 : 0.2) : 0;
  const sh = f > 20 ? Math.sin(f * 2.5) * 5 : 0;
  return (
    <Cam dur={dur} z0={1.0} z1={1.14} ox={540} oy={1000}>
      <Field flash={fl} boltX={700}>
        <g transform={`translate(${sh} 0)`}><G xc={380} s={0.95} emotion={f > 20 ? "shock" : "scared"} action="panic" /></g>
      </Field>
    </Cam>
  );
};

// 2. Правило первое. Не под деревом.
export const S2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Field flash={f % 70 > 62 ? 0.8 : 0} boltX={900}>
        <Card n={1} t={f}><Ban t={f - 20}><TreeI /></Ban></Card>
        <G xc={300} s={0.62} emotion="calm" action="idle" />
      </Field>
    </Cam>
  );
};

// 3. Правило второе. Не с зонтом и не с металлом.
export const S3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Field flash={f % 80 > 72 ? 0.7 : 0} boltX={160}>
        <Card n={2} t={f}>
          <g transform="translate(0 20)"><Ban r={110} t={f - 28}><UmbI /></Ban></g>
        </Card>
        <g transform="translate(0 0)"><Card n={2} t={f}><g transform="translate(250 20)"><Ban r={110} t={f - 52}><g transform="translate(-130 0)"><MetalI /></g></Ban></g></Card></g>
        <G xc={780} s={0.62} emotion="scared" action="point" />
      </Field>
    </Cam>
  );
};

// 4. Правило третье. Присесть на корточки, ноги вместе, ладони на уши. Не ложиться.
export const S4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sq = interpolate(f, [40, 70], [1, 0.62], { ...clamp, easing: out });
  const no = spring({ frame: Math.max(0, f - 150), fps: 30, config: { damping: 10 } });
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Field flash={f % 90 > 82 ? 0.6 : 0} boltX={820}>
        <Card n={3} t={f}>
          <g>
            <circle cx={0} cy={-70} r={46} fill="#e6b58e" stroke={INK} strokeWidth={6} />
            <path d="M -50 -20 Q 0 -30 50 -20 L 70 90 L -70 90 Z" fill="#f2c230" stroke={INK} strokeWidth={6} />
            <path d="M -60 90 L -20 130 L 20 130 L 60 90" fill="#3a3f66" stroke={INK} strokeWidth={6} />
            <path d="M -48 -30 L -70 -60 L -56 -84 M 48 -30 L 70 -60 L 56 -84" fill="none" stroke="#e6b58e" strokeWidth={16} strokeLinecap="round" />
          </g>
          <g transform={`translate(240 30) scale(${no})`}>
            <g stroke="#fff" strokeWidth={12} strokeLinecap="round" fill="none"><circle cx={-50} cy={0} r={14} fill="#fff" /><path d="M -34 0 L 90 0 M 20 0 L 60 -20 M 20 0 L 60 20" /></g>
            <circle r={130} fill="none" stroke="#ff4d5a" strokeWidth={16} /><line x1={-90} y1={90} x2={90} y2={-90} stroke="#ff4d5a" strokeWidth={16} strokeLinecap="round" />
          </g>
        </Card>
        <G xc={540} s={0.7} emotion="scared" action="hug" squat={sq} />
      </Field>
    </Cam>
  );
};

// 5. Вспышка. Гром. Я сидел и считал секунды.
export const S5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const fl = f < 14 ? (f < 4 ? 1 : 1 - (f - 4) / 10) : 0;
  const thunder = interpolate(f, [18, 24], [0, 1], clamp) * (f > 52 ? Math.max(0, 1 - (f - 52) / 12) : 1);
  const n = Math.min(3, Math.floor(Math.max(0, f - 56) / 22) + 1);
  return (
    <Cam dur={dur} z0={1.04} z1={1.14} ox={540} oy={1100}>
      <Field flash={fl} boltX={880}>
        <G xc={440} s={0.9} emotion="scared" action="hug" squat={0.62} />
        <text x={540} y={600} textAnchor="middle" fontFamily={FONT} fontSize={190} fill="#ffd23f" stroke={INK} strokeWidth={16} paintOrder="stroke" opacity={thunder} transform={`translate(${Math.sin(f * 3) * 6} 0)`}>ГРОМ!</text>
        {f > 56 && <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontSize={220} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">{n}</text>}
      </Field>
    </Cam>
  );
};

// 6. Через двадцать минут гроза ушла
export const S6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sun = interpolate(f, [10, dur - 5], [0, 1], clamp);
  const sq = interpolate(f, [30, 60], [0.62, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.02} z1={1.08} ox={540} oy={900}>
      <Field sun={sun} rain={1 - sun}>
        <g transform="translate(540 480)">
          <rect x={-230} y={-90} width={460} height={160} rx={34} fill="#fff" fillOpacity={0.92} stroke={INK} strokeWidth={7} />
          <text x={0} y={34} textAnchor="middle" fontFamily={FONT} fontSize={96} fill={INK}>20 мин</text>
        </g>
        <G xc={540} s={0.85} emotion={sq > 0.9 ? "relieved" : "scared"} action="idle" squat={sq} wet />
      </Field>
    </Cam>
  );
};

// 7. Встал мокрый до нитки. Пережил грозу.
export const S7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const word = spring({ frame: Math.max(0, f - 60), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur + 60} z0={1.02} z1={1.1} ox={540} oy={900}>
      <Field sun={1} rain={0}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M 40 ${700 + i * 14} A ${480 - i * 14} ${480 - i * 14} 0 0 1 1040 ${700 + i * 14}`} fill="none" stroke={["#ff5a5a", "#ff9f43", "#ffd23f", "#4cd964", "#4da6ff", "#6a5cff", "#b05cff"][i]} strokeWidth={14} opacity={0.55} transform="translate(0 -170)" />
        ))}
        {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={380 + (i % 4) * 56} cy={((f * 3 + i * 30) % 240) + 1000} r={6} fill="#bfe0ff" opacity={0.8} />)}
        <G xc={540} s={0.9} emotion="relieved" action="wave" wet />
        <g transform={`translate(540 420) scale(${word})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={130} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">ПЕРЕЖИЛ</text>
        </g>
      </Field>
    </Cam>
  );
};
