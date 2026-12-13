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
export const KW: Record<string, string> = { правило: TONE.yellow, первое: TONE.yellow, второе: TONE.yellow, третье: TONE.yellow, автобус: TONE.blue, "маршрута,": TONE.red, "геолокацию,": TONE.green, молоток: TONE.yellow, "выход,": TONE.yellow, "темноту,": TONE.red, "двенадцать.": TONE.red, "парк.": TONE.red, "просыпаются.": TONE.red, "поле.": TONE.red };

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




const MARINA = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#6a3a1a", top: "#8a5a7a", topD: "#6a3a5a", pants: "#2d3552", style: "long" });
const Bus: React.FC<{ f: number; dark?: number; children?: React.ReactNode }> = ({ f, dark = 0.4, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#0a0c14" />
    <rect x={60} y={380} width={960} height={720} rx={30} fill="#1c2230" stroke="#000" strokeWidth={8} />
    {[0, 1, 2].map((i) => <rect key={i} x={110 + i * 310} y={430} width={260} height={200} rx={14} fill="#05080f" stroke="#444" strokeWidth={5} />)}
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${240 + i * 310} 900)`}><rect x={-90} y={-130} width={180} height={190} rx={22} fill="#3a2a40" /><ellipse cx={0} cy={-150} rx={48} ry={52} fill="#c8a080" /></g>)}
    <rect x={60} y={1100} width={960} height={140} fill="#14161e" />
    {children}
    <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={dark} /></g>
);
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Ночной автобус" title="АВТОБУС СВЕРНУЛ" sub="с маршрута в темноту" tone="blue" dot={0} bpm={104} label="не жди" bg="#0a1020" panic={0.5}>
      <Bus f={f} dark={0.2} />
    </Frame>
  );
};
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Автобус" title="ТОЛЬКО ПОЛЕ" sub="навигатор показывает пустоту" tone="red" dot={1} bpm={112} label="поле" bg="#0a1020" panic={0.7}>
      <Bus f={f} dark={0.2}><Figure look={MARINA} x={540} y={1190} s={0.5} pose={P.panic(f)} emotion="scared" f={f} /></Bus>
    </Frame>
  );
};
const RuleScene: React.FC<{ n: number; sub: string; stamp: string; col: string; tone: any; dot: number; children?: React.ReactNode }> = ({ n, sub, stamp, col, tone, dot, children }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Автобус" title={`ПРАВИЛО ${n}`} sub={sub} tone={tone} dot={dot} bpm={110} label="правило" bg="#0a1020" panic={0.5}>
      <Bus f={f} dark={0.35}>{children}</Bus>
      <Stamp x={540} y={420} t={`ПРАВИЛО ${n}`} col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      <Stamp x={540} y={1330} t={stamp} col={col} sc={st} rot={2} fs={74} />
    </Frame>
  );
};
const Pin: React.FC<{ x: number; y: number }> = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path d="M 0 0 C -60 -80 -60 -160 0 -160 C 60 -160 60 -80 0 0 Z" fill="#e02a2a" stroke="#fff" strokeWidth={6} /><circle cx={0} cy={-110} r={22} fill="#fff" /></g>;
const S3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={1} sub="отправь геолокацию близким" stamp="ОТПРАВЬ ГЕОЛОКАЦИЮ" col={TONE.green} tone="green" dot={2}><Pin x={540} y={760} /><Figure look={MARINA} x={300} y={1190} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /></RuleScene>; };
const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Салон" title="ВСЕ СПЯТ" sub="и не просыпаются" tone="red" dot={3} bpm={120} label="тишина" bg="#0a1020" panic={0.8}>
      <Bus f={f} dark={0.3}><Figure look={MARINA} x={800} y={1190} s={0.45} pose={P.panic(f)} emotion="scared" f={f} /></Bus>
    </Frame>
  );
};
const S5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={2} sub="молоток и запасной выход" stamp="ЗАПОМНИ ВЫХОД" col={TONE.yellow} tone="yellow" dot={4}><rect x={420} y={560} width={240} height={150} fill="#e02a2a" stroke="#fff" strokeWidth={6} /><text x={540} y={660} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={70} fill="#fff">ВЫХОД</text><Figure look={MARINA} x={300} y={1190} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /></RuleScene>; };
const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const o = ease(f, at(T("Двери")), at(T("открываются")) + 10);
  return (
    <Frame t="Поле" title="ДВЕРИ ОТКРЫЛИСЬ САМИ" sub="автобус встал посреди поля" tone="red" dot={5} bpm={132} label="стоп" bg="#0a1020" panic={0.9}>
      <Bus f={f} dark={0.25}><rect x={780} y={700} width={150 * o} height={400} fill="#cfd8e0" opacity={0.55} /><Figure look={MARINA} x={380} y={1190} s={0.5} pose={P.panic(f)} emotion="scared" f={f} /></Bus>
    </Frame>
  );
};
const S7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={3} sub="не выходи в темноту" stamp="ЗВОНИ 112 ИЗ САЛОНА" col={TONE.red} tone="red" dot={6}><Figure look={MARINA} x={540} y={1190} s={0.55} pose={P.idle(f)} emotion="scared" f={f} /></RuleScene>; };
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("парк")) - 20);
  const fade = ease(f, dur - 14, dur - 2);
  return (
    <Frame t="Салон" title="ВАШ АВТОБУС В ПАРКЕ" sub="два часа назад" tone="red" dot={7} bpm={150} label="диспетчер" bg="#050505" panic={1}>
      <rect x={0} y={300} width={1080} height={950} fill="#0a0a0e" />
      <g transform="translate(540 820)"><rect x={-150} y={-260} width={300} height={520} rx={34} fill="#10141c" stroke="#cfd8e0" strokeWidth={8} /><rect x={-125} y={-220} width={250} height={440} rx={16} fill="#1a2434" /><text x={0} y={-20} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={60} fill="#3aff7a">ДИСПЕТЧЕР</text></g>
      {b > 0 && <Bubble x={540} y={470} t="ВАШ АВТОБУС УШЁЛ В ПАРК" sc={b} col="#ffdde0" fs={46} />}
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={fade} />
    </Frame>
  );
};
export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Марина") }, { C: S3, t: T("Правило", 0) }, { C: S4, t: T("Все") }, { C: S5, t: T("Правило", 1) }, { C: S6, t: T("Автобус", 1) },
  { C: S7, t: T("Правило", 2) }, { C: S8, t: T("Телефон") },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 }, { f: "pop", t: T("Правило", 2), vol: 0.4 },
  { f: "thud", t: T("тормозит"), vol: 0.5 }, { f: "whoosh", t: T("Двери"), vol: 0.4 }, { f: "scratch", t: T("звонит"), vol: 0.4 }, { f: "thud", t: T("парк"), vol: 0.5 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
