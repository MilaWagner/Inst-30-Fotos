import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { SceneStart } from "../../../kit/Ctx";
import { Figure, P } from "../../../kit/Hero4";
import { FONT } from "../../../kit/Common";
import { Bubble, Closeup, Frame, Label, Lying, Stamp, TONE, ease, mk, usePop } from "../../../kit/Kit";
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
  женщины: TONE.red, одной: TONE.red, правило: TONE.yellow, первое: TONE.yellow, второе: TONE.yellow, третье: TONE.yellow,
  телефон: TONE.blue, невидимой: TONE.blue, патрули: TONE.red, листовка: TONE.red, запястья: TONE.red, последняя: TONE.red, она: TONE.red,
  спокойно: TONE.green, удара: TONE.yellow, стучат: TONE.red, миллиардов: TONE.red, "сим-карту": TONE.blue,
};

const ANYA = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#2a1a14", top: "#8a78c4", topD: "#6a58a4", pants: "#2d3552", style: "long" });
const ANYA_SHORT = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#2a1a14", top: "#8a78c4", topD: "#6a58a4", pants: "#2d3552", style: "short" });
const BOY = mk({ skin: "#f0c4a4", skinD: "#d29c78", hair: "#2a1a14", top: "#8a6a3c", topD: "#6a4e28", pants: "#2d3552", style: "hood" });
const MAN = mk({ skin: "#d8a47c", skinD: "#b9845c", hair: "#222", top: "#8a2a2a", pants: "#333", style: "bald", mustache: true, bigEars: true });
const COP1 = mk({ skin: "#e0b090", skinD: "#c08c68", hair: "#3a2a1c", top: "#2a3a66", pants: "#1d2438", style: "cap", mustache: true });
const COP2 = mk({ skin: "#d8a47c", skinD: "#b9845c", hair: "#3a2a1c", top: "#2a3a66", pants: "#1d2438", style: "cap", beard: true, bigEars: true });

const Stars: React.FC<{ f: number }> = ({ f }) => (
  <g>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 173) % 1080} cy={310 + ((i * 97) % 900)} r={1.6 + (i % 3)} fill="#fff" opacity={0.3 + 0.4 * Math.sin(f / 10 + i)} />)}</g>
);
const Globe: React.FC<{ cx: number; cy: number; r: number; dots: number; f: number; hot?: boolean }> = ({ cx, cy, r, dots, f, hot }) => (
  <g>
    <defs><radialGradient id="glb" cx="0.35" cy="0.3" r="0.9"><stop offset="0" stopColor="#2a4a8a" /><stop offset="1" stopColor="#0b1430" /></radialGradient></defs>
    <circle cx={cx} cy={cy} r={r + 14} fill="#4ea8ff" opacity={0.15} />
    <circle cx={cx} cy={cy} r={r} fill="url(#glb)" />
    {[[-0.35, -0.2, 0.34, 0.22], [0.3, -0.35, 0.3, 0.2], [0.1, 0.3, 0.26, 0.3], [-0.4, 0.35, 0.2, 0.14], [0.45, 0.2, 0.16, 0.14]].map((c, i) => <ellipse key={i} cx={cx + c[0] * r} cy={cy + c[1] * r} rx={c[2] * r} ry={c[3] * r} fill="#1d3a6a" />)}
    {Array.from({ length: Math.max(1, dots) }, (_, i) => {
      const a = i * 2.399, d = Math.sqrt((i + 0.5) / 60) * r * 0.9;
      return <circle key={i} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} r={7} fill={hot ? "#ff4d5a" : "#ff8fb0"} opacity={0.85} />;
    })}
  </g>
);

