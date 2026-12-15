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
export const KW: Record<string, string> = { "Секач": TONE.red, "копытом,": TONE.red, "поросятами.": TONE.yellow, "правило": TONE.yellow, "первое:": TONE.yellow, "второе:": TONE.yellow, "сторону.": TONE.green, "камень,": TONE.green, "бревно,": TONE.green, "кабанами.": TONE.red, "Подпишись,": TONE.yellow };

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






const SERG = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#3a2a1a", top: "#2f6a4a", topD: "#255a3c", pants: "#2d3552", style: "short", beard: true });
const Hog: React.FC<{ x: number; y: number; s?: number; f: number; flip?: boolean; dig?: number; baby?: boolean }> = ({ x, y, s = 1, f, flip = false, dig = 0, baby = false }) => {
  const b = Math.sin(f / 5) * 3; const leg = dig ? Math.sin(f / 3) * 22 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={170} ry={20} fill="#000" opacity={0.3} />
      <rect x={-110} y={-70} width={28} height={70} rx={10} fill="#2a1a10" /><rect x={70} y={-70} width={28} height={70} rx={10} fill="#2a1a10" />
      <ellipse cx={0} cy={-120 + b} rx={150} ry={90} fill={baby ? "#9a6a44" : "#4a3a30"} stroke="#1a100a" strokeWidth={7} />
      {!baby && [...Array(9)].map((_, i) => <path key={i} d={`M ${-120 + i * 26} ${-190 + b} l 6 -22 l 6 22`} fill="#2a1a10" />)}
      <g transform={`translate(${130} ${-110 + b})`}>
        <ellipse cx={0} cy={0} rx={80} ry={65} fill={baby ? "#b88458" : "#5a4638"} stroke="#1a100a" strokeWidth={7} />
        <ellipse cx={64} cy={14} rx={42} ry={32} fill="#c89aa0" stroke="#1a100a" strokeWidth={5} /><circle cx={56} cy={14} r={6} fill="#4a1a22" /><circle cx={76} cy={14} r={6} fill="#4a1a22" />
        {!baby && <><path d="M 44 34 q 14 -4 6 -44" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" /><path d="M 78 34 q 14 -4 6 -40" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" /></>}
        <path d="M -20 -66 l 22 -40 l 18 44 Z" fill="#3a2a20" stroke="#1a100a" strokeWidth={5} />
        <circle cx={20} cy={-18} r={13} fill="#ffefe0" stroke="#1a100a" strokeWidth={4} /><circle cx={24} cy={-16} r={6} fill="#1a0a08" />
        <path d="M 4 -42 L 38 -30" stroke="#1a100a" strokeWidth={8} strokeLinecap="round" />
      </g>
      <g transform={`rotate(${leg} 90 -60)`}><rect x={90} y={-80} width={24} height={80} rx={10} fill="#2a1a10" /></g>
    </g>
  );
};
const Ravine: React.FC = () => (<g><path d="M 0 1000 L 1080 1000 L 1080 1250 L 0 1250 Z" fill="#05080a" /><path d="M 0 1000 Q 300 1040 540 1010 T 1080 1000" stroke="#4a3a28" strokeWidth={14} fill="none" /></g>);
const Fo: React.FC<{ f: number; children?: React.ReactNode; dim?: number }> = ({ f, children, dim = 0 }) => (<g><Forest f={f} sky="#27406a" col="#1d4a2e" />{dim > 0 && <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={dim} />}{children}</g>);
const BigTree: React.FC<{ x: number; y: number }> = ({ x, y }) => (<g><rect x={x - 70} y={y - 500} width={140} height={500} fill="#4a3220" stroke="#1a100a" strokeWidth={8} /><ellipse cx={x} cy={y - 540} rx={200} ry={120} fill="#1d4a2e" stroke="#0a1a10" strokeWidth={6} /></g>);

const CTA: React.FC<{ at: number }> = ({ at }) => { const c = usePop()(Math.max(0, at - 2)); return <Stamp x={540} y={1345} t="ПОДПИШИСЬ — ЗАВТРА ЧАСТЬ 3" col={TONE.yellow} sc={c} rot={-2} fs={56} />; };
const Log: React.FC<{ x: number; y: number }> = ({ x, y }) => (<g><rect x={x - 200} y={y - 90} width={400} height={90} rx={30} fill="#5a3a22" stroke="#1a100a" strokeWidth={7} /><ellipse cx={x + 200} cy={y - 45} rx={26} ry={45} fill="#8a6a42" stroke="#1a100a" strokeWidth={6} /></g>);
const Rule2: React.FC<{ n: number; sub: string; stamp: string; col: string; tone: any; dot: number; children?: React.ReactNode }> = ({ n, sub, stamp, col, tone, dot, children }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Лесная тропа" title={`ПРАВИЛО ${n}`} sub={sub} tone={tone} dot={dot} bpm={118} label="правило" bg="#0a1a10" panic={0.5}>
      <Fo f={f}>{children}</Fo>
      <Stamp x={540} y={420} t={`ПРАВИЛО ${n}`} col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      <Stamp x={540} y={1330} t={stamp} col={col} sc={st} rot={2} fs={60} />
    </Frame>
  );
};
const Piglets: React.FC<{ f: number; x: number }> = ({ f, x }) => (<g><Hog x={x} y={1100} s={0.26} f={f} baby /><Hog x={x + 110} y={1110} s={0.24} f={f} baby /><Hog x={x + 210} y={1095} s={0.22} f={f} baby /></g>);
const S1: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const d = ease(f, 0, 40); return (
  <Frame t="Лесная тропа" title="СЕКАЧ БЬЁТ КОПЫТОМ" sub="огромный кабан" tone="red" dot={0} bpm={140} label="секач" bg="#0a1a10" panic={1}>
    <Fo f={f}><Hog x={720 - d * 120} y={1100} s={1.2} f={f} dig={1} flip /><Piglets f={f} x={120} /><Figure look={SERG} x={380} y={1215} s={0.5} pose={P.panic(f)} emotion="scared" f={f} /></Fo>
  </Frame>); };
