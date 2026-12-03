import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

const GUY: Look = { skin: "#c98b64", skinShade: "#a86a45", hair: "#1a1a1a", top: "#e5c23a", topDark: "#b08e1f", pants: "#3b4a3b", beard: "#222" };
const GROUND = 1240;
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; ground?: number; dy?: number; tint?: string; flip?: boolean }> = ({
  xc, s = 0.9, emotion = "calm", action = "idle", ground = GROUND, dy = 0, tint, flip,
}) => <Hero emotion={emotion} action={action} look={GUY} x={xc - 200 * s} y={ground + 8 - 728 * s + dy} scale={s} tint={tint} flip={flip} />;
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");

// ---------- вагон изнутри ----------
const Wagon: React.FC<{ light?: number; green?: number; speed?: number; seats?: boolean; children?: React.ReactNode }> = ({ light = 1, green = 0, speed = 0, seats = true, children }) => {
  const f = useCurrentFrame();
  const sc = f * speed;
  const dim = 1 - light;
  return (
    <Svg>
      <defs>
        <linearGradient id="mw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a444c" /><stop offset="1" stopColor="#222a30" /></linearGradient>
        <radialGradient id="gl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#6bffb0" stopOpacity={0.8} /><stop offset="1" stopColor="#6bffb0" stopOpacity={0} /></radialGradient>
        <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#33363b" /><stop offset="1" stopColor="#15171a" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#mw)" />
      <rect x={0} y={0} width={W} height={230} fill="#1b2227" />
      {[200, 540, 880].map((x) => (
        <g key={x}>
          <rect x={x - 130} y={150} width={260} height={30} rx={14} fill={light > 0.5 ? "#fff6d6" : "#222a30"} />
          {green > 0 && <ellipse cx={x} cy={170} rx={150} ry={150} fill="url(#gl)" opacity={green} />}
          {green > 0 && <circle cx={x} cy={165} r={12} fill="#aaffd0" opacity={green} />}
        </g>
      ))}
      {[[40, 330], [750, 1040]].map(([a, b]) => (
        <g key={a}>
          <rect x={a} y={470} width={b - a} height={330} rx={12} fill="#05090c" stroke="#59646c" strokeWidth={10} />
          {Array.from({ length: 8 }).map((_, i) => {
            const x = (((a + i * 140 - sc) % 1120) + 1120) % 1120 - 60;
            return x > a && x < b - 14 ? <rect key={i} x={x} y={470} width={14} height={330} fill="#2b3a44" /> : null;
          })}
          <rect x={a} y={620} width={b - a} height={8} fill="#1e2b33" />
        </g>
      ))}
      <rect x={350} y={430} width={380} height={GROUND - 430} fill="#4d5963" stroke={INK} strokeWidth={6} />
      <rect x={364} y={450} width={170} height={GROUND - 470} fill="#6c7a85" stroke={INK} strokeWidth={4} />
      <rect x={546} y={450} width={170} height={GROUND - 470} fill="#6c7a85" stroke={INK} strokeWidth={4} />
      <rect x={380} y={560} width={140} height={220} fill="#0a0e11" opacity={0.7} />
      <rect x={560} y={560} width={140} height={220} fill="#0a0e11" opacity={0.7} />
      {seats && [[10, 340], [740, 1070]].map(([a, b]) => (
        <g key={a}>
          <rect x={a} y={850} width={b - a} height={190} rx={22} fill="#2f6b5e" stroke={INK} strokeWidth={5} />
          <rect x={a} y={1040} width={b - a} height={40} rx={14} fill="#3d8a79" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <rect x={0} y={300} width={W} height={12} fill="#aab6bd" />
      {[120, 330, 540, 750, 960].map((x) => (<path key={x} d={`M ${x} 312 L ${x} 380`} stroke="#aab6bd" strokeWidth={8} />))}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#fl)" />
      <rect x={0} y={GROUND} width={W} height={30} fill="#555a61" />
      {children}
      {dim > 0 && <rect width={W} height={H} fill="#000a10" opacity={dim * 0.5} />}
      {green > 0 && <rect width={W} height={H} fill="#06ff90" opacity={green * 0.07} />}
    </Svg>
  );
};

const Pax: React.FC<{ x: number; y?: number; c?: string; jolt?: number; hands?: boolean }> = ({ x, y = 1040, c = "#0e1317", jolt = 0, hands }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x + Math.sin(f * 2.3 + x) * jolt} ${y})`}>
      <rect x={-44} y={-170} width={88} height={170} rx={34} fill={c} stroke="#46606a" strokeWidth={3} />
      <circle cx={0} cy={-210} r={42} fill={c} stroke="#46606a" strokeWidth={3} />
      {hands && <path d="M -44 -150 L -74 -230 M 44 -150 L 74 -230" stroke={c} strokeWidth={22} strokeLinecap="round" />}
    </g>
  );
};

const Timer: React.FC<{ from: number; to: number; dur: number; alert?: boolean }> = ({ from, to, dur, alert }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [0, Math.max(10, dur - 14)], [from, to], { ...clamp, easing: out });
  const m = Math.floor(v / 60), s = Math.floor(v % 60);
  const on = Math.floor(f / 15) % 2 === 0;
  return (
    <g transform="translate(540 318)">
      <rect x={-220} y={-64} width={440} height={128} rx={22} fill="#06110d" stroke={alert ? "#ff5d5d" : "#6bffb0"} strokeWidth={8} />
      <text x={0} y={36} textAnchor="middle" fontFamily="'DejaVu Sans Mono', monospace" fontWeight={900} fontSize={110} fill={alert ? "#ff5d5d" : "#6bffb0"}>
        {pad(m)}{on ? ":" : " "}{pad(s)}
      </text>
    </g>
  );
};

type P = { dur: number };

// 1. Поезд встал
export const M1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = Math.max(0, 1 - f / 30);
  const lean = Math.sin(f * 0.5) * 60 * k + (f < 14 ? interpolate(f, [0, 14], [-70, 0], clamp) : 0);
  const fl = f > 40 ? (Math.floor(f / 4) % 3 === 0 ? 0.3 : 1) : 1;
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={540} oy={900}>
      <Wagon light={fl} speed={Math.max(0, 55 * (1 - f / 22))}>
        <Pax x={90} jolt={4 * k} /><Pax x={210} jolt={4 * k} /><Pax x={830} jolt={4 * k} /><Pax x={950} jolt={4 * k} />
        <G xc={540 + lean} s={0.9} emotion="shock" action="panic" />
      </Wagon>
    </Cam>
  );
};

// 2. Свет мигнул, зелёные лампы
export const M2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const light = f < 14 ? (Math.floor(f / 3) % 2 ? 1 : 0.1) : 0;
  const green = interpolate(f, [30, 60], [0, 0.9], clamp) * (f > 30 && Math.floor(f / 6) % 9 === 0 ? 0.6 : 1);
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={900}>
      <Wagon light={light} green={green}>
        <Pax x={90} /><Pax x={210} /><Pax x={830} /><Pax x={950} />
        <G xc={540} s={0.9} emotion="scared" action="idle" />
      </Wagon>
    </Cam>
  );
};

// 3. Минута. Я не открывал двери
export const M3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = spring({ frame: Math.max(0, f - 40), fps: 30, config: { damping: 11 } });
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Wagon light={0} green={0.9}>
        <Pax x={90} /><Pax x={210} /><Pax x={830} /><Pax x={950} />
        <Timer from={0} to={60} dur={44} />
        <G xc={260} s={0.9} emotion="determined" action="idle" />
        <g transform={`translate(540 880) scale(${k})`}>
          <circle r={150} fill="#0c1816" opacity={0.85} stroke="#ff5d5d" strokeWidth={16} />
          <line x1={-100} y1={100} x2={100} y2={-100} stroke="#ff5d5d" strokeWidth={16} strokeLinecap="round" />
          <path d="M -60 -30 L -20 -30 M 20 -30 L 60 -30 M -40 -30 L -40 40 M 40 -30 L 40 40" stroke="#ffffffcc" strokeWidth={10} />
        </g>
      </Wagon>
    </Cam>
  );
};

// 4. Три минуты. Люди загудели, я сел и включил фонарик
export const M4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const beam = interpolate(f, [60, 70], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={800} oy={900}>
      <Wagon light={0} green={0.7}>
        <Pax x={90} jolt={3} hands /><Pax x={210} jolt={3} /><Pax x={830} y={1040} c="#0e1317" /><Pax x={950} jolt={3} hands />
        <Timer from={60} to={180} dur={dur} />
        {[[110, 640, "ААА!"], [230, 560, "когда?!"], [960, 650, "ёмаё"]].map(([x, y, t], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${spring({ frame: Math.max(0, f - 8 - i * 7), fps: 30, config: { damping: 10 } })})`}>
            <rect x={-95} y={-44} width={190} height={78} rx={30} fill="#e9fff4" stroke={INK} strokeWidth={5} />
            <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontSize={42} fill="#16302a">{t}</text>
          </g>
        ))}
        <polygon points={`870,880 ${400},${1000 - beam * 40} ${400},${1160}`} fill="#fffbe0" opacity={0.35 * beam} />
        <G xc={880} s={0.9} emotion="calm" action="phone" ground={1330} />
        <rect x={720} y={1090} width={340} height={150} fill="#2f6b5e" stroke={INK} strokeWidth={5} />
      </Wagon>
    </Cam>
  );
};

