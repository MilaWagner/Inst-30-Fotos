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
export const KW: Record<string, string> = { правило: TONE.yellow, третье: TONE.yellow, четвёртое: TONE.yellow, голос: TONE.red, "голос.": TONE.red, мама: TONE.green, мамы: TONE.green, открой: TONE.red, решётку: TONE.yellow, выход: TONE.green, люк: TONE.yellow, калитка: TONE.yellow, мужчина: TONE.red, молчит: TONE.green, подвала: TONE.blue };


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

const Garden: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#0a1228" /><circle cx={200} cy={430} r={50} fill="#eef2ff" opacity={0.85} />
    <rect x={0} y={1000} width={1080} height={250} fill="#142014" />
    {[100, 330, 700, 980].map((x, i) => <g key={i} transform={`translate(${x} ${1010})`}><rect x={-12} y={-150} width={24} height={150} fill="#2a1a10" /><circle cx={0} cy={-200} r={90 + (i % 2) * 20} fill="#0f2a1a" /></g>)}
    <g transform="translate(760 1030)"><rect x={-130} y={-190} width={12} height={190} fill="#3a2a1a" /><rect x={118} y={-190} width={12} height={190} fill="#3a2a1a" /><rect x={-118} y={-170} width={236} height={14} fill="#3a2a1a" /><rect x={-118} y={-90} width={236} height={14} fill="#3a2a1a" /></g>
    {children}</g>
);
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("голос")) - 4);
  return (
    <Frame t="Ночь · подвал" title="ГОЛОС ЗА ЛЮКОМ" sub="голос мамы" tone="red" dot={0} bpm={120} label="голос" bg="#0a1020" panic={0.7}>
      <Cellar f={f}>
        <Hatch x={540} y={460} open={0} />
        <Figure look={ANYA} x={380} y={1190} s={0.46} pose={P.idle(f)} emotion="scared" f={f} />
        <Figure look={KID} x={700} y={1190} s={0.4} pose={P.idle(f)} emotion="scared" f={f} />
        {b > 0 && <Bubble x={540} y={640} t="АНЯ, ЭТО Я. МАМА." sc={b} col="#e8ffe8" fs={42} />}
      </Cellar>
    </Frame>
  );
};
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const st = usePop()(at(T("другом")) - 6);
  return (
    <Frame t="Ночь · подвал" title="МАМА В ДРУГОМ ГОРОДЕ" sub="это не она" tone="red" dot={1} bpm={132} label="обман" bg="#0a1020" panic={0.9}>
      <rect x={0} y={300} width={1080} height={950} fill="#10131c" />
      <Closeup look={ANYA} cx={540} cy={860} size={3.3} emotion="shock" f={f} />
      <Stamp x={540} y={440} t="НЕ МАМА" col={TONE.red} sc={st} rot={-4} fs={130} />
    </Frame>
  );
};
const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Ночь · подвал" title="ПРАВИЛО 1" sub="не отвечай голосу, который не знает, где ты" tone="yellow" dot={2} bpm={112} label="тишина" bg="#0a1020" panic={0.6}>
      <Cellar f={f}>
        <Hatch x={540} y={460} open={0} />
        <Figure look={ANYA} x={400} y={1190} s={0.46} pose={P.idle(f)} emotion="determined" f={f} />
        <Stamp x={540} y={420} t="ПРАВИЛО 1" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
        <Stamp x={540} y={1290} t="НЕ ОТВЕЧАЙ" col={TONE.red} sc={st} rot={2} fs={80} />
      </Cellar>
    </Frame>
  );
};
const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Ночь · подвал" title="АНЯ МОЛЧИТ" sub="рука на губах" tone="green" dot={3} bpm={100} label="тише" bg="#0a1020" panic={0.5}>
      <rect x={0} y={300} width={1080} height={950} fill="#10131c" />
      <Closeup look={ANYA} cx={540} cy={860} size={3.3} emotion="scared" f={f} />
      <g transform="translate(540 1040)"><ellipse rx={36} ry={52} fill="#f0c4a4" stroke="#7a5a3a" strokeWidth={5} /></g>
    </Frame>
  );
};
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("открой")) - 6);
  return (
    <Frame t="Ночь · подвал" title="ОТКРОЙ, МНЕ ХОЛОДНО" sub="голос просит" tone="red" dot={3} bpm={124} label="уговоры" bg="#0a1020" panic={0.8}>
      <Cellar f={f}>
        <Hatch x={540} y={460} open={0} />
        <path d="M 400 480 L 380 1200 L 700 1200 L 680 480 Z" fill="#ffd86a" opacity={0.08 + 0.04 * Math.sin(f / 4)} />
        <Figure look={ANYA} x={380} y={1190} s={0.46} pose={P.idle(f)} emotion="scared" f={f} />
        <Figure look={KID} x={700} y={1190} s={0.4} pose={P.idle(f)} emotion="scared" f={f} />
        {b > 0 && <Bubble x={540} y={640} t="ОТКРОЙ… МНЕ ХОЛОДНО…" sc={b} col="#e8ffe8" fs={40} />}
      </Cellar>
    </Frame>
  );
};
const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Ночь · подвал" title="НАВЕРХУ СКРИПЯТ ШАГИ" sub="кто-то идёт по дому" tone="red" dot={4} bpm={130} label="шаги" bg="#0a1020" panic={0.9}>
      <Cellar f={f}>
        <Hatch x={540} y={460} open={0} />
        {[0, 1, 2].map((i) => <ellipse key={i} cx={300 + i * 240 + Math.sin(f / 4 + i) * 10} cy={400} rx={60} ry={14} fill="#000" opacity={0.5 + 0.3 * Math.sin(f / 5 + i)} />)}
        <Figure look={ANYA} x={380} y={1190} s={0.46} pose={P.panic(f)} emotion="scared" f={f} />
        <Figure look={KID} x={700} y={1190} s={0.4} pose={P.panic(f)} emotion="scared" f={f} />
      </Cellar>
    </Frame>
  );
};
const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("смеётся")));
  return (
    <Frame t="Ночь · дом" title="Я СЛЫШУ ТЕБЯ" sub="мужчина смеётся" tone="red" dot={4} bpm={136} label="он рядом" bg="#0a1020" panic={0.9}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a1810" />
      <Closeup look={MAN} cx={540} cy={820} size={3.4} emotion="determined" f={f} />
      {b > 0 && <Bubble x={540} y={470} t="ОНА ГДЕ-ТО ЗДЕСЬ. Я СЛЫШУ." sc={b} col="#ffdde0" fs={40} />}
    </Frame>
  );
};
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const g = ease(f, at(T("решётку")) - 6, at(T("решётку")) + 10);
  return (
    <Frame t="Ночь · подвал" title="СТАРАЯ РЕШЁТКА" sub="в углу подвала" tone="yellow" dot={5} bpm={120} label="выход?" bg="#0a1020" panic={0.7}>
      <Cellar f={f}>
        <g transform="translate(850 980)" opacity={0.4 + g * 0.6}><rect x={-110} y={-90} width={220} height={180} fill="#050608" stroke="#555" strokeWidth={6} />{[-70, -35, 0, 35, 70].map((x) => <rect key={x} x={x - 5} y={-90} width={10} height={180} fill="#6a6a70" />)}</g>
        <Figure look={ANYA} x={300} y={1190} s={0.46} pose={P.idle(f)} emotion="determined" f={f} />
      </Cellar>
    </Frame>
  );
};
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Ночь · подвал" title="ПРАВИЛО 2" sub="ищи второй выход" tone="yellow" dot={5} bpm={116} label="выход" bg="#0a1020" panic={0.6}>
      <Cellar f={f}>
        <g transform="translate(540 960)"><rect x={-130} y={-100} width={260} height={200} fill="#050608" stroke="#555" strokeWidth={6} />{[-80, -40, 0, 40, 80].map((x) => <rect key={x} x={x - 5} y={-100} width={10} height={200} fill="#6a6a70" />)}</g>
        <Stamp x={540} y={420} t="ПРАВИЛО 2" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
        <Stamp x={540} y={1290} t="ВЫХОД ЕСТЬ ВСЕГДА" col={TONE.green} sc={st} rot={2} fs={64} />
      </Cellar>
    </Frame>
  );
};
const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const c = ease(f, at(T("ползёт")) - 40, at(T("ползёт")) + 10);
  const bars = ease(f, at(T("раздвигает")), at(T("раздвигает")) + 20);
  return (
    <Frame t="Ночь · подвал" title="ПОЛЗЁМ" sub="через прутья, за руку" tone="green" dot={6} bpm={140} label="к выходу" bg="#0a1020" panic={0.9}>
      <Cellar f={f}>
        <g transform="translate(900 1010)"><rect x={-110} y={-90} width={220} height={180} fill="#050608" />{[-70, -35, 0, 35, 70].map((x, i) => <rect key={x} x={x - 5 + (i < 2 ? -bars * 30 : bars * 30)} y={-90} width={10} height={180} fill="#6a6a70" />)}</g>
        <Figure look={ANYA} x={160 + c * 640} y={1190} s={0.44} pose={P.run(f)} emotion="scared" f={f} />
        <Figure look={KID} x={40 + c * 640} y={1190} s={0.38} pose={P.run(f)} emotion="scared" f={f} />
      </Cellar>
    </Frame>
  );
};
const S11: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const o = ease(f, at(T("открывается")), at(T("люк")) + 6);
  return (
    <Frame t="Ночь · подвал" title="ПОЗАДИ ОТКРЫВАЕТСЯ ЛЮК" sub="свет бьёт в подвал" tone="red" dot={6} bpm={152} label="поздно" bg="#0a1020" panic={1}>
      <Cellar f={f}>
        <Hatch x={540} y={460} open={o} />
        <path d="M 380 480 L 140 1200 L 940 1200 L 700 480 Z" fill="#ffd86a" opacity={0.3 * o} />
        <Figure look={ANYA} x={850} y={1190} s={0.42} pose={P.run(f)} emotion="shock" f={f} />
        <Figure look={MAN} x={500} y={700} s={0.42} pose={P.idle(f)} emotion="determined" f={f} />
      </Cellar>
    </Frame>
  );
};
const S12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const r = ease(f, at(T("выбираются")), dur);
  return (
    <Frame t="Ночь · сад" title="ОНИ В САДУ" sub="впереди калитка" tone="yellow" dot={7} bpm={128} label="свобода?" bg="#0a1020" panic={0.7}>
      <Garden f={f}>
        <Figure look={ANYA} x={160 + r * 300} y={1190} s={0.44} pose={P.run(f)} emotion="scared" f={f} />
        <Figure look={KID} x={50 + r * 300} y={1190} s={0.38} pose={P.run(f)} emotion="scared" f={f} />
      </Garden>
    </Frame>
  );
};
const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("просила")) - 8);
  const m = ease(f, at(T("мама")) - 4, at(T("мама")) + 8);
  const fade = ease(f, dur - 14, dur - 2);
  return (
    <Frame t="Ночь · сад" title="У КАЛИТКИ — МАМА" sub="она улыбается" tone="red" dot={7} bpm={160} label="ловушка" bg="#050505" panic={1}>
      <Garden f={f}>
        <g opacity={m}><Figure look={MOM} x={760} y={1190} s={0.52} pose={P.idle(f)} emotion="determined" f={f} />
          <path d="M 725 760 Q 760 800 795 760" stroke="#fff" strokeWidth={6} fill="none" /></g>
        <Figure look={ANYA} x={260} y={1190} s={0.44} pose={P.idle(f)} emotion="shock" f={f} />
        <Figure look={KID} x={140} y={1190} s={0.38} pose={P.idle(f)} emotion="shock" f={f} />
        {b > 0 && <Bubble x={600} y={520} t="Я ЖЕ ПРОСИЛА ОТКРЫТЬ." sc={b} col="#ffdde0" fs={40} />}
      </Garden>
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={fade} />
    </Frame>
  );
};
export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Но") }, { C: S3, t: T("Правило", 0) }, { C: S4, t: T("Аня", 1) }, { C: S5, t: T("Голос", 1) }, { C: S6, t: T("Наверху") }, { C: S7, t: T("Мужчина") },
  { C: S8, t: T("В", 1) }, { C: S9, t: T("Правило", 1) }, { C: S10, t: T("Она", 1) }, { C: S11, t: T("Позади") }, { C: S12, t: T("Они") }, { C: S13, t: T("А") },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 }, { f: "scratch", t: T("скрипят"), vol: 0.4 },
  { f: "rustle", t: T("раздвигает"), vol: 0.5 }, { f: "crack", t: T("открывается"), vol: 0.7 }, { f: "thud", t: T("мама", 1), vol: 0.6 },
];
export const Cover: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>
);
