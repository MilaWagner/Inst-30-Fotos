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
export const KW: Record<string, string> = { "свечой": TONE.yellow, "дрогнуло.": TONE.red, "правило": TONE.yellow, "первое:": TONE.yellow, "второе:": TONE.yellow, "вслух.": TONE.green, "руки.": TONE.green, "спелеолога.": TONE.green, "гул,": TONE.red, "камни.": TONE.red, "Подпишись,": TONE.yellow };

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







const Rule: React.FC<{ n: number; place: string; sub: string; stamp: string; col: string; tone: any; dot: number; bg: React.ReactNode; children?: React.ReactNode }> = ({ n, place, sub, stamp, col, tone, dot, bg, children }) => {
  const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t={place} title={`ПРАВИЛО ${n}`} sub={sub} tone={tone} dot={dot} bpm={118} label="правило" bg="#05060a" panic={0.5}>
      {bg}{children}
      <Stamp x={540} y={420} t={`ПРАВИЛО ${n}`} col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      <Stamp x={540} y={1330} t={stamp} col={col} sc={st} rot={2} fs={60} />
    </Frame>
  );
};
const CTA: React.FC<{ at: number }> = ({ at }) => { const c = usePop()(Math.max(0, at - 2)); return <Stamp x={540} y={1345} t="ПОДПИШИСЬ — ЗАВТРА ЧАСТЬ 3" col={TONE.yellow} sc={c} rot={-2} fs={56} />; };

const ANTON = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#222", top: "#c0392b", topD: "#962d22", pants: "#2d3552", style: "beanie" });
const Cave: React.FC<{ f: number; light?: number; children?: React.ReactNode }> = ({ f, light = 0, children }) => (
  <g>
    <rect x={0} y={300} width={1080} height={950} fill="#0b0b12" />
    {[...Array(9)].map((_, i) => <path key={i} d={`M ${i * 130} 300 L ${i * 130 + 60} ${420 + (i % 3) * 70} L ${i * 130 + 120} 300 Z`} fill="#1a1a24" />)}
    <rect x={0} y={1000} width={1080} height={250} fill="#14141c" />
    <path d="M 0 960 Q 270 920 540 960 T 1080 940" stroke="#2a2a38" strokeWidth={10} fill="none" />
    {[...Array(6)].map((_, i) => <circle key={i} cx={140 + i * 170} cy={420 + ((f * 5 + i * 70) % 500)} r={4} fill="#5a8ab0" opacity={0.5} />)}
    {light > 0 && <circle cx={840} cy={880} r={260 * light} fill="#ffcf6a" opacity={0.18 * light} />}
    {children}
  </g>
);
const Dark: React.FC<{ a: number }> = ({ a }) => <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={a} />;

const Man: React.FC<{ x: number; y: number; f: number; o?: number; helmet?: boolean }> = ({ x, y, f, o = 1, helmet = false }) => (
  <g opacity={o} transform={`translate(${x} ${y})`}><ellipse cx={0} cy={-300} rx={110} ry={280} fill={helmet ? "#3a3a48" : "#050508"} /><circle cx={0} cy={-560} r={70} fill={helmet ? "#d8a47c" : "#050508"} />
    {helmet && <path d="M -80 -580 A 80 80 0 0 1 80 -580 Z" fill="#e0a020" stroke="#222" strokeWidth={5} />}
    <rect x={-10} y={-420} width={20} height={80} fill="#f4e4c0" /><path d={`M 0 -440 q ${5 + Math.sin(f / 3) * 4} -24 0 -44 q -8 24 0 44`} fill="#ffb02e" /></g>
);
const C1: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const d = ease(f, 0, 40); return (
  <Frame t="Пещера" title="ЧЕЛОВЕК СО СВЕЧОЙ" sub="шаг к Антону" tone="red" dot={0} bpm={135} label="шаг" bg="#05060a" panic={1}>
    <Cave f={f} light={1}><Figure look={ANTON} x={300} y={1215} s={0.5} pose={P.panic(f)} emotion="shock" f={f} /><Man x={900 - d * 140} y={1215} f={f} /></Cave><Dark a={0.4} />
  </Frame>); };
