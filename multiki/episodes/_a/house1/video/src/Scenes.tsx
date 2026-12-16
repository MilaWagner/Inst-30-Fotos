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

const IGOR = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#3a2a1a", top: "#6a4a2a", topD: "#523a20", pants: "#222", style: "short", beard: true });
const OLGA = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#8a4a2a", top: "#b05a7a", topD: "#8e4862", pants: "#2d3552", style: "bun" });
const MAKS = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#222", top: "#2a6a9a", topD: "#1f5278", pants: "#222", style: "short" });
const ALISA = mk({ skin: "#f4d0b4", skinD: "#d8a888", hair: "#c8602a", top: "#e8a030", topD: "#c08020", pants: "#2d3552", style: "long" });
const Snow: React.FC<{ f: number; k?: number }> = ({ f, k = 1 }) => (
  <g>{Array.from({ length: Math.round(60 * k) }, (_, i) => <circle key={i} cx={(i * 97 + f * (3 + (i % 5)) * k) % 1100 - 10} cy={300 + ((i * 131 + f * (6 + (i % 4)) * k) % 950)} r={3 + (i % 3)} fill="#fff" opacity={0.85} />)}</g>
);
const HouseShape: React.FC<{ x: number; y: number; s?: number; lit?: number; snow?: number }> = ({ x, y, s = 1, lit = 1, snow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-240} y={-260} width={480} height={260} fill="#8a5a36" stroke="#3a2414" strokeWidth={6} />
    <path d={`M -290 -260 L 0 -420 L 290 -260 Z`} fill="#5a3a24" stroke="#2a160a" strokeWidth={6} />
    {snow > 0 && <path d={`M -290 -260 L 0 -420 L 290 -260 Q 0 ${-300 - snow * 30} -290 -260 Z`} fill="#fff" />}
    <rect x={120} y={-470} width={40} height={90} fill="#6a4a3a" />
    <rect x={-170} y={-200} width={90} height={90} fill={lit ? "#ffd86a" : "#222"} /><rect x={80} y={-200} width={90} height={90} fill={lit ? "#ffd86a" : "#222"} />
    <rect x={-30} y={-160} width={60} height={160} fill="#3a2414" />
  </g>
);
const Pine: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{[0, 1, 2].map((i) => <path key={i} d={`M ${-100 + i * 20} ${-40 - i * 110} L 0 ${-180 - i * 110} L ${100 - i * 20} ${-40 - i * 110} Z`} fill="#16352a" />)}<rect x={-14} y={-60} width={28} height={70} fill="#3a2414" /></g>
);
const BusOut: React.FC<{ f: number; storm: number; dark: number; snow: number; children?: React.ReactNode }> = ({ f, storm, dark, snow, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill={`rgb(${190 - dark * 170},${205 - dark * 180},${225 - dark * 170})`} />
    {[80, 250, 860, 1000].map((x, i) => <Pine key={i} x={x} y={1010 + (i % 2) * 30} s={1.1 + (i % 3) * 0.15} />)}
    <rect x={0} y={1000} width={1080} height={250} fill={`rgb(${240 - dark * 200},${244 - dark * 205},${252 - dark * 190})`} />
    <HouseShape x={540} y={1120} s={1.4} lit={dark > 0.2 ? 1 : 0.6} snow={snow} />
    {children}<Snow f={f} k={storm} /></g>
);
const BusIn: React.FC<{ f: number; storm: number; dark: number; em: string; focus: number; children?: React.ReactNode }> = ({ f, storm, dark, em, focus, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill={`rgb(${90 - dark * 40},${64 - dark * 30},${46 - dark * 25})`} />
    <rect x={60} y={380} width={300} height={260} rx={12} fill={`rgb(${190 - dark * 170},${205 - dark * 180},${225 - dark * 190})`} />
    {Array.from({ length: 12 }, (_, q) => <circle key={q} cx={80 + (q * 53 + f * (2 + (q % 3))) % 260} cy={400 + (q * 67 + f * (4 + (q % 3))) % 220} r={4} fill="#fff" />)}
    <rect x={720} y={760} width={260} height={400} rx={14} fill="#3a3a3a" stroke="#111" strokeWidth={6} />
    <rect x={760} y={900} width={180} height={140} rx={10} fill="#ff8a1a" opacity={0.9} /><ellipse cx={850} cy={960} rx={50} ry={60 + Math.sin(f / 3) * 8} fill="#ffd86a" />
    <rect x={0} y={1120} width={1080} height={130} fill={`rgb(${60 - dark * 30},${40 - dark * 20},${28 - dark * 15})`} />
    <Figure look={IGOR} x={150} y={1215} s={0.4} pose={P.idle(f)} emotion={focus === 0 ? (em as any) : "calm"} f={f} />
    <Figure look={OLGA} x={380} y={1215} s={0.4} pose={focus === 1 ? P.panic(f) : P.idle(f)} emotion={focus === 1 ? (em as any) : "calm"} f={f} />
    <Figure look={MAKS} x={580} y={1215} s={0.4} pose={P.idle(f)} emotion={focus === 2 ? (em as any) : "scared"} f={f} />
    <Figure look={ALISA} x={780} y={1215} s={0.4} pose={P.idle(f)} emotion={focus === 3 ? (em as any) : "calm"} f={f} />
    <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={0.15 + dark * 0.25} />
    {children}</g>
);
const L1: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="ДОМ У ЛЕСА" sub="серия 2" tone="green" dot={0} bpm={110} label="снаружи" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0} snow={0.325} />
  </Frame>); };
