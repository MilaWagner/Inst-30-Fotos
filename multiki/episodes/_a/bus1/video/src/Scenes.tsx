import React from "react";
import { useCurrentFrame } from "remotion";
import { SceneStart } from "../../../kit/Ctx";
import { Figure, P } from "../../../kit/Hero4";
import { FONT } from "../../../kit/Common";
import { Bubble, Closeup, Frame, Label, Stamp, TONE, ease, mk, usePop } from "../../../kit/Kit";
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
export const KW: Record<string, string> = { "Правило": TONE.yellow, "первое:": TONE.yellow, "второе:": TONE.yellow, "третье:": TONE.yellow, "четвёртое:": TONE.yellow, "пятое:": TONE.yellow, "метель": TONE.red, "метели": TONE.red, "нет": TONE.red, "сети": TONE.red, "холодно": TONE.red, "фары": TONE.green, "спасатели": TONE.green };

const LENA = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#c8602a", top: "#d8c8a0", topD: "#b8a880", pants: "#33405a", style: "short", freckles: true });
const STR1 = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#222", top: "#3a3a3a", pants: "#222", style: "cap", mustache: true, bigEars: true });
const STR2 = mk({ skin: "#d8a47c", skinD: "#b9845c", hair: "#222", top: "#6a2a2a", pants: "#222", style: "bald", beard: true });

// ---------- медведь ----------
const Bear: React.FC<{ x: number; y: number; s: number; f: number; gx?: number; mood?: "calm" | "angry" | "look"; rise?: number }> = ({ x, y, s, f, gx = 0, mood = "calm", rise = 0 }) => {
  const br = Math.sin(f / 12) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={200} ry={26} fill="#000" opacity={0.3} />
      {/* лапы сзади */}
      <ellipse cx={-110} cy={-30} rx={70} ry={60} fill="#4a2a14" /><ellipse cx={110} cy={-30} rx={70} ry={60} fill="#4a2a14" />
      {/* тело */}
      <ellipse cx={0} cy={-220 - rise * 60 + br} rx={200} ry={250 + rise * 40} fill="#6b3d1e" stroke="#2a160a" strokeWidth={8} />
      <ellipse cx={0} cy={-190 - rise * 60 + br} rx={120} ry={160} fill="#7d4a26" />
      {/* передние лапы */}
      <g transform={`rotate(${-rise * 50} -170 -300)`}><ellipse cx={-190} cy={-190 + br} rx={55} ry={130} fill="#5a3218" stroke="#2a160a" strokeWidth={6} />{[-24, 0, 24].map((d) => <path key={d} d={`M ${-190 + d} -66 l 0 30`} stroke="#eee" strokeWidth={9} strokeLinecap="round" />)}</g>
      <g transform={`rotate(${rise * 50} 170 -300)`}><ellipse cx={190} cy={-190 + br} rx={55} ry={130} fill="#5a3218" stroke="#2a160a" strokeWidth={6} />{[-24, 0, 24].map((d) => <path key={d} d={`M ${190 + d} -66 l 0 30`} stroke="#eee" strokeWidth={9} strokeLinecap="round" />)}</g>
      {/* голова */}
      <g transform={`translate(0 ${-470 - rise * 90 + br})`}>
        <circle cx={-95} cy={-70} r={40} fill="#5a3218" stroke="#2a160a" strokeWidth={6} /><circle cx={95} cy={-70} r={40} fill="#5a3218" stroke="#2a160a" strokeWidth={6} />
        <circle cx={0} cy={0} r={125} fill="#6b3d1e" stroke="#2a160a" strokeWidth={8} />
        <ellipse cx={0} cy={50} rx={68} ry={52} fill="#c8a070" stroke="#2a160a" strokeWidth={5} />
        <ellipse cx={0} cy={28} rx={26} ry={18} fill="#1a0f08" />
        <path d={mood === "angry" ? "M -34 82 Q 0 58 34 82" : "M -30 76 Q 0 96 30 76"} stroke="#2a160a" strokeWidth={6} fill="none" />
        {mood === "angry" && [-22, 0, 22].map((d) => <path key={d} d={`M ${d} 78 l 4 16 l 6 -16`} fill="#fff" />)}
        {[-52, 52].map((ex, i) => (
          <g key={i}><ellipse cx={ex} cy={-24} rx={30} ry={mood === "look" ? 28 : 22} fill="#fff" stroke="#2a160a" strokeWidth={5} /><circle cx={ex + gx * 12} cy={-22} r={12} fill="#1a0f08" /><circle cx={ex + gx * 12 - 3} cy={-26} r={3.5} fill="#fff" />
            <path d={`M ${ex - 34} ${-56 + (mood === "angry" ? (i ? -14 : 14) * -1 : 0) * -1} L ${ex + 34} ${-56 + (mood === "angry" ? (i ? 14 : -14) : 0)}`} stroke="#2a160a" strokeWidth={9} strokeLinecap="round" /></g>
        ))}
      </g>
    </g>
  );
};
const Tree: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = "#1d4a2e" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-14} y={-60} width={28} height={80} fill="#3a2414" />{[0, 1, 2].map((i) => <path key={i} d={`M ${-110 + i * 18} ${-50 - i * 120} L 0 ${-190 - i * 120} L ${110 - i * 18} ${-50 - i * 120} Z`} fill={col} stroke="#0a1a10" strokeWidth={5} />)}</g>
);
const Forest: React.FC<{ f: number; col?: string; sky?: string }> = ({ f, col = "#1d4a2e", sky = "#2a3a6a" }) => (
  <g>
    <rect x={0} y={300} width={1080} height={950} fill={sky} /><circle cx={880} cy={430} r={50} fill="#eef2ff" opacity={0.9} />
    {[80, 260, 440, 640, 820, 1000].map((x, i) => <Tree key={i} x={x} y={820 + (i % 2) * 20} s={0.7 + (i % 3) * 0.1} col="#16352a" />)}
    <rect x={0} y={800} width={1080} height={450} fill="#1c3a22" />
    {Array.from({ length: 24 }, (_, i) => <ellipse key={i} cx={(i * 173) % 1080} cy={840 + ((i * 89) % 380)} rx={20} ry={7} fill="#27502e" opacity={0.7} />)}
    {[160, 560, 920].map((x, i) => <Tree key={i} x={x} y={1010 + i * 20} s={1.0 + i * 0.1} col={col} />)}
  </g>
);

