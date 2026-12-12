import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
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
export const KW: Record<string, string> = { фары: TONE.yellow, мужчин: TONE.red, сигнал: TONE.red, открывай: TONE.red, тише: TONE.yellow, правило: TONE.yellow, четвёртое: TONE.yellow, пятое: TONE.yellow, прячься: TONE.green, люк: TONE.yellow, подвал: TONE.blue, отцом: TONE.red, заодно: TONE.red, боится: TONE.green, замирают: TONE.red, света: TONE.yellow, мама: TONE.green, женский: TONE.green };


const BOY_A = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#2a1a14", top: "#8a6a3c", topD: "#6a4e28", pants: "#2d3552", style: "hood" });
const ANYA = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#2a1a14", top: "#8a78c4", topD: "#6a58a4", pants: "#2d3552", style: "short" });
const MAN = mk({ skin: "#d8a47c", skinD: "#b9845c", hair: "#222", top: "#8a2a2a", pants: "#333", style: "bald", mustache: true, bigEars: true });
const MOM = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#2a1a14", top: "#7a3a5a", pants: "#2d3552", style: "long" });
const KID2 = mk({ skin: "#d8a47c", skinD: "#b9845c", hair: "#222", top: "#2a2a2a", pants: "#222", style: "cap", mustache: true });
const KID = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#caa060", top: "#c43a3a", topD: "#9a2a2a", pants: "#2d3552", style: "hood" });
const Dacha: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <rect x={0} y={300} width={1080} height={950} fill="#2a1810" /><rect x={0} y={1060} width={1080} height={190} fill="#3a2414" />
    <rect x={720} y={420} width={250} height={290} rx={10} fill="#0d1428" stroke="#6a4a2a" strokeWidth={10} /><circle cx={850} cy={500} r={34} fill="#dfe8ff" />
    <rect x={90} y={560} width={260} height={500} rx={14} fill="#33302c" stroke="#111" strokeWidth={6} /><rect x={130} y={720} width={180} height={140} rx={12} fill="#120a06" />
    <ellipse cx={220} cy={800} rx={60 + Math.sin(f / 5) * 6} ry={50 + Math.sin(f / 3) * 8} fill="#ff9a2a" opacity={0.9} /><ellipse cx={220} cy={820} rx={34} ry={30} fill="#ffd86a" />
    <rect x={190} y={360} width={60} height={200} fill="#2a2724" />
    <circle cx={220} cy={820} r={380} fill="#ff9a2a" opacity={0.07 + 0.03 * Math.sin(f / 6)} />
    {children}
  </g>
);


