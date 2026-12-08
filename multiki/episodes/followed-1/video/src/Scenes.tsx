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

export const HUD_LABEL = "ИДУТ ЗА ТОБОЙ";
export const HUD_COLOR = "#ff6b6b";
export const VIG = (p: number) => `rgba(8,8,16,${p})`;
export const ANCHORS = ["Идут", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];

const FPS = 30;
const GROUND = 1120;

export const MAN: Look = { skin: "#8d5a3b", skinShade: "#6e4129", hair: "#17171c", top: "#7b4bd1", topDark: "#5632a0", pants: "#2f3342" };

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


// ---------- ночная улица ----------
export const Street: React.FC<{ id: string; lamps?: number[]; glow?: number }> = ({ id, lamps = [150, 900], glow = 1 }) => (
  <Svg>
    <defs>
      <linearGradient id={id + "s"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#090c1f" /><stop offset="1" stopColor="#222a52" /></linearGradient>
      <linearGradient id={id + "g"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a3050" /><stop offset="1" stopColor="#141829" /></linearGradient>
      <radialGradient id={id + "l"} cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffd98a" stopOpacity={0.55 * glow} /><stop offset="1" stopColor="#ffd98a" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}s)`} />
    {Array.from({ length: 7 }).map((_, i) => {
      const bx = i * 170 - 40, bh = 420 + ((i * 97) % 5) * 70;
      return (
        <g key={i}>
          <rect x={bx} y={GROUND - bh} width={160} height={bh} fill="#0d1127" stroke="#05070f" strokeWidth={4} />
          {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 2 }).map((_, c) => ((i * 7 + r * 3 + c * 5) % 4 === 0 ? <rect key={r + "" + c} x={bx + 28 + c * 70} y={GROUND - bh + 40 + r * 62} width={36} height={34} fill="#ffcf6b" opacity={0.7} /> : null)))}
        </g>
      );
    })}
    <rect y={GROUND} width={W} height={H - GROUND} fill={`url(#${id}g)`} />
    <rect y={GROUND - 6} width={W} height={20} fill="#3a4266" />
    {lamps.map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={GROUND - 520} r={330} fill={`url(#${id}l)`} />
        <rect x={x - 8} y={GROUND - 520} width={16} height={520} fill="#10131f" stroke={INK} strokeWidth={3} />
        <path d={`M ${x} ${GROUND - 520} h 60`} stroke="#10131f" strokeWidth={14} strokeLinecap="round" />
        <circle cx={x + 60} cy={GROUND - 508} r={20} fill="#ffe7a8" />
      </g>
    ))}
  </Svg>
);

// ---------- тот, кто идёт следом ----------
export const Stalker: React.FC<{ x: number; s?: number; ground?: number; f: number; away?: boolean }> = ({ x, s = 0.9, ground = GROUND, f, away }) => (
  <g transform={`translate(${x} ${ground + Math.sin(f / 9) * 3}) scale(${s})`}>
    <ellipse cx={0} cy={8} rx={110} ry={16} fill="#00000066" />
    <path d="M -72 0 L -56 -300 Q -50 -385 0 -395 Q 50 -385 56 -300 L 72 0 Z" fill="#0b0b12" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={-445} r={62} fill="#0b0b12" stroke={INK} strokeWidth={6} />
    <path d="M -64 -432 Q 0 -545 64 -432 Q 42 -382 0 -388 Q -42 -382 -64 -432 Z" fill="#14141f" stroke={INK} strokeWidth={5} />
    {!away && (
      <>
        <circle cx={-20} cy={-438} r={8} fill="#ff3b3b" />
        <circle cx={20} cy={-438} r={8} fill="#ff3b3b" />
      </>
    )}
  </g>
);

const House: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-190} width={300} height={190} fill="#c98f5a" stroke={INK} strokeWidth={8} />
    <path d="M -180 -190 L 0 -330 L 180 -190 Z" fill="#8c3b3b" stroke={INK} strokeWidth={8} />
    <rect x={-40} y={-110} width={80} height={110} fill="#6b4a2c" stroke={INK} strokeWidth={6} />
    <rect x={70} y={-150} width={56} height={56} fill="#ffd98a" stroke={INK} strokeWidth={6} />
    <rect x={-126} y={-150} width={56} height={56} fill="#ffd98a" stroke={INK} strokeWidth={6} />
  </g>
);