const Fire: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={260} cy={-40} fill="#ff9a2a" opacity={0.12 + 0.04 * Math.sin(f / 5)} />
    <path d={`M -40 0 Q ${-30 + Math.sin(f / 3) * 8} -90 0 -${150 + Math.sin(f / 4) * 20} Q ${30 + Math.sin(f / 3) * 8} -90 40 0 Z`} fill="#ff7a1a" /><path d="M -20 0 Q 0 -80 20 0 Z" fill="#ffd86a" />
    <path d="M -70 10 L 60 -10 M -60 -10 L 70 10" stroke="#3a2414" strokeWidth={16} strokeLinecap="round" />
  </g>
);

const Night: React.FC<{ f: number; dim?: number; children?: React.ReactNode }> = ({ f, dim = 0.35, children }) => (
  <g><Forest f={f} sky="#0a1030" col="#0e2a1c" /><rect x={0} y={300} width={1080} height={950} fill="#000" opacity={dim} />{children}</g>
);
const Eyes: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <g opacity={o}><ellipse cx={x} cy={y} rx={18} ry={11} fill="#ff4d5a" /><ellipse cx={x + 64} cy={y} rx={18} ry={11} fill="#ff4d5a" /></g>
);

const Car: React.FC<{ x: number; y: number; s?: number; lights?: boolean }> = ({ x, y, s = 1, lights = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {lights && <path d="M 100 -30 L 520 -120 L 520 60 Z" fill="#fff6c0" opacity={0.25} />}
    <rect x={-120} y={-80} width={240} height={80} rx={20} fill="#2a2a34" /><rect x={-70} y={-130} width={140} height={60} rx={16} fill="#3a3a48" />
    <circle cx={-85} cy={0} r={28} fill="#111" /><circle cx={85} cy={0} r={28} fill="#111" /><circle cx={110} cy={-40} r={14} fill={lights ? "#fff6c0" : "#555"} />
  </g>
);
const Stream: React.FC<{ f: number }> = ({ f }) => (
  <g><rect x={0} y={1000} width={1080} height={250} fill="#1a4a6a" />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M ${(i * 130 + f * 4) % 1180 - 60} ${1040 + (i % 4) * 50} q 30 -14 60 0`} stroke="#8fd0f0" strokeWidth={5} fill="none" opacity={0.7} />)}</g>
);





const DIMA = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#6a3a20", top: "#8e44ad", topD: "#6c3483", pants: "#2d3552", style: "cap" });





const ART = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#3a2a1a", top: "#c0602a", topD: "#9a4a1c", pants: "#2d3552", style: "short" });
const Flames: React.FC<{ f: number; k?: number; y?: number }> = ({ f, k = 1, y = 760 }) => (
  <g>{Array.from({ length: 12 }, (_, i) => { const x = i * 100 - 10; const h = (150 + (i * 53) % 110 + Math.sin(f / 3 + i) * 26) * k; return (
    <g key={i}><path d={`M ${x - 60} ${y + 60} Q ${x - 20} ${y - h * 0.5} ${x + 10} ${y - h} Q ${x + 40} ${y - h * 0.4} ${x + 70} ${y + 60} Z`} fill="#ff5a10" opacity={0.92} /><path d={`M ${x - 30} ${y + 60} Q ${x} ${y - h * 0.4} ${x + 10} ${y - h * 0.6} Q ${x + 30} ${y - h * 0.3} ${x + 50} ${y + 60} Z`} fill="#ffc83a" /></g>); })}
  </g>
);
const Burn: React.FC<{ f: number; k?: number; smoke?: number; children?: React.ReactNode }> = ({ f, k = 1, smoke = 0.3, children }) => (
  <g><Forest f={f} sky="#4a1a10" col="#1a2a16" /><Flames f={f} k={k} />
    <rect x={0} y={300} width={1080} height={950} fill="#ff6a10" opacity={0.12 + 0.05 * Math.sin(f / 4)} />
    {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={(i * 190 + f * 2) % 1180 - 50} cy={380 + (i % 3) * 70} rx={200} ry={70} fill="#222" opacity={smoke} />)}
    {children}</g>
);
const Arrow: React.FC<{ x: number; y: number; r?: number; c?: string; s?: number }> = ({ x, y, r = 0, c = "#fff", s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M -120 -16 L 40 -16 L 40 -50 L 130 0 L 40 50 L 40 16 L -120 16 Z" fill={c} stroke="#000" strokeWidth={5} /></g>
);
const CTA: React.FC<{ at: number }> = ({ at }) => { const c = usePop()(Math.max(0, at - 2)); return <Stamp x={540} y={1345} t="ПОДПИШИСЬ — ЗАВТРА НОВАЯ ИСТОРИЯ" col={TONE.yellow} sc={c} rot={-2} fs={50} />; };
const Brook: React.FC<{ f: number; y?: number }> = ({ f, y = 1050 }) => (
  <g><rect x={0} y={y} width={1080} height={170} fill="#2a78a8" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${(i * 140 + f * 3) % 1180 - 60} ${y + 30 + (i % 3) * 45} q 30 -12 60 0`} stroke="#bfe8ff" strokeWidth={5} fill="none" />)}</g>
);

