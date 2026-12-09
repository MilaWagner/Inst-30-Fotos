import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { SceneStart } from "../../../kit/Ctx";
import { Figure, P, blend } from "../../../kit/Hero4";
import { FONT, clamp } from "../../../kit/Common";
import { ARTEM, Bubble, Closeup, Dust, Frame, Label, Lying, Meter, Phone, Stamp, TONE, Xray, ease, mk, usePop } from "../../../kit/Kit";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»"]/g, "");
export const T = (w: string, n = 0): number => {
  const k = WS.map((x, i) => (nm(x.w) === nm(w) ? i : -1)).filter((i) => i >= 0)[n] ?? -1;
  if (k < 0) throw new Error("word not found: " + w);
  return WS[k].s;
};
const FPS = 30;
const useAt = () => {
  const start = React.useContext(SceneStart) as number;
  return (sec: number) => Math.round(sec * FPS) - start;
};
export const KW: Record<string, string> = {
  паника: TONE.red, паникуй: TONE.red, огня: TONE.red, огонь: TONE.red, "не": TONE.red, надо: TONE.red, правило: TONE.yellow, номер: TONE.yellow, один: TONE.yellow, два: TONE.yellow, три: TONE.yellow,
  медленно: TONE.green, дыши: TONE.green, стучи: TONE.green, пауза: TONE.yellow, зажигалки: TONE.red, треснет: TONE.red, лопата: TONE.red, ответили: TONE.green, услышали: TONE.green, закопали: TONE.red, "112": TONE.blue, "сто": TONE.blue,
};

// ---------- общие декорации ----------
const Soil: React.FC<{ f: number; dark?: number }> = ({ f, dark = 0 }) => (
  <g>
    <defs>
      <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a2f1c" /><stop offset="1" stopColor="#24150c" /></linearGradient>
    </defs>
    <rect x={0} y={300} width={1080} height={960} fill="url(#soil)" />
    {Array.from({ length: 40 }, (_, i) => <ellipse key={i} cx={(i * 211) % 1080} cy={320 + ((i * 137) % 930)} rx={10 + (i % 5) * 5} ry={6 + (i % 3) * 3} fill={i % 3 ? "#5a3a24" : "#2c1a10"} opacity={0.7} />)}
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${120 + i * 300} 300 q ${20 + Math.sin(f / 30 + i) * 6} 120 -30 260`} stroke="#6a4a30" strokeWidth={5} fill="none" opacity={0.5} />)}
    {dark > 0 && <rect x={0} y={300} width={1080} height={960} fill="#000" opacity={dark} />}
  </g>
);
// гроб в разрезе: внутри x 90..990, y 740..920
const Coffin: React.FC<{ f: number; crack?: number; children?: React.ReactNode; lidShake?: number }> = ({ f, crack = 0, children, lidShake = 0 }) => (
  <g>
    <rect x={60} y={700} width={960} height={250} rx={14} fill="#6d4423" stroke="#2c1a0c" strokeWidth={8} />
    <rect x={92} y={742} width={896} height={176} rx={8} fill="#1a0f08" />
    {children}
    <g transform={`translate(0 ${lidShake})`}>
      <rect x={60} y={690} width={960} height={50} rx={10} fill="#85552c" stroke="#2c1a0c" strokeWidth={8} />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${130 + i * 160} 700 h 60`} stroke="#9a6a3c" strokeWidth={4} />)}
      {crack > 0 && <path d={`M 520 690 l 18 ${14 * crack} l -22 ${12 * crack} l 20 ${14 * crack}`} stroke="#0c0804" strokeWidth={6} fill="none" />}
    </g>
  </g>
);
// скелет подписи «внутри гроба» — фигура
const InCoffin: React.FC<{ f: number; emotion?: any; lid?: number; pose?: any }> = ({ f, emotion = "scared", lid = 0, pose }) => <Lying look={ARTEM} x={965} y={835} s={0.78} f={f} emotion={emotion} lid={lid} pose={pose} />;

const Cone: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 0.5 }) => (
  <g>
    <defs><radialGradient id="cone" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff3b0" stopOpacity={o} /><stop offset="1" stopColor="#fff3b0" stopOpacity={0} /></radialGradient></defs>
    <circle cx={x} cy={y} r={r} fill="url(#cone)" />
  </g>
);

