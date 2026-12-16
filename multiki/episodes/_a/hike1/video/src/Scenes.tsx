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
const DIMA2 = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#6a3a20", top: "#8e44ad", topD: "#6c3483", pants: "#2d3552", style: "cap" });
const ARTEM = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#3a2a1a", top: "#2e8b57", topD: "#226a42", pants: "#222", style: "short" });
const ALEXEY = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#555", top: "#d35400", topD: "#a84300", pants: "#222", style: "beanie", beard: true });
const Snow: React.FC<{ f: number; k?: number }> = ({ f, k = 1 }) => (
  <g>{Array.from({ length: Math.round(34 * k) }, (_, i) => <ellipse key={i} cx={(i * 97 + f * (2 + (i % 3))) % 1100 - 10} cy={300 + ((i * 131 + f * (3 + (i % 4))) % 950)} rx={90} ry={26} fill="#dfe6ee" opacity={0.16} />)}</g>
);
const BusOut: React.FC<{ f: number; storm: number; dark: number; snow: number; children?: React.ReactNode }> = ({ f, storm, dark, snow, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill={`rgb(${150 - dark * 120},${180 - dark * 140},${215 - dark * 150})`} />
    <path d="M 0 800 L 240 520 L 440 740 L 700 440 L 1080 760 L 1080 1250 L 0 1250 Z" fill={`rgb(${110 - dark * 80},${120 - dark * 85},${130 - dark * 85})`} />
    <path d="M 0 1000 Q 300 900 600 980 T 1080 940 L 1080 1250 L 0 1250 Z" fill={`rgb(${90 - dark * 60},${130 - dark * 90},${80 - dark * 55})`} />
    <path d="M 440 1250 Q 520 1100 560 980 Q 600 1100 700 1250 Z" fill="#b89868" />
    <Figure look={ALEXEY} x={430} y={1215} s={0.34} pose={P.idle(f)} emotion="calm" f={f} /><Figure look={LENA2} x={620} y={1215} s={0.34} pose={P.idle(f)} emotion={storm > 1 ? "scared" : "calm"} f={f} />
    <rect x={0} y={300} width={1080} height={950} fill="#d8dee6" opacity={Math.min(0.85, snow * 0.8 * (storm > 1 ? 1 : 0.5))} />
    {children}<Snow f={f} k={storm} /></g>
);
const BusIn: React.FC<{ f: number; storm: number; dark: number; em: string; focus: number; children?: React.ReactNode }> = ({ f, storm, dark, em, focus, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill={`rgb(${200 - dark * 120},${170 - dark * 110},${90 - dark * 40})`} />
    <path d="M 0 300 L 540 420 L 1080 300 L 1080 1250 L 0 1250 Z" fill={`rgb(${220 - dark * 100},${130 - dark * 70},${40})`} opacity={0.35} />
    <rect x={0} y={1120} width={1080} height={130} fill="#3a3a2a" />
    <Figure look={ALEXEY} x={170} y={1215} s={0.4} pose={P.idle(f)} emotion={focus === 0 ? (em as any) : "calm"} f={f} />
    <Figure look={LENA2} x={420} y={1215} s={0.4} pose={focus === 1 ? P.panic(f) : P.idle(f)} emotion={focus === 1 ? (em as any) : "calm"} f={f} />
    <Figure look={DIMA2} x={650} y={1215} s={0.4} pose={P.idle(f)} emotion={focus === 2 ? (em as any) : "scared"} f={f} />
    <Figure look={ARTEM} x={880} y={1215} s={0.4} pose={P.idle(f)} emotion={focus === 3 ? (em as any) : "calm"} f={f} />
    {children}</g>
);
const L1: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="ПОХОД ОДИННАДЦАТОГО" sub="серия 3" tone="green" dot={0} bpm={110} label="на тропе" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.0} snow={0.32857142857142857} />
  </Frame>); };
const L2: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="ГОРНАЯ ТРОПА" sub="серия 3" tone="green" dot={1} bpm={110} label="на тропе" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.0} snow={0.35714285714285715} />
  </Frame>); };
