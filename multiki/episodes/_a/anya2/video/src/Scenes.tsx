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
export const KW: Record<string, string> = { правило: TONE.yellow, первое: TONE.yellow, второе: TONE.yellow, третье: TONE.yellow, голос: TONE.red, голосу: TONE.red, "не": TONE.red, мужчина: TONE.blue, запястья: TONE.red, приманка: TONE.red, деньги: TONE.green, папа: TONE.red, фары: TONE.yellow, открывай: TONE.red, отвечай: TONE.red, кашляет: TONE.red };


const BOY_A = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#2a1a14", top: "#8a6a3c", topD: "#6a4e28", pants: "#2d3552", style: "hood" });
const ANYA = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#2a1a14", top: "#8a78c4", topD: "#6a58a4", pants: "#2d3552", style: "short" });
const MAN = mk({ skin: "#d8a47c", skinD: "#b9845c", hair: "#222", top: "#8a2a2a", pants: "#333", style: "bald", mustache: true, bigEars: true });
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

const Door: React.FC<{ f: number; open?: number; shake?: number }> = ({ f, open = 0, shake = 0 }) => (
  <g transform={`translate(${shake} 0)`}>
    <rect x={290} y={380} width={500} height={780} rx={14} fill="#4a3220" stroke="#1a0f08" strokeWidth={10} />
    {[0, 1].map((r) => [0, 1].map((c) => <rect key={r + "_" + c} x={330 + c * 220} y={430 + r * 340} width={190} height={290} rx={8} fill="#5a4028" />))}
    <circle cx={740} cy={800} r={18} fill="#d9b13a" />
    <rect x={290} y={1160} width={500} height={14} fill="#fff0b0" opacity={0.5} />
  </g>
);
const Rings: React.FC<{ f: number; at: (s: number) => number; ts: number[] }> = ({ f, at, ts }) => (
  <>{ts.map((t, i) => { const h = f - at(t); return h >= 0 && h < 14 ? <circle key={i} cx={540} cy={760} r={40 + h * 18} fill="none" stroke={TONE.red} strokeWidth={6} opacity={1 - h / 14} /> : null; })}</>
);
const Wall: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => <Dacha f={f}>{children}</Dacha>;

