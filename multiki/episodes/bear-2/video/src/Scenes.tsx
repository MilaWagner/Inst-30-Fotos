import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import { Bear } from "./Bear";
import { Village, Snow, Badge, Cross, Scene } from "./BearBase";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
export const T = (w: string, nth = 1): number => {
  let c = 0;
  for (const x of WS) if (nm(x.w) === nm(w) && ++c === nth) return x.s;
  throw new Error("word not found: " + w);
};

export const HUD_LABEL = "ЛЕС · МЕДВЕДЬ";
export const HUD_COLOR = "#5ee7ff";
export const VIG = (p: number) => `rgba(8,10,40,${p})`;
export const ANCHORS = ["Побежишь", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];

const FPS = 30;
const GROUND = 1150;

const HERO: Look = { skin: "#e8b48c", skinShade: "#c98f68", hair: "#1c1c22", top: "#e0a526", topDark: "#a8751a", pants: "#3a4252", glasses: true };

const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const useAbs = () => {
  const f = useCurrentFrame();
  const st = React.useContext(SceneStart);
  return (st + f) / FPS;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground?: number; emotion?: any; action?: any; flip?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.62, ground = GROUND, emotion = "calm", action = "idle", flip, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={HERO} x={xc - 200 * s} y={ground + 8 - 728 * s} scale={s} flip={flip} speak prev={prev} switchAt={switchAt} />
);

// ---------- 1. ХУК ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const hx = interpolate(f, [0, dur], [640, 800], clamp);
  const bx = interpolate(f, [4, dur], [100, 520], { ...clamp, easing: out });
  const st = pop(at(T("труп")) - 2);
  return (
    <Scene dur={dur} z0={1.04} z1={1.0} ox={540} oy={900}>
      <Village />
      {Array.from({ length: 5 }).map((_, i) => (
        <rect key={i} x={hx - 220 - ((f * 14 + i * 90) % 220)} y={800 + i * 70} width={120} height={6} rx={3} fill="#fff" opacity={0.6} />
      ))}
      <Bear x={bx} y={GROUND + 30} mode="lunge" s={1.0} hungry />
      <G xc={hx} s={0.62} emotion="shock" action="march" />
      <g transform={`translate(520 520) rotate(-6) scale(${Math.max(0.01, st)})`}>
        <rect x={-340} y={-90} width={680} height={180} rx={30} fill="rgba(255,77,109,0.92)" stroke="#fff" strokeWidth={10} />
        <text y={36} textAnchor="middle" fontFamily={FONT} fontSize={118} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke">НЕ БЕГИ!</text>
      </g>
      <Snow n={90} />
    </Scene>
  );
};

// ---------- 2. Первое: замри ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbs();
  const bx = interpolate(f, [0, 60], [160, 330], { ...clamp, easing: out });
  const talk = t >= T("говори") - 0.05;
  const pulse = (f / 8) % 3;
  return (
    <Scene dur={dur} z0={1.0} z1={1.12} ox={560} oy={950}>
      <Village />
      <Bear x={bx} y={GROUND + 30} mode={f < 60 ? "walk" : "idle"} s={1.0} />
      <G xc={690} emotion="determined" />
      {talk &&
        [0, 1, 2].map((i) => (
          <path key={i} d={`M ${650 - i * 34} ${815 - 24 - i * 8} Q ${620 - i * 40 - 10} 815 ${650 - i * 34} ${815 + 24 + i * 8}`} fill="none" stroke="#5ee7ff" strokeWidth={8} strokeLinecap="round" opacity={Math.max(0, 1 - Math.abs(pulse - i) * 0.6)} />
        ))}
      <Badge n="1" text="ЗАМРИ" />
      <Snow />
    </Scene>
  );
};

// ---------- 3. Второе: не кидай еду ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbs();
  const showX = t >= T("кидай") - 0.1;
  const sign = t >= T("здесь") - 0.05;
  const sp = spring({ frame: f - Math.round((T("здесь") - 0.05 - (t - f / 30)) * 30), fps: 30, config: { damping: 10 } });
  return (
    <Scene dur={dur} z0={1.02} z1={1.14} ox={520} oy={950}>
      <Village />
      <Bear x={340} y={GROUND + 30} mode={sign ? "sit" : "idle"} s={1.0} hungry={!sign} />
      <G xc={690} emotion="scared" action="hold" />
      <ellipse cx={690} cy={1000} rx={52} ry={26} fill="#e0b070" stroke={INK} strokeWidth={5} />
      <path d="M 660 996 L 676 984 M 690 998 L 706 986 M 716 996 L 728 988" stroke="#a87a3c" strokeWidth={5} strokeLinecap="round" />
      {showX && <Cross x={690} y={1000} r={90} t={f - Math.round((T("кидай") - 0.1 - (t - f / 30)) * 30)} />}
      {sign && (
        <g transform={`translate(330 620) scale(${Math.max(0.01, sp)})`}>
          <rect x={-190} y={-60} width={380} height={110} rx={18} fill="#8a5d3d" stroke={INK} strokeWidth={6} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={50} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">ТУТ КОРМЯТ</text>
        </g>
      )}
      <Badge n="2" text="НЕ КОРМИ" color="#ffd166" />
      <Snow />
    </Scene>
  );
};