// 1. новости: умерли все женщины
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const p = ease(f, at(T("умерли")), at(T("одной")));
  const n = Math.max(1, Math.round(60 * (1 - p)));
  const cnt = p >= 1 ? "1" : Math.round(4000 * (1 - p)).toLocaleString("ru").replace(/ /g, " ") + " млн";
  const pulse = 1 + 0.04 * Math.sin(f / 4);
  return (
    <Frame t="День 1 · 07:12" title="ОДНА НА ЗЕМЛЕ" sub="утро, всё изменилось" tone="red" dot={0} bpm={78} label="новости" bg="#0a1020">
      <rect x={0} y={300} width={1080} height={950} fill="#0a1226" /><Stars f={f} />
      <Globe cx={540} cy={800} r={280} dots={n} f={f} />
      {p >= 1 && <circle cx={540} cy={800} r={50 + (f % 30)} fill="none" stroke={TONE.yellow} strokeWidth={5} opacity={1 - (f % 30) / 30} />}
      <g transform={`translate(540 440) scale(${pulse})`}>
        <rect x={-400} y={-44} width={800} height={88} rx={14} fill="#c4202e" stroke="#fff" strokeWidth={4} />
        <text textAnchor="middle" y={18} fontFamily={FONT} fontSize={44} fill="#fff">СРОЧНО · ВО ВСЕХ НОВОСТЯХ</text>
      </g>
      <g transform="translate(540 1130)"><rect x={-340} y={-52} width={680} height={104} rx={18} fill="rgba(255,255,255,0.06)" stroke={TONE.red} strokeWidth={4} />
        <text textAnchor="middle" y={-10} fontFamily={FONT} fontSize={30} fill="#aab">ЖЕНЩИН НА ЗЕМЛЕ</text>
        <text textAnchor="middle" y={38} fontFamily={FONT} fontSize={52} fill={TONE.red}>{cnt}</text></g>
    </Frame>
  );
};
// 2. Аня
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const st = pop(6);
  return (
    <Frame t="День 1 · 07:12" title="АНЯ" sub="23 года" tone="yellow" dot={0} bpm={104} label="проснулась" bg="#0a1020" panic={0.3}>
      <rect x={0} y={300} width={1080} height={950} fill="#1b2748" />
      <rect x={90} y={420} width={260} height={360} rx={14} fill="#0d1530" stroke="#4a5a8a" strokeWidth={8} /><circle cx={260} cy={520} r={44} fill="#eef2ff" />
      <rect x={0} y={1060} width={1080} height={190} fill="#2a3358" /><rect x={620} y={960} width={400} height={130} rx={20} fill="#3a4470" />
      <Figure look={ANYA} x={470} y={1190} s={0.56} pose={P.panic(f)} emotion="shock" f={f} />
      {[0, 1, 2].map((i) => <Bubble key={i} x={640 + i * 120} y={560 + (i % 2) * 110} t={["СРОЧНО", "ВСЕ ЖЕНЩИНЫ", "1 ВЫЖИЛА"][i]} sc={Math.min(1, Math.max(0, (f - 10 - i * 10) / 8))} col="#ffdde0" fs={34} />)}
      <Stamp x={540} y={380 + 0} t="АНЯ, 23" col={TONE.yellow} sc={st} rot={-4} fs={100} />
    </Frame>
  );
};
// 3. охота
const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const k = ease(f, at(T("восемь")) - 10, at(T("человек")) + 6);
  const num = Math.round(8000 * k);
  const ring = (i: number) => 520 - ((f * 6 + i * 70) % 520);
  return (
    <Frame t="+ 1 час" title="ОХОТА" sub="её начнут искать" tone="red" dot={1} bpm={118} label="погоня" bg="#0a1020" panic={0.6}>
      <rect x={0} y={300} width={1080} height={950} fill="#140c18" /><Stars f={f} />
      <Globe cx={540} cy={790} r={230} dots={40} f={f} hot />
      {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={540} cy={790} r={ring(i)} fill="none" stroke={TONE.red} strokeWidth={4} opacity={0.5 - ring(i) / 1100} />)}
      <circle cx={540} cy={790} r={14} fill={TONE.yellow} />
      {Array.from({ length: 10 }, (_, i) => { const a = i * 0.628 + f * 0.004; return <g key={i} transform={`translate(${540 + Math.cos(a) * 400} ${790 + Math.sin(a) * 300})`} opacity={k}><ellipse rx={36} ry={22} fill="#fff" /><circle r={14} fill="#c4202e" /><circle r={6} fill="#000" /></g>; })}
      <text x={540} y={1130} textAnchor="middle" fontFamily={FONT} fontSize={84} fill={TONE.red} stroke="#000" strokeWidth={10} paintOrder="stroke">{num.toLocaleString("ru").replace(/ /g, " ")} 000 000</text>
    </Frame>
  );
};
// 4. телефон
const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const rule = pop(8);
  const brk = ease(f, at(T("пополам")) - 14, at(T("пополам")) + 6);
  const sim = ease(f, at(T("ломает")) - 18, at(T("ломает")));
  return (
    <Frame t="+ 1 час" title="ПРАВИЛО 1" sub="телефон выдаёт" tone="yellow" dot={2} bpm={112} label="сигнал" bg="#0a1020" panic={0.4}>
      <rect x={0} y={300} width={1080} height={950} fill="#0b2a30" />
      {[0, 1, 2].map((i) => <circle key={i} cx={540} cy={760} r={120 + ((f * 4 + i * 60) % 260)} fill="none" stroke={TONE.red} strokeWidth={4} opacity={0.55 - ((f * 4 + i * 60) % 260) / 480} />)}
      <g transform="translate(540 760)">
        <rect x={-150} y={-280} width={300} height={560} rx={44} fill="#0e1118" stroke="#6a7a96" strokeWidth={8} />
        <rect x={-132} y={-254} width={264} height={508} rx={30} fill="#16324a" />
        <path d="M 0 -140 q 70 0 70 70 q 0 60 -70 120 q -70 -60 -70 -120 q 0 -70 70 -70 Z" fill={TONE.red} /><circle cx={0} cy={-76} r={24} fill="#fff" />
        <text y={130} textAnchor="middle" fontFamily={FONT} fontSize={30} fill={TONE.red}>ГЕОЛОКАЦИЯ ВКЛ</text>
      </g>
      <g transform={`translate(${200 + sim * 140} ${1000 - sim * 80})`} opacity={sim}>
        <g transform={`translate(${-brk * 30} ${-brk * 20}) rotate(${-brk * 18})`}><path d="M 0 0 h 70 l 18 18 v 24 h -88 Z" fill="#d9b13a" /><rect x={14} y={14} width={34} height={26} rx={4} fill="#8a6a10" /></g>
        <g transform={`translate(${brk * 30} ${brk * 20}) rotate(${brk * 18})`}><path d="M 0 42 h 88 v 40 h -88 Z" fill="#d9b13a" /><rect x={14} y={50} width={34} height={22} rx={4} fill="#8a6a10" /></g>
      </g>
      <Stamp x={540} y={420} t="ПРАВИЛО 1" col={TONE.yellow} sc={rule} rot={-3} fs={110} />
      {brk > 0.5 && <Label x={540} y={1150} t="сим-карта сломана" sc={1} col={TONE.green} fs={50} />}
    </Frame>
  );
};
// 5a. ножницы
const Mirror: React.FC<{ children: React.ReactNode; z?: number }> = ({ children, z = 1 }) => (
  <g transform={`translate(540 740) scale(${z}) translate(-540 -740)`}>
    <rect x={160} y={330} width={760} height={780} rx={30} fill="#8a7a5a" /><rect x={186} y={356} width={708} height={728} rx={18} fill="#cfe4f0" />
    <g clipPath="url(#mir)">{children}</g>
  </g>
);
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const cutT = at(T("волосы")) - 10;
  const cut = f > cutT;
  const snip = f > at(T("Щёлкают")) ? Math.abs(Math.sin(f * 0.55)) : 0;
  const fall = ease(f, cutT, cutT + 40);
  return (
    <Frame t="+ 2 часа" title="ПРАВИЛО 2" sub="стань невидимой" tone="yellow" dot={3} bpm={92} label="тихо" bg="#0a1020">
      <defs><clipPath id="mir"><rect x={186} y={356} width={708} height={728} rx={18} /></clipPath></defs>
      <rect x={0} y={300} width={1080} height={950} fill="#2a5a6a" />
      {Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => <rect key={r + "_" + c} x={c * 140} y={300 + r * 120} width={136} height={116} fill="#34707f" opacity={0.7} />))}
      <Mirror>
        <rect x={186} y={356} width={708} height={728} fill="#bcd4e2" />
        <Closeup look={cut ? ANYA_SHORT : ANYA} cx={540} cy={760} size={3.4} emotion={cut ? "shock" : "determined"} f={f} />
      </Mirror>
      <g transform={`translate(${860 - snip * 20} ${520})`}>
        <g transform={`rotate(${-18 - snip * 16})`}><rect x={-120} y={-8} width={130} height={14} fill="#cfd6e4" /><circle cx={-130} cy={0} r={24} fill="none" stroke={TONE.red} strokeWidth={10} /></g>
        <g transform={`rotate(${18 + snip * 16})`}><rect x={-120} y={-6} width={130} height={14} fill="#aeb6c6" /><circle cx={-130} cy={0} r={24} fill="none" stroke={TONE.red} strokeWidth={10} /></g>
      </g>
      <ellipse cx={540} cy={1180} rx={170} ry={36} fill="#dfe8ee" stroke="#8aa" strokeWidth={6} />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M ${330 + i * 28} ${560 + fall * (600 + (i % 3) * 20)} q 8 20 0 44`} stroke="#2a1a14" strokeWidth={8} fill="none" strokeLinecap="round" opacity={fall > 0 ? 1 : 0} />)}
    </Frame>
  );
};
// 5b. отцовская куртка, парень в зеркале
const S5B: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const z = 1 + ease(f, at(T("Из")), at(T("парень"))) * 0.35;
  const st = usePop()(at(T("парень")) - 4);
  return (
    <Frame t="+ 2 часа" title="ПРАВИЛО 2" sub="отцовская куртка, капюшон" tone="yellow" dot={3} bpm={96} label="маскировка" bg="#0a1020">
      <defs><clipPath id="mir"><rect x={186} y={356} width={708} height={728} rx={18} /></clipPath></defs>
      <rect x={0} y={300} width={1080} height={950} fill="#2a5a6a" />
      {Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => <rect key={r + "_" + c} x={c * 140} y={300 + r * 120} width={136} height={116} fill="#34707f" opacity={0.7} />))}
      <Mirror z={z}>
        <rect x={186} y={356} width={708} height={728} fill="#bcd4e2" />
        <Figure look={BOY} x={540} y={1180} s={0.78} pose={P.idle(f)} emotion="determined" f={f} shadow={false} />
      </Mirror>
      <Label x={540} y={1160} t="куртка на 2 размера больше" col={TONE.yellow} fs={44} />
      {st > 0 && <Stamp x={540} y={420} t="ХУДОЙ ПАРЕНЬ" col={TONE.green} sc={st} rot={-3} fs={90} />}
    </Frame>
  );
};
// 6. город
const Pole: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 6} y={560} width={12} height={560} fill="#2a3350" /><circle cx={x} cy={556} r={18} fill="#ffe9a0" />
    <rect x={x - 54} y={760} width={108} height={140} rx={6} fill="#e8e2c8" transform={`rotate(${x % 2 ? 3 : -3} ${x} 830)`} />
    <circle cx={x} cy={805} r={22} fill="#555" /><rect x={x - 28} y={830} width={56} height={40} rx={10} fill="#555" />
    <rect x={x - 44} y={768} width={88} height={14} fill="#c4202e" />
  </g>
);
const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sweep = Math.sin(f / 18) * 10;
  return (
    <Frame t="+ 5 часов" title="ПРАВИЛО 3" sub="город — ловушка" tone="red" dot={4} bpm={108} label="патрули" bg="#0a1020" panic={0.4}>
      <rect x={0} y={300} width={1080} height={950} fill="#12204a" />
      {[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={i * 220 - 20} y={460 + (i % 3) * 40} width={190} height={560} fill="#0a1432" />{Array.from({ length: 12 }, (_, j) => <rect key={j} x={i * 220 + (j % 3) * 50} y={490 + (i % 3) * 40 + Math.floor(j / 3) * 90} width={30} height={46} fill={(i + j) % 4 ? "#ffd86a" : "#1a2a5a"} opacity={0.8} />)}</g>)}
      <rect x={0} y={1010} width={1080} height={240} fill="#1a2438" />
      <Pole x={160} /><Pole x={960} />
      <g transform={`rotate(${sweep} 560 800)`}><path d="M 620 790 L 1100 640 L 1100 980 Z" fill="#fff6c0" opacity={0.32} /></g>
      <Figure look={COP1} x={330} y={1130} s={0.5} pose={P.idle(f)} emotion="calm" f={f} />
      <Figure look={COP2} x={560} y={1150} s={0.52} pose={{ ...P.idle(f), aR: 80, eR: 20 }} emotion="determined" f={f} fat={1.25} />
    </Frame>
  );
};
// 7. электричка
const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const gaze = ease(f, at(T("смотрит", 1)) - 6, at(T("смотрит", 1)) + 10);
  const wr = ease(f, at(T("тонкие")) - 4, at(T("тонкие")) + 8) - ease(f, at(T("запястья")) + 18, at(T("Аня", 2)) + 12);
  const hide = ease(f, at(T("прячет")), at(T("рукава")));
  const leave = ease(f, at(T("выходит")) - 8, at(T("выходит")) + 20);
  return (
    <Frame t="+ 6 часов" title="ЭЛЕКТРИЧКА" sub="вагон 4" tone="yellow" dot={5} bpm={110} label="взгляд" bg="#0a1020" panic={0.5}>
      <rect x={0} y={300} width={1080} height={950} fill="#2a2450" />
      <rect x={60} y={380} width={960} height={300} rx={20} fill="#0f1230" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={((i * 120 - f * 22) % 1200 + 1200) % 1200 - 60} y={470 + (i % 3) * 40} width={60} height={8} fill="#8aa0ff" opacity={0.5} />)}
      <Figure look={BOY} x={270} y={1010} s={0.5} pose={hide > 0 ? { ...P.idle(f), aR: 20, eR: 100, aL: 20, eL: 100 } : P.idle(f)} emotion={hide > 0 ? "scared" : "calm"} f={f} />
      <g transform={`translate(${leave * 600} 0)`}><Figure look={MAN} x={800} y={1010} s={0.54} pose={P.idle(f)} emotion="determined" f={f} fat={1.2} /></g>
      <rect x={60} y={900} width={960} height={150} rx={26} fill="#4a3a8a" /><rect x={60} y={1050} width={960} height={26} fill="#2a2058" />
      {gaze > 0 && leave < 1 && <g opacity={gaze}><line x1={720} y1={620} x2={290} y2={880} stroke={TONE.red} strokeWidth={5} strokeDasharray="12 8" /><g transform="translate(700 560)"><ellipse rx={60} ry={34} fill="#fff" stroke="#000" strokeWidth={5} /><circle cx={-8} r={22} fill="#c4202e" /><circle cx={-8} r={9} fill="#000" /></g></g>}
      {wr > 0.05 && (
        <g transform="translate(260 640)" opacity={Math.min(1, wr)}>
          <circle r={140} fill="#f0c4a4" stroke="#fff" strokeWidth={8} /><rect x={-140} y={-18} width={280} height={36} rx={18} fill="#d29c78" clipPath="" />
          <rect x={-120} y={-70} width={240} height={26} rx={13} fill="rgba(255,255,255,0.5)" /><text y={110} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="#222">ОБХВАТ 14 СМ</text>
        </g>
      )}
      {leave > 0.5 && <Label x={540} y={1180} t="на следующей станции он выходит" col={TONE.green} fs={40} />}
    </Frame>
  );
};
// 8. дача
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
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Frame t="День 7 · дача" title="ЗАБРОШЕННАЯ ДАЧА" sub="40 км от города" tone="yellow" dot={6} bpm={72} label="тихо" bg="#0a1020">
      <Dacha f={f}>
        <rect x={470} y={900} width={500} height={34} fill="#6a4a2a" /><rect x={500} y={934} width={30} height={140} fill="#5a3a1e" /><rect x={910} y={934} width={30} height={140} fill="#5a3a1e" />
        {[0, 1, 2].map((i) => <g key={i}><rect x={560 + i * 110} y={822} width={70} height={78} rx={8} fill={["#c4202e", "#d9b13a", "#3ddc84"][i]} /><rect x={560 + i * 110} y={846} width={70} height={26} fill="#eee" opacity={0.8} /></g>)}
        <Figure look={BOY} x={430} y={1150} s={0.52} pose={P.idle(f)} emotion="calm" f={f} />
        <Label x={760} y={1150} t="печка · консервы · тишина" col={TONE.yellow} fs={38} />
      </Dacha>
    </Frame>
  );
};
const S8B: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pulse = 58 + Math.round(Math.sin(f / 10) * 3);
  return (
    <Frame t="День 7 · ночь" title="СПОКОЙНЫЙ СОН" sub="впервые за неделю" tone="green" dot={6} bpm={58} label="спит" bg="#0a1020">
      <Dacha f={f}>
        <rect x={330} y={910} width={640} height={130} rx={30} fill="#5a3a6a" />
        <Lying look={BOY} x={880} y={940} s={0.5} f={f} emotion="calm" lid={1} />
        <rect x={330} y={940} width={640} height={110} rx={20} fill="#6a5a8a" opacity={0.92} />
        {[0, 1, 2].map((i) => <text key={i} x={330 + i * 40 - 30} y={860 - ((f * 0.7 + i * 24) % 70)} fontFamily={FONT} fontSize={44 + i * 10} fill="#cfe4ff" opacity={0.8}>z</text>)}
        <g transform="translate(790 560)"><rect x={-130} y={-50} width={260} height={110} rx={16} fill="#0d1a14" stroke={TONE.green} strokeWidth={5} /><text x={-110} y={-14} fontFamily={FONT} fontSize={26} fill={TONE.green}>ПУЛЬС</text><text x={110} y={46} textAnchor="end" fontFamily={FONT} fontSize={64} fill={TONE.green}>{pulse}</text></g>
      </Dacha>
    </Frame>
  );
};
// 9. радио
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const msg = pop(at(T("последняя")) - 4);
  return (
    <Frame t="День 8 · 06:14" title="РАДИО" sub="утром включилось само" tone="red" dot={7} bpm={96} label="сигнал" bg="#0a1020" panic={0.5}>
      <Dacha f={f}>
        <g transform="translate(560 760)">
          <rect x={-250} y={-160} width={500} height={320} rx={28} fill="#7a5a34" stroke="#2a1a0a" strokeWidth={8} />
          <rect x={-215} y={-120} width={290} height={240} rx={16} fill="#2a2214" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-200} y={-100 + i * 28} width={260} height={10} rx={5} fill="#4a3a20" />)}
          <circle cx={150} cy={-50} r={44} fill="#d9b13a" stroke="#2a1a0a" strokeWidth={6} /><path d="M 150 -50 L 150 -86" stroke="#2a1a0a" strokeWidth={6} /><circle cx={150} cy={60} r={30} fill="#aaa" stroke="#2a1a0a" strokeWidth={6} />
          <path d="M 200 -160 L 300 -330" stroke="#bbb" strokeWidth={8} />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${-250 - i * 40} -40 q -20 ${40 + i * 10} 0 ${80 + i * 20}`} stroke={TONE.red} strokeWidth={6} fill="none" opacity={0.8 - i * 0.2} />)}
        </g>
        {msg > 0 && <Bubble x={560} y={470} t="ПОСЛЕДНЯЯ ЖЕНЩИНА НАЙДЕНА" sc={msg} col="#ffdde0" fs={30} />}
        <Figure look={BOY} x={250} y={1180} s={0.46} pose={P.shock(f)} emotion="shock" f={f} />
      </Dacha>
    </Frame>
  );
};
// 10. кого нашли
const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(at(T("Последняя", 0)));
  const q = pop(at(T("Тогда")));
  return (
    <Frame t="День 8 · 06:15" title="ПОСЛЕДНЯЯ — ОНА" sub="тогда кого нашли?" tone="red" dot={7} bpm={134} label="шок" bg="#0a1020" panic={1}>
      <rect x={0} y={300} width={1080} height={950} fill="#1a0f1e" />
      <Closeup look={BOY} cx={540} cy={820} size={3.9} emotion="shock" f={f} />
      {[0, 1, 2, 3].map((i) => <text key={i} x={140 + i * 250} y={560 + (i % 2) * 340 + Math.sin(f / 6 + i) * 10} fontFamily={FONT} fontSize={120} fill={TONE.red} opacity={q * 0.9} textAnchor="middle">?</text>)}
      {a > 0 && q < 0.1 && <Stamp x={540} y={440} t="ПОСЛЕДНЯЯ — ЭТО ОНА" col={TONE.red} sc={a} rot={-3} fs={76} />}
      {q > 0 && <Stamp x={540} y={440} t="КОГО НАШЛИ?" col={TONE.yellow} sc={q} rot={-3} fs={110} />}
    </Frame>
  );
};
// 11. дверь
const S11: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const hits = [55.68, 56.08, 56.48].map((t) => f - at(t));
  const shake = hits.some((h) => h >= 0 && h < 6) ? Math.sin(f * 2) * 3 : 0;
  const fade = ease(f, dur - 30, dur - 4);
  return (
    <Frame t="День 8 · 06:16" title="ТРИ УДАРА" sub="в дверь стучат" tone="red" dot={7} bpm={150} label="тревога" bg="#0a1020" panic={1}>
      <rect x={0} y={300} width={1080} height={950} fill="#0a0c14" />
      <g transform={`translate(${shake} 0)`}>
        <rect x={300} y={400} width={480} height={760} rx={14} fill="#4a3220" stroke="#1a0f08" strokeWidth={10} />
        <rect x={340} y={450} width={170} height={300} rx={8} fill="#5a4028" /><rect x={570} y={450} width={170} height={300} rx={8} fill="#5a4028" /><rect x={340} y={790} width={170} height={300} rx={8} fill="#5a4028" /><rect x={570} y={790} width={170} height={300} rx={8} fill="#5a4028" />
        <circle cx={730} cy={800} r={18} fill="#d9b13a" />
      </g>
      <rect x={300} y={1150} width={480} height={14} fill="#fff0b0" opacity={0.85} /><path d="M 300 1164 L 220 1250 H 860 L 780 1164 Z" fill="#fff0b0" opacity={0.25} />
      {hits.map((h, i) => h >= 0 && h < 14 && <circle key={i} cx={540} cy={760} r={40 + h * 18} fill="none" stroke={TONE.red} strokeWidth={6} opacity={1 - h / 14} />)}
      <rect x={0} y={300} width={1080} height={950} fill="#000" opacity={fade} />
    </Frame>
  );
};

