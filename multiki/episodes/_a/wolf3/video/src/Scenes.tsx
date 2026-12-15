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
export const KW: Record<string, string> = { "тулупе": TONE.yellow, "молчит.": TONE.red, "правило": TONE.yellow, "первое:": TONE.yellow, "второе:": TONE.yellow, "руки.": TONE.green, "костра,": TONE.green, "егерь": TONE.yellow, "десятки.": TONE.red, "костру.": TONE.red, "Подпишись,": TONE.yellow };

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





const MAX = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#6a3a20", top: "#34495e", topD: "#233342", pants: "#2d3552", style: "cap" });


const Wolf: React.FC<{ x: number; y: number; s?: number; f: number; flip?: boolean; calm?: boolean }> = ({ x, y, s = 1, f, flip = false, calm = false }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={6} rx={110} ry={14} fill="#000" opacity={0.35} />
    <ellipse cx={0} cy={-70} rx={100} ry={55} fill="#4a4f58" /><rect x={-80} y={-40} width={22} height={44} fill="#3a3f48" /><rect x={50} y={-40} width={22} height={44} fill="#3a3f48" />
    <path d="M -100 -90 Q -150 -110 -140 -60" stroke="#4a4f58" strokeWidth={22} fill="none" />
    <g transform={`translate(95 ${-100 + Math.sin(f / 9) * 3})`}><ellipse rx={50} ry={38} fill="#5a606a" /><path d="M -20 -30 L -10 -68 L 8 -32 Z M 10 -30 L 26 -64 L 34 -26 Z" fill="#3a3f48" /><path d="M 30 8 L 90 18 L 36 32 Z" fill="#6a707a" /><circle cx={70} cy={16} r={7} fill="#111" />
      <circle cx={14} cy={-8} r={8} fill={calm ? "#ffd070" : "#ffec60"} /><circle cx={14} cy={-8} r={20} fill={calm ? "#ffd070" : "#ffec60"} opacity={0.3} />
      {!calm && <path d="M 40 22 L 44 36 L 52 24 L 60 38 L 66 24" stroke="#fff" strokeWidth={4} fill="none" />}</g>
  </g>
);
const Forest2: React.FC<{ f: number; children?: React.ReactNode; fire?: number }> = ({ f, children, fire = 0 }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#0b1626" />
    {[60, 220, 380, 560, 720, 900, 1040].map((x, i) => <g key={i}><rect x={x - 16} y={420 + (i % 3) * 30} width={32} height={500} fill="#050c0a" /><path d={`M ${x - 110} 700 L ${x} ${380 + (i % 3) * 30} L ${x + 110} 700 Z`} fill="#06130f" /></g>)}
    <rect x={0} y={900} width={1080} height={350} fill="#10241a" />
    <circle cx={900} cy={380} r={46} fill="#e8eef8" opacity={0.85} />
    {fire > 0 && <g transform="translate(540 1150)"><circle r={200} fill="#ff9a30" opacity={0.18 * fire} /><path d={`M -40 0 L ${Math.sin(f / 2) * 8} ${-120 * fire} L 40 0 Z`} fill="#ff7a20" /><path d={`M -20 0 L ${Math.sin(f / 3) * 6} ${-70 * fire} L 20 0 Z`} fill="#ffd040" /></g>}
    {children}</g>
);

const RANGER2 = mk({ skin: "#d8a888", skinD: "#b88868", hair: "#3a2a1a", top: "#e67e22", topD: "#b85e12", pants: "#2d3a2d", style: "cap" });
const Tracks: React.FC<{ a?: number }> = ({ a = 1 }) => (<g opacity={a}>{[...Array(8)].map((_, i) => <g key={i}><ellipse cx={80 + i * 55} cy={1000 + i * 25} rx={16} ry={9} fill="#05110c" /><ellipse cx={108 + i * 55} cy={1015 + i * 25} rx={16} ry={9} fill="#05110c" /></g>)}</g>);

const Rl: React.FC<{ n: number; sub: string; stamp: string; col: string; tone: any; dot: number; children?: React.ReactNode }> = ({ n, sub, stamp, col, tone, dot, children }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Ночной лес · костёр" title={`ПРАВИЛО ${n}`} sub={sub} tone={tone} dot={dot} bpm={118} label="правило" bg="#0a1020" panic={0.5}>
      <Forest2 f={f} fire={1}>{children}</Forest2>
      <Stamp x={540} y={420} t={`ПРАВИЛО ${n}`} col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      <Stamp x={540} y={1330} t={stamp} col={col} sc={st} rot={2} fs={60} />
    </Frame>
  );
};
const CTA: React.FC<{ at: number }> = ({ at }) => { const c = usePop()(Math.max(0, at - 2)); return <Stamp x={540} y={1345} t="ПОДПИШИСЬ — ЗАВТРА ЧАСТЬ 4" col={TONE.yellow} sc={c} rot={-2} fs={56} />; };
const YE: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => (<g opacity={a}><circle cx={x} cy={y} r={10} fill="#ffec60" /><circle cx={x + 40} cy={y} r={10} fill="#ffec60" /><circle cx={x} cy={y} r={28} fill="#ffec60" opacity={0.25} /><circle cx={x + 40} cy={y} r={28} fill="#ffec60" opacity={0.25} /></g>);
const Tulup: React.FC<{ f: number; x?: number }> = ({ f, x = 330 }) => <Figure look={RANGER2} x={x} y={1215} s={0.5} pose={P.idle(f)} emotion="calm" f={f} />;
const W1: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const d = ease(f, 0, 50); return (
  <Frame t="Ночной лес · костёр" title="ИЗ ТЕМНОТЫ ВЫШЕЛ ЧЕЛОВЕК" sub="сел к огню" tone="red" dot={0} bpm={125} label="гость" bg="#0a1020" panic={0.9}>
    <Forest2 f={f} fire={1}><Tulup f={f} x={140 + d * 190} /><Figure look={MAX} x={800} y={1215} s={0.5} pose={P.panic(f)} emotion="scared" f={f} /></Forest2>
  </Frame>); };
