import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, clamp } from "./Common";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
export const T = (w: string, n = 0): number => {
  const k = WS.map((x, i) => (nm(x.w) === nm(w) ? i : -1)).filter((i) => i >= 0)[n] ?? -1;
  if (k < 0) throw new Error("word not found: " + w);
  return WS[k].s;
};

export const HUD_LABEL = "ПОТЕРЯЛСЯ РЕБЁНОК";
export const HUD_COLOR = "#ff8fa3";
export const VIG = (p: number) => `rgba(30,8,24,${p})`;
export const ANCHORS = ["Потерял", "Отвернулся", "Первое", "Второе", "Третье", "В"];

const FPS = 30;
const GROUND = 1190;

// Новая героиня: мама в коралловой куртке; малыш с шариком; папа; охранник
const MOM: Look = { skin: "#f0c4a0", skinShade: "#d29a72", hair: "#8a3d1c", top: "#e8566d", topDark: "#b43650", pants: "#2f4a5c" };
const KID: Look = { skin: "#f0c4a0", skinShade: "#d29a72", hair: "#e8b84a", top: "#3aa6d8", topDark: "#2477a0", pants: "#4b4f8a" };
const DAD: Look = { skin: "#d9a67c", skinShade: "#b8845c", hair: "#2a2220", top: "#4b7a4f", topDark: "#325a38", pants: "#3b3f4d" };
const GUARD: Look = { skin: "#e6b48c", skinShade: "#c48e66", hair: "#222", top: "#2e3b55", topDark: "#1d2740", pants: "#1d2230", bald: true, mustache: true };

const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ look?: Look; xc: number; s?: number; ground?: number; emotion?: any; action?: any; flip?: boolean; speak?: boolean; prev?: any; switchAt?: number }> = ({ look = MOM, xc, s = 0.85, ground = GROUND, emotion = "calm", action = "idle", flip, speak = true, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground - 728 * s + 8} scale={s} flip={flip} speak={speak} prev={prev} switchAt={switchAt} />
);

