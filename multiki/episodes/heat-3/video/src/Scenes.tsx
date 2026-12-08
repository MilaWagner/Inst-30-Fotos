import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
export const T = (w: string): number => {
  const k = WS.findIndex((x) => nm(x.w) === nm(w));
  if (k < 0) throw new Error("word not found: " + w);
  return WS[k].s;
};

export const HUD_LABEL = "НЕТ ОТОПЛЕНИЯ";
export const HUD_COLOR = "#6bb8ff";
export const VIG = (p: number) => `rgba(6,10,26,${p})`;
export const ANCHORS = ["Отключили", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];

const FPS = 30;
const GROUND = 1120;

// новый герой: седой, жёлтая шапка, малиновый свитер, очки
const HERO: Look = { skin: "#b97a54", skinShade: "#945a3a", hair: "#e6e6ee", top: "#d6336c", topDark: "#9c2150", pants: "#27324f", glasses: true, cap: "#f2c230" };

const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground?: number; look?: Look; emotion?: any; action?: any; flip?: boolean; speak?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.9, ground = GROUND, look = HERO, emotion = "calm", action = "idle", flip, speak = true, prev, switchAt }) => (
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

// ---------- холодная комната ----------
const Room: React.FC<{ id: string; frost?: number; tint?: string }> = ({ id, frost = 1, tint = "#2c3f66" }) => (
  <Svg>
    <defs>
      <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={tint} /><stop offset="1" stopColor="#1a2745" />
      </linearGradient>
      <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3b3550" /><stop offset="1" stopColor="#1b1830" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}w)`} />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M ${i * 96 + 20} 0 V ${GROUND}`} stroke="#ffffff10" strokeWidth={4} />)}
    <rect y={GROUND} width={W} height={H - GROUND} fill={`url(#${id}f)`} />
    <rect y={GROUND - 14} width={W} height={20} fill="#00000044" />
    {/* окно с инеем */}
    <g transform="translate(120 470)">
      <rect x={-14} y={-14} width={328} height={448} rx={14} fill="#10162b" stroke={INK} strokeWidth={7} />
      <rect width={300} height={420} fill="#7fb2e8" opacity={0.55} />
      <path d="M 150 0 V 420 M 0 210 H 300" stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${20 + i * 48} 420 l 12 -${60 + (i % 3) * 30} l 14 ${30}`} stroke="#ffffffcc" strokeWidth={4} fill="none" opacity={frost} />)}
    </g>
  </Svg>
);

// холодная батарея
const Radiator: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-12} y={-12} width={324} height={236} rx={16} fill="#1b1f33" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={i * 38} y={0} width={30} height={212} rx={12} fill="#9fc6ee" stroke={INK} strokeWidth={5} />
    ))}
    <text x={150} y={130} textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#1b3a66" stroke="#ffffff" strokeWidth={10} paintOrder="stroke">0°</text>
  </g>
);

// знак «нельзя»
const No: React.FC<{ x: number; y: number; r: number; sc: number }> = ({ x, y, r, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={r * 0.2} />
    <circle r={r} fill="none" stroke="#ff4d4d" strokeWidth={r * 0.12} />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke="#ff4d4d" strokeWidth={r * 0.12} strokeLinecap="round" />
  </g>
);

const Badge: React.FC<{ x: number; y: number; t: string; sc: number; col?: string; size?: number }> = ({ x, y, t, sc, col = "#fff", size = 64 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <text textAnchor="middle" fontFamily={FONT} fontSize={size} fill={col} stroke={INK} strokeWidth={size * 0.22} paintOrder="stroke" style={{ textTransform: "uppercase" }}>{t}</text>
  </g>
);

// пар изо рта
const Breath: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const p = ((f + i * 14) % 42) / 42;
      return <circle key={i} cx={x + p * 70} cy={y - p * 40} r={14 + p * 26} fill="#ffffff" opacity={0.55 * (1 - p)} />;
    })}
  </g>
);

// ---------- 1. ХУК: духовка — нельзя ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const sign = pop(at(T("духовку")));
  const co = pop(at(T("Угарный")));
  const hx = interpolate(f, [0, 20], [-200, 700], { ...clamp, easing: out });
  const cloud = Math.max(0, f - at(T("Угарный")));
  return (
    <Cam dur={dur} z0={1} z1={1.08} oy={820}>
      <Room id="a1" />
      <Svg>
        <Radiator x={620} y={760} />
        {/* духовка */}
        <g transform="translate(120 880)">
          <rect width={300} height={240} rx={14} fill="#c9ced6" stroke={INK} strokeWidth={7} />
          <rect x={30} y={60} width={240} height={150} rx={10} fill="#2a2a34" stroke={INK} strokeWidth={6} />
          <rect x={44} y={74} width={212} height={122} rx={6} fill="#ff9a3c" opacity={0.65} />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={50 + i * 66} cy={30} r={14} fill="#10121a" stroke={INK} strokeWidth={4} />)}
        </g>
        {co > 0 && (
          <g opacity={Math.min(0.9, co)}>
            {[0, 1, 2, 3, 4].map((i) => {
              const p = Math.min(1, (cloud + i * 6) / 70);
              return <circle key={i} cx={280 + i * 56 + Math.sin((f + i * 9) / 8) * 14} cy={850 - p * 220} r={46 + i * 8} fill="#7e7a8c" opacity={0.7 - p * 0.3} />;
            })}
            <Badge x={420} y={560} t="CO" sc={co} col="#ff6b6b" size={120} />
          </g>
        )}
        <No x={270} y={1000} r={170} sc={sign} />
        <G xc={hx} s={0.92} emotion={f < 22 ? "calm" : "scared"} action={f < 20 ? "march" : "panic"} prev="march" switchAt={20} />
        {f > 24 && <Breath x={hx + 20} y={540} f={f} />}
      </Svg>
      <Progress step={0} />
    </Cam>
  );
};

// ---------- 2. слои одежды ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const cols = ["#4a9ee0", "#4cd37b", "#ff9a3c"];
  const t0 = at(T("три"));
  const looks: Look = f > at(T("толстой")) ? { ...HERO, top: "#ff9a3c", topDark: "#c26f1c" } : f > at(T("кофты")) ? { ...HERO, top: "#4cd37b", topDark: "#2f9c58" } : HERO;
  return (
    <Cam dur={dur} z0={1.05} z1={1} px={-8} oy={800}>
      <Room id="a2" />
      <Svg>
        <Radiator x={700} y={760} />
        {cols.map((c, i) => {
          const p = pop(t0 + 8 + i * 9);
          return (
            <g key={i} transform={`translate(${190 + i * 250} ${1010 - i * 0}) scale(${p})`} opacity={Math.min(1, p * 1.6)}>
              <path d="M -70 -60 l 40 -24 q 30 22 60 0 l 40 24 l 28 70 l -34 14 l -14 -34 v 110 h -120 v -110 l -14 34 l -34 -14 z" fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            </g>
          );
        })}
        <Badge x={540} y={1210} t="слои тёплее" sc={pop(at(T("слоями")))} col="#ffd166" size={70} />
        <G xc={560} s={0.92} look={looks} emotion={f > t0 + 20 ? "relieved" : "scared"} action="idle" />
        {f < t0 + 20 && <Breath x={580} y={540} f={f} />}
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 3. одна комната, щели закрыты ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const door = pop(at(T("комнате")) - 6);
  const bl = pop(at(T("забей")));
  const blank = interpolate(f, [at(T("одеялами")) - 8, at(T("одеялами")) + 6], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={820}>
      <Room id="a3" />
      <Svg>
        {/* закрытая дверь в другую комнату */}
        <g transform="translate(700 560)">
          <rect x={-12} y={-12} width={324} height={584} rx={10} fill="#454c57" stroke={INK} strokeWidth={7} />
          <rect width={300} height={560} fill="#5a4636" stroke={INK} strokeWidth={6} />
          <circle cx={254} cy={290} r={16} fill="#ffd166" stroke={INK} strokeWidth={5} />
          {/* сквозняк в щели */}
          {[0, 1, 2].map((i) => <path key={i} d={`M ${60 + i * 70} 596 q 20 -24 0 -48`} stroke="#9fd6ff" strokeWidth={6} fill="none" opacity={(1 - blank) * (0.5 + 0.5 * Math.sin((f + i * 6) / 4))} />)}
          {/* одеяло в щели */}
          <rect x={-30} y={520 + (1 - blank) * 80} width={360} height={60} rx={30} fill="#d6336c" stroke={INK} strokeWidth={7} opacity={blank} />
          <path d="M 0 550 H 300" stroke="#ffffff77" strokeWidth={5} strokeDasharray="14 12" opacity={blank} />
        </g>
        <Badge x={850} y={500} t="закрыто" sc={door} col="#ff6b6b" size={64} />
        <g transform={`translate(270 ${1070}) scale(${bl})`} opacity={Math.min(1, bl * 1.6)}>
          <ellipse cy={20} rx={190} ry={44} fill="#d6336c" stroke={INK} strokeWidth={7} />
          <ellipse cx={-80} cy={0} rx={60} ry={42} fill="#e8678f" stroke={INK} strokeWidth={6} />
        </g>
        <G xc={240} s={0.92} emotion="determined" action="point" />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 4. тёплое питьё ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const mug = pop(at(T("Чай")) - 4);
  const no = pop(at(T("кипяток")));
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={800}>
      <Room id="a4" />
      <Svg>
        <g transform={`translate(720 ${850}) scale(${mug})`} opacity={Math.min(1, mug * 1.6)}>
          <path d="M -150 -150 H 150 V 40 q 0 130 -130 130 h -40 q -110 0 -110 -130 z" fill="#f2f2f6" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <path d="M 150 -90 h 50 q 60 0 60 70 q 0 70 -60 70 h -50" fill="none" stroke={INK} strokeWidth={18} />
          <path d="M 150 -90 h 50 q 60 0 60 70 q 0 70 -60 70 h -50" fill="none" stroke="#f2f2f6" strokeWidth={8} />
          <rect x={-134} y={-134} width={268} height={50} fill="#b8651f" opacity={0.9} />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${-70 + i * 70} -170 q -24 -40 0 -80 q 24 -40 0 -80`} stroke="#ffffffaa" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin((f + i * 8) / 6)} />)}
        </g>
        <Badge x={720} y={1130} t="тёплый чай" sc={mug} col="#ffd166" size={72} />
        <g transform={`translate(430 400) scale(${0.8 * no})`} opacity={Math.min(1, no * 1.6)}>
          <No x={0} y={0} r={90} sc={1} />
          <text y={34} textAnchor="middle" fontFamily={FONT} fontSize={72} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">100°</text>
        </g>
        <G xc={250} s={0.92} emotion="calm" action="phone" />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 5. спите вместе ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const bed = pop(at(T("Спите")) - 4);
  const heart = pop(at(T("греют")));
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={800}>
      <Room id="a5" tint="#34456f" />
      <Svg>
        <g transform={`translate(540 1010) scale(${bed})`} opacity={Math.min(1, bed * 1.6)}>
          <rect x={-420} y={40} width={840} height={90} rx={18} fill="#4a3b2e" stroke={INK} strokeWidth={8} />
          <rect x={-400} y={-70} width={800} height={130} rx={34} fill="#e8e2d6" stroke={INK} strokeWidth={8} />
          <rect x={-400} y={-30} width={800} height={90} rx={30} fill="#d6336c" stroke={INK} strokeWidth={8} />
          <ellipse cx={-300} cy={-90} rx={94} ry={46} fill="#ffffff" stroke={INK} strokeWidth={7} />
          <ellipse cx={-120} cy={-90} rx={94} ry={46} fill="#ffffff" stroke={INK} strokeWidth={7} />
          <circle cx={-300} cy={-104} r={52} fill="#b97a54" stroke={INK} strokeWidth={7} />
          <circle cx={-120} cy={-104} r={52} fill="#efc09a" stroke={INK} strokeWidth={7} />
          <path d="M -352 -126 q 52 -44 104 0 z" fill="#f2c230" stroke={INK} strokeWidth={6} />
          <path d="M -172 -134 q 52 -36 104 4 q -50 -4 -104 -4 z" fill="#3a2a20" stroke={INK} strokeWidth={6} />
          {[-300, -120].map((x) => (<g key={x}><path d={`M ${x - 22} -104 q 8 -8 16 0 M ${x + 6} -104 q 8 -8 16 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" /></g>))}
        </g>
        <g transform={`translate(230 760) scale(${heart})`} opacity={Math.min(1, heart * 1.6)}>
          <path d="M 0 60 C -120 -30 -60 -110 0 -50 C 60 -110 120 -30 0 60 z" fill="#ff4d6d" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        </g>
        {[0, 1, 2].map((i) => <path key={i} d={`M ${480 + i * 90} 880 q -18 -34 0 -68 q 18 -34 0 -68`} stroke="#ffb27a" strokeWidth={9} fill="none" strokeLinecap="round" opacity={heart > 0 ? 0.4 + 0.5 * Math.sin((f + i * 7) / 5) : 0} />)}
        <Badge x={540} y={1200} t="вместе теплее" sc={bed} col="#ffd166" size={68} />
      </Svg>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 6. следующее видео: окно напротив ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(18);
  const eye = interpolate(f, [30, 70], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="g6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1328" /><stop offset="1" stopColor="#1c2342" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g6)" />
        {/* дом напротив */}
        <rect x={120} y={640} width={840} height={620} fill="#262a45" stroke={INK} strokeWidth={7} />
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => {
          const lit = r === 1 && c === 1;
          return <rect key={r + "" + c} x={190 + c * 260} y={690 + r * 190} width={170} height={130} rx={8} fill={lit ? "#ffd166" : "#10162b"} stroke={INK} strokeWidth={6} />;
        }))}
        {/* силуэт в освещённом окне */}
        <g opacity={eye}>
          <circle cx={535} cy={885} r={34} fill="#10162b" />
          <path d="M 480 940 q 55 -70 110 0 z" fill="#10162b" />
        </g>
        <g transform={`translate(540 290) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 440) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={100} fill="#ffd166" stroke={INK} strokeWidth={20} paintOrder="stroke">ОКНО</text>
          <text y={110} textAnchor="middle" fontFamily={FONT} fontSize={100} fill="#ffd166" stroke={INK} strokeWidth={20} paintOrder="stroke">НАПРОТИВ</text>
        </g>
        <rect y={1300} width={W} height={H - 1300} fill="#10162b" />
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
  const b = pop(at(T("Подпишись")) - 4);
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
          <text y={70} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>КТО МЁРЗНЕТ</text>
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
  { f: "buzz", t: T("Угарный"), vol: 0.35 },
  { f: "deny", t: T("духовку"), vol: 0.5 },
  { f: "ding", t: TT(1) + 0.3, vol: 0.4 },
  { f: "pop", t: T("три"), vol: 0.5 },
  { f: "pop", t: T("три") + 0.3, vol: 0.5 },
  { f: "pop", t: T("три") + 0.6, vol: 0.5 },
  { f: "chime", t: T("слоями"), vol: 0.4 },
  { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
  { f: "deny", t: T("комнате"), vol: 0.4 },
  { f: "thud", t: T("одеялами"), vol: 0.5 },
  { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
  { f: "pop", t: T("Чай"), vol: 0.5 },
  { f: "deny", t: T("кипяток"), vol: 0.5 },
  { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
  { f: "chime", t: T("греют"), vol: 0.5 },
  { f: "impact", t: TT(5) + 0.3, vol: 0.5 },
  { f: "whoosh", t: TT(6), vol: 0.5 },
  { f: "ding", t: T("Подпишись"), vol: 0.5 },
];
