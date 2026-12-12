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
  медведь: TONE.red, "медведь.": TONE.red, никогда: TONE.red, правило: TONE.yellow, первое: TONE.yellow, второе: TONE.yellow, большой: TONE.green, глаза: TONE.red,
  надо: TONE.red, огонь: TONE.yellow, свету: TONE.yellow, расходитесь: TONE.red, заплатили: TONE.red, третье: TONE.yellow, должен: TONE.red, мотора: TONE.red, один: TONE.red, ножу: TONE.red, рычание: TONE.red, бежать: TONE.red, мужчина: TONE.blue, мужчину: TONE.blue, костёр: TONE.yellow, ветка: TONE.red, мешок: TONE.red, бурый: TONE.red,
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
// 1
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const off = ease(f, at(T("срывают")) - 4, at(T("срывают")) + 8);
  return (
    <Frame t="Ночь 1 · лес" title="ПРИВЕЗЛИ МУЖЧИНУ" sub="мешок на голове, руки связаны" tone="red" dot={0} bpm={118} label="незнакомец" bg="#0a1020" panic={0.7}>
      <Night f={f}>
        <Fire x={250} y={1150} f={f} />
        <Figure look={LENA} x={160} y={1190} s={0.44} pose={P.idle(f)} emotion="shock" f={f} />
        <Figure look={STR2} x={720} y={1180} s={0.5} pose={{ ...P.idle(f), lean: Math.sin(f * 0.7) * 3 }} emotion={off > 0.5 ? "scared" : "shock"} f={f} fat={1.2} />
        <g transform={`translate(720 ${660 - off * 260})`} opacity={1 - off}><path d="M -90 0 Q -100 -90 0 -110 Q 100 -90 90 0 L 70 90 H -70 Z" fill="#1a1410" stroke="#000" strokeWidth={6} /></g>
      </Night>
    </Frame>
  );
};
// 2
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("утром")) - 4);
  return (
    <Frame t="Ночь 1 · лес" title="УТРОМ ВЫЙДЕТ ОДИН" sub="голос из темноты" tone="red" dot={1} bpm={124} label="выбор" bg="#0a1020" panic={0.8}>
      <Night f={f} dim={0.5}>
        <Eyes x={520} y={720} o={0.6 + 0.4 * Math.sin(f / 6)} />
        <Figure look={LENA} x={250} y={1190} s={0.44} pose={P.idle(f)} emotion="scared" f={f} />
        <Figure look={STR2} x={820} y={1190} s={0.48} pose={P.idle(f)} emotion="scared" f={f} fat={1.2} />
        {b > 0 && <Stamp x={540} y={440} t="ВЫЙДЕТ ОДИН" col={TONE.red} sc={b} rot={-3} fs={110} />}
      </Night>
    </Frame>
  );
};
// 3
const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const car = ease(f, at(T("уезжает")) - 10, dur);
  return (
    <Frame t="Ночь 1 · лес" title="ВДВОЁМ У КОСТРА" sub="машина уезжает" tone="yellow" dot={2} bpm={104} label="вдвоём" bg="#0a1020" panic={0.5}>
      <Night f={f}>
        <g transform={`translate(${200 + car * 900} 1130)`}><rect x={-120} y={-80} width={240} height={80} rx={20} fill="#2a2a34" /><rect x={-70} y={-130} width={140} height={60} rx={16} fill="#3a3a48" /><circle cx={-85} cy={0} r={28} fill="#111" /><circle cx={85} cy={0} r={28} fill="#111" /><rect x={-128} y={-60} width={16} height={24} fill="#ff2a3a" /></g>
        <Fire x={540} y={1150} f={f} />
        <Figure look={LENA} x={380} y={1190} s={0.44} pose={P.idle(f)} emotion="scared" f={f} />
        <Figure look={STR2} x={720} y={1190} s={0.48} pose={P.idle(f)} emotion="scared" f={f} fat={1.2} />
      </Night>
    </Frame>
  );
};
// 4 правило 1
const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const rule = usePop()(6);
  return (
    <Frame t="Ночь 1 · лес" title="ПРАВИЛО 1" sub="не гасите огонь" tone="yellow" dot={3} bpm={112} label="свет" bg="#0a1020" panic={0.5}>
      <Night f={f} dim={0.5}>
        <Eyes x={760} y={760} o={0.7} />
        <g transform="translate(540 1130) scale(1.6)"><Fire x={0} y={0} f={f} /></g>
        <Stamp x={540} y={420} t="ПРАВИЛО 1" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      </Night>
    </Frame>
  );
};
// 5 правило 2
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt(); const rule = usePop()(6);
  const g = ease(f, at(T("заберёт")) - 6, at(T("заберёт")) + 20);
  return (
    <Frame t="Ночь 1 · лес" title="ПРАВИЛО 2" sub="не расходитесь" tone="yellow" dot={4} bpm={118} label="держитесь вместе" bg="#0a1020" panic={0.6}>
      <Night f={f} dim={0.45}>
        <Figure look={LENA} x={380} y={1190} s={0.44} pose={P.idle(f)} emotion="determined" f={f} />
        <Figure look={STR2} x={720 + g * 200} y={1190} s={0.48} pose={P.idle(f)} emotion="scared" f={f} fat={1.2} />
        <Eyes x={900} y={900} o={g} />
        <path d="M 440 1000 H 680" stroke={TONE.green} strokeWidth={10} strokeDasharray="14 10" opacity={1 - g} />
        <Stamp x={540} y={420} t="ПРАВИЛО 2" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      </Night>
    </Frame>
  );
};
// 6 шёпот
const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = usePop()(at(T("хотел")) - 8);
  return (
    <Frame t="Ночь 1 · лес" title="Я НЕ ХОТЕЛ" sub="шёпот у костра" tone="red" dot={5} bpm={130} label="признание" bg="#0a1020" panic={0.8}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a1810" />
      <Closeup look={STR2} cx={540} cy={820} size={3.4} emotion="scared" f={f} />
      {b > 0 && <Bubble x={540} y={470} t="Я НЕ ХОТЕЛ. МНЕ ЗАПЛАТИЛИ." sc={b} col="#ffdde0" fs={40} />}
    </Frame>
  );
};
// 7 понимание
const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const st = usePop()(at(T("знал")) - 4);
  return (
    <Frame t="Ночь 1 · лес" title="ОН ЗНАЛ" sub="куда тебя везут" tone="red" dot={5} bpm={138} label="понимание" bg="#0a1020" panic={0.9}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a1810" />
      <Closeup look={LENA} cx={540} cy={860} size={3.3} emotion="shock" f={f} />
      <Stamp x={540} y={440} t="ОН ЗНАЛ" col={TONE.red} sc={st} rot={-4} fs={130} />
    </Frame>
  );
};
// 8 правило 3
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const rule = usePop()(6);
  return (
    <Frame t="Ночь 1 · лес" title="ПРАВИЛО 3" sub="не верь тому, кто знает больше, чем должен" tone="yellow" dot={6} bpm={120} label="недоверие" bg="#0a1020" panic={0.6}>
      <Night f={f} dim={0.45}>
        <Fire x={540} y={1150} f={f} />
        <Figure look={LENA} x={330} y={1190} s={0.44} pose={P.idle(f)} emotion="determined" f={f} />
        <Figure look={STR2} x={760} y={1190} s={0.48} pose={P.idle(f)} emotion="determined" f={f} fat={1.2} />
        <Stamp x={540} y={420} t="ПРАВИЛО 3" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      </Night>
    </Frame>
  );
};
// 9 нож
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const k = ease(f, at(T("тянется")), at(T("ножу")) + 10);
  return (
    <Frame t="Ночь 1 · лес" title="НОЖ" sub="он тянется к карману" tone="red" dot={6} bpm={148} label="опасность" bg="#0a1020" panic={1}>
      <Night f={f} dim={0.5}>
        <Fire x={300} y={1150} f={f} />
        <Figure look={LENA} x={220} y={1190} s={0.44} pose={P.panic(f)} emotion="shock" f={f} />
        <Figure look={STR2} x={720 - k * 160} y={1190} s={0.5} pose={{ ...P.idle(f), aR: 40 + k * 60, eR: 20 }} emotion="determined" f={f} fat={1.2} />
        <g transform={`translate(${600 - k * 160} 980) rotate(-30)`} opacity={k}><rect x={-6} y={-70} width={12} height={90} fill="#d8dce8" stroke="#000" strokeWidth={4} /><rect x={-10} y={20} width={20} height={44} fill="#3a2414" stroke="#000" strokeWidth={4} /></g>
      </Night>
    </Frame>
  );
};
// 10 ветка и бег
const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const th = ease(f, at(T("бросаешь")), at(T("лицо")) + 6);
  const run = ease(f, at(T("бежишь")), dur);
  return (
    <Frame t="Ночь 1 · лес" title="ГОРЯЩАЯ ВЕТКА" sub="в лицо и к деревьям" tone="yellow" dot={7} bpm={150} label="беги" bg="#0a1020" panic={1}>
      <Night f={f} dim={0.4}>
        <Fire x={420} y={1150} f={f} />
        <Figure look={STR2} x={760} y={1190} s={0.5} pose={P.panic(f)} emotion="shock" f={f} fat={1.2} />
        <g transform={`translate(${320 + th * 340} ${900 - Math.sin(th * Math.PI) * 120}) rotate(${f * 14})`} opacity={th < 1 ? 1 : 0}><rect x={-60} y={-6} width={120} height={12} fill="#3a2414" /><circle cx={60} cy={0} r={22} fill="#ff9a2a" /></g>
        <Figure look={LENA} x={300 - run * 260} y={1190} s={0.44} pose={P.run(f)} emotion="shock" f={f} dir={-1} />
      </Night>
    </Frame>
  );
};
// 11 рычание
const S11: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const b = ease(f, at(T("выходит")) - 8, at(T("чащи")) + 8);
  return (
    <Frame t="Ночь 1 · лес" title="РЫЧАНИЕ" sub="из чащи выходит медведь" tone="red" dot={7} bpm={158} label="он вернулся" bg="#0a1020" panic={1}>
      <Night f={f} dim={0.45}>
        <Eyes x={300} y={800} o={0.5 + 0.5 * Math.sin(f / 4)} />
        <g transform={`translate(${900 - b * 380} 1000)`} opacity={b}><Bear x={0} y={0} s={0.55 + b * 0.15} f={f} mood="angry" gx={-1} /></g>
        <Figure look={LENA} x={180} y={1190} s={0.42} pose={P.panic(f)} emotion="shock" f={f} />
      </Night>
    </Frame>
  );
};
// 12 смотрит
const S12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const toMe = f > at(T("Потом")) - 4;
  const leave = ease(f, at(T("уходит")) - 6, at(T("темноту")) + 30);
  return (
    <Frame t="Ночь 1 · лес" title="КТО ЕМУ НУЖЕН" sub="медведь выбирает взглядом" tone="red" dot={7} bpm={140} label="тишина" bg="#0a1020" panic={0.9}>
      <Night f={f} dim={0.45}>
        <Fire x={540} y={1150} f={f} />
        <Figure look={LENA} x={200} y={1190} s={0.44} pose={P.idle(f)} emotion="scared" f={f} />
        <Figure look={STR2} x={880} y={1190} s={0.48} pose={P.idle(f)} emotion="scared" f={f} fat={1.2} />
        <g transform={`translate(${540 - leave * 20} ${1010 - leave * 20})`} opacity={1 - leave}><Bear x={0} y={0} s={0.6} f={f} mood="look" gx={toMe ? -1 : 1} /></g>
      </Night>
    </Frame>
  );
};
// 13 мотор
const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const at = useAt();
  const k = ease(f, at(T("Машина", 1)) - 6, dur - 6);
  const fade = ease(f, dur - 14, dur - 2);
  return (
    <Frame t="Утро · лес" title="ШУМ МОТОРА" sub="машина возвращается" tone="red" dot={7} bpm={160} label="тревога" bg="#0a1020" panic={1}>
      <Forest f={f} sky="#8a6a8a" col="#1d4a2e" />
      <Figure look={LENA} x={220} y={1190} s={0.46} pose={P.idle(f)} emotion="shock" f={f} />
      <g transform={`translate(${1150 - k * 450} 1000) scale(${0.6 + k * 0.5})`} opacity={k}><rect x={-120} y={-80} width={240} height={80} rx={20} fill="#2a2a34" /><rect x={-70} y={-130} width={140} height={60} rx={16} fill="#3a3a48" /><circle cx={-70} cy={-30} r={18} fill="#fff6c0" /><circle cx={70} cy={-30} r={18} fill="#fff6c0" /><circle cx={-85} cy={0} r={28} fill="#111" /><circle cx={85} cy={0} r={28} fill="#111" /></g>
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={fade} />
    </Frame>
  );
};