const S2: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Frame t="Лесная тропа" title="МЕЖДУ СЕКАЧОМ И ПОРОСЯТАМИ" sub="Сергей посередине" tone="red" dot={1} bpm={130} label="между" bg="#0a1a10" panic={0.9}>
    <Fo f={f}><Hog x={860} y={1100} s={0.9} f={f} dig={1} flip /><Piglets f={f} x={80} /><Figure look={SERG} x={470} y={1215} s={0.5} pose={P.panic(f)} emotion="scared" f={f} /></Fo>
  </Frame>); };
const S3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const m = ease(f, 30, 90); return (
  <Rule2 n={1} sub="не стой между ними" stamp="ОТОЙДИ В СТОРОНУ" col={TONE.green} tone="green" dot={2}>
    <Hog x={860} y={1060} s={0.7} f={f} dig={1} flip /><Piglets f={f} x={60} /><Figure look={SERG} x={470 + m * 160} y={1215 - m * 60} s={0.5 - m * 0.05} pose={P.idle(f)} emotion="determined" f={f} />
  </Rule2>); };
const S4: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Frame t="Лесная тропа" title="КАБАН ФЫРКАЕТ" sub="мотает головой" tone="red" dot={3} bpm={150} label="фырк" bg="#0a1a10" panic={1}>
    <Fo f={f}><g transform={`rotate(${Math.sin(f / 2) * 3} 540 1000)`}><Hog x={540} y={1100} s={1.3} f={f} dig={1} flip /></g>{[...Array(6)].map((_, i) => <circle key={i} cx={300 + ((f * 7 + i * 40) % 120)} cy={900 - ((f * 3 + i * 25) % 70)} r={8} fill="#fff" opacity={0.5} />)}</Fo>
  </Frame>); };
const S5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const c = ease(f, 40, 80); return (
  <Rule2 n={2} sub="высота остужает зверя" stamp="ЗАЛЕЗЬ НА СТВОЛ" col={TONE.yellow} tone="yellow" dot={4}>
    <Hog x={140} y={1060} s={0.6} f={f} dig={1} /><Log x={680} y={1215} /><Figure look={SERG} x={420 + c * 260} y={1215 - c * 100} s={0.5} pose={P.idle(f)} emotion="determined" f={f} />
  </Rule2>); };
const S6: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Frame t="Лесная тропа" title="СЕРДЦЕ КОЛОТИТСЯ" sub="Сергей на бревне" tone="yellow" dot={5} bpm={150} label="тише" bg="#0a1a10" panic={1}>
    <Fo f={f}><Hog x={160} y={1070} s={0.7} f={f} dig={1} /><Log x={680} y={1215} /><Figure look={SERG} x={680} y={1120} s={0.5} pose={P.panic(f)} emotion="scared" f={f} /></Fo>
  </Frame>); };
const S7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const d = ease(f, at(T("уводит")), at(T("чащу.")) + 10); return (
  <Frame t="Лесная тропа" title="СЕКАЧ УВОДИТ СЕМЬЮ" sub="в чащу" tone="green" dot={6} bpm={105} label="ушли" bg="#0a1a10" panic={0.4}>
    <Fo f={f}><Hog x={420 - d * 360} y={1060} s={0.8 - d * 0.2} f={f} flip /><Piglets f={f} x={560 - d * 520} /><Log x={760} y={1215} /><Figure look={SERG} x={760} y={1120} s={0.5} pose={P.idle(f)} emotion="calm" f={f} /></Fo>
  </Frame>); };
const S8: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = ease(f, 0, 50); return (
  <Frame t="Лесная тропа" title="СЛЕДЫ ВЕДУТ НЕ ЗА КАБАНАМИ" sub="чьи они?" tone="red" dot={7} bpm={146} label="следы" bg="#050a07" panic={1}>
    <Fo f={f} dim={0.2}>
      {[...Array(8)].map((_, i) => <g key={i} opacity={Math.min(1, p * 8 - i * 0.8)}><ellipse cx={120 + i * 110} cy={1130 + (i % 2) * 40} rx={22} ry={46} fill="#1a100a" /><ellipse cx={130 + i * 110} cy={1070 + (i % 2) * 40} rx={14} ry={14} fill="#1a100a" /></g>)}
      <Log x={820} y={1215} /><Figure look={SERG} x={820} y={1120} s={0.5} pose={P.idle(f)} emotion="shock" f={f} />
    </Fo>
    <CTA at={at(T("Подпишись"))} />
  </Frame>); };
export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Сергей", 0) }, { C: S3, t: T("Правило", 0) }, { C: S4, t: T("Кабан") }, { C: S5, t: T("Правило", 1) }, { C: S6, t: T("Сергей", 1) }, { C: S7, t: T("Секач", 1) }, { C: S8, t: T("Но") },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "thud", t: 0.05, vol: 0.7 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "scratch", t: T("Кабан"), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 },
  { f: "crack", t: T("залезает"), vol: 0.4 }, { f: "riser", t: T("Но"), vol: 0.5 }, { f: "ding", t: T("Подпишись"), vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
