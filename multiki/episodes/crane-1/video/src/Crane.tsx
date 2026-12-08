import React from "react";
import { interpolate, useCurrentFrame, spring as rawSpring } from "remotion";
// scale(0) глючит в headless-chrome (кадр «плитками») — не даём масштабу уйти в ноль
const spring = (o: Parameters<typeof rawSpring>[0]) => Math.max(0.001, rawSpring(o));
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, FONT, out, clamp } from "./Common";

// ---------- герой: крановщик в оранжевом жилете ----------
export const WORKER: Look = {
  skin: "#e6b48c",
  skinShade: "#bf8a62",
  hair: "#f4c21c",
  top: "#ff7a1a",
  topDark: "#c4540c",
  pants: "#2f3a52",
  mustache: true,
};

const GROUND = 1640;
const JY = 640; // высота стрелы
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// герой: xc — центр по x, feet — y ступней, s — масштаб
const G: React.FC<{ xc: number; feet: number; s?: number; emotion?: Emotion; action?: Action; flip?: boolean }> = ({ xc, feet, s = 0.4, emotion = "calm", action = "idle", flip }) => (
  <Hero emotion={emotion} action={action} look={WORKER} x={xc - 200 * s} y={feet - 728 * s + 8} scale={s} flip={flip} />
);

type Tone = "dusk" | "night" | "dawn";
const PAL: Record<Tone, [string, string, string]> = {
  dusk: ["#2a3a63", "#d9785c", "#f6c57a"],
  night: ["#05081a", "#142548", "#2c4a7a"],
  dawn: ["#3a5d8a", "#e9a08a", "#ffe0a8"],
};

const Sky: React.FC<{ tone?: Tone }> = ({ tone = "dusk" }) => {
  const [a, b, c] = PAL[tone];
  return (
    <>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="0.6" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#sky)" />
      {tone === "night" && Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={hash(i) * 1080} cy={hash(i + 50) * 900} r={1 + hash(i + 9) * 2.4} fill="#fff" opacity={0.4 + hash(i + 3) * 0.5} />)}
      {/* дальний город */}
      {Array.from({ length: 16 }).map((_, i) => {
        const h = 140 + hash(i + 70) * 360;
        return <rect key={i} x={i * 72 - 10} y={GROUND - h} width={64} height={h} fill="#0f1730" opacity={0.75} />;
      })}
    </>
  );
};

const Ground: React.FC = () => (
  <>
    <rect x={0} y={GROUND} width={1080} height={400} fill="#2a2a33" />
    <rect x={0} y={GROUND} width={1080} height={12} fill="#555563" />
    {/* контейнеры */}
    <rect x={40} y={GROUND - 70} width={200} height={70} fill="#2e6fb5" stroke="#10131c" strokeWidth={4} />
    <rect x={250} y={GROUND - 70} width={170} height={70} fill="#b54a2e" stroke="#10131c" strokeWidth={4} />
  </>
);

// башня с решёткой между y0 и y1
const Tower: React.FC<{ x: number; w: number; y0: number; y1: number }> = ({ x, w, y0, y1 }) => {
  const step = 80;
  const n = Math.ceil((y1 - y0) / step);
  return (
    <g stroke="#f2b01e" strokeWidth={9} strokeLinecap="round" fill="none">
      <line x1={x} y1={y0} x2={x} y2={y1} />
      <line x1={x + w} y1={y0} x2={x + w} y2={y1} />
      {Array.from({ length: n }).map((_, i) => {
        const ya = y0 + i * step;
        const yb = Math.min(y1, ya + step);
        return (
          <g key={i} strokeWidth={5}>
            <line x1={x} y1={ya} x2={x + w} y2={yb} />
            <line x1={x + w} y1={ya} x2={x} y2={yb} />
            <line x1={x} y1={yb} x2={x + w} y2={yb} />
          </g>
        );
      })}
    </g>
  );
};

// стрела: от x0 до x1 на высоте y
const Jib: React.FC<{ y: number; x0: number; x1: number }> = ({ y, x0, x1 }) => {
  const step = 70;
  const n = Math.floor((x1 - x0) / step);
  return (
    <g stroke="#f2b01e" strokeWidth={8} strokeLinecap="round" fill="none">
      <line x1={x0} y1={y} x2={x1} y2={y} />
      <line x1={x0} y1={y - 70} x2={x1} y2={y - 70} />
      {Array.from({ length: n }).map((_, i) => (
        <g key={i} strokeWidth={4}>
          <line x1={x0 + i * step} y1={y} x2={x0 + (i + 1) * step} y2={y - 70} />
          <line x1={x0 + i * step} y1={y - 70} x2={x0 + (i + 1) * step} y2={y} />
        </g>
      ))}
      {/* мостик для героя */}
      <rect x={x0} y={y} width={x1 - x0} height={12} fill="#40404c" stroke="#10131c" strokeWidth={3} />
    </g>
  );
};

