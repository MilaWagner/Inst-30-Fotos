import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import { G, GROUND, hash, Bubble, Check, Slash, usePop } from "./Kit";

const SKI: Look = { skin: "#e8b48c", skinShade: "#c98f68", hair: "#6a4a2a", top: "#d6403a", topDark: "#9c2a26", pants: "#26324a" };
const STAFF: Look = { skin: "#d2a07a", skinShade: "#b27c56", hair: "#222", top: "#2e8a5a", topDark: "#1d6040", pants: "#2a2a3a", cap: "#2e8a5a", mustache: true };

// ---------- горы ----------
const Mountains: React.FC<{ warm?: number; y0?: number; children?: React.ReactNode; shift?: number }> = ({ warm = 0, y0 = 1000, children, shift = 0 }) => {
  const sky1 = warm ? "#3a5fa8" : "#2f93e8";
  const sky2 = warm ? "#ffb070" : "#d7efff";
  const peak = (x: number, h: number, w: number, fill: string, snow: string) => (
    <g key={x + fill}>
      <polygon points={`${x - w},${y0} ${x},${y0 - h} ${x + w},${y0}`} fill={fill} />
      <polygon points={`${x - w * 0.28},${y0 - h * 0.72} ${x},${y0 - h} ${x + w * 0.28},${y0 - h * 0.72} ${x + w * 0.1},${y0 - h * 0.78} ${x},${y0 - h * 0.66} ${x - w * 0.1},${y0 - h * 0.78}`} fill={snow} />
    </g>
  );
  return (
    <Svg>
      <defs>
        <linearGradient id="msky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky1} />
          <stop offset="1" stopColor={sky2} />
        </linearGradient>
        <linearGradient id="snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={warm ? "#ffe2c0" : "#ffffff"} />
          <stop offset="1" stopColor={warm ? "#e8a888" : "#c9ddf0"} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#msky)" />
      <circle cx={820} cy={y0 - 480} r={warm ? 150 : 90} fill={warm ? "#fff0b8" : "#fffbe0"} opacity={0.95} />
      <g transform={`translate(${shift * 0.3} 0)`}>
        {peak(150, 520, 420, warm ? "#8a5a8a" : "#7a96b8", "#fff")}
        {peak(700, 640, 520, warm ? "#7a4a7a" : "#6a86aa", "#fff")}
        {peak(1100, 480, 380, warm ? "#8a5a8a" : "#7a96b8", "#fff")}
      </g>
      <g transform={`translate(${shift * 0.6} 0)`}>
        {peak(420, 380, 480, warm ? "#5a3a6a" : "#4a6a90", "#f4f9ff")}
        {peak(960, 340, 440, warm ? "#5a3a6a" : "#4a6a90", "#f4f9ff")}
      </g>
      <polygon points={`0,${y0 + 40} 0,${y0 - 120} 1080,${y0 - 40} 1080,${y0 + 40}`} fill="url(#snow)" />
      {children}
    </Svg>
  );
};

const Pine: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-8} y={-10} width={16} height={34} fill="#4a3220" />
    <polygon points="0,-150 -58,-40 58,-40" fill="#2a6a4a" stroke="#14382a" strokeWidth={3} />
    <polygon points="0,-110 -70,10 70,10" fill="#2f7a54" stroke="#14382a" strokeWidth={3} />
    <polygon points="0,-130 -22,-90 22,-90" fill="#fff" opacity={0.85} />
  </g>
);