const LENA2 = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#a8402a", top: "#c0392b", topD: "#962d22", pants: "#2d3552", style: "bun" });
const KATYA = mk({ skin: "#f4d0b4", skinD: "#d8a888", hair: "#e8c880", top: "#5a7ab0", topD: "#46628e", pants: "#2d3552", style: "long" });
const ARTEM = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#3a2a1a", top: "#2e8b57", topD: "#226a42", pants: "#222", style: "short" });
const SERGEY = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#777", top: "#556b2f", topD: "#445624", pants: "#222", style: "cap", mustache: true });
const MARINA = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#6a3a20", top: "#7a4a9a", topD: "#5e387a", pants: "#2d3552", style: "bun" });
const Snow: React.FC<{ f: number; k?: number }> = ({ f, k = 1 }) => (
  <g>{Array.from({ length: Math.round(60 * k) }, (_, i) => <circle key={i} cx={(i * 97 + f * (3 + (i % 5)) * k) % 1100 - 10} cy={300 + ((i * 131 + f * (6 + (i % 4)) * k) % 950)} r={3 + (i % 3)} fill="#fff" opacity={0.85} />)}</g>
);
const BusShape: React.FC<{ x: number; y: number; s?: number; snow?: number }> = ({ x, y, s = 1, snow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-260} y={-190} width={520} height={160} rx={26} fill="#f2b705" stroke="#5a4600" strokeWidth={6} />
    {[-210, -140, -70, 0, 70, 140].map((wx) => <rect key={wx} x={wx} y={-170} width={52} height={60} rx={8} fill="#cfe8f5" />)}
    <rect x={190} y={-170} width={52} height={110} rx={8} fill="#cfe8f5" /><rect x={-260} y={-90} width={520} height={14} fill="#222" />
    <circle cx={-150} cy={-24} r={36} fill="#111" /><circle cx={150} cy={-24} r={36} fill="#111" />
    {snow > 0 && <path d={`M -260 -190 Q -130 ${-230 - snow * 60} 0 -190 T 260 -190 Z`} fill="#fff" />}
  </g>
);
const BusOut: React.FC<{ f: number; storm: number; dark: number; snow: number; children?: React.ReactNode }> = ({ f, storm, dark, snow, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill={`rgb(${200 - dark * 170},${215 - dark * 180},${230 - dark * 170})`} />
    <path d="M 0 700 L 300 520 L 520 680 L 800 480 L 1080 640 L 1080 1250 L 0 1250 Z" fill={`rgb(${235 - dark * 190},${240 - dark * 195},${250 - dark * 180})`} />
    <rect x={0} y={980} width={1080} height={270} fill={`rgb(${240 - dark * 200},${244 - dark * 205},${252 - dark * 190})`} />
    <BusShape x={540} y={1120} s={1.5} snow={snow} />
    {dark > 0.5 && <ellipse cx={540} cy={1000} rx={420} ry={120} fill="#ffe9a0" opacity={0.08} />}
    {children}<Snow f={f} k={storm} /></g>
);
const BusIn: React.FC<{ f: number; storm: number; dark: number; em: string; focus: number; children?: React.ReactNode }> = ({ f, storm, dark, em, focus, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill={`rgb(${70 - dark * 45},${60 - dark * 40},${50 - dark * 35})`} />
    {[0, 1, 2].map((i) => <g key={i}><rect x={40 + i * 340} y={350} width={300} height={260} rx={20} fill={`rgb(${190 - dark * 160},${205 - dark * 170},${225 - dark * 180})`} />{Array.from({ length: 14 }, (_, q) => <circle key={q} cx={70 + i * 340 + (q * 53 + f * (2 + (q % 3))) % 250} cy={370 + (q * 67 + f * (4 + (q % 3))) % 220} r={4} fill="#fff" />)}</g>)}
    <rect x={0} y={1000} width={1080} height={250} fill={`rgb(${50 - dark * 30},${40 - dark * 25},${34 - dark * 20})`} />
    <rect x={20} y={900} width={1040} height={150} rx={30} fill={`rgb(${90 - dark * 50},${60 - dark * 35},${40 - dark * 25})`} />
    <Figure look={SERGEY} x={170} y={1215} s={0.4} pose={P.idle(f)} emotion={focus === 0 ? (em as any) : "calm"} f={f} />
    <Figure look={LENA2} x={420} y={1215} s={0.4} pose={focus === 1 ? P.panic(f) : P.idle(f)} emotion={focus === 1 ? (em as any) : "calm"} f={f} />
    <Figure look={KATYA} x={650} y={1215} s={0.4} pose={P.idle(f)} emotion={focus === 2 ? (em as any) : "scared"} f={f} />
    <Figure look={ARTEM} x={880} y={1215} s={0.4} pose={P.idle(f)} emotion={focus === 3 ? (em as any) : "calm"} f={f} />
    {dark > 0.3 && <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={dark * 0.35} />}
    {children}</g>
);
const L1: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="АВТОБУС ЕДЕТ В МЕТЕЛЬ" sub="серия 1" tone="red" dot={0} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0} snow={0.3175438596491228} />
  </Frame>); };