const Wind: React.FC<{ k?: number; y0?: number; y1?: number }> = ({ k = 1, y0 = 200, y1 = 1500 }) => {
  const f = useCurrentFrame();
  return (
    <g stroke="#ffffff" strokeLinecap="round" opacity={0.5}>
      {Array.from({ length: 16 }).map((_, i) => {
        const sp = 18 + hash(i) * 22;
        const x = 1200 - ((f * sp * k + hash(i + 5) * 1500) % 1500);
        const y = y0 + hash(i + 11) * (y1 - y0);
        return <line key={i} x1={x} y1={y} x2={x + 120 + hash(i + 2) * 160} y2={y} strokeWidth={4 + hash(i + 4) * 4} />;
      })}
    </g>
  );
};

const Label: React.FC<{ x: number; y: number; w: number; h: number; text: string; fill: string; color?: string; size?: number; rot?: number; delay?: number }> = ({ x, y, w, h, text, fill, color = "#fff", size = 64, rot = 0, delay = 0 }) => {
  const f = useCurrentFrame();
  const sc = spring({ frame: f - delay, fps: 30, config: { damping: 9, mass: 0.6 } });
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill={fill} stroke="#10131c" strokeWidth={8} />
      <text x={0} y={size * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color}>
        {text}
      </text>
    </g>
  );
};

// ================= C1: «Лестница отлетела» =================
export const C1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const fall = interpolate(f, [18, 80], [0, 1], { ...clamp, easing: (t) => t * t });
  const lx = 300 - fall * 60;
  const ly = JY + 40 + fall * 1000;
  const rot = fall * 220;
  const shake = f < 24 ? Math.sin(f * 2.2) * (24 - f) * 0.5 : 0;
  return (
    <Cam dur={dur} z0={1.0} z1={1.1} ox={500} oy={600} py={40}>
      <Svg>
        <Sky tone="dusk" />
        <Ground />
        <g transform={`translate(${shake} 0)`}>
          <Tower x={780} w={90} y0={JY} y1={GROUND} />
          <Jib y={JY} x0={120} x1={860} />
          {/* падающая лестница */}
          <g transform={`translate(${lx} ${ly}) rotate(${rot})`}>
            <rect x={-26} y={-120} width={8} height={240} fill="#c9ccd6" stroke="#10131c" strokeWidth={3} />
            <rect x={18} y={-120} width={8} height={240} fill="#c9ccd6" stroke="#10131c" strokeWidth={3} />
            {Array.from({ length: 7 }).map((_, i) => (
              <rect key={i} x={-26} y={-104 + i * 34} width={52} height={7} fill="#c9ccd6" stroke="#10131c" strokeWidth={2} />
            ))}
          </g>
          {/* размер 30 м */}
          <g stroke="#fff" strokeWidth={6} fill="none" opacity={0.9}>
            <line x1={940} y1={JY} x2={940} y2={GROUND} />
            <line x1={920} y1={JY} x2={960} y2={JY} />
            <line x1={920} y1={GROUND} x2={960} y2={GROUND} />
          </g>
          <Label x={940} y={1020} w={150} h={96} text="30 м" fill="#e63950" size={52} delay={34} />
        </g>
        <G xc={360} feet={JY} s={0.5} emotion={f < 20 ? "calm" : "shock"} action={f < 20 ? "idle" : "panic"} />
        <Wind k={0.6} y0={300} y1={900} />
      </Svg>
    </Cam>
  );
};

// ================= C2: «Не лезь по тросу» =================
export const C2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const swing = Math.sin(f / 6) * 22;
  const sc = spring({ frame: f - 14, fps: 30, config: { damping: 8, mass: 0.6 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} ox={540} oy={700}>
      <Svg>
        <Sky tone="dusk" />
        <Ground />
        <Tower x={780} w={90} y0={JY} y1={GROUND} />
        <Jib y={JY} x0={120} x1={860} />
        {/* трос с крюком */}
        <line x1={520} y1={JY} x2={520 + swing} y2={1380} stroke="#16161c" strokeWidth={10} />
        <path d={`M ${520 + swing - 34} 1380 q 34 70 68 0 l -14 -16 q -20 40 -40 0 Z`} fill="#e63950" stroke="#10131c" strokeWidth={5} />
        {/* красный крест на тросе */}
        <g transform={`translate(${520 + swing / 2} 880) scale(${sc})`} stroke="#e63950" strokeWidth={34} strokeLinecap="round">
          <line x1={-130} y1={-130} x2={130} y2={130} />
          <line x1={130} y1={-130} x2={-130} y2={130} />
          <circle r={190} fill="none" strokeWidth={22} />
        </g>
        <G xc={300} feet={JY} s={0.5} emotion="scared" action="point" flip />
        <Wind k={0.8} y0={300} y1={1200} />
      </Svg>
    </Cam>
  );
};

