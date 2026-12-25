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
export const KW: Record<string, string> = { "Лестница": TONE.red, "сторону.": TONE.red, "Правило": TONE.yellow, "первое:": TONE.yellow, "второе:": TONE.yellow, "держись": TONE.green, "ровно": TONE.green };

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

const Woods: React.FC<{ f: number; dusk?: number; children?: React.ReactNode }> = ({ f, dusk = 0, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill={dusk ? "#1a2a22" : "#8fc07a"} /><rect x={0} y={300} width={1080} height={380} fill={dusk ? "#26344a" : "#a8d8f0"} />
    {Array.from({ length: 9 }, (_, i) => <g key={i}><rect x={40 + i * 125} y={560 + (i % 3) * 40} width={36} height={620} fill="#5a3a22" /><path d={`M ${i * 125 - 20} ${700 + (i % 3) * 40} L ${58 + i * 125} ${400 + (i % 3) * 40} L ${i * 125 + 136} ${700 + (i % 3) * 40} Z`} fill={dusk ? "#0e3a22" : "#2a7a3a"} /></g>)}
    <rect x={0} y={1150} width={1080} height={100} fill={dusk ? "#243a2a" : "#6aa860"} />
    {children}</g>
);
const Beach: React.FC<{ f: number; jelly?: number; children?: React.ReactNode }> = ({ f, jelly = 0, children }) => (
  <g><rect x={0} y={300} width={1080} height={400} fill="#a8d8f0" /><rect x={0} y={650} width={1080} height={300} fill="#2a8ac8" /><rect x={0} y={900} width={1080} height={350} fill="#f0d890" />
    {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${i * 230 - 40} ${720 + (i % 2) * 60} q 30 -${14 + Math.sin(f / 6 + i) * 6} 60 0 t 60 0`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.6} />)}
    <circle cx={880} cy={440} r={90} fill="#ffe060" />
    {jelly > 0 && <g transform={`translate(${300 + Math.sin(f / 10) * 40} ${780 + Math.cos(f / 8) * 20})`}><path d="M -70 0 Q 0 -110 70 0 Z" fill="#c8a0ff" opacity={0.85} />{[-45, -15, 15, 45].map((x, i) => <path key={i} d={`M ${x} 0 q 12 40 0 80`} stroke="#c8a0ff" strokeWidth={6} fill="none" />)}</g>}
    {children}</g>
);
const Snowy: React.FC<{ f: number; fire?: number; children?: React.ReactNode }> = ({ f, fire = 0, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#e8f0f8" /><rect x={0} y={300} width={1080} height={380} fill="#9ab8d8" />
    {Array.from({ length: 5 }, (_, i) => <g key={i}><rect x={80 + i * 230} y={600} width={30} height={420} fill="#4a3a2a" /><path d={`M ${i * 230 + 10} 760 L ${95 + i * 230} 440 L ${i * 230 + 180} 760 Z`} fill="#2a5a40" /><path d={`M ${i * 230 + 50} 560 L ${95 + i * 230} 440 L ${i * 230 + 140} 560 Z`} fill="#fff" /></g>)}
    {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={(i * 97 + f * 2) % 1080} cy={(320 + i * 41 + f * 4) % 1250} r={5} fill="#fff" opacity={0.9} />)}
    {fire > 0 && <g transform="translate(760 1190)"><path d="M -50 0 Q -40 -90 0 -150 Q 40 -90 50 0 Z" fill="#ff7a1a" /><path d="M -25 0 Q -20 -50 0 -80 Q 20 -50 25 0 Z" fill="#ffd22a" /></g>}
    {children}</g>
);

const Desert: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#e8c888" /><rect x={0} y={300} width={1080} height={420} fill="#ffe9b0" /><circle cx={860} cy={460} r={110} fill="#ffb020" />
    <path d="M 0 760 L 260 560 L 520 760 Z" fill="#b98858" /><path d="M 420 760 L 760 520 L 1080 760 Z" fill="#a67848" />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${i * 190} 1190 q 90 -${30 + Math.sin(f / 15 + i) * 6} 190 0`} stroke="#d0a868" strokeWidth={8} fill="none" />)}
    {children}</g>
);
const Room: React.FC<{ f: number; kind?: number; children?: React.ReactNode }> = ({ f, kind = 0, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill={kind === 2 ? "#a8aab4" : "#e8e0d0"} /><rect x={0} y={1000} width={1080} height={250} fill={kind === 2 ? "#78787f" : "#a88860"} />
    {kind === 0 && <g><rect x={120} y={640} width={500} height={360} fill="#d8d0c0" stroke="#666" strokeWidth={6} />{[0, 1, 2].map((i) => <circle key={i} cx={220 + i * 140} cy={780} r={50} fill="#444" />)}<rect x={700} y={480} width={240} height={300} fill="#bde0f8" stroke="#666" strokeWidth={8} /></g>}
    {kind === 1 && <g><rect x={700} y={480} width={240} height={300} fill="#bde0f8" stroke="#666" strokeWidth={8} /><rect x={140} y={700} width={420} height={300} fill="#d0c8b8" stroke="#666" strokeWidth={6} /></g>}
    {kind === 2 && <g><rect x={300} y={480} width={480} height={640} fill="#9aa0ae" stroke="#444" strokeWidth={10} /><line x1={540} y1={480} x2={540} y2={1120} stroke="#444" strokeWidth={8} /><rect x={820} y={700} width={70} height={160} fill="#444" /><circle cx={855} cy={740} r={22} fill="#e04030" /></g>}
    {children}</g>
);
const S1: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="лестница" title="ЛЕСТНИЦА КАЧНУЛАСЬ" sub="не тянись в сторону" tone="red" dot={0} bpm={140} label="лестница" bg="#101018" panic={1}>
    <Room f={f} kind={1}><Figure look={ART} x={540} y={1215} s={0.5} pose={P.panic(f)} emotion="scared" f={f} /></Room>
  </Frame>); };
