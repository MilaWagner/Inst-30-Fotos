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
export const KW: Record<string, string> = { "Второй": TONE.red, "лось": TONE.red, "дышит.": TONE.red, "правило": TONE.yellow, "первое:": TONE.yellow, "второе:": TONE.yellow, "ближний.": TONE.green, "тормозе": TONE.green, "быстро.": TONE.red, "фары,": TONE.red, "Подпишись,": TONE.yellow };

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

const RUSLAN = mk({ skin: "#d8a47c", skinD: "#b9845c", hair: "#1a1a1a", top: "#555d6a", topD: "#444b56", pants: "#222", style: "short", beard: true });
const Moose: React.FC<{ x: number; y: number; s?: number; f: number; flip?: boolean; eyes?: boolean }> = ({ x, y, s = 1, f, flip = false, eyes = false }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={6} rx={170} ry={20} fill="#000" opacity={0.3} />
    {[-110, -60, 60, 110].map((lx, i) => <rect key={i} x={lx - 14} y={-230} width={28} height={230} rx={10} fill="#2a1a10" />)}
    <ellipse cx={0} cy={-290} rx={170} ry={100} fill="#4a3220" stroke="#1a100a" strokeWidth={7} />
    <path d="M 120 -330 L 200 -420 L 260 -400 L 270 -330 Z" fill="#4a3220" stroke="#1a100a" strokeWidth={7} />
    <g transform="translate(240 -420)">
      <ellipse cx={0} cy={0} rx={70} ry={50} fill="#5a3f2a" stroke="#1a100a" strokeWidth={7} /><ellipse cx={50} cy={24} rx={40} ry={30} fill="#3a2a1c" />
      <circle cx={-6} cy={-12} r={12} fill={eyes ? "#ff4d5a" : "#ffefe0"} /><circle cx={-4} cy={-10} r={5} fill="#1a0a08" />
      <path d="M -30 -40 l -60 -90 l 20 -10 l 30 50 l 20 -80 l 24 4 l -14 90 M 10 -44 l 40 -110 l 24 8 l -30 80 l 70 -50 l 14 20 l -80 80" stroke="#c8b08a" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </g>
);
const Road: React.FC<{ f: number; children?: React.ReactNode; dim?: number; speed?: number }> = ({ f, children, dim = 0.3, speed = 1 }) => (
  <g>
    <rect x={0} y={300} width={1080} height={950} fill="#06101c" />
    {[60, 220, 420, 640, 860, 1020].map((x, i) => <Tree key={i} x={x} y={760 + (i % 2) * 20} s={0.8} col="#0e2a1c" />)}
    <polygon points="440,780 640,780 1080,1250 0,1250" fill="#2a2a32" />
    {[...Array(6)].map((_, i) => { const t = ((i / 6 + f * 0.012 * speed) % 1); return <rect key={i} x={535 - t * 25} y={790 + t * t * 430} width={10 + t * 30} height={20 + t * 90} fill="#e0e0e0" />; })}
    {children}
    <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={dim} />
  </g>
);
const Beams: React.FC<{ o?: number }> = ({ o = 0.2 }) => <path d="M 440 1250 L 120 800 L 960 800 L 640 1250 Z" fill="#fff6c0" opacity={o} />;

const Mr: React.FC<{ f: number; x?: number; y?: number; s?: number; eyes?: boolean }> = ({ f, x = 540, y = 1050, s = 1, eyes }) => <Moose x={x} y={y} s={s} f={f} flip eyes={eyes} />;
const M1: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Frame t="Ночная трасса" title="ВТОРОЙ ЛОСЬ В ЛОБОВОЕ" sub="смотрит в упор" tone="red" dot={0} bpm={135} label="лось" bg="#05080e" panic={1}>
    <Road f={f} dim={0.2} speed={0}><Beams /><Mr f={f} s={1.2} y={1100} eyes /></Road>
  </Frame>); };
const M2: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Frame t="Ночная трасса" title="РУСЛАН НЕ ДЫШИТ" sub="замер за рулём" tone="red" dot={1} bpm={125} label="тихо" bg="#05080e" panic={0.9}>
    <Road f={f} dim={0.2} speed={0}><Beams /><Mr f={f} s={1.1} y={1090} /></Road>
    <Figure look={RUSLAN} x={200} y={1215} s={0.4} pose={P.panic(f)} emotion="scared" f={f} />
  </Frame>); };
const M3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Rule n={1} place="Ночная трасса" sub="дальний свет ослепит" stamp="ОСТАВЬ БЛИЖНИЙ" col={TONE.green} tone="green" dot={2} bg={<Road f={f} dim={0.2} speed={0}><Beams o={0.1} /><Mr f={f} s={1.1} y={1090} /></Road>}>
    <Figure look={RUSLAN} x={200} y={1215} s={0.4} pose={P.idle(f)} emotion="determined" f={f} />
  </Rule>); };