// ================= C3: кабина, закрыться =================
export const C3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const lock = interpolate(f, [72, 80], [0, 1], clamp);
  const sway = Math.sin(f / 9) * 6;
  const lockPop = spring({ frame: f - 78, fps: 30, config: { damping: 7, mass: 0.5 } });
  return (
    <Cam dur={dur} z0={1.02} z1={1.0} ox={540} oy={800}>
      <Svg>
        <Sky tone="dusk" />
        <Ground />
        <g transform={`rotate(${sway * 0.2} 540 800)`}>
          <Tower x={470} w={140} y0={1040} y1={GROUND} />
          {/* кабина */}
          <rect x={150} y={400} width={780} height={640} rx={36} fill="#f2b01e" stroke="#10131c" strokeWidth={8} />
          <rect x={190} y={440} width={700} height={520} rx={20} fill="#b9d8f0" stroke="#10131c" strokeWidth={6} />
          {/* ветер за стеклом */}
          <clipPath id="glass">
            <rect x={190} y={440} width={700} height={520} rx={20} />
          </clipPath>
          <g clipPath="url(#glass)">
            <Wind k={2.2} y0={450} y1={950} />
            <rect x={190} y={900} width={700} height={60} fill="#40404c" />
            <G xc={440} feet={930} s={0.62} emotion={f < 70 ? "scared" : "relieved"} action={f < 70 ? "idle" : "press"} />
          </g>
          {/* блики стекла */}
          <path d="M 220 460 L 340 460 L 240 760 L 220 760 Z" fill="#fff" opacity={0.22} />
          {/* дверь + замок */}
          <rect x={700} y={470} width={150} height={470} rx={12} fill="#c4540c" stroke="#10131c" strokeWidth={6} opacity={0.0 + lock} />
          <g transform={`translate(775 710) scale(${lockPop})`} opacity={lock}>
            <rect x={-44} y={-10} width={88} height={70} rx={14} fill="#43d17a" stroke="#10131c" strokeWidth={6} />
            <path d="M -26 -10 v -26 a 26 26 0 0 1 52 0 v 26" fill="none" stroke="#10131c" strokeWidth={10} />
          </g>
        </g>
        <Label x={540} y={290} w={640} h={110} text="ЗАКРОЙСЯ" fill="#e63950" size={70} delay={44} />
      </Svg>
    </Cam>
  );
};

// ================= C4: 112 + номер крана =================
export const C4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const ring = (Math.sin(f / 2.5) + 1) / 2;
  const plate = spring({ frame: f - 60, fps: 30, config: { damping: 9, mass: 0.7 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.08} ox={540} oy={800}>
      <Svg>
        <Sky tone="dusk" />
        <Ground />
        <Tower x={800} w={90} y0={JY} y1={GROUND} />
        <Jib y={JY} x0={160} x1={880} />
        <G xc={300} feet={JY} s={0.5} emotion="determined" action="phone" />
        {/* карточка 112 */}
        <g transform={`translate(560 900)`}>
          <circle r={190 + ring * 20} fill="#e63950" opacity={0.2} />
          <circle r={150} fill="#e63950" stroke="#10131c" strokeWidth={9} />
          <text y={34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="#fff">112</text>
        </g>
        {/* табличка с номером крана на башне */}
        <g transform={`translate(470 1130) scale(${plate})`}>
          <rect x={-190} y={-62} width={380} height={124} rx={18} fill="#ffd23c" stroke="#10131c" strokeWidth={8} />
          <text y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={68} fill="#10131c">КРАН №17</text>
        </g>
        <Wind k={0.5} y0={300} y1={800} />
      </Svg>
    </Cam>
  );
};

// ================= C5: фонарь вниз =================
export const C5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const wob = Math.sin(f / 7) * 26;
  const people = [160, 300, 440, 600];
  return (
    <Cam dur={dur} z0={1.0} z1={1.1} ox={400} oy={700}>
      <Svg>
        <Sky tone="night" />
        <Ground />
        <Tower x={780} w={90} y0={JY} y1={GROUND} />
        <Jib y={JY} x0={120} x1={860} />
        <G xc={340} feet={JY} s={0.5} emotion="determined" action="point" />
        {/* луч */}
        <defs>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff6b0" stopOpacity={0.85} />
            <stop offset="1" stopColor="#fff6b0" stopOpacity={0.25} />
          </linearGradient>
        </defs>
        <polygon points={`430,330 450,330 ${470 + wob},${GROUND} ${180 + wob},${GROUND}`} fill="url(#beam)" transform="translate(0 100)" />
        <ellipse cx={325 + wob} cy={GROUND + 4} rx={150} ry={22} fill="#fff6b0" opacity={0.6} />
        {/* люди внизу */}
        {people.map((x, i) => {
          const t = interpolate(f, [30 + i * 10, 40 + i * 10], [0, 1], clamp);
          return (
            <g key={i} transform={`translate(${x} ${GROUND})`}>
              <rect x={-14} y={-52} width={28} height={52} rx={10} fill="#ff7a1a" stroke="#10131c" strokeWidth={3} />
              <circle cx={0} cy={-68} r={16} fill="#e6b48c" stroke="#10131c" strokeWidth={3} />
              <g opacity={t} transform={`translate(0 ${-110 - t * 14})`}>
                <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#ffd23c" stroke="#10131c" strokeWidth={6} paintOrder="stroke">!</text>
              </g>
            </g>
          );
        })}
      </Svg>
    </Cam>
  );
};

