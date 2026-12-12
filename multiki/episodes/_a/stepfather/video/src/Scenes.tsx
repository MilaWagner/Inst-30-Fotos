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
export const KW: Record<string, string> = { правило: TONE.yellow, первое: TONE.yellow, второе: TONE.yellow, третье: TONE.yellow, угрожает: TONE.red, "угрожает!": TONE.red, помогите: TONE.red, "помогите,": TONE.red, конкретно: TONE.yellow, "конкретно,": TONE.yellow, полицейский: TONE.blue, "полицейский,": TONE.blue, родителям: TONE.green, заранее: TONE.green, "заранее.": TONE.green, психолог: TONE.blue, "психолог,": TONE.blue, свидетелях: TONE.green, "свидетелях.": TONE.green, наедине: TONE.red, "наедине.": TONE.red, двенадцать: TONE.red, "двенадцать.": TONE.red, запирает: TONE.yellow };





const GIRL = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#2a1a14", top: "#8a78c4", topD: "#6a58a4", pants: "#2d3552", style: "bun" });
const COP = mk({ skin: "#d8a47c", skinD: "#b9845c", hair: "#222", top: "#1f3a6a", topD: "#14284a", pants: "#1a2236", style: "cap", mustache: true });
const TEACH = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#9a9a9a", top: "#6a2a4a", pants: "#2d3552", style: "long" });
const Hall: React.FC = () => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#2a3a4a" /><rect x={0} y={1040} width={1080} height={210} fill="#4a4036" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 250} y={420} width={170} height={380} fill="#3a2a20" stroke="#000" strokeWidth={5} />)}</g>
);
const Stairs: React.FC = () => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#1c2430" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${i * 150} ${1230 - i * 140} H 1080 V ${1260 - i * 140} H ${i * 150} Z`} fill={i % 2 ? "#4a5060" : "#3a4050"} />)}</g>
);
const Door: React.FC<{ handle?: number; x?: number; locked?: boolean }> = ({ handle = 0, x = 540, locked }) => (
  <g transform={`translate(${x} 800)`}><rect x={-190} y={-330} width={380} height={640} fill="#3a2a20" stroke="#000" strokeWidth={8} />
    <rect x={-130} y={-250} width={260} height={220} fill="#6a8aa0" opacity={0.5} />
    <g transform={`translate(110 20) rotate(${handle * 35})`}><rect x={-60} y={-8} width={70} height={16} rx={8} fill="#cfd8e0" stroke="#000" strokeWidth={4} /></g>
    {locked && <rect x={90} y={50} width={36} height={50} fill="#e8c040" stroke="#000" strokeWidth={4} />}</g>
);
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const s = ease(f, 0, dur);
  return (
    <Frame t="Школа · лестница" title="ОТЧИМ В ШКОЛЕ" sub="полицейский идёт за тобой" tone="red" dot={0} bpm={110} label="он идёт" bg="#0a1020" panic={0.7}>
      <Stairs /><g transform={`translate(${160 + s * 360} ${1140 - s * 420}) scale(${1 - s * 0.2})`}><Figure look={COP} x={0} y={0} s={0.7} pose={P.run(f)} emotion="determined" f={f} /></g>
    </Frame>
  );
};
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("помогите", 0)) - 4);
  return (
    <Frame t="Школа · коридор" title="ПОМОГИТЕ!" sub="это мой отчим, он мне угрожает" tone="red" dot={1} bpm={130} label="крик" bg="#0a1020" panic={0.9}>
      <Hall /><Figure look={GIRL} x={540} y={1190} s={0.6} pose={P.panic(f)} emotion="scared" f={f} />
      {b > 0 && <Bubble x={540} y={520} t="ПОМОГИТЕ! ЭТО МОЙ ОТЧИМ!" sc={b} col="#ffdde0" fs={44} />}
    </Frame>
  );
};
const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const l = usePop()(at(T("запирает")) - 2);
  return (
    <Frame t="Класс" title="УЧИТЕЛЬНИЦА ЗАПИРАЕТ ДВЕРЬ" sub="ты в безопасности — пока" tone="yellow" dot={2} bpm={112} label="заперто" bg="#0a1020" panic={0.6}>
      <rect x={0} y={300} width={1080} height={950} fill="#3a3a30" /><rect x={0} y={1060} width={1080} height={190} fill="#5a4a36" />
      <Door x={780} locked={l > 0.5} />
      <Figure look={TEACH} x={330} y={1190} s={0.55} pose={P.idle(f)} emotion="determined" f={f} />
      <Figure look={GIRL} x={540} y={1210} s={0.45} pose={P.panic(f)} emotion="scared" f={f} />
      {l > 0 && <Stamp x={540} y={440} t="ЗАПЕРТО" col={TONE.yellow} sc={l} rot={-3} fs={110} />}
    </Frame>
  );
};
const RuleScene: React.FC<{ n: number; sub: string; stamp: string; col: string; tone: any; dot: number; children?: React.ReactNode }> = ({ n, sub, stamp, col, tone, dot, children }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Школа" title={`ПРАВИЛО ${n}`} sub={sub} tone={tone} dot={dot} bpm={110} label="правило" bg="#0a1020" panic={0.5}>
      <rect x={0} y={300} width={1080} height={950} fill="#3a3a30" /><rect x={0} y={1060} width={1080} height={190} fill="#5a4a36" />
      {children}
      <Stamp x={540} y={420} t={`ПРАВИЛО ${n}`} col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      <Stamp x={540} y={1330} t={stamp} col={col} sc={st} rot={2} fs={74} />
    </Frame>
  );
};
const S4: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={1} sub="кричи конкретно" stamp="СКАЖИ, ЧТО СЛУЧИЛОСЬ" col={TONE.yellow} tone="yellow" dot={3}><Figure look={GIRL} x={540} y={1190} s={0.55} pose={P.panic(f)} emotion="scared" f={f} /></RuleScene>; };
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const h = ease(f, at(T("Ручка")), at(T("опускается")) + 6);
  const b = usePop()(at(T("полицейский", 0)) - 4);
  return (
    <Frame t="Класс · дверь" title="РУЧКА ОПУСКАЕТСЯ" sub="«я полицейский, откройте»" tone="red" dot={4} bpm={128} label="за дверью" bg="#0a1020" panic={0.9}>
      <rect x={0} y={300} width={1080} height={950} fill="#14181f" /><Door handle={h} locked />
      {b > 0 && <Bubble x={540} y={470} t="Я ПОЛИЦЕЙСКИЙ. ОТКРОЙТЕ." sc={b} col="#dde8ff" fs={44} />}
    </Frame>
  );
};
const S6: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={2} sub="ребёнка отдают только родителям" stamp="ТОЛЬКО ТЕМ, КОГО ВПИСАЛИ" col={TONE.green} tone="green" dot={5}><Figure look={TEACH} x={420} y={1190} s={0.55} pose={P.idle(f)} emotion="determined" f={f} /><Figure look={GIRL} x={660} y={1210} s={0.45} pose={P.idle(f)} emotion="scared" f={f} /></RuleScene>; };
const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("психолог", 0)) - 4);
  return (
    <Frame t="Класс · дверь" title="ДРУГОЙ ГОЛОС" sub="«я психолог, поговорим наедине»" tone="red" dot={6} bpm={124} label="наедине?" bg="#0a1020" panic={0.85}>
      <rect x={0} y={300} width={1080} height={950} fill="#14181f" /><Door locked />
      {b > 0 && <Bubble x={540} y={470} t="Я ПСИХОЛОГ. ПОГОВОРИМ НАЕДИНЕ." sc={b} col="#ffe8c8" fs={40} />}
    </Frame>
  );
};
const S8: React.FC<{ dur: number }> = () => { const f = useCurrentFrame(); return <RuleScene n={3} sub="не оставайся наедине" stamp="ТОЛЬКО ПРИ СВИДЕТЕЛЯХ" col={TONE.red} tone="red" dot={7}><Figure look={TEACH} x={380} y={1190} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /><Figure look={GIRL} x={560} y={1210} s={0.42} pose={P.idle(f)} emotion="scared" f={f} /><Figure look={COP} x={760} y={1190} s={0.5} pose={P.idle(f)} emotion="determined" f={f} /></RuleScene>; };
const Phone: React.FC<{ x: number; y: number; txt: string; col: string }> = ({ x, y, txt, col }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-170} y={-300} width={340} height={600} rx={36} fill="#10141c" stroke="#cfd8e0" strokeWidth={8} /><rect x={-145} y={-260} width={290} height={520} rx={18} fill="#1a2434" />
    <text x={0} y={-60} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={txt.length > 5 ? 54 : 100} fill={col}>{txt}</text></g>
);
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("сделай")) - 4);
  return (
    <Frame t="Класс" title="ЗВОНИТ МАМА" sub="«сделай, как он скажет»" tone="red" dot={8} bpm={132} label="мама?" bg="#0a1020" panic={0.9}>
      <rect x={0} y={300} width={1080} height={950} fill="#14181f" />
      <Phone x={540} y={820} txt="МАМА" col="#ffffff" />
      {b > 0 && <Bubble x={540} y={430} t="СДЕЛАЙ, КАК ОН СКАЖЕТ." sc={b} col="#ffdde0" fs={44} />}
      <circle cx={540} cy={1000} r={60 + (f % 20) * 3} fill="none" stroke="#3aff7a" strokeWidth={5} opacity={0.5 - (f % 20) / 50} />
    </Frame>
  );
};
const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const st = usePop()(10);
  return (
    <Frame t="Класс" title="ТЫ НАБИРАЕШЬ 112" sub="единый номер экстренной помощи" tone="green" dot={9} bpm={120} label="112" bg="#0a1020" panic={0.8}>
      <rect x={0} y={300} width={1080} height={950} fill="#14181f" />
      <Phone x={540} y={820} txt="112" col="#3aff7a" />
      {st > 0 && <Stamp x={540} y={440} t="ЗВОНИ 112" col={TONE.green} sc={st} rot={-3} fs={120} />}
    </Frame>
  );
};
export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Ты", 0) }, { C: S3, t: T("Учительница") }, { C: S4, t: T("Правило", 0) }, { C: S5, t: T("Ручка") }, { C: S6, t: T("Правило", 1) },
  { C: S7, t: T("Шаги") }, { C: S8, t: T("Правило", 2) }, { C: S9, t: T("Звонит") }, { C: S10, t: T("Ты", 1) },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 }, { f: "whoosh", t: T("кричишь"), vol: 0.4 }, { f: "thud", t: T("запирает"), vol: 0.6 },
  { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 }, { f: "pop", t: T("Правило", 2), vol: 0.4 },
  { f: "scratch", t: T("Ручка"), vol: 0.4 }, { f: "scratch", t: T("Шаги"), vol: 0.4 }, { f: "thud", t: T("Звонит"), vol: 0.4 }, { f: "pop", t: T("набираешь"), vol: 0.4 },
];
export const Cover: React.FC = () => <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#05070c" /></svg>;