const L2: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="СЕМЬЯ" sub="серия 2" tone="green" dot={1} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="calm" focus={2} />
  </Frame>); };
const L3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ТЁПЛЫЙ ВЕЧЕР" sub="серия 2" tone="green" dot={2} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="calm" focus={3} />
  </Frame>); };
const L4: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="ВЕТЕР" sub="серия 2" tone="red" dot={3} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0} snow={0.4} />
  </Frame>); };
const L5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="ТРЕСК" sub="серия 2" tone="red" dot={4} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0} snow={0.425} />
  </Frame>); };
const L6: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="СВЕТ ПОГАС" sub="серия 2" tone="red" dot={5} bpm={135} label="в доме" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={0.8} em="shock" focus={2} />
  </Frame>); };
const L7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="СПОКОЙНО" sub="серия 2" tone="green" dot={6} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="calm" focus={3} />
  </Frame>); };
const L8: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="НЕТ СВЯЗИ" sub="серия 2" tone="red" dot={7} bpm={135} label="в доме" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={0.8} em="scared" focus={0} />
  </Frame>); };
const L9: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ПРАВИЛО 1" sub="серия 2" tone="yellow" dot={0} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="determined" focus={1} /><Stamp x={540} y={420} t="ПРАВИЛО 1" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L10: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ОДНА КОМНАТА" sub="серия 2" tone="green" dot={1} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="calm" focus={2} />
  </Frame>); };
const L11: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ПЕРЕНОСИМ" sub="серия 2" tone="green" dot={2} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="calm" focus={3} />
  </Frame>); };
const L12: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ТЕРМОМЕТР" sub="серия 2" tone="green" dot={3} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="calm" focus={0} />
  </Frame>); };
const L13: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ДРОВА" sub="серия 2" tone="yellow" dot={4} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="determined" focus={1} />
  </Frame>); };
const L14: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ПРАВИЛО 2" sub="серия 2" tone="yellow" dot={5} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="determined" focus={2} /><Stamp x={540} y={420} t="ПРАВИЛО 2" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L15: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="КАК ТОПИТЬ" sub="серия 2" tone="green" dot={6} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="calm" focus={3} />
  </Frame>); };
const L16: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ПРАВИЛО 3" sub="серия 2" tone="yellow" dot={7} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="determined" focus={0} /><Stamp x={540} y={420} t="ПРАВИЛО 3" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L17: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ПОЧЕМУ ТАК" sub="серия 2" tone="green" dot={0} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="calm" focus={1} />
  </Frame>); };
const L18: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ГОЛОВА" sub="серия 2" tone="red" dot={1} bpm={135} label="в доме" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={0.8} em="scared" focus={2} />
  </Frame>); };
const L19: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ПРОВЕРКА" sub="серия 2" tone="yellow" dot={2} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="determined" focus={3} />
  </Frame>); };
const L20: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ВОЗДУХ" sub="серия 2" tone="green" dot={3} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="calm" focus={0} />
  </Frame>); };
const L21: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ПРАВИЛО 4" sub="серия 2" tone="yellow" dot={4} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="determined" focus={1} /><Stamp x={540} y={420} t="ПРАВИЛО 4" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L22: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ПЕРЕКЛИЧКА" sub="серия 2" tone="green" dot={5} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="calm" focus={2} />
  </Frame>); };
const L23: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="ДРОВА КОНЧАЮТСЯ" sub="серия 2" tone="red" dot={6} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.8} snow={0.875} />
  </Frame>); };
const L24: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="КТО ПОЙДЁТ" sub="серия 2" tone="red" dot={7} bpm={135} label="в доме" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={0.8} em="scared" focus={0} />
  </Frame>); };
const L25: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ПРАВИЛО 5" sub="серия 2" tone="yellow" dot={0} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="determined" focus={1} /><Stamp x={540} y={420} t="ПРАВИЛО 5" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L26: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ВЕРЁВКА" sub="серия 2" tone="green" dot={1} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="calm" focus={2} />
  </Frame>); };
