import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

const ME: Look = {
  skin: "#e6b08a",
  skinShade: "#c48a64",
  hair: "#3a2c28",
  top: "#6b78b4",
  topDark: "#46528a",
  pants: "#4a4f78",
};
const COP: Look = {
  skin: "#e9b894",
  skinShade: "#cc9670",
  hair: "#2e2e38",
  top: "#3b5b8a",
  topDark: "#27406a",
  pants: "#27406a",
  cap: "#1f2f4f",
};
const DRUNK: Look = {
  skin: "#e79a80",
  skinShade: "#c77a62",
  hair: "#9a9a9a",
  top: "#a65e8f",
  topDark: "#744064",
  pants: "#4a4a58",
  bald: true,
  mustache: true,
};

const GROUND = 1250;
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; look?: Look; flip?: boolean; ground?: number; dy?: number; tint?: string }> = ({
  xc,
  s = 0.9,
  emotion = "calm",
  action = "idle",
  look = ME,
  flip,
  ground = GROUND,
  dy = 0,
  tint,
}) => <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground + 8 - 728 * s + dy} scale={s} flip={flip} tint={tint} />;

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- коридор квартиры (тёмно-тёплый) ----------
const Hall: React.FC<{ light?: number; shake?: number; children?: React.ReactNode; strip?: string }> = ({ light = 1, shake = 0, children, strip }) => {
  const f = useCurrentFrame();
  const sx = Math.sin(f * 2.7) * shake;
  return (
    <Svg>
      <defs>
        <linearGradient id="hw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a3e30" />
          <stop offset="1" stopColor="#2a1c16" />
        </linearGradient>
        <linearGradient id="hdoor" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a4a2a" />
          <stop offset="0.5" stopColor="#965c36" />
          <stop offset="1" stopColor="#6a3f22" />
        </linearGradient>
        <radialGradient id="hlamp" cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity={0.8} />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#hw)" />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={i * 160 - 20} y={0} width={4} height={GROUND} fill="#000" opacity={0.12} />
      ))}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#241712" />
      <rect x={0} y={GROUND - 14} width={W} height={30} fill="#3a281f" />
      <rect x={60} y={420} width={190} height={250} rx={8} fill="#2a1d18" stroke="#6a4a38" strokeWidth={8} />
      <circle cx={155} cy={545} r={60} fill="#40506a" opacity={0.5} />
      {/* дверь */}
      <g transform={`translate(${sx} 0)`}>
        <rect x={660} y={330} width={380} height={GROUND - 330 + 10} fill="url(#hdoor)" stroke={INK} strokeWidth={8} />
        <rect x={700} y={380} width={130} height={300} rx={10} fill="#000" opacity={0.18} />
        <rect x={870} y={380} width={130} height={300} rx={10} fill="#000" opacity={0.18} />
        <rect x={700} y={740} width={300} height={420} rx={10} fill="#000" opacity={0.15} />
        <circle cx={760} cy={700} r={14} fill="#d9d3c6" stroke={INK} strokeWidth={4} />
        <circle cx={760} cy={700} r={5} fill="#050505" />
        <rect x={680} y={820} width={70} height={14} rx={7} fill="#d9d3c6" stroke={INK} strokeWidth={4} />
        <circle cx={684} cy={827} r={14} fill="#d9d3c6" stroke={INK} strokeWidth={4} />
        {strip && <rect x={660} y={GROUND - 8} width={380} height={14} fill={strip} opacity={0.9} />}
      </g>
      {/* потолочная лампа */}
      {light > 0 && <ellipse cx={420} cy={80} rx={420} ry={420} fill="url(#hlamp)" opacity={light} />}
      <rect x={380} y={0} width={80} height={40} fill="#d9d3c6" />
      {light > 0 && <ellipse cx={420} cy={50} rx={50} ry={16} fill="#fff4cc" opacity={light} />}
      {children}
      <rect width={W} height={H} fill="#06020a" opacity={0.55 * (1 - light)} />
    </Svg>
  );
};

// волны ударов
const Waves: React.FC<{ x: number; y: number; period?: number; color?: string; n?: number }> = ({ x, y, period = 18, color = "#ffb061", n = 3 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const k = ((f + i * (period / n)) % period) / period;
        return <circle key={i} cx={x} cy={y} r={40 + k * 420} fill="none" stroke={color} strokeWidth={10 * (1 - k) + 2} opacity={(1 - k) * 0.7} />;
      })}
    </>
  );
};