// 5. Семь минут. Машинист: «Ждите»
export const M5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = spring({ frame: Math.max(0, f - 14), fps: 30, config: { damping: 9 } });
  const ring = (f % 22) / 22;
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={500}>
      <Wagon light={0} green={0.9}>
        <Pax x={90} /><Pax x={210} /><Pax x={830} /><Pax x={950} />
        <Timer from={180} to={420} dur={dur} />
        <rect x={470} y={190} width={140} height={46} rx={14} fill="#10161a" stroke="#6bffb0" strokeWidth={4} />
        {[0, 1].map((i) => <circle key={i} cx={540} cy={213} r={30 + ((f + i * 11) % 22) * 5} fill="none" stroke="#6bffb0" strokeWidth={4} opacity={0.6 * (1 - ((f + i * 11) % 22) / 22)} />)}
        <g transform={`translate(540 640) scale(${k})`}>
          <path d="M -230 -70 Q -230 -140 -150 -140 L 150 -140 Q 230 -140 230 -70 Q 230 0 150 0 L 30 0 L -10 60 L -20 0 L -150 0 Q -230 0 -230 -70 Z" fill="#e9fff4" stroke={INK} strokeWidth={7} />
          <text x={0} y={-52} textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#16302a">«ЖДИТЕ»</text>
        </g>
        <G xc={880} s={0.9} emotion="calm" action="idle" ground={1330} />
        <rect x={720} y={1090} width={340} height={150} fill="#2f6b5e" stroke={INK} strokeWidth={5} />
      </Wagon>
    </Cam>
  );
};

