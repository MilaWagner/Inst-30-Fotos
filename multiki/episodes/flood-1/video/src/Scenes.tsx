import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

export const HUD_LABEL = "ПОТОП";
export const HUD_COLOR = "#46b4ff";
export const VIG = (p: number) => `rgba(0,18,50,${p})`;

const DIMA: Look = {
  skin: "#f0c2a0",
  skinShade: "#cf9a76",
  hair: "#222630",
  top: "#ffd23f",
  topDark: "#d19a00",
  pants: "#394a6a",
  beard: "#222630",
};
const PLUMB: Look = {
  skin: "#e0b08a",
  skinShade: "#c08e68",
  hair: "#4a3a2a",
  top: "#2d6cdf",
  topDark: "#1b469c",
  pants: "#20263a",
  cap: "#ffd400",
  mustache: true,
};

const F = (n: number) => 400 + (4 - n) * 210; // верх этажа n
const GR3 = F(3) + 190; // пол 3 этажа
const GR4 = F(4) + 190;
const G: React.FC<{ xc: number; ground: number; s?: number; emotion?: Emotion; action?: Action; look?: Look; flip?: boolean }> = ({ xc, ground, s = 0.26, emotion = "calm", action = "idle", look = DIMA, flip }) => (
  <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground + 2 - 728 * s} scale={s} flip={flip} />
);

const Drip: React.FC<{ x: number; y0: number; y1: number; off: number; c?: string }> = ({ x, y0, y1, off, c = "#3aa0ff" }) => {
  const f = useCurrentFrame();
  const k = ((f * 1.4 + off) % 36) / 36;
  const y = y0 + (y1 - y0) * k * k;
  return <ellipse cx={x} cy={y} rx={4} ry={8 + k * 4} fill={c} opacity={k < 0.95 ? 0.95 : 0} />;
};

