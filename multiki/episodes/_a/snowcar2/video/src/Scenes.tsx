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
export const KW: Record<string, string> = { "метели": TONE.red, "машину,": TONE.red, "правило": TONE.yellow, "первое:": TONE.yellow, "второе:": TONE.yellow, "аварийку": TONE.green, "заметили.": TONE.green, "спасатели,": TONE.green, "закрыта": TONE.red, "лес.": TONE.red, "Подпишись,": TONE.yellow };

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

const PAVEL = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#4a2a1a", top: "#2e6da4", topD: "#245a8a", pants: "#2d3552", style: "hood" });
const Snow: React.FC<{ f: number; children?: React.ReactNode; wind?: number }> = ({ f, children, wind = 1 }) => (
  <g>
    <rect x={0} y={300} width={1080} height={950} fill="#9fb0c8" /><rect x={0} y={780} width={1080} height={470} fill="#e8eef6" />
    <path d="M 0 800 Q 270 740 540 800 T 1080 780 L 1080 840 L 0 840 Z" fill="#d4deec" />
    {children}
    {[...Array(70)].map((_, i) => <circle key={i} cx={((i * 97 + f * (14 + (i % 5) * 4) * wind) % 1180) - 50} cy={300 + ((i * 131 + f * (6 + (i % 4) * 2)) % 950)} r={3 + (i % 3)} fill="#fff" opacity={0.85} />)}
    <rect x={0} y={300} width={1080} height={950} fill="#fff" opacity={0.12 * wind} />
  </g>
);
const Car2: React.FC<{ x: number; y: number; s?: number; run?: boolean }> = ({ x, y, s = 1, run = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-190} y={-130} width={380} height={110} rx={30} fill="#c0392b" stroke="#2a0a08" strokeWidth={7} /><rect x={-120} y={-215} width={240} height={95} rx={26} fill="#a93226" stroke="#2a0a08" strokeWidth={7} />
    <rect x={-100} y={-200} width={90} height={64} rx={10} fill={run ? "#ffe9a0" : "#bcd4e6"} /><rect x={10} y={-200} width={90} height={64} rx={10} fill={run ? "#ffe9a0" : "#bcd4e6"} />
    <circle cx={-120} cy={-10} r={40} fill="#111" /><circle cx={120} cy={-10} r={40} fill="#111" />
    <rect x={-210} y={-60} width={30} height={20} fill="#555" />{run && [0, 1, 2].map((i) => <circle key={i} cx={-240 - i * 30} cy={-50 - i * 10} r={14 + i * 6} fill="#fff" opacity={0.5 - i * 0.12} />)}
    <path d="M -190 -170 L -190 -130" stroke="#222" strokeWidth={6} />
  </g>
);

const Lights: React.FC<{ x: number; y: number; r: number; col?: string; o?: number }> = ({ x, y, r, col = "#fff6c0", o = 1 }) => (<g opacity={o}><circle cx={x} cy={y} r={r} fill={col} /><circle cx={x + r * 2.6} cy={y} r={r} fill={col} /><circle cx={x + r * 1.3} cy={y} r={r * 5} fill={col} opacity={0.15} /></g>);
const Tractor: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-180} y={-150} width={300} height={110} rx={16} fill="#e08a1a" stroke="#3a2008" strokeWidth={7} /><rect x={-60} y={-250} width={170} height={110} rx={14} fill="#c87414" stroke="#3a2008" strokeWidth={7} /><rect x={-40} y={-232} width={130} height={70} rx={8} fill="#ffe9a0" /><circle cx={-110} cy={-20} r={50} fill="#111" /><circle cx={70} cy={-20} r={50} fill="#111" /><path d="M 120 -120 L 230 -20 L 120 -20 Z" fill="#9a9aa8" stroke="#222" strokeWidth={6} /><circle cx={30} cy={-290} r={16} fill="#ffb02e" /></g>);
const D1: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const l = ease(f, 0, 60); return (
  <Frame t="Белая мгла" title="ДВА ОГНЯ В МЕТЕЛИ" sub="идут на машину" tone="red" dot={0} bpm={140} label="огни" bg="#101620" panic={1}>
    <Snow f={f} wind={2}><Car2 x={300} y={1090} s={0.7} /><Lights x={900 - l * 180} y={900} r={14 + l * 40} /></Snow>
  </Frame>); };
const D2: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Frame t="Салон" title="ПАВЕЛ НЕ ЗНАЕТ, КТО ЭТО" sub="кто в метели?" tone="red" dot={1} bpm={130} label="кто" bg="#101620" panic={0.9}>
    <Snow f={f} wind={1.6}><Car2 x={300} y={1090} s={0.7} /><Lights x={700} y={900} r={50} /></Snow>
    <Figure look={PAVEL} x={820} y={1215} s={0.5} pose={P.panic(f)} emotion="scared" f={f} />
  </Frame>); };
