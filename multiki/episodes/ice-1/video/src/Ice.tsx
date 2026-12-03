import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

const GUY: Look = { skin: "#f0c0a0", skinShade: "#d49a78", hair: "#5a3a22", top: "#c43b4a", topDark: "#8c2433", pants: "#2b3a52", cap: "#f2b134" };
const ICE = 1110; // верх льда
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// герой: xc — центр стопы, rot — поворот (−90: лежит головой влево)
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; ground?: number; rot?: number }> = ({ xc, s = 0.8, emotion = "calm", action = "idle", ground = ICE, rot = 0 }) => {
  const lift = (Math.abs(rot) / 90) * 135 * s;
  return (
    <g transform={`translate(${xc} ${ground - lift}) rotate(${rot}) translate(${-xc} ${-ground})`}>
      <Hero emotion={emotion} action={action} look={GUY} x={xc - 200 * s} y={ground + 8 - 728 * s} scale={s} />
    </g>
  );
};

const CRACKS = [
  "M 540 1110 L 500 1170 L 570 1230 L 520 1300",
  "M 500 1170 L 380 1200 L 300 1290",
  "M 570 1230 L 700 1250 L 800 1180",
  "M 540 1110 L 640 1150 L 720 1110",
  "M 380 1200 L 300 1130",
];