const S2: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="лампочка" title="ФЁДОР НА ВЫСОТЕ" sub="меняет лампочку" tone="red" dot={1} bpm={135} label="лампочка" bg="#101018" panic={0.9}>
    <Room f={f} kind={1}><Figure look={ART} x={540} y={1215} s={0.5} pose={P.idle(f)} emotion="shock" f={f} /></Room>
  </Frame>); };
const S3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="правило" title="ПРАВИЛО 1" sub="держись двумя" tone="green" dot={2} bpm={118} label="правило" bg="#101018" panic={0.6}>
    <Room f={f} kind={1}><Figure look={ART} x={540} y={1215} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /></Room><Stamp x={540} y={420} t="ПРАВИЛО 1" col={TONE.yellow} sc={p} rot={-3} fs={100} /><Stamp x={540} y={1330} t="ДЕРЖИСЬ ДВУМЯ" col={TONE.green} sc={q} rot={2} fs={58} />
  </Frame>); };
const S4: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="опора" title="ТРИ ТОЧКИ" sub="дают равновесие" tone="red" dot={3} bpm={135} label="опора" bg="#101018" panic={0.9}>
    <Room f={f} kind={1}><Figure look={ART} x={540} y={1215} s={0.5} pose={P.idle(f)} emotion="scared" f={f} /></Room>
  </Frame>); };
const S5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="спуск" title="ФЁДОР СПУСКАЕТСЯ" sub="медленно" tone="yellow" dot={4} bpm={120} label="спуск" bg="#101018" panic={0.7}>
    <Room f={f} kind={1}><Figure look={ART} x={540} y={1215} s={0.5} pose={P.idle(f)} emotion="calm" f={f} /></Room>
  </Frame>); };
const S6: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="правило" title="ПРАВИЛО 2" sub="ставь ровно" tone="green" dot={5} bpm={118} label="правило" bg="#101018" panic={0.6}>
    <Room f={f} kind={1}><Figure look={ART} x={540} y={1215} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /></Room><Stamp x={540} y={420} t="ПРАВИЛО 2" col={TONE.yellow} sc={p} rot={-3} fs={100} /><Stamp x={540} y={1330} t="СТАВЬ РОВНО" col={TONE.green} sc={q} rot={2} fs={58} />
  </Frame>); };
const S7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="помощь" title="ПОМОЩНИК" sub="даёт устойчивость" tone="yellow" dot={6} bpm={120} label="помощь" bg="#101018" panic={0.7}>
    <Room f={f} kind={1}><Figure look={ART} x={540} y={1215} s={0.5} pose={P.idle(f)} emotion="calm" f={f} /></Room>
  </Frame>); };
const S8: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="обувь" title="ФЁДОР ОБУЛСЯ" sub="в нескользкую обувь" tone="green" dot={7} bpm={105} label="обувь" bg="#101018" panic={0.3}>
    <Room f={f} kind={1}><Figure look={ART} x={540} y={1215} s={0.5} pose={P.idle(f)} emotion="calm" f={f} /></Room>
  </Frame>); };
const S9: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="тихо" title="ФЁДОР ЦЕЛ" sub="он на земле" tone="green" dot={8} bpm={100} label="тихо" bg="#101018" panic={0.2}>
    <Room f={f} kind={1}><Figure look={ART} x={540} y={1215} s={0.5} pose={P.idle(f)} emotion="calm" f={f} /></Room><CTA at={at(T("Подпишись"))} />
  </Frame>); };
export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Фёдор", 0) }, { C: S3, t: T("Правило", 0) }, { C: S4, t: T("Три", 0) }, { C: S5, t: T("Фёдор", 1) }, { C: S6, t: T("Правило", 1) }, { C: S7, t: T("Помощник", 0) }, { C: S8, t: T("Потом", 0) }, { C: S9, t: T("Подпишись", 0) },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.05, vol: 0.4 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "crack", t: T("Три", 0), vol: 0.5 }, { f: "pop", t: T("Правило", 1), vol: 0.4 },
  { f: "ding", t: T("Подпишись"), vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
