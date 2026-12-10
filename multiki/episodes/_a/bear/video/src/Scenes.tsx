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
  надо: TONE.red, бежать: TONE.red, мужчина: TONE.blue, мужчину: TONE.blue, костёр: TONE.yellow, ветка: TONE.red, мешок: TONE.red, бурый: TONE.red,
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

// 1. вопрос
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const no = pop(at(T("никогда")));
  const wob = Math.sin(f / 6) * 3;
  return (
    <Frame t="Вечер · улица" title="МУЖЧИНА ИЛИ МЕДВЕДЬ?" sub="тебя спросят на улице" tone="red" dot={0} bpm={92} label="вопрос" bg="#0a1020" panic={0.3}>
      <rect x={0} y={300} width={1080} height={950} fill="#3a2a5a" /><rect x={0} y={300} width={1080} height={300} fill="#c06a4a" opacity={0.5} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 280 - 20} y={460} width={230} height={560} fill="#241a40" />)}
      <rect x={0} y={1040} width={1080} height={210} fill="#2a2040" />
      <g transform="translate(260 760)"><rect x={-130} y={-170} width={260} height={310} rx={26} fill="#1d2a55" stroke="#fff" strokeWidth={6} />
        <Closeup look={STR1} cx={0} cy={-20} size={0.85} emotion="happy" f={f} /><text y={190} textAnchor="middle" fontFamily={FONT} fontSize={56} fill={TONE.blue}>МУЖЧИНА</text></g>
      <g transform={`translate(820 ${760 + wob})`}><rect x={-130} y={-170} width={260} height={310} rx={26} fill="#4a2a14" stroke="#fff" strokeWidth={6} />
        <g transform="translate(0 20) scale(0.55)"><Bear x={0} y={190} s={1} f={f} mood="calm" /></g><text y={190} textAnchor="middle" fontFamily={FONT} fontSize={56} fill={TONE.red}>МЕДВЕДЬ</text></g>
      <text x={540} y={800} textAnchor="middle" fontFamily={FONT} fontSize={130} fill={TONE.yellow} stroke="#000" strokeWidth={14} paintOrder="stroke">?</text>
      <Figure look={LENA} x={540} y={1190} s={0.4} pose={P.idle(f)} emotion="scared" f={f} />
      {no > 0 && <Stamp x={540} y={420} t="НИКОГДА «МЕДВЕДЬ»" col={TONE.red} sc={no} rot={-3} fs={78} />}
    </Frame>
  );
};
// 2. незнакомцы и мешок
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const sack = ease(f, at(T("упал")) - 6, at(T("упал")) + 6);
  return (
    <Frame t="Вечер · улица" title="ТЫ ОТВЕТИЛА" sub="не раздумывая" tone="red" dot={1} bpm={110} label="плохой ответ" bg="#0a1020" panic={0.5}>
      <rect x={0} y={300} width={1080} height={950} fill="#3a2a5a" /><rect x={0} y={1040} width={1080} height={210} fill="#2a2040" />
      <Figure look={STR1} x={200} y={1150} s={0.5} pose={P.idle(f)} emotion="happy" f={f} />
      <Figure look={STR2} x={880} y={1150} s={0.52} pose={P.idle(f)} emotion="determined" f={f} fat={1.2} />
      <Figure look={LENA} x={540} y={1150} s={0.5} pose={P.idle(f)} emotion={sack > 0.3 ? "scared" : "shock"} f={f} />
      <g transform={`translate(540 ${420 + sack * 400})`} opacity={sack > 0 ? 1 : 0}><path d="M -90 0 Q -100 -90 0 -110 Q 100 -90 90 0 L 70 90 H -70 Z" fill="#1a1410" stroke="#000" strokeWidth={6} /></g>
    </Frame>
  );
};
// 3. багажник
const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const off = ease(f, at(T("срывают")) - 4, at(T("срывают")) + 8);
  const rot = f * 4;
  return (
    <Frame t="+ 3 часа" title="БАГАЖНИК" sub="тряска и темнота" tone="yellow" dot={2} bpm={104} label="дорога" bg="#0a1020">
      <rect x={0} y={300} width={1080} height={950} fill="#0e0c12" />
      <g transform={`translate(${Math.sin(f * 1.4) * 4} ${Math.sin(f * 2.1) * 3})`}>
        <rect x={80} y={440} width={920} height={700} rx={30} fill="#1c1a24" stroke="#3a3850" strokeWidth={10} />
        <Figure look={LENA} x={540} y={1100} s={0.5} pose={P.idle(f)} emotion="scared" f={f} />
        <g transform={`translate(540 ${700 - off * 300})`} opacity={1 - off}><path d="M -90 0 Q -100 -90 0 -110 Q 100 -90 90 0 L 70 90 H -70 Z" fill="#1a1410" stroke="#000" strokeWidth={6} /></g>
      </g>
      <g transform="translate(860 560)"><circle r={90} fill="#fff" stroke="#000" strokeWidth={8} /><path d={`M 0 0 L ${Math.sin((rot * Math.PI) / 180) * 60} ${-Math.cos((rot * Math.PI) / 180) * 60}`} stroke="#000" strokeWidth={8} /><text y={140} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={TONE.yellow} stroke="#000" strokeWidth={8} paintOrder="stroke">3 ЧАСА</text></g>
    </Frame>
  );
};
// 4. уезжает
const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const car = ease(f, at(T("уезжает")) - 10, dur);
  return (
    <Frame t="Закат · лес" title="СУТКИ" sub="ты сама выбрала" tone="red" dot={3} bpm={112} label="одна" bg="#0a1020" panic={0.6}>
      <Forest f={f} sky="#6a3a5a" />
      <g transform={`translate(${200 + car * 900} 1130)`}><rect x={-120} y={-80} width={240} height={80} rx={20} fill="#2a2a34" /><rect x={-70} y={-130} width={140} height={60} rx={16} fill="#3a3a48" /><circle cx={-85} cy={0} r={28} fill="#111" /><circle cx={85} cy={0} r={28} fill="#111" /><rect x={-128} y={-60} width={16} height={24} fill="#ff2a3a" /></g>
      <Bubble x={560} y={560} t="СУТКИ. ТЫ САМА ВЫБРАЛА." sc={Math.min(1, f / 10)} col="#ffdde0" fs={38} tail={0} />
      <Figure look={LENA} x={700} y={1170} s={0.5} pose={P.search(f)} emotion="scared" f={f} />
    </Frame>
  );
};
// 5. медведь в 30 м
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const d = pop(30);
  return (
    <Frame t="Ночь 1 · лес" title="30 МЕТРОВ" sub="бурый медведь смотрит прямо на тебя" tone="red" dot={4} bpm={128} label="он здесь" bg="#0a1020" panic={0.9}>
      <Forest f={f} sky="#1a2448" />
      <path d="M 120 880 L 460 860 L 470 900 L 130 920 Z" fill="#3a2414" stroke="#1a0f08" strokeWidth={5} />
      <Bear x={620} y={900} s={0.5} f={f} mood="look" gx={-1} />
      <Figure look={LENA} x={240} y={1190} s={0.55} pose={P.panic(f)} emotion="shock" f={f} />
      <line x1={330} y1={1000} x2={560} y2={940} stroke={TONE.red} strokeWidth={4} strokeDasharray="14 10" />
      {d > 0 && <Label x={450} y={900} t="30 м" sc={d} col={TONE.red} fs={64} />}
    </Frame>
  );
};
// 6. не беги
const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const no = usePop()(at(T("надо")) - 4);
  const bearV = ease(f, at(T("разгоняется")), at(T("час")));
  return (
    <Frame t="Ночь 1 · лес" title="НЕ БЕГИ" sub="первый порыв — самый опасный" tone="red" dot={5} bpm={140} label="паника" bg="#0a1020" panic={1}>
      <Forest f={f} sky="#1a2448" />
      <g transform={`translate(${620 - bearV * 360} 900)`}><Bear x={0} y={0} s={0.5 + bearV * 0.25} f={f} mood="angry" /></g>
      <Figure look={LENA} x={220} y={1180} s={0.5} pose={P.run(f)} emotion="shock" f={f} />
      <g transform="translate(540 1110)">
        <rect x={-300} y={-60} width={600} height={110} rx={20} fill="rgba(0,0,0,0.6)" />
        <rect x={-270} y={-30} width={540 * (0.2 + bearV * 0.8)} height={24} rx={12} fill={TONE.red} /><rect x={-270} y={0} width={540 * 0.2} height={24} rx={12} fill={TONE.green} />
        <text x={-280} y={-40} fontFamily={FONT} fontSize={26} fill="#fff">МЕДВЕДЬ 50 КМ/Ч</text><text x={280} y={-40} textAnchor="end" fontFamily={FONT} fontSize={26} fill="#fff">ТЫ 10</text>
      </g>
      <Stamp x={540} y={440} t="НЕ НАДО" col={TONE.red} sc={no} rot={-5} fs={130} />
    </Frame>
  );
};
// 7. правило 1: стань большой
const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const big = ease(f, at(T("Подними")), at(T("руки")) + 14);
  const rule = usePop()(6);
  return (
    <Frame t="Ночь 1 · лес" title="ПРАВИЛО 1" sub="стань большой" tone="yellow" dot={5} bpm={110} label="контроль" bg="#0a1020" panic={0.5}>
      <Forest f={f} sky="#1a2448" />
      <Bear x={700} y={940} s={0.5} f={f} mood="look" gx={-1} />
      <g transform={`translate(300 1160) scale(${1 + big * 0.35}) translate(-300 -1160)`}>
        <Figure look={LENA} x={300} y={1160} s={0.5} pose={big > 0.2 ? P.handsUp(f) : P.idle(f)} emotion="determined" f={f} />
      </g>
      <Stamp x={540} y={420} t="СТАНЬ БОЛЬШОЙ" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
      {big > 0.6 && <Label x={300} y={620} t="ровно и низко" sc={1} col={TONE.green} fs={46} />}
    </Frame>
  );
};
// 8. правило 2: не смотри в глаза
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const rule = usePop()(6);
  return (
    <Frame t="Ночь 1 · лес" title="ПРАВИЛО 2" sub="не смотри ему в глаза" tone="yellow" dot={6} bpm={116} label="взгляд" bg="#0a1020" panic={0.6}>
      <rect x={0} y={300} width={1080} height={950} fill="#16240e" />
      <Bear x={540} y={1250} s={1.15} f={f} mood="angry" gx={0} />
      <g transform="translate(540 760)"><circle r={150} fill="none" stroke={TONE.red} strokeWidth={22} /><path d="M -106 -106 L 106 106" stroke={TONE.red} strokeWidth={22} /></g>
      <Stamp x={540} y={420} t="ПРАВИЛО 2" col={TONE.yellow} sc={rule} rot={-3} fs={100} />
    </Frame>
  );
};
// 9. пятись боком
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, dur);
  const m = Math.round(5 + k * 35);
  return (
    <Frame t="Ночь 1 · лес" title="ПЯТЬСЯ БОКОМ" sub="не поворачивайся спиной" tone="green" dot={6} bpm={108} label="отход" bg="#0a1020" panic={0.4}>
      <Forest f={f} sky="#1a2448" />
      <Bear x={760} y={940} s={0.5} f={f} mood="calm" gx={-1} />
      <Figure look={LENA} x={500 - k * 240} y={1170} s={0.5} pose={P.walk(f, -1, 0.03, 0)} emotion="determined" f={f} dir={1} />
      <Label x={540} y={1090} t={`${m} м`} sc={1} col={TONE.green} fs={90} />
    </Frame>
  );
};
// 10. если бросится
const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const leave = ease(f, at(T("уходит")) - 6, at(T("уходит")) + 40);
  return (
    <Frame t="Ночь 1 · лес" title="ЕСЛИ БРОСИТСЯ" sub="живот, руки на шею, замри" tone="red" dot={6} bpm={134} label="замри" bg="#0a1020" panic={0.9}>
      <Forest f={f} sky="#1a2448" />
      <g transform={`translate(${620 + leave * 500} 960)`}><Bear x={0} y={0} s={0.55} f={f} mood={leave > 0.1 ? "calm" : "angry"} gx={leave > 0.1 ? 1 : 0} /></g>
      <g transform="translate(330 1190)"><ellipse cx={0} cy={10} rx={160} ry={24} fill="#000" opacity={0.3} />
        <rect x={-150} y={-60} width={200} height={60} rx={26} fill="#d8c8a0" stroke="#000" strokeWidth={5} /><circle cx={-170} cy={-40} r={34} fill="#f0c4a4" stroke="#000" strokeWidth={5} /><path d="M -190 -66 q 24 -30 52 -10" stroke="#c8602a" strokeWidth={14} fill="none" /><path d="M 50 -50 h 120" stroke="#33405a" strokeWidth={36} strokeLinecap="round" />
        <path d="M -130 -80 q 40 -50 100 0" stroke="#f0c4a4" strokeWidth={20} fill="none" strokeLinecap="round" /></g>
    </Frame>
  );
};
// 11. костёр
const Fire: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={260} cy={-40} fill="#ff9a2a" opacity={0.12 + 0.04 * Math.sin(f / 5)} />
    <path d={`M -40 0 Q ${-30 + Math.sin(f / 3) * 8} -90 0 -${150 + Math.sin(f / 4) * 20} Q ${30 + Math.sin(f / 3) * 8} -90 40 0 Z`} fill="#ff7a1a" /><path d="M -20 0 Q 0 -80 20 0 Z" fill="#ffd86a" />
    <path d="M -70 10 L 60 -10 M -60 -10 L 70 10" stroke="#3a2414" strokeWidth={16} strokeLinecap="round" />
  </g>
);
const S11: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const back = ease(f, at(T("возвращается")) - 6, at(T("возвращается")) + 24);
  return (
    <Frame t="Полночь · лес" title="КОСТЁР" sub="звери боятся огня" tone="yellow" dot={7} bpm={96} label="ночь" bg="#0a1020" panic={0.4}>
      <Forest f={f} sky="#0a1030" col="#0e2a1c" />
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={0.35} />
      <Fire x={400} y={1130} f={f} />
      <Figure look={LENA} x={250} y={1170} s={0.46} pose={P.idle(f)} emotion="calm" f={f} />
      {back > 0 && (<g opacity={back}>
        <ellipse cx={780} cy={880} rx={20} ry={12} fill="#ff4d5a" /><ellipse cx={850} cy={880} rx={20} ry={12} fill="#ff4d5a" />
        <g transform={`translate(${900 - back * 140} 1000)`} opacity={0.55}><Bear x={0} y={0} s={0.4} f={f} mood="calm" gx={-1} /></g></g>)}
    </Frame>
  );
};
// 12. смотрит за спину
const S12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const run = ease(f, at(T("разворачивается")), at(T("убегает")) + 16);
  return (
    <Frame t="Полночь · лес" title="НЕ НА ТЕБЯ" sub="он смотрит за твою спину" tone="red" dot={7} bpm={146} label="что там?" bg="#0a1020" panic={1}>
      <Forest f={f} sky="#0a1030" col="#0e2a1c" />
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={0.35} />
      <Fire x={300} y={1150} f={f} />
      <Figure look={LENA} x={180} y={1190} s={0.46} pose={P.idle(f)} emotion="shock" f={f} />
      <g transform={`translate(${700 + run * 600} 960)`}><Bear x={0} y={0} s={0.55} f={f} mood="look" gx={run > 0.05 ? 1 : -1} /></g>
      <g transform="translate(540 600)" opacity={0.9}><path d="M -30 0 L 30 0 L 40 120 L -40 120 Z" fill="none" /></g>
    </Frame>
  );
};
// 13. привезли мужчину
const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const m = ease(f, at(T("Привезли")) - 6, at(T("мужчину")) + 14);
  const fade = ease(f, dur - 24, dur - 2);
  return (
    <Frame t="Полночь · лес" title="ХРУСТ ВЕТКИ" sub="привезли мужчину" tone="red" dot={7} bpm={160} label="тревога" bg="#0a1020" panic={1}>
      <Forest f={f} sky="#0a1030" col="#0e2a1c" />
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={0.45} />
      <Fire x={260} y={1150} f={f} />
      <Figure look={LENA} x={170} y={1190} s={0.46} pose={P.idle(f)} emotion="shock" f={f} />
      <g transform="translate(860 700)" opacity={m}><path d="M 0 0 L -420 380 L -300 420 Z" fill="#fff6c0" opacity={0.18} /><circle r={36} fill="#fff6c0" /><circle r={90} fill="#fff6c0" opacity={0.2} /></g>
      <g opacity={m}><Figure look={STR2} x={820} y={1010} s={0.42} pose={P.idle(f)} emotion="determined" f={f} fat={1.2} /></g>
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={fade} />
    </Frame>
  );
};