const D3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const bl = Math.floor(f / 8) % 2; return (
  <Rule n={1} place="Зимняя трасса" sub="пусть тебя заметят" stamp="АВАРИЙКА + СВЕТ" col={TONE.green} tone="green" dot={2} bg={<Snow f={f} wind={1.4}><Car2 x={380} y={1090} s={0.8} run /><circle cx={190} cy={1000} r={26} fill="#ffb02e" opacity={bl ? 1 : 0.1} /><Lights x={760} y={900} r={40} /></Snow>}>
    <Figure look={PAVEL} x={820} y={1215} s={0.5} pose={P.idle(f)} emotion="determined" f={f} />
  </Rule>); };
const D4: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const bl = Math.floor(f / 6) % 2; const l = ease(f, 0, 60); return (
  <Frame t="Белая мгла" title="ОГНИ РАСТУТ" sub="мигают жёлтым" tone="yellow" dot={3} bpm={140} label="мигают" bg="#101620" panic={1}>
    <Snow f={f} wind={2}><Car2 x={280} y={1090} s={0.7} run /><Lights x={800 - l * 200} y={880} r={30 + l * 40} col={bl ? "#ffb02e" : "#fff0c0"} /></Snow>
  </Frame>); };
const D5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Rule n={2} place="Зимняя трасса" sub="убедись, что это спасатели" stamp="СТОЙ РЯДОМ С МАШИНОЙ" col={TONE.yellow} tone="yellow" dot={4} bg={<Snow f={f} wind={1.2}><Car2 x={420} y={1090} s={0.8} run /></Snow>}>
    <Figure look={PAVEL} x={620} y={1215} s={0.5} pose={P.idle(f)} emotion="determined" f={f} />
  </Rule>); };
const D6: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const t = ease(f, 0, 80); return (
  <Frame t="Белая мгла" title="СНЕГОУБОРОЧНЫЙ ТРАКТОР" sub="водитель машет рукой" tone="green" dot={5} bpm={105} label="трактор" bg="#101620" panic={0.4}>
    <Snow f={f} wind={1.4}><Car2 x={260} y={1090} s={0.7} run /><Tractor x={1250 - t * 650} y={1100} s={1.1} /></Snow>
    <Figure look={PAVEL} x={560} y={1215} s={0.45} pose={P.idle(f)} emotion="calm" f={f} />
  </Frame>); };
const D7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const s = usePop()(10); return (
  <Frame t="Зимняя трасса" title="ДОРОГА ВПЕРЕДИ ЗАКРЫТА" sub="ехать нельзя" tone="red" dot={6} bpm={115} label="стоп" bg="#101620" panic={0.6}>
    <Snow f={f} wind={1.2}><Car2 x={230} y={1090} s={0.6} run /><Tractor x={720} y={1100} s={0.9} /></Snow>
    <Stamp x={540} y={520} t="ЗАКРЫТО" col={TONE.red} sc={s} rot={-4} fs={120} />
    <Figure look={PAVEL} x={460} y={1215} s={0.45} pose={P.idle(f)} emotion="shock" f={f} />
  </Frame>); };
const D8: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = ease(f, 0, 60); return (
  <Frame t="Зимняя трасса" title="СЛЕДЫ В ЛЕС" sub="от соседней машины" tone="red" dot={7} bpm={146} label="следы" bg="#0a1018" panic={1}>
    <Snow f={f} wind={1.4}><Car2 x={760} y={1090} s={0.6} />
      {[...Array(8)].map((_, i) => <ellipse key={i} cx={660 - i * 70} cy={1160 + (i % 2) * 22 - i * 8} rx={20} ry={11} fill="#6a7a90" opacity={Math.min(1, p * 9 - i)} />)}
      <rect x={0} y={780} width={160} height={200} fill="#16352a" opacity={0.7} /></Snow>
    <Figure look={PAVEL} x={400} y={1215} s={0.45} pose={P.idle(f)} emotion="shock" f={f} />
    <CTA at={at(T("Подпишись"))} />
  </Frame>); };
export const ORDER = [
  { C: D1, t: 0 }, { C: D2, t: T("Павел") }, { C: D3, t: T("Правило", 0) }, { C: D4, t: T("Огни") }, { C: D5, t: T("Правило", 1) }, { C: D6, t: T("Из") }, { C: D7, t: T("Он") }, { C: D8, t: T("потом") },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.05, vol: 0.4 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "click", t: T("аварийку"), vol: 0.3 }, { f: "pop", t: T("Правило", 1), vol: 0.4 },
  { f: "thud", t: T("Из"), vol: 0.4 }, { f: "scratch", t: T("потом"), vol: 0.4 }, { f: "ding", t: T("Подпишись"), vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
