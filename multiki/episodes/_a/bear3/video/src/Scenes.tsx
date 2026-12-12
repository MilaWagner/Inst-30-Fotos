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
export const KW: Record<string, string> = {
  правило: TONE.yellow, первое: TONE.yellow, второе: TONE.yellow, медведь: TONE.red, "медведь.": TONE.red, следит: TONE.red, ними: TONE.red, воде: TONE.green, ручью: TONE.green, ждут: TONE.red, голос: TONE.red, "голос.": TONE.red, садись: TONE.red, канистру: TONE.red, двое: TONE.red, следы: TONE.yellow, фары: TONE.yellow,
};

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
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const o = ease(f, at(T("выходят")) - 4, at(T("выходят")) + 20);
  return (
    <Frame t="Ночь 2 · лес" title="ИЗ МАШИНЫ ВЫХОДЯТ ДВОЕ" sub="один с канистрой" tone="red" dot={0} bpm={118} label="погоня" bg="#0a1020" panic={0.7}>
      <Night f={f}>
        <Car x={220} y={1130} s={1.1} lights />
        <Figure look={STR1} x={560 + o * 40} y={1190} s={0.5} pose={P.idle(f)} emotion="determined" f={f} />
        <Figure look={STR2} x={820} y={1190} s={0.52} pose={P.idle(f)} emotion="determined" f={f} fat={1.2} />
        <g transform="translate(640 1000)" opacity={ease(f, at(T("несёт")), at(T("канистру")))}><rect x={-26} y={-34} width={52} height={64} rx={8} fill="#c0361a" stroke="#000" strokeWidth={5} /><rect x={-12} y={-48} width={24} height={16} fill="#222" /></g>
      </Night>
    </Frame>
  );
};
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Ночь 2 · лес" title="СЛЕДЫ" sub="он читает твои следы" tone="yellow" dot={1} bpm={112} label="следы" bg="#0a1020" panic={0.6}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a1c10" />
      {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${200 + i * 170} ${1000 - i * 110 + (i % 2) * 40}) rotate(${-15 + i * 6})`} opacity={Math.min(1, f / (8 + i * 4))}><ellipse rx={36} ry={62} fill="#120a04" /><ellipse cy={-76} rx={26} ry={16} fill="#120a04" /></g>)}
      <Closeup look={STR2} cx={760} cy={600} size={2.1} emotion="determined" f={f} />
    </Frame>
  );
};
const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const rule = usePop()(6);
  return (
    <Frame t="Ночь 2 · лес" title="ПРАВИЛО 1" sub="не прячься там, где тебя уже ждут" tone="yellow" dot={2} bpm={116} label="ловушка" bg="#0a1020" panic={0.6}>
      <Night f={f} dim={0.45}>
        <g transform="translate(300 1120)"><ellipse rx={130} ry={90} fill="#14301a" stroke="#06140a" strokeWidth={6} /><Eyes x={-30} y={-20} o={0.6 + 0.4 * Math.sin(f / 5)} /></g>
        <path d="M 330 1200 L 800 1200" stroke="#ff4d5a" strokeWidth={0} />
        <Stamp x={540} y={420} t="ПРАВИЛО 1" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
        <Stamp x={540} y={1330} t="НЕ ПРЯЧЬСЯ ТАМ" col={TONE.red} sc={usePop()(30)} rot={2} fs={70} />
      </Night>
    </Frame>
  );
};
const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const w = ease(f, at(T("идут")) - 4, dur);
  return (
    <Frame t="Ночь 2 · лес" title="ОНИ ИДУТ К КУСТАМ" sub="прямо туда, где ты был бы" tone="red" dot={3} bpm={132} label="близко" bg="#0a1020" panic={0.9}>
      <Night f={f} dim={0.45}>
        <g transform="translate(820 1120)"><ellipse rx={130} ry={90} fill="#14301a" stroke="#06140a" strokeWidth={6} /></g>
        <Figure look={STR1} x={120 + w * 420} y={1190} s={0.5} pose={P.run(f)} emotion="determined" f={f} />
        <Figure look={STR2} x={-80 + w * 420} y={1190} s={0.52} pose={P.run(f)} emotion="determined" f={f} fat={1.2} />
      </Night>
    </Frame>
  );
};
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const c = ease(f, at(T("ползёшь")), dur);
  return (
    <Frame t="Ночь 2 · лес" title="ТЫ ПОЛЗЁШЬ К РУЧЬЮ" sub="тихо, пока они ищут" tone="yellow" dot={3} bpm={128} label="ползком" bg="#0a1020" panic={0.8}>
      <Night f={f} dim={0.45}>
        <Stream f={f} />
        <Figure look={LENA} x={120 + c * 520} y={1150} s={0.42} pose={P.run(f)} emotion="scared" f={f} />
      </Night>
    </Frame>
  );
};
const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const rule = usePop()(6);
  return (
    <Frame t="Ночь 2 · лес" title="ПРАВИЛО 2" sub="иди по воде: запах смывается" tone="yellow" dot={4} bpm={112} label="вода" bg="#0a1020" panic={0.5}>
      <Night f={f} dim={0.4}>
        <Stream f={f} />
        <Figure look={LENA} x={300 + Math.min(f, 80) * 6} y={1130} s={0.42} pose={P.run(f)} emotion="determined" f={f} />
        <Stamp x={540} y={420} t="ПРАВИЛО 2" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      </Night>
    </Frame>
  );
};
const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("кричит")));
  return (
    <Frame t="Ночь 2 · лес" title="ОН НЕ МОГ УЙТИ ДАЛЕКО" sub="собака потеряла след" tone="red" dot={5} bpm={124} label="поиск" bg="#0a1020" panic={0.8}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a1810" />
      <Closeup look={STR1} cx={540} cy={820} size={3.4} emotion="shock" f={f} />
      {b > 0 && <Bubble x={540} y={470} t="ОН НЕ МОГ УЙТИ ДАЛЕКО!" sc={b} col="#ffdde0" fs={44} />}
    </Frame>
  );
};
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = ease(f, at(T("стоит")) - 6, at(T("медведь")) + 10);
  return (
    <Frame t="Ночь 2 · лес" title="НА СКЛОНЕ — МЕДВЕДЬ" sub="второй видит его первым" tone="red" dot={5} bpm={136} label="склон" bg="#0a1020" panic={0.9}>
      <Night f={f} dim={0.45}>
        <g opacity={b}><Bear x={800} y={950} s={0.55} f={f} mood="look" gx={-1} /></g>
        <Figure look={STR2} x={260} y={1190} s={0.52} pose={P.idle(f)} emotion="scared" f={f} fat={1.2} />
      </Night>
    </Frame>
  );
};
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const st = usePop()(at(T("Он", 0)) - 4);
  return (
    <Frame t="Ночь 2 · лес" title="ОН СЛЕДИТ ЗА НИМИ" sub="не за тобой" tone="red" dot={6} bpm={140} label="понимание" bg="#0a1020" panic={0.9}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a1810" />
      <Closeup look={LENA} cx={540} cy={860} size={3.3} emotion="shock" f={f} />
      <Stamp x={540} y={440} t="ЗА НИМИ" col={TONE.red} sc={st} rot={-4} fs={130} />
    </Frame>
  );
};
const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const k = ease(f, at(T("Фары")) - 8, dur);
  return (
    <Frame t="Утро · дорога" title="ТЫ ВЫХОДИШЬ К ДОРОГЕ" sub="фары" tone="yellow" dot={6} bpm={120} label="дорога" bg="#0a1020" panic={0.7}>
      <Forest f={f} sky="#4a3a6a" col="#16352a" />
      <rect x={0} y={1100} width={1080} height={150} fill="#2a2a30" />
      <Figure look={LENA} x={220} y={1190} s={0.46} pose={P.idle(f)} emotion="scared" f={f} />
      <g opacity={k}><Car x={1100 - k * 380} y={1160} s={0.9 + k * 0.3} lights /></g>
    </Frame>
  );
};
const S11: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const w = ease(f, at(T("Окно")), at(T("опускается")) + 10);
  return (
    <Frame t="Утро · дорога" title="ОКНО ОПУСКАЕТСЯ" sub="машина остановилась" tone="red" dot={7} bpm={132} label="окно" bg="#0a1020" panic={0.9}>
      <Forest f={f} sky="#4a3a6a" col="#16352a" />
      <rect x={0} y={1100} width={1080} height={150} fill="#2a2a30" />
      <Figure look={LENA} x={200} y={1190} s={0.46} pose={P.idle(f)} emotion="shock" f={f} />
      <g transform="translate(760 1130) scale(1.6)"><rect x={-120} y={-80} width={240} height={80} rx={20} fill="#2a2a34" /><rect x={-70} y={-130} width={140} height={60} rx={16} fill="#3a3a48" /><rect x={-50} y={-122} width={100} height={44} fill="#050505" /><rect x={-50} y={-122} width={100} height={44 * (1 - w)} fill="#7a90a8" /><circle cx={-85} cy={0} r={28} fill="#111" /><circle cx={85} cy={0} r={28} fill="#111" /></g>
    </Frame>
  );
};
const S12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("садись")) - 6);
  return (
    <Frame t="Утро · дорога" title="САДИСЬ" sub="голос из темноты" tone="red" dot={7} bpm={140} label="голос" bg="#050505" panic={1}>
      <rect x={0} y={300} width={1080} height={950} fill="#050505" />
      <Eyes x={470} y={760} o={0.7 + 0.3 * Math.sin(f / 5)} />
      {b > 0 && <Bubble x={540} y={470} t="САДИСЬ." sc={b} col="#ffdde0" fs={64} />}
    </Frame>
  );
};
const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const st = usePop()(at(T("самый")) - 6);
  const fade = ease(f, dur - 14, dur - 2);
  return (
    <Frame t="Утро · дорога" title="ТОТ САМЫЙ ГОЛОС" sub="ты его знаешь" tone="red" dot={7} bpm={150} label="узнала" bg="#050505" panic={1}>
      <rect x={0} y={300} width={1080} height={950} fill="#1a0a0a" />
      <Closeup look={LENA} cx={540} cy={860} size={3.3} emotion="shock" f={f} />
      <Stamp x={540} y={440} t="ТОТ САМЫЙ" col={TONE.red} sc={st} rot={-3} fs={120} />
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={fade} />
    </Frame>
  );
};

export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Второй", 0) }, { C: S3, t: T("Правило", 0) }, { C: S4, t: T("Они") }, { C: S5, t: T("Ты", 0) }, { C: S6, t: T("Правило", 1) },
  { C: S7, t: T("Один", 1) }, { C: S8, t: T("Второй", 1) }, { C: S9, t: T("Ты", 1) }, { C: S10, t: T("Ты", 2) }, { C: S11, t: T("Машина", 0) }, { C: S12, t: T("Голос") }, { C: S13, t: T("Это") },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 }, { f: "thud", t: T("двое"), vol: 0.5 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 },
  { f: "rustle", t: T("кустам"), vol: 0.5 }, { f: "whoosh", t: T("воде"), vol: 0.4 }, { f: "thud", t: T("медведь"), vol: 0.6 }, { f: "thud", t: T("ними"), vol: 0.6 },
  { f: "whoosh", t: T("Машина"), vol: 0.5 }, { f: "scratch", t: T("Голос"), vol: 0.35 }, { f: "thud", t: T("самый"), vol: 0.6 },
];

export const Cover: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ background: "#0a0d18" }}><rect width={1080} height={1920} fill="#07140c" /></svg>
);