const W2: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Frame t="Ночной лес · костёр" title="МАКСИМ МОЛЧИТ" sub="у огня двое" tone="red" dot={1} bpm={115} label="тихо" bg="#0a1020" panic={0.8}>
    <Forest2 f={f} fire={1}><Tulup f={f} /><Figure look={MAX} x={800} y={1215} s={0.5} pose={P.idle(f)} emotion="scared" f={f} /></Forest2>
  </Frame>); };
const W3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Rl n={1} sub="не угрожай" stamp="ПОКАЖИ ПУСТЫЕ РУКИ" col={TONE.green} tone="green" dot={2}>
    <Tulup f={f} /><Figure look={MAX} x={800} y={1215} s={0.5} pose={P.idle(f)} emotion="determined" f={f} />
    <g transform="translate(720 1000)"><circle r={26} fill="#e0b090" stroke="#222" strokeWidth={4} /><circle cx={-30} cy={30} r={26} fill="#e0b090" stroke="#222" strokeWidth={4} /></g>
  </Rl>); };
const W4: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Frame t="Ночной лес · костёр" title="ОН ЕГЕРЬ" sub="идёт за стаей три дня" tone="yellow" dot={3} bpm={105} label="егерь" bg="#0a1020" panic={0.4}>
    <Forest2 f={f} fire={1}><Tulup f={f} /><Figure look={MAX} x={800} y={1215} s={0.5} pose={P.idle(f)} emotion="calm" f={f} /></Forest2>
  </Frame>); };
const W5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Rl n={2} sub="огонь держит волков" stamp="НЕ ОТХОДИ ОТ КОСТРА" col={TONE.yellow} tone="yellow" dot={4}>
    <Tulup f={f} /><Figure look={MAX} x={760} y={1215} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /><YE x={100} y={900} a={0.6} /><YE x={900} y={940} a={0.6} />
  </Rl>); };
const W6: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const g = ease(f, 10, 60); return (
  <Frame t="Ночной лес · костёр" title="ПЛАМЯ ПОДНИМАЕТСЯ ВЫШЕ" sub="егерь бросает ветки" tone="yellow" dot={5} bpm={115} label="огонь" bg="#0a1020" panic={0.5}>
    <Forest2 f={f} fire={1 + g * 1.2}><Tulup f={f} /><Figure look={MAX} x={800} y={1215} s={0.5} pose={P.idle(f)} emotion="calm" f={f} /></Forest2>
  </Frame>); };
const W7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const a = ease(f, 0, 50); return (
  <Frame t="Ночной лес" title="ЖЁЛТЫЕ ГЛАЗА В ЛЕСУ" sub="их уже десятки" tone="red" dot={6} bpm={140} label="глаза" bg="#050a10" panic={1}>
    <Forest2 f={f} fire={1.4}>{[...Array(14)].map((_, i) => <YE key={i} x={60 + ((i * 197) % 960)} y={760 + ((i * 83) % 260)} a={Math.min(1, a * 14 - i * 0.9)} />)}<Tulup f={f} /><Figure look={MAX} x={800} y={1215} s={0.5} pose={P.panic(f)} emotion="scared" f={f} /></Forest2>
  </Frame>); };
const W8: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const v = ease(f, 20, 80); return (
  <Frame t="Ночной лес · костёр" title="УТРОМ ВОЖАК ВЫЙДЕТ К КОСТРУ" sub="егерь шепчет" tone="red" dot={7} bpm={146} label="вожак" bg="#050a10" panic={1}>
    <Forest2 f={f} fire={1.2}><g opacity={v}><Wolf x={900} y={1000} s={0.9} f={f} flip /></g><YE x={120} y={880} a={0.8} /><Tulup f={f} /><Figure look={MAX} x={720} y={1215} s={0.5} pose={P.panic(f)} emotion="shock" f={f} /></Forest2>
    <CTA at={at(T("Подпишись"))} />
  </Frame>); };
export const ORDER = [
  { C: W1, t: 0 }, { C: W2, t: T("Максим") }, { C: W3, t: T("Правило", 0) }, { C: W4, t: T("Человек", 1) }, { C: W5, t: T("Правило", 1) }, { C: W6, t: T("Егерь", 1) }, { C: W7, t: T("лесу") }, { C: W8, t: T("Егерь", 2) },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.05, vol: 0.4 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 }, { f: "crack", t: T("бросает"), vol: 0.5 },
  { f: "riser", t: T("лесу"), vol: 0.5 }, { f: "ding", t: T("Подпишись"), vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