// ---------- прогресс «3 дела» ----------
const Progress: React.FC<{ step: number }> = ({ step }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 70, top: 352, display: "flex", gap: 14 }}>
      {[1, 2, 3].map((n) => {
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

// ---------- торговый центр ----------
type Cr = { x: number; h: number; c: string; sp: number; sk: string };
const CROWD: Cr[] = Array.from({ length: 16 }, (_, i) => ({
  x: (i * 197) % 1400,
  h: 0.5 + ((i * 37) % 10) / 40,
  c: ["#7a8fb8", "#b88a7a", "#8aa87a", "#a67ab8", "#b8a47a", "#6a9aa8", "#c07a8c", "#7a7ab8"][i % 8],
  sp: (i % 2 ? 1 : -1) * (0.7 + ((i * 13) % 7) / 7),
  sk: ["#efc09a", "#d9a67c", "#f3cfae", "#c48e66"][i % 4],
}));

const Person: React.FC<{ x: number; y: number; s: number; c: string; sk: string; leg?: number }> = ({ x, y, s, c, sk, leg = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-46} y={-420} width={34} height={420} rx={17} fill="#33384a" stroke={INK} strokeWidth={5} transform={`rotate(${leg * 4} -29 -420)`} />
    <rect x={12} y={-420} width={34} height={420} rx={17} fill="#2a2f40" stroke={INK} strokeWidth={5} transform={`rotate(${-leg * 4} 29 -420)`} />
    <rect x={-70} y={-760} width={140} height={360} rx={50} fill={c} stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={-850} r={70} fill={sk} stroke={INK} strokeWidth={5} />
    <path d="M -70 -870 Q 0 -960 70 -870 Q 40 -900 0 -900 Q -40 -900 -70 -870 Z" fill="#3a2a22" stroke={INK} strokeWidth={4} />
  </g>
);

const Crowd: React.FC<{ f: number; dens?: number; speed?: number; yBase?: number; front?: boolean }> = ({ f, dens = 1, speed = 1, yBase = 1180, front = false }) => (
  <>
    {CROWD.filter((_, i) => (front ? i % 3 === 0 : true) && i / CROWD.length < dens).map((p, i) => {
      const x = (((p.x + f * p.sp * speed * 1.6) % 1500) + 1500) % 1500 - 200;
      const y = yBase + (front ? 90 : 0) + (i % 4) * 14;
      const sc = (front ? 0.62 : 0.4) * p.h * 2 * 0.62;
      return <Person key={i} x={x} y={y} s={sc} c={p.c} sk={p.sk} leg={Math.sin(f / 4 + i)} />;
    })}
  </>
);

const Mall: React.FC<{ id: string; f: number; exitOn?: boolean; exitBlink?: number }> = ({ id, f, exitOn = true, exitBlink = 0 }) => (
  <Svg>
    <defs>
      <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3e3d3" /><stop offset="1" stopColor="#d8c0b0" /></linearGradient>
      <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9b7ad" /><stop offset="1" stopColor="#9a8a86" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}w)`} />
    {/* потолок и светильники */}
    <rect width={W} height={380} fill="#e8d6c6" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={110 + i * 250} y={300} width={170} height={26} rx={13} fill="#fffbe8" stroke={INK} strokeWidth={4} />)}
    {/* витрины */}
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${40 + i * 350} 520)`}>
        <rect width={320} height={470} rx={18} fill="#9fd0e0" stroke={INK} strokeWidth={7} />
        <rect x={16} y={16} width={288} height={438} rx={10} fill={["#f4b8c8", "#ffe39a", "#b8e0b0"][i]} opacity={0.85} />
        <rect x={0} y={-60} width={320} height={56} rx={10} fill={["#e8566d", "#e8a31a", "#3a9a5a"][i]} stroke={INK} strokeWidth={6} />
        <circle cx={160} cy={250} r={64} fill="#fff" opacity={0.55} />
      </g>
    ))}
    {/* пол */}
    <rect y={990} width={W} height={H - 990} fill={`url(#${id}f)`} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M ${540 + (i - 3) * 60} 990 L ${540 + (i - 3) * 330} ${H}`} stroke="#fff" strokeWidth={3} opacity={0.2} />)}
    {[0, 1, 2].map((i) => <path key={i} d={`M 0 ${1080 + i * 150} H ${W}`} stroke="#fff" strokeWidth={3} opacity={0.18} />)}
    {exitOn && (
      <g transform="translate(850 340)">
        <rect width={190} height={64} rx={12} fill={exitBlink > 0 && Math.floor(f / 5) % 2 ? "#ff4d4d" : "#2f9a5a"} stroke={INK} strokeWidth={6} />
        <text x={95} y={46} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#fff">ВЫХОД</text>
      </g>
    )}
  </Svg>
);

// ---------- знаки ----------
const No: React.FC<{ x: number; y: number; r: number; sc: number }> = ({ x, y, r, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#fff" fillOpacity={0.85} stroke={INK} strokeWidth={r * 0.14} />
    <circle r={r} fill="none" stroke="#ff4d4d" strokeWidth={r * 0.1} />
    {/* бегущий человечек */}
    <g stroke={INK} strokeWidth={r * 0.09} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx={r * 0.12} cy={-r * 0.5} r={r * 0.12} fill={INK} />
      <path d={`M ${r * 0.08} ${-r * 0.32} L ${-r * 0.06} ${r * 0.08} L ${-r * 0.36} ${r * 0.14}`} />
      <path d={`M ${-r * 0.06} ${r * 0.08} L ${r * 0.14} ${r * 0.34} L ${-r * 0.08} ${r * 0.56}`} />
      <path d={`M ${r * 0.06} ${-r * 0.26} L ${r * 0.4} ${-r * 0.12}`} />
      <path d={`M ${r * 0.04} ${-r * 0.24} L ${-r * 0.3} ${-r * 0.3}`} />
    </g>
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke="#ff4d4d" strokeWidth={r * 0.12} strokeLinecap="round" />
  </g>
);
const Label: React.FC<{ x: number; y: number; t: string; sc: number; col?: string; fs?: number }> = ({ x, y, t, sc, col = "#fff", fs = 64 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <text textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={col} stroke={INK} strokeWidth={14} paintOrder="stroke" style={{ textTransform: "uppercase" }}>{t}</text>
  </g>
);
const Pin: React.FC<{ x: number; y: number; sc: number; f: number }> = ({ x, y, sc, f }) => (
  <g transform={`translate(${x} ${y + Math.sin(f / 5) * 8}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <path d="M 0 0 C -70 -90 -70 -150 -70 -170 A 70 70 0 1 1 70 -170 C 70 -150 70 -90 0 0 Z" fill="#ffd166" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <circle cy={-170} r={26} fill="#fff" stroke={INK} strokeWidth={6} />
  </g>
);
const Ring: React.FC<{ x: number; y: number; sc: number; f: number; col?: string }> = ({ x, y, sc, f, col = "#ffd166" }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <ellipse rx={190 + Math.sin(f / 6) * 8} ry={46} fill={col} fillOpacity={0.3} stroke={col} strokeWidth={10} strokeDasharray="30 18" />
    <ellipse rx={110} ry={26} fill={col} fillOpacity={0.35} />
  </g>
);

const Balloon: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y + Math.sin(f / 9) * 6})`}>
    <path d="M 0 0 Q -6 60 4 120" stroke={INK} strokeWidth={4} fill="none" />
    <ellipse cx={0} cy={-34} rx={38} ry={46} fill="#ff4d6d" stroke={INK} strokeWidth={6} />
    <ellipse cx={-12} cy={-50} rx={9} ry={14} fill="#fff" opacity={0.5} />
  </g>
);

// ---------- 1. ХУК ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const no = pop(at(T("не")));
  const q = pop(at(T("наугад")));
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={900}>
      <Mall id="a1" f={f} />
      <Svg>
        <Crowd f={f} dens={1} />
        <G xc={330} s={0.9} emotion="scared" action="panic" />
        <No x={740} y={720} r={230} sc={no} />
        <Label x={410} y={560} t="?" sc={q} col="#ffd166" fs={150} />
        <Label x={640} y={470} t="?" sc={q} col="#ffd166" fs={110} />
        <Crowd f={f} dens={0.6} front />
      </Svg>
    </Cam>
  );
};

// ---------- 2. причина ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const lostF = at(T("затерялся"));
  const outF = at(T("выйти"));
  const doorF = at(T("здания"));
  const turned = f > at(T("секунду"));
  // малыш идёт вправо к выходу
  const kx = interpolate(f, [0, at(T("малыш")), outF, doorF + 10], [560, 600, 760, 940], { ...clamp });
  const kidOp = interpolate(f, [doorF + 4, doorF + 16], [1, 0], { ...clamp });
  const q = pop(lostF);
  const shock = pop(at(T("малыш")));
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Mall id="a2" f={f} exitBlink={f > outF ? 1 : 0} />
      <Svg>
        <G xc={250} s={0.85} emotion={f > lostF - 6 ? "shock" : "calm"} action="idle" flip={!turned && false} />
        <g opacity={kidOp}>
          <G look={KID} xc={kx} s={0.36} ground={GROUND - 20} emotion="calm" action="march" speak={false} />
          <Balloon x={kx + 40} y={GROUND - 400} f={f} />
        </g>
        <Crowd f={f} dens={1} speed={0.7} />
        <Crowd f={f} dens={0.7} speed={0.8} front />
        <Label x={540} y={560} t="?" sc={q} col="#ffd166" fs={150} />
        {shock > 0 && <Label x={250} y={520} t="!" sc={shock} col="#ff6b6b" fs={130} />}
      </Svg>
    </Cam>
  );
};