const Yard: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#0a1228" /><circle cx={860} cy={420} r={46} fill="#eef2ff" opacity={0.8} />
    <rect x={0} y={1000} width={1080} height={250} fill="#141a14" />
    <rect x={560} y={560} width={460} height={460} fill="#2a1a10" /><path d="M 540 560 L 790 400 L 1040 560 Z" fill="#1a0f08" />
    <rect x={730} y={700} width={110} height={160} fill="#d9b13a" opacity={0.7} />{children}</g>
);
const Cellar: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#0c0e14" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={40 + i * 210} y={320} width={170} height={900} fill="#151822" />)}
    <rect x={0} y={1120} width={1080} height={130} fill="#06070a" />{children}</g>
);
const Hatch: React.FC<{ x: number; y: number; open: number }> = ({ x, y, open }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-160} y={-20} width={320} height={40} fill="#2a1a10" stroke="#000" strokeWidth={5} />
    <path d={`M -160 -20 L -160 ${-20 - open * 150} L 160 ${-20 - open * 150} L 160 -20 Z`} fill="#4a3220" stroke="#000" strokeWidth={6} opacity={open > 0 ? 1 : 0} /></g>
);
// 1
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const off = ease(f, at(T("гаснут")), at(T("гаснут")) + 14);
  return (
    <Frame t="Ночь · дача" title="ФАРЫ ГАСНУТ" sub="хлопают двери" tone="red" dot={0} bpm={132} label="приехали" bg="#0a1020" panic={0.9}>
      <Yard f={f}>
        <g transform="translate(260 1120)"><rect x={-150} y={-90} width={300} height={90} rx={22} fill="#2a2a34" /><rect x={-90} y={-150} width={180} height={64} rx={18} fill="#3a3a48" /><circle cx={-95} cy={0} r={32} fill="#111" /><circle cx={95} cy={0} r={32} fill="#111" />
          <path d="M 150 -50 L 520 -140 L 520 20 Z" fill="#fff6c0" opacity={0.35 * (1 - off)} /><circle cx={140} cy={-50} r={16} fill="#fff6c0" opacity={1 - off} /></g>
      </Yard>
    </Frame>
  );
};
// 2
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("мужчин")) - 6);
  return (
    <Frame t="Ночь · дача" title="ТРОЕ ВО ДВОРЕ" sub="среди них тот, что был на крыльце" tone="red" dot={1} bpm={138} label="трое" bg="#0a1020" panic={1}>
      <Yard f={f}>
        {[220, 420, 620].map((x, i) => <Figure key={i} look={i === 1 ? MAN : KID2} x={x} y={1190} s={0.5} pose={P.idle(f)} emotion="determined" f={f} fat={1.2} />)}
        {b > 0 && <Stamp x={540} y={440} t="ТРОЕ" col={TONE.red} sc={b} rot={-3} fs={150} />}
      </Yard>
    </Frame>
  );
};
// 3
const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("сигнал")) - 4); const k = Math.max(0, Math.sin(f * 0.9));
  return (
    <Frame t="Ночь · дача" title="КАШЕЛЬ" sub="это сигнал" tone="red" dot={2} bpm={146} label="открывай" bg="#0a1020" panic={1}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a1810" />
      <g transform={`translate(0 ${k * 8})`}><Closeup look={KID} cx={540} cy={860} size={3.3} emotion="sad" f={f} kid /></g>
      <Bubble x={780} y={520} t="КХЕ-КХЕ" sc={Math.min(1, 0.5 + k)} col="#fff" fs={56} />
      <Stamp x={540} y={1130} t="СИГНАЛ" col={TONE.red} sc={b} rot={-3} fs={100} />
    </Frame>
  );
};
// 4
const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("тише")) - 6);
  return (
    <Frame t="Ночь · дача" title="РУКА НА РОТ" sub="Аня шепчет" tone="yellow" dot={3} bpm={128} label="тише" bg="#0a1020" panic={0.8}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a1810" />
      <Closeup look={ANYA} cx={640} cy={860} size={3.0} emotion="scared" f={f} />
      <g transform="translate(330 900)"><Closeup look={KID} cx={0} cy={0} size={2.1} emotion="sad" f={f} kid /><ellipse cx={20} cy={130} rx={70} ry={40} fill="#f0c4a4" stroke="#000" strokeWidth={5} /></g>
      <Stamp x={540} y={440} t="ТИШЕ" col={TONE.yellow} sc={b} rot={-4} fs={140} />
    </Frame>
  );
};
// 5
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const rule = usePop()(6);
  return (
    <Frame t="Ночь · дача" title="ПРАВИЛО 4" sub="не беги из дома, а прячься в нём" tone="yellow" dot={4} bpm={116} label="прячься" bg="#0a1020" panic={0.6}>
      <rect x={0} y={300} width={1080} height={950} fill="#12204a" />
      <g transform="translate(540 800)"><path d="M -220 40 L 0 -160 L 220 40 V 260 H -220 Z" fill="#6a4a2a" stroke="#000" strokeWidth={8} /><rect x={-50} y={110} width={100} height={150} fill="#2a1a0a" /><path d="M -270 50 L 0 -200 L 270 50" fill="none" stroke="#000" strokeWidth={10} />
        <path d="M -330 -60 L -330 120 M -330 120 L -380 70 M -330 120 L -280 70" stroke={TONE.green} strokeWidth={0} /></g>
      <Stamp x={540} y={420} t="ПРАВИЛО 4" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
    </Frame>
  );
};
// 6
const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const o = ease(f, at(T("ковром")) - 10, at(T("ковром")) + 8);
  return (
    <Frame t="Ночь · дача" title="ЛЮК ПОД КОВРОМ" sub="тайный вход в подвал" tone="yellow" dot={4} bpm={112} label="укрытие" bg="#0a1020" panic={0.5}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a1a10" />
      <path d="M 120 980 L 960 980 L 1080 1240 L 0 1240 Z" fill="#3a2414" stroke="#000" strokeWidth={6} />
      <g transform={`translate(540 ${1040})`}><rect x={-230} y={-24} width={460} height={70} fill="#8a2a2a" stroke="#000" strokeWidth={6} transform={`translate(${-o * 460} 0)`} opacity={1 - o * 0.6} />
        <rect x={-120} y={-10} width={240} height={36} fill="#1a1008" stroke="#000" strokeWidth={5} opacity={o} /></g>
    </Frame>
  );
};
// 7
const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const d = ease(f, at(T("спускаются")), at(T("подвал")) + 20);
  return (
    <Frame t="Ночь · подвал" title="ВНИЗ" sub="в подвал вдвоём" tone="blue" dot={5} bpm={110} label="темно" bg="#0a1020" panic={0.5}>
      <Cellar f={f}>
        <rect x={420} y={300} width={240} height={30} fill="#fff6c0" opacity={0.5 * (1 - d)} />
        <Figure look={ANYA} x={420} y={1150 - (1 - d) * 100} s={0.46} pose={P.idle(f)} emotion="scared" f={f} />
        <Figure look={KID} x={640} y={1170 - (1 - d) * 100} s={0.34} pose={P.idle(f)} emotion="sad" f={f} kid />
        <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={0.3} />
      </Cellar>
    </Frame>
  );
};
// 8
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("девочка")) - 4);
  return (
    <Frame t="Ночь · подвал" title="ШАГИ НАД ГОЛОВОЙ" sub="он зовёт" tone="red" dot={5} bpm={142} label="слышно всё" bg="#0a1020" panic={1}>
      <Cellar f={f}>
        <path d="M 400 300 L 680 300 L 760 700 L 320 700 Z" fill="#fff6c0" opacity={0.12} />
        <g transform="translate(540 340)"><ellipse rx={90} ry={30} fill="#000" /><path d="M -60 0 L 60 0 L 40 -120 L -40 -120 Z" fill="#000" opacity={0.7} /></g>
        <Figure look={ANYA} x={420} y={1170} s={0.46} pose={P.idle(f)} emotion="scared" f={f} />
        <Figure look={KID} x={640} y={1190} s={0.34} pose={P.idle(f)} emotion="sad" f={f} kid />
        {b > 0 && <Bubble x={540} y={560} t="ДЕВОЧКА, МЫ ЗНАЕМ, ТЫ ВНУТРИ" sc={b} col="#ffdde0" fs={36} />}
      </Cellar>
    </Frame>
  );
};
// 9
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Ночь · подвал" title="МАЛЬЧИК ПЛАЧЕТ" sub="и качает головой" tone="red" dot={6} bpm={136} label="он не с ними" bg="#0a1020" panic={0.9}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a1810" />
      <g transform={`translate(${Math.sin(f * 0.5) * 14} 0)`}><Closeup look={KID} cx={540} cy={860} size={3.3} emotion="sad" f={f} kid /></g>
    </Frame>
  );
};
// 10
const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const rule = usePop()(6);
  return (
    <Frame t="Ночь · подвал" title="ПРАВИЛО 5" sub="кто боится вместе с тобой, тот на твоей стороне" tone="yellow" dot={6} bpm={112} label="союзник" bg="#0a1020" panic={0.5}>
      <Cellar f={f}>
        <Figure look={ANYA} x={400} y={1170} s={0.5} pose={P.idle(f)} emotion="determined" f={f} />
        <Figure look={KID} x={680} y={1190} s={0.38} pose={P.idle(f)} emotion="scared" f={f} kid />
        <Stamp x={540} y={420} t="ПРАВИЛО 5" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      </Cellar>
    </Frame>
  );
};
// 11
const S11: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Ночь · подвал" title="ТИШИНА" sub="шаги замерли" tone="red" dot={7} bpm={150} label="он над люком" bg="#0a1020" panic={1}>
      <Cellar f={f}>
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={330 + ((i * 97) % 420)} cy={340 + ((f * 3 + i * 70) % 500)} r={4} fill="#aab" opacity={0.6} />)}
        <g transform="translate(540 340)"><ellipse rx={110} ry={34} fill="#000" /></g>
        <Figure look={ANYA} x={420} y={1170} s={0.46} pose={P.idle(f)} emotion="shock" f={f} />
        <Figure look={KID} x={640} y={1190} s={0.34} pose={P.idle(f)} emotion="scared" f={f} kid />
      </Cellar>
    </Frame>
  );
};
// 12
const S12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const o = ease(f, at(T("Скрипит")), at(T("люка")) + 10);
  return (
    <Frame t="Ночь · подвал" title="СКРИП" sub="крышка люка" tone="red" dot={7} bpm={156} label="свет" bg="#0a1020" panic={1}>
      <Cellar f={f}>
        <path d={`M ${540 - 60 * o} 300 L ${540 + 60 * o} 300 L ${700 + 120 * o} 1120 L ${380 - 120 * o} 1120 Z`} fill="#fff6c0" opacity={0.28 * o} />
        <Figure look={ANYA} x={420} y={1170} s={0.46} pose={P.idle(f)} emotion="shock" f={f} />
        <Figure look={KID} x={640} y={1190} s={0.34} pose={P.idle(f)} emotion="scared" f={f} kid />
      </Cellar>
    </Frame>
  );
};
// 13
const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("Аня", 1)) - 4); const fade = ease(f, dur - 14, dur - 2);
  return (
    <Frame t="Ночь · подвал" title="ЖЕНСКИЙ ГОЛОС" sub="Аня, это я. Мама." tone="green" dot={7} bpm={120} label="кто это?" bg="#0a1020" panic={0.8}>
      <rect x={0} y={300} width={1080} height={950} fill="#0c0e14" />
      <path d="M 340 300 L 740 300 L 900 1250 L 180 1250 Z" fill="#fff6c0" opacity={0.2} />
      <g opacity={0.9}><Closeup look={MOM} cx={540} cy={800} size={2.6} emotion="calm" f={f} /></g>
      {b > 0 && <Bubble x={540} y={470} t="АНЯ, ЭТО Я. МАМА." sc={b} col="#dfffe8" fs={44} />}
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={fade} />
    </Frame>
  );
};