// ---------- 4. Третье: куртка над головой ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbs();
  const up = t >= T("Подними") - 0.05;
  const s = interpolate(t, [T("казаться"), T("больше") + 0.2], [0.62, 0.74], clamp);
  const bearStand = t >= T("казаться") - 0.1;
  const hx = 690;
  const topY = GROUND + 8 - 728 * s;
  const jk = interpolate(t, [T("Подними"), T("Подними") + 0.35], [0, 1], { ...clamp, easing: out });
  return (
    <Scene dur={dur} z0={1.0} z1={1.1} ox={560} oy={900}>
      <Village />
      <Bear x={bearStand ? 360 : 340} y={GROUND + 30} mode={bearStand ? "stand" : "idle"} s={0.95} />
      <G xc={hx} s={s} emotion="determined" action={up ? "armsup" : "idle"} />
      {up && (
        <g transform={`translate(${hx} ${topY - 40 - 30 * (1 - jk)}) scale(${jk})`} opacity={jk}>
          <path d="M -150 -10 L -90 -60 Q 0 -90 90 -60 L 150 -10 L 120 20 L 80 -10 L 70 70 L -70 70 L -80 -10 L -120 20 Z" fill="#d6402f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 0 -78 V 70" stroke={INK} strokeWidth={5} />
        </g>
      )}
      <Badge n="3" text="КУРТКА ВВЕРХ" color="#7bf59a" wide={760} />
      <Snow />
    </Scene>
  );
};

// ---------- 5. Четвёртое: назад медленно ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbs();
  const back = interpolate(t, [T("Иди"), T("поворачивайся") + 0.6], [0, 1], clamp);
  const hx = 640 + back * 170;
  return (
    <Scene dur={dur} z0={1.0} z1={1.1} ox={560} oy={900}>
      <Village />
      <Bear x={360 - back * 40} y={GROUND + 30} mode="idle" s={0.95} />
      <G xc={hx} s={0.62} emotion="determined" action="march" />
      <Badge n="4" text="НАЗАД МЕДЛЕННО" color="#ff9ecf" wide={820} />
      <Snow />
    </Scene>
  );
};

// ---------- 6. В следующем видео: землянка ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(3);
  const b = pop(14);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="g6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2250" /><stop offset="0.7" stopColor="#5b4a8a" /><stop offset="1" stopColor="#f09a6a" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g6)" />
        <rect y={1050} width={W} height={H - 1050} fill="#dbe6f7" />
        {/* землянка */}
        <path d="M 120 1100 Q 300 880 540 870 Q 780 880 960 1100 Z" fill="#7a5a3c" stroke={INK} strokeWidth={7} />
        <path d="M 160 1060 Q 320 900 540 892 Q 760 900 920 1060" fill="#eef3fb" stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={200 + i * 100} y={1000 - Math.abs(3 - i) * 28} width={90} height={26} rx={13} fill="#8a5d3d" stroke={INK} strokeWidth={5} />)}
        <rect x={460} y={990} width={160} height={150} rx={20} fill="#2a1a10" stroke={INK} strokeWidth={6} />
        <ellipse cx={540} cy={1060} rx={90} ry={80} fill="#ffcf7a" opacity={0.5} />
        <g transform={`translate(540 360) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 500) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={118} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">ЗЕМЛЯНКА</text>
          <text y={124} textAnchor="middle" fontFamily={FONT} fontSize={118} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">НА ЗИМУ</text>
        </g>
        <G xc={830} s={0.6} ground={1150} emotion="relieved" action="idle" />
        <Snow n={60} />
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
          <linearGradient id="g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f1a2c" /><stop offset="1" stopColor="#1f3a5a" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g7)" />
        {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={(i * 337) % W} cy={((i * 211) % 900) + 100} r={2 + (i % 3)} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 12 + i))} />)}
        <g transform={`translate(540 400) scale(${0.6 + a * 0.4})`}>
          <rect x={-420} y={-120} width={840} height={260} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-24} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>ПЕРЕШЛИ ТОМУ,</text>
          <text y={70} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>КТО ЖИВЁТ У ЛЕСА</text>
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
  { f: "braamdark", t: 0, vol: 0.7 },
  { f: "thud", t: 0.35, vol: 0.5 },
  { f: "thud", t: 0.8, vol: 0.5 },
  { f: "impact", t: T("труп"), vol: 0.6 },
  { f: "pop", t: TT(1) + 0.1, vol: 0.6 },
  { f: "pop", t: TT(2) + 0.1, vol: 0.6 },
  { f: "deny", t: T("кидай"), vol: 0.5 },
  { f: "pop", t: TT(3) + 0.1, vol: 0.6 },
  { f: "whoosh", t: T("Подними") + 0.05, vol: 0.4 },
  { f: "pop", t: TT(4) + 0.1, vol: 0.6 },
  { f: "impact", t: TT(5) + 0.3, vol: 0.5 },
  { f: "whoosh", t: TT(6), vol: 0.5 },
  { f: "ding", t: T("подпишись"), vol: 0.5 },
];