// ---------- кабинка снаружи ----------
const CabinExt: React.FC<{ x: number; y: number; s?: number; rot?: number; emotion?: any; action?: any; look?: Look }> = ({ x, y, s = 1, rot = 0, emotion = "calm", action = "idle", look = SKI }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-8} y={-300} width={16} height={300} fill="#222" />
    <rect x={-60} y={-8} width={120} height={22} rx={8} fill="#333" />
    <rect x={-200} y={14} width={400} height={330} rx={50} fill="#e8473a" stroke={INK} strokeWidth={8} />
    <rect x={-200} y={230} width={400} height={50} fill="#fff" opacity={0.9} />
    <clipPath id="cwin2">
      <rect x={-166} y={50} width={332} height={180} rx={24} />
    </clipPath>
    <rect x={-166} y={50} width={332} height={180} rx={24} fill="#cfe8ff" stroke={INK} strokeWidth={6} />
    <g clipPath="url(#cwin2)">
      <G xc={0} s={0.46} look={look} emotion={emotion} action={action} ground={392} />
    </g>
    <rect x={-166} y={50} width={332} height={180} rx={24} fill="#fff" opacity={0.14} />
    <line x1={0} y1={50} x2={0} y2={230} stroke={INK} strokeWidth={5} opacity={0.6} />
  </g>
);

const Cable: React.FC<{ y1: number; y2: number }> = ({ y1, y2 }) => (
  <line x1={-50} y1={y1} x2={1130} y2={y2} stroke="#1b1b24" strokeWidth={9} />
);

// ---------- салон ----------
const Interior: React.FC<{ warm?: number; children?: React.ReactNode; swing?: number }> = ({ warm = 0, children, swing = 0 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id="inw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b8452f" />
          <stop offset="1" stopColor="#7a2a1e" />
        </linearGradient>
        <linearGradient id="insky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={warm ? "#3a5fa8" : "#2f93e8"} />
          <stop offset="1" stopColor={warm ? "#ffb070" : "#d7efff"} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#inw)" />
      <rect x={90} y={320} width={900} height={620} rx={40} fill="url(#insky)" stroke={INK} strokeWidth={10} />
      <g transform={`translate(${swing * 14} 0)`}>
        <polygon points="180,940 420,560 660,940" fill={warm ? "#7a4a7a" : "#6a86aa"} />
        <polygon points="520,940 800,500 1060,940" fill={warm ? "#5a3a6a" : "#4a6a90"} />
        <polygon points="330,700 420,560 510,700 440,680 420,720 400,680" fill="#fff" opacity={0.9} />
        <polygon points="700,610 800,500 900,610 820,590 800,640 770,590" fill="#fff" opacity={0.9} />
      </g>
      <rect x={90} y={320} width={900} height={620} rx={40} fill="none" stroke="#e8d8c8" strokeWidth={6} opacity={0.4} />
      <line x1={540} y1={320} x2={540} y2={940} stroke={INK} strokeWidth={10} />
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#4a2a20" />
      <rect x={0} y={GROUND} width={W} height={16} fill="#8a4a38" />
      {children}
    </Svg>
  );
};

type P = { dur: number };

// 1. Канатка встала, кабинку качает
export const K1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const rot = Math.sin(f / 7) * 9;
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={700}>
      <Mountains>
        <Pine x={120} y={1100} s={1.1} />
        <Pine x={260} y={1150} s={0.9} />
        <Pine x={900} y={1120} s={1.2} />
        <Pine x={1010} y={1180} s={0.9} />
        <Cable y1={140} y2={420} />
        <g transform="translate(1060 360)">
          <rect x={-18} y={-120} width={36} height={900} fill="#2a2a34" />
          <rect x={-70} y={-130} width={140} height={26} rx={8} fill="#2a2a34" />
        </g>
        <g transform="translate(-30 100)">
          <rect x={-18} y={0} width={36} height={900} fill="#2a2a34" />
        </g>
      </Mountains>
      <Svg>
        <g transform="translate(540 0)">
          <CabinExt x={0} y={250} s={1.25} rot={rot} emotion="scared" action="panic" />
        </g>
      </Svg>
    </Cam>
  );
};

