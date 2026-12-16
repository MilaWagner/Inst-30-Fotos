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
export const KW: Record<string, string> = { "Вода": TONE.red, "каньоне": TONE.red, "гроза.": TONE.red, "Правило": TONE.yellow, "первое:": TONE.yellow, "второе:": TONE.yellow, "вверх": TONE.green, "вверх.": TONE.green };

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

const Canyon: React.FC<{ f: number; water?: number; storm?: number; children?: React.ReactNode }> = ({ f, water = 0, storm = 0, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill={`rgb(${150 - storm * 60},${110 - storm * 50},${80 - storm * 40})`} />
    <rect x={0} y={300} width={1080} height={260} fill={`rgb(${120 - storm * 90},${170 - storm * 120},${210 - storm * 130})`} />
    <path d="M 0 300 L 0 1250 L 250 1250 L 160 900 L 260 560 L 170 300 Z" fill="#8a5a3a" /><path d="M 1080 300 L 1080 1250 L 830 1250 L 920 900 L 820 560 L 910 300 Z" fill="#7a4a2e" />
    <rect x={250} y={1060} width={580} height={190} fill="#c8a070" />
    {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={300 + i * 70} cy={1100 + (i % 3) * 40} rx={22} ry={7} fill="#a8805a" />)}
    <rect x={0} y={1250 - water * 190} width={1080} height={water * 190 + 1} fill="#7a5a30" opacity={water > 0 ? 0.95 : 0} />
    {water > 0 && Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${(i * 150 + f * 7) % 1180 - 60} ${1250 - water * 190 + 10 + (i % 3) * 20} q 25 -18 50 0`} stroke="#fff" strokeWidth={6} fill="none" />)}
    {children}</g>
);
const Desert: React.FC<{ f: number; wall?: number; children?: React.ReactNode }> = ({ f, wall = 0, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#e8b868" /><rect x={0} y={300} width={1080} height={380} fill={`rgb(${120 + (1 - wall) * 60},${170 - wall * 90},${220 - wall * 150})`} />
    <path d="M 0 800 Q 270 700 540 790 T 1080 760 L 1080 1250 L 0 1250 Z" fill="#d8a050" /><path d="M 0 980 Q 300 900 600 990 T 1080 950 L 1080 1250 L 0 1250 Z" fill="#c89040" />
    {children}
    {wall > 0 && <g opacity={wall}><rect x={0} y={300} width={1080} height={950} fill="#4a2a10" opacity={0.65} />{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M ${(i * 71 + f * 11) % 1180 - 50} ${340 + (i * 97) % 880} l 80 -8`} stroke="#e8b868" strokeWidth={5} opacity={0.7} />)}</g>}</g>
);
const Jeep: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-170} y={-110} width={340} height={90} rx={20} fill="#2a5a3a" /><rect x={-90} y={-180} width={200} height={80} rx={18} fill="#3a7a4a" /><rect x={-70} y={-170} width={70} height={56} fill="#9ad0ee" /><rect x={10} y={-170} width={70} height={56} fill="#9ad0ee" />
    <circle cx={-110} cy={-10} r={36} fill="#111" /><circle cx={110} cy={-10} r={36} fill="#111" /></g>
);
const Meadow: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#9ad0ee" /><rect x={0} y={300} width={1080} height={400} fill="#bfe4f8" /><path d="M 0 720 Q 300 640 600 720 T 1080 700 L 1080 1250 L 0 1250 Z" fill="#3a7a3a" />
    <path d="M 440 1250 Q 520 1000 540 800 Q 560 1000 640 1250 Z" fill="#b89868" />
    {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M ${(i * 53) % 1080} ${900 + (i * 47) % 340} l 5 -36 l 7 36`} stroke="#2a5a2a" strokeWidth={5} fill="none" />)}
    {children}</g>
);
const Viper: React.FC<{ x: number; y: number; s?: number; f: number; up?: number }> = ({ x, y, s = 1, f, up = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -150 0 Q -100 -50 -50 0 Q 0 50 50 0 Q 90 -40 120 -10" stroke="#6a5a2a" strokeWidth={34} fill="none" strokeLinecap="round" />
    <path d="M -150 0 Q -100 -50 -50 0 Q 0 50 50 0 Q 90 -40 120 -10" stroke="#3a2a10" strokeWidth={34} fill="none" strokeLinecap="round" strokeDasharray="14 40" />
    <g transform={`translate(130 ${-10 - up * 50}) rotate(${-up * 25 + Math.sin(f / 4) * 4})`}><ellipse cx={0} cy={0} rx={44} ry={28} fill="#6a5a2a" stroke="#3a2a10" strokeWidth={5} /><circle cx={14} cy={-6} r={7} fill="#ffd22a" /><path d={`M 40 2 l ${22 + Math.sin(f / 2) * 8} 4 M 40 2 l ${22 + Math.sin(f / 2) * 8} -4`} stroke="#d02020" strokeWidth={4} /></g>
  </g>
);
const S1: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="каньон" title="ВОДА БЫСТРЕЕ ЧЕЛОВЕКА" sub="каньон" tone="red" dot={0} bpm={140} label="каньон" bg="#101018" panic={1}>
    <Canyon f={f} storm={0.8}><Figure look={ART} x={560} y={1215} s={0.5} pose={P.panic(f)} emotion="scared" f={f} /></Canyon>
  </Frame>); };
const S2: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="русло" title="ВЛАД НА ДНЕ РУСЛА" sub="гремит гроза" tone="red" dot={1} bpm={135} label="русло" bg="#101018" panic={0.9}>
    <Canyon f={f} storm={1}><Figure look={ART} x={540} y={1215} s={0.5} pose={P.idle(f)} emotion="shock" f={f} /></Canyon>
  </Frame>); };
const S3: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="правило" title="ПРАВИЛО 1" sub="уходи вверх" tone="green" dot={2} bpm={118} label="правило" bg="#101018" panic={0.6}>
    <Canyon f={f} storm={0.7}><Arrow x={820} y={800} r={-90} c="#4be08a" /><Figure look={ART} x={560} y={1215} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /></Canyon><Stamp x={540} y={420} t="ПРАВИЛО 1" col={TONE.yellow} sc={p} rot={-3} fs={100} /><Stamp x={540} y={1330} t="НЕ ЖДИ ВОДУ, ВВЕРХ" col={TONE.green} sc={q} rot={2} fs={58} />
  </Frame>); };
const S4: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="ливень" title="ЛИВЕНЬ ЗА КИЛОМЕТРЫ" sub="а вода уже идёт" tone="yellow" dot={3} bpm={130} label="ливень" bg="#101018" panic={0.8}>
    <Canyon f={f} storm={1} water={0.15}><Figure look={ART} x={540} y={1215} s={0.5} pose={P.idle(f)} emotion="scared" f={f} /></Canyon>
  </Frame>); };
const S5: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="выступ" title="ВЛАД ЛЕЗЕТ НА ВЫСТУП" sub="волна близко" tone="red" dot={4} bpm={150} label="выступ" bg="#101018" panic={1}>
    <Canyon f={f} storm={1} water={ease(f, 0, 90) * 0.55}><g transform={`translate(${540 + ease(f, 0, 80) * 220} ${1215 - ease(f, 0, 80) * 250})`}><Figure look={ART} x={0} y={0} s={0.5} pose={P.panic(f)} emotion="determined" f={f} /></g></Canyon>
  </Frame>); };
const S6: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="правило" title="ПРАВИЛО 2" sub="только вверх" tone="green" dot={5} bpm={118} label="правило" bg="#101018" panic={0.6}>
    <Canyon f={f} storm={0.8} water={0.3}><Arrow x={780} y={700} r={-90} c="#4be08a" /><g transform="translate(780 965)"><Figure look={ART} x={0} y={0} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /></g></Canyon><Stamp x={540} y={420} t="ПРАВИЛО 2" col={TONE.yellow} sc={p} rot={-3} fs={100} /><Stamp x={540} y={1330} t="НЕ ПЕРЕБЕГАЙ РУСЛО" col={TONE.green} sc={q} rot={2} fs={58} />
  </Frame>); };
const S7: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="поток" title="ПОТОК СИЛЬНЕЕ БЕГУНА" sub="не лезь в воду" tone="red" dot={6} bpm={140} label="поток" bg="#101018" panic={0.9}>
    <Canyon f={f} storm={1} water={0.8}><g transform="translate(780 965)"><Figure look={ART} x={0} y={0} s={0.5} pose={P.idle(f)} emotion="scared" f={f} /></g></Canyon>
  </Frame>); };
const S8: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="скала" title="ВЛАД НА СКАЛЕ" sub="вода ревёт внизу" tone="yellow" dot={7} bpm={115} label="скала" bg="#101018" panic={0.6}>
    <Canyon f={f} storm={0.9} water={0.9}><g transform="translate(780 965)"><Figure look={ART} x={0} y={0} s={0.5} pose={P.idle(f)} emotion="calm" f={f} /></g></Canyon>
  </Frame>); };
const S9: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); const at = useAt(); const p = usePop()(6); const q = usePop()(40); void at; void p; void q; return (
  <Frame t="утро" title="УТРОМ РУСЛО СУХОЕ" sub="Влад цел" tone="green" dot={8} bpm={100} label="утро" bg="#101018" panic={0.2}>
    <Canyon f={f} storm={0}><Figure look={ART} x={540} y={1215} s={0.5} pose={P.idle(f)} emotion="calm" f={f} /></Canyon><CTA at={at(T("Подпишись"))} />
  </Frame>); };
export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Влад", 0) }, { C: S3, t: T("Правило", 0) }, { C: S4, t: T("Ливень") }, { C: S5, t: T("Влад", 1) }, { C: S6, t: T("Правило", 1) }, { C: S7, t: T("Поток") }, { C: S8, t: T("Он") }, { C: S9, t: T("Подпишись") },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.05, vol: 0.4 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "crack", t: T("Ливень"), vol: 0.5 }, { f: "pop", t: T("Правило", 1), vol: 0.4 },
  { f: "riser", t: T("Он"), vol: 0.4 }, { f: "ding", t: T("Подпишись"), vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>;
