import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

const GUY: Look = { skin: "#f0c8a0", skinShade: "#d4a27c", hair: "#8a4b1e", top: "#3a5fc4", topDark: "#27428f", pants: "#4a4a52", glasses: true };
const GROUND = 1240;
const RED = "#e8372c";
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; ground?: number; dy?: number; squat?: number; flip?: boolean }> = ({
  xc, s = 0.9, emotion = "calm", action = "idle", ground = GROUND, dy = 0, squat = 1, flip,
}) => (
  <g transform={`translate(${xc} ${ground}) scale(1 ${squat}) translate(${-xc} ${-ground})`}>
    <Hero emotion={emotion} action={action} look={GUY} x={xc - 200 * s} y={ground + 8 - 728 * s + dy} scale={s} flip={flip} />
  </g>
);
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- коридор ТЦ ----------
const SHOPS = [["#ff6b6b", "МОДА"], ["#ffd166", "ОБУВЬ"], ["#4dd0a8", "ЕДА"], ["#6ea8ff", "ТЕХНО"], ["#c792ea", "КИНО"]];
const Corridor: React.FC<{ alarm?: boolean; smoke?: number; dark?: number; children?: React.ReactNode }> = ({ alarm, smoke = 0, dark = 0, children }) => {
  const f = useCurrentFrame();
  const blink = alarm && Math.floor(f / 6) % 2 === 0;
  return (
    <Svg>
      <defs>
        <linearGradient id="cw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6f6f8" /><stop offset="1" stopColor="#d6d8de" /></linearGradient>
        <linearGradient id="cf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8e8ee" /><stop offset="1" stopColor="#b4b6c0" /></linearGradient>
        <linearGradient id="sm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a4a52" stopOpacity={0.95} /><stop offset="1" stopColor="#4a4a52" stopOpacity={0} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cw)" />
      <rect x={0} y={0} width={W} height={260} fill="#fff" />
      {[150, 540, 930].map((x) => <rect key={x} x={x - 130} y={200} width={260} height={24} rx={12} fill="#fffbe0" />)}
      {SHOPS.map(([c, t], i) => (
        <g key={i}>
          <rect x={i * 216 + 6} y={430} width={204} height={810} fill="#fff" stroke="#9a9ca8" strokeWidth={5} />
          <rect x={i * 216 + 6} y={430} width={204} height={110} fill={c} stroke={INK} strokeWidth={4} />
          <text x={i * 216 + 108} y={505} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke">{t}</text>
          <rect x={i * 216 + 30} y={600} width={156} height={520} rx={8} fill="#cfe9f5" opacity={0.65} />
          <rect x={i * 216 + 30} y={600} width={60} height={520} fill="#fff" opacity={0.25} />
        </g>
      ))}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#cf)" />
      {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={i * 160} y1={GROUND} x2={i * 160 - 200 + (i - 3.5) * 90} y2={H} stroke="#9a9ca8" strokeWidth={3} opacity={0.7} />)}
      <rect x={0} y={GROUND} width={W} height={10} fill="#8c8e99" />
      <g transform="translate(540 330)">
        <rect x={-130} y={-48} width={260} height={96} rx={16} fill="#1e8f4e" stroke={INK} strokeWidth={5} />
        <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={56} fill="#fff">ВЫХОД ➜</text>
      </g>
      {children}
      {smoke > 0 && (
        <g>
          <rect x={0} y={0} width={W} height={380 + smoke * 560} fill="url(#sm)" opacity={smoke} />
          {Array.from({ length: 7 }).map((_, i) => <ellipse key={i} cx={(hash(i) * 1200 + f * (2 + i % 3) * 0.6) % 1300 - 100} cy={300 + smoke * 380 + Math.sin(f / 17 + i) * 28 + (i % 3) * 70} rx={210} ry={70} fill="#5b5b64" opacity={0.5 * smoke} />)}
        </g>
      )}
      {alarm && <rect width={W} height={H} fill={RED} opacity={blink ? 0.22 : 0} />}
      {dark > 0 && <rect width={W} height={H} fill="#000" opacity={dark} />}
    </Svg>
  );
};