const L2: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="КАНИКУЛЫ" sub="серия 1" tone="green" dot={1} bpm={110} label="снаружи" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0} snow={0.3350877192982456} />
  </Frame>); };
const L3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ВНУТРИ ТЕПЛО" sub="серия 1" tone="green" dot={2} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="calm" focus={3} />
  </Frame>); };
const L4: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ВОДИТЕЛЬ" sub="серия 1" tone="green" dot={3} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="calm" focus={0} />
  </Frame>); };
const L5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="УЧИТЕЛЬ" sub="серия 1" tone="green" dot={4} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="calm" focus={1} />
  </Frame>); };
const L6: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="СНЕГ ГУЩЕ" sub="серия 1" tone="red" dot={5} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0} snow={0.4052631578947368} />
  </Frame>); };
const L7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ВСЁ НОРМАЛЬНО" sub="серия 1" tone="green" dot={6} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="calm" focus={3} />
  </Frame>); };
const L8: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="ПЕРЕВАЛ" sub="серия 1" tone="red" dot={7} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0} snow={0.44035087719298244} />
  </Frame>); };
const L9: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ТИХО" sub="серия 1" tone="red" dot={0} bpm={135} label="в автобусе" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={0} em="scared" focus={1} />
  </Frame>); };
const L10: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="ДВИГАТЕЛЬ ЧИХНУЛ" sub="серия 1" tone="red" dot={1} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0} snow={0.47543859649122805} />
  </Frame>); };