type HouseProps = {
  tub?: number; // 0..1 перелив
  drips?: boolean;
  stain?: number;
  puddle?: number;
  dark3?: boolean;
  dawn?: number;
  basins?: number;
  tvOut?: boolean;
  fixed?: boolean;
  children?: React.ReactNode;
};
const House: React.FC<HouseProps> = ({ tub = 0, drips = false, stain = 0, puddle = 0, dark3 = false, dawn = 0, basins = 0, tvOut = false, fixed = false, children }) => {
  const f = useCurrentFrame();
  const wl = 0.2 + tub * 0.8;
  const sleepZ = Math.floor(f / 20) % 3;
  return (
    <Svg>
      <defs>
        <linearGradient id="skyN" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dawn > 0.5 ? "#6f9bd8" : "#0a1838"} />
          <stop offset="1" stopColor={dawn > 0.5 ? "#ffd2a8" : "#1f4379"} />
        </linearGradient>
        <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#dbe9f7" />
          <stop offset="1" stopColor="#bcd3ea" />
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6cc4ff" />
          <stop offset="1" stopColor="#2a86e0" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#skyN)" />
      {dawn < 0.5 && Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={(i * 211) % W} cy={30 + ((i * 97) % 260)} r={2.4} fill="#fff" opacity={0.7} />)}
      <rect y={1240} width={W} height={H - 1240} fill="#17263c" />
      <rect y={1236} width={W} height={10} fill="#2c4a6c" />
      {/* дом */}
      <polygon points="70,340 540,230 1010,340" fill="#2c4a7a" stroke={INK} strokeWidth={6} />
      <rect x={90} y={340} width={900} height={900} fill="url(#wall)" stroke={INK} strokeWidth={8} />
      {[4, 3, 2, 1].map((n) => (
        <g key={n}>
          <rect x={98} y={F(n) + 192} width={884} height={18} fill="#2c4a7a" />
          <text x={116} y={F(n) + 52} fontFamily={FONT} fontSize={40} fill="#7aa4d0" opacity={0.7}>
            {n}
          </text>
          <rect x={780 + (n % 2) * 40} y={F(n) + 40} width={110} height={100} fill="#9fd0ff" stroke={INK} strokeWidth={5} opacity={0.8} />
        </g>
      ))}
      {/* 4 этаж: ванна и спящий сосед */}
      <g>
        <rect x={130} y={GR4 - 86} width={300} height={86} rx={22} fill="#fafcff" stroke={INK} strokeWidth={6} />
        <rect x={140} y={GR4 - 86 + (1 - wl) * 70} width={280} height={wl * 70 + 6} rx={16} fill="url(#water)" opacity={0.95} />
        <rect x={408} y={GR4 - 140} width={14} height={60} fill="#aab6c4" stroke={INK} strokeWidth={3} />
        <rect x={396} y={GR4 - 152} width={60} height={16} rx={6} fill="#aab6c4" stroke={INK} strokeWidth={3} />
        {tub > 0 && <rect x={440} y={GR4 - 134} width={9} height={Math.max(0, 134 - 86 + 80)} fill="#6cc4ff" opacity={0.9} />}
        {tub > 0.4 && <ellipse cx={470} cy={GR4 + 2} rx={20 + puddle * 0 + tub * 130} ry={7} fill="#3aa0ff" opacity={0.8} />}
        {/* кровать */}
        <rect x={560} y={GR4 - 70} width={340} height={70} rx={14} fill="#8c6bb8" stroke={INK} strokeWidth={5} />
        <circle cx={600} cy={GR4 - 92} r={26} fill="#f3d2b8" stroke={INK} strokeWidth={4} />
        <path d="M 586 -92 Q 600 -100 614 -92" transform={`translate(0 ${GR4})`} fill="none" stroke={INK} strokeWidth={4} />
        <path d={`M 630 ${GR4 - 70} Q 760 ${GR4 - 130} 890 ${GR4 - 70} Z`} fill="#ff9acb" stroke={INK} strokeWidth={5} />
        <text x={650} y={GR4 - 140 - sleepZ * 8} fontFamily={FONT} fontSize={40} fill="#dfeaff">
          Z z z
        </text>
      </g>
      {/* 3 этаж */}
      <g>
        <rect x={130} y={GR3 - 80} width={290} height={80} rx={22} fill="#e07a5f" stroke={INK} strokeWidth={5} />
        <rect x={130} y={GR3 - 140} width={290} height={70} rx={20} fill="#c5604a" stroke={INK} strokeWidth={5} />
        {!tvOut && (
          <g>
            <rect x={600} y={GR3 - 170} width={190} height={110} rx={10} fill="#16202e" stroke={INK} strokeWidth={6} />
            <rect x={612} y={GR3 - 158} width={166} height={86} fill={dark3 ? "#0a0f18" : "#6fb5ff"} />
            <rect x={660} y={GR3 - 62} width={70} height={62} fill="#7a5a3a" stroke={INK} strokeWidth={5} />
          </g>
        )}
        {/* щиток */}
        <rect x={900} y={GR3 - 200} width={64} height={90} rx={6} fill="#aab2ba" stroke={INK} strokeWidth={5} />
        <rect x={914} y={GR3 - 186} width={36} height={22} fill="#2d3340" />
        <rect x={918} y={GR3 - 184} width={14} height={16} fill={dark3 ? "#e8e8e8" : "#e8e8e8"} transform={dark3 ? `translate(0 4)` : ""} />
        {/* пятно на потолке */}
        <ellipse cx={540} cy={F(3) + 8} rx={150 * stain} ry={30 * stain} fill="#7a98b8" opacity={0.75} />
        {drips && [300, 540, 700].map((x, i) => <Drip key={i} x={x + i * 6} y0={F(3) + 14} y1={GR3 - (puddle > 0 ? 6 : 0)} off={i * 11} />)}
        {puddle > 0 && <ellipse cx={540} cy={GR3 + 2} rx={40 + puddle * 220} ry={9 + puddle * 5} fill="url(#water)" opacity={0.9} />}
        {basins > 0 &&
          [300, 540, 700].map((x, i) => (
            <g key={i} transform={`translate(${x + i * 6} ${GR3})`} opacity={Math.min(1, basins * 2)}>
              <path d="M -34 -34 L 34 -34 L 26 0 L -26 0 Z" fill={["#ff6b6b", "#ffd166", "#4dd0a8"][i]} stroke={INK} strokeWidth={4} />
              <rect x={-28} y={-26 - basins * 6} width={56} height={6 + basins * 6} fill="url(#water)" opacity={0.95} />
            </g>
          ))}
        {fixed && <ellipse cx={540} cy={GR3 + 2} rx={0} ry={0} />}
      </g>
      {dark3 && <rect x={98} y={F(3)} width={884} height={192} fill="#050a1e" opacity={0.55} />}
      {/* 2 этаж, 1 этаж */}
      <g opacity={0.9}>
        <rect x={200} y={F(2) + 110} width={240} height={80} rx={18} fill="#6aa0d8" stroke={INK} strokeWidth={5} />
        <rect x={560} y={F(2) + 60} width={160} height={130} fill="#9b7653" stroke={INK} strokeWidth={5} />
        <rect x={160} y={F(1) + 90} width={170} height={100} fill="#9b7653" stroke={INK} strokeWidth={5} />
        <rect x={620} y={F(1) + 120} width={280} height={70} rx={14} fill="#6aa0d8" stroke={INK} strokeWidth={5} />
      </g>
      {children}
    </Svg>
  );
};

