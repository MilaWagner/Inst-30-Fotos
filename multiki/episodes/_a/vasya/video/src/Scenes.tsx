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
export const KW: Record<string, string> = { правило: TONE.yellow, первое: TONE.yellow, второе: TONE.yellow, третье: TONE.yellow, тени: TONE.red, вспышки: TONE.red, пепел: TONE.red, "пепел.": TONE.red, рот: TONE.green, открыт: TONE.green, воду: TONE.blue, краны: TONE.blue, засов: TONE.yellow, учительница: TONE.red, окну: TONE.red, парту: TONE.green, подвал: TONE.blue, свет: TONE.yellow, молчит: TONE.green };



const VASYA = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#6a3a1a", top: "#3a6aa8", topD: "#2a4a80", pants: "#2d3552", style: "short" });
const TEACH = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#9a9a9a", top: "#6a2a4a", pants: "#2d3552", style: "long" });
const KIDA = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#caa060", top: "#c43a3a", topD: "#9a2a2a", pants: "#2d3552", style: "hood" });
const KIDB = mk({ skin: "#d8a47c", skinD: "#b9845c", hair: "#222", top: "#3aa05a", pants: "#222", style: "cap" });
const Class: React.FC<{ f: number; flash?: number; dark?: number; children?: React.ReactNode }> = ({ f, flash = 0, dark = 0, children }) => (
  <g>
    <rect x={0} y={300} width={1080} height={950} fill="#cfc3a4" /><rect x={0} y={1060} width={1080} height={190} fill="#8a6a3a" />
    <rect x={120} y={380} width={520} height={300} fill="#1f3a2c" stroke="#5a3a1a" strokeWidth={10} />
    <text x={200} y={560} fontFamily="Marker Felt, Comic Sans MS, cursive" fontSize={90} fill="#eee">14+88=67</text>
    {[0, 1].map((i) => <rect key={i} x={700 + i * 0} y={400 + i * 0} width={0} height={0} />)}
    <rect x={700} y={380} width={320} height={340} fill={flash > 0 ? "#ffffff" : "#bfe0ff"} stroke="#5a3a1a" strokeWidth={10} />
    <path d="M 860 380 V 720 M 700 550 H 1020" stroke="#5a3a1a" strokeWidth={8} />
    {children}
    <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={dark} />
    <rect x={0} y={300} width={1080} height={950} fill="#fff" opacity={flash} />
  </g>
);
const Desk: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-120} y={-100} width={240} height={26} fill="#7a5a2e" stroke="#3a2a10" strokeWidth={5} /><rect x={-100} y={-74} width={14} height={74} fill="#555" /><rect x={86} y={-74} width={14} height={74} fill="#555" /></g>
);
const Yard2: React.FC<{ f: number; ash?: number; children?: React.ReactNode }> = ({ f, ash = 0, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill={ash > 0 ? "#6a6a72" : "#8ac0e8"} /><rect x={0} y={980} width={1080} height={270} fill="#5a6a4a" />
    <rect x={560} y={560} width={440} height={420} fill="#a07a50" /><path d="M 540 560 L 780 420 L 1020 560 Z" fill="#6a2a2a" />
    {children}
    {ash > 0 && Array.from({ length: 60 }, (_, i) => <circle key={i} cx={(i * 97 + f * (1 + (i % 3))) % 1080} cy={300 + ((i * 53 + f * (3 + (i % 4))) % 950)} r={3 + (i % 3)} fill="#d8d8d8" opacity={ash * 0.9} />)}</g>
);
const Cell: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g><rect x={0} y={300} width={1080} height={950} fill="#14171e" />{[0, 1, 2, 3].map((i) => <rect key={i} x={40 + i * 260} y={330} width={200} height={880} fill="#1b2030" />)}<rect x={0} y={1130} width={1080} height={120} fill="#0a0c10" />{children}</g>
);
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const sh = ease(f, at(T("прыгнули")) - 6, at(T("прыгнули")) + 6);
  return (
    <Frame t="Майский урок" title="ТЕНИ ПРЫГНУЛИ НА СТЕНУ" sub="не беги к окну" tone="red" dot={0} bpm={120} label="тревога" bg="#0a1020" panic={0.6}>
      <Class f={f}>
        {[0, 1, 2].map((i) => <g key={i}><Desk x={240 + i * 300} y={1120} s={1} /><ellipse cx={240 + i * 300 - sh * 360 + 40} cy={1130} rx={110} ry={16} fill="#000" opacity={0.35} /></g>)}
        <g transform={`translate(${260 + sh * 500} 600)`} opacity={sh}><path d="M 0 0 q 40 -90 80 0 v 300 h -80 Z" fill="#000" opacity={0.7} /></g>
      </Class>
    </Frame>
  );
};
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Майский урок" title="ВАСЯ У ДОСКИ" sub="класс смеётся" tone="yellow" dot={1} bpm={104} label="урок" bg="#0a1020" panic={0.2}>
      <Class f={f}>
        <Figure look={VASYA} x={300} y={1190} s={0.5} pose={P.idle(f)} emotion="scared" f={f} />
        <Figure look={KIDA} x={700} y={1190} s={0.4} pose={P.idle(f)} emotion="shock" f={f} />
        <Figure look={KIDB} x={880} y={1190} s={0.4} pose={P.idle(f)} emotion="shock" f={f} />
      </Class>
    </Frame>
  );
};
const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const d = ease(f, at(T("гаснет")) - 4, at(T("гаснет")) + 6);
  const st = usePop()(at(T("прыгают")) - 4);
  return (
    <Frame t="Майский урок" title="СВЕТ ГАСНЕТ" sub="тени прыгнули" tone="red" dot={1} bpm={134} label="что это" bg="#0a1020" panic={0.9}>
      <Class f={f} dark={0.55 * d}>
        <Figure look={VASYA} x={300} y={1190} s={0.5} pose={P.idle(f)} emotion="shock" f={f} />
        <Figure look={TEACH} x={820} y={1190} s={0.5} pose={P.idle(f)} emotion="shock" f={f} />
      </Class>
      <Stamp x={540} y={440} t="СВЕТ ГАСНЕТ" col={TONE.red} sc={st} rot={-3} fs={110} />
    </Frame>
  );
};
const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const w = ease(f, at(T("бегут")), at(T("окнам")) + 10);
  return (
    <Frame t="Майский урок" title="ВСЕ СНИМАЮТ" sub="телефоны вверх" tone="red" dot={2} bpm={128} label="толпа" bg="#0a1020" panic={0.9}>
      <Class f={f} dark={0.2}>
        {[0, 1, 2, 3].map((i) => <g key={i}><Figure look={i % 2 ? KIDA : KIDB} x={200 + i * 140 + w * (780 - (200 + i * 140)) * 0.7} y={1190} s={0.4} pose={P.run(f)} emotion="shock" f={f} dir={1} />
          <rect x={290 + i * 140 + w * (780 - (200 + i * 140)) * 0.7} y={820} width={22} height={36} rx={4} fill="#111" stroke="#8cf" strokeWidth={3} opacity={w} /></g>)}
      </Class>
    </Frame>
  );
};
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const cnt = Math.min(10, Math.max(0, Math.floor((f - (at(T("считает")) - 0)) / 8)));
  return (
    <Frame t="Майский урок" title="ВАСЯ ПОД ПАРТОЙ" sub="считает, рот открыт" tone="green" dot={3} bpm={140} label="считай" bg="#0a1020" panic={1}>
      <Class f={f} dark={0.3}>
        <Figure look={VASYA} x={540} y={1190} s={0.5} pose={P.idle(f)} emotion="scared" f={f} />
        <Desk x={540} y={1010} s={1.4} />
        {cnt > 0 && <Stamp x={540} y={430} t={String(cnt)} col={TONE.green} sc={1} rot={-3} fs={170} />}
      </Class>
    </Frame>
  );
};
const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const fl = ease(f, at(T("летят")) - 10, at(T("летят")) + 2);
  const gl = ease(f, at(T("летят")), dur);
  return (
    <Frame t="Майский урок" title="ОКНА ЛЕТЯТ В КЛАСС" sub="стекло в спины" tone="red" dot={3} bpm={160} label="вспышка" bg="#0a1020" panic={1}>
      <Class f={f} flash={Math.max(0, fl * (1 - gl * 0.8))}>
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${760 - gl * (200 + i * 40)} ${480 + (i % 5) * 60 + gl * (i * 18)} l 22 10 l -10 22 Z`} fill="#bfe0ff" opacity={1 - gl * 0.5} />)}
        <Figure look={VASYA} x={300} y={1190} s={0.5} pose={P.idle(f)} emotion="scared" f={f} />
        <Desk x={300} y={1010} s={1.4} />
      </Class>
    </Frame>
  );
};
const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Майский урок" title="ПРАВИЛО 1" sub="после вспышки: под парту, от окон, рот открыт" tone="yellow" dot={3} bpm={112} label="правило" bg="#0a1020" panic={0.6}>
      <Class f={f} dark={0.3}>
        <Figure look={VASYA} x={540} y={1190} s={0.5} pose={P.idle(f)} emotion="determined" f={f} />
        <Desk x={540} y={1010} s={1.4} />
        <Stamp x={540} y={420} t="ПРАВИЛО 1" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
        <Stamp x={540} y={1320} t="РОТ ОТКРЫТ" col={TONE.green} sc={st} rot={2} fs={80} />
      </Class>
    </Frame>
  );
};
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const r = ease(f, at(T("несётся")) - 4, dur);
  return (
    <Frame t="Школа" title="ВСЯ ШКОЛА ВО ДВОР" sub="толпа на лестнице" tone="red" dot={4} bpm={150} label="давка" bg="#0a1020" panic={1}>
      <Class f={f} dark={0.4}>
        {[0, 1, 2, 3, 4].map((i) => <Figure key={i} look={i % 2 ? KIDA : KIDB} x={-100 + i * 120 + r * 1300} y={1190} s={0.38} pose={P.run(f)} emotion="shock" f={f} />)}
        <Figure look={TEACH} x={-20 + r * 1300} y={1190} s={0.46} pose={P.run(f)} emotion="shock" f={f} />
      </Class>
    </Frame>
  );
};
const Taps: React.FC<{ f: number; n: number }> = ({ f, n }) => (
  <g>{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${170 + i * 230} 760)`}><rect x={-30} y={-20} width={60} height={30} fill="#999" /><rect x={-8} y={10} width={16} height={n > i ? 260 : 0} fill="#7ac8ff" opacity={0.8} /></g>)}</g>
);
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const n = Math.floor(ease(f, at(T("открывает")), at(T("краны")) + 10) * 4.99);
  return (
    <Frame t="Школа · столовая" title="ВСЕ КРАНЫ ОТКРЫТЫ" sub="Вася набирает воду" tone="blue" dot={4} bpm={130} label="вода" bg="#0a1020" panic={0.8}>
      <rect x={0} y={300} width={1080} height={950} fill="#9aa8a0" /><rect x={0} y={1080} width={1080} height={170} fill="#5a6a60" />
      <rect x={60} y={700} width={960} height={40} fill="#bbb" />
      <Taps f={f} n={n} />
      {[0, 1, 2].map((i) => <rect key={i} x={120 + i * 300} y={1010} width={90} height={70} rx={12} fill="#cfe4f4" stroke="#5a7a9a" strokeWidth={5} />)}
      <Figure look={VASYA} x={540} y={1190} s={0.5} pose={P.run(f)} emotion="determined" f={f} />
    </Frame>
  );
};
const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Школа · столовая" title="ПРАВИЛО 2" sub="пропал свет: сначала набери воду" tone="yellow" dot={5} bpm={112} label="вода" bg="#0a1020" panic={0.5}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a3036" />
      {[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={60 + i * 200} y={900} width={130} height={200} rx={16} fill="#cfe4f4" stroke="#5a7a9a" strokeWidth={6} /><rect x={72 + i * 200} y={920 + (i % 2) * 10} width={106} height={160} rx={10} fill="#4aa8e8" opacity={0.85} /></g>)}
      <Stamp x={540} y={420} t="ПРАВИЛО 2" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      <Stamp x={540} y={1330} t="СНАЧАЛА ВОДА" col={TONE.blue} sc={st} rot={2} fs={80} />
    </Frame>
  );
};
const S11: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const a = ease(f, 0, 20);
  const st = usePop()(at(T("пепел")) - 6);
  return (
    <Frame t="Школьный двор" title="ЭТО НЕ СНЕГ" sub="май, +24" tone="red" dot={5} bpm={126} label="пепел" bg="#0a1020" panic={0.8}>
      <Yard2 f={f} ash={a}>
        <Figure look={KIDA} x={260} y={1190} s={0.38} pose={P.idle(f)} emotion="shock" f={f} />
        <Figure look={KIDB} x={420} y={1190} s={0.38} pose={P.idle(f)} emotion="shock" f={f} />
      </Yard2>
      <Stamp x={540} y={440} t="ЭТО ПЕПЕЛ" col={TONE.red} sc={st} rot={-3} fs={110} />
    </Frame>
  );
};
const S12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = ease(f, at(T("закрывает")), at(T("засов")) + 8);
  return (
    <Frame t="Подвал столовой" title="ЗАСОВ" sub="малыши внутри" tone="yellow" dot={6} bpm={118} label="закрыто" bg="#0a1020" panic={0.7}>
      <Cell f={f}>
        <g transform="translate(540 760)"><rect x={-190} y={-260} width={380} height={520} fill="#3a4048" stroke="#111" strokeWidth={8} /><rect x={-150 + (1 - b) * 120} y={-10} width={200} height={26} rx={8} fill="#c0c4cc" stroke="#000" strokeWidth={5} /></g>
        <Figure look={VASYA} x={300} y={1190} s={0.46} pose={P.idle(f)} emotion="determined" f={f} />
        <Figure look={KIDA} x={780} y={1190} s={0.34} pose={P.idle(f)} emotion="scared" f={f} />
        <Figure look={KIDB} x={900} y={1190} s={0.34} pose={P.idle(f)} emotion="scared" f={f} />
      </Cell>
    </Frame>
  );
};
const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const rule = usePop()(6); const st = usePop()(40);
  return (
    <Frame t="Подвал столовой" title="ПРАВИЛО 3" sub="двое суток никуда не выходи" tone="yellow" dot={6} bpm={106} label="ждать" bg="#0a1020" panic={0.5}>
      <Cell f={f}>
        <g transform="translate(540 760)"><rect x={-190} y={-260} width={380} height={520} fill="#3a4048" stroke="#111" strokeWidth={8} /><rect x={-150} y={-10} width={200} height={26} rx={8} fill="#c0c4cc" stroke="#000" strokeWidth={5} /></g>
        <Stamp x={540} y={420} t="ПРАВИЛО 3" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
        <Stamp x={540} y={1330} t="ДВОЕ СУТОК" col={TONE.red} sc={st} rot={2} fs={90} />
      </Cell>
    </Frame>
  );
};
const S14: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("открой")) - 6);
  const fade = ease(f, dur - 14, dur - 2);
  const shake = Math.sin(f * 1.7) * (f % 24 < 6 ? 6 : 0);
  return (
    <Frame t="Подвал столовой" title="В ДВЕРЬ СТУЧАТ" sub="Вася молчит" tone="red" dot={7} bpm={150} label="молчи" bg="#050505" panic={1}>
      <Cell f={f}>
        <g transform={`translate(${540 + shake} 760)`}><rect x={-190} y={-260} width={380} height={520} fill="#3a4048" stroke="#111" strokeWidth={8} /><rect x={-150} y={-10} width={200} height={26} rx={8} fill="#c0c4cc" stroke="#000" strokeWidth={5} /></g>
        <Figure look={VASYA} x={220} y={1190} s={0.46} pose={P.idle(f)} emotion="scared" f={f} />
        {b > 0 && <Bubble x={540} y={470} t="ОТКРОЙ! СО МНОЙ УЧИТЕЛЬНИЦА!" sc={b} col="#ffdde0" fs={36} />}
      </Cell>
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={fade} />
    </Frame>
  );
};
export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Вася", 0) }, { C: S3, t: T("тут") }, { C: S4, t: T("Все", 1) }, { C: S5, t: T("Вася", 1) }, { C: S6, t: T("Окна") }, { C: S7, t: T("Правило", 0) },
  { C: S8, t: T("Школа") }, { C: S9, t: T("Вася", 2) }, { C: S10, t: T("Правило", 1) }, { C: S11, t: T("Во", 1) }, { C: S12, t: T("Вася", 3) }, { C: S13, t: T("Правило", 2) }, { C: S14, t: T("В", 3) },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 }, { f: "whoosh", t: T("тут"), vol: 0.5 }, { f: "crack", t: T("Окна"), vol: 0.8 }, { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 }, { f: "pop", t: T("Правило", 2), vol: 0.4 },
  { f: "rustle", t: T("открывает"), vol: 0.4 }, { f: "thud", t: T("засов"), vol: 0.6 }, { f: "thud", t: T("стучат"), vol: 0.7 },
];
export const Cover: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill="#07140c" /></svg>
);