const L27: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="ВО ДВОР" sub="серия 2" tone="red" dot={2} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.8} snow={0.9750000000000001} />
  </Frame>); };
const L28: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="ПОЛЕННИЦА" sub="серия 2" tone="red" dot={3} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.8} snow={1.0} />
  </Frame>); };
const L29: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="ОБРАТНО" sub="серия 2" tone="yellow" dot={4} bpm={110} label="снаружи" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.8} snow={1.025} />
  </Frame>); };
const L30: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ЦЕЛЫ" sub="серия 2" tone="green" dot={5} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="calm" focus={2} />
  </Frame>); };
const L31: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ЕЩЁ ОДНА НОЧЬ" sub="серия 2" tone="green" dot={6} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.8} em="calm" focus={3} />
  </Frame>); };
const L32: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="УТРО" sub="серия 2" tone="green" dot={7} bpm={110} label="снаружи" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0} snow={1.1} />
  </Frame>); };
const L33: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ЧТО ДАЛЬШЕ" sub="серия 2" tone="yellow" dot={0} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="determined" focus={1} />
  </Frame>); };
const L34: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="ПРАВИЛО 6" sub="серия 2" tone="yellow" dot={1} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="determined" focus={2} /><Stamp x={540} y={420} t="ПРАВИЛО 6" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L35: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Дом" title="СИГНАЛ" sub="серия 2" tone="green" dot={2} bpm={110} label="в доме" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0} em="calm" focus={3} />
  </Frame>); };
const L36: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="ТИШИНА" sub="серия 2" tone="green" dot={3} bpm={110} label="снаружи" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0} snow={1.2} />
  </Frame>); };
const L37: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="ГУЛ" sub="серия 2" tone="red" dot={4} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0} snow={1.225} />
  </Frame>); };
const L38: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="СНЕГОУБОРЩИК" sub="серия 2" tone="red" dot={5} bpm={135} label="снаружи" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0} snow={1.25} />
  </Frame>); };
const L39: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="ОНИ НАШЛИ" sub="серия 2" tone="green" dot={6} bpm={110} label="снаружи" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0} snow={1.275} />
  </Frame>); };
const L40: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Двор" title="ПОДПИШИСЬ" sub="серия 2" tone="yellow" dot={7} bpm={110} label="снаружи" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0} snow={1.3} /><CTA at={at(232.43)} />
  </Frame>); };
export const ORDER = [
  { C: L1, t: 0 }, { C: L2, t: 6.839 }, { C: L3, t: 14.961 }, { C: L4, t: 21.515 }, { C: L5, t: 27.18 }, { C: L6, t: 32.229 }, { C: L7, t: 37.528 }, { C: L8, t: 42.501 }, { C: L9, t: 49.072 }, { C: L10, t: 53.846 }, { C: L11, t: 60.003 }, { C: L12, t: 67.072 }, { C: L13, t: 73.762 }, { C: L14, t: 79.716 }, { C: L15, t: 83.195 }, { C: L16, t: 93.234 }, { C: L17, t: 99.381 }, { C: L18, t: 106.992 }, { C: L19, t: 111.779 }, { C: L20, t: 118.791 }, { C: L21, t: 124.29 }, { C: L22, t: 130.03 }, { C: L23, t: 135.955 }, { C: L24, t: 141.479 }, { C: L25, t: 147.549 }, { C: L26, t: 152.091 }, { C: L27, t: 158.345 }, { C: L28, t: 164.009 }, { C: L29, t: 169.875 }, { C: L30, t: 174.102 }, { C: L31, t: 180.638 }, { C: L32, t: 185.689 }, { C: L33, t: 192.028 }, { C: L34, t: 198.122 }, { C: L35, t: 203.925 }, { C: L36, t: 209.788 }, { C: L37, t: 215.611 }, { C: L38, t: 220.695 }, { C: L39, t: 226.896 }, { C: L40, t: 232.38 },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.05, vol: 0.4 }, { f: "crack", t: 21.57, vol: 0.5 }, { f: "pop", t: 49.12, vol: 0.5 }, { f: "pop", t: 79.77, vol: 0.5 }, { f: "pop", t: 93.28, vol: 0.5 }, { f: "pop", t: 124.34, vol: 0.5 }, { f: "pop", t: 147.6, vol: 0.5 }, { f: "crack", t: 158.4, vol: 0.5 }, { f: "pop", t: 198.17, vol: 0.5 }, { f: "crack", t: 215.66, vol: 0.5 }, { f: "crack", t: 220.75, vol: 0.5 }, { f: "ding", t: 232.43, vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