type P = { dur: number };

// 1. С потолка, блядь, капает вода
export const W1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const stain = interpolate(f, [0, 20], [0.5, 1], clamp);
  const puddle = interpolate(f, [10, dur], [0.1, 0.5], clamp);
  return (
    <Cam dur={dur} z0={2.1} z1={2.4} ox={540} oy={715}>
      <House tub={0.9} drips stain={stain} puddle={puddle}>
        <G xc={470} ground={GR3} s={0.27} emotion="shock" action="panic" />
        <text x={650} y={F(3) + 112} fontFamily={FONT} fontSize={30} fill="#1f6fd0" opacity={f % 20 < 10 ? 1 : 0.3}>
          кап
        </text>
      </House>
    </Cam>
  );
};

// 2. Сосед сверху забыл закрыть ванну
export const W2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const tub = interpolate(f, [0, dur], [0.5, 1], clamp);
  return (
    <Cam dur={dur} z0={1.6} z1={2.3} ox={540} oy={505}>
      <House tub={tub} drips stain={1} puddle={0.5}>
        <g transform={`translate(285 ${GR4 - 230})`}>
          <circle r={34} fill="#fff7e6" stroke={INK} strokeWidth={5} />
          <path d="M 0 0 L 0 -22 M 0 0 L 16 8" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </g>
      </House>
    </Cam>
  );
};

// 3. Сначала обесточил квартиру на щитке
export const W3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const off = f > 26;
  return (
    <Cam dur={dur} z0={2.0} z1={2.5} ox={760} oy={715}>
      <House tub={0.9} drips stain={1} puddle={0.5} dark3={off}>
        <G xc={820} ground={GR3} s={0.27} emotion="determined" action="press" flip />
        {off && (
          <g transform={`translate(932 ${GR3 - 230}) scale(${spring({ frame: f - 26, fps: 30, config: { damping: 8 } })})`}>
            <rect x={-70} y={-32} width={140} height={46} rx={10} fill="#e03e3e" stroke={INK} strokeWidth={4} />
            <text x={0} y={2} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#fff">
              ВЫКЛ
            </text>
          </g>
        )}
      </House>
    </Cam>
  );
};

// 4. Потом вынес технику и подставил тазы
export const W4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur * 0.5], [0, 1], clamp);
  const xc = 760 - t * 300;
  const basins = interpolate(f, [dur * 0.5, dur], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={2.0} z1={2.2} ox={540} oy={715}>
      <House tub={0.9} drips stain={1} puddle={0.5} tvOut basins={basins}>
        {t < 1 && (
          <g transform={`translate(${xc} ${GR3 - 70})`}>
            <rect x={-40} y={-64} width={80} height={52} rx={6} fill="#16202e" stroke={INK} strokeWidth={4} />
            <rect x={-32} y={-56} width={64} height={36} fill="#6fb5ff" />
          </g>
        )}
        <G xc={xc} ground={GR3} s={0.27} emotion="determined" action={t < 1 ? "march" : "idle"} flip />
      </House>
    </Cam>
  );
};

