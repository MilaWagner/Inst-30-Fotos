import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
export const T = (w: string, n = 0): number => {
  const k = WS.map((x, i) => (nm(x.w) === nm(w) ? i : -1)).filter((i) => i >= 0)[n] ?? -1;
  if (k < 0) throw new Error("word not found: " + w);
  return WS[k].s;
};

export const HUD_LABEL = "ПОТЕРЯЛСЯ В ЛЕСУ";
export const HUD_COLOR = "#ffd166";
export const VIG = (p: number) => `rgba(6,14,8,${p})`;
export const ANCHORS = ["Пойдёшь", "Ты", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];

const FPS = 30;
const GROUND = 1190;

// Новый герой: турист в оранжевой куртке, борода
const TOUR: Look = { skin: "#e9b98f", skinShade: "#c78d62", hair: "#2b2118", top: "#e8651a", topDark: "#b84a0c", pants: "#4d5a3a", beard: "#3a2a1c" };

const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground?: number; emotion?: any; action?: any; flip?: boolean; speak?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.85, ground = GROUND, emotion = "calm", action = "idle", flip, speak = true, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={TOUR} x={xc - 200 * s} y={ground - 728 * s + 8} scale={s} flip={flip} speak={speak} prev={prev} switchAt={switchAt} />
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
            {done ? <svg width={34} height={34} viewBox="-16 -16 32 32"><path d="M -10 0 L -3 8 L 11 -9" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : n}
          </div>
        );
      })}
    </div>
  );
};

// ---------- лес ----------
const Pine: React.FC<{ x: number; y: number; h: number; c1: string; c2: string }> = ({ x, y, h, c1, c2 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-h * 0.04} y={-h * 0.2} width={h * 0.08} height={h * 0.2} fill="#3a2a1c" />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${-h * (0.3 - i * 0.06)} ${-h * (0.18 + i * 0.26)} L 0 ${-h * (0.52 + i * 0.26)} L ${h * (0.3 - i * 0.06)} ${-h * (0.18 + i * 0.26)} Z`} fill={i % 2 ? c1 : c2} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    ))}
  </g>
);

const ROW = (seed: number, n: number, span: number) => Array.from({ length: n }, (_, i) => ({ x: ((i * 173 + seed * 91) % span) - 60, k: ((i * 37 + seed * 13) % 10) / 10 }));
const FAR = ROW(1, 9, 1300);
const MID = ROW(2, 7, 1300);
const NEAR = ROW(3, 5, 1400);

const Forest: React.FC<{ id: string; f: number; dusk?: number; drift?: number; trail?: number; fog?: number }> = ({ id, f, dusk = 0, drift = 0, trail = 1, fog = 0 }) => {
  const sk1 = dusk > 0.5 ? "#3b3a5c" : "#8fc9a0";
  const sk2 = dusk > 0.5 ? "#e08a4a" : "#d8efc8";
  const wrap = (x: number, par: number) => ((x - drift * par + 1500) % 1400) - 100;
  return (
    <Svg>
      <defs>
        <linearGradient id={id + "s"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sk1} /><stop offset="1" stopColor={sk2} /></linearGradient>
        <linearGradient id={id + "g"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dusk > 0.5 ? "#26402c" : "#4d8a3a"} /><stop offset="1" stopColor={dusk > 0.5 ? "#10201a" : "#2f5a2a"} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}s)`} />
      <circle cx={820} cy={560} r={90} fill={dusk > 0.5 ? "#ffb066" : "#fff6c8"} opacity={0.8} />
      {FAR.map((t, i) => <Pine key={"f" + i} x={wrap(t.x, 0.2)} y={900} h={420 + t.k * 120} c1={dusk > 0.5 ? "#2c3d38" : "#5f9c6a"} c2={dusk > 0.5 ? "#24332f" : "#4f8a5c"} />)}
      <rect y={900} width={W} height={H - 900} fill={`url(#${id}g)`} />
      {MID.map((t, i) => <Pine key={"m" + i} x={wrap(t.x, 0.5)} y={1010} h={620 + t.k * 140} c1={dusk > 0.5 ? "#1f3a2b" : "#3f7d44"} c2={dusk > 0.5 ? "#193023" : "#336c3a"} />)}
      {/* тропа */}
      <path d={`M ${540 - 200 * trail} ${H} L ${540 - 14} 1000 L ${540 + 14} 1000 L ${540 + 200 * trail} ${H} Z`} fill="#b8935a" opacity={0.85 * trail} />
      {NEAR.map((t, i) => <Pine key={"n" + i} x={wrap(t.x, 1)} y={1330 + (i % 2) * 40} h={900 + t.k * 160} c1={dusk > 0.5 ? "#16301f" : "#2f6a38"} c2={dusk > 0.5 ? "#112619" : "#275a31"} />)}
      {fog > 0 && [0, 1, 2].map((i) => <ellipse key={i} cx={300 + i * 300 + Math.sin(f / 30 + i) * 40} cy={1000 + i * 120} rx={420} ry={60} fill="#fff" opacity={fog * 0.25} />)}
    </Svg>
  );
};