// 2. Подо мной сто метров и снег
export const K2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  const k = usePop(30, 9);
  return (
    <Cam dur={dur} z0={1} z1={1.15} ox={540} oy={500}>
      <Svg>
        <defs>
          <linearGradient id="drop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bfe6ff" />
            <stop offset="1" stopColor="#f4f9ff" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#drop)" />
        <rect x={0} y={1400} width={W} height={H} fill="#e8f2fb" />
        {Array.from({ length: 9 }).map((_, i) => (
          <Pine key={i} x={80 + i * 125} y={1480 + (i % 3) * 30} s={0.5} />
        ))}
        <rect x={528} y={0} width={24} height={300} fill="#222" />
        <g transform={`translate(540 ${300 + Math.sin(f / 7) * 8}) rotate(${Math.sin(f / 7) * 3})`}>
          <rect x={-130} y={0} width={260} height={160} rx={36} fill="#e8473a" stroke={INK} strokeWidth={7} />
          <rect x={-110} y={24} width={220} height={70} rx={14} fill="#cfe8ff" stroke={INK} strokeWidth={5} />
        </g>
        <g transform={`translate(540 0)`}>
          <line x1={0} y1={520} x2={0} y2={1400} stroke="#ff4d4d" strokeWidth={8} strokeDasharray="22 16" strokeDashoffset={-f} />
          <polygon points="0,1400 -26,1340 26,1340" fill="#ff4d4d" />
          <polygon points="0,520 -26,580 26,580" fill="#ff4d4d" />
          <g transform={`translate(0 960) scale(${k})`}>
            <rect x={-200} y={-90} width={400} height={180} rx={36} fill="#12142e" stroke="#ff5d5d" strokeWidth={7} />
            <text x={0} y={36} textAnchor="middle" fontFamily={FONT} fontSize={110} fill="#ff5d5d">100 м</text>
          </g>
        </g>
      </Svg>
    </Cam>
  );
};

// 3. Не раскачивал, не открывал окно
export const K3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f / 8);
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Interior swing={sw}>
        <G xc={540} s={0.9} look={SKI} emotion="determined" action="idle" />
        {/* маятник */}
        <g transform="translate(240 540)" opacity={usePop(18)}>
          <circle r={110} fill="#fff" stroke={INK} strokeWidth={7} />
          <line x1={0} y1={-70} x2={Math.sin(f / 6) * 34} y2={30} stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <circle cx={Math.sin(f / 6) * 34} cy={44} r={20} fill="#e8473a" stroke={INK} strokeWidth={5} />
        </g>
        <Slash x={240} y={540} r={130} start={22} />
        {/* окно-ручка */}
        <g transform="translate(840 540)" opacity={usePop(78)}>
          <circle r={110} fill="#fff" stroke={INK} strokeWidth={7} />
          <rect x={-56} y={-56} width={112} height={112} rx={10} fill="#cfe8ff" stroke={INK} strokeWidth={6} />
          <line x1={0} y1={-56} x2={0} y2={56} stroke={INK} strokeWidth={5} />
          <path d="M -56 -56 L -90 -30 L -90 80 L -56 56" fill="#cfe8ff" stroke={INK} strokeWidth={5} />
        </g>
        <Slash x={840} y={540} r={130} start={80} />
      </Interior>
    </Cam>
  );
};

// сидя на лавке
const Sitting: React.FC<{ xc?: number; s?: number; emotion?: any; action?: any; look?: Look; puff?: number }> = ({ xc = 540, s = 0.9, emotion = "calm", action = "idle", look = SKI, puff = 0 }) => {
  const top = GROUND + 8 - 728 * s;
  const cut = top + 520 * s;
  return (
    <g>
      <clipPath id="sitclip">
        <rect x={0} y={0} width={W} height={cut} />
      </clipPath>
      <g clipPath="url(#sitclip)" transform={`translate(${xc} ${cut}) scale(${1 + puff * 0.012}) translate(${-xc} ${-cut})`}>
        <G xc={xc} s={s} look={look} emotion={emotion} action={action} />
      </g>
      <rect x={xc - 360} y={cut - 20} width={720} height={120} rx={30} fill="#8a5a3a" stroke={INK} strokeWidth={7} />
      <rect x={xc - 340} y={cut + 100} width={680} height={260} fill="#6a3a28" />
    </g>
  );
};