// 5. Поднялся и позвонил соседу — не открыл (дверь крупно)
export const W5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const ring = f % 36 < 8;
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="hl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a4a78" />
            <stop offset="1" stopColor="#14284a" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#hl)" />
        <rect y={1240} width={W} height={H - 1240} fill="#0d1a30" />
        <rect x={560} y={500} width={300} height={740} fill="#3a2a22" stroke={INK} strokeWidth={8} />
        <circle cx={820} cy={880} r={16} fill="#ffd166" />
        <circle cx={560 + 150} cy={470} r={0} fill="none" />
        <text x={710} y={640} textAnchor="middle" fontFamily={FONT} fontSize={110} fill="#ffd166">
          4
        </text>
        <rect x={900} y={820} width={70} height={110} rx={14} fill="#e8eef6" stroke={INK} strokeWidth={5} />
        <circle cx={935} cy={874} r={20} fill={ring ? "#ffd400" : "#c0392b"} stroke={INK} strokeWidth={4} />
        {ring && (
          <text x={935} y={780} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#ffd400" stroke={INK} strokeWidth={7} paintOrder="stroke">
            дзынь
          </text>
        )}
        {f > 40 && (
          <g transform={`translate(710 1000) scale(${spring({ frame: f - 40, fps: 30, config: { damping: 9 } })})`}>
            <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#9fb4d8">
              Z z z
            </text>
          </g>
        )}
        <G xc={360} ground={1240} s={0.88} emotion="scared" action="press" />
      </Svg>
    </Cam>
  );
};

// 6. Вызвал аварийку по телефону
export const W6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: Math.max(0, f - 6), fps: 30, config: { damping: 11 } });
  const ring = (f % 24) / 24;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#1a3560" />
        <rect y={1240} width={W} height={H - 1240} fill="#0d1a30" />
        <G xc={340} ground={1240} s={0.88} emotion="calm" action="phone" />
        <g transform={`translate(780 700) rotate(-3) scale(${pop})`}>
          <rect x={-190} y={-300} width={380} height={600} rx={46} fill="#0f2142" stroke="#46b4ff" strokeWidth={6} />
          <circle cx={0} cy={-150} r={74} fill="#46b4ff" stroke={INK} strokeWidth={5} />
          <path d="M -36 -176 L 8 -176 Q 40 -150 8 -110 L -36 -110 Z" fill="#fff" opacity={0.0} />
          <path d="M 0 -200 Q 30 -200 30 -170 L 0 -140 L -30 -170 Q -30 -200 0 -200 Z" fill="#fff" />
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#fff">
            Аварийка
          </text>
          <text x={0} y={56} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#8fb8ff">
            вызов принят
          </text>
          <circle cx={0} cy={190} r={50 + ring * 30} fill="none" stroke="#3ddc84" strokeWidth={5} opacity={1 - ring} />
          <circle cx={0} cy={190} r={46} fill="#3ddc84" stroke={INK} strokeWidth={5} />
          <path d="M -12 190 L -2 204 L 18 176" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Svg>
    </Cam>
  );
};

// 7. Сфоткал потолок и воду — для акта
export const W7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const flash = f > 20 && f < 26 ? 1 - (f - 20) / 6 : 0;
  const pol = spring({ frame: Math.max(0, f - 28), fps: 30, config: { damping: 10 } });
  return (
    <Cam dur={dur} z0={2.0} z1={2.3} ox={500} oy={715}>
      <House tub={0.9} drips stain={1} puddle={0.55}>
        <G xc={430} ground={GR3} s={0.27} emotion="calm" action="phone" />
        <g transform={`translate(540 ${F(3) + 92})`}>
          <rect x={-170} y={-70} width={340} height={140} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="14 8" />
          {[[-170, -70], [170, -70], [-170, 70], [170, 70]].map(([x, y], i) => (
            <path key={i} d={`M ${x} ${y} l ${x < 0 ? 24 : -24} 0 M ${x} ${y} l 0 ${y < 0 ? 24 : -24}`} stroke="#fff" strokeWidth={7} />
          ))}
        </g>
        <rect x={98} y={F(3)} width={884} height={192} fill="#fff" opacity={flash} />
        <g transform={`translate(830 ${F(3) + 60}) rotate(6) scale(${pol})`}>
          <rect x={-70} y={-54} width={140} height={110} fill="#fff" stroke={INK} strokeWidth={5} />
          <rect x={-60} y={-44} width={120} height={70} fill="#7a98b8" />
          <text x={0} y={46} textAnchor="middle" fontFamily={FONT} fontSize={22} fill={INK}>
            АКТ
          </text>
        </g>
      </House>
    </Cam>
  );
};

