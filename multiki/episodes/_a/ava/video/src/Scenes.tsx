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
export const KW: Record<string, string> = { правило: TONE.yellow, первое: TONE.yellow, второе: TONE.yellow, третье: TONE.yellow, "лавина,": TONE.red, лавина: TONE.red, "вбок,": TONE.green, "лыжи,": TONE.yellow, "скалу": TONE.green, "дрожит.": TONE.red, "следов": TONE.red, "ней.": TONE.red, "дорогой.": TONE.red };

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





const KATYA = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#6a3a20", top: "#c0392b", topD: "#962d22", pants: "#2d3552", style: "long" });

const Slope: React.FC<{ f: number; cloud?: number; children?: React.ReactNode }> = ({ f, cloud = 0, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#dbe8f2" />
    <path d="M 0 520 L 200 380 L 380 500 L 600 330 L 820 480 L 1080 360 L 1080 650 L 0 650 Z" fill="#8fa6bd" />
    <path d="M 600 330 L 540 420 L 610 400 L 680 440 Z" fill="#fff" />
    <path d="M 0 650 L 1080 800 L 1080 1250 L 0 1250 Z" fill="#f2f7fb" />
    <path d="M 0 700 L 1080 860" stroke="#b8cce0" strokeWidth={5} />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={200 + i * 330} cy={1050 + (i % 2) * 60} rx={70} ry={14} fill="#c8d8e8" />)}
    <g opacity={cloud}><ellipse cx={540} cy={480} rx={520} ry={190} fill="#fff" opacity={0.95} /><ellipse cx={300} cy={560} rx={300} ry={150} fill="#e8f0f8" /><ellipse cx={780} cy={560} rx={320} ry={160} fill="#e8f0f8" /></g>
    {children}</g>
);
const Rock: React.FC<{ x: number; y: number }> = ({ x, y }) => (<path d={`M ${x - 110} ${y} L ${x - 70} ${y - 150} L ${x + 10} ${y - 200} L ${x + 100} ${y - 110} L ${x + 120} ${y} Z`} fill="#5a5f6a" />);
const Ski: React.FC<{ x: number; y: number; a?: number }> = ({ x, y, a = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${a})`}><rect x={-80} y={0} width={160} height={10} rx={5} fill="#c0392b" /></g>);
const S1: React.FC<{ dur: number }> = () => {
  const f = useCurrentFrame(); const at = useAt();
  const c = ease(f, at(T("загудела")), at(T("лавина,")) + 20);
  return (
    <Frame t="Горы · склон" title="ЛАВИНА ЗА СПИНОЙ" sub="не беги вниз" tone="blue" dot={0} bpm={108} label="гул" bg="#0a1020" panic={0.7}>
      <Slope f={f} cloud={c * 0.9}><Figure look={KATYA} x={540} y={1200} s={0.5} pose={P.idle(f)} emotion="scared" f={f} /></Slope>
    </Frame>
  );
};
const S2: React.FC<{ dur: number }> = () => {
  const f = useCurrentFrame();
  return (
    <Frame t="Склон" title="СНЕГ ПОД НЕЙ ДРОЖИТ" sub="лыжня" tone="blue" dot={1} bpm={112} label="дрожь" bg="#0a1020" panic={0.7}>
      <Slope f={f} cloud={0.5}><g transform={`translate(${Math.sin(f * 1.7) * 5} 0)`}><Figure look={KATYA} x={540} y={1200} s={0.5} pose={P.panic(f)} emotion="scared" f={f} /><Ski x={540} y={1215} /></g></Slope>
    </Frame>
  );
};
const RuleScene: React.FC<{ n: number; sub: string; stamp: string; col: string; tone: any; dot: number; children?: React.ReactNode }> = ({ n, sub, stamp, col, tone, dot, children }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Склон" title={`ПРАВИЛО ${n}`} sub={sub} tone={tone} dot={dot} bpm={118} label="правило" bg="#0a1020" panic={0.6}>
      <Slope f={f} cloud={0.7}>{children}</Slope>
      <Stamp x={540} y={420} t={`ПРАВИЛО ${n}`} col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      <Stamp x={540} y={1330} t={stamp} col={col} sc={st} rot={2} fs={74} />
    </Frame>
  );
};
const S3: React.FC<{ dur: number }> = ({ dur }) => { const f = useCurrentFrame(); const s = ease(f, 0, dur); return <RuleScene n={1} sub="лавина идёт по прямой" stamp="УХОДИ ВБОК" col={TONE.green} tone="green" dot={2}><Figure look={KATYA} x={540 + s * 340} y={1200} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /></RuleScene>; };
const S4: React.FC<{ dur: number }> = () => {
  const f = useCurrentFrame();
  return (
    <Frame t="Склон" title="ГРОХОТ ВСЁ БЛИЖЕ" sub="снежная стена" tone="red" dot={3} bpm={140} label="грохот" bg="#0a1020" panic={1}>
      <Slope f={f} cloud={1}><g transform={`translate(${Math.sin(f * 2.3) * 7} 0)`}><Figure look={KATYA} x={820} y={1200} s={0.5} pose={P.panic(f)} emotion="scared" f={f} /></g></Slope>
    </Frame>
  );
};
const S5: React.FC<{ dur: number }> = ({ dur }) => { const f = useCurrentFrame(); const s = ease(f, 20, 60); return <RuleScene n={2} sub="лыжи тянут вниз" stamp="СБРОСЬ ЛЫЖИ" col={TONE.yellow} tone="yellow" dot={4}><Figure look={KATYA} x={820} y={1200} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /><Ski x={700 - s * 80} y={1215 + s * 20} a={-20 * s} /><Ski x={760 + s * 120} y={1215 + s * 10} a={25 * s} /></RuleScene>; };
const S6: React.FC<{ dur: number }> = () => {
  const f = useCurrentFrame();
  return (
    <Frame t="Склон" title="СНЕЖНАЯ ПЫЛЬ В ЛИЦО" sub="держись" tone="red" dot={5} bpm={150} label="пыль" bg="#0a1020" panic={1}>
      <Slope f={f} cloud={1}><g transform={`translate(${Math.sin(f * 2.9) * 9} 0)`}><Figure look={KATYA} x={820} y={1200} s={0.5} pose={P.panic(f)} emotion="scared" f={f} /></g>
        {[...Array(14)].map((_, i) => <circle key={i} cx={(i * 97 + f * 24) % 1080} cy={700 + ((i * 53) % 500)} r={6 + (i % 4) * 3} fill="#fff" opacity={0.7} />)}</Slope>
    </Frame>
  );
};
const S7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={3} sub="хватайся за скалу" stamp="ДЕРЖИСЬ ЗА СКАЛУ" col={TONE.green} tone="green" dot={6}><Rock x={650} y={1230} /><Figure look={KATYA} x={820} y={1200} s={0.5} pose={P.panic(f)} emotion="determined" f={f} /></RuleScene>; };
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const tr = ease(f, at(T("цепочка")) - 4, at(T("ней", 1)));
  return (
    <Frame t="Склон" title="СЛЕДЫ ВЕДУТ К НЕЙ" sub="а она шла другой дорогой" tone="red" dot={7} bpm={146} label="кто здесь" bg="#050505" panic={1}>
      <Slope f={f} cloud={0}>
        <g opacity={tr}>{[...Array(9)].map((_, i) => <g key={i}><ellipse cx={120 + i * 55} cy={800 + i * 45} rx={14} ry={7} fill="#7a90a8" /><ellipse cx={150 + i * 55} cy={820 + i * 45} rx={14} ry={7} fill="#7a90a8" /></g>)}</g>
        <Figure look={KATYA} x={760} y={1200} s={0.5} pose={P.panic(f)} emotion="scared" f={f} />
      </Slope>
    </Frame>
  );
};
export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Катя", 0) }, { C: S3, t: T("Правило", 0) }, { C: S4, t: T("Грохот") }, { C: S5, t: T("Правило", 1) }, { C: S6, t: T("Снежная") },
  { C: S7, t: T("Правило", 2) }, { C: S8, t: T("замирает") },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 }, { f: "crumble", t: T("загудела"), vol: 0.5 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 }, { f: "pop", t: T("Правило", 2), vol: 0.4 },
  { f: "crumble", t: T("Грохот"), vol: 0.6 }, { f: "thud", t: T("Снежная"), vol: 0.5 }, { f: "ding", t: T("цепочка"), vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