// ---------- знаки ----------
const No: React.FC<{ x: number; y: number; r: number; sc: number }> = ({ x, y, r, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#ff4d4d" fillOpacity={0.2} stroke={INK} strokeWidth={r * 0.2} />
    <circle r={r} fill="none" stroke="#ff4d4d" strokeWidth={r * 0.12} />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke="#ff4d4d" strokeWidth={r * 0.12} strokeLinecap="round" />
  </g>
);
const Tick: React.FC<{ x: number; y: number; sc: number }> = ({ x, y, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={80} fill="#4cd37b" stroke={INK} strokeWidth={9} />
    <path d="M -36 2 L -10 30 L 40 -28" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M -36 2 L -10 30 L 40 -28" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Label: React.FC<{ x: number; y: number; t: string; sc: number; col?: string; fs?: number }> = ({ x, y, t, sc, col = "#fff", fs = 64 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <text textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={col} stroke={INK} strokeWidth={14} paintOrder="stroke" style={{ textTransform: "uppercase" }}>{t}</text>
  </g>
);
const Arrow: React.FC<{ x: number; y: number; rot: number; sc: number }> = ({ x, y, rot, sc }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <path d="M -90 -30 H 20 V -70 L 100 0 L 20 70 V 30 H -90 Z" fill="#ffd166" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  </g>
);

// ---------- 1. ХУК ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const stopF = at(T("не"));
  const walking = f < stopF + 6;
  const ar = pop(at(T("наугад")));
  const no = pop(stopF);
  const hx = interpolate(f, [0, stopF + 6], [160, 420], { ...clamp });
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={900}>
      <Forest id="a1" f={f} drift={f * 5} trail={1} />
      <Svg>
        <Arrow x={760} y={620} rot={-35} sc={ar} />
        <Arrow x={800} y={760} rot={0} sc={ar} />
        <Arrow x={760} y={900} rot={35} sc={ar} />
        <Label x={820} y={520} t="?" sc={ar} col="#ffd166" fs={120} />
        <No x={620} y={720} r={230} sc={no} />
        <G xc={hx} s={0.9} emotion={walking ? "calm" : "scared"} action={walking ? "march" : "idle"} prev="march" switchAt={stopF + 6} />
      </Svg>
    </Cam>
  );
};

// ---------- 2. причина: потерял тропу, опасности ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const tr = interpolate(f, [0, at(T("тропу")) + 10], [1, 0], { ...clamp });
  const b1 = pop(at(T("овраги")));
  const b2 = pop(at(T("бурелом")));
  const b3 = pop(at(T("болото")));
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Forest id="a2" f={f} drift={f * 1.2} trail={tr} dusk={0} />
      <Svg>
        {/* овраг */}
        <g transform={`translate(190 560) scale(${b1})`} opacity={Math.min(1, b1 * 1.6)}>
          <circle r={130} fill="#6b4a2a" stroke={INK} strokeWidth={9} />
          <path d="M -90 -60 L -20 -10 L -50 20 L 30 70 L 0 100" stroke="#1c1208" strokeWidth={30} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        </g>
        {/* бурелом */}
        <g transform={`translate(540 560) scale(${b2})`} opacity={Math.min(1, b2 * 1.6)}>
          <circle r={130} fill="#4a3a28" stroke={INK} strokeWidth={9} />
          <rect x={-100} y={-24} width={200} height={40} rx={20} fill="#8a6038" stroke={INK} strokeWidth={6} transform="rotate(-24)" />
          <rect x={-100} y={-24} width={200} height={40} rx={20} fill="#a2743f" stroke={INK} strokeWidth={6} transform="rotate(20)" />
          <rect x={-100} y={-24} width={200} height={40} rx={20} fill="#7a5530" stroke={INK} strokeWidth={6} transform="rotate(75)" />
        </g>
        {/* болото */}
        <g transform={`translate(890 560) scale(${b3})`} opacity={Math.min(1, b3 * 1.6)}>
          <circle r={130} fill="#3f4a1f" stroke={INK} strokeWidth={9} />
          {[0, 1, 2].map((i) => <circle key={i} cx={-50 + i * 50} cy={30 - ((f / 3 + i * 9) % 40)} r={14 + i * 3} fill="#8da83a" stroke={INK} strokeWidth={4} />)}
          <path d="M -90 50 q 45 -26 90 0 q 45 26 90 0" stroke="#8da83a" strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
        <G xc={540} s={0.82} emotion={f < 30 ? "calm" : "scared"} action="idle" />
      </Svg>
    </Cam>
  );
};

