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
export const KW: Record<string, string> = { правило: TONE.yellow, первое: TONE.yellow, второе: TONE.yellow, третье: TONE.yellow, окну: TONE.red, "окну.": TONE.red, свечу: TONE.yellow, тепло: TONE.yellow, "тепло.": TONE.yellow, иней: TONE.blue, "иней.": TONE.blue, следов: TONE.red, "следов.": TONE.red, молчит: TONE.green, "молчит.": TONE.green, шаги: TONE.red, "шаги.": TONE.red, "фонаря.": TONE.yellow, семь: TONE.red, "семь.": TONE.red, ручку: TONE.blue, льдом: TONE.blue };




const SASHA = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#2a1a14", top: "#6a7a8a", topD: "#4a5a6a", pants: "#2d3552", style: "hood" });
const Towers: React.FC<{ f: number; dark?: number; glow?: number }> = ({ f, dark = 0, glow = 0 }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#0b1830" />
    {[0, 1, 2].map((t) => <g key={t} transform={`translate(${40 + t * 340} 380)`}><rect width={300} height={860} fill="#1c2c4a" stroke="#0a1220" strokeWidth={6} />
      {Array.from({ length: 51 }, (_, k) => { const cx = k % 3, ry = Math.floor(k / 3); const isDark = t === 1 && cx === 1 && ry === 7; return <rect key={k} x={30 + cx * 90} y={30 + ry * 48} width={60} height={32} fill={isDark ? "#05070c" : "#e8f4ff"} opacity={isDark ? 1 : 0.85} />; })}
      {t === 1 && glow > 0 && <rect x={120} y={30 + 7 * 48} width={60} height={32} fill="#ffb040" opacity={glow} />}</g>)}
    <rect x={0} y={300} width={1080} height={950} fill="#4a8ac8" opacity={0.08} /></g>
);
const Room: React.FC<{ f: number; candle?: number; children?: React.ReactNode }> = ({ f, candle = 1, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#1a1c24" /><rect x={0} y={1060} width={1080} height={190} fill="#2a2420" />
    <rect x={720} y={420} width={260} height={300} fill="#cfe4ff" stroke="#6a7a8a" strokeWidth={10} opacity={0.9} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${740 + i * 48} 430 L ${760 + i * 48} 700`} stroke="#fff" strokeWidth={4} opacity={0.5} />)}
    {candle > 0 && <g><circle cx={300} cy={980} r={260} fill="#ff9a2a" opacity={0.12 * candle + 0.03 * Math.sin(f / 4)} /><rect x={286} y={1000} width={28} height={70} fill="#eee" /><ellipse cx={300} cy={985 + Math.sin(f / 3) * 3} rx={12} ry={24} fill="#ffb040" /></g>}
    {children}</g>
);
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Мороз −67" title="МИНУС 67" sub="вас найдут по окну" tone="blue" dot={0} bpm={104} label="мороз" bg="#0a1020" panic={0.4}>
      <Towers f={f} />
    </Frame>
  );
};
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Квартира 87 · 14 этаж" title="САША ЗАЖИГАЕТ СВЕЧУ" sub="единственный тёплый свет" tone="yellow" dot={1} bpm={96} label="свеча" bg="#0a1020" panic={0.3}>
      <Room f={f}><Figure look={SASHA} x={560} y={1190} s={0.5} pose={P.idle(f)} emotion="scared" f={f} /></Room>
    </Frame>
  );
};
const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const g = ease(f, at(T("оттаивает")), at(T("стекло")) + 10);
  const st = usePop()(at(T("тёмный")) - 4);
  return (
    <Frame t="Двор · башни" title="ТЁМНЫЙ КВАДРАТ" sub="окно видно сразу" tone="red" dot={2} bpm={116} label="заметно" bg="#0a1020" panic={0.7}>
      <Towers f={f} glow={g} />
      {st > 0 && <><circle cx={540} cy={743} r={70} fill="none" stroke="#ff3a3a" strokeWidth={8} opacity={st} /><Stamp x={540} y={440} t="ВИДНО СРАЗУ" col={TONE.red} sc={st} rot={-3} fs={100} /></>}
    </Frame>
  );
};
const RuleScene: React.FC<{ n: number; sub: string; stamp: string; col: string; tone: any; dot: number; children?: React.ReactNode }> = ({ n, sub, stamp, col, tone, dot, children }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Мороз −67" title={`ПРАВИЛО ${n}`} sub={sub} tone={tone} dot={dot} bpm={110} label="правило" bg="#0a1020" panic={0.5}>
      <Room f={f} candle={0.3}>{children}</Room>
      <Stamp x={540} y={420} t={`ПРАВИЛО ${n}`} col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      <Stamp x={540} y={1330} t={stamp} col={col} sc={st} rot={2} fs={80} />
    </Frame>
  );
};
const S4: React.FC<{ dur: number }> = () => <RuleScene n={1} sub="прячь тепло" stamp="ПРЯЧЬ ТЕПЛО" col={TONE.yellow} tone="yellow" dot={3} />;
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = ease(f, at(T("накрывает")) - 6, at(T("одеялами")) + 10);
  return (
    <Frame t="Квартира 87 · ванная" title="ПАЛАТКА В ВАННОЙ" sub="где нет окон" tone="yellow" dot={3} bpm={100} label="тепло" bg="#0a1020" panic={0.3}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a3036" /><rect x={0} y={1060} width={1080} height={190} fill="#3a4048" />
      <g transform="translate(540 1070)"><path d="M -300 0 L 0 -420 L 300 0 Z" fill="#c86a2a" stroke="#000" strokeWidth={7} /><path d="M -300 0 L 0 -420 L 300 0 Z" fill="#8a6a9a" opacity={b * 0.9} />
        <ellipse cx={0} cy={-120} rx={90} ry={110} fill="#ffb040" opacity={0.35 + 0.1 * Math.sin(f / 4)} /></g>
      <Figure look={SASHA} x={180} y={1190} s={0.44} pose={P.idle(f)} emotion="determined" f={f} />
    </Frame>
  );
};
const S6: React.FC<{ dur: number }> = () => <RuleScene n={2} sub="верни окну иней" stamp="ВЕРНИ ИНЕЙ" col={TONE.blue} tone="yellow" dot={4} />;
const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const o = ease(f, at(T("открывает")), at(T("форточку")) + 8);
  const w = ease(f, at(T("снова")) - 4, at(T("белеет")) + 14);
  return (
    <Frame t="Квартира 87" title="ФОРТОЧКА ОТКРЫТА" sub="комната вымерзает" tone="blue" dot={4} bpm={100} label="холод" bg="#0a1020" panic={0.5}>
      <Room f={f} candle={0}>
        <rect x={720} y={420} width={260} height={300} fill="#e8f4ff" opacity={w} />
        <g opacity={o}><path d="M 700 700 q -120 -40 -240 0" stroke="#bfe0ff" strokeWidth={10} fill="none" strokeDasharray="14 10" /></g>
        <Figure look={SASHA} x={420} y={1190} s={0.5} pose={P.idle(f)} emotion="determined" f={f} />
      </Room>
    </Frame>
  );
};
const S8: React.FC<{ dur: number }> = () => <RuleScene n={3} sub="не оставляй следов" stamp="НЕ ОСТАВЛЯЙ СЛЕДОВ" col={TONE.red} tone="red" dot={5} />;
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const wt = ease(f, at(T("облей")), at(T("льдом")) + 10);
  return (
    <Frame t="Лестница" title="ЧУЖИЕ СЛЕДЫ И ЛЁД" sub="ручка двери во льду" tone="blue" dot={5} bpm={108} label="маскировка" bg="#0a1020" panic={0.6}>
      <rect x={0} y={300} width={1080} height={950} fill="#14181f" /><rect x={0} y={1080} width={1080} height={170} fill="#c8d8e8" />
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${100 + i * 160} ${1130 + (i % 2) * 40})`} opacity={0.5 + (i < 4 ? 0.5 : 0)}><ellipse rx={24} ry={42} fill="#6a7a8a" /></g>)}
      <g transform="translate(740 780)"><rect x={-130} y={-340} width={260} height={640} fill="#3a2a20" stroke="#000" strokeWidth={6} /><circle cx={80} cy={0} r={22} fill="#cfd8e0" stroke="#000" strokeWidth={4} /><circle cx={80} cy={0} r={22 + wt * 12} fill="#bfe8ff" opacity={wt * 0.9} /></g>
    </Frame>
  );
};
const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const k = (f - at(T("стук")) + 6) % 18 < 4 && f > at(T("раздаётся")) - 6;
  return (
    <Frame t="Ночь · квартира 87" title="СТУК ПО ТРУБЕ" sub="три удара металлом" tone="red" dot={6} bpm={132} label="тишина" bg="#0a1020" panic={0.9}>
      <Room f={f} candle={0}>
        <rect x={140} y={400} width={44} height={800} fill="#6a6a70" stroke="#000" strokeWidth={5} transform={k ? "translate(4 0)" : ""} />
        {k && <circle cx={162} cy={900} r={60} fill="none" stroke="#fff" strokeWidth={5} opacity={0.6} />}
        <Figure look={SASHA} x={600} y={1190} s={0.5} pose={P.panic(f)} emotion="scared" f={f} />
      </Room>
    </Frame>
  );
};
const S11: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("Саша", 2)) - 4);
  return (
    <Frame t="Ночь · квартира 87" title="Я ЗНАЮ, ТЫ НА 14-М" sub="шёпот по трубе" tone="red" dot={6} bpm={138} label="он знает" bg="#0a1020" panic={0.95}>
      <rect x={0} y={300} width={1080} height={950} fill="#12141c" />
      <rect x={470} y={400} width={140} height={800} fill="#6a6a70" stroke="#000" strokeWidth={6} opacity={0.5} />
      {b > 0 && <Bubble x={540} y={560} t="САША… Я ЗНАЮ, ТЫ НА 14-М." sc={b} col="#ffdde0" fs={40} />}
      <Closeup look={SASHA} cx={540} cy={920} size={2.8} emotion="scared" f={f} />
    </Frame>
  );
};
const S12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const st = usePop()(at(T("выдать")) - 4);
  return (
    <Frame t="Ночь · квартира 87" title="САША МОЛЧИТ" sub="ответить — значит выдать себя" tone="green" dot={7} bpm={118} label="молчи" bg="#0a1020" panic={0.7}>
      <rect x={0} y={300} width={1080} height={950} fill="#12141c" />
      <Closeup look={SASHA} cx={540} cy={860} size={3.3} emotion="determined" f={f} />
      <Stamp x={540} y={440} t="НЕ ОТВЕЧАЙ" col={TONE.green} sc={st} rot={-3} fs={110} />
    </Frame>
  );
};
const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const s = ease(f, at(T("лестнице")), dur);
  return (
    <Frame t="Лестница" title="НА ЛЕСТНИЦЕ ШАГИ" sub="кто-то поднимается" tone="red" dot={7} bpm={146} label="идёт" bg="#0a1020" panic={1}>
      <rect x={0} y={300} width={1080} height={950} fill="#0a0c12" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 0 ${1200 - i * 150} H 1080 L 1080 ${1230 - i * 150} H 0 Z`} fill={i % 2 ? "#2a2e38" : "#1e222c"} />)}
      <g transform={`translate(${200 + s * 500} ${1060 - s * 450}) scale(${1 - s * 0.35})`}><Figure look={MAN_OUT} x={0} y={0} s={0.6} pose={P.run(f)} emotion="determined" f={f} /></g>
    </Frame>
  );
};
const MAN_OUT = mk({ skin: "#d8a47c", skinD: "#b9845c", hair: "#222", top: "#1a1a1a", pants: "#222", style: "cap" });
const S14: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const fade = ease(f, dur - 14, dur - 2);
  return (
    <Frame t="Квартира 87" title="У КВАРТИРЫ 87" sub="свет фонаря под дверью" tone="red" dot={7} bpm={156} label="он здесь" bg="#050505" panic={1}>
      <rect x={0} y={300} width={1080} height={950} fill="#06070a" />
      <g transform="translate(540 760)"><rect x={-200} y={-300} width={400} height={640} fill="#2a1e16" stroke="#000" strokeWidth={8} /><circle cx={120} cy={20} r={18} fill="#cfd8e0" /><text x={-70} y={-160} fontFamily="Inter, sans-serif" fontWeight={900} fontSize={90} fill="#c8c8c8">87</text></g>
      <path d="M 340 1105 L 140 1250 H 940 L 740 1105 Z" fill="#fff6c0" opacity={0.35 + 0.15 * Math.sin(f / 3)} /><rect x={340} y={1098} width={400} height={10} fill="#fff6c0" />
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={fade} />
    </Frame>
  );
};
export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Саша", 0) }, { C: S3, t: T("Но") }, { C: S4, t: T("Правило", 0) }, { C: S5, t: T("Саша", 1) }, { C: S6, t: T("Правило", 1) }, { C: S7, t: T("Он") },
  { C: S8, t: T("Правило", 2) }, { C: S9, t: T("Ходи") }, { C: S10, t: T("Ночью") }, { C: S11, t: T("Шёпот") }, { C: S12, t: T("Саша", 3) }, { C: S13, t: T("лестнице") - 0.3 }, { C: S14, t: T("Кто-то") - 0.3 },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 }, { f: "pop", t: T("Правило", 2), vol: 0.4 },
  { f: "rustle", t: T("накрывает"), vol: 0.4 }, { f: "whoosh", t: T("открывает"), vol: 0.4 }, { f: "thud", t: T("стук"), vol: 0.7 }, { f: "scratch", t: T("шаги"), vol: 0.4 }, { f: "thud", t: T("Кто-то"), vol: 0.5 },
];

// ---------- обложка (вектор; заголовок накладывается make_cover.py) ----------
export const Cover: React.FC = () => {
  const f = 12;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <rect width={1080} height={1920} fill="#05070c" />
      <g transform="translate(0 -60) scale(1 1)">
        <rect y={0} width={1080} height={980} fill="#0b1830" />
        {[0, 1, 2].map((t) => <g key={t} transform={`translate(${30 + t * 350} 120)`}><rect width={310} height={880} fill="#1c2c4a" stroke="#0a1220" strokeWidth={6} />
          {Array.from({ length: 51 }, (_, k) => { const cx = k % 3, ry = Math.floor(k / 3); const isDark = t === 1 && cx === 1 && ry === 9; return <rect key={k} x={30 + cx * 90} y={30 + ry * 48} width={60} height={32} fill={isDark ? "#05070c" : "#e8f4ff"} />; })}</g>)}
        <circle cx={540} cy={632} r={70} fill="none" stroke="#ff3a3a" strokeWidth={10} />
        <path d="M 540 562 L 540 470" stroke="#ff3a3a" strokeWidth={8} />
      </g>
      <rect y={960} width={1080} height={960} fill="#10121a" />
      <rect y={1580} width={1080} height={340} fill="#1a1612" />
      <g transform="translate(540 1920)"><rect x={-210} y={-940} width={420} height={760} fill="#2a1e16" stroke="#000" strokeWidth={8} /><text x={-80} y={-780} fontFamily="Inter, sans-serif" fontWeight={900} fontSize={110} fill="#c8c8c8">87</text><path d="M -240 -170 L -400 0 H 400 L 240 -170 Z" fill="#fff6c0" opacity={0.5} /><rect x={-210} y={-182} width={420} height={12} fill="#fff6c0" /></g>
      <ellipse cx={170} cy={1700} rx={120} ry={34} fill="#ff9a2a" opacity={0.15} />
    </svg>
  );
};