// 1 стук
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const ts = [T("три") - 0.5, T("три") - 0.2, T("три") + 0.1];
  const hit = ts.some((t) => { const h = f - at(t); return h >= 0 && h < 5; });
  const no = usePop()(at(T("не", 0)));
  return (
    <Frame t="День 8 · дача" title="ТРИ УДАРА" sub="в дверь заброшенной дачи" tone="red" dot={0} bpm={120} label="стук" bg="#0a1020" panic={0.8}>
      <rect x={0} y={300} width={1080} height={950} fill="#0a0c14" />
      <Door f={f} shake={hit ? Math.sin(f * 3) * 4 : 0} />
      <Rings f={f} at={at} ts={ts} />
      <Stamp x={540} y={440} t="НЕ ОТКРЫВАЙ" col={TONE.red} sc={no} rot={-4} fs={120} />
    </Frame>
  );
};
// 2 голос выдаёт
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="День 8 · дача" title="ГОЛОС ВЫДАЁТ" sub="быстрее лица" tone="red" dot={1} bpm={110} label="тишина" bg="#0a1020" panic={0.5}>
      <Wall f={f}>
        <Figure look={ANYA} x={420} y={1170} s={0.55} pose={{ ...P.idle(f), aR: 120, eR: 140 }} emotion="scared" f={f} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${560 + i * 50} ${760 - i * 20} q 30 ${30 + i * 10} 0 ${60 + i * 20}`} stroke={TONE.red} strokeWidth={8} fill="none" opacity={0.8 - i * 0.2} />)}
        <Label x={760} y={640} t="голос" col={TONE.red} fs={70} />
      </Wall>
    </Frame>
  );
};
// 3 кружка
const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="День 8 · дача" title="БЕЗ ЗВУКА" sub="кружка на ладонь" tone="yellow" dot={1} bpm={100} label="тихо" bg="#0a1020" panic={0.4}>
      <Wall f={f}>
        <rect x={470} y={900} width={500} height={34} fill="#6a4a2a" /><rect x={500} y={934} width={30} height={140} fill="#5a3a1e" />
        <g transform="translate(700 860)"><rect x={-40} y={-50} width={80} height={60} rx={10} fill="#fff" stroke="#000" strokeWidth={5} /><path d="M 40 -34 q 30 0 0 34" fill="none" stroke="#000" strokeWidth={6} /><ellipse cx={0} cy={26} rx={52} ry={14} fill="#f0c4a4" stroke="#000" strokeWidth={4} /></g>
        <Figure look={ANYA} x={330} y={1170} s={0.52} pose={{ ...P.idle(f), aR: 70, eR: 100 }} emotion="scared" f={f} />
        <Label x={540} y={560} t="ТИХО" col={TONE.yellow} fs={110} />
      </Wall>
    </Frame>
  );
};
// 4 шёпот за дверью
const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const b1 = usePop()(at(T("знаю")) - 4);
  const b2 = usePop()(at(T("видел")) - 4);
  return (
    <Frame t="День 8 · дача" title="ШЁПОТ ЗА ДВЕРЬЮ" sub="он знает" tone="red" dot={2} bpm={128} label="он здесь" bg="#0a1020" panic={0.9}>
      <rect x={0} y={300} width={1080} height={950} fill="#0a0c14" />
      <Door f={f} />
      {b1 > 0 && <Bubble x={540} y={560} t="Я ЗНАЮ, ЧТО ТЫ ЗДЕСЬ" sc={b1} col="#ffdde0" fs={44} />}
      {b2 > 0 && <Bubble x={540} y={1000} t="Я ВИДЕЛ ТВОИ ЗАПЯСТЬЯ" sc={b2} col="#ffdde0" fs={44} />}
    </Frame>
  );
};
// 5 мужчина из электрички + правило 1
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const rule = usePop()(at0(f));
  return (
    <Frame t="День 8 · дача" title="ПРАВИЛО 1" sub="смотри, но не показывайся" tone="yellow" dot={3} bpm={118} label="наблюдай" bg="#0a1020" panic={0.6}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a1810" />
      <Closeup look={MAN} cx={540} cy={820} size={3.4} emotion="determined" f={f} />
      <Label x={540} y={1120} t="мужчина из электрички" col={TONE.red} fs={46} />
      <Stamp x={540} y={420} t="ПРАВИЛО 1" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
    </Frame>
  );
};
const at0 = (f: number) => 0;
// 6 щель: мужчина и мальчик на крыльце
const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const b = usePop()(at(T("замёрзли")) - 20);
  return (
    <Frame t="День 8 · дача" title="ЩЕЛЬ В ПАЛЕЦ" sub="на крыльце он и мальчик" tone="yellow" dot={3} bpm={112} label="наблюдай" bg="#0a1020" panic={0.5}>
      <rect x={0} y={300} width={1080} height={950} fill="#0a0c14" />
      <rect x={0} y={300} width={300} height={950} fill="#241810" /><rect x={780} y={300} width={300} height={950} fill="#241810" />
      <rect x={300} y={300} width={480} height={950} fill="#3a4a7a" /><rect x={300} y={1080} width={480} height={170} fill="#2a2a34" />
      <circle cx={600} cy={420} r={40} fill="#eef2ff" opacity={0.8} />
      <Figure look={MAN} x={470} y={1170} s={0.56} pose={P.idle(f)} emotion="determined" f={f} fat={1.2} />
      <Figure look={KID} x={650} y={1190} s={0.36} pose={{ ...P.idle(f), bob: Math.sin(f * 1.8) * 3 }} emotion="sad" f={f} kid />
      {b > 0 && <Bubble x={540} y={500} t="ЭТО МОЙ СЫН. МЫ ЗАМЁРЗЛИ." sc={b} col="#ffdde0" fs={36} />}
    </Frame>
  );
};
// 7 правило 2
const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const cough = Math.max(0, Math.sin(f * 0.9));
  const rule = usePop()(6);
  return (
    <Frame t="День 8 · дача" title="ПРАВИЛО 2" sub="не верь голосу, который успокаивает" tone="yellow" dot={4} bpm={116} label="сомнение" bg="#0a1020" panic={0.5}>
      <rect x={0} y={300} width={1080} height={950} fill="#16213a" />
      <Figure look={MAN} x={330} y={1170} s={0.56} pose={P.idle(f)} emotion="happy" f={f} fat={1.2} />
      <Figure look={KID} x={700} y={1190} s={0.42} pose={{ ...P.idle(f), lean: cough * 6 }} emotion="sad" f={f} kid />
      {f > at(T("кашляет")) - 24 && <Bubble x={720} y={760} t="КХЕ-КХЕ" sc={Math.min(1, cough + 0.5)} col="#fff" fs={50} />}
      <Stamp x={540} y={420} t="ПРАВИЛО 2" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
    </Frame>
  );
};
// 8 открывает: приманка
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const b = usePop()(at(T("радио")) - 4);
  return (
    <Frame t="День 8 · дача" title="ПО РАДИО ВРУТ" sub="это приманка" tone="red" dot={4} bpm={124} label="ловушка" bg="#0a1020" panic={0.7}>
      <Wall f={f}>
        <Figure look={MAN} x={330} y={1170} s={0.56} pose={{ ...P.idle(f), aR: 80 + Math.sin(f * 0.4) * 20, eR: 40 }} emotion="determined" f={f} fat={1.2} />
        <Figure look={ANYA} x={760} y={1170} s={0.5} pose={P.idle(f)} emotion="scared" f={f} />
        <g transform="translate(560 560)"><rect x={-110} y={-70} width={220} height={140} rx={16} fill="#7a5a34" stroke="#2a1a0a" strokeWidth={6} /><circle cx={50} cy={0} r={30} fill="#d9b13a" /><rect x={-90} y={-45} width={100} height={90} rx={8} fill="#2a2214" /></g>
        {b > 0 && <Bubble x={560} y={460} t="РАДИО ВРЁТ. ЭТО ПРИМАНКА!" sc={b} col="#ffdde0" fs={40} />}
      </Wall>
    </Frame>
  );
};
// 9 правило 3
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const rule = usePop()(6);
  return (
    <Frame t="День 8 · дача" title="ПРАВИЛО 3" sub="не оставайся там, где тебя нашли" tone="yellow" dot={5} bpm={110} label="уходи" bg="#0a1020" panic={0.5}>
      <rect x={0} y={300} width={1080} height={950} fill="#12204a" />
      <g transform="translate(540 760)">
        <path d="M 0 140 q -150 -170 0 -300 q 150 130 0 300 Z" fill={TONE.red} stroke="#000" strokeWidth={8} /><circle cx={0} cy={-50} r={50} fill="#fff" />
        <path d="M -170 -200 L 170 200 M 170 -200 L -170 200" stroke={TONE.yellow} strokeWidth={22} strokeLinecap="round" opacity={0.9} />
      </g>
      <Stamp x={540} y={420} t="ПРАВИЛО 3" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
    </Frame>
  );
};
// 10 печка, мальчик держит за рукав
const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="Ночь · дача" title="ПЕЧКА" sub="мальчик молча держит за рукав" tone="yellow" dot={5} bpm={90} label="тихо" bg="#0a1020" panic={0.2}>
      <Wall f={f}>
        <Figure look={ANYA} x={470} y={1170} s={0.52} pose={P.idle(f)} emotion="calm" f={f} />
        <Figure look={KID} x={600} y={1190} s={0.36} pose={P.idle(f)} emotion="sad" f={f} kid />
        <Label x={760} y={1150} t="печка · тепло" col={TONE.yellow} fs={38} />
      </Wall>
    </Frame>
  );
};
// 11 звонок за стеной
const S11: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const b = usePop()(at(T("да,")) - 2);
  const m = usePop()(at(T("деньги")) - 4);
  return (
    <Frame t="Ночь · дача" title="СКВОЗЬ СТЕНУ" sub="он звонит брату" tone="red" dot={6} bpm={134} label="что он сказал?" bg="#0a1020" panic={0.9}>
      <Wall f={f}>
        <rect x={560} y={330} width={30} height={920} fill="#1a1008" />
        <Figure look={ANYA} x={260} y={1170} s={0.5} pose={P.idle(f)} emotion="scared" f={f} />
        <Figure look={MAN} x={840} y={1170} s={0.52} pose={{ ...P.idle(f), aR: 140, eR: 130 }} emotion="determined" f={f} fat={1.2} />
        {b > 0 && <Bubble x={780} y={600} t="ДА, ОНА." sc={b} col="#fff" fs={50} />}
        {m > 0 && <Bubble x={780} y={780} t="ГОТОВЬТЕ ДЕНЬГИ" sc={m} col="#dfffe8" fs={44} />}
      </Wall>
    </Frame>
  );
};
// 12 мальчик шепчет
const S12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const b1 = usePop()(at(T("папа")) - 6);
  const b2 = usePop()(at(T("сказал")) - 4);
  return (
    <Frame t="Ночь · дача" title="ОН НЕ МОЙ ПАПА" sub="шёпот на ухо" tone="red" dot={7} bpm={146} label="правда" bg="#0a1020" panic={1}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a1810" />
      <Closeup look={KID} cx={300} cy={830} size={3.2} emotion="scared" f={f} kid />
      <Closeup look={ANYA} cx={800} cy={860} size={3.0} emotion="shock" f={f} />
      {b1 > 0 && <Stamp x={540} y={440} t="ОН НЕ МОЙ ПАПА" col={TONE.red} sc={b1} rot={-3} fs={86} />}
      {b2 > 0 && <Label x={540} y={1160} t="откроешь, если я буду кашлять" col={TONE.yellow} fs={38} />}
    </Frame>
  );
};
// 13 фары
const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const k = ease(f, at(T("загораются")) - 4, dur - 4);
  return (
    <Frame t="Ночь · дача" title="ФАРЫ" sub="за окном в темноте" tone="red" dot={7} bpm={160} label="тревога" bg="#0a1020" panic={1}>
      <rect x={0} y={300} width={1080} height={950} fill="#06080e" />
      <rect x={330} y={420} width={420} height={500} rx={10} fill="#0d1428" stroke="#6a4a2a" strokeWidth={12} /><path d="M 540 420 V 920 M 330 670 H 750" stroke="#6a4a2a" strokeWidth={10} />
      {[420, 660].map((x) => <g key={x}><circle cx={x} cy={700} r={20 + k * 70} fill="#fff6c0" opacity={0.9 * k} /><circle cx={x} cy={700} r={60 + k * 200} fill="#fff6c0" opacity={0.18 * k} /></g>)}
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={Math.max(0, ease(f, dur - 14, dur - 2))} />
    </Frame>
  );
};

export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Голос") }, { C: S3, t: T("Аня", 0) }, { C: S4, t: T("За") }, { C: S5, t: T("Это", 0) },
  { C: S6, t: T("щель") - 0.2 }, { C: S7, t: T("Правило", 1) }, { C: S8, t: T("Аня", 1) }, { C: S9, t: T("Правило", 2) },
  { C: S10, t: T("Аня", 2) }, { C: S11, t: T("Мужчина", 2) }, { C: S12, t: T("Мальчик", 3) }, { C: S13, t: T("А", 1) },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 },
  ...[T("три") - 0.5, T("три") - 0.2, T("три") + 0.1].map((t) => ({ f: "impactWood_heavy_000", t, vol: 0.9 })),
  { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 }, { f: "pop", t: T("Правило", 2), vol: 0.4 },
  { f: "rustle", t: T("открывает"), vol: 0.5 }, { f: "click", t: T("печку"), vol: 0.5 },
  { f: "error", t: T("деньги"), vol: 0.5 }, { f: "scratch", t: T("фары"), vol: 0.3 },
];