// ---------- силуэт незнакомца ----------
const Stranger: React.FC<{ x: number; y: number; s?: number; walk?: boolean; alpha?: number; eyes?: boolean }> = ({ x, y, s = 1, walk, alpha = 1, eyes = true }) => {
  const f = useCurrentFrame();
  const sw = walk ? Math.sin(f / 4.5) * 24 : 0;
  const rim = "#a77a5a";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={alpha}>
      <ellipse cx={0} cy={0} rx={120} ry={16} fill="#000" opacity={0.5} />
      <g transform={`rotate(${sw} -26 -250)`}>
        <rect x={-48} y={-250} width={44} height={250} rx={20} fill="#0b0808" stroke={rim} strokeWidth={3} />
      </g>
      <g transform={`rotate(${-sw} 26 -250)`}>
        <rect x={4} y={-250} width={44} height={250} rx={20} fill="#0b0808" stroke={rim} strokeWidth={3} />
      </g>
      <rect x={-84} y={-540} width={168} height={300} rx={62} fill="#0c0909" stroke={rim} strokeWidth={4} />
      <rect x={-120} y={-490} width={38} height={230} rx={19} fill="#0c0909" stroke={rim} strokeWidth={3} />
      <rect x={82} y={-490} width={38} height={230} rx={19} fill="#0c0909" stroke={rim} strokeWidth={3} />
      <circle cx={0} cy={-612} r={78} fill="#0c0909" stroke={rim} strokeWidth={4} />
      <ellipse cx={0} cy={-606} rx={46} ry={50} fill="#040202" />
      {eyes && (
        <>
          <circle cx={-18} cy={-612} r={8} fill="#fff" />
          <circle cx={18} cy={-612} r={8} fill="#fff" />
        </>
      )}
    </g>
  );
};

// вид через глазок
const Peep: React.FC<{ children: React.ReactNode; pulse?: boolean }> = ({ children, pulse }) => {
  const f = useCurrentFrame();
  const r = 470 + Math.sin(f / 6) * (pulse ? 10 : 0);
  return (
    <Svg>
      <defs>
        <clipPath id="peepc">
          <circle cx={540} cy={820} r={r} />
        </clipPath>
        <radialGradient id="peepv" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.6" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.85} />
        </radialGradient>
        <linearGradient id="cwall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d8c8a0" />
          <stop offset="1" stopColor="#8a7a5a" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="#0a0604" />
      <g clipPath="url(#peepc)">
        <rect x={0} y={0} width={W} height={H} fill="url(#cwall)" />
        <polygon points="0,0 380,520 380,1060 0,1500" fill="#b09a70" />
        <polygon points="1080,0 700,520 700,1060 1080,1500" fill="#a08a64" />
        <polygon points="0,1500 380,1060 700,1060 1080,1500" fill="#5a4a38" />
        <polygon points="0,0 380,520 700,520 1080,0" fill="#e8dcc0" />
        <rect x={380} y={520} width={320} height={540} fill="#8a7658" />
        <rect x={470} y={620} width={140} height={440} fill="#6a4a32" stroke="#3a2a1a" strokeWidth={4} />
        <ellipse cx={540} cy={90} rx={170} ry={30} fill="#fffbe0" />
        <ellipse cx={540} cy={1100} rx={600} ry={120} fill="#fff3c0" opacity={0.25} />
        {children}
      </g>
      <circle cx={540} cy={820} r={r} fill="url(#peepv)" />
      <circle cx={540} cy={820} r={r + 20} fill="none" stroke="#b9a37a" strokeWidth={34} />
      <circle cx={540} cy={820} r={r + 44} fill="none" stroke={INK} strokeWidth={8} />
    </Svg>
  );
};

type P = { dur: number };

// 1. Ночью, блядь, ломятся в мою дверь
export const D1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const hit = (Math.floor(f / 11) % 2) * 1;
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={600} oy={900}>
      <Hall light={0.35} shake={hit ? 10 : 2}>
        <Waves x={850} y={800} period={22} />
        <rect x={60} y={1240} width={0} height={0} />
      </Hall>
      <Svg>
        <G xc={310} s={0.88} emotion="shock" action="panic" />
        <g transform="translate(150 380)">
          <rect x={-90} y={-50} width={220} height={100} rx={16} fill="#150a08" stroke="#ff5a4a" strokeWidth={6} />
          <text x={20} y={26} textAnchor="middle" fontFamily={FONT} fontSize={68} fill="#ff5a4a">
            03:00
          </text>
        </g>
        <text x={860} y={520} textAnchor="middle" fontFamily={FONT} fontSize={110} fill="#ffb061" stroke={INK} strokeWidth={10} paintOrder="stroke" opacity={hit ? 1 : 0.4}>
          БАМ
        </text>
      </Svg>
    </Cam>
  );
};

