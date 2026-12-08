import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
// начало слова в озвучке (сек)
export const T = (w: string, n = 0): number => {
  const k = WS.map((x, i) => (nm(x.w) === nm(w) ? i : -1)).filter((i) => i >= 0)[n] ?? -1;
  if (k < 0) throw new Error("word not found: " + w);
  return WS[k].s;
};

export const HUD_LABEL = "ПОЕЗД ВСТАЛ";
export const HUD_COLOR = "#ff6b6b";
export const VIG = (p: number) => `rgba(8,8,16,${p})`;
export const ANCHORS = ["Поезд", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];

const FPS = 30;
const GROUND = 1120;

const MAN: Look = { skin: "#f4d3b6", skinShade: "#d6a982", hair: "#c4561f", top: "#2f5fb3", topDark: "#1f4284", pants: "#6b5b4a" };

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


// ---------- вагон метро ----------
const Car: React.FC<{ id: string; f: number; moving?: boolean; light?: number; tint?: number }> = ({ id, f, moving = false, light = 1, tint = 0 }) => {
  const off = moving ? (f * 38) % 360 : 0;
  return (
    <Svg>
      <defs>
        <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe3e8" /><stop offset="1" stopColor="#a9b1bb" /></linearGradient>
        <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a4f58" /><stop offset="1" stopColor="#22252b" /></linearGradient>
        <radialGradient id={id + "l"} cx="0.5" cy="0" r="0.9"><stop offset="0" stopColor="#fff6d8" stopOpacity={0.5 * light} /><stop offset="1" stopColor="#fff6d8" stopOpacity={0} /></radialGradient>
        <clipPath id={id + "c"}><rect x={0} y={330} width={W} height={380} /></clipPath>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}w)`} />
      {/* окна в тоннель */}
      <rect x={0} y={330} width={W} height={380} fill="#06070d" />
      <g clipPath={`url(#${id}c)`}>
        {[-1, 0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${i * 360 - off} 0)`}>
            <rect x={40} y={560} width={180} height={10} fill="#1d2232" />
            <rect x={110} y={350} width={14} height={340} fill="#12151f" />
            <path d="M 0 420 H 360 M 0 640 H 360" stroke="#1a1f30" strokeWidth={10} />
            <circle cx={300} cy={400} r={moving ? 9 : 6} fill={moving ? "#ffe9a8" : "#7a6a3a"} opacity={moving ? 0.9 : 0.4} />
          </g>
        ))}
      </g>
      {[0, 1, 2].map((i) => <rect key={i} x={i * 360 + 345} y={330} width={30} height={380} fill="#8d95a0" stroke={INK} strokeWidth={4} />)}
      <rect x={0} y={322} width={W} height={14} fill="#8d95a0" stroke={INK} strokeWidth={4} />
      <rect x={0} y={704} width={W} height={14} fill="#8d95a0" stroke={INK} strokeWidth={4} />
      {/* потолок и поручень */}
      <rect width={W} height={110} fill="#c4cad2" />
      <rect x={90} y={30} width={900} height={44} rx={22} fill="#fff6d8" opacity={0.55 * light} />
      <path d="M 0 190 H 1080" stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d="M 0 190 H 1080" stroke="#d9dee4" strokeWidth={12} strokeLinecap="round" />
      {[150, 420, 760, 960].map((x) => (
        <g key={x} transform={`translate(${x} 190)`}>
          <path d="M 0 0 V 70" stroke={INK} strokeWidth={8} />
          <path d="M -26 70 H 26 V 118 Q 0 134 -26 118 Z" fill="#e0a43a" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      {/* пол */}
      <rect y={GROUND} width={W} height={H - GROUND} fill={`url(#${id}f)`} />
      <rect y={GROUND - 18} width={W} height={24} fill="#00000044" />
      {[1, 2, 3].map((i) => <path key={i} d={`M 0 ${GROUND + i * 130} H ${W}`} stroke="#00000044" strokeWidth={3} />)}
      <rect width={W} height={H} fill={`url(#${id}l)`} />
      {tint > 0 && <rect width={W} height={H} fill="#ff2a2a" opacity={tint} />}
    </Svg>
  );
};

// ---------- двери вагона ----------
const CarDoors: React.FC<{ x: number; y: number; w: number; h: number; moving: boolean; f: number }> = ({ x, y, w, h, moving, f }) => {
  const pw = w / 2 - 6;
  const off = moving ? (f * 30) % 120 : 0;
  return (
    <g>
      <rect x={x - 16} y={y - 16} width={w + 32} height={h + 16} rx={10} fill="#454c57" stroke={INK} strokeWidth={6} />
      {[0, 1].map((k) => {
        const px = x + k * (pw + 12);
        return (
          <g key={k}>
            <rect x={px} y={y} width={pw} height={h} fill={k ? "#7e8793" : "#8a93a0"} stroke={INK} strokeWidth={6} />
            <rect x={px + 22} y={y + 30} width={pw - 44} height={h * 0.5} rx={10} fill="#06070d" stroke={INK} strokeWidth={5} />
            <circle cx={px + 70 - off * 0} cy={y + 30 + h * 0.25} r={moving ? 8 : 5} fill="#ffe9a8" opacity={moving ? 0.9 : 0.35} />
            <rect x={px + 22} y={y + h * 0.62} width={pw - 44} height={h * 0.3} fill="none" stroke="#ffffff44" strokeWidth={4} />
          </g>
        );
      })}
      <path d={`M ${x + w / 2} ${y} V ${y + h}`} stroke="#262a33" strokeWidth={6} />
    </g>
  );
};

// ---------- знак «нельзя» ----------
const No: React.FC<{ x: number; y: number; r: number; sc: number }> = ({ x, y, r, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={r * 0.2} />
    <circle r={r} fill="none" stroke="#ff4d4d" strokeWidth={r * 0.12} />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke="#ff4d4d" strokeWidth={r * 0.12} strokeLinecap="round" />
  </g>
);

const Bubble: React.FC<{ x: number; y: number; t: string; sc: number; col?: string; fs?: number }> = ({ x, y, t, sc, col = "#fff", fs = 64 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <text textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={col} stroke={INK} strokeWidth={14} paintOrder="stroke" style={{ textTransform: "uppercase" }}>{t}</text>
  </g>
);

// ---------- рельсы в перспективе (иконка/окно) ----------
const Rails: React.FC<{ cx: number; y: number; h: number; hot?: boolean; f: number }> = ({ cx, y, h, hot, f }) => (
  <g>
    <path d={`M ${cx - 20} ${y} L ${cx - 130} ${y + h} M ${cx + 20} ${y} L ${cx + 130} ${y + h}`} stroke="#9aa3b0" strokeWidth={12} strokeLinecap="round" />
    <path d={`M ${cx + 70} ${y} L ${cx + 230} ${y + h}`} stroke={hot ? "#ffd166" : "#6b7280"} strokeWidth={14} strokeLinecap="round" />
    {[0.2, 0.4, 0.6, 0.8].map((p) => <path key={p} d={`M ${cx - 20 - 110 * p - 40} ${y + h * p} H ${cx + 20 + 110 * p + 60}`} stroke="#3a3f4b" strokeWidth={8} />)}
    {hot && [0, 1, 2].map((i) => {
      const t = ((f / 6 + i * 2) % 6) / 6;
      return <circle key={i} cx={cx + 70 + 160 * t} cy={y + h * t} r={7 - 3 * (1 - t)} fill="#fff" opacity={0.9 - t * 0.4} />;
    })}
  </g>
);

// ---------- 1. ХУК: поезд встал ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const stopF = at(T("встал"));
  const moving = f < stopF;
  const s1 = pop(at(T("двери")));
  const s2 = pop(at(T("путям")));
  const hx = interpolate(f, [0, 22], [-220, 230], { ...clamp, easing: out });
  const dk = interpolate(f, [stopF, stopF + 10], [0, 0.5], clamp);
  const light = moving ? (Math.floor(f / 7) % 6 === 0 ? 0.6 : 1) : 0.35;
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={820}>
      <Car id="a1" f={f} moving={moving} light={light} />
      <Svg>
        <CarDoors x={600} y={430} w={400} h={690} moving={moving} f={f} />
        <No x={800} y={780} r={150} sc={s1} />
        <g transform="translate(300 560)">
          <circle r={120} fill="#10131d" stroke={INK} strokeWidth={8} opacity={s2 > 0.05 ? 1 : 0} />
          <g transform={`scale(${s2})`} opacity={Math.min(1, s2 * 1.6)}>
            <Rails cx={0} y={-80} h={170} f={f} />
            <No x={0} y={0} r={130} sc={1} />
          </g>
        </g>
        <G xc={hx} s={0.92} ground={1120} emotion={moving ? "calm" : "scared"} action="idle" />
        <rect width={W} height={H} fill="#02030c" opacity={dk} />
        {!moving && <rect width={W} height={H} fill="#ff2a2a" opacity={0.07 + Math.abs(Math.sin(f / 9)) * 0.07} />}
      </Svg>
    </Cam>
  );
};

// ---------- 2. остаёшься в вагоне, ручку не дёргай ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const ok = pop(at(T("вагоне")) - 4);
  const no = pop(at(T("дёргай")));
  const hx = interpolate(f, [0, 20], [-120, 280], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.05} z1={1} px={-8} oy={800}>
      <Car id="a2" f={f} light={0.7} />
      <Svg>
        {/* аварийная ручка */}
        <g transform="translate(790 880)">
          <rect x={-90} y={-130} width={180} height={260} rx={14} fill="#c8372f" stroke={INK} strokeWidth={7} />
          <rect x={-70} y={-110} width={140} height={60} rx={8} fill="#fff" stroke={INK} strokeWidth={4} />
          <text y={-62} textAnchor="middle" fontFamily={FONT} fontSize={24} fill="#c8372f">АВАРИЙНО</text>
          <rect x={-22} y={-20} width={44} height={120} rx={12} fill="#ffd166" stroke={INK} strokeWidth={6} />
          <rect x={-40} y={70} width={80} height={44} rx={10} fill="#ffd166" stroke={INK} strokeWidth={6} />
        </g>
        <No x={790} y={760} r={210} sc={no} />
        <g transform={`translate(620 520) scale(${ok})`} opacity={Math.min(1, ok * 1.6)}>
          <circle r={80} fill="#4cd37b" stroke={INK} strokeWidth={9} />
          <path d="M -36 2 L -10 30 L 40 -28" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -36 2 L -10 30 L 40 -28" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <G xc={hx} s={0.9} emotion="determined" action={f < 22 ? "march" : "point"} prev="march" switchAt={22} />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 3. по путям не ходи, рельс под напряжением ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const s1 = pop(at(T("ходи")));
  const s2 = pop(at(T("напряжением")) - 6);
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={820}>
      <Car id="a3" f={f} light={0.6} />
      <Svg>
        <g transform="translate(640 520)">
          <rect x={-330} y={-150} width={660} height={300} fill="#06070d" />
          <Rails cx={0} y={-150} h={300} hot={s2 > 0.1} f={f} />
        </g>
        <No x={690} y={520} r={190} sc={s1} />
        <g transform={`translate(800 860) scale(${s2})`} opacity={Math.min(1, s2 * 1.6)}>
          <rect x={-190} y={-60} width={380} height={120} rx={28} fill="#ffd166" stroke={INK} strokeWidth={8} />
          <path d="M -120 -34 L -90 8 L -112 8 L -84 44 L -50 -6 L -72 -6 L -48 -34 Z" fill={INK} />
          <text x={50} y={22} textAnchor="middle" fontFamily={FONT} fontSize={60} fill={INK}>600 В</text>
        </g>
        <G xc={200} s={0.92} emotion="scared" action="point" />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 4. слушай машиниста, держись ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const sp = pop(at(T("машиниста")));
  const hold = pop(at(T("поручень")) - 8);
  const wave = (i: number) => 1 + Math.sin(f / 4 - i) * 0.08;
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={820}>
      <Car id="a4" f={f} light={0.8} />
      <Svg>
        <g transform={`translate(810 470) scale(${sp})`} opacity={Math.min(1, sp * 1.6)}>
          <rect x={-210} y={-80} width={420} height={160} rx={34} fill="#ffd166" stroke={INK} strokeWidth={8} />
          <path d="M -170 -20 h 24 l 38 -34 v 108 l -38 -34 h -24 z" fill={INK} />
          {[1, 2].map((i) => <path key={i} d={`M ${-80 + i * 22} ${-30 * wave(i)} Q ${-64 + i * 24} 0 ${-80 + i * 22} ${30 * wave(i)}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />)}
          <text x={70} y={14} textAnchor="middle" fontFamily={FONT} fontSize={40} fill={INK}>ВНИМАНИЕ</text>
        </g>
        {/* вертикальный поручень */}
        <g opacity={Math.min(1, 0.3 + hold)}>
          <path d="M 500 190 V 1120" stroke={INK} strokeWidth={34} strokeLinecap="round" />
          <path d="M 500 190 V 1120" stroke={hold > 0.5 ? "#ffd166" : "#d9dee4"} strokeWidth={20} strokeLinecap="round" />
        </g>
        <G xc={300} s={0.92} emotion="determined" action="idle" />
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
      <Car id="a5" f={f} light={0.55} />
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
        <g transform={`translate(540 440) scale(${cl})`} opacity={Math.min(1, cl * 1.6)}>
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

// ---------- 6. следующее видео: болото ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  const sink = interpolate(f, [10, 80], [0, 90], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="g6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a3a2c" /><stop offset="1" stopColor="#0f1a12" /></linearGradient>
          <linearGradient id="g6w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f4a1f" /><stop offset="1" stopColor="#1b2410" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g6)" />
        {[80, 220, 880, 1000].map((x, i) => (
          <g key={x} transform={`translate(${x} 1000)`}>
            <path d={`M 0 0 V ${-260 - i * 40}`} stroke="#6b7a2a" strokeWidth={10} />
            <ellipse cx={0} cy={-270 - i * 40} rx={16} ry={44} fill="#5a3a1c" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        <circle cx={880} cy={560} r={70} fill="#e8e2d6" opacity={0.2} />
        <G xc={540} s={0.75} ground={1130 + sink} emotion="scared" action="panic" />
        <rect y={1000} width={W} height={H - 1000} fill="url(#g6w)" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${60 + i * 260} ${1040 + (i % 2) * 40} q 60 -20 120 0`} stroke="#7d8c3a" strokeWidth={5} fill="none" opacity={0.6} />)}
        <g transform={`translate(540 ${290}) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 ${420}) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={120} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">БОЛОТО</text>
        </g>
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
        {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={(i * 260 + 400 - ((f * 14) % 2600) + 2600) % 2600 - 300} y={820} width={120} height={14} rx={7} fill="#ffe9a8" opacity={0.5} />)}
        <g transform={`translate(540 400) scale(${0.6 + a * 0.4})`}>
          <rect x={-440} y={-120} width={880} height={260} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-24} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>ПЕРЕШЛИ ТОМУ,</text>
          <text y={70} textAnchor="middle" fontFamily={FONT} fontSize={64} fill={INK}>КТО ЕЗДИТ В МЕТРО</text>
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
  { f: "deny", t: T("двери"), vol: 0.5 },
  { f: "deny", t: T("путям"), vol: 0.5 },
  { f: "ding", t: TT(1) + 0.3, vol: 0.4 },
  { f: "chime", t: T("вагоне"), vol: 0.4 },
  { f: "deny", t: T("дёргай"), vol: 0.5 },
  { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
  { f: "deny", t: T("ходи"), vol: 0.5 },
  { f: "warn", t: T("напряжением"), vol: 0.4 },
  { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
  { f: "notify", t: T("машиниста"), vol: 0.5 },
  { f: "click", t: T("поручень"), vol: 0.5 },
  { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
  { f: "click", t: T("экономию"), vol: 0.6 },
  { f: "tick", t: T("жди"), vol: 0.5 },
  { f: "impact", t: TT(5) + 0.3, vol: 0.5 },
  { f: "whoosh", t: TT(6), vol: 0.5 },
  { f: "ding", t: T("подпишись"), vol: 0.5 },
];