// 6. Десять минут. По рельсам не пошёл — там напряжение
export const M6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = Math.floor(f / 3) % 4;
  const pop = spring({ frame: Math.max(0, f - 40), fps: 30, config: { damping: 10 } });
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="tw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1014" /><stop offset="1" stopColor="#1d2a31" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#tw)" />
        {Array.from({ length: 10 }).map((_, r) => Array.from({ length: 7 }).map((__, c) => <rect key={`${r}${c}`} x={c * 170 - (r % 2) * 80} y={380 + r * 60} width={160} height={50} rx={6} fill={hash(r * 7 + c) > 0.5 ? "#16222a" : "#1a2830"} />))}
        <rect x={0} y={1000} width={W} height={H - 1000} fill="#161a1e" />
        <rect x={0} y={1020} width={W} height={18} fill="#8a9298" />
        <rect x={0} y={1110} width={W} height={18} fill="#8a9298" />
        <rect x={0} y={970} width={W} height={14} fill="#c9a227" />
        {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 100} y={1040} width={40} height={70} fill="#2b2118" opacity={0.8} />)}
        {Array.from({ length: 5 }).map((_, i) => hash(Math.floor(f / 3) + i) > 0.5 && <path key={i} d={`M ${120 + i * 220} 968 l 20 -40 l -10 0 l 24 -50`} stroke="#9fe4ff" strokeWidth={6} fill="none" />)}
        <g transform={`translate(820 740) scale(${pop})`}>
          <polygon points="0,-120 120,90 -120,90" fill="#ffd400" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 14 -50 L -26 20 L 4 20 L -14 70 L 34 -6 L 4 -6 Z" fill={INK} />
        </g>
        <g transform={`translate(260 760) scale(${pop})`}>
          <circle r={130} fill="#0c1816" opacity={0.85} stroke="#ff5d5d" strokeWidth={14} />
          <g stroke="#fff" strokeWidth={13} strokeLinecap="round" fill="none"><circle cx={6} cy={-56} r={16} fill="#fff" /><path d="M 0 -32 L -8 18 L -30 52 M -8 18 L 20 36 L 18 70 M 0 -24 L -28 -4 M 0 -24 L 28 -34" /></g>
          <line x1={-92} y1={92} x2={92} y2={-92} stroke="#ff5d5d" strokeWidth={14} strokeLinecap="round" />
        </g>
        {sp < 0 && null}
        <rect x={0} y={1240} width={W} height={H - 1240} fill="#0b1114" />
        <rect x={0} y={1180} width={W} height={60} fill="#222c33" />
        <Timer from={420} to={600} dur={dur} />
        <G xc={540} s={0.9} emotion="determined" action="idle" ground={1330} dy={Math.sin(f / 8) * 2} />
        <rect x={0} y={1160} width={W} height={20} fill="#59646c" />
      </Svg>
    </Cam>
  );
};