export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Ты", 0) }, { C: S3, t: T("Три") }, { C: S4, t: T("Машина") }, { C: S5, t: T("тридцати") - 0.2 },
  { C: S6, t: T("Первый") }, { C: S7, t: T("Правило", 0) }, { C: S8, t: T("Правило", 1) }, { C: S9, t: T("Пятись") },
  { C: S10, t: T("Если", 1) }, { C: S11, t: T("разводишь") - 0.2 }, { C: S12, t: T("Но") }, { C: S13, t: T("За", 1) },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.35 }, { f: "whoosh", t: T("упал"), vol: 0.5 }, { f: "thud", t: T("упал") + 0.2, vol: 0.7 },
  { f: "rustle", t: T("срывают"), vol: 0.6 }, { f: "whoosh", t: T("уезжает"), vol: 0.5 },
  { f: "crumble", t: T("бурый"), vol: 0.4 }, { f: "thud", t: T("надо"), vol: 0.6 },
  { f: "pop", t: T("Правило", 0), vol: 0.4 }, { f: "pop", t: T("Правило", 1), vol: 0.4 },
  ...[T("Пятись"), T("Пятись") + 0.6, T("Пятись") + 1.2, T("Пятись") + 1.8].map((t) => ({ f: "footstep_concrete_000", t, vol: 0.5 })),
  { f: "puff", t: T("костёр"), vol: 0.5 }, { f: "crack", t: T("ветка"), vol: 0.9 }, { f: "scratch", t: T("Привезли"), vol: 0.35 },
];