const No: React.FC<{ x: number; y: number; r: number; sc: number }> = ({ x, y, r, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={r * 0.2} />
    <circle r={r} fill="none" stroke="#ff4d4d" strokeWidth={r * 0.12} />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke="#ff4d4d" strokeWidth={r * 0.12} strokeLinecap="round" />
  </g>
);

const Bubble: React.FC<{ x: number; y: number; t: string; sc: number; col?: string; size?: number }> = ({ x, y, t, sc, col = "#fff", size = 64 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <text textAnchor="middle" fontFamily={FONT} fontSize={size} fill={col} stroke={INK} strokeWidth={14} paintOrder="stroke" style={{ textTransform: "uppercase" }}>{t}</text>
  </g>
);

// ---------- 1. ХУК: идут за тобой — не беги домой ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const sign = pop(at(T("домой")));
  const hx = interpolate(f, [0, dur], [230, 520], clamp);
  const sx = interpolate(f, [0, dur], [-70, 150], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={820}>
      <Street id="a1" lamps={[120, 860]} />
      <Svg>
        <Stalker x={sx} s={0.95} f={f} />
        <g transform="translate(760 560)">
          <House x={0} y={0} s={0.6} />
          <No x={0} y={-90} r={170} sc={sign} />
        </g>
        <G xc={hx} s={0.92} emotion="scared" action="march" />
      </Svg>
      <Progress step={0} />
    </Cam>
  );
};

// ---------- 2. не веди его к своему дому ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const sign = pop(at(T("дому")));
  return (
    <Cam dur={dur} z0={1.05} z1={1} px={-8} oy={820}>
      <Street id="a2" lamps={[130, 700]} />
      <Svg>
        <Stalker x={80} s={0.85} f={f} />
        <House x={800} y={GROUND} s={1.35} />
        <No x={800} y={GROUND - 330} r={190} sc={sign} />
        <G xc={380} s={0.92} emotion="determined" action="point" prev="march" switchAt={0} />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 3. иди туда, где свет и люди ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const lit = interpolate(f, [at(T("свет")), at(T("свет")) + 12], [0.35, 1], clamp);
  const ok = pop(at(T("люди")));
  const hx = interpolate(f, [0, 30], [90, 330], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.07} px={-8} oy={820}>
      <Street id="a3" lamps={[90]} glow={lit} />
      <Svg>
        <g transform={`translate(740 ${GROUND})`}>
          <rect x={-290} y={-520} width={580} height={520} fill="#2b3350" stroke={INK} strokeWidth={8} />
          <rect x={-250} y={-400} width={500} height={310} fill="#ffd98a" opacity={lit} stroke={INK} strokeWidth={8} />
          {[-150, -20, 110].map((px, i) => (
            <g key={i} opacity={lit}>
              <circle cx={px} cy={-230 + Math.sin(f / 12 + i) * 3} r={36} fill="#5a3b2a" stroke={INK} strokeWidth={5} />
              <rect x={px - 38} y={-190} width={76} height={100} rx={26} fill={i % 2 ? "#3f9e63" : "#d1475a"} stroke={INK} strokeWidth={5} />
            </g>
          ))}
          <path d="M -300 -520 H 300 L 270 -430 H -270 Z" fill="#d1475a" stroke={INK} strokeWidth={8} />
          <text y={-465} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff">МАГАЗИН</text>
          <rect x={-210} y={-90} width={420} height={90} fill="#1c2036" />
        </g>
        <g transform={`translate(560 360) scale(${ok})`} opacity={Math.min(1, ok * 1.6)}>
          <circle r={90} fill="#4cd37b" stroke={INK} strokeWidth={9} />
          <path d="M -44 0 L -12 34 L 48 -34" stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <G xc={hx} s={0.92} emotion="determined" action={f < 34 ? "march" : "idle"} prev="march" switchAt={34} />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 4. перейди дорогу ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const q = pop(at(T("следом")));
  const t0 = at(T("Перейди")), t1 = at(T("проверь"));
  const hx = interpolate(f, [t0, t1 + 10], [180, 880], { ...clamp, easing: out });
  const crossing = f < t1 + 10;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={820}>
      <Street id="a4" lamps={[110, 960]} />
      <Svg>
        <rect x={380} y={GROUND - 6} width={320} height={H - GROUND + 6} fill="#1b1f33" />
        {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={392 + i * 44} y={GROUND + 24} width={26} height={220} fill="#e8e8f0" opacity={0.85} />)}
        <Stalker x={250} s={0.9} f={f} />
        <Bubble x={250} y={GROUND - 560} t="?" sc={q} col="#ffd166" size={150} />
        <G xc={hx} s={0.92} emotion="calm" action={crossing ? "march" : "idle"} prev="march" switchAt={t1 + 10} />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 5. сними наушники, звони ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const eh = pop(at(T("наушники")));
  const call = pop(at(T("вслух")));
  return (
    <Cam dur={dur} z0={1} z1={1.07} px={-8} oy={820}>
      <Street id="a5" lamps={[120, 880]} />
      <Svg>
        <Stalker x={100} s={0.8} f={f} away={f > at(T("вслух"))} />
        <g transform={`translate(820 640) scale(${eh})`} opacity={Math.min(1, eh * 1.6)}>
          <path d="M -50 -10 a 50 50 0 0 1 100 0" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d="M -50 -10 a 50 50 0 0 1 100 0" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
          <circle cx={-52} cy={14} r={24} fill="#fff" stroke={INK} strokeWidth={6} />
          <circle cx={52} cy={14} r={24} fill="#fff" stroke={INK} strokeWidth={6} />
          <No x={0} y={0} r={110} sc={1} />
        </g>
        <g transform={`translate(760 ${440}) scale(${call})`} opacity={Math.min(1, call * 1.6)}>
          <rect x={-190} y={-60} width={380} height={120} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={7} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={INK}>ГДЕ ТЫ?</text>
        </g>
        <G xc={420} s={0.92} emotion="calm" action="phone" prev="idle" switchAt={0} />
      </Svg>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 6. следующее видео: оповещение «не выходите» ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  const al = 0.5 + Math.abs(Math.sin(f / 7)) * 0.5;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="g6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a0f18" /><stop offset="1" stopColor="#0c0a14" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g6)" />
        <rect y={GROUND} width={W} height={H - GROUND} fill="#14121c" />
        <g transform="translate(900 770)" opacity={al}>
          <path d="M 0 -90 L 90 70 H -90 Z" fill="#ff4d4d" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <rect x={-8} y={-38} width={16} height={60} rx={6} fill={INK} />
          <circle cy={46} r={9} fill={INK} />
        </g>
        <g transform={`translate(540 ${290}) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 ${400}) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={112} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">ОПОВЕЩЕНИЕ</text>
          <text y={118} textAnchor="middle" fontFamily={FONT} fontSize={98} fill="#ff6b6b" stroke={INK} strokeWidth={20} paintOrder="stroke">«НЕ ВЫХОДИТЕ»</text>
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
          <text y={70} textAnchor="middle" fontFamily={FONT} fontSize={58} fill={INK}>КТО ХОДИТ ПО ТЕМНОТЕ</text>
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
  { f: "deny", t: T("домой"), vol: 0.5 },
  { f: "ding", t: TT(1) + 0.3, vol: 0.4 },
  { f: "deny", t: T("дому"), vol: 0.5 },
  { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
  { f: "chime", t: T("свет"), vol: 0.5 },
  { f: "ding", t: T("люди"), vol: 0.4 },
  { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
  { f: "tick", t: T("следом"), vol: 0.5 },
  { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
  { f: "deny", t: T("наушники"), vol: 0.5 },
  { f: "notify", t: T("вслух"), vol: 0.5 },
  { f: "impact", t: TT(5) + 0.3, vol: 0.5 },
  { f: "warn", t: T("оповещение"), vol: 0.4 },
  { f: "whoosh", t: TT(6), vol: 0.5 },
  { f: "ding", t: T("подпишись"), vol: 0.5 },
];