// ---------- 1. лицо, глаза закрыты ----------
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const z = 5.4 + f * 0.004;
  return (
    <Frame t="+ 0 мин" title="АРТЁМ" sub="просыпается" tone="yellow" dot={0} bpm={93} label="пробуждение">
      <rect x={0} y={300} width={1080} height={950} fill="#0b0f18" />
      <Closeup look={ARTEM} cx={540} cy={770} size={z} emotion="calm" lid={1} f={f} />
    </Frame>
  );
};
// ---------- 2. глаза открываются ----------
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const lid = 1 - ease(f, at(T("открывает")) + 6, at(T("глаза")) + 14);
  const scared = f > at(T("глаза")) + 14;
  return (
    <Frame t="+ 1 мин" title="ГЛАЗА" sub="открываются" tone="yellow" dot={1} bpm={scared ? 118 : 96} label="сознание возвращается" panic={scared ? 0.4 : 0}>
      <rect x={0} y={300} width={1080} height={950} fill="#0b0f18" />
      <Closeup look={ARTEM} cx={540} cy={770} size={5.6} emotion={scared ? "scared" : "calm"} lid={lid} f={f} />
    </Frame>
  );
};
// ---------- 3. тесно, темно ----------
const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const wall = pop(at(T("Локти")));
  const dim = pop(at(T("Крышка", 1)) + 6);
  return (
    <Frame t="+ 3 мин" title="ТЕМНО" sub="пахнет сырой доской и землёй" tone="yellow" dot={2} bpm={118} label="тесное пространство" panic={0.3}>
      <Soil f={f} />
      <Coffin f={f}><InCoffin f={f} /></Coffin>
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={0.42} />
      {wall > 0 && (
        <g opacity={0.9 * wall}>
          <rect x={92} y={742} width={896} height={10} fill={TONE.yellow} opacity={0.5 + 0.4 * Math.sin(f / 4)} />
          <rect x={92} y={908} width={896} height={10} fill={TONE.yellow} opacity={0.5 + 0.4 * Math.sin(f / 4 + 1)} />
          <Label x={360} y={690} t="стенки" sc={wall} col={TONE.yellow} fs={44} />
        </g>
      )}
      {dim > 0 && (
        <g opacity={dim}>
          <path d="M 330 760 V 690" stroke={TONE.red} strokeWidth={5} /><path d="M 330 690 l -8 12 h 16 z" fill={TONE.red} />
          <Label x={330} y={640} t="10 см до лица" sc={dim} col={TONE.red} fs={44} />
        </g>
      )}
      <Dust f={f} x0={150} x1={950} y0={760} y1={900} n={10} col="#c8b090" speed={0.5} />
    </Frame>
  );
};
// ---------- 4. что помнит (воспоминание) ----------
const FRIEND = mk({ skin: "#e8b48c", skinD: "#c98f68", hair: "#3a2a1c", top: "#d94f8a", pants: "#333", style: "bald", bigEars: true, beard: true });
const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const gl = pop(at(T("чужой")));
  return (
    <Frame t="+ 5 мин" title="ПАМЯТЬ" sub="последнее, что он помнит" tone="blue" dot={3} bpm={96} label="воспоминание">
      <rect x={0} y={300} width={1080} height={950} fill="#2a2038" />
      <rect x={0} y={300} width={1080} height={950} fill="#ffb86b" opacity={0.12} />
      {/* шарики и гирлянда */}
      {[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`M ${120 + i * 210} 330 Q ${210 + i * 210} 380 ${300 + i * 210} 330`} stroke="#ffd23f" strokeWidth={5} fill="none" /><circle cx={225 + i * 210} cy={372} r={14} fill={["#ff4d5a", "#4ea8ff", "#3ddc84", "#ffd23f", "#d94f8a"][i]} /></g>)}
      {/* торт со свечами */}
      <g transform="translate(250 1040)">
        <rect x={-160} y={-20} width={320} height={110} rx={20} fill="#f6d2b0" stroke="#7a4a2a" strokeWidth={6} />
        <rect x={-160} y={-60} width={320} height={60} rx={26} fill="#ff8fb0" stroke="#7a4a2a" strokeWidth={6} />
        {[-90, -30, 30, 90].map((x, i) => <g key={i}><rect x={x - 7} y={-120} width={14} height={60} fill="#4ea8ff" /><path d={`M ${x} ${-150 + Math.sin(f / 3 + i) * 3} q 14 24 0 34 q -14 -10 0 -34 z`} fill="#ffb02e" /></g>)}
      </g>
      {/* друг с рожей и стакан */}
      <Closeup look={{ ...FRIEND }} cx={700} cy={760} size={3.4} emotion="happy" f={f} />
      <path d="M 560 560 L 640 470 L 720 560 Z" fill="#4ea8ff" stroke="#fff" strokeWidth={5} />
      <circle cx={640} cy={466} r={16} fill="#ffd23f" />
      <g transform={`translate(${860 - gl * 260} 930) rotate(${-12 * gl})`}>
        <path d="M -50 -110 L 50 -110 L 38 60 Q 0 78 -38 60 Z" fill="#9cf0b0" fillOpacity={0.35} stroke="#fff" strokeWidth={6} />
        <path d="M -44 -50 L 44 -50 L 36 56 Q 0 72 -36 56 Z" fill="#7dff9a" opacity={0.7} />
        {gl > 0.6 && [0, 1, 2].map((i) => <circle key={i} cx={-18 + i * 18} cy={-50 - ((f * 1.5 + i * 18) % 40)} r={6} fill="#c8ffd8" opacity={0.7} />)}
      </g>
      {/* блёклый «флэшбэк» */}
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={0.18} />
      <Label x={540} y={1180} t="«чужой стакан»" sc={gl} col={TONE.yellow} fs={56} />
    </Frame>
  );
};
// ---------- 5. первый порыв ----------
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const hit = Math.max(0, Math.sin(f * 0.9));
  const no = pop(at(T("надо")) - 4);
  const punch = { aR: 70 + hit * 28, eR: 70 - hit * 40, aL: 30, eL: 0, head: 0 };
  return (
    <Frame t="+ 7 мин" title="ПЕРВЫЙ ПОРЫВ" sub="кричать и бить кулаками" tone="red" dot={3} bpm={132} label="паника" panic={1}>
      <Soil f={f} />
      <Coffin f={f} lidShake={hit * 4}><InCoffin f={f} emotion="shock" pose={punch} /></Coffin>
      <Dust f={f} x0={150} x1={950} y0={720} y1={900} n={26} col="#c8a070" speed={2.2} />
      {[0, 1, 2].map((i) => <circle key={i} cx={560} cy={715} r={30 + ((f * 3 + i * 26) % 80)} fill="none" stroke={TONE.red} strokeWidth={5} opacity={0.7 - ((f * 3 + i * 26) % 80) / 120} />)}
      <Bubble x={300} y={560} t="ААА!" sc={Math.min(1, hit + 0.4)} tail={40} col="#ffdde0" fs={72} />
      <Stamp x={540} y={1060} t="НЕ НАДО" col={TONE.red} sc={no} rot={-6} fs={130} />
    </Frame>
  );
};
// ---------- 6. сколько воздуха ----------
const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const a = ease(f, at(T("полтора")) - 10, at(T("медленно")) + 10);
  const b = ease(f, at(T("минут")) - 6, at(T("запаниковать")) + 18);
  const left1 = 1 - a * 0.0; // полная шкала = 90 мин
  const left2 = 1 - b * 0.78; // паника: 20/90 ≈ 0.22
  return (
    <Frame t="+ 9 мин" title="ВОЗДУХ" sub="сколько его осталось" tone="blue" dot={3} bpm={104} label="кислород в ящике">
      <rect x={0} y={300} width={1080} height={950} fill="#0a1222" />
      <Meter x={90} y={560} w={900} v={left1} col={TONE.green} label="дышит медленно" right={a > 0.5 ? "≈ 90 мин" : ""} />
      <g opacity={Math.min(1, a * 4)}><Label x={540} y={650} t="полтора часа" col={TONE.green} fs={64} sc={Math.min(1, a * 3)} /></g>
      <Meter x={90} y={860} w={900} v={left2} col={TONE.red} label="паникует" right={b > 0.5 ? "≈ 20 мин" : ""} />
      <g opacity={Math.min(1, b * 4)}><Label x={540} y={950} t="двадцать минут" col={TONE.red} fs={64} sc={Math.min(1, b * 3)} /></g>
      {/* кислородные пузырьки */}
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={80 + ((i * 197) % 920)} cy={1230 - ((f * (0.6 + (i % 4) * 0.3) + i * 60) % 900)} r={6 + (i % 3) * 3} fill="#7fd1ff" opacity={0.35} />)}
    </Frame>
  );
};
// ---------- 7. правило 1: дыши медленно ----------
const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const cyc = ((f - at(T("Вдох"))) / FPS) % 8; // 4+4
  const inhale = f < at(T("Вдох")) ? 0.5 : cyc < 4 ? cyc / 4 : 1 - (cyc - 4) / 4;
  const phase = f < at(T("Вдох")) ? "" : cyc < 4 ? "ВДОХ 4" : "ВЫДОХ 4";
  return (
    <Frame t="+ 12 мин" title="ПРАВИЛО 1" sub="дыши медленно" tone="green" dot={4} bpm={64} label="ровное дыхание">
      <rect x={0} y={300} width={1080} height={950} fill="#06141a" />
      <Xray cx={540} cy={820} s={0.8} f={f} breathe={inhale * 2 - 1} bpm={64} tint="#3ddc84" />
      <g transform="translate(860 560)">
        <circle r={110} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={14} />
        <circle r={110} fill="none" stroke={TONE.green} strokeWidth={14} strokeDasharray={`${(cyc / 8) * 691} 691`} transform="rotate(-90)" strokeLinecap="round" />
        <text textAnchor="middle" y={14} fontFamily={FONT} fontSize={40} fill="#fff">{phase}</text>
      </g>
    </Frame>
  );
};
// ---------- 8. никакой зажигалки ----------
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const eat = ease(f, at(T("съест")) - 4, at(T("чем")) + 10);
  const fl = 1 + Math.sin(f / 2.5) * 0.12;
  const pop = usePop();
  const x = pop(at(T("Никакой")) + 8);
  return (
    <Frame t="+ 14 мин" title="БЕЗ ОГНЯ" sub="пламя съедает воздух" tone="red" dot={4} bpm={104} label="кислород горит" panic={0.5}>
      <rect x={0} y={300} width={1080} height={950} fill="#14090a" />
      {/* зажигалка */}
      <g transform="translate(540 960)">
        <rect x={-90} y={-250} width={180} height={300} rx={26} fill="#2d6fd8" stroke="#10285a" strokeWidth={8} />
        <rect x={-90} y={-260} width={180} height={70} rx={20} fill="#c9ced8" stroke="#6a7080" strokeWidth={6} />
        <g transform={`translate(0 -290) scale(${fl})`}>
          <path d="M 0 -170 Q 80 -80 50 0 Q 30 40 0 40 Q -30 40 -50 0 Q -80 -80 0 -170 Z" fill="#ff8a1e" />
          <path d="M 0 -110 Q 44 -50 26 0 Q 14 24 0 24 Q -14 24 -26 0 Q -44 -50 0 -110 Z" fill="#ffd23f" />
        </g>
      </g>
      {/* пузырьки O2 втягиваются в пламя */}
      {Array.from({ length: 14 }, (_, i) => {
        const k = ((f * 0.02 + i * 0.07) % 1);
        const ang = i * 0.9;
        return <circle key={i} cx={540 + Math.cos(ang) * 380 * (1 - k)} cy={700 + Math.sin(ang) * 220 * (1 - k)} r={9 * (1 - k * 0.6)} fill="#7fd1ff" opacity={0.8} />;
      })}
      <Meter x={90} y={1130} w={900} v={1 - eat * 0.7} col={TONE.blue} label="воздух" right={`${Math.round((1 - eat * 0.7) * 100)}%`} />
      <g opacity={x}><circle cx={540} cy={760} r={250} fill="none" stroke={TONE.red} strokeWidth={26} /><path d="M 360 580 L 720 940" stroke={TONE.red} strokeWidth={26} strokeLinecap="round" /></g>
    </Frame>
  );
};
// ---------- 9. правило 2: не толкай ----------
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const wt = pop(at(T("Сверху")));
  return (
    <Frame t="+ 18 мин" title="ПРАВИЛО 2" sub="не толкай крышку руками" tone="yellow" dot={4} bpm={112} label="давление сверху" panic={0.4}>
      <Soil f={f} dark={0.15} />
      <Coffin f={f} lidShake={Math.sin(f * 0.8) * 1.5}><InCoffin f={f} emotion="scared" pose={{ aR: 70, eR: 20 }} /></Coffin>
      {/* стрелки давления */}
      {[160, 330, 500, 670, 840].map((x, i) => (
        <g key={i} opacity={wt} transform={`translate(${x} ${430 + Math.sin(f / 6 + i) * 8})`}>
          <path d="M 0 0 V 170" stroke={TONE.red} strokeWidth={14} strokeLinecap="round" /><path d="M -34 140 L 0 190 L 34 140 Z" fill={TONE.red} />
        </g>
      ))}
      <Label x={540} y={400} t="сотни килограммов земли" sc={wt} col={TONE.red} fs={54} />
      <g opacity={ease(f, at(T("руками")) - 2, at(T("руками")) + 8)}>
        <circle cx={560} cy={1050} r={110} fill="none" stroke={TONE.red} strokeWidth={18} /><path d="M 482 972 L 638 1128" stroke={TONE.red} strokeWidth={18} strokeLinecap="round" />
        <Label x={560} y={1010} t="руками" col="#fff" fs={42} />
      </g>
    </Frame>
  );
};
// ---------- 10. доска треснет ----------
const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const crack = ease(f, at(T("треснет")) - 4, at(T("треснет")) + 10);
  const dirt = ease(f, at(T("засыплет")) - 6, at(T("засыплет")) + 10);
  return (
    <Frame t="+ 22 мин" title="ДОСКА ТРЕСНЕТ" sub="земля засыплет лицо" tone="red" dot={5} bpm={126} label="угроза" panic={0.8}>
      <Soil f={f} dark={0.2} />
      <Coffin f={f} crack={crack} lidShake={crack > 0 && crack < 1 ? Math.sin(f * 2) * 4 : 0}><InCoffin f={f} emotion="shock" /></Coffin>
      {dirt > 0 && <Dust f={f} x0={400} x1={620} y0={740} y1={890} n={26} col="#7a5230" speed={3} />}
      {dirt > 0 && Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={300 + i * 22 + ((i * 17) % 10)} cy={900 - dirt * 30 * (1 + (i % 3))} rx={18} ry={10} fill="#5a3a24" />)}
      <g opacity={crack}><path d="M 520 690 l 18 14 l -22 12 l 20 14" stroke="#ffd23f" strokeWidth={4} fill="none" /></g>
    </Frame>
  );
};
// ---------- 11. футболка на лицо ----------
const S11: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const up = ease(f, at(T("Стяни")) - 2, at(T("нос")) + 8);
  return (
    <Frame t="+ 24 мин" title="ФУТБОЛКА НА ЛИЦО" sub="чтобы было чем дышать" tone="green" dot={5} bpm={96} label="защита дыхания">
      <rect x={0} y={300} width={1080} height={950} fill="#0b0f18" />
      <Closeup look={ARTEM} cx={540} cy={760} size={5.2} emotion="determined" f={f} />
      {/* ткань */}
      <g transform={`translate(0 ${(1 - up) * 700})`}>
        <path d="M 150 1000 Q 160 860 330 840 Q 540 800 750 840 Q 920 860 930 1000 L 930 1300 L 150 1300 Z" fill="#f2b632" stroke="#9a6a10" strokeWidth={8} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${240 + i * 140} 860 Q ${250 + i * 140} 1000 ${230 + i * 140} 1250`} stroke="#c78a14" strokeWidth={6} fill="none" opacity={0.6} />)}
      </g>
      <Dust f={f} x0={200} x1={880} y0={320} y1={900} n={40} col="#8a6a48" speed={1.6} />
    </Frame>
  );
};
// ---------- 12. правило 3: стучи ----------
const KNOCK_A = [64.5, 64.8, 65.1];
const KNOCK_B = [66.55, 66.85, 67.15];
export const KNOCKS = [...KNOCK_A, ...KNOCK_B];
const S12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const screamK = ease(f, 0, 30);
  const hits = KNOCKS.map((t) => f - at(t));
  const active = hits.some((h) => h >= 0 && h < 6);
  return (
    <Frame t="+ 30 мин" title="ПРАВИЛО 3" sub="стучи, а не кричи" tone="yellow" dot={5} bpm={108} label="сигнал наверх">
      <rect x={0} y={300} width={1080} height={950} fill="#0a1222" />
      {/* крик */}
      <g transform="translate(270 640)">
        <Label x={0} y={-150} t="крик" col={TONE.red} fs={56} />
        <circle r={40} fill={TONE.red} opacity={0.9} />
        {[0, 1].map((i) => <path key={i} d={`M ${60 + i * 36} -30 Q ${90 + i * 36} 0 ${60 + i * 36} 30`} stroke={TONE.red} strokeWidth={7} fill="none" opacity={0.7 - i * 0.3} />)}
        <text y={200} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="rgba(255,255,255,0.55)">гаснет в земле</text>
      </g>
      {/* стук */}
      <g transform="translate(750 640)">
        <Label x={0} y={-150} t="стук" col={TONE.green} fs={56} />
        <rect x={-50} y={-30} width={100} height={60} rx={10} fill="#85552c" stroke="#2c1a0c" strokeWidth={6} />
        {hits.map((h, i) => (h >= 0 && h < 36 ? <circle key={i} r={30 + h * 6.5} fill="none" stroke={TONE.green} strokeWidth={6} opacity={1 - h / 36} /> : null))}
        <text y={290} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="rgba(255,255,255,0.55)">слышно дальше</text>
      </g>
      {/* 3 – пауза – 3 */}
      <g transform="translate(540 1070)">
        {[-250, -190, -130].map((x, i) => <circle key={i} cx={x} r={22} fill={hits[i] >= 0 ? TONE.green : "rgba(255,255,255,0.2)"} />)}
        <text textAnchor="middle" y={12} fontFamily={FONT} fontSize={40} fill={TONE.yellow}>ПАУЗА</text>
        {[130, 190, 250].map((x, i) => <circle key={i} cx={x} r={22} fill={hits[i + 3] >= 0 ? TONE.green : "rgba(255,255,255,0.2)"} />)}
      </g>
      {active && <rect x={0} y={300} width={1080} height={950} fill="#fff" opacity={0.05} />}
    </Frame>
  );
};
// ---------- 13. карманы ----------
const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(at(T("Телефон"))), b = pop(at(T("полоска"))), c = pop(at(T("зажигалка")));
  return (
    <Frame t="+ 38 мин" title="ЧТО У НЕГО ЕСТЬ" sub="проверяет карманы" tone="blue" dot={6} bpm={100} label="ресурсы">
      <rect x={0} y={300} width={1080} height={950} fill="#0a1222" />
      <Xray cx={300} cy={800} s={0.78} f={f} bpm={100} tint="#4ea8ff" />
      {/* телефон 9% */}
      <g transform={`translate(780 480) scale(${a})`} opacity={Math.min(1, a * 2)}>
        <rect x={-120} y={-70} width={240} height={140} rx={22} fill="#12192a" stroke={TONE.blue} strokeWidth={5} />
        <text x={-96} y={-14} fontFamily={FONT} fontSize={34} fill="#fff">ТЕЛЕФОН</text>
        <rect x={-96} y={14} width={190} height={22} rx={8} fill="rgba(255,255,255,0.15)" /><rect x={-96} y={14} width={190 * 0.09} height={22} rx={8} fill={TONE.red} />
        <text x={96} y={-14} textAnchor="end" fontFamily={FONT} fontSize={30} fill={TONE.red}>9%</text>
      </g>
      <g transform={`translate(780 700) scale(${b})`} opacity={Math.min(1, b * 2)}>
        <rect x={-120} y={-70} width={240} height={140} rx={22} fill="#12192a" stroke={TONE.yellow} strokeWidth={5} />
        <text x={-96} y={-14} fontFamily={FONT} fontSize={34} fill="#fff">СВЯЗЬ</text>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-96 + i * 30} y={34 - i * 10} width={20} height={14 + i * 10} fill={i === 0 ? TONE.yellow : "rgba(255,255,255,0.2)"} />)}
        <text x={96} y={30} textAnchor="end" fontFamily={FONT} fontSize={28} fill={TONE.yellow}>1 полоска</text>
      </g>
      <g transform={`translate(780 920) scale(${c})`} opacity={Math.min(1, c * 2)}>
        <rect x={-120} y={-70} width={240} height={140} rx={22} fill="#12192a" stroke={TONE.red} strokeWidth={5} />
        <text x={-96} y={-14} fontFamily={FONT} fontSize={34} fill="#fff">ЗАЖИГАЛКА</text>
        <text x={-96} y={36} fontFamily={FONT} fontSize={28} fill={TONE.red}>трогать нельзя</text>
      </g>
    </Frame>
  );
};
// ---------- 14. фонарик, царапины ----------
const S14: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const scr = ease(f, at(T("царапины")) - 4, at(T("царапины")) + 30);
  const who = usePop()(at(T("Кто-то")));
  return (
    <Frame t="+ 40 мин" title="ФОНАРИК" sub="на минимум" tone="yellow" dot={6} bpm={110} label="поиск" panic={0.3}>
      <rect x={0} y={300} width={1080} height={950} fill="#05070a" />
      <defs><clipPath id="beam"><circle cx={540} cy={770} r={400} /></clipPath></defs>
      <g clipPath="url(#beam)">
        <rect x={100} y={370} width={880} height={800} fill="#6d4423" />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M 100 ${430 + i * 170} H 980`} stroke="#4a2c14" strokeWidth={8} />)}
        {/* царапины: пять штрихов и зачёркивание */}
        <g stroke="#e8d2b0" strokeWidth={6} strokeLinecap="round" opacity={scr}>
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${330 + (i % 6) * 60} ${600 + Math.floor(i / 6) * 150} l 10 ${90 + (i % 3) * 12}`} />)}
          <path d="M 320 640 l 340 40 M 320 790 l 340 30" />
        </g>
        <rect x={100} y={370} width={880} height={800} fill="#000" opacity={0.25} />
      </g>
      <circle cx={540} cy={770} r={400} fill="none" stroke="#fff3b0" strokeWidth={4} opacity={0.3} />
      <Stamp x={540} y={1130} t="КТО-ТО ЛЕЖАЛ ЗДЕСЬ" col={TONE.red} sc={who} fs={62} rot={-3} />
    </Frame>
  );
};
// ---------- 15. телефон: 112 ----------
const S15: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const d = at(T("112"));
  const fail = at(T("срывается"));
  const sent = at(T("уходит"));
  const digits = f >= d + 18 ? "112" : f >= d + 10 ? "11" : f >= d + 3 ? "1" : "";
  const failed = f >= fail;
  const msgK = ease(f, at(T("Меня")), at(T("Стучу")) + 10);
  const bat = f >= at(T("8%")) ? 8 : 9;
  return (
    <Frame t="+ 44 мин" title="СВЯЗЬ" sub="одна полоска" tone={failed ? "red" : "blue"} dot={6} bpm={118} label="вызов 112" panic={0.4}>
      <rect x={0} y={300} width={1080} height={950} fill="#0a1222" />
      <Phone x={540} y={780} s={1.25} battery={bat}>
        {!failed || f < sent - 10 ? (
          <g>
            <text y={-170} textAnchor="middle" fontFamily={FONT} fontSize={110} fill="#fff">{digits || "—"}</text>
            {!failed && f >= d + 22 && <text y={-70} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={TONE.green}>вызов…</text>}
            {failed && <text y={-70} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={TONE.red}>звонок сорван</text>}
            <circle cy={190} r={56} fill={failed ? TONE.red : TONE.green} />
          </g>
        ) : (
          <g>
            <rect x={-150} y={-230} width={300} height={90 + msgK * 40} rx={26} fill="#2d6fd8" />
            <text x={-126} y={-180} fontFamily={FONT} fontSize={30} fill="#fff">Меня закопали.</text>
            <text x={-126} y={-140} fontFamily={FONT} fontSize={30} fill="#fff" opacity={msgK}>Стучу.</text>
            <text x={150} y={-60} textAnchor="end" fontFamily={FONT} fontSize={26} fill={TONE.green} opacity={ease(f, sent + 30, sent + 40)}>✓ отправлено</text>
          </g>
        )}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-150 + i * 18} y={-298 + (3 - i) * 0} width={10} height={6 + i * 4} fill={i === 0 ? TONE.yellow : "rgba(255,255,255,0.2)"} transform="translate(110 20)" />)}
      </Phone>
    </Frame>
  );
};
// ---------- 16. воздух тяжелеет ----------
const S16: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const heat = ease(f, at(T("тяжёлым")) - 6, at(T("тёплым")) + 20);
  const half = usePop()(at(T("полчаса")) - 10);
  return (
    <Frame t="+ 52 мин" title="ВОЗДУХ ТЯЖЕЛЕЕТ" sub="пальцы немеют" tone="red" dot={6} bpm={128} label="гипоксия" panic={1}>
      <rect x={0} y={300} width={1080} height={950} fill="#1a0a0c" />
      <Closeup look={{ ...ARTEM }} cx={540} cy={800} size={4.6} emotion="scared" f={f} />
      <rect x={0} y={300} width={1080} height={950} fill="#ff2a2a" opacity={0.08 + heat * 0.16} />
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${200 + i * 170} ${1180} q 30 -60 0 -120 q -30 -60 0 -120`} stroke="#ff8a6a" strokeWidth={6} fill="none" opacity={0.25 * heat + 0.1} transform={`translate(0 ${-((f * 2 + i * 40) % 120)})`} />)}
      <Stamp x={540} y={1110} t="НАЙДУТ ЧЕРЕЗ 30 МИН" col={TONE.yellow} sc={half} fs={58} rot={0} />
    </Frame>
  );
};
// ---------- поверхность ----------
const WATCH = mk({ skin: "#d8a47c", skinD: "#b9845c", hair: "#d9d9d9", top: "#3f5a3a", topD: "#2c4028", pants: "#3a3f4a", style: "beanie", beard: true, bigEars: true, freckles: false });
const Surface: React.FC<{ f: number; children?: React.ReactNode; under?: React.ReactNode }> = ({ f, children, under }) => (
  <g>
    <rect x={0} y={300} width={1080} height={300} fill="#0d1428" />
    <circle cx={880} cy={400} r={50} fill="#e9eefc" opacity={0.9} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${90 + i * 280} 560 v -70 M ${60 + i * 280} 520 h 60`} stroke="#3a4560" strokeWidth={10} strokeLinecap="round" />)}
    <rect x={0} y={560} width={1080} height={50} fill="#1d3a22" />
    <rect x={0} y={610} width={1080} height={640} fill="#24150c" />
    {Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={(i * 211) % 1080} cy={640 + ((i * 137) % 580)} rx={14} ry={8} fill="#3a2414" />)}
    {under}
    {children}
  </g>
);
const MiniCoffin: React.FC<{ f: number; emotion?: any; lid?: number }> = ({ f, emotion = "scared", lid }) => (
  <g transform="translate(0 -170)">
    <rect x={130} y={940} width={820} height={190} rx={12} fill="#6d4423" stroke="#2c1a0c" strokeWidth={6} />
    <rect x={150} y={970} width={780} height={140} rx={8} fill="#1a0f08" />
    <Lying look={ARTEM} x={900} y={1040} s={0.56} f={f} emotion={emotion} lid={lid} />
    <rect x={130} y={930} width={820} height={34} rx={8} fill="#85552c" stroke="#2c1a0c" strokeWidth={6} />
  </g>
);
// ---------- 17. шаги наверху ----------
const S17: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const stop = at(T("остановился"));
  const x = interpolate(f, [at(T("Шаги")) - 20, stop], [-140, 520], clamp);
  const walking = f < stop;
  return (
    <Frame t="+ 55 мин" title="СВЕРХУ ШАГИ" sub="кто-то идёт над могилой" tone="blue" dot={7} bpm={118} label="над землёй" panic={0.5}>
      <Surface f={f} under={<MiniCoffin f={f} />}>
        <Figure look={WATCH} x={x} y={560} s={0.5} pose={walking ? P.walk(f, 1, 0.035 * 2.4, 0) : P.idle(f)} emotion="calm" f={f} fat={1.3} />
        {/* лопата на плече */}
        <g transform={`translate(${x + 60} ${560 - 330}) rotate(${walking ? Math.sin(f * 0.3) * 4 : 0 - 8})`}>
          <rect x={-5} y={-140} width={10} height={300} fill="#8a6a40" />
          <path d="M -30 160 L 30 160 L 20 230 L -20 230 Z" fill="#9aa4b4" stroke="#444c5a" strokeWidth={4} />
        </g>
        <Dust f={f} x0={x - 100} x1={x + 100} y0={540} y1={580} n={6} col="#6a5a3a" speed={2} />
      </Surface>
    </Frame>
  );
};
// ---------- 18. три удара под ногами ----------
const KN2 = [108.6, 108.9, 109.2, 110.7, 111.0, 111.3];
export const KNOCKS2 = [...KN2];
const S18: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const hits = KN2.map((t) => f - at(t));
  const surprised = f > at(KN2[0]) + 4;
  return (
    <Frame t="+ 55 мин" title="ТРИ УДАРА" sub="пауза, три удара" tone="yellow" dot={7} bpm={124} label="сигнал" panic={0.6}>
      <Surface f={f} under={<MiniCoffin f={f} emotion="shock" />}>
        <Figure look={WATCH} x={520} y={560} s={0.5} pose={surprised ? { ...P.shock(f), head: 6 } : P.idle(f)} emotion={surprised ? "shock" : "calm"} f={f} fat={1.3} />
        {hits.map((h, i) => (h >= 0 && h < 30 ? <circle key={i} cx={560} cy={780} r={20 + h * 8} fill="none" stroke={TONE.yellow} strokeWidth={6} opacity={1 - h / 30} /> : null))}
        {surprised && <Label x={520} y={190 + 330} t="?!" col={TONE.yellow} sc={usePop()(at(KN2[0]) + 4)} fs={110} />}
      </Surface>
    </Frame>
  );
};
// ---------- 19. рожа смотрителя ----------
const S19: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const tilt = ease(f, 0, 20, 0, 14);
  const pose = { ...P.idle(f), head: tilt };
  return (
    <Frame t="+ 56 мин" title="ЕГО СЛЫШАТ" sub="смотритель прислушивается" tone="green" dot={7} bpm={110} label="над землёй">
      <rect x={0} y={300} width={1080} height={950} fill="#0d1428" />
      <circle cx={880} cy={420} r={60} fill="#e9eefc" opacity={0.85} />
      <Closeup look={WATCH} cx={540} cy={800} size={5.0} emotion="shock" pose={pose} f={f} />
      <Label x={880} y={1130} t="тук-тук?" sc={usePop()(at(T("услышали")))} col={TONE.green} fs={64} />
    </Frame>
  );
};
// ---------- 20. ответил ----------
const KN3 = [117.9, 118.2, 118.5, 119.9, 120.2, 120.5];
export const KNOCKS3 = [...KN3];
const S20: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const hits = KN3.map((t) => f - at(t));
  const down = hits.some((h) => h >= 0 && h < 6);
  const pose = { ...P.idle(f), aR: down ? 40 : 70, eR: 20, lean: down ? 5 : 0 };
  return (
    <Frame t="+ 57 мин" title="ОТВЕТИЛИ" sub="три удара в ответ" tone="green" dot={7} bpm={92} label="контакт">
      <Surface f={f} under={<MiniCoffin f={f} emotion="happy" />}>
        <Figure look={WATCH} x={520} y={560} s={0.5} pose={pose} emotion="calm" f={f} fat={1.3} />
        {hits.map((h, i) => (h >= 0 && h < 30 ? <circle key={i} cx={560} cy={780} r={20 + h * 8} fill="none" stroke={TONE.green} strokeWidth={6} opacity={1 - h / 30} /> : null))}
      </Surface>
    </Frame>
  );
};
// ---------- 21. лопата ----------
const S21: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const t0 = at(T("лопата"));
  const dumps = ease(f, t0, t0 + 70);
  const fade = ease(f, t0 + 40, t0 + 100);
  return (
    <Frame t="+ 58 мин" title="А ПОТОМ…" sub="лопата снова начинает" tone="red" dot={7} bpm={40} label="сигнал потерян" flat={f > t0 + 50}>
      <Surface f={f} under={<MiniCoffin f={f} emotion="shock" />}>
        <Figure look={WATCH} x={520} y={560} s={0.5} pose={{ ...P.idle(f), aR: 60 + Math.sin(f * 0.25) * 40, eR: 30 }} emotion="calm" f={f} fat={1.3} />
        {Array.from({ length: 14 }, (_, i) => {
          const k = ((dumps * 1.3 + i * 0.08) % 1);
          return <ellipse key={i} cx={560 + (i % 5) * 30 - 60} cy={600 + k * 300} rx={14} ry={9} fill="#3a2414" opacity={dumps > 0 ? 1 - k * 0.4 : 0} />;
        })}
      </Surface>
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={fade} />
    </Frame>
  );
};

export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Артём") }, { C: S3, t: T("Темно") }, { C: S4, t: T("Последнее") }, { C: S5, t: T("Первый") }, { C: S6, t: T("Теперь") },
  { C: S7, t: T("Правило") }, { C: S8, t: T("Никакой") }, { C: S9, t: T("Правило", 1) }, { C: S10, t: T("доска") }, { C: S11, t: T("Стяни") }, { C: S12, t: T("Правило", 2) },
  { C: S13, t: T("шарит") }, { C: S14, t: T("включает") }, { C: S15, t: T("набирает") }, { C: S16, t: T("Пальцы") }, { C: S17, t: T("Сверху", 1) }, { C: S18, t: T("стучит") },
  { C: S19, t: T("Была") }, { C: S20, t: T("ответили") }, { C: S21, t: T("потом") },
];

type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  ...KNOCKS.map((t) => ({ f: "impactWood_heavy_000", t, vol: 0.9 })),
  ...KNOCKS2.map((t) => ({ f: "impactWood_heavy_000", t, vol: 0.8 })),
  ...KNOCKS3.map((t) => ({ f: "impactWood_medium_001", t, vol: 0.7 })),
  { f: "riser", t: 0.0, vol: 0.35 },
  { f: "pop", t: 8.9, vol: 0.4 },
  { f: "rustle", t: 14.4, vol: 0.5 },
  { f: "impactWood_heavy_002", t: 22.9, vol: 0.7 },
  { f: "impactWood_heavy_002", t: 23.6, vol: 0.7 },
  { f: "impactWood_heavy_002", t: 24.3, vol: 0.7 },
  { f: "thud", t: 27.6, vol: 0.8 },
  { f: "click", t: 42.2, vol: 0.5 },
  { f: "crack", t: 53.4, vol: 0.9 },
  { f: "crumble", t: 54.4, vol: 0.7 },
  { f: "scratch", t: 82.6, vol: 0.6 },
  { f: "click", t: 86.7, vol: 0.5 }, { f: "click", t: 86.95, vol: 0.5 }, { f: "click", t: 87.15, vol: 0.5 },
  { f: "error", t: 88.2, vol: 0.5 },
  { f: "notify", t: 93.0, vol: 0.5 },
  { f: "footstep_wood_001", t: 102.2, vol: 0.5 }, { f: "footstep_wood_002", t: 102.8, vol: 0.5 }, { f: "footstep_wood_001", t: 103.4, vol: 0.5 },
  { f: "footstep_wood_002", t: 104.0, vol: 0.5 }, { f: "footstep_wood_001", t: 104.6, vol: 0.5 }, { f: "footstep_wood_002", t: 105.2, vol: 0.5 }, { f: "footstep_wood_001", t: 105.8, vol: 0.5 },
  { f: "crumble", t: 121.2, vol: 0.7 }, { f: "crumble", t: 122.0, vol: 0.7 }, { f: "thud", t: 122.8, vol: 0.8 },
];