const Person: React.FC<{ x: number; y?: number; c: string; phone?: boolean; s?: number }> = ({ x, y = 1240, c, phone, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y + Math.sin(f / 9 + x) * 2}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={52} ry={9} fill="#000" opacity={0.2} />
      <rect x={-34} y={-190} width={68} height={190} rx={26} fill={c} stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-232} r={36} fill="#e3b992" stroke={INK} strokeWidth={4} />
      {phone && (
        <g>
          <path d="M -28 -150 L -34 -250 M 28 -150 L 34 -250" stroke={c} strokeWidth={18} strokeLinecap="round" />
          <rect x={-22} y={-300} width={44} height={70} rx={8} fill="#222" stroke={INK} strokeWidth={3} />
          <rect x={-17} y={-295} width={34} height={58} rx={5} fill="#8fd9ff" />
        </g>
      )}
    </g>
  );
};

// ---------- план этажа ----------
const SHOP_BOX = [[110, 390, 330, 270], [620, 390, 330, 270], [110, 860, 330, 270], [620, 860, 330, 270]];
const ROUTE: [number, number][] = [[275, 525], [275, 760], [540, 760], [540, 1000], [900, 1000], [985, 1000]];
const routeAt = (t: number): [number, number] => {
  const L: number[] = [0];
  for (let i = 1; i < ROUTE.length; i++) L.push(L[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
  const d = t * L[L.length - 1];
  for (let i = 1; i < ROUTE.length; i++) if (d <= L[i]) {
    const k = (d - L[i - 1]) / (L[i] - L[i - 1]);
    return [ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * k, ROUTE[i - 1][1] + (ROUTE[i][1] - ROUTE[i - 1][1]) * k];
  }
  return ROUTE[ROUTE.length - 1];
};
const Plan: React.FC<{ fire?: number; route?: number; children?: React.ReactNode; label?: string }> = ({ fire = 0, route = 0, children, label }) => {
  const f = useCurrentFrame();
  const pts = ROUTE.map((p) => p.join(",")).join(" ");
  return (
    <Svg>
      <rect width={W} height={H} fill="#f4f1ea" />
      {Array.from({ length: 20 }).map((_, i) => <line key={i} x1={0} y1={i * 100} x2={W} y2={i * 100} stroke="#e1ddd2" strokeWidth={2} />)}
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={i * 100} y1={0} x2={i * 100} y2={H} stroke="#e1ddd2" strokeWidth={2} />)}
      <rect x={60} y={340} width={960} height={840} fill="#fff" stroke={INK} strokeWidth={14} />
      <rect x={60} y={700} width={960} height={120} fill="#eceaf2" />
      <rect x={480} y={340} width={120} height={840} fill="#eceaf2" />
      {SHOP_BOX.map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill={["#ffe3e0", "#fff2c9", "#d9f5ea", "#dde8ff"][i]} stroke={INK} strokeWidth={6} />
          <text x={x + w / 2} y={y + h / 2 + 14} textAnchor="middle" fontFamily={FONT} fontSize={52} fill="#7c7d88">{["МОДА", "КИНО", "ЕДА", "ТЕХНО"][i]}</text>
        </g>
      ))}
      <g transform="translate(540 760)">
        <rect x={-62} y={-44} width={124} height={88} rx={10} fill="#d9dbe6" stroke={INK} strokeWidth={5} />
        <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#44465a">ЛИФТ</text>
      </g>
      <g transform="translate(1000 1000)">
        <rect x={-20} y={-60} width={40} height={120} fill="#1e8f4e" stroke={INK} strokeWidth={4} />
        <text x={-120} y={-72} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="#1e8f4e">ЗАПАСНОЙ</text>
      </g>
      {fire > 0 && (
        <g>
          <circle cx={785} cy={525} r={fire * 330} fill={RED} opacity={0.18 + Math.sin(f / 5) * 0.04} />
          <circle cx={785} cy={525} r={fire * 190} fill={RED} opacity={0.25} />
          <path d={`M 785 ${560} C 735 500 765 470 775 430 C 790 470 840 490 830 540 C 826 570 800 580 785 580 Z`} fill="#ff9f1c" stroke={RED} strokeWidth={6} transform={`scale(1 ${0.9 + Math.sin(f / 3) * 0.1})`} style={{ transformOrigin: "785px 580px" }} />
        </g>
      )}
      {route > 0 && (
        <g>
          <polyline points={pts} fill="none" stroke="#1e8f4e" strokeWidth={18} strokeDasharray="34 22" strokeDashoffset={-f * 2} strokeLinecap="round" opacity={0.9} />
          {(() => { const [x, y] = routeAt(Math.min(1, route)); return (
            <g transform={`translate(${x} ${y})`}>
              <circle r={44} fill="#3a5fc4" stroke={INK} strokeWidth={7} />
              <circle r={14} cx={-10} cy={-8} fill="#fff" opacity={0.7} />
            </g>
          ); })()}
        </g>
      )}
      {label && <text x={540} y={290} textAnchor="middle" fontFamily={FONT} fontSize={64} fill={INK}>{label}</text>}
      {children}
    </Svg>
  );
};