const L11: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="СТОП" sub="серия 1" tone="red" dot={2} bpm={135} label="в автобусе" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={0} em="shock" focus={3} />
  </Frame>); };
const L12: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ЧТО СЛУЧИЛОСЬ" sub="серия 1" tone="red" dot={3} bpm={135} label="в автобусе" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={0} em="scared" focus={0} />
  </Frame>); };
const L13: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="НЕ ЗАВОДИТСЯ" sub="серия 1" tone="red" dot={4} bpm={135} label="в автобусе" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={0} em="scared" focus={1} />
  </Frame>); };
const L14: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="МЕТЕЛЬ УСИЛИВАЕТСЯ" sub="серия 1" tone="red" dot={5} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0} snow={0.5456140350877192} />
  </Frame>); };
const L15: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ТЕЛЕФОНЫ" sub="серия 1" tone="yellow" dot={6} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="determined" focus={3} />
  </Frame>); };
const L16: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="НЕТ СЕТИ" sub="серия 1" tone="red" dot={7} bpm={135} label="в автобусе" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={0} em="scared" focus={0} />
  </Frame>); };
const L17: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ПЕРВОЕ ПРАВИЛО" sub="серия 1" tone="green" dot={0} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="calm" focus={1} />
  </Frame>); };
const L18: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ПРАВИЛО 1" sub="серия 1" tone="yellow" dot={1} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="determined" focus={2} /><Stamp x={540} y={420} t="ПРАВИЛО 1" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L19: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ПОЧЕМУ" sub="серия 1" tone="green" dot={2} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="calm" focus={3} />
  </Frame>); };
const L20: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="БЕЛАЯ СТЕНА" sub="серия 1" tone="red" dot={3} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0} snow={0.6508771929824562} />
  </Frame>); };
const L21: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="СЧЁТ ДЕТЕЙ" sub="серия 1" tone="green" dot={4} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.15} em="calm" focus={1} />
  </Frame>); };
const L22: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ПРАВИЛО 2" sub="серия 1" tone="yellow" dot={5} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.15} em="determined" focus={2} /><Stamp x={540} y={420} t="ПРАВИЛО 2" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L23: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ТЕПЛО ВМЕСТЕ" sub="серия 1" tone="green" dot={6} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.15} em="calm" focus={3} />
  </Frame>); };
const L24: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="КУРТКИ И ПЛЕДЫ" sub="серия 1" tone="yellow" dot={7} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.15} em="determined" focus={0} />
  </Frame>); };
const L25: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ЛЕНА ПОМОГАЕТ" sub="серия 1" tone="green" dot={0} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.15} em="calm" focus={1} />
  </Frame>); };