// 4. Сел на лавку, отдышался
export const K4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const br = Math.sin(f / 9);
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={900}>
      <Interior swing={Math.sin(f / 14) * 0.4}>
        <Sitting emotion="calm" action="idle" puff={br} />
        {[0, 1, 2].map((i) => {
          const k = ((f + i * 18) % 54) / 54;
          return <circle key={i} cx={470 + k * 120 + i * 14} cy={640 - k * 130} r={14 + k * 34} fill="#fff" opacity={0.75 * (1 - k)} />;
        })}
      </Interior>
    </Cam>
  );
};

// 5. Позвонил по номеру из кабины — оператор
export const K5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pulse = (f % 24) / 24;
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Interior swing={Math.sin(f / 14) * 0.4}>
        <G xc={300} s={0.9} look={SKI} emotion="calm" action="press" />
        {/* панель связи */}
        <g transform="translate(760 560)">
          <rect x={-150} y={-190} width={300} height={380} rx={26} fill="#2a2a34" stroke={INK} strokeWidth={7} />
          <rect x={-110} y={-150} width={220} height={90} rx={12} fill="#ffe08a" />
          <text x={0} y={-86} textAnchor="middle" fontFamily={FONT} fontSize={40} fill={INK}>ДИСПЕТЧЕР</text>
          <circle cx={0} cy={50} r={70 + pulse * 40} fill="#3ddc84" opacity={0.3 * (1 - pulse)} />
          <circle cx={0} cy={50} r={62} fill="#3ddc84" stroke={INK} strokeWidth={6} />
          <path d="M -20 30 Q -28 14 -14 8 L -2 28 L -10 36 Q 4 60 26 66 L 34 56 L 52 68 Q 46 88 22 82 Q -16 74 -20 30 Z" fill="#fff" />
        </g>
        <Bubble x={760} y={300} w={560} lines={["«Видим вас,", "ждите»"]} start={96} fill="#e6fff0" tail={-1} />
      </Interior>
    </Cam>
  );
};

const Beanie: React.FC<{ xc: number; s: number; y: number }> = ({ xc, s, y }) => {
  const top = GROUND + 8 - 728 * s;
  return (
    <g transform={`translate(${xc} ${top + 6 * s - y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={118} ry={78} fill="#f2f2f2" stroke={INK} strokeWidth={6} />
      <rect x={-120} y={20} width={240} height={46} rx={20} fill="#d6403a" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={-84} r={26} fill="#d6403a" stroke={INK} strokeWidth={5} />
    </g>
  );
};

// 6. Надел шапку, достал термос
export const K6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const drop = interpolate(f, [10, 28], [500, 0], { ...clamp, easing: out });
  const th = usePop(64, 10);
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Interior swing={Math.sin(f / 14) * 0.4}>
        <Sitting emotion="relieved" action="idle" />
        <Beanie xc={540} s={0.9} y={-drop} />
        <g transform={`translate(840 ${1020 - th * 40}) rotate(-8) scale(${th})`}>
          <rect x={-46} y={-170} width={92} height={240} rx={30} fill="#3f8fd2" stroke={INK} strokeWidth={6} />
          <rect x={-40} y={-200} width={80} height={40} rx={12} fill="#cfd6dd" stroke={INK} strokeWidth={5} />
        </g>
        {[0, 1].map((i) => (
          <path key={i} d={`M ${820 + i * 40} 760 q 20 -34 0 -70`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={th * (0.7 - ((f + i * 12) % 36) / 60)} transform={`translate(0 ${-((f + i * 10) % 36)})`} />
        ))}
      </Interior>
    </Cam>
  );
};

// 7. Через двадцать минут трос дрогнул
export const K7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const jolt = interpolate(f, [40, 52], [0, 1], clamp);
  const mins = Math.min(20, Math.floor(f / 6));
  const mv = Math.max(0, f - 50) * 5;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={700}>
      <Mountains shift={-mv * 0.4}>
        <Pine x={120} y={1100} s={1.1} />
        <Pine x={900} y={1120} s={1.2} />
        <Cable y1={140} y2={420} />
      </Mountains>
      <Svg>
        <g transform={`translate(${540 + mv - 100} 230)`}>
          <CabinExt x={0} y={0} s={0.95} rot={Math.sin(f * 2.4) * 3 * (1 - jolt) + (f > 40 && f < 52 ? 6 : 0)} emotion="relieved" action="idle" />
        </g>
        <g transform="translate(540 1500)">
          <rect x={-190} y={-84} width={380} height={168} rx={40} fill="#12142e" stroke="#7cd6ff" strokeWidth={6} />
          <text x={0} y={34} textAnchor="middle" fontFamily={FONT} fontSize={90} fill="#7cd6ff">{mins} мин</text>
        </g>
      </Svg>
    </Cam>
  );
};

// 8. На станции встретили чаем
export const K8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const mug = usePop(30, 9);
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={900}>
      <Mountains warm={1} y0={900}>
        <rect x={0} y={900} width={W} height={H} fill="#ffe2c0" />
        <rect x={40} y={500} width={560} height={480} fill="#8a4a32" stroke={INK} strokeWidth={8} />
        <polygon points="0,500 320,360 640,500" fill="#5a2a1e" stroke={INK} strokeWidth={8} />
        {[0, 1].map((i) => (
          <rect key={i} x={110 + i * 220} y={620} width={150} height={150} rx={10} fill="#ffd38a" stroke={INK} strokeWidth={6} />
        ))}
        <rect x={0} y={GROUND} width={W} height={H} fill="#f4e4d8" />
      </Mountains>
      <Svg>
        <G xc={700} s={0.88} look={SKI} emotion="relieved" action="idle" />
        <G xc={250} s={0.88} look={STAFF} emotion="calm" action="idle" />
        <g transform={`translate(430 870) scale(${mug})`}>
          <path d="M -50 0 L -42 90 Q 0 110 42 90 L 50 0 Z" fill="#fff" stroke={INK} strokeWidth={6} />
          <path d="M 50 20 Q 90 30 70 70" fill="none" stroke={INK} strokeWidth={8} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${-20 + i * 20} -10 q 12 -30 0 -60`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.7 - ((f + i * 8) % 30) / 50} transform={`translate(0 ${-((f + i * 10) % 30)})`} />
          ))}
        </g>
        <Bubble x={300} y={560} w={300} lines={["ЧАЙ!"]} start={14} fill="#fff6c8" tail={1} />
      </Svg>
    </Cam>
  );
};