const Ban: React.FC<{ cx: number; cy: number; r: number; t: number; fill?: string; children?: React.ReactNode }> = ({ cx, cy, r, t, fill = "#fff", children }) => {
  const k = spring({ frame: t, fps: 30, config: { damping: 11 } });
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      <circle r={r} fill={fill} stroke={RED} strokeWidth={18} />
      {children}
      <line x1={-r * 0.7} y1={r * 0.7} x2={r * 0.7} y2={-r * 0.7} stroke={RED} strokeWidth={18} strokeLinecap="round" />
    </g>
  );
};

type P = { dur: number };

// 1. В торговом центре, блядь, сработала сигнализация
export const C1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = Math.sin(f * 2.9) * 10 * Math.max(0, 1 - f / 50);
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={540} oy={900}>
      <Corridor alarm>
        <Person x={90} c="#8a8f9c" /><Person x={980} c="#c26b6b" />
        <g transform={`translate(${540 + sh} 0)`}>
          <G xc={0} s={0.92} emotion="shock" action="panic" />
        </g>
        <g transform={`translate(540 560)`}>
          <circle r={50} fill={RED} stroke={INK} strokeWidth={6} opacity={0.0} />
        </g>
      </Corridor>
    </Cam>
  );
};

// 2. Все стояли и снимали на телефоны
export const C2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={1000}>
      <Corridor alarm>
        {[60, 190, 320, 760, 890, 1010].map((x, i) => <Person key={x} x={x} c={["#6b7a99", "#99806b", "#6b9987", "#9a6b8c", "#8a8f9c", "#b08d57"][i]} phone s={0.85 + (i % 2) * 0.1} />)}
        <G xc={540} s={0.92} emotion="scared" action="idle" />
        <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontSize={90} fill={RED} opacity={0.0}>!</text>
      </Corridor>
    </Cam>
  );
};

// 3. Я не стал ждать
export const C3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, dur], [540, 380], clamp);
  return (
    <Cam dur={dur} z0={1.05} z1={1.0} ox={540} oy={1000}>
      <Corridor alarm>
        {[760, 890, 1010].map((x, i) => <Person key={x} x={x} c={["#8a8f9c", "#9a6b8c", "#b08d57"][i]} phone />)}
        <Person x={80} c="#6b7a99" phone />
        <G xc={x} s={0.92} emotion="determined" action="march" />
      </Corridor>
    </Cam>
  );
};

// 4. Первое — не лифт
export const C4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={540} oy={760}>
      <Plan label="1">
        <Ban cx={540} cy={760} r={120} t={Math.max(0, f - 8)} />
      </Plan>
    </Cam>
  );
};