const Base: React.FC<{ crack?: number; shoreX?: number; sun?: number; glow?: number; children?: React.ReactNode; under?: React.ReactNode }> = ({ crack = 0, shoreX = 0, sun = 0, glow = 0, children, under }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id="isky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sun > 0 ? "#ffd9c4" : "#cfe6fb"} /><stop offset="1" stopColor="#f2f8ff" /></linearGradient>
        <linearGradient id="iice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#b9dcf2" /></linearGradient>
        <linearGradient id="iwat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b7ba8" /><stop offset="0.5" stopColor="#0b3c63" /><stop offset="1" stopColor="#031425" /></linearGradient>
        <radialGradient id="isun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff2c4" stopOpacity={0.95} /><stop offset="1" stopColor="#fff2c4" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#isky)" />
      <circle cx={860} cy={500 - sun * 120} r={200} fill="url(#isun)" opacity={0.5 + sun * 0.5} />
      <circle cx={860} cy={500 - sun * 120} r={64} fill="#fff7d8" />
      {Array.from({ length: 16 }).map((_, i) => {
        const x = i * 75 - 20; const h = 120 + hash(i) * 170;
        return <polygon key={i} points={`${x},${ICE - 40} ${x + 40},${ICE - 40 - h} ${x + 80},${ICE - 40}`} fill="#7e9bb5" opacity={0.7} />;
      })}
      <rect x={0} y={ICE - 40} width={W} height={60} fill="#e9f3fb" />
      <rect x={0} y={ICE + 190} width={W} height={H - ICE - 190} fill="url(#iwat)" />
      {Array.from({ length: 5 }).map((_, i) => (
        <polygon key={i} points={`${150 + i * 220},${ICE + 130} ${190 + i * 220},${ICE + 130} ${260 + i * 220 + Math.sin(f / 40 + i) * 30},${H} ${100 + i * 220 + Math.sin(f / 40 + i) * 30},${H}`} fill="#fff" opacity={0.05} />
      ))}
      {Array.from({ length: 4 }).map((_, i) => {
        const x = ((hash(i + 3) * 1400 + f * (1 + i * 0.5) * (i % 2 ? -1 : 1)) % 1300 + 1300) % 1300 - 110;
        const y = ICE + 360 + i * 130;
        return <g key={i} transform={`translate(${x} ${y}) scale(${i % 2 ? -1 : 1} 1)`}><ellipse rx={50} ry={20} fill="#05202f" opacity={0.65} /><polygon points="46,0 78,-20 78,20" fill="#05202f" opacity={0.65} /></g>;
      })}
      {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={hash(i + 7) * W} cy={H - ((f * (1 + i % 3) + i * 170) % (H - ICE - 140))} r={4 + (i % 3) * 3} fill="#bfe7ff" opacity={0.35} />)}
      <rect x={0} y={ICE} width={W} height={190} fill="url(#iice)" stroke="#8dbbd6" strokeWidth={4} />
      <rect x={0} y={ICE} width={W} height={10} fill="#fff" />
      {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={80 + i * 190} y1={ICE + 30} x2={170 + i * 190} y2={ICE + 60 + (i % 2) * 30} stroke="#d8ecf8" strokeWidth={3} />)}
      {under}
      {crack > 0 && CRACKS.map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke="#6ad2ff" strokeWidth={26} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, crack * (1.2 - i * 0.15))} opacity={0.25 + glow * 0.4} />
          <path d={d} fill="none" stroke="#ffffff" strokeWidth={9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, crack * (1.2 - i * 0.15))} />
        </g>
      ))}
      {shoreX > 0 && (
        <g>
          <rect x={0} y={ICE - 60} width={shoreX} height={H - ICE + 60} fill="#6e5b49" />
          <path d={`M 0 ${ICE - 80} L ${shoreX - 40} ${ICE - 70} Q ${shoreX + 40} ${ICE - 30} ${shoreX} ${ICE + 10} L 0 ${ICE + 10} Z`} fill="#fff" stroke="#9cc2dd" strokeWidth={4} />
          {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M ${shoreX - 30 - i * 40} ${ICE - 60} q 6 -80 ${(i % 2 ? 1 : -1) * 24} -130`} stroke="#8a7a50" strokeWidth={8} fill="none" strokeLinecap="round" />)}
        </g>
      )}
      {children}
      <Snow />
    </Svg>
  );
};
const Snow: React.FC = () => {
  const f = useCurrentFrame();
  return <>{Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={(hash(i) * W + Math.sin(f / 30 + i) * 30) % W} cy={((hash(i + 40) * H + f * (1.5 + (i % 4) * 0.7)) % H)} r={2 + (i % 3)} fill="#fff" opacity={0.7} />)}</>;
};
const Ban: React.FC<{ cx: number; cy: number; r: number; t: number; children?: React.ReactNode }> = ({ cx, cy, r, t, children }) => {
  const k = spring({ frame: t, fps: 30, config: { damping: 11 } });
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      <circle r={r} fill="#fff" fillOpacity={0.85} stroke="#e23b3b" strokeWidth={16} />
      {children}
      <line x1={-r * 0.7} y1={r * 0.7} x2={r * 0.7} y2={-r * 0.7} stroke="#e23b3b" strokeWidth={16} strokeLinecap="round" />
    </g>
  );
};
const Footprint: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}><ellipse rx={20} ry={32} fill="#1b2b3a" /><ellipse cx={0} cy={-46} rx={12} ry={12} fill="#1b2b3a" /></g>
);

type P = { dur: number };

// 1. Лёд треснул, блядь, прямо подо мной
export const I1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const crack = interpolate(f, [20, 70], [0, 1], clamp);
  const sh = f > 30 ? Math.sin(f * 2.3) * 6 * Math.max(0, 1 - (f - 30) / 60) : 0;
  return (
    <Cam dur={dur} z0={1.12} z1={1.28} ox={540} oy={1050}>
      <Base crack={crack} glow={Math.sin(f / 6) * 0.5 + 0.5}>
        <g transform={`translate(${sh} 0)`}><G xc={540} s={0.95} emotion={f > 30 ? "shock" : "calm"} action={f > 30 ? "panic" : "idle"} /></g>
      </Base>
    </Cam>
  );
};

// 2. Ни шагу
export const I2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.08} z1={1.16} ox={540} oy={1100}>
      <Base crack={1} glow={Math.sin(f / 5) * 0.5 + 0.5}>
        <G xc={540} s={0.95} emotion="scared" action="idle" />
        <Ban cx={540} cy={330} r={130} t={Math.max(0, f - 6)}><Footprint x={0} y={0} /></Ban>
      </Base>
    </Cam>
  );
};

// 3. Я лёг на живот и раскинул руки — чтобы вес распределился
export const I3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const rot = interpolate(f, [4, 40], [0, -90], { ...clamp, easing: out });
  const arrows = interpolate(f, [60, 80], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={1100}>
      <Base crack={1}>
        <G xc={rot < -80 ? 700 : 540} emotion="determined" action={rot > -85 ? "idle" : "panic"} rot={rot} />
        {Array.from({ length: 9 }).map((_, i) => (
          <g key={i} opacity={arrows} transform={`translate(${150 + i * 100} ${ICE - 130 - Math.sin(f / 6 + i) * 6})`}>
            <path d="M 0 -50 L 0 20 M -22 0 L 0 28 L 22 0" stroke="#27b36a" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </Base>
    </Cam>
  );
};

// 4. Не вставал
export const I4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.04} z1={1.0} ox={540} oy={1100}>
      <Base crack={1}>
        <G xc={700} emotion="determined" action="idle" rot={-90} />
        <Ban cx={540} cy={500} r={130} t={Math.max(0, f - 5)}>
          <g stroke="#1b2b3a" strokeWidth={14} strokeLinecap="round" fill="none"><circle cx={0} cy={-62} r={16} fill="#1b2b3a" /><path d="M 0 -36 L 0 30 L -30 70 M 0 30 L 30 70 M -34 -10 L 0 -30 L 34 -10" /></g>
        </Ban>
      </Base>
    </Cam>
  );
};

// 5. Пополз назад по своим следам
export const I5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, dur], [900, 780], clamp);
  return (
    <Cam dur={dur} z0={1.04} z1={1.1} ox={540} oy={1100}>
      <Base crack={1}>
        {[220, 380, 540, 700, 860].map((fx, i) => <Footprint key={i} x={fx} y={ICE - 18} rot={90} />)}
        <G xc={x} emotion="determined" action="march" rot={-90} />
      </Base>
    </Cam>
  );
};

// 6. Медленно. Сантиметр за сантиметром
export const I6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, dur], [780, 680], clamp);
  const cm = Math.floor(interpolate(f, [0, dur], [0, 12], clamp));
  return (
    <Cam dur={dur} z0={1.1} z1={1.2} ox={640} oy={1100}>
      <Base crack={1}>
        <G xc={x} emotion="determined" action="march" rot={-90} />
        <g transform="translate(540 480)">
          <rect x={-270} y={-60} width={540} height={120} rx={26} fill="#fff" fillOpacity={0.9} stroke="#1b2b3a" strokeWidth={6} />
          <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#1b2b3a">{cm} см</text>
        </g>
      </Base>
    </Cam>
  );
};

// 7. Лёд скрипел, но держал
export const I7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = Math.sin(f * 3) * 3;
  const w = interpolate(f, [10, 30], [0, 1], clamp) * (f > 56 ? Math.max(0, 1 - (f - 56) / 10) : 1);
  return (
    <Cam dur={dur} z0={1.02} z1={1.1} ox={540} oy={1100}>
      <Base crack={1} glow={w}>
        <g transform={`translate(0 ${sh})`}><G xc={700} emotion="scared" action="idle" rot={-90} /></g>
        <text x={540} y={460} textAnchor="middle" fontFamily={FONT} fontSize={110} fill="#1b2b3a" opacity={w} transform={`rotate(${Math.sin(f / 3) * 3} 540 460)`}>скрип…</text>
      </Base>
    </Cam>
  );
};

// 8. Дополз до берега, только там поднялся
export const I8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 56], [780, 740], clamp);
  const up = interpolate(f, [58, 68], [0, 1], clamp);
  const crawl = f < 62;
  return (
    <Cam dur={dur} z0={1.0} z1={1.07} ox={400} oy={1100}>
      <Base crack={1} shoreX={interpolate(f, [0, 20], [-1, 260], clamp)} sun={interpolate(f, [0, dur], [0, 0.4], clamp)}>
        {crawl ? <G xc={x} emotion="determined" action="march" rot={-90} /> : <g opacity={up}><G xc={160} s={0.9} emotion="relieved" action="idle" ground={ICE - 60} /></g>}
      </Base>
    </Cam>
  );
};

// 9. Сердце колотилось ещё час. Я пережил эту рыбалку
export const I9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const beat = 1 + Math.max(0, Math.sin(f * 0.6)) * 0.25;
  const word = spring({ frame: Math.max(0, f - 50), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur + 40} z0={1.0} z1={1.08} ox={400} oy={1000}>
      <Base crack={1} shoreX={260} sun={0.5 + interpolate(f, [0, dur], [0, 0.5], clamp)}>
        <G xc={160} s={0.9} emotion="relieved" action="wave" ground={ICE - 60} />
        <g transform={`translate(640 600) scale(${beat})`}>
          <path d="M 0 90 C -160 -20 -90 -120 0 -50 C 90 -120 160 -20 0 90 Z" fill="#e23b5b" stroke="#1b2b3a" strokeWidth={9} />
        </g>
        <g transform={`translate(540 380) scale(${word})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={118} fill="#fff" stroke="#1b2b3a" strokeWidth={14} paintOrder="stroke">ПЕРЕЖИЛ</text>
        </g>
      </Base>
    </Cam>
  );
};