// ---------- 3. Не отходи от места ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const ring = pop(at(T("места")) - 6);
  const pin = pop(at(T("места")));
  const no = pop(at(T("отходи")));
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={900}>
      <Mall id="a3" f={f} />
      <Svg>
        <Crowd f={f} dens={0.8} speed={0.5} />
        <Ring x={540} y={GROUND + 10} sc={ring} f={f} />
        <G xc={540} s={0.85} emotion="determined" action="idle" />
        <Pin x={540} y={560} sc={pin} f={f} />
        <Label x={540} y={1340 - 120} t="Стой здесь" sc={no} col="#ffd166" fs={70} />
        <Crowd f={f} dens={0.5} front />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 4. охрана: громкая связь, выходы ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const spk = pop(at(T("объявят")) - 4);
  const close = interpolate(f, [at(T("перекроют")), at(T("перекроют")) + 14], [0, 1], { ...clamp });
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Mall id="a4" f={f} exitBlink={close > 0 ? 1 : 0} />
      <Svg>
        {/* дверь выхода */}
        <g transform="translate(830 420)">
          <rect width={210} height={570} rx={14} fill="#bfe6f5" stroke={INK} strokeWidth={7} />
          <rect x={104} y={0} width={4} height={570} fill={INK} />
          {/* шлагбаум-решётка закрывается */}
          <clipPath id="dclip"><rect width={210} height={570} /></clipPath>
          <g clipPath="url(#dclip)"><g transform={`translate(0 ${(1 - close) * -570})`}>
            <rect width={210} height={570} rx={14} fill="#555a66" fillOpacity={0.92} stroke={INK} strokeWidth={7} />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M 0 ${i * 90} L 210 ${i * 90 + 70}`} stroke="#ffd166" strokeWidth={14} opacity={0.8} />)}
          </g></g>
        </g>
        {/* громкоговоритель */}
        <g transform={`translate(430 470) scale(${spk})`} opacity={Math.min(1, spk * 1.6)}>
          <path d="M -50 -34 H -10 L 60 -80 V 80 L -10 34 H -50 Z" fill="#ffd166" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${90 + i * 40} ${-30 - i * 22} Q ${130 + i * 40} 0 ${90 + i * 40} ${30 + i * 22}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.4 + 0.6 * Math.max(0, Math.sin(f / 4 - i))} />)}
        </g>
        <Crowd f={f} dens={0.5} speed={0.4} />
        {/* стойка охраны */}
        <G look={GUARD} xc={640} s={0.8} emotion="calm" action="idle" speak={false} />
        <g transform="translate(440 1010)">
          <rect width={400} height={190} rx={14} fill="#6b4a3a" stroke={INK} strokeWidth={7} />
          <rect x={20} y={20} width={360} height={30} rx={8} fill="#8a6a56" />
          <text x={200} y={130} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#ffd166">ОХРАНА</text>
        </g>
        <G xc={230} s={0.85} emotion="scared" action="point" prev="idle" switchAt={at(T("Иди"))} />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 5. 112 и ждать на месте ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const ph = pop(at(T("Звони")));
  const waitP = pop(at(T("один")));
  const ring = pop(at(T("один")) - 4);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Mall id="a5" f={f} />
      <Svg>
        <Crowd f={f} dens={0.5} speed={0.5} />
        {/* телефон */}
        <g transform={`translate(540 700) scale(${ph})`} opacity={Math.min(1, ph * 1.6)}>
          <rect x={-150} y={-250} width={300} height={500} rx={46} fill="#222733" stroke={INK} strokeWidth={9} />
          <rect x={-130} y={-220} width={260} height={440} rx={30} fill="#e9fff0" />
          <text y={-80} textAnchor="middle" fontFamily={FONT} fontSize={120} fill={INK}>112</text>
          <circle cy={90} r={64} fill="#2fbf5f" stroke={INK} strokeWidth={7} />
          <path d="M -24 -22 Q -34 30 22 34 L 36 12 L 18 0 L 8 12 Q -6 6 -12 -8 L 0 -18 L -12 -38 Z" transform="translate(0 90)" fill="#fff" />
        </g>
        <Ring x={850} y={GROUND + 10} sc={ring} f={f} />
        <G look={DAD} xc={850} s={0.8} emotion="calm" action="idle" speak={false} />
        <Label x={850} y={640} t="ждёт здесь" sc={waitP} col="#ffd166" fs={56} />
        <G xc={250} s={0.85} emotion="determined" action="phone" prev="idle" switchAt={at(T("Звони"))} />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 6. концовка ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const card = pop(at(T("видео")));
  const dog = pop(at(T("собака")) - 6);
  const share = pop(at(T("Перешли")));
  const sub = pop(at(T("подпишись")));
  return (
    <Cam dur={dur} z0={1} z1={1.05} oy={900}>
      <Mall id="a6" f={f} exitOn={false} />
      <Svg>
        <Crowd f={f} dens={0.4} speed={0.4} />
        {/* карточка «следующее видео» */}
        <g transform={`translate(540 470) scale(${card})`} opacity={Math.min(1, card * 1.6)}>
          <rect x={-380} y={-200} width={760} height={400} rx={36} fill="#1f1b2e" stroke="#fff" strokeWidth={8} />
          <text y={-130} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#ffd166">СЛЕДУЮЩЕЕ ВИДЕО</text>
          <g transform={`translate(0 20) scale(${dog})`}>
            <ellipse cx={0} cy={30} rx={110} ry={56} fill="#c68642" stroke={INK} strokeWidth={7} />
            <circle cx={120} cy={-14} r={52} fill="#c68642" stroke={INK} strokeWidth={7} />
            <path d="M 100 -54 L 90 -100 L 128 -64 Z M 150 -56 L 168 -98 L 176 -48 Z" fill="#8a5a28" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <circle cx={136} cy={-20} r={7} fill={INK} /><ellipse cx={166} cy={-2} rx={14} ry={10} fill={INK} />
            <rect x={-80} y={70} width={26} height={60} rx={12} fill="#c68642" stroke={INK} strokeWidth={6} />
            <rect x={40} y={70} width={26} height={60} rx={12} fill="#c68642" stroke={INK} strokeWidth={6} />
            <path d="M -108 20 Q -160 -20 -150 -60" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
            <path d="M -108 20 Q -160 -20 -150 -60" stroke="#c68642" strokeWidth={8} fill="none" strokeLinecap="round" />
          </g>
        </g>
        {/* герои вместе */}
        <G xc={260} s={0.7} emotion={f > at(T("Перешли")) ? "relieved" : "calm"} action="hug" speak />
        <G look={KID} xc={430} s={0.34} ground={GROUND - 10} emotion="relieved" action="idle" speak={false} />
        <Label x={800} y={860} t="Перешли" sc={share} col="#ffd166" fs={72} />
        <g transform={`translate(800 960) scale(${share})`} opacity={Math.min(1, share * 1.6)}>
          <path d="M -90 -20 H 20 V -70 L 110 0 L 20 70 V 20 H -90 Z" fill="#ffd166" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        </g>
        {/* подписка */}
        <g transform={`translate(800 1130) scale(${sub * 0.8})`} opacity={Math.min(1, sub * 1.6)}>
          <rect x={-250} y={-60} width={500} height={120} rx={60} fill="#e5413a" stroke={INK} strokeWidth={8} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#fff">ПОДПИСАТЬСЯ</text>
        </g>
      </Svg>
    </Cam>
  );
};

export const ORDER = [S1, S2, S3, S4, S5, S6];

type Ev = { f: string; t: number; vol: number };
export const makeEvents = (TT: (i: number) => number): Ev[] => [
  { f: "warn", t: 0.0, vol: 0.55 },
  { f: "error", t: T("не"), vol: 0.5 },
  { f: "pop", t: T("наугад"), vol: 0.5 },
  { f: "footstep_concrete_000", t: TT(1) + 0.3, vol: 0.5 },
  { f: "footstep_concrete_001", t: TT(1) + 0.7, vol: 0.5 },
  { f: "pop", t: T("малыш"), vol: 0.5 },
  { f: "impactSoft_medium_000", t: T("затерялся"), vol: 0.6 },
  { f: "warn", t: T("выйти"), vol: 0.4 },
  { f: "ding", t: T("Первое"), vol: 0.45 },
  { f: "pop", t: T("места"), vol: 0.5 },
  { f: "ding", t: T("Второе"), vol: 0.45 },
  { f: "notify", t: T("объявят"), vol: 0.55 },
  { f: "impactMetal_medium_000", t: T("перекроют") + 0.15, vol: 0.6 },
  { f: "ding", t: T("Третье"), vol: 0.45 },
  { f: "click", t: T("сто"), vol: 0.5 },
  { f: "notify", t: T("двенадцать") + 0.1, vol: 0.5 },
  { f: "confirm", t: T("ждёт"), vol: 0.4 },
  { f: "pop", t: T("собака"), vol: 0.5 },
  { f: "chime", t: T("Перешли"), vol: 0.45 },
  { f: "chime", t: T("подпишись") + 0.2, vol: 0.5 },
];