// 5. Второе — не за вещами
export const C5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const bag = spring({ frame: f, fps: 30, config: { damping: 12 } });
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={900}>
      <Corridor alarm>
        <G xc={360} s={0.9} emotion="determined" action="point" />
        <g transform={`translate(780 ${1000 - (1 - bag) * 200}) scale(${bag})`}>
          <path d="M -110 -130 L 110 -130 L 140 130 L -140 130 Z" fill="#ff6b6b" stroke={INK} strokeWidth={7} />
          <path d="M -50 -130 Q -50 -230 0 -230 Q 50 -230 50 -130" fill="none" stroke={INK} strokeWidth={10} />
          <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontSize={60} fill="#fff">SALE</text>
        </g>
        <Ban cx={780} cy={940} r={210} t={Math.max(0, f - 18)} fill="none" />
      </Corridor>
    </Cam>
  );
};

// 6. Я пошёл по зелёной стрелке к выходу
export const C6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={760}>
      <Plan fire={interpolate(f, [0, dur], [0.5, 0.9], clamp)} route={t} label="ВЫХОД" />
    </Cam>
  );
};

// 7. Дым под потолком — пригнулся, вдоль стены
export const C7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sm = interpolate(f, [0, 30], [0.4, 0.95], clamp);
  const x = interpolate(f, [0, dur], [140, 760], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={900}>
      <Corridor alarm smoke={sm} dark={0.12}>
        <G xc={x} s={0.9} emotion="determined" action="march" squat={0.82} />
      </Corridor>
    </Cam>
  );
};

// 8. Дверь запасного выхода открылась
export const C8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const open = interpolate(f, [30, 54], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={780} oy={900}>
      <Svg>
        <defs><linearGradient id="dw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9c9d2" /><stop offset="1" stopColor="#8c8c98" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#dw)" />
        <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#6c6c78" />
        <rect x={560} y={560} width={360} height={680} fill="#fff7c9" />
        <polygon points={`560,560 920,560 ${1060 + open * 100},${GROUND + 300} ${420 - open * 100},${GROUND + 300}`} fill="#fff7c9" opacity={0.4 * open} />
        <g transform="translate(560 560)">
          <polygon points={`0,0 ${360 * (1 - open * 0.75)},${-20 * open} ${360 * (1 - open * 0.75)},${680 + 20 * open} 0,680`} fill="#2f8f5a" stroke={INK} strokeWidth={7} />
        </g>
        <rect x={600} y={400} width={280} height={96} rx={16} fill="#1e8f4e" stroke={INK} strokeWidth={6} />
        <text x={740} y={470} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#fff">ВЫХОД</text>
        <rect x={0} y={0} width={W} height={H} fill="#4a4a52" opacity={0.28} />
        <G xc={360} s={0.92} emotion="determined" action={f < 36 ? "press" : "march"} />
      </Svg>
    </Cam>
  );
};

// 9. Вышел, отошёл от здания, позвонил 112
export const C9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 60], [160, 560], { ...clamp, easing: out });
  const phone = f > 60;
  const pop = spring({ frame: Math.max(0, f - 70), fps: 30, config: { damping: 10 } });
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={1000}>
      <Svg>
        <defs>
          <linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fb7e6" /><stop offset="1" stopColor="#d9e8f8" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#dk)" />
        <rect x={500} y={300} width={620} height={940} fill="#fff" stroke={INK} strokeWidth={7} />
        <rect x={500} y={300} width={620} height={120} fill={RED} stroke={INK} strokeWidth={7} />
        <text x={810} y={385} textAnchor="middle" fontFamily={FONT} fontSize={70} fill="#fff">ТЦ</text>
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={540 + c * 190} y={470 + r * 230} width={140} height={160} rx={8} fill={r === 0 && c === 2 ? "#ff9f1c" : "#a8cdee"} stroke={INK} strokeWidth={4} />))}
        {Array.from({ length: 5 }).map((_, i) => <ellipse key={i} cx={900 + Math.sin(f / 15 + i) * 40} cy={320 - ((f * 2 + i * 60) % 300)} rx={70 + i * 10} ry={44} fill="#555" opacity={0.55 - ((f * 2 + i * 60) % 300) / 700} />)}
        <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#7c8a96" />
        <rect x={0} y={GROUND} width={W} height={30} fill="#aab6bf" />
        <G xc={x - 80} s={0.9} emotion={phone ? "calm" : "relieved"} action={phone ? "phone" : "march"} />
        <g transform={`translate(330 560) scale(${pop})`}>
          <circle r={110} fill="#fff" stroke={RED} strokeWidth={14} />
          <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontSize={88} fill={RED}>112</text>
        </g>
      </Svg>
    </Cam>
  );
};