// ---------- 3. Остановись ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const st = pop(at(T("остановись")) - 3);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Forest id="a3" f={f} drift={0} trail={0} />
      <Svg>
        <g transform={`translate(540 560) scale(${st})`} opacity={Math.min(1, st * 1.6)}>
          <path d="M -90 -218 L 90 -218 L 218 -90 L 218 90 L 90 218 L -90 218 L -218 90 L -218 -90 Z" fill="#e5413a" stroke="#fff" strokeWidth={14} strokeLinejoin="round" />
          <path d="M -90 -218 L 90 -218 L 218 -90 L 218 90 L 90 218 L -90 218 L -218 90 L -218 -90 Z" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <text y={32} textAnchor="middle" fontFamily={FONT} fontSize={104} fill="#fff">СТОП</text>
        </g>
        <G xc={540} s={0.82} emotion="determined" action="idle" />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- телефон ----------
const Phone: React.FC<{ x: number; y: number; f: number; children: React.ReactNode; sc?: number }> = ({ x, y, f, children, sc = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(f / 14) * 6}) rotate(5) scale(${sc})`}>
    <rect x={-170} y={-300} width={340} height={600} rx={48} fill="#101018" stroke="#e8e2d6" strokeWidth={8} />
    <rect x={-148} y={-274} width={296} height={548} rx={30} fill="#1b2438" />
    {children}
  </g>
);

// ---------- 4. 112 ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const num = pop(at(T("сто")));
  const sp = pop(at(T("потерялся")) - 6);
  const wave = (i: number) => 1 + Math.sin(f / 4 - i) * 0.1;
  return (
    <Cam dur={dur} z0={1} z1={1.06} px={-8} oy={900}>
      <Forest id="a4" f={f} drift={0} trail={0} />
      <Svg>
        <Phone x={770} y={760} f={f}>
          <text y={30} textAnchor="middle" fontFamily={FONT} fontSize={130} fill="#4cd37b" transform={`scale(${0.7 + num * 0.3})`} opacity={num > 0 ? 1 : 0.15}>112</text>
          <g transform="translate(0 150)">
            <circle r={58} fill="#4cd37b" stroke={INK} strokeWidth={6} />
            <path d="M -22 18 q -10 -30 8 -42 l 14 18 l -10 8 q 6 14 16 20 l 8 -10 l 18 14 q -12 22 -34 14 q -14 -6 -20 -22 z" fill="#fff" />
            {[1, 2].map((i) => <path key={i} d={`M ${30 + i * 18} ${-24 * wave(i)} Q ${44 + i * 20} 0 ${30 + i * 18} ${24 * wave(i)}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />)}
          </g>
        </Phone>
        <g transform={`translate(330 560) scale(${sp})`} opacity={Math.min(1, sp * 1.6)}>
          <rect x={-250} y={-64} width={500} height={128} rx={34} fill="#fff" stroke={INK} strokeWidth={8} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={INK}>«Я ПОТЕРЯЛСЯ»</text>
        </g>
        <G xc={320} s={0.82} emotion="determined" action="phone" />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 5. один звонок родным, береги заряд ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const one = pop(at(T("один")));
  const no = pop(at(T("перезванивать")) - 12);
  const saved = f > at(T("береги"));
  const ok = pop(at(T("береги")));
  const bat = saved ? "#4cd37b" : "#ff6b6b";
  return (
    <Cam dur={dur} z0={1} z1={1.06} px={-8} oy={900}>
      <Forest id="a5" f={f} drift={0} trail={0} />
      <Svg>
        <Phone x={760} y={780} f={f}>
          <rect x={-90} y={-200} width={170} height={90} rx={14} fill="none" stroke="#fff" strokeWidth={8} />
          <rect x={80} y={-176} width={16} height={42} rx={5} fill="#fff" />
          <rect x={-80} y={-190} width={saved ? 120 : 40} height={70} rx={8} fill={bat} />
          <text y={0} textAnchor="middle" fontFamily={FONT} fontSize={76} fill="#fff" opacity={one > 0 ? 1 : 0.2}>МАМА</text>
          <text y={90} textAnchor="middle" fontFamily={FONT} fontSize={90} fill="#ffd166" transform={`scale(${0.7 + one * 0.3})`} opacity={one > 0 ? 1 : 0}>1 РАЗ</text>
        </Phone>
        <No x={760} y={820} r={190} sc={no} />
        <Tick x={470} y={470} sc={saved ? ok : 0} />
        <G xc={310} s={0.82} emotion="calm" action="phone" />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- костёр ----------
const Fire: React.FC<{ x: number; y: number; f: number; sc: number }> = ({ x, y, f, sc }) => {
  const a = Math.sin(f / 3) * 8;
  const b = Math.sin(f / 4 + 1) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
      <ellipse cy={20} rx={190} ry={36} fill="#000" opacity={0.3} />
      <path d={`M -70 0 Q ${-50 + a} -120 0 -190 Q ${50 + b} -120 70 0 Z`} fill="#ff7a1c" stroke={INK} strokeWidth={6} />
      <path d={`M -34 0 Q ${-24 + b} -70 0 -112 Q ${24 + a} -70 34 0 Z`} fill="#ffd166" />
      <rect x={-130} y={-6} width={260} height={36} rx={18} fill="#6b4a2a" stroke={INK} strokeWidth={6} transform="rotate(-8)" />
      <rect x={-130} y={-6} width={260} height={36} rx={18} fill="#8a6038" stroke={INK} strokeWidth={6} transform="rotate(8)" />
    </g>
  );
};