const Ban: React.FC<{ cx: number; cy: number; r: number; t: number }> = ({ cx, cy, r, t }) => {
  const k = spring({ frame: t, fps: 30, config: { damping: 12 } });
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      <circle r={r} fill="#1a0e0a" fillOpacity={0.88} stroke="#ff5a4a" strokeWidth={12} />
      <line x1={-r * 0.7} y1={r * 0.7} x2={r * 0.7} y2={-r * 0.7} stroke="#ff5a4a" strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};

// 2. Я не открыл и не крикнул «кто там»
export const D2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={900}>
      <Hall light={0.35} shake={(Math.floor(f / 13) % 2) * 6}>
        <Waves x={850} y={800} period={26} />
      </Hall>
      <Svg>
        <G xc={300} s={0.88} emotion="scared" action="idle" />
        {/* ручка двери */}
        <g transform="translate(300 480)" opacity={interpolate(f, [8, 14], [0, 1], clamp)}>
          <rect x={-60} y={10} width={120} height={20} rx={10} fill="#d9d3c6" stroke={INK} strokeWidth={5} />
          <circle cx={-54} cy={20} r={20} fill="#d9d3c6" stroke={INK} strokeWidth={5} />
        </g>
        <Ban cx={300} cy={500} r={116} t={Math.max(0, f - 8)} />
        <g transform="translate(790 480)" opacity={interpolate(f, [40, 46], [0, 1], clamp)}>
          <path d="M -120 -40 Q -120 -90 -70 -90 L 70 -90 Q 120 -90 120 -40 Q 120 10 70 10 L 20 10 L -10 50 L -20 10 L -70 10 Q -120 10 -120 -40 Z" fill="#fff" stroke={INK} strokeWidth={6} />
          <text x={0} y={-24} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="#3a2a22">
            КТО ТАМ?
          </text>
        </g>
        <Ban cx={790} cy={500} r={120} t={Math.max(0, f - 48)} />
      </Svg>
    </Cam>
  );
};

// 3. Выключил свет в коридоре
export const D3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const off = interpolate(f, [18, 22], [1, 0], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={420} oy={800}>
      <Hall light={off * 0.9 + 0.0} strip={off < 0.5 ? "#ffd27a" : undefined} shake={0}>
        <Waves x={850} y={800} period={30} color="#ffb061" />
      </Hall>
      <Svg>
        <G xc={310} s={0.88} emotion="determined" action="press" dy={0} />
        <g transform="translate(120 760)">
          <rect x={-30} y={-50} width={60} height={100} rx={10} fill="#eee6d6" stroke={INK} strokeWidth={5} />
          <rect x={-12} y={off > 0.5 ? -34 : 4} width={24} height={36} rx={6} fill="#bbb" stroke={INK} strokeWidth={4} />
        </g>
      </Svg>
    </Cam>
  );
};