const L3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ПРИВАЛ" sub="серия 3" tone="green" dot={2} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="calm" focus={3} />
  </Frame>); };
const L4: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ЧТО ВАЖНО" sub="серия 3" tone="yellow" dot={3} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="determined" focus={0} />
  </Frame>); };
const L5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="ПОДЪЁМ" sub="серия 3" tone="green" dot={4} bpm={110} label="на тропе" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.0} snow={0.44285714285714284} />
  </Frame>); };
const L6: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="ТУМАН" sub="серия 3" tone="red" dot={5} bpm={135} label="на тропе" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.0} snow={0.4714285714285714} />
  </Frame>); };
const L7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="НИЧЕГО НЕ ВИДНО" sub="серия 3" tone="red" dot={6} bpm={135} label="на тропе" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.0} snow={0.5} />
  </Frame>); };
const L8: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ГДЕ АРТЁМ" sub="серия 3" tone="red" dot={7} bpm={135} label="на привале" bg="#101018" panic={0.9}>
    <BusIn f={f} storm={1.5} dark={0.0} em="scared" focus={0} />
  </Frame>); };
const L9: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ПРАВИЛО 1" sub="серия 3" tone="yellow" dot={0} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="determined" focus={1} /><Stamp x={540} y={420} t="ПРАВИЛО 1" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L10: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="АЛЕКСЕЙ" sub="серия 3" tone="green" dot={1} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="calm" focus={2} />
  </Frame>); };
const L11: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ГРУППА ВМЕСТЕ" sub="серия 3" tone="yellow" dot={2} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="determined" focus={3} />
  </Frame>); };
const L12: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ПРАВИЛО 2" sub="серия 3" tone="yellow" dot={3} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="determined" focus={0} /><Stamp x={540} y={420} t="ПРАВИЛО 2" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L13: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="СВИСТОК" sub="серия 3" tone="green" dot={4} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="calm" focus={1} />
  </Frame>); };
const L14: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="ТИШИНА" sub="серия 3" tone="red" dot={5} bpm={135} label="на тропе" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.0} snow={0.7} />
  </Frame>); };
const L15: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="ОТВЕТ" sub="серия 3" tone="green" dot={6} bpm={110} label="на тропе" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.0} snow={0.7285714285714285} />
  </Frame>); };
const L16: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ПРАВИЛО 3" sub="серия 3" tone="yellow" dot={7} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="determined" focus={0} /><Stamp x={540} y={420} t="ПРАВИЛО 3" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L17: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ВЕРЁВКА" sub="серия 3" tone="green" dot={0} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="calm" focus={1} />
  </Frame>); };
const L18: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="НА ЗВУК" sub="серия 3" tone="yellow" dot={1} bpm={110} label="на тропе" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.0} snow={0.8142857142857143} />
  </Frame>); };
const L19: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="НАШЛИ" sub="серия 3" tone="green" dot={2} bpm={110} label="на тропе" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.0} snow={0.8428571428571427} />
  </Frame>); };
const L20: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="АРТЁМ ЦЕЛ" sub="серия 3" tone="green" dot={3} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="calm" focus={0} />
  </Frame>); };
const L21: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ПРАВИЛО 4" sub="серия 3" tone="yellow" dot={4} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="determined" focus={1} /><Stamp x={540} y={420} t="ПРАВИЛО 4" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L22: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="ВСЕ ВМЕСТЕ" sub="серия 3" tone="green" dot={5} bpm={110} label="на тропе" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.0} snow={0.9285714285714286} />
  </Frame>); };
const L23: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ПРАВИЛО 5" sub="серия 3" tone="yellow" dot={6} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="determined" focus={3} /><Stamp x={540} y={420} t="ПРАВИЛО 5" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L24: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="КОМПАС" sub="серия 3" tone="green" dot={7} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="calm" focus={0} />
  </Frame>); };
const L25: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="ПО ТРОПЕ" sub="серия 3" tone="green" dot={0} bpm={110} label="на тропе" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.0} snow={1.0142857142857142} />
  </Frame>); };
const L26: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="ДОЖДЬ" sub="серия 3" tone="red" dot={1} bpm={135} label="на тропе" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.0} snow={1.042857142857143} />
  </Frame>); };