export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Во") }, { C: S3, t: T("Мальчик", 0) }, { C: S4, t: T("Аня", 0) }, { C: S5, t: T("Правило", 0) },
  { C: S6, t: T("Люк") }, { C: S7, t: T("Они") }, { C: S8, t: T("Тот", 1) }, { C: S9, t: T("Мальчик", 2) },
  { C: S10, t: T("Правило", 1) }, { C: S11, t: T("Шаги", 1) }, { C: S12, t: T("Скрипит") }, { C: S13, t: T("И", 3) },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 }, { f: "thud", t: T("двери"), vol: 0.7 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 },
  { f: "rustle", t: T("ковром"), vol: 0.5 }, { f: "crack", t: T("Скрипит"), vol: 0.7 }, { f: "scratch", t: T("Сверху"), vol: 0.3 },
];

export const Cover: React.FC = () => {
  const f = 20;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ background: "#0a0d18" }}>
      <defs><radialGradient id="gl" cx="50%" cy="100%" r="80%"><stop offset="0%" stopColor="#ffb060" stopOpacity="0.9" /><stop offset="60%" stopColor="#7a1a1a" stopOpacity="0.5" /><stop offset="100%" stopColor="#10050a" stopOpacity="1" /></radialGradient></defs>
      <rect width={1080} height={960} fill="url(#gl)" />
      <g fill="#050205">
        <path d="M 40 960 Q 60 560 330 500 L 750 500 Q 1020 560 1040 960 Z" />
        <ellipse cx={540} cy={330} rx={190} ry={230} />
        <rect x={450} y={500} width={180} height={90} />
      </g>
      <g fill="#fff3c8"><path d="M 400 300 L 500 330 L 470 350 Z" /><path d="M 680 300 L 580 330 L 610 350 Z" /></g>
      <g fill="#ff2a2a" opacity={0.9}><circle cx={455} cy={332} r={7} /><circle cx={625} cy={332} r={7} /></g>
      <path d="M 430 470 Q 540 540 650 470 Q 540 590 430 470 Z" fill="#fff3c8" opacity={0.9} />
      <g fill="#050205"><rect x={90} y={820} width={60} height={140} rx={20} /><rect x={160} y={800} width={60} height={160} rx={20} /><rect x={860} y={800} width={60} height={160} rx={20} /><rect x={930} y={820} width={60} height={140} rx={20} /></g>
      <rect y={960} width={1080} height={960} fill="#0b0d14" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={20 + i * 215} y={1200} width={175} height={720} fill="#151822" />)}
      <path d="M 300 1200 L 780 1200 L 900 1920 L 180 1920 Z" fill="#ffb060" opacity={0.12} />
      <Figure look={ANYA} x={380} y={1930} s={0.72} pose={P.idle(f)} emotion="scared" f={f} />
      <Figure look={KID} x={720} y={1930} s={0.55} pose={P.idle(f)} emotion="scared" f={f} kid />
    </svg>
  );
};