// ---------- 6. оставайся на месте, сухое место, дрова ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const stay = pop(at(T("оставайся")));
  const dry = pop(at(T("сухое")));
  const wood = pop(at(T("дрова")));
  const fire = pop(at(T("костра")));
  const beam = pop(at(T("найдут")));
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Forest id="a6" f={f} drift={0} trail={0} dusk={1} />
      <Svg>
        <g transform={`translate(540 520) scale(${stay})`} opacity={Math.min(1, stay * 1.6)}>
          <rect x={-330} y={-80} width={660} height={160} rx={40} fill="#ffd166" stroke={INK} strokeWidth={8} />
          <text y={26} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>ЖДИ НА МЕСТЕ</text>
        </g>
        <g transform={`translate(190 1060) scale(${dry})`} opacity={Math.min(1, dry * 1.6)}>
          <ellipse rx={150} ry={46} fill="#8a6a40" stroke={INK} strokeWidth={6} />
          <circle cy={-130} r={52} fill="#ffd166" stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M ${Math.cos(i * 0.785) * 66} ${-130 + Math.sin(i * 0.785) * 66} L ${Math.cos(i * 0.785) * 86} ${-130 + Math.sin(i * 0.785) * 86}`} stroke="#ffd166" strokeWidth={8} strokeLinecap="round" />)}
        </g>
        {wood > 0 && fire < 0.05 && (
          <g transform={`translate(800 1140) scale(${wood})`}>
            {[-1, 0, 1].map((i) => <rect key={i} x={-120} y={-28 + i * 30} width={240} height={30} rx={15} fill={i % 2 ? "#a2743f" : "#8a6038"} stroke={INK} strokeWidth={5} />)}
          </g>
        )}
        <Fire x={800} y={1140} f={f} sc={fire} />
        {/* лучи спасателей */}
        <g opacity={beam * 0.75}>
          <path d="M 1080 700 L 760 1000 L 900 1060 Z" fill="#fff6c8" opacity={0.35} />
          <circle cx={1050} cy={690} r={22} fill="#fff6c8" />
        </g>
        <G xc={440} s={0.82} emotion={f < at(T("найдут")) ? "calm" : "relieved"} action="idle" />
      </Svg>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 7. следующее видео: туман в горах ----------
export const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#53647e" /><stop offset="1" stopColor="#c9d3de" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g7)" />
        <path d="M -40 1100 L 220 640 L 380 820 L 600 520 L 860 880 L 1000 700 L 1120 1100 Z" fill="#4b5a70" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 600 520 L 540 640 L 600 610 L 660 650 Z" fill="#fff" />
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={200 + i * 260 + Math.sin(f / 25 + i) * 50} cy={900 + i * 90} rx={380} ry={70} fill="#fff" opacity={0.62} />)}
        <G xc={540} s={0.7} ground={1400} emotion="scared" action="idle" speak={false} />
        <rect y={1200} width={W} height={H - 1200} fill="#c9d3de" opacity={0.7} />
        <g transform={`translate(540 290) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 430) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#ffd166" stroke={INK} strokeWidth={20} paintOrder="stroke">ТУМАН В ГОРАХ</text>
        </g>
      </Svg>
    </Cam>
  );
};