export const ORDER = [
  { C: S1, t: 0 }, { C: S2, t: T("Это") }, { C: S3, t: T("Через") }, { C: S4, t: T("Правило", 0) },
  { C: S5, t: T("Правило", 1) }, { C: S5B, t: T("Отцовская") }, { C: S6, t: T("Правило", 2) },
  { C: S7, t: T("электричке") }, { C: S8, t: T("Седьмой") }, { C: S8B, t: T("засыпает") - 0.4 }, { C: S9, t: T("Утром", 1) },
  { C: S10, t: T("Последняя", 1) - 0.3 }, { C: S11, t: T("эту") },
];
type Ev = { f: string; t: number; vol: number };
export const EVENTS: Ev[] = [
  { f: "riser", t: 0.2, vol: 0.4 }, { f: "ding", t: T("Это"), vol: 0.45 }, { f: "pop", t: T("Это") + 0.5, vol: 0.4 },
  { f: "click", t: T("ломает"), vol: 0.6 }, { f: "crack", t: T("пополам") - 0.2, vol: 0.7 },
  ...[T("Щёлкают"), T("Щёлкают") + 0.35, T("Щёлкают") + 0.7, T("Щёлкают") + 1.05].map((t) => ({ f: "click", t, vol: 0.55 })),
  { f: "rustle", t: T("волосы"), vol: 0.5 }, { f: "whoosh", t: T("Правило", 2), vol: 0.35 },
  ...[T("Патрули"), T("Патрули") + 0.55, T("Патрули") + 1.1].map((t, i) => ({ f: i % 2 ? "footstep_concrete_000" : "footstep_concrete_000", t, vol: 0.5 })),
  { f: "error", t: T("найдена"), vol: 0.5 }, { f: "scratch", t: T("Последняя", 1), vol: 0.35 },
  ...[55.68, 56.08, 56.48].map((t) => ({ f: "impactWood_heavy_000", t, vol: 0.9 })),
];