// ================= C6: спасатели =================
export const C6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [20, dur - 20], [0, 1], { ...clamp, easing: out });
  // лестница от машины (320,GROUND-60) к стреле (330,430+12) — наклон
  const x0 = 200, y0 = GROUND - 90;
  const x1 = 200 + p * 160, y1 = y0 - p * (y0 - (JY + 12));
  const climb = interpolate(f, [60, dur - 8], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1.0} z1={1.07} ox={400} oy={900}>
      <Svg>
        <Sky tone="dawn" />
        <Ground />
        <Tower x={780} w={90} y0={JY} y1={GROUND} />
        <Jib y={JY} x0={120} x1={860} />
        {/* пожарная машина */}
        <g transform={`translate(80 ${GROUND - 100})`}>
          <rect width={360} height={100} rx={10} fill="#d62839" stroke="#10131c" strokeWidth={6} />
          <rect x={250} y={-34} width={110} height={52} rx={8} fill="#b9d8f0" stroke="#10131c" strokeWidth={5} />
          <circle cx={70} cy={104} r={30} fill="#222" stroke="#10131c" strokeWidth={5} />
          <circle cx={290} cy={104} r={30} fill="#222" stroke="#10131c" strokeWidth={5} />
          <rect x={20} y={36} width={200} height={14} fill="#fff" />
        </g>
        {/* выдвижная лестница */}
        <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#c9ccd6" strokeWidth={26} strokeLinecap="round" />
        <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#10131c" strokeWidth={6} strokeDasharray="10 26" />
        {/* спасатель */}
        <g transform={`translate(${x0 + (x1 - x0) * climb} ${y0 + (y1 - y0) * climb})`}>
          <circle cy={-34} r={18} fill="#e6b48c" stroke="#10131c" strokeWidth={4} />
          <rect x={-16} y={-18} width={32} height={50} rx={10} fill="#d62839" stroke="#10131c" strokeWidth={4} />
        </g>
        <G xc={400} feet={JY} s={0.5} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

// ================= C7: часть 2 + «перешли» =================
export const C7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = spring({ frame: f - 4, fps: 30, config: { damping: 9, mass: 0.7 } });
  const b = spring({ frame: f - 40, fps: 30, config: { damping: 9, mass: 0.7 } });
  const pulse = 1 + Math.sin(f / 5) * 0.03;
  return (
    <Cam dur={dur} z0={1.0} z1={1.05} ox={540} oy={700}>
      <Svg>
        <Sky tone="dusk" />
        <Ground />
        <Tower x={780} w={90} y0={900} y1={GROUND} />
        <g transform={`translate(540 430) scale(${a * pulse})`}>
          <rect x={-420} y={-130} width={840} height={260} rx={44} fill="#10131c" stroke="#ffd23c" strokeWidth={10} />
          <text y={-12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={98} fill="#fff">ЧАСТЬ 2</text>
          <text y={84} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill="#ffd23c">СКОРО</text>
        </g>
        <g transform={`translate(540 830) scale(${b})`}>
          <rect x={-380} y={-86} width={760} height={172} rx={86} fill="#2ea8ff" stroke="#10131c" strokeWidth={8} />
          <path d="M -300 6 l 70 -52 v 30 h 110 v 44 h -110 v 30 Z" fill="#fff" stroke="#10131c" strokeWidth={5} strokeLinejoin="round" />
          <text x={110} y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#fff" stroke="#10131c" strokeWidth={5} paintOrder="stroke">ПЕРЕШЛИ</text>
        </g>
        <G xc={210} feet={1250} s={0.36} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};
