import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
// начало слова в озвучке (сек)
export const T = (w: string): number => {
  const k = WS.findIndex((x) => nm(x.w) === nm(w));
  if (k < 0) throw new Error("word not found: " + w);
  return WS[k].s;
};

export const HUD_LABEL = "ЗЕМЛЯНКА";
export const HUD_COLOR = "#7fd4ff";
export const VIG = (p: number) => `rgba(4,10,24,${p})`;
export const ANCHORS = ["Роешь", "Первое", "Второе", "Третье", "Четвёртое", "Присыпь", "В", "Перешли"];

const FPS = 30;
const GROUND = 1120;

const MAN: Look = { skin: "#e0b08a", skinShade: "#b98560", hair: "#3b2a1c", beard: "#4a3321", top: "#4f7a4a", topDark: "#365634", pants: "#3a3d48", cap: "#8a5a34" };

const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
};

// кадр сцены, в котором звучит секунда sec озвучки
const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground?: number; look?: Look; emotion?: any; action?: any; flip?: boolean; speak?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.9, ground = GROUND, look = MAN, emotion = "calm", action = "idle", flip, speak = look === MAN, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground - 728 * s + 8} scale={s} flip={flip} speak={speak} prev={prev} switchAt={switchAt} />
);


// ---------- общие куски ----------
const SURF = 620, FLOOR = 1200, PX0 = 190, PX1 = 890;
const SOIL = "#5b3f2c";