// 10. Пожарные приехали через шесть минут
export const C10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: out });
  const cx = -520 + t * 1000;
  const blink = Math.floor(f / 5) % 2;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={1000}>
      <Svg>
        <rect width={W} height={H} fill="#9fc4ec" />
        <rect x={0} y={1000} width={W} height={H} fill="#7b8793" />
        <rect x={0} y={1000} width={W} height={30} fill="#c0c9d0" />
        <rect x={0} y={1320} width={W} height={14} fill="#f1f1f1" opacity={0.7} />
        {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={((i * 330 - f * 40) % 1500 + 1500) % 1500 - 300} y={1180 + (i % 3) * 60} width={200} height={8} rx={4} fill="#fff" opacity={0.3} />)}
        <g transform={`translate(${cx} 1290)`}>
          <ellipse cx={200} cy={20} rx={380} ry={26} fill="#000" opacity={0.35} />
          <rect x={-120} y={-260} width={560} height={240} rx={20} fill={RED} stroke={INK} strokeWidth={8} />
          <rect x={-120} y={-150} width={560} height={26} fill="#fff" />
          <rect x={440} y={-210} width={190} height={190} rx={22} fill={RED} stroke={INK} strokeWidth={8} />
          <rect x={470} y={-190} width={130} height={80} rx={10} fill="#bfe3f2" stroke={INK} strokeWidth={5} />
          <rect x={-100} y={-300} width={380} height={30} fill="#d8d8d8" stroke={INK} strokeWidth={5} />
          <rect x={470} y={-250} width={110} height={34} rx={12} fill={blink ? "#4da6ff" : "#ff4d4d"} />
          <text x={160} y={-60} textAnchor="middle" fontFamily={FONT} fontSize={60} fill="#fff">112</text>
          {[0, 330, 560].map((wx) => (<g key={wx} transform={`translate(${wx} 0)`}><circle r={62} fill="#16161e" stroke={INK} strokeWidth={6} /><circle r={30} fill="#9aa0b8" /><g transform={`rotate(${f * 14})`}><line x1={-26} y1={0} x2={26} y2={0} stroke={INK} strokeWidth={5} /></g></g>))}
        </g>
        <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke" opacity={interpolate(f, [20, 30], [0, 1], clamp)}>6 мин</text>
      </Svg>
    </Cam>
  );
};

// 11. Ключи остались в магазине. Зато я — снаружи.
export const C11: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const key = spring({ frame: Math.max(0, f - 6), fps: 30, config: { damping: 9 } });
  const word = spring({ frame: Math.max(0, f - 70), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur + 60} z0={1} z1={1.07} ox={540} oy={900}>
      <Svg>
        <defs><linearGradient id="dk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fb7e6" /><stop offset="1" stopColor="#d9e8f8" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#dk2)" />
        <rect x={560} y={440} width={460} height={800} fill="#fff" stroke={INK} strokeWidth={7} />
        <rect x={580} y={470} width={420} height={420} rx={10} fill="#cfe9f5" stroke={INK} strokeWidth={5} />
        <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#7c8a96" />
        <g transform={`translate(790 ${700 - (1 - key) * 120}) rotate(${-18 + Math.sin(f / 10) * 4}) scale(${key})`}>
          <circle cx={-60} cy={0} r={50} fill="none" stroke="#e2b007" strokeWidth={20} />
          <rect x={-10} y={-12} width={170} height={24} fill="#e2b007" stroke={INK} strokeWidth={3} />
          <rect x={110} y={12} width={20} height={36} fill="#e2b007" />
          <rect x={80} y={12} width={16} height={26} fill="#e2b007" />
        </g>
        <G xc={300} s={0.9} emotion="relieved" action="wave" />
        <g transform={`translate(540 520) scale(${word})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">СНАРУЖИ</text>
        </g>
      </Svg>
    </Cam>
  );
};