// 7. Четырнадцать минут. Поезд поехал
export const M7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const on = interpolate(f, [8, 14], [0, 1], clamp);
  const jolt = f < 14 ? Math.sin(f * 1.7) * 14 : 0;
  return (
    <Cam dur={dur} z0={1.04} z1={1.0} ox={540} oy={900}>
      <Wagon light={on} green={1 - on} speed={interpolate(f, [10, 40], [0, 70], clamp)}>
        <Pax x={90} c="#1b242b" /><Pax x={210} c="#1b242b" /><Pax x={830} c="#1b242b" /><Pax x={950} c="#1b242b" />
        <Timer from={600} to={840} dur={dur} />
        <G xc={540 + jolt} s={0.9} emotion="relieved" action="wave" />
      </Wagon>
    </Cam>
  );
};

// 8. Станция. Платформа. Эскалатор.
export const M8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur + 20], [0, 1], clamp);
  const ex = 380 + t * 480;
  const ey = 1230 - (ex - 300) * 0.815;
  const stepOff = (f * 6) % 60;
  return (
    <Cam dur={dur + 40} z0={1} z1={1.07} ox={600} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e3eef2" /><stop offset="1" stopColor="#a9bcc6" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#st)" />
        {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={i * 210} y={200} width={14} height={1040} fill="#8aa0ac" opacity={0.5} />)}
        <rect x={0} y={150} width={W} height={50} fill="#fff" />
        {[200, 540, 880].map((x) => <rect key={x} x={x - 120} y={160} width={240} height={26} rx={12} fill="#fffbe0" />)}
        <rect x={0} y={1230} width={W} height={H - 1230} fill="#8a9ba5" />
        <rect x={0} y={1230} width={W} height={26} fill="#f2c200" />
        <polygon points="300,1240 960,700 960,780 380,1240" fill="#3b464d" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 12 }).map((_, i) => {
          const q = ((i * 60 + stepOff) % 720) / 720;
          const x = 300 + q * 660, y = 1240 - q * 540;
          return <line key={i} x1={x} y1={y} x2={x + 36} y2={y + 28} stroke="#8d9aa3" strokeWidth={8} />;
        })}
        <line x1={300} y1={1150} x2={960} y2={610} stroke="#111" strokeWidth={14} />
        <G xc={ex} s={0.62} emotion="relieved" action={t < 0.3 ? "march" : "wave"} ground={ey} />
        <text x={200} y={470} fontFamily={FONT} fontSize={120} fill="#1d6f5c" opacity={interpolate(f, [30, 40], [0, 1], clamp)} stroke={INK} strokeWidth={10} paintOrder="stroke">ВЫХОД</text>
      </Svg>
    </Cam>
  );
};
