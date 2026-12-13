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
export const KW: Record<string, string> = { правило: TONE.yellow, первое: TONE.yellow, второе: TONE.yellow, третье: TONE.yellow, медведь: TONE.red, "медведь.": TONE.red, свет: TONE.yellow, газ: TONE.red, "сигналь,": TONE.red, глаза: TONE.red, "глаза.": TONE.red, рацию: TONE.blue, "рацию,": TONE.blue, "нашли?": TONE.red, глохнет: TONE.red, "глохнет.": TONE.red };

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

const RANGER = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#6a3a1a", top: "#3a5a3a", topD: "#2a4a2a", pants: "#2a2a2a", style: "bun" });
const Cabin: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#0e1018" /><rect x={0} y={880} width={1080} height={370} fill="#1a1c24" />
    <rect x={80} y={380} width={920} height={400} rx={30} fill="#10203a" stroke="#000" strokeWidth={8} />{children}</g>
);
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Ночь 3 · дорога" title="ТЫ САДИШЬСЯ В МАШИНУ" sub="за рулём егерь" tone="yellow" dot={0} bpm={110} label="спасение?" bg="#0a1020" panic={0.5}>
      <Night f={f}><Car x={540} y={1130} s={1.5} lights /><Figure look={RANGER} x={360} y={1190} s={0.45} pose={P.idle(f)} emotion="determined" f={f} /></Night>
    </Frame>
  );
};
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("восемь")) - 4);
  return (
    <Frame t="Машина" title="ВОСЕМЬ МИНУТ" sub="он идёт по твоему следу" tone="red" dot={1} bpm={124} label="время" bg="#0a1020" panic={0.7}>
      <Cabin f={f}><Closeup look={RANGER} cx={540} cy={700} size={2.2} emotion="determined" f={f} /></Cabin>
      {b > 0 && <Stamp x={540} y={440} t="8 МИНУТ" col={TONE.red} sc={b} rot={-3} fs={130} />}
    </Frame>
  );
};
const RuleScene: React.FC<{ n: number; sub: string; stamp: string; col: string; tone: any; dot: number; children?: React.ReactNode }> = ({ n, sub, stamp, col, tone, dot, children }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Ночь 3 · машина" title={`ПРАВИЛО ${n}`} sub={sub} tone={tone} dot={dot} bpm={110} label="правило" bg="#0a1020" panic={0.5}>
      <Cabin f={f}>{children}</Cabin>
      <Stamp x={540} y={420} t={`ПРАВИЛО ${n}`} col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      <Stamp x={540} y={1330} t={stamp} col={col} sc={st} rot={2} fs={80} />
    </Frame>
  );
};
const S3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={1} sub="без света и открытых окон" stamp="СВЕТ ВЫКЛЮЧЕН" col={TONE.yellow} tone="yellow" dot={2}><g transform="translate(540 600)"><circle r={90} fill="#222" stroke="#ffe08a" strokeWidth={8} /><path d="M -50 50 L 50 -50" stroke="#ff3a3a" strokeWidth={14} /></g></RuleScene>; };
const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const p = usePop()(at(T("красную")) - 4);
  return (
    <Frame t="Карта" title="МЕДВЕДЬ ХОДИТ ЗА МАШИНАМИ" sub="третий день" tone="red" dot={3} bpm={118} label="след" bg="#0a1020" panic={0.7}>
      <rect x={0} y={300} width={1080} height={950} fill="#cdbf94" />
      <path d="M 100 1100 Q 400 900 520 700 T 960 420" stroke="#6a5a3a" strokeWidth={14} fill="none" strokeDasharray="30 18" />
      {p > 0 && <><circle cx={680} cy={620} r={60 * p} fill="#e02a2a" opacity={0.9} /><circle cx={680} cy={620} r={110 * p} fill="none" stroke="#e02a2a" strokeWidth={8} /></>}
    </Frame>
  );
};
const S5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={2} sub="не газуй и не сигналь" stamp="МЕДЛЕННО НАЗАД" col={TONE.green} tone="green" dot={4}><g transform="translate(540 600)"><path d="M -120 0 H 120 M 50 -60 L 130 0 L 50 60" stroke="#3aff7a" strokeWidth={16} fill="none" transform="scale(-1 1)" /></g></RuleScene>; };
const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const e = ease(f, at(T("Двигатель")), at(T("глохнет")) + 8);
  return (
    <Frame t="Дорога" title="МЕДВЕДЬ НА ДОРОГЕ" sub="двигатель глохнет" tone="red" dot={5} bpm={134} label="стоп" bg="#0a1020" panic={0.95}>
      <Night f={f}><Car x={300} y={1130} s={1.2} lights={e < 0.5} /><Bear x={800} y={1190} s={0.9} f={f} mood="look" /></Night>
      {e > 0.5 && <Stamp x={540} y={440} t="ГЛОХНЕТ" col={TONE.red} sc={e} rot={-3} fs={120} />}
    </Frame>
  );
};
const S7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={3} sub="оставайся внутри" stamp="НЕ СМОТРИ В ГЛАЗА" col={TONE.red} tone="red" dot={6}><Closeup look={RANGER} cx={540} cy={700} size={2.2} emotion="scared" f={f} /></RuleScene>; };
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const s = ease(f, 0, dur);
  return (
    <Frame t="Капот" title="МЕДВЕДЬ У КАПОТА" sub="он смотрит не на вас" tone="red" dot={6} bpm={140} label="рядом" bg="#0a1020" panic={1}>
      <Night f={f}><Car x={540} y={1130} s={1.5} /><Bear x={540} y={1190 - s * 30} s={0.8 + s * 0.5} f={f} mood="look" /></Night>
    </Frame>
  );
};
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("шёпот")) - 4);
  const fade = ease(f, dur - 14, dur - 2);
  return (
    <Frame t="Машина" title="РАЦИЯ ВКЛЮЧАЕТСЯ САМА" sub="«вы её нашли?»" tone="red" dot={7} bpm={150} label="шёпот" bg="#050505" panic={1}>
      <rect x={0} y={300} width={1080} height={950} fill="#0a0a0e" />
      <g transform="translate(540 820)"><rect x={-110} y={-200} width={220} height={400} rx={24} fill="#2a2a30" stroke="#000" strokeWidth={8} /><rect x={-70} y={-150} width={140} height={90} fill="#3aff7a" opacity={0.5 + 0.3 * Math.sin(f / 3)} /><line x1={60} y1={-200} x2={60} y2={-330} stroke="#000" strokeWidth={10} /></g>
      {b > 0 && <Bubble x={540} y={470} t="ВЫ ЕЁ НАШЛИ?" sc={b} col="#ffdde0" fs={56} />}
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={fade} />
    </Frame>
  );
};
export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Она") }, { C: S3, t: T("Правило", 0) }, { C: S4, t: T("Егерь") }, { C: S5, t: T("Правило", 1) }, { C: S6, t: T("Впереди") },
  { C: S7, t: T("Правило", 2) }, { C: S8, t: T("Медведь", 4) }, { C: S9, t: T("рацию") },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 }, { f: "pop", t: T("Правило", 2), vol: 0.4 },
  { f: "thud", t: T("глохнет"), vol: 0.6 }, { f: "thud", t: T("капоту"), vol: 0.5 }, { f: "scratch", t: T("включается"), vol: 0.4 }, { f: "whoosh", t: T("шёпот"), vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