// ---------- 8. перешли + подпишись ----------
export const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(3);
  const b = pop(at(T("подпишись")) - 4);
  const sh = Math.sin(f / 6) * 6;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={700}>
      <Forest id="a8" f={f} drift={0} trail={0} dusk={1} />
      <Svg>
        <g transform={`translate(540 420) scale(${0.6 + a * 0.4})`}>
          <rect x={-450} y={-130} width={900} height={280} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-20} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>ПЕРЕШЛИ ТОМУ,</text>
          <text y={80} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={INK}>КТО ХОДИТ В ЛЕС</text>
        </g>
        <g transform={`translate(540 ${680 + sh}) scale(${b})`} opacity={b > 0 ? 1 : 0}>
          <rect x={-330} y={-80} width={660} height={160} rx={34} fill="#ff4d4d" stroke={INK} strokeWidth={8} />
          <text y={26} textAnchor="middle" fontFamily={FONT} fontSize={84} fill="#fff">ПОДПИШИСЬ</text>
        </g>
        <G xc={540} s={0.75} ground={1330} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [S1, S2, S3, S4, S5, S6, S7, S8];

type Ev = { f: string; t: number; vol: number };
export const makeEvents = (TT: (i: number) => number): Ev[] => {
  const steps: Ev[] = [];
  for (let i = 0; i < 4; i++) steps.push({ f: `footstep_grass_00${i % 4}`, t: 0.2 + i * 0.36, vol: 0.7 });
  return [
    ...steps,
    { f: "thud", t: 0, vol: 0.7 },
    { f: "error", t: T("не"), vol: 0.5 },
    { f: "rustle", t: T("тропу"), vol: 0.6 },
    { f: "crack", t: T("овраги"), vol: 0.6 },
    { f: "impactWood_heavy_000", t: T("бурелом"), vol: 0.6 },
    { f: "impactSoft_heavy_000", t: T("болото"), vol: 0.7 },
    { f: "impact", t: T("остановись") - 0.05, vol: 0.6 },
    { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
    { f: "click", t: T("сто"), vol: 0.5 },
    { f: "notify", t: T("двенадцать") + 0.1, vol: 0.5 },
    { f: "confirm", t: T("потерялся") + 0.5, vol: 0.4 },
    { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
    { f: "tick", t: T("раз"), vol: 0.5 },
    { f: "error", t: T("перезванивать") - 0.2, vol: 0.5 },
    { f: "confirm", t: T("береги"), vol: 0.5 },
    { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
    { f: "impactBell_heavy_000", t: T("оставайся"), vol: 0.35 },
    { f: "pop", t: T("сухое"), vol: 0.5 },
    { f: "knock1", t: T("дрова"), vol: 0.6 },
    { f: "impactWood_heavy_000", t: T("дрова") + 0.12, vol: 0.5 },
    { f: "snap", t: T("костра"), vol: 0.6 },
    { f: "chime", t: T("найдут"), vol: 0.45 },
    { f: "whoosh", t: TT(6) + 0.05, vol: 0.5 },
    { f: "riser", t: TT(6) + 0.25, vol: 0.3 },
    { f: "ding", t: T("подпишись"), vol: 0.5 },
  ];
};