// 8. К утру воду перекрыли
export const W8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const ang = f * 14;
  const stopT = interpolate(f, [0, dur], [0.9, 0], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.04} ox={540} oy={800}>
      <House tub={stopT} drips={stopT > 0.2} stain={1} puddle={0.5 * stopT} dawn={1}>
        <G xc={470} ground={GR3} s={0.26} emotion="calm" action="idle" />
        <g transform="translate(300 1090)">
          <circle r={110} fill="#14284a" stroke="#ffd166" strokeWidth={8} />
          <g transform={`rotate(${Math.min(ang, 180)})`}>
            <circle r={62} fill="none" stroke="#ff7a3d" strokeWidth={14} />
            <line x1={-62} y1={0} x2={62} y2={0} stroke="#ff7a3d" strokeWidth={12} />
            <line x1={0} y1={-62} x2={0} y2={62} stroke="#ff7a3d" strokeWidth={12} />
          </g>
          <circle r={14} fill="#ffd166" />
        </g>
      </House>
    </Cam>
  );
};

// 9. Потолок высох, вещи целы
export const W9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const stain = interpolate(f, [0, dur - 10], [1, 0], clamp);
  return (
    <Cam dur={dur} z0={1.9} z1={2.2} ox={420} oy={715}>
      <House stain={stain} puddle={0} dawn={1}>
        <G xc={620} ground={GR3} s={0.27} emotion="relieved" action="wave" />
        {["sofa", "tv"].map((k, i) => {
          const t = spring({ frame: Math.max(0, f - 24 - i * 10), fps: 30, config: { damping: 9 } });
          const pos = i === 0 ? [275, GR3 - 190] : [695, GR3 - 190];
          return (
            <g key={k} transform={`translate(${pos[0]} ${pos[1]}) scale(${t})`}>
              <circle r={22} fill="#3ddc84" stroke={INK} strokeWidth={4} />
              <path d="M -9 1 L -3 8 L 10 -7" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
      </House>
    </Cam>
  );
};

// 10. Я пережил этот потоп
export const W10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const st = spring({ frame: Math.max(0, f - 8), fps: 30, config: { damping: 8 } });
  return (
    <Cam dur={dur + 80} z0={1.3} z1={1.0} ox={540} oy={800}>
      <House stain={0} dawn={1}>
        <G xc={470} ground={GR3} s={0.27} emotion="relieved" action="wave" />
        <g transform={`translate(540 600) scale(${st}) rotate(-6)`}>
          <rect x={-300} y={-80} width={600} height={160} rx={26} fill="#fff" stroke="#1f6fd0" strokeWidth={10} />
          <text x={0} y={24} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#1f6fd0">
            ВСЁ СУХО
          </text>
        </g>
      </House>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [W1, W2, W3, W4, W5, W6, W7, W8, W9, W10];
export const ANCHORS = ["С", "Сосед", "Сначала", "Потом", "Поднялся", "Вызвал", "Сфоткал", "К", "Потолок", "Я"];

export const makeEvents = (T: (i: number) => number): { f: string; t: number; vol: number }[] => [
  { f: "braam", t: 0, vol: 0.7 },
  ...Array.from({ length: 6 }).map((_, i) => ({ f: "tick", t: 0.5 + i * 0.4, vol: 0.4 })),
  { f: "sweep", t: T(1), vol: 0.5 },
  { f: "buzz", t: T(1) + 0.6, vol: 0.3 },
  { f: "click", t: T(2) + 0.9, vol: 0.8 },
  { f: "impact", t: T(2) + 0.95, vol: 0.5 },
  { f: "thud", t: T(3) + 0.3, vol: 0.5 },
  { f: "pop", t: T(3) + 1.8, vol: 0.5 },
  { f: "knock", t: T(4) + 0.3, vol: 0.5 },
  { f: "ding", t: T(4) + 0.6, vol: 0.5 },
  { f: "ding", t: T(4) + 1.4, vol: 0.5 },
  { f: "notify", t: T(5) + 0.3, vol: 0.5 },
  { f: "ding", t: T(5) + 1.0, vol: 0.4 },
  { f: "click", t: T(6) + 0.7, vol: 0.8 },
  { f: "pop", t: T(6) + 1.0, vol: 0.5 },
  { f: "metal", t: T(7) + 0.1, vol: 0.6 },
  { f: "chime", t: T(7) + 1.0, vol: 0.4 },
  { f: "ding", t: T(8) + 0.9, vol: 0.5 },
  { f: "chime", t: T(9) + 0.3, vol: 0.5 },
  { f: "ding", t: T(9) + 0.7, vol: 0.5 },
];