// 4. Посмотрел в глазок
export const D4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const grow = interpolate(f, [0, 12], [0.7, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={0.96} z1={1.04} ox={540} oy={820}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${grow})`, transformOrigin: "540px 820px" }}>
        <Peep>
          <rect x={0} y={0} width={0} height={0} />
        </Peep>
      </div>
    </Cam>
  );
};

// 5. Там стоял чужой мужик
export const D5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  const bob = Math.sin(f / 3) * 4;
  return (
    <Cam dur={dur} z0={1} z1={1.04} ox={540} oy={820}>
      <Peep pulse>
        <g transform={`translate(0 ${bob})`}>
          <Stranger x={540} y={1220} s={0.62 + t * 0.38} eyes />
        </g>
      </Peep>
      <Svg>
        <circle cx={540} cy={820} r={500} fill="none" stroke="#ff2e2e" strokeWidth={14} opacity={0.25 + Math.abs(Math.sin(f / 5)) * 0.5} />
      </Svg>
    </Cam>
  );
};

// 6. Позвонил в полицию
export const D6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const glow = 0.55 + Math.sin(f / 7) * 0.08;
  const a = spring({ frame: Math.max(0, f - 6), fps: 30, config: { damping: 12 } });
  const b = spring({ frame: Math.max(0, f - 70), fps: 30, config: { damping: 12 } });
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Hall light={0} shake={(Math.floor(f / 17) % 2) * 5} strip="#ffd27a">
        <Waves x={850} y={800} period={34} />
      </Hall>
      <Svg>
        <defs>
          <radialGradient id="pglow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#9fd6ff" stopOpacity={0.7} />
            <stop offset="1" stopColor="#9fd6ff" stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse cx={310} cy={900} rx={420} ry={520} fill="url(#pglow)" opacity={glow} />
        <G xc={310} s={0.88} emotion="determined" action="phone" tint="#6a8fcf" />
        <g transform={`translate(780 560) scale(${a})`}>
          <rect x={-150} y={-140} width={300} height={260} rx={40} fill="#0d1224" stroke="#9fd6ff" strokeWidth={6} />
          <text x={0} y={10} textAnchor="middle" fontFamily={FONT} fontSize={120} fill="#fff">
            102
          </text>
          <text x={0} y={72} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#9fd6ff">
            полиция
          </text>
        </g>
        <g transform={`translate(740 1010) scale(${b})`}>
          <path d="M -250 -50 Q -250 -110 -190 -110 L 190 -110 Q 250 -110 250 -50 Q 250 10 190 10 L 40 10 L -10 54 L -20 10 L -190 10 Q -250 10 -250 -50 Z" fill="#fff" stroke={INK} strokeWidth={6} />
          <text x={0} y={-36} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#3a2a22">
            дверь выламывают!
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 7. Подпёр шкафом и остался на линии
export const D7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [4, 50], [0, 1], { ...clamp, easing: out });
  const wx = 190 + t * 460;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Hall light={0} shake={(Math.floor(f / 15) % 2) * 4} strip="#ffd27a">
        <Waves x={850} y={800} period={34} />
      </Hall>
      <Svg>
        {/* шкаф */}
        <g transform={`translate(${wx} 0)`}>
          <rect x={0} y={420} width={260} height={GROUND - 420} fill="#6a4a30" stroke={INK} strokeWidth={7} />
          <rect x={16} y={440} width={108} height={GROUND - 480} fill="#7a5638" stroke={INK} strokeWidth={4} />
          <rect x={136} y={440} width={108} height={GROUND - 480} fill="#7a5638" stroke={INK} strokeWidth={4} />
          <circle cx={112} cy={850} r={8} fill="#d9d3c6" />
          <circle cx={148} cy={850} r={8} fill="#d9d3c6" />
        </g>
        <G xc={wx - 90} s={0.88} emotion="determined" action="press" />
        {f > 56 && (
          <g transform="translate(540 330)" opacity={interpolate(f, [56, 62], [0, 1], clamp)}>
            <rect x={-170} y={-44} width={340} height={88} rx={44} fill="#0d1224" stroke="#9fd6ff" strokeWidth={5} />
            <circle cx={-110} cy={0} r={14} fill="#3ddc84" opacity={Math.floor(f / 10) % 2 ? 1 : 0.4} />
            <text x={20} y={14} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#fff">
              на линии
            </text>
          </g>
        )}
      </Svg>
    </Cam>
  );
};

// 8. Через семь минут — сапоги в подъезде
export const D8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur - 6], [0, 1], clamp);
  const steps = [0, 1, 2, 3, 4];
  const bx = 160 + t * 640;
  const by = 1360 - t * 760;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#1d1512" />
        {/* разрез подъезда */}
        <rect x={80} y={380} width={920} height={1080} fill="#2f221b" stroke="#6a4a38" strokeWidth={8} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={80} y={380 + i * 270 + 250} width={920} height={20} fill="#6a4a38" />
        ))}
        {steps.map((i) => (
          <polyline key={i} points={`${100 + i * 0},${1440 - i * 260} ${900},${1440 - i * 260 - 130} ${100},${1440 - i * 260 - 260}`} fill="none" stroke="#8a6a50" strokeWidth={10} opacity={0.5} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={860} y={380 + i * 270 + 120} width={70} height={130} fill="#4a3426" stroke="#8a6a50" strokeWidth={4} />
        ))}
        {/* сапоги */}
        <g transform={`translate(${bx} ${by})`}>
          <rect x={-30} y={-80} width={40} height={90} rx={12} fill="#1f2f4f" stroke={INK} strokeWidth={5} />
          <rect x={14} y={-70} width={40} height={80} rx={12} fill="#1f2f4f" stroke={INK} strokeWidth={5} />
          <rect x={-36} y={0} width={56} height={22} rx={8} fill="#111" />
          <rect x={10} y={4} width={56} height={22} rx={8} fill="#111" />
        </g>
        <text x={540} y={1566} textAnchor="middle" fontFamily={FONT} fontSize={4} fill="none">
          .
        </text>
        <g transform="translate(850 300)">
          <circle r={96} fill="#150a08" stroke="#ffb061" strokeWidth={8} />
          <line x1={0} y1={0} x2={0} y2={-60} stroke="#ffb061" strokeWidth={8} strokeLinecap="round" />
          <line x1={0} y1={0} x2={Math.cos((t * 7 * Math.PI) / 3) * 44} y2={Math.sin((t * 7 * Math.PI) / 3) * 44} stroke="#ff5a4a" strokeWidth={8} strokeLinecap="round" />
        </g>
        <text x={850} y={450} textAnchor="middle" fontFamily={FONT} fontSize={52} fill="#ffb061">
          7 мин
        </text>
      </Svg>
    </Cam>
  );
};

// 9. Голос: «Полиция, откройте»
export const D9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const blue = Math.floor(f / 6) % 2 === 0;
  const a = spring({ frame: Math.max(0, f - 36), fps: 30, config: { damping: 10 } });
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Hall light={0} strip={blue ? "#4a8cff" : "#ff4a4a"} shake={0}>
        <rect x={660} y={GROUND - 120} width={380} height={130} fill={blue ? "#4a8cff" : "#ff4a4a"} opacity={0.18} />
      </Hall>
      <Svg>
        <G xc={310} s={0.88} emotion="determined" action="idle" />
        <g transform={`translate(790 520) scale(${a})`}>
          <path d="M -230 -60 Q -230 -130 -160 -130 L 160 -130 Q 230 -130 230 -60 Q 230 10 160 10 L 40 10 L 0 60 L -30 10 L -160 10 Q -230 10 -230 -60 Z" fill="#fff" stroke={INK} strokeWidth={6} />
          <text x={0} y={-68} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#27406a">
            ПОЛИЦИЯ!
          </text>
          <text x={0} y={-22} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#27406a">
            ОТКРОЙТЕ!
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 10. Пьяный сосед перепутал этаж
export const D10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const wob = Math.sin(f / 6) * 14;
  const sign = spring({ frame: Math.max(0, f - 40), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Hall light={1} shake={0} />
      <Svg>
        <G xc={800} s={0.74} look={COP} emotion="calm" action="idle" flip />
        <G xc={940} s={0.74} look={COP} emotion="calm" action="idle" flip />
        <g transform={`translate(${wob} 0)`}>
          <G xc={470} s={0.88} look={DRUNK} emotion="relieved" action="wave" />
        </g>
        <g transform={`translate(330 400) scale(${sign})`}>
          <rect x={-130} y={-60} width={260} height={120} rx={16} fill="#fff" stroke={INK} strokeWidth={6} />
          <text x={0} y={26} textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#3a2a22">
            5 ≠ 4
          </text>
        </g>
        <g transform="translate(560 640)">
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={56} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
            ик…
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 11. Дверь цела
export const D11: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = spring({ frame: Math.max(0, f - 8), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1.1} z1={1.18} ox={850} oy={800}>
      <Hall light={1} shake={0} />
      <Svg>
        <g transform={`translate(850 780) scale(${k})`}>
          <circle r={110} fill="#3ddc84" stroke={INK} strokeWidth={8} />
          <path d="M -50 4 L -14 42 L 54 -34" fill="none" stroke="#fff" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Svg>
    </Cam>
  );
};

// 12. Я цел. Я пережил эту ночь
export const D12: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sun = interpolate(f, [0, dur + 60], [0, 1], clamp);
  const word = spring({ frame: Math.max(0, f - 20), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur + 60} z0={1} z1={1.07} ox={540} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a2b5a" />
            <stop offset="0.55" stopColor="#d9708a" />
            <stop offset="1" stopColor="#ffc27a" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="#2a1d18" />
        <rect x={150} y={330} width={780} height={820} rx={30} fill="url(#dawn)" stroke="#6a4a38" strokeWidth={22} />
        <circle cx={540} cy={1180 - sun * 330} r={120} fill="#fff2b8" />
        <rect x={150} y={1090} width={780} height={60} fill="#2a1d18" opacity={0.7} />
        <line x1={540} y1={330} x2={540} y2={1150} stroke="#6a4a38" strokeWidth={16} />
        <rect x={150} y={330} width={780} height={820} fill="#ffd9a0" opacity={sun * 0.22} />
        <G xc={540} s={0.8} emotion="relieved" action="wave" ground={1500} />
        <g transform={`translate(540 640) scale(${word})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={140} fill="#fff" stroke="#8a3a2a" strokeWidth={16} paintOrder="stroke">
            ЦЕЛ
          </text>
        </g>
      </Svg>
    </Cam>
  );
};