export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Голос") }, { C: S3, t: T("Машина", 0) }, { C: S4, t: T("Правило", 0) }, { C: S5, t: T("Правило", 1) },
  { C: S6, t: T("Мужчина", 0) }, { C: S7, t: T("Ты", 0) }, { C: S8, t: T("Правило", 2) }, { C: S9, t: T("тянется") - 0.2 },
  { C: S10, t: T("Ты", 1) }, { C: S11, t: T("Сзади") }, { C: S12, t: T("смотрит") - 0.2 }, { C: S13, t: T("Утром", 1) },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 }, { f: "rustle", t: T("срывают"), vol: 0.6 }, { f: "whoosh", t: T("уезжает"), vol: 0.5 },
  { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 }, { f: "pop", t: T("Правило", 2), vol: 0.4 },
  { f: "thud", t: T("знал"), vol: 0.6 }, { f: "crack", t: T("бросаешь"), vol: 0.7 }, { f: "thud", t: T("Сзади"), vol: 0.6 },
  { f: "puff", t: T("костра"), vol: 0.5 }, { f: "scratch", t: T("Утром", 1), vol: 0.35 },
];

// ---------- обложка (статичный кадр 1080x1920, заголовок накладывается отдельно) ----------
export const Cover: React.FC = () => {
  const f = 20;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ background: "#0a0d18" }}>
      <rect width={1080} height={960} fill="#2a1208" />
      <circle cx={540} cy={420} r={520} fill="#7a2a10" opacity={0.45} />
      <Closeup look={STR2} cx={540} cy={470} size={3.1} emotion="scared" f={f} />
      <rect y={960} width={1080} height={960} fill="#07140c" />
      <circle cx={540} cy={1560} r={480} fill="#c0361a" opacity={0.35} />
      <Bear x={540} y={1890} s={1.2} f={f} mood="angry" />
      <ellipse cx={420} cy={1330} rx={20} ry={11} fill="#ff4d5a" opacity={0} />
    </svg>
  );
};