const M4: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const d = ease(f, 10, 60); return (
  <Frame t="Ночная трасса" title="ЛОСЬ ДЕЛАЕТ ШАГ" sub="к машине" tone="red" dot={3} bpm={145} label="шаг" bg="#05080e" panic={1}>
    <Road f={f} dim={0.2} speed={0}><Beams o={0.12} /><Mr f={f} s={1.1 + d * 0.3} y={1090 + d * 40} /></Road>
    <Figure look={RUSLAN} x={200} y={1215} s={0.4} pose={P.panic(f)} emotion="scared" f={f} />
  </Frame>); };
const M5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Rule n={2} place="Ночная трасса" sub="жди, пока уйдёт" stamp="НОГА НА ТОРМОЗЕ" col={TONE.yellow} tone="yellow" dot={4} bg={<Road f={f} dim={0.2} speed={0}><Beams o={0.1} /><Mr f={f} s={1.4} y={1130} /></Road>}>
    <Figure look={RUSLAN} x={200} y={1215} s={0.4} pose={P.idle(f)} emotion="determined" f={f} />
  </Rule>); };
const M6: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Frame t="Ночная трасса" title="ТЕНЬ РОГОВ ПО СТЕКЛУ" sub="Руслан неподвижен" tone="yellow" dot={5} bpm={140} label="тень" bg="#05080e" panic={1}>
    <Road f={f} dim={0.2} speed={0}><Beams o={0.1} /><g opacity={0.8}><Mr f={f} s={1.6} y={1180} /></g></Road>
    <Figure look={RUSLAN} x={200} y={1215} s={0.4} pose={P.panic(f)} emotion="shock" f={f} />
  </Frame>); };
const M7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const d = ease(f, at(T("уходит")), at(T("деревья.")) + 10); return (
  <Frame t="Ночная трасса" title="ЛОСЬ УХОДИТ ЗА ДЕРЕВЬЯ" sub="разворачивается" tone="green" dot={6} bpm={105} label="ушёл" bg="#05080e" panic={0.4}>
    <Road f={f} dim={0.2} speed={0}><Beams o={0.12} /><Mr f={f} x={540 + d * 380} y={1100 - d * 250} s={1.3 - d * 0.7} /></Road>
    <Figure look={RUSLAN} x={200} y={1215} s={0.4} pose={P.idle(f)} emotion="calm" f={f} />
  </Frame>); };
const M8: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return (
  <Frame t="Ночная трасса" title="РУСЛАН ВЫДЫХАЕТ" sub="включает передачу" tone="green" dot={6} bpm={100} label="выдох" bg="#05080e" panic={0.3}>
    <Road f={f} dim={0.2} speed={0.5}><Beams o={0.15} /></Road>
    <Figure look={RUSLAN} x={300} y={1215} s={0.45} pose={P.idle(f)} emotion="calm" f={f} />
  </Frame>); };
const M9: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const l = ease(f, 0, 50); return (
  <Frame t="Ночная трасса" title="ФАРЫ В ЗЕРКАЛЕ" sub="приближаются быстро" tone="red" dot={7} bpm={150} label="фары" bg="#030508" panic={1}>
    <Road f={f} dim={0.25} speed={0}><Beams o={0.1} /></Road>
    <g transform="translate(540 480)"><rect x={-300} y={-110} width={600} height={220} rx={30} fill="#0a0c12" stroke="#555" strokeWidth={10} />
      <circle cx={-60 - l * 20} cy={0} r={14 + l * 46} fill="#fff6c0" /><circle cx={60 + l * 20} cy={0} r={14 + l * 46} fill="#fff6c0" /></g>
    <Figure look={RUSLAN} x={200} y={1215} s={0.4} pose={P.panic(f)} emotion="shock" f={f} />
    <CTA at={at(T("Подпишись"))} />
  </Frame>); };
export const ORDER = [
  { C: M1, t: 0 }, { C: M2, t: T("Руслан", 0) }, { C: M3, t: T("Правило", 0) }, { C: M4, t: T("Лось", 1) }, { C: M5, t: T("Правило", 1) }, { C: M6, t: T("Руслан", 1) }, { C: M7, t: T("Лось", 2) }, { C: M8, t: T("Руслан", 2) }, { C: M9, t: T("Но") },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "thud", t: 0.05, vol: 0.6 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "scratch", t: T("Лось", 1), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 },
  { f: "riser", t: T("Но"), vol: 0.5 }, { f: "ding", t: T("Подпишись"), vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