const C2: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Rule n={1} place="Пещера" sub="не беги на свет вслепую" stamp="НАЗОВИ СЕБЯ ВСЛУХ" col={TONE.green} tone="green" dot={1} bg={<><Cave f={f} light={1} /><Dark a={0.45} /></>}>
    <Figure look={ANTON} x={330} y={1215} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /><Man x={860} y={1215} f={f} />
  </Rule>); };
const C3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const e = ease(f, 10, 60); return (
  <Frame t="Пещера" title="АНТОН КРИЧИТ СВОЁ ИМЯ" sub="эхо в глубину" tone="yellow" dot={2} bpm={120} label="эхо" bg="#05060a" panic={0.7}>
    <Cave f={f} light={1}><Figure look={ANTON} x={330} y={1215} s={0.5} pose={P.panic(f)} emotion="determined" f={f} /><Man x={860} y={1215} f={f} />
      {[0, 1, 2].map((i) => <circle key={i} cx={420} cy={700} r={60 + e * 300 + i * 90} fill="none" stroke="#ffe9a0" strokeWidth={6} opacity={Math.max(0, 0.6 - e * 0.5 - i * 0.12)} />)}</Cave><Dark a={0.45} />
  </Frame>); };
const C4: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const m = ease(f, 30, 120); return (
  <Rule n={2} place="Пещера" sub="медленно, на вытянутую руку" stamp="МЕДЛЕННО К СВЕТУ" col={TONE.yellow} tone="yellow" dot={3} bg={<><Cave f={f} light={1} /><Dark a={0.45} /></>}>
    <Figure look={ANTON} x={330 + m * 180} y={1215} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /><Man x={860} y={1215} f={f} />
  </Rule>); };
const C5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Frame t="Пещера" title="ЭТО СПЕЛЕОЛОГ" sub="усталое лицо" tone="green" dot={4} bpm={105} label="свой" bg="#05060a" panic={0.3}>
    <Cave f={f} light={1}><Figure look={ANTON} x={520} y={1215} s={0.5} pose={P.idle(f)} emotion="calm" f={f} /><Man x={800} y={1215} f={f} helmet /></Cave><Dark a={0.3} />
  </Frame>); };
const C6: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const w = ease(f, 0, 160); return (
  <Frame t="Пещера" title="ИЩЕТ ТРИ ЧАСА" sub="ведёт к выходу" tone="green" dot={5} bpm={100} label="выход" bg="#05060a" panic={0.3}>
    <Cave f={f} light={1}><circle cx={980} cy={900} r={90 + w * 60} fill="#cfe8ff" opacity={0.5 + w * 0.3} /><Figure look={ANTON} x={240 + w * 300} y={1215} s={0.5} pose={P.idle(f)} emotion="calm" f={f} /><Man x={420 + w * 300} y={1215} f={f} helmet /></Cave><Dark a={0.3} />
  </Frame>); };
const C7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); return (
  <Frame t="Пещера" title="СВЕРХУ СЫПЛЮТСЯ КАМНИ" sub="у самого выхода" tone="red" dot={7} bpm={150} label="гул" bg="#05060a" panic={1}>
    <g transform={`translate(${Math.sin(f * 1.5) * 6} 0)`}><Cave f={f} light={1}><circle cx={980} cy={900} r={140} fill="#cfe8ff" opacity={0.8} />
      {[...Array(10)].map((_, i) => <rect key={i} x={160 + i * 90} y={300 + ((f * (10 + i % 4 * 3) + i * 60) % 800)} width={26 + i % 3 * 10} height={26 + i % 3 * 10} fill="#6a6a78" />)}
      <Figure look={ANTON} x={560} y={1215} s={0.5} pose={P.panic(f)} emotion="shock" f={f} /><Man x={760} y={1215} f={f} helmet /></Cave></g><Dark a={0.25} />
    <CTA at={at(T("Подпишись"))} />
  </Frame>); };
export const ORDER = [
  { C: C1, t: 0 }, { C: C2, t: T("Правило", 0) }, { C: C3, t: T("Антон", 0) }, { C: C4, t: T("Правило", 1) }, { C: C5, t: T("Незнакомец") }, { C: C6, t: T("Он") }, { C: C7, t: T("Но") },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.05, vol: 0.4 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "ding", t: T("эхо"), vol: 0.3 }, { f: "pop", t: T("Правило", 1), vol: 0.4 },
  { f: "crumble", t: T("Но"), vol: 0.7 }, { f: "ding", t: T("Подпишись"), vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