const L26: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="КАТЯ" sub="серия 1" tone="green" dot={1} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.15} em="calm" focus={2} />
  </Frame>); };
const L27: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="СТЕМНЕЛО" sub="серия 1" tone="red" dot={2} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.15} snow={0.7736842105263158} />
  </Frame>); };
const L28: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ЕДА" sub="серия 1" tone="green" dot={3} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.15} em="calm" focus={0} />
  </Frame>); };
const L29: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ПРАВИЛО 3" sub="серия 1" tone="yellow" dot={4} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.15} em="determined" focus={1} /><Stamp x={540} y={420} t="ПРАВИЛО 3" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L30: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ДЕЛИМ" sub="серия 1" tone="green" dot={5} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.15} em="calm" focus={2} />
  </Frame>); };
const L31: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ТЕРПИМ" sub="серия 1" tone="green" dot={6} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.06} em="calm" focus={3} />
  </Frame>); };
const L32: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="СНЕГ НА КРЫШЕ" sub="серия 1" tone="red" dot={7} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.12} snow={0.8614035087719298} />
  </Frame>); };
const L33: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ВАЖНО" sub="серия 1" tone="yellow" dot={0} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.19} em="determined" focus={1} />
  </Frame>); };
const L34: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ПРАВИЛО 4" sub="серия 1" tone="yellow" dot={1} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.25} em="determined" focus={2} /><Stamp x={540} y={420} t="ПРАВИЛО 4" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L35: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="ВЫХОД" sub="серия 1" tone="red" dot={2} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.31} snow={0.9140350877192982} />
  </Frame>); };
const L36: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="ОДИН В МЕТЕЛИ" sub="серия 1" tone="red" dot={3} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.38} snow={0.9315789473684211} />
  </Frame>); };
const L37: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ЖДЁМ" sub="серия 1" tone="red" dot={4} bpm={135} label="в автобусе" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={0.44} em="scared" focus={1} />
  </Frame>); };
const L38: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="ТРУБА" sub="серия 1" tone="yellow" dot={5} bpm={110} label="снаружи" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.5} snow={0.9666666666666666} />
  </Frame>); };
const L39: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="ПУСТО" sub="серия 1" tone="green" dot={6} bpm={110} label="снаружи" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.56} snow={0.9842105263157894} />
  </Frame>); };
const L40: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ВЕРНУЛСЯ" sub="серия 1" tone="green" dot={7} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.62} em="calm" focus={0} />
  </Frame>); };
const L41: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ПРАВИЛО 5" sub="серия 1" tone="yellow" dot={0} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.69} em="determined" focus={1} /><Stamp x={540} y={420} t="ПРАВИЛО 5" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L42: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ГРАФИК" sub="серия 1" tone="green" dot={1} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.75} em="calm" focus={2} />
  </Frame>); };
const L43: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="НОЧЬ" sub="серия 1" tone="green" dot={2} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.81} em="calm" focus={3} />
  </Frame>); };
const L44: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ХОЛОД" sub="серия 1" tone="red" dot={3} bpm={135} label="в автобусе" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={0.88} em="scared" focus={0} />
  </Frame>); };
const L45: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ЛЕНА И ДИМА" sub="серия 1" tone="yellow" dot={4} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.94} em="determined" focus={1} />
  </Frame>); };
const L46: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ЗАРЯДКА" sub="серия 1" tone="green" dot={5} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={1} em="calm" focus={2} />
  </Frame>); };
const L47: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="СПЯТ ПО ОЧЕРЕДИ" sub="серия 1" tone="green" dot={6} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={1} em="calm" focus={3} />
  </Frame>); };
const L48: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="ТИШЕ" sub="серия 1" tone="green" dot={7} bpm={110} label="снаружи" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={1} snow={1.1421052631578947} />
  </Frame>); };
const L49: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ГОЛОС" sub="серия 1" tone="red" dot={0} bpm={135} label="в автобусе" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={1} em="shock" focus={1} />
  </Frame>); };
const L50: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="ЗВУК" sub="серия 1" tone="red" dot={1} bpm={135} label="в автобусе" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={1} em="shock" focus={2} />
  </Frame>); };
