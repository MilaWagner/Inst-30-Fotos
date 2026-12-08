import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
// начало слова в озвучке (сек)
export const T = (w: string): number => {
  const k = WS.findIndex((x) => nm(x.w) === nm(w));
  if (k < 0) throw new Error("word not found: " + w);
  return WS[k].s;
};

export const HUD_LABEL = "ЛИФТ ВСТАЛ";
export const HUD_COLOR = "#ff6b6b";
export const VIG = (p: number) => `rgba(8,8,16,${p})`;
export const ANCHORS = ["Не", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];

const FPS = 30;
const GROUND = 1120;

const MAN: Look = { skin: "#f0c9a0", skinShade: "#cf9f72", hair: "#d4a53a", top: "#3f9e63", topDark: "#2a6e43", pants: "#4a3b2e" };

// кадр сцены, в котором звучит секунда sec озвучки
const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground?: number; look?: Look; emotion?: any; action?: any; flip?: boolean; speak?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.9, ground = GROUND, look = MAN, emotion = "calm", action = "idle", flip, speak = true, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground - 728 * s + 8} scale={s} flip={flip} speak={speak} prev={prev} switchAt={switchAt} />
);

// ---------- прогресс «4 дела» ----------
const Progress: React.FC<{ step: number }> = ({ step }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 70, top: 352, display: "flex", gap: 14 }}>
      {[1, 2, 3, 4].map((n) => {
        const done = n < step, act = n === step;
        const sc = act ? 1 + Math.sin(f / 5) * 0.06 : 1;
        return (
          <div key={n} style={{ width: 54, height: 54, borderRadius: 27, transform: `scale(${sc})`, background: done ? "#4cd37b" : act ? "#ffd166" : "rgba(255,255,255,0.22)", border: `3px solid ${INK}`, color: INK, fontFamily: FONT, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {done ? (
              <svg width={34} height={34} viewBox="-16 -16 32 32"><path d="M -10 0 L -3 8 L 11 -9" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : (
              n
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- кабина лифта (стена + пол) ----------
const Cab: React.FC<{ id: string; light?: number }> = ({ id, light = 1 }) => (
  <Svg>
    <defs>
      <linearGradient id={id + "m"} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5f6874" /><stop offset="0.5" stopColor="#9aa4b1" /><stop offset="1" stopColor="#5a636f" />
      </linearGradient>
      <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3b414b" /><stop offset="1" stopColor="#1d2026" />
      </linearGradient>
      <radialGradient id={id + "l"} cx="0.5" cy="0" r="0.9">
        <stop offset="0" stopColor="#fff6d8" stopOpacity={0.55 * light} /><stop offset="1" stopColor="#fff6d8" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}m)`} />
    {Array.from({ length: 24 }).map((_, i) => <path key={i} d={`M ${i * 46 + 10} 0 V ${GROUND}`} stroke="#ffffff14" strokeWidth={3} />)}
    <rect y={GROUND} width={W} height={H - GROUND} fill={`url(#${id}f)`} />
    <rect y={GROUND - 18} width={W} height={24} fill="#00000044" />
    {[1, 2, 3].map((i) => <path key={i} d={`M 0 ${GROUND + i * 130} H ${W}`} stroke="#00000044" strokeWidth={3} />)}
    <rect x={190} y={0} width={700} height={90} fill="#fff6d8" opacity={0.55 * light} />
    <rect width={W} height={H} fill={`url(#${id}l)`} />
    <rect x={30} y={850} width={1020} height={18} rx={9} fill="#cfd5dc" stroke={INK} strokeWidth={4} opacity={0.0} />
  </Svg>
);

// ---------- двери ----------
const Doors: React.FC<{ x: number; y: number; w: number; h: number; gap: number }> = ({ x, y, w, h, gap }) => {
  const pw = (w - gap) / 2;
  return (
    <g>
      <defs>
        <linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#10131a" /></linearGradient>
      </defs>
      <rect x={x - 18} y={y - 18} width={w + 36} height={h + 18} rx={10} fill="#454c57" stroke={INK} strokeWidth={6} />
      <rect x={x + pw} y={y} width={gap} height={h} fill="url(#shaft)" />
      <path d={`M ${x + pw + gap / 2} ${y} V ${y + h}`} stroke="#3a3f4b" strokeWidth={5} />
      <path d={`M ${x + pw} ${y + h * 0.35} h ${gap} M ${x + pw} ${y + h * 0.7} h ${gap}`} stroke="#262a33" strokeWidth={5} />
      <rect x={x} y={y} width={pw} height={h} fill="#b3bbc6" stroke={INK} strokeWidth={6} />
      <rect x={x + gap + pw} y={y} width={pw} height={h} fill="#a7b0bb" stroke={INK} strokeWidth={6} />
      <rect x={x + 18} y={y + 18} width={pw - 36} height={h - 36} fill="none" stroke="#ffffff66" strokeWidth={4} />
      <rect x={x + gap + pw + 18} y={y + 18} width={pw - 36} height={h - 36} fill="none" stroke="#ffffff66" strokeWidth={4} />
    </g>
  );
};

// ---------- табло этажа ----------
const Floor: React.FC<{ x: number; y: number; blink?: boolean; f: number; label?: string }> = ({ x, y, blink, f, label = "7" }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-80} y={-44} width={160} height={88} rx={12} fill="#10121a" stroke={INK} strokeWidth={5} />
    <text textAnchor="middle" y={26} fontFamily={FONT} fontSize={72} fill={blink && Math.floor(f / 8) % 2 ? "#5a1d1d" : "#ff4d4d"}>{label}</text>
  </g>
);

// ---------- знак «нельзя» ----------
const No: React.FC<{ x: number; y: number; r: number; sc: number }> = ({ x, y, r, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={r * 0.2} />
    <circle r={r} fill="none" stroke="#ff4d4d" strokeWidth={r * 0.12} />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke="#ff4d4d" strokeWidth={r * 0.12} strokeLinecap="round" />
  </g>
);

const Bubble: React.FC<{ x: number; y: number; t: string; sc: number; col?: string }> = ({ x, y, t, sc, col = "#fff" }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <text textAnchor="middle" fontFamily={FONT} fontSize={64} fill={col} stroke={INK} strokeWidth={14} paintOrder="stroke" style={{ textTransform: "uppercase" }}>{t}</text>
  </g>
);

// ---------- 1. ХУК: не лезь в шахту ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const sign = pop(at(T("шахту")));
  const dk = interpolate(f, [at(T("встал")), at(T("встал")) + 10], [0, 0.55], clamp);
  const hx = interpolate(f, [0, 22], [-220, 190], { ...clamp, easing: out });
  const stopped = f > at(T("встал"));
  const light = f < at(T("встал")) ? (Math.floor(f / 6) % 5 === 0 ? 0.4 : 1) : 0.3;
  return (
    <Cam dur={dur} z0={1} z1={1.08} oy={820}>
      <Cab id="a1" light={light} />
      <Svg>
        <Doors x={400} y={430} w={560} h={690} gap={64} />
        <Floor x={680} y={350} blink={stopped} f={f} />
        <No x={680} y={780} r={185} sc={sign} />
        <G xc={hx} s={0.92} emotion={f < 26 ? "calm" : "scared"} action={f < 24 ? "march" : "idle"} prev="march" switchAt={24} />
        <rect width={W} height={H} fill="#02030c" opacity={dk} />
        {stopped && <rect width={W} height={H} fill="#ff2a2a" opacity={0.08 + Math.abs(Math.sin(f / 9)) * 0.08} />}
      </Svg>
      <Progress step={0} />
    </Cam>
  );
};

// ---------- 2. кнопка вызова диспетчера ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const lit = f > at(T("кнопку") + 0.2);
  const pulse = lit ? 1 + Math.sin(f / 4) * 0.08 : 1;
  const hs = pop(at(T("диспетчера")));
  const hx = interpolate(f, [0, 20], [-120, 430], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.05} z1={1} px={-8} oy={800}>
      <Cab id="a2" />
      <Svg>
        <g transform="translate(690 430)">
          <rect x={-14} y={-14} width={328} height={668} rx={30} fill="#1c1f27" stroke={INK} strokeWidth={6} />
          <rect x={0} y={0} width={300} height={640} rx={22} fill="#2c313c" stroke="#7b8494" strokeWidth={4} />
          <rect x={30} y={34} width={240} height={90} rx={12} fill="#10121a" stroke={INK} strokeWidth={5} />
          <text x={150} y={106} textAnchor="middle" fontFamily={FONT} fontSize={72} fill="#ff4d4d">7</text>
          {[0, 1, 2].map((r) => [0, 1].map((c) => (
            <g key={r + "" + c}>
              <circle cx={100 + c * 100} cy={190 + r * 80} r={28} fill="#c9ced6" stroke={INK} strokeWidth={5} />
              <text x={100 + c * 100} y={202 + r * 80} textAnchor="middle" fontFamily={FONT} fontSize={30} fill={INK}>{r * 2 + c + 1}</text>
            </g>
          )))}
          {lit && <circle cx={150} cy={500} r={96 * pulse} fill="#ffd166" opacity={0.35} />}
          <circle cx={150} cy={500} r={64} fill={lit ? "#ffd166" : "#c9a53a"} stroke={INK} strokeWidth={7} />
          <path d="M 150 468 q -26 0 -26 30 v 14 h 52 v -14 q 0 -30 -26 -30 z M 138 520 q 12 14 24 0" fill={INK} />
          <text x={150} y={606} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#ffd166">ВЫЗОВ</text>
        </g>
        <g transform={`translate(840 300) scale(${hs})`} opacity={Math.min(1, hs * 1.6)}>
          <path d="M -52 14 a 52 52 0 0 1 104 0" fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
          <path d="M -52 14 a 52 52 0 0 1 104 0" fill="none" stroke="#4cd37b" strokeWidth={14} strokeLinecap="round" />
          <rect x={-70} y={4} width={32} height={58} rx={14} fill="#4cd37b" stroke={INK} strokeWidth={6} />
          <rect x={38} y={4} width={32} height={58} rx={14} fill="#4cd37b" stroke={INK} strokeWidth={6} />
          <path d="M -54 62 q 8 40 60 40" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
        <G xc={hx} s={0.9} emotion="determined" action={f < 22 ? "march" : "press"} prev="march" switchAt={22} />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 3. двери не раздвигай ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const s1 = pop(at(T("раздвигай")));
  const s2 = pop(at(T("вылезай")));
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={820}>
      <Cab id="a3" />
      <Svg>
        <Doors x={400} y={430} w={560} h={690} gap={64} />
        <Floor x={680} y={350} blink f={f} />
        <No x={680} y={780} r={185} sc={s1} />
        <g transform="translate(870 220)">
          <No x={0} y={0} r={90} sc={s2} />
        </g>
        <g transform={`translate(870 220) scale(${s2})`} opacity={Math.min(1, s2 * 1.6)}>
          <path d="M 0 -42 V 40 M -28 -14 L 0 -44 L 28 -14" stroke={INK} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M 0 -42 V 40 M -28 -14 L 0 -44 L 28 -14" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
        <G xc={190} s={0.92} emotion="determined" action="point" />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 4. стучи ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const knocks = [0.15, 0.5, 0.85].map((d) => at(T("Стучи") + d));
  const kn = knocks.map((k) => pop(k));
  const ok = pop(at(T("услышат")));
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={820}>
      <Cab id="a4" />
      <Svg>
        <Doors x={400} y={430} w={560} h={690} gap={64} />
        <Floor x={680} y={350} blink f={f} />
        {knocks.map((k, i) => {
          const d = f - k;
          if (d < 0 || d > 26) return null;
          return <circle key={i} cx={520} cy={800} r={30 + d * 7} fill="none" stroke="#ffd166" strokeWidth={8} opacity={1 - d / 26} />;
        })}
        {kn.map((p, i) => (p > 0.05 && f < knocks[i] + 22 ? <Bubble key={i} x={620 + i * 70} y={620 - i * 60} t="ТУК" sc={p} col="#ffd166" /> : null))}
        <g transform={`translate(690 ${1010}) scale(${ok})`} opacity={Math.min(1, ok * 1.6)}>
          <rect x={-190} y={-52} width={380} height={104} rx={28} fill="#4cd37b" stroke={INK} strokeWidth={7} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={INK}>СЛЫШАТ!</text>
        </g>
        <G xc={250} s={0.92} emotion="determined" action="knock" />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 5. телефон на экономию ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const eco = f > at(T("экономию"));
  const cl = pop(at(T("жди")));
  const bat = eco ? "#4cd37b" : "#ffd166";
  const hand = (f / 6) % (Math.PI * 2);
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={800}>
      <Cab id="a5" light={0.7} />
      <Svg>
        <g transform={`translate(760 ${760 + Math.sin(f / 14) * 6}) rotate(6)`}>
          <rect x={-150} y={-270} width={300} height={540} rx={44} fill="#101018" stroke="#e8e2d6" strokeWidth={8} />
          <rect x={-130} y={-246} width={260} height={492} rx={26} fill="#1b1f33" />
          <rect x={-90} y={-130} width={170} height={90} rx={14} fill="none" stroke="#fff" strokeWidth={8} />
          <rect x={80} y={-106} width={16} height={42} rx={5} fill="#fff" />
          <rect x={-80} y={-120} width={eco ? 90 : 150} height={70} rx={8} fill={bat} />
          <text y={30} textAnchor="middle" fontFamily={FONT} fontSize={40} fill={bat}>{eco ? "ЭКОНОМИЯ" : "100%"}</text>
          {eco && <path d="M -30 110 q 30 -60 80 -50 q 0 56 -60 70 z" fill="#4cd37b" stroke={INK} strokeWidth={5} />}
        </g>
        <g transform={`translate(540 380) scale(${cl})`} opacity={Math.min(1, cl * 1.6)}>
          <circle r={100} fill="#fff" stroke={INK} strokeWidth={10} />
          <path d={`M 0 0 L ${Math.sin(hand) * 68} ${-Math.cos(hand) * 68}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <path d="M 0 0 L 0 -46" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <circle r={9} fill={INK} />
        </g>
        <G xc={330} s={0.92} emotion="calm" action="phone" />
      </Svg>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 6. следующее видео: терминал аэропорта ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  const shut = interpolate(f, [8, 40], [0, 1], { ...clamp, easing: out });
  const px = interpolate(f, [0, 90], [-200, 1200], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="g6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d2b4a" /><stop offset="1" stopColor="#0c1224" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g6)" />
        <rect y={GROUND} width={W} height={H - GROUND} fill="#171c2c" />
        {/* окно терминала и самолёт */}
        <rect x={40} y={560} width={1000} height={380} rx={14} fill="#25365e" stroke={INK} strokeWidth={6} />
        <g transform={`translate(${px} 760)`}>
          <rect x={-140} y={-24} width={280} height={48} rx={24} fill="#e8edf5" stroke={INK} strokeWidth={5} />
          <path d="M -20 -20 L -90 -86 L -50 -86 L 30 -20 Z M -20 20 L -90 86 L -50 86 L 30 20 Z" fill="#c9d3e4" stroke={INK} strokeWidth={5} />
        </g>
        {/* опускающаяся решётка */}
        <rect x={40} y={560} width={1000} height={380 * shut} fill="#6c7482" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M 40 ${560 + i * 32} H 1040`} stroke="#00000044" strokeWidth={3} opacity={shut} />)}
        <g transform={`translate(540 ${290}) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 ${400}) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={112} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">ТЕРМИНАЛ</text>
          <text y={120} textAnchor="middle" fontFamily={FONT} fontSize={112} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">ЗАКРЫТ</text>
        </g>
        <G xc={540} s={0.75} emotion="scared" action="panic" />
      </Svg>
    </Cam>
  );
};

// ---------- 7. перешли + подпишись ----------
export const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(3);
  const b = pop(at(T("подпишись")) - 4);
  const sh = Math.sin(f / 6) * 6;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={700}>
      <Svg>
        <defs>
          <linearGradient id="g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10192a" /><stop offset="1" stopColor="#223a5c" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g7)" />
        {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={(i * 337) % W} cy={((i * 211) % 900) + 100} r={2 + (i % 3)} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 12 + i))} />)}
        <g transform={`translate(540 400) scale(${0.6 + a * 0.4})`}>
          <rect x={-440} y={-120} width={880} height={260} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-24} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>ПЕРЕШЛИ ТОМУ,</text>
          <text y={70} textAnchor="middle" fontFamily={FONT} fontSize={64} fill={INK}>КТО ЕЗДИТ НА ЛИФТЕ</text>
        </g>
        <g transform={`translate(540 ${640 + sh}) scale(${b})`} opacity={b > 0 ? 1 : 0}>
          <rect x={-330} y={-80} width={660} height={160} rx={34} fill="#ff4d4d" stroke={INK} strokeWidth={8} />
          <text y={26} textAnchor="middle" fontFamily={FONT} fontSize={84} fill="#fff">ПОДПИШИСЬ</text>
        </g>
        <G xc={540} s={0.75} ground={1330} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [S1, S2, S3, S4, S5, S6, S7];

type Ev = { f: string; t: number; vol: number };
export const makeEvents = (TT: (i: number) => number): Ev[] => [
  { f: "braamdark", t: 0, vol: 0.6 },
  { f: "buzz", t: T("встал"), vol: 0.35 },
  { f: "deny", t: T("шахту"), vol: 0.5 },
  { f: "ding", t: TT(1) + 0.3, vol: 0.4 },
  { f: "press", t: T("кнопку") + 0.2, vol: 0.6 },
  { f: "chime", t: T("диспетчера"), vol: 0.4 },
  { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
  { f: "deny", t: T("раздвигай"), vol: 0.5 },
  { f: "deny", t: T("вылезай"), vol: 0.5 },
  { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
  { f: "knock", t: T("Стучи") + 0.15, vol: 0.6 },
  { f: "knock", t: T("Стучи") + 0.5, vol: 0.6 },
  { f: "knock", t: T("Стучи") + 0.85, vol: 0.6 },
  { f: "chime", t: T("услышат"), vol: 0.5 },
  { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
  { f: "click", t: T("экономию"), vol: 0.6 },
  { f: "tick", t: T("жди"), vol: 0.5 },
  { f: "impact", t: TT(5) + 0.3, vol: 0.5 },
  { f: "whoosh", t: TT(6), vol: 0.5 },
  { f: "ding", t: T("подпишись"), vol: 0.5 },
];