const L27: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ПРАВИЛО 6" sub="серия 3" tone="yellow" dot={2} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="determined" focus={3} /><Stamp x={540} y={420} t="ПРАВИЛО 6" col={TONE.yellow} sc={usePop()(6)} rot={-3} fs={100} />
  </Frame>); };
const L28: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ОДЕЖДА" sub="серия 3" tone="green" dot={3} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="calm" focus={0} />
  </Frame>); };
const L29: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="СКОЛЬЗКО" sub="серия 3" tone="red" dot={4} bpm={135} label="на тропе" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.0} snow={1.1285714285714286} />
  </Frame>); };
const L30: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="ЛАГЕРЬ" sub="серия 3" tone="green" dot={5} bpm={110} label="на тропе" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.0} snow={1.157142857142857} />
  </Frame>); };
const L31: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ТЕПЛО" sub="серия 3" tone="green" dot={6} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="calm" focus={3} />
  </Frame>); };
const L32: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Привал" title="ИТОГ" sub="серия 3" tone="yellow" dot={7} bpm={110} label="на привале" bg="#101018" panic={0.4}>
    <BusIn f={f} storm={0.9} dark={0.0} em="determined" focus={0} />
  </Frame>); };
const L33: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="НОЧЬ В ГОРАХ" sub="серия 3" tone="green" dot={0} bpm={110} label="на тропе" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.7} snow={1.2428571428571429} />
  </Frame>); };
const L34: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="ВЕТЕР" sub="серия 3" tone="red" dot={1} bpm={135} label="на тропе" bg="#101018" panic={0.9}>
    <BusOut f={f} storm={1.5} dark={0.7} snow={1.2714285714285714} />
  </Frame>); };
const L35: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); void at; return (
  <Frame t="Плато" title="ПОДПИШИСЬ" sub="серия 3" tone="yellow" dot={2} bpm={110} label="на тропе" bg="#101018" panic={0.4}>
    <BusOut f={f} storm={0.9} dark={0.7} snow={1.3} /><CTA at={at(201.57)} />
  </Frame>); };
export const ORDER = [
  { C: L1, t: 0 }, { C: L2, t: 7.329 }, { C: L3, t: 14.255 }, { C: L4, t: 20.297 }, { C: L5, t: 26.356 }, { C: L6, t: 32.04 }, { C: L7, t: 38.383 }, { C: L8, t: 44.326 }, { C: L9, t: 50.062 }, { C: L10, t: 55.554 }, { C: L11, t: 61.375 }, { C: L12, t: 69.279 }, { C: L13, t: 72.997 }, { C: L14, t: 80.495 }, { C: L15, t: 84.716 }, { C: L16, t: 90.699 }, { C: L17, t: 96.349 }, { C: L18, t: 102.29 }, { C: L19, t: 108.398 }, { C: L20, t: 114.243 }, { C: L21, t: 119.362 }, { C: L22, t: 125.751 }, { C: L23, t: 132.593 }, { C: L24, t: 136.103 }, { C: L25, t: 141.637 }, { C: L26, t: 147.172 }, { C: L27, t: 153.98 }, { C: L28, t: 157.244 }, { C: L29, t: 163.824 }, { C: L30, t: 169.776 }, { C: L31, t: 176.156 }, { C: L32, t: 182.668 }, { C: L33, t: 189.158 }, { C: L34, t: 195.784 }, { C: L35, t: 201.518 },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.05, vol: 0.4 }, { f: "crack", t: 32.09, vol: 0.5 }, { f: "pop", t: 50.11, vol: 0.5 }, { f: "pop", t: 69.33, vol: 0.5 }, { f: "pop", t: 90.75, vol: 0.5 }, { f: "pop", t: 119.41, vol: 0.5 }, { f: "pop", t: 132.64, vol: 0.5 }, { f: "crack", t: 147.22, vol: 0.5 }, { f: "pop", t: 154.03, vol: 0.5 }, { f: "crack", t: 195.83, vol: 0.5 }, { f: "ding", t: 201.57, vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