const L51: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="СВЕТ" sub="серия 1" tone="red" dot={2} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={1} snow={1.194736842105263} />
  </Frame>); };
const L52: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="ФАРЫ" sub="серия 1" tone="red" dot={3} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={1} snow={1.212280701754386} />
  </Frame>); };
const L53: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="СИГНАЛ" sub="серия 1" tone="yellow" dot={4} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={1} em="determined" focus={1} />
  </Frame>); };
const L54: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Салон" title="МАШЕМ" sub="серия 1" tone="green" dot={5} bpm={110} label="в автобусе" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={1} em="calm" focus={2} />
  </Frame>); };
const L55: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="СПАСАТЕЛИ" sub="серия 1" tone="red" dot={6} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={1} snow={1.2649122807017543} />
  </Frame>); };
const L56: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="СЕРИЯ ЗАКОНЧИЛАСЬ" sub="серия 1" tone="green" dot={7} bpm={110} label="снаружи" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={1} snow={1.2824561403508772} />
  </Frame>); };
const L57: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Перевал" title="ПОДПИШИСЬ" sub="серия 1" tone="yellow" dot={0} bpm={110} label="снаружи" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={1} snow={1.3} /><CTA at={at(315.07)} />
  </Frame>); };
export const ORDER = [
  { C: L1, t: 0 }, { C: L2, t: 5.726 }, { C: L3, t: 10.939 }, { C: L4, t: 17.35 }, { C: L5, t: 23.189 }, { C: L6, t: 28.951 }, { C: L7, t: 34.237 }, { C: L8, t: 39.282 }, { C: L9, t: 45.287 }, { C: L10, t: 51.114 }, { C: L11, t: 56.731 }, { C: L12, t: 65.083 }, { C: L13, t: 71.215 }, { C: L14, t: 75.564 }, { C: L15, t: 79.943 }, { C: L16, t: 84.535 }, { C: L17, t: 91.232 }, { C: L18, t: 97.712 }, { C: L19, t: 103.07 }, { C: L20, t: 109.347 }, { C: L21, t: 113.928 }, { C: L22, t: 120.219 }, { C: L23, t: 125.017 }, { C: L24, t: 129.96 }, { C: L25, t: 135.748 }, { C: L26, t: 140.321 }, { C: L27, t: 146.213 }, { C: L28, t: 151.24 }, { C: L29, t: 158.206 }, { C: L30, t: 163.41 }, { C: L31, t: 169.279 }, { C: L32, t: 175.851 }, { C: L33, t: 181.422 }, { C: L34, t: 187.252 }, { C: L35, t: 192.296 }, { C: L36, t: 198.106 }, { C: L37, t: 202.919 }, { C: L38, t: 209.06 }, { C: L39, t: 214.937 }, { C: L40, t: 220.635 }, { C: L41, t: 225.826 }, { C: L42, t: 230.821 }, { C: L43, t: 236.394 }, { C: L44, t: 241.684 }, { C: L45, t: 246.742 }, { C: L46, t: 253.706 }, { C: L47, t: 259.082 }, { C: L48, t: 264.964 }, { C: L49, t: 269.817 }, { C: L50, t: 275.37 }, { C: L51, t: 281.147 }, { C: L52, t: 285.491 }, { C: L53, t: 291.379 }, { C: L54, t: 295.555 }, { C: L55, t: 301.601 }, { C: L56, t: 307.506 }, { C: L57, t: 315.022 },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.05, vol: 0.4 }, { f: "crack", t: 29.0, vol: 0.5 }, { f: "crack", t: 51.16, vol: 0.5 }, { f: "pop", t: 97.76, vol: 0.5 }, { f: "crack", t: 109.4, vol: 0.5 }, { f: "pop", t: 120.27, vol: 0.5 }, { f: "pop", t: 158.26, vol: 0.5 }, { f: "pop", t: 187.3, vol: 0.5 }, { f: "crack", t: 192.35, vol: 0.5 }, { f: "pop", t: 225.88, vol: 0.5 }, { f: "crack", t: 285.54, vol: 0.5 }, { f: "crack", t: 301.65, vol: 0.5 }, { f: "ding", t: 315.07, vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