// 9. Доехал вниз
export const K9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={800}>
      <Mountains warm={1} y0={1100}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Pine key={i} x={80 + i * 200} y={1180 + (i % 2) * 40} s={0.9} />
        ))}
        <line x1={-50} y1={260} x2={1130} y2={960} stroke="#1b1b24" strokeWidth={9} />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={40 + i * 130} y={1300} width={60} height={70} fill="#ffd38a" />
        ))}
      </Mountains>
      <Svg>
        <g transform={`translate(${200 + t * 560} ${150 + t * 560 * 0.59})`}>
          <CabinExt x={0} y={0} s={0.6} rot={0} emotion="relieved" action="wave" />
        </g>
      </Svg>
    </Cam>
  );
};

// 10. Живой, замёрзший и довольный
export const K10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const word = usePop(24, 9);
  return (
    <Cam dur={dur + 80} z0={1} z1={1.07} ox={540} oy={900}>
      <Mountains warm={1} y0={1240}>
        <rect x={0} y={1240} width={W} height={H} fill="#f4e4d8" />
        {Array.from({ length: 26 }).map((_, i) => (
          <circle key={i} cx={((i * 83 + f * (1 + (i % 3))) % 1100) - 10} cy={((i * 191 + f * (3 + (i % 4))) % 1500) + 100} r={3 + (i % 3) * 2} fill="#fff" opacity={0.85} />
        ))}
      </Mountains>
      <Svg>
        <G xc={540} s={0.9} look={{ ...SKI, cap: "#f2f2f2" }} emotion="relieved" action="wave" />
        <g transform={`translate(540 520) scale(${word})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={180} fill="#fff6c8" stroke={INK} strokeWidth={14} paintOrder="stroke">ЖИВОЙ</text>
        </g>
      </Svg>
    </Cam>
  );
};