const Progress: React.FC<{ step: number }> = ({ step }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 70, top: 326, display: "flex", gap: 14 }}>
      {[1, 2, 3, 4].map((n) => {
        const done = n < step, act = n === step;
        const sc = act ? 1 + Math.sin(f / 9) * 0.04 : 1;
        return (
          <div key={n} style={{ width: 54, height: 54, borderRadius: 27, transform: `scale(${sc})`, background: done ? "#4cd37b" : act ? "#7fd4ff" : "rgba(255,255,255,0.18)", border: `3px solid ${INK}`, color: INK, fontFamily: FONT, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {done ? (
              <svg width={34} height={34} viewBox="-16 -16 32 32"><path d="M -10 0 L -3 8 L 11 -9" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : (
              n
            )}
          </div>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; t: string; sc: number; col?: string; size?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, t, sc, col = "#fff", size = 58, anchor = "middle" }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={sc > 0.02 ? 1 : 0}>
    <text textAnchor={anchor} fontFamily={FONT} fontSize={size} fill={col} stroke={INK} strokeWidth={size * 0.22} paintOrder="stroke">{t}</text>
  </g>
);

const Trees: React.FC<{ y: number }> = ({ y }) => (
  <g>
    {[[60, 1.0], [980, 1.15], [330, 0.7], [780, 0.75]].map(([x, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x={-12} y={-40} width={24} height={50} fill="#2e2018" stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((k) => <path key={k} d={`M -${130 - k * 28} ${-40 - k * 110} L 0 ${-190 - k * 110} L ${130 - k * 28} ${-40 - k * 110} Z`} fill="#1f3d2e" stroke={INK} strokeWidth={5} />)}
        {[0, 1, 2].map((k) => <path key={k} d={`M -${70 - k * 18} ${-110 - k * 110} Q 0 ${-150 - k * 110} ${70 - k * 18} ${-110 - k * 110} L ${60 - k * 18} ${-96 - k * 110} Q 0 ${-130 - k * 110} -${60 - k * 18} ${-96 - k * 110} Z`} fill="#eef4fb" opacity={0.9} />)}
      </g>
    ))}
  </g>
);

// разрез: небо, снег, грунт, яма
const PitBase: React.FC<{ id: string; warm?: number; children?: React.ReactNode }> = ({ id, warm = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id={id + "s"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2540" /><stop offset="1" stopColor="#6f82ab" /></linearGradient>
        <linearGradient id={id + "g"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a4a34" /><stop offset="1" stopColor="#2a1c13" /></linearGradient>
        <radialGradient id={id + "w"} cx="0.5" cy="0.7" r="0.6"><stop offset="0" stopColor="#ffb347" stopOpacity={0.6} /><stop offset="1" stopColor="#ffb347" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={SURF} fill={`url(#${id}s)`} />
      {Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={(i * 211) % W} cy={((i * 97 + f * (1 + (i % 3) * 0.6)) % 560)} r={2 + (i % 3)} fill="#fff" opacity={0.7} />)}
      <Trees y={SURF + 6} />
      <rect y={SURF - 6} width={W} height={H - SURF} fill={`url(#${id}g)`} />
      <rect y={SURF - 26} width={W} height={34} rx={14} fill="#eef4fb" />
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M 0 ${SURF + 150 + i * 150} Q ${W / 2} ${SURF + 130 + i * 150} ${W} ${SURF + 160 + i * 150}`} stroke="#00000030" strokeWidth={4} fill="none" />)}
      {[[90, 800], [960, 900], [60, 1100], [990, 1050], [110, 1400], [950, 1350]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={26} ry={16} fill="#3b2a1e" stroke={INK} strokeWidth={3} />)}
      <rect x={PX0} y={SURF - 6} width={PX1 - PX0} height={FLOOR - SURF + 6} fill="#1d1510" />
      <ellipse cx={540} cy={FLOOR - 200} rx={440} ry={420} fill={`url(#${id}w)`} opacity={warm} />
      <rect x={PX0} y={FLOOR} width={PX1 - PX0} height={26} fill="#2e1f16" stroke={INK} strokeWidth={4} />
      {children}
    </Svg>
  );
};

const GHERO: React.FC<{ xc?: number; emotion?: any; action?: any; prev?: any; switchAt?: number }> = ({ xc = 540, emotion = "calm", action = "idle", prev, switchAt }) => (
  <G xc={xc} s={0.74} ground={FLOOR} emotion={emotion} action={action} prev={prev} switchAt={switchAt} />
);

const Stick: React.FC<{ x1: number; y1: number; x2: number; y2: number; w?: number; col?: string }> = ({ x1, y1, x2, y2, w = 12, col = "#a8794a" }) => (
  <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={w + 6} strokeLinecap="round" />
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={w} strokeLinecap="round" />
  </g>
);

const Cross: React.FC<{ x: number; y: number; sc: number; r?: number }> = ({ x, y, sc, r = 90 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={sc > 0.02 ? 1 : 0}>
    <circle r={r} fill="#ff4d4d" stroke={INK} strokeWidth={9} />
    <path d={`M ${-r * 0.5} ${-r * 0.5} L ${r * 0.5} ${r * 0.5} M ${r * 0.5} ${-r * 0.5} L ${-r * 0.5} ${r * 0.5}`} stroke="#fff" strokeWidth={r * 0.22} strokeLinecap="round" />
  </g>
);

// ---------- 1. ХУК: крыша из одних веток ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const tw = at(T("веток")) - 6;
  const crash = interpolate(f, [tw, tw + 14], [0, 1], { ...clamp, easing: out });
  const snow = interpolate(f, [4, tw], [0, 1], clamp);
  const x = interpolate(f, [0, 24], [-240, 250], { ...clamp, easing: out });
  const ground = 1130;
  const sticks = Array.from({ length: 9 });
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="h1s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2540" /><stop offset="1" stopColor="#8fa3c9" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#h1s)" />
        {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={(i * 173) % W} cy={((i * 83 + f * (1 + (i % 3) * 0.7)) % 1100)} r={2 + (i % 3)} fill="#fff" opacity={0.75} />)}
        <Trees y={ground - 150} />
        <rect y={ground - 60} width={W} height={H - ground + 60} fill="#eef4fb" />
        <rect y={ground + 40} width={W} height={H} fill="#d6e2f2" />
        <path d={`M 0 ${ground - 60} Q 270 ${ground - 100} 540 ${ground - 60} T ${W} ${ground - 70} V ${ground - 55} H 0 Z`} fill="#eef4fb" />
        {/* яма */}
        <rect x={500} y={ground - 40} width={480} height={150} rx={14} fill="#241810" stroke={INK} strokeWidth={6} />
        <rect x={490} y={ground - 54} width={500} height={28} rx={12} fill="#6a4a34" stroke={INK} strokeWidth={5} />
        {/* тонкие ветки поперёк */}
        <g transform={`translate(0 ${crash * 70}) rotate(${crash * 5} 740 ${ground - 70})`}>
          {sticks.map((_, i) => <Stick key={i} x1={510 + i * 52} y1={ground - 82 + (i % 2) * 6} x2={560 + i * 52} y2={ground - 70 - (i % 2) * 8} w={10} />)}
          <Stick x1={500} y1={ground - 80} x2={990} y2={ground - 74} w={8} />
        </g>
        {/* снег на ветках */}
        <path d={`M 500 ${ground - 84} Q 740 ${ground - 84 - 130 * snow} 990 ${ground - 84} Z`} fill="#fff" stroke={INK} strokeWidth={5} opacity={0.96} transform={`translate(0 ${crash * 90})`} />
        <Cross x={760} y={ground - 300} sc={pop(at(T("веток")) + 2)} r={96} />
        <G xc={x} s={0.9} ground={ground + 90} emotion={f < 30 ? "calm" : "determined"} action={f < 28 ? "march" : "point"} prev="march" switchAt={28} />
      </Svg>
    </Cam>
  );
};

// ---------- 2. Первое: яма и жерди ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const poleT = at(T("стены"));
  const barP = pop(at(T("рост")) - 2);
  return (
    <Cam dur={dur} z0={1.05} z1={1} oy={1000}>
      <PitBase id="p2" warm={0.15}>
        {[0, 1, 2, 3, 4].map((i) => {
          const p = pop(poleT + i * 3);
          return (
            <g key={"l" + i}>
              <g transform={`translate(${PX0 + 8 + i * 6} ${FLOOR}) scale(1 ${p}) translate(0 ${-FLOOR})`}>
                <rect x={0} y={SURF - 6} width={22} height={FLOOR - SURF + 6} rx={6} fill="#a8794a" stroke={INK} strokeWidth={4} />
              </g>
              <g transform={`translate(${PX1 - 30 - i * 6} ${FLOOR}) scale(1 ${p}) translate(0 ${-FLOOR})`}>
                <rect x={0} y={SURF - 6} width={22} height={FLOOR - SURF + 6} rx={6} fill="#a8794a" stroke={INK} strokeWidth={4} />
              </g>
            </g>
          );
        })}
        {/* «в рост» */}
        <g transform={`translate(760 ${FLOOR}) scale(1 ${barP}) translate(0 ${-FLOOR})`} opacity={barP > 0.02 ? 1 : 0}>
          <path d={`M 0 ${FLOOR - 4} V ${FLOOR - 545}`} stroke="#ffd166" strokeWidth={10} strokeLinecap="round" />
          <path d={`M -26 ${FLOOR - 540} L 0 ${FLOOR - 580} L 26 ${FLOOR - 540} Z`} fill="#ffd166" stroke={INK} strokeWidth={5} />
          <path d={`M -26 ${FLOOR - 10} L 0 ${FLOOR + 30} L 26 ${FLOOR - 10} Z`} fill="#ffd166" stroke={INK} strokeWidth={5} />
        </g>
        <Tag x={620} y={FLOOR - 640} t="В РОСТ" sc={barP} col="#ffd166" size={70} />
        <GHERO xc={430} emotion="determined" action={f < 20 ? "march" : "point"} prev="march" switchAt={20} />
      </PitBase>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 3. Второе: брёвна + дёрн + земля ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const lg = (i: number) => pop(at(T("брёвна")) + i * 3);
  const sod = pop(at(T("дёрн")));
  const soil = pop(at(T("земля:")));
  const wet = pop(at(T("промокнут")));
  const lift = 130;
  return (
    <Cam dur={dur} z0={1} z1={1.08} oy={700}>
      <PitBase id="p3" warm={0.2}>
        {/* стены-жерди остаются */}
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={PX0 + 8 + i * 6} y={SURF - 6} width={22} height={FLOOR - SURF + 6} rx={6} fill="#a8794a" stroke={INK} strokeWidth={4} />
            <rect x={PX1 - 30 - i * 6} y={SURF - 6} width={22} height={FLOOR - SURF + 6} rx={6} fill="#a8794a" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {/* брёвна поперёк */}
        {Array.from({ length: 8 }).map((_, i) => {
          const p = lg(i);
          return (
            <g key={i} transform={`translate(${PX0 - 20 + i * 100} ${SURF - 40 - (1 - p) * 160})`} opacity={p > 0.02 ? 1 : 0}>
              <circle cx={50} cy={0} r={48} fill="#b98555" stroke={INK} strokeWidth={6} />
              <circle cx={50} cy={0} r={30} fill="none" stroke="#8a5a34" strokeWidth={5} />
              <circle cx={50} cy={0} r={12} fill="none" stroke="#8a5a34" strokeWidth={4} />
            </g>
          );
        })}
        {/* дёрн */}
        <g transform={`translate(0 ${-lift * 0 - (1 - sod) * 110})`} opacity={sod > 0.02 ? 1 : 0}>
          <rect x={PX0 - 40} y={SURF - 130} width={PX1 - PX0 + 80} height={58} rx={14} fill="#5d8a3a" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${PX0 - 20 + i * 52} ${SURF - 132} l 6 -22 l 8 22`} fill="#7bb24a" stroke={INK} strokeWidth={3} />)}
        </g>
        {/* земля */}
        <g transform={`translate(0 ${-(1 - soil) * 110})`} opacity={soil > 0.02 ? 1 : 0}>
          <rect x={PX0 - 50} y={SURF - 200} width={PX1 - PX0 + 100} height={68} rx={20} fill="#7a5638" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 10 }).map((_, i) => <ellipse key={i} cx={PX0 + i * 76} cy={SURF - 166 + (i % 2) * 12} rx={14} ry={8} fill="#5b3f2c" />)}
        </g>
        <Tag x={1010} y={SURF - 28} t="БРЁВНА" sc={lg(2)} col="#ffd166" size={44} anchor="end" />
        <Tag x={1010} y={SURF - 98} t="ДЁРН" sc={sod} col="#9be36b" size={44} anchor="end" />
        <Tag x={1010} y={SURF - 172} t="ЗЕМЛЯ" sc={soil} col="#e3b58a" size={44} anchor="end" />
        {/* ветки — крест */}
        <g transform={`translate(0 0)`} opacity={wet > 0.02 ? 1 : 0}>
          <g transform={`translate(540 ${SURF + 280}) scale(${wet})`}>
            {[0, 1, 2, 3].map((i) => <Stick key={i} x1={-120 + i * 30} y1={-20 + (i % 2) * 10} x2={-60 + i * 30} y2={10 - (i % 2) * 10} w={9} />)}
            <Cross x={0} y={-90} sc={1} r={70} />
          </g>
        </g>
        <GHERO xc={420} emotion="relieved" action="point" />
      </PitBase>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 4. Третье: вход с тамбуром ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const tam = pop(at(T("тамбуром,")) - 6);
  const air = (f * 6) % 160;
  const cold = interpolate(f, [at(T("выдувало")), at(T("выдувало")) + 14], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={900}>
      <PitBase id="p4" warm={0.5}>
        {/* крыша */}
        <rect x={PX0 - 50} y={SURF - 200} width={PX1 - PX0 + 100} height={200} rx={20} fill="#7a5638" stroke={INK} strokeWidth={6} />
        <rect x={PX0 - 40} y={SURF - 130} width={PX1 - PX0 + 80} height={58} rx={14} fill="#5d8a3a" stroke={INK} strokeWidth={6} />
        {/* низкий вход слева (тоннель) */}
        <rect x={0} y={FLOOR - 190} width={PX0 + 40} height={190} fill="#1d1510" stroke={INK} strokeWidth={5} />
        <rect x={0} y={FLOOR - 190} width={PX0 + 40} height={26} fill="#a8794a" stroke={INK} strokeWidth={4} />
        {/* тамбур-перегородка со шкурой */}
        <g transform={`translate(${PX0 + 90} ${FLOOR}) scale(1 ${tam}) translate(0 ${-FLOOR})`} opacity={tam > 0.02 ? 1 : 0}>
          <rect x={-8} y={FLOOR - 560} width={30} height={560} fill="#a8794a" stroke={INK} strokeWidth={5} />
          <path d={`M 22 ${FLOOR - 520} h 70 v 380 q -35 30 -70 0 z`} fill="#b86b3a" stroke={INK} strokeWidth={5} />
        </g>
        <Tag x={PX0 + 120} y={FLOOR - 640} t="ТАМБУР" sc={tam} col="#ffd166" size={62} />
        {/* холод снаружи */}
        {[0, 1, 2].map((i) => <path key={i} d={`M ${20 + ((air + i * 55) % 180)} ${FLOOR - 140 + i * 36} h 70 l -16 -14 m 16 14 l -16 14`} stroke="#8fd4ff" strokeWidth={9} fill="none" strokeLinecap="round" opacity={1 - cold * 0.7} />)}
        <Tag x={PX0 + 20} y={FLOOR - 220} t="ХОЛОД" sc={1} col="#8fd4ff" size={40} />
        <GHERO xc={640} emotion="relieved" action="hug" />
      </PitBase>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 5. Четвёртое: печь, труба, отдушина ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const stove = pop(at(T("Печь")) - 2);
  const pipe = pop(at(T("трубой")));
  const vent = pop(at(T("отдушина")));
  const warn = pop(at(T("угоришь.")) - 10);
  const fl = 0.85 + Math.sin(f / 3) * 0.12;
  return (
    <Cam dur={dur} z0={1} z1={1.08} oy={900}>
      <PitBase id="p5" warm={0.6 * stove}>
        <rect x={PX0 - 50} y={SURF - 200} width={PX1 - PX0 + 100} height={200} rx={20} fill="#7a5638" stroke={INK} strokeWidth={6} />
        <rect x={PX0 - 40} y={SURF - 130} width={PX1 - PX0 + 80} height={58} rx={14} fill="#5d8a3a" stroke={INK} strokeWidth={6} />
        {/* труба вверх */}
        <g transform={`translate(0 ${(1 - pipe) * 120})`} opacity={pipe > 0.02 ? 1 : 0}>
          <rect x={700} y={SURF - 330} width={46} height={FLOOR - SURF - 140 + 330} fill="#8b929c" stroke={INK} strokeWidth={6} />
          <rect x={690} y={SURF - 350} width={66} height={30} rx={8} fill="#6d737d" stroke={INK} strokeWidth={5} />
          {[0, 1, 2].map((i) => <circle key={i} cx={723 + Math.sin(f / 8 + i) * 12} cy={SURF - 400 - ((f * 3 + i * 40) % 120)} r={20 + i * 4} fill="#cfd6e0" opacity={0.55} />)}
        </g>
        {/* печь */}
        <g transform={`translate(723 ${FLOOR}) scale(${stove})`} opacity={stove > 0.02 ? 1 : 0}>
          <rect x={-100} y={-200} width={200} height={200} rx={26} fill="#7b828e" stroke={INK} strokeWidth={7} />
          <rect x={-62} y={-140} width={124} height={86} rx={14} fill="#1d1510" stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={-96} rx={36 * fl} ry={34 * fl} fill="#ff8a2a" />
          <ellipse cx={0} cy={-90} rx={18} ry={20} fill="#ffd166" />
        </g>
        <Tag x={860} y={FLOOR - 250} t="ПЕЧЬ" sc={stove} col="#ffd166" size={46} />
        {/* отдушина слева: воздух внутрь */}
        <g opacity={vent > 0.02 ? 1 : 0}>
          <rect x={PX0 - 50} y={SURF - 30} width={110} height={34} rx={8} fill="#1d1510" stroke={INK} strokeWidth={5} />
          <path d={`M ${PX0 + 10} ${SURF - 150 + (f * 4) % 60} v 100 l -14 -22 m 14 22 l 14 -22`} stroke="#8fd4ff" strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
        <Tag x={PX0 + 100} y={SURF + 70} t="ВОЗДУХ" sc={vent} col="#8fd4ff" size={46} />
        {/* предупреждение */}
        <g transform={`translate(540 ${SURF + 330}) scale(${warn})`} opacity={warn > 0.02 ? 1 : 0}>
          <path d="M 0 -90 L 90 70 H -90 Z" fill="#ffd166" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <text y={42} textAnchor="middle" fontFamily={FONT} fontSize={90} fill={INK}>!</text>
        </g>
        <GHERO xc={410} emotion={warn > 0.3 ? "scared" : "calm"} action="idle" />
      </PitBase>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 6. Присыпь снегом ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const hill = interpolate(f, [6, 60], [0, 1], { ...clamp, easing: out });
  const warmV = interpolate(f, [10, 70], [0.2, 0.95], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.1} oy={900}>
      <PitBase id="p6" warm={warmV}>
        <rect x={PX0 - 50} y={SURF - 200} width={PX1 - PX0 + 100} height={200} rx={20} fill="#7a5638" stroke={INK} strokeWidth={6} />
        <rect x={PX0 - 40} y={SURF - 130} width={PX1 - PX0 + 80} height={58} rx={14} fill="#5d8a3a" stroke={INK} strokeWidth={6} />
        {/* сугроб на крыше */}
        <path d={`M ${PX0 - 90} ${SURF - 150} Q 540 ${SURF - 150 - 330 * hill} ${PX1 + 90} ${SURF - 150} Z`} fill="#fff" stroke={INK} strokeWidth={6} />
        <path d={`M 700 ${SURF - 150} v -${200 * hill}`} stroke="#8b929c" strokeWidth={30} opacity={hill > 0.5 ? 1 : 0} />
        {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={(i * 97) % W} cy={((i * 61 + f * (4 + (i % 4))) % 700)} r={4 + (i % 3)} fill="#fff" opacity={0.9} />)}
        {/* термометры: снаружи холод / внутри тепло */}
        <g transform="translate(90 330)">
          <rect x={-14} y={-90} width={28} height={150} rx={14} fill="#fff" stroke={INK} strokeWidth={5} />
          <circle cy={66} r={22} fill="#4fb3e8" stroke={INK} strokeWidth={5} />
          <rect x={-6} y={10} width={12} height={56} fill="#4fb3e8" />
        </g>
        <g transform="translate(540 1000)">
          <rect x={-14} y={-90} width={28} height={150} rx={14} fill="#fff" stroke={INK} strokeWidth={5} />
          <circle cy={66} r={22} fill="#ff6b3d" stroke={INK} strokeWidth={5} />
          <rect x={-6} y={-60} width={12} height={126} fill="#ff6b3d" />
        </g>
        <GHERO xc={400} emotion="relieved" action="wave" />
      </PitBase>
    </Cam>
  );
};

// ---------- 7. следующее видео: лифт ----------
export const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  const cab = 980 + Math.sin(f / 5) * (f < 40 ? 0 : 3) - interpolate(f, [0, 36], [0, 180], { ...clamp, easing: out }) * 0;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="g7a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#202833" /><stop offset="1" stopColor="#0e1218" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g7a)" />
        <rect x={220} y={500} width={640} height={1000} fill="#10151c" stroke={INK} strokeWidth={8} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M 220 ${560 + i * 200} H 860`} stroke="#33404f" strokeWidth={6} />)}
        <path d="M 540 500 V 760" stroke="#9aa3ad" strokeWidth={8} />
        <g transform={`translate(0 ${(cab - 980) + 0})`}>
          <rect x={330} y={760} width={420} height={470} rx={18} fill="#8d97a3" stroke={INK} strokeWidth={8} />
          <rect x={360} y={790} width={360} height={410} rx={10} fill="#2c3440" stroke={INK} strokeWidth={5} />
          <path d="M 540 790 V 1200" stroke="#444e5c" strokeWidth={6} />
          <rect x={470} y={820} width={140} height={54} rx={10} fill="#000" stroke={INK} strokeWidth={4} />
          <text x={540} y={860} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#ff4d4d">СТОП</text>
          <G xc={450} s={0.38} ground={1180} emotion="scared" action="panic" />
        </g>
        <g transform={`translate(540 360) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 ${500}) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={112} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">ЗАСТРЯЛ ЛИФТ</text>
        </g>
      </Svg>
    </Cam>
  );
};

// ---------- 8. перешли + подпишись ----------
export const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(3);
  const b = pop(at(T("подпишись")) - 4);
  const sh = Math.sin(f / 9) * 5;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={700}>
      <Svg>
        <defs>
          <linearGradient id="g8" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f2418" /><stop offset="1" stopColor="#1f4a2f" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g8)" />
        {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={(i * 337) % W} cy={((i * 211) % 900) + 100} r={2 + (i % 3)} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 12 + i))} />)}
        <g transform={`translate(540 400) scale(${0.6 + a * 0.4})`}>
          <rect x={-420} y={-120} width={840} height={260} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-24} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>ПЕРЕШЛИ ТОМУ,</text>
          <text y={70} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>КТО ХОДИТ В ЛЕС</text>
        </g>
        <g transform={`translate(540 ${640 + sh}) scale(${b})`} opacity={b > 0 ? 1 : 0}>
          <rect x={-330} y={-80} width={660} height={160} rx={34} fill="#ff4d4d" stroke={INK} strokeWidth={8} />
          <text y={26} textAnchor="middle" fontFamily={FONT} fontSize={84} fill="#fff">ПОДПИШИСЬ</text>
        </g>
        <G xc={540} s={0.75} ground={1330} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [S1, S2, S3, S4, S5, S6, S7, S8];

type Ev = { f: string; t: number; vol: number };
export const makeEvents = (TT: (i: number) => number): Ev[] => [
  { f: "braam", t: 0, vol: 0.5 },
  { f: "thud", t: T("веток") - 0.1, vol: 0.7 },
  { f: "deny", t: T("веток") + 0.15, vol: 0.4 },
  { f: "ding", t: TT(1) + 0.3, vol: 0.4 },
  { f: "pop", t: T("стены"), vol: 0.5 },
  { f: "pop", t: T("рост"), vol: 0.5 },
  { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
  { f: "thud", t: T("брёвна"), vol: 0.6 },
  { f: "pop", t: T("дёрн"), vol: 0.5 },
  { f: "pop", t: T("земля:"), vol: 0.5 },
  { f: "deny", t: T("рухнут."), vol: 0.4 },
  { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
  { f: "pop", t: T("тамбуром,"), vol: 0.5 },
  { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
  { f: "click", t: T("Печь"), vol: 0.6 },
  { f: "pop", t: T("отдушина"), vol: 0.5 },
  { f: "warn", t: T("угоришь."), vol: 0.5 },
  { f: "sweep", t: TT(5) + 0.1, vol: 0.5 },
  { f: "chime", t: TT(5) + 2.4, vol: 0.4 },
  { f: "whoosh", t: TT(6), vol: 0.5 },
  { f: "impact", t: TT(6) + 0.3, vol: 0.5 },
  { f: "ding", t: T("подпишись"), vol: 0.5 },
];
