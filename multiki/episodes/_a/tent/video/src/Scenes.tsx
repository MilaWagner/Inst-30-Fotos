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
export const KW: Record<string, string> = { правило: TONE.yellow, первое: TONE.yellow, второе: TONE.yellow, третье: TONE.yellow, медведь: TONE.red, "выбегай.": TONE.red, "глаза,": TONE.yellow, "громко,": TONE.green, "подальше,": TONE.green, "дрожит.": TONE.red, "рюкзак.": TONE.red };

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





const ARTEM = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#6a3a20", top: "#2e7d4f", topD: "#1f5a37", pants: "#2d3552", style: "cap" });

const Camp: React.FC<{ f: number; fire?: number; dawn?: number; children?: React.ReactNode }> = ({ f, fire = 0, dawn = 0, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill={dawn ? "#5a6a8a" : "#0d1a2c"} />
    <rect x={0} y={300} width={1080} height={420} fill={dawn ? "#c98a6a" : "#101c34"} opacity={dawn ? 0.8 : 1} />
    {[80, 300, 560, 820, 1000].map((x, i) => <path key={i} d={`M ${x - 90} 760 L ${x} ${480 - (i % 2) * 40} L ${x + 90} 760 Z`} fill={dawn ? "#2f4a3a" : "#07120f"} />)}
    <rect x={0} y={760} width={1080} height={490} fill={dawn ? "#566a4a" : "#14241a"} />
    <circle cx={880} cy={400} r={50} fill="#e8eef8" opacity={dawn ? 0 : 0.9} />
    {fire > 0 && <g transform="translate(250 1130)"><circle r={90} fill="#ff9a30" opacity={0.2 * fire} /><path d="M -30 0 L 0 -70 L 30 0 Z" fill="#ff7a20" opacity={fire} /></g>}
    {children}</g>
);
const Tent: React.FC<{ x: number; y: number; glow?: number; shake?: number }> = ({ x, y, glow = 0, shake = 0 }) => (
  <g transform={`translate(${x + shake} ${y})`}><path d="M -230 0 L 0 -290 L 230 0 Z" fill="#d8742a" stroke="#6a3410" strokeWidth={8} /><path d="M -60 0 L 0 -150 L 60 0 Z" fill="#2a1408" /><ellipse cx={0} cy={-90} rx={70} ry={90} fill="#ffd070" opacity={glow * 0.55} /></g>
);
const S1: React.FC<{ dur: number }> = () => {
  const f = useCurrentFrame();
  return (
    <Frame t="Ночной лес · палатка" title="МЕДВЕДЬ У ПАЛАТКИ" sub="не выбегай" tone="red" dot={0} bpm={110} label="ночь" bg="#0a1020" panic={0.7}>
      <Camp f={f}><Tent x={400} y={1150} glow={0.6} /><Bear x={850} y={1220} s={0.55} f={f} mood="look" gx={-1} /></Camp>
    </Frame>
  );
};
const S2: React.FC<{ dur: number }> = () => {
  const f = useCurrentFrame();
  return (
    <Frame t="В палатке" title="ХРУСТ ЗА СТЕНКОЙ" sub="что-то тяжёлое" tone="red" dot={1} bpm={125} label="хруст" bg="#0a1020" panic={0.9}>
      <Camp f={f}><Tent x={540} y={1180} glow={0.8} shake={Math.sin(f * 1.5) * 3} /><Figure look={ARTEM} x={540} y={1190} s={0.38} pose={P.panic(f)} emotion="scared" f={f} /></Camp>
    </Frame>
  );
};
const RuleScene: React.FC<{ n: number; sub: string; stamp: string; col: string; tone: any; dot: number; children?: React.ReactNode }> = ({ n, sub, stamp, col, tone, dot, children }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Ночь" title={`ПРАВИЛО ${n}`} sub={sub} tone={tone} dot={dot} bpm={118} label="правило" bg="#0a1020" panic={0.6}>
      <Camp f={f}>{children}</Camp>
      <Stamp x={540} y={420} t={`ПРАВИЛО ${n}`} col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      <Stamp x={540} y={1330} t={stamp} col={col} sc={st} rot={2} fs={74} />
    </Frame>
  );
};
const S3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={1} sub="свет злит зверя" stamp="НЕ СВЕТИ В ГЛАЗА" col={TONE.red} tone="red" dot={2}><Tent x={400} y={1150} glow={0.5} /><Bear x={850} y={1220} s={0.55} f={f} mood="look" gx={-1} /><g transform="translate(400 1060)"><Figure look={ARTEM} x={0} y={120} s={0.3} pose={P.idle(f)} emotion="determined" f={f} /></g></RuleScene>; };
const S4: React.FC<{ dur: number }> = () => {
  const f = useCurrentFrame(); const at = useAt();
  const p = ease(f, 0, 60);
  return (
    <Frame t="Ночь" title="ЛАПА ПО ПАЛАТКЕ" sub="медленно" tone="red" dot={3} bpm={140} label="лапа" bg="#0a1020" panic={1}>
      <Camp f={f}><Tent x={540} y={1180} glow={0.6} shake={Math.sin(f * 0.8) * 5 * p} /><g transform={`translate(${900 - p * 190} 1010) rotate(${-15 + p * 10})`}><ellipse rx={60} ry={130} fill="#5a3218" stroke="#2a160a" strokeWidth={6} />{[-24, 0, 24].map((d) => <path key={d} d={`M ${d} 110 l 0 30`} stroke="#eee" strokeWidth={9} strokeLinecap="round" />)}</g></Camp>
    </Frame>
  );
};
const S5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={2} sub="пусть поймёт, что здесь человек" stamp="ГОВОРИ СПОКОЙНО" col={TONE.green} tone="green" dot={4}><Tent x={540} y={1180} glow={0.7} /><Bear x={880} y={1230} s={0.5} f={f} mood="calm" gx={-1} /></RuleScene>; };
const S6: React.FC<{ dur: number }> = () => {
  const f = useCurrentFrame();
  return (
    <Frame t="В палатке" title="ГОЛОС ДРОЖИТ" sub="но он говорит" tone="yellow" dot={5} bpm={130} label="голос" bg="#0a1020" panic={0.9}>
      <Camp f={f}><Tent x={540} y={1180} glow={0.8} shake={Math.sin(f * 2) * 2} /><Figure look={ARTEM} x={540} y={1190} s={0.38} pose={P.panic(f)} emotion="scared" f={f} /></Camp>
    </Frame>
  );
};
const S7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={3} sub="запах манит зверя" stamp="ЕДУ — ПОДАЛЬШЕ" col={TONE.yellow} tone="yellow" dot={6}><Tent x={400} y={1170} glow={0.4} /><g transform="translate(760 1160)"><rect x={-50} y={-70} width={100} height={70} rx={10} fill="#8a5a2a" stroke="#3a2210" strokeWidth={5} /><path d="M -50 -40 H 50" stroke="#3a2210" strokeWidth={5} /></g></RuleScene>; };
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = ease(f, at(T("Медведь")) - 4, at(T("Медведь")) + 10);
  return (
    <Frame t="Рассвет" title="МЕДВЕДЬ С РЮКЗАКОМ" sub="у потухшего костра" tone="red" dot={7} bpm={146} label="что?!" bg="#050505" panic={1}>
      <Camp f={f} dawn={1}><Tent x={250} y={1170} glow={0} /><g opacity={b}><Bear x={760} y={1230} s={0.6} f={f} mood="look" gx={-1} /><rect x={650} y={1000} width={90} height={120} rx={14} fill="#2e7d4f" stroke="#12331f" strokeWidth={6} /></g><Figure look={ARTEM} x={420} y={1190} s={0.42} pose={P.panic(f)} emotion="shock" f={f} /></Camp>
    </Frame>
  );
};
export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Артём", 0) }, { C: S3, t: T("Правило", 0) }, { C: S4, t: T("Лапа") }, { C: S5, t: T("Правило", 1) }, { C: S6, t: T("Артём", 1) },
  { C: S7, t: T("Правило", 2) }, { C: S8, t: T("Артём", 2) },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 }, { f: "crack", t: T("хрустят"), vol: 0.5 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 }, { f: "pop", t: T("Правило", 2), vol: 0.4 },
  { f: "thud", t: T("Лапа"), vol: 0.6 }, { f: "scratch", t: T("проводит"), vol: 0.4 }, { f: "ding", t: T("Медведь"), vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
