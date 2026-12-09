import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { SceneStart } from "./Hero3";
import { Figure, Look, P, Pose, blend } from "./Hero4";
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
const GY = 1190; // линия пола героев
const HS = 0.85; // масштаб героини
// перспектива: одинаковая шкала для всех фигур, зависит только от «глубины» (y)
const persp = (y: number) => (HS * (y - 640)) / (GY - 640);

const MOM: Look = { skin: "#f0c4a0", skinD: "#d29a72", hair: "#8a3d1c", top: "#e8566d", topD: "#b43650", pants: "#2f4a5c", style: "long" };
const KID: Look = { skin: "#f0c4a0", skinD: "#d29a72", hair: "#e8b84a", top: "#3aa6d8", topD: "#2477a0", pants: "#4b4f8a", style: "short" };
const DAD: Look = { skin: "#d9a67c", skinD: "#b8845c", hair: "#2a2220", top: "#4b7a4f", topD: "#325a38", pants: "#3b3f4d", style: "short" };
const GUARD: Look = { skin: "#e6b48c", skinD: "#c48e66", hair: "#1d2740", top: "#2e3b55", topD: "#1d2740", pants: "#1d2230", style: "cap", mustache: true, vest: "#f2c230" };
const PASS: Look[] = ([
  ["#7a8fb8", "#efc09a", "#3a2a22", "short"],
  ["#b88a7a", "#d9a67c", "#222222", "bun"],
  ["#8aa87a", "#f3cfae", "#6a4a2a", "short"],
  ["#a67ab8", "#c48e66", "#1b1b1b", "long"],
  ["#b8a47a", "#efc09a", "#7a5a2a", "bald"],
  ["#6a9aa8", "#d9a67c", "#3a2a22", "bun"],
  ["#c07a8c", "#f3cfae", "#9a4a22", "long"],
  ["#7a7ab8", "#c48e66", "#222222", "short"],
] as string[][]).map(([t, sk, h, st]) => ({ skin: sk, skinD: sk, hair: h, top: t, topD: t, pants: "#2f3447", style: st as any }));

const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};
const wstep = (v: number, s: number) => (v * 0.00833) / s; // скорость шага без «скольжения»

const Fig: React.FC<{ look: Look; x: number; y?: number; pose: Pose; emotion?: any; kid?: boolean; f: number; detail?: boolean; k?: number }> = ({ look, x, y = GY, pose, emotion = "calm", kid, f, detail = true, k = 1 }) => (
  <Figure look={look} x={x} y={y} s={persp(y) * k} pose={pose} emotion={emotion} kid={kid} f={f} detail={detail} />
);

// ---------- толпа: те же фигуры, тот же масштаб ----------
type Pn = { x0: number; y: number; v: number; li: number };
const MAKE = (ys: number[], vs: number[]): Pn[] => Array.from({ length: 10 }, (_, i) => ({ x0: (i * 223) % 1500, y: ys[i % ys.length], v: vs[i % vs.length] * (i % 2 ? 1 : -1), li: i % PASS.length }));
const CROWD = MAKE([1010, 1060, 1110, 1150, 1040], [2.6, 3.4, 4.6, 3.0, 5.2]);
const Crowd: React.FC<{ f: number; speed?: number; dens?: number; only?: "far" | "near" }> = ({ f, speed = 1, dens = 1, only }) => (
  <>
    {CROWD.filter((p, i) => i / CROWD.length < dens && (only === "far" ? p.y < 1080 : only === "near" ? p.y >= 1080 : true))
      .sort((a, b) => a.y - b.y)
      .map((p, i) => {
        const x = ((((p.x0 + f * p.v * speed) % 1500) + 1500) % 1500) - 200;
        const d = p.v > 0 ? 1 : -1;
        const s = persp(p.y);
        const pose = P.walk(f, d, wstep(Math.abs(p.v * speed), s), i * 7);
        return <Fig key={i} look={PASS[p.li]} x={x} y={p.y} pose={pose} f={f} detail={false} />;
      })}
  </>
);

// ---------- торговый центр ----------
const Mall: React.FC<{ id: string; f: number; pan?: number; exitOn?: boolean; exitBlink?: number }> = ({ id, f, pan = 0, exitOn = true, exitBlink = 0 }) => (
  <Svg>
    <defs>
      <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3e3d3" /><stop offset="1" stopColor="#d8c0b0" /></linearGradient>
      <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9b7ad" /><stop offset="1" stopColor="#8f7f7c" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}w)`} />
    <rect width={W} height={380} fill="#e8d6c6" />
    {[-1, 0, 1, 2, 3, 4].map((i) => <rect key={i} x={110 + i * 250 + ((-pan * 0.3) % 250)} y={300} width={170} height={26} rx={13} fill="#fffbe8" stroke={INK} strokeWidth={4} />)}
    {[-1, 0, 1, 2, 3].map((i) => {
      const k = i + 7;
      return (
        <g key={i} transform={`translate(${40 + i * 350 + ((-pan * 0.55) % 350)} 520)`}>
          <rect width={320} height={470} rx={18} fill="#9fd0e0" stroke={INK} strokeWidth={7} />
          <rect x={16} y={16} width={288} height={438} rx={10} fill={["#f4b8c8", "#ffe39a", "#b8e0b0"][k % 3]} opacity={0.85} />
          <rect x={0} y={-60} width={320} height={56} rx={10} fill={["#e8566d", "#e8a31a", "#3a9a5a"][k % 3]} stroke={INK} strokeWidth={6} />
          <circle cx={160} cy={250} r={64} fill="#fff" opacity={0.55} />
          <path d={`M ${40 + ((f * 2) % 240)} 40 l 30 0 l -60 400 l -30 0 z`} fill="#fff" opacity={0.12} />
        </g>
      );
    })}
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

// ---------- графика ----------
const Label: React.FC<{ x: number; y: number; t: string; sc: number; col?: string; fs?: number; rot?: number }> = ({ x, y, t, sc, col = "#fff", fs = 64, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <text textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={col} stroke={INK} strokeWidth={14} paintOrder="stroke" style={{ textTransform: "uppercase" }}>{t}</text>
  </g>
);
const No: React.FC<{ x: number; y: number; r: number; sc: number; shake?: number }> = ({ x, y, r, sc, shake = 0 }) => (
  <g transform={`translate(${x + shake} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#fff" fillOpacity={0.9} stroke={INK} strokeWidth={r * 0.14} />
    <circle r={r} fill="none" stroke="#ff4d4d" strokeWidth={r * 0.1} />
    <g stroke={INK} strokeWidth={r * 0.09} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx={r * 0.12} cy={-r * 0.5} r={r * 0.12} fill={INK} />
      <path d={`M ${r * 0.08} ${-r * 0.32} L ${-r * 0.06} ${r * 0.08} L ${-r * 0.36} ${r * 0.14}`} />
      <path d={`M ${-r * 0.06} ${r * 0.08} L ${r * 0.14} ${r * 0.34} L ${-r * 0.08} ${r * 0.56}`} />
      <path d={`M ${r * 0.06} ${-r * 0.26} L ${r * 0.4} ${-r * 0.12}`} />
      <path d={`M ${r * 0.04} ${-r * 0.24} L ${-r * 0.3} ${-r * 0.3}`} />
    </g>
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke="#ff4d4d" strokeWidth={r * 0.14} strokeLinecap="round" />
  </g>
);
const Balloon: React.FC<{ x: number; y: number; f: number; hx?: number; hy?: number }> = ({ x, y, f, hx = 0, hy = 0 }) => {
  const bx = x + Math.sin(f / 12) * 10, by = y + Math.sin(f / 9) * 6;
  return (
    <g>
      <path d={`M ${hx} ${hy} Q ${(hx + bx) / 2 + 6} ${(hy + by) / 2} ${bx} ${by + 40}`} stroke={INK} strokeWidth={3} fill="none" />
      <ellipse cx={bx} cy={by} rx={34} ry={42} fill="#ff4d6d" stroke={INK} strokeWidth={5} />
      <ellipse cx={bx - 11} cy={by - 14} rx={8} ry={12} fill="#fff" opacity={0.5} />
    </g>
  );
};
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
const Q: React.FC<{ x: number; y: number; sc: number; f: number; col?: string; t?: string; fs?: number }> = ({ x, y, sc, f, col = "#ffd166", t = "?", fs = 120 }) => (
  <Label x={x + Math.sin(f / 7) * 5} y={y + Math.cos(f / 6) * 6} t={t} sc={sc} col={col} fs={fs} rot={Math.sin(f / 9) * 8} />
);
const Ring: React.FC<{ x: number; y: number; sc: number; f: number; col?: string; r?: number }> = ({ x, y, sc, f, col = "#ffd166", r = 190 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <ellipse rx={r + Math.sin(f / 6) * 8} ry={r * 0.24} fill={col} fillOpacity={0.28} stroke={col} strokeWidth={9} strokeDasharray="30 18" strokeDashoffset={-f * 1.5} />
  </g>
);

// ---------- 1. ХУК ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const noF = at(T("не"));
  const no = pop(noF);
  const shake = f > noF && f < noF + 10 ? Math.sin(f * 3) * 12 * (1 - (f - noF) / 10) : 0;
  const q = pop(at(T("толпе")) + 4);
  const panic = interpolate(f, [at(T("бегай")), at(T("наугад"))], [0, 1], clamp);
  const pose = blend(P.search(f), P.panic(f), panic);
  const wf = at(T("бегай"));
  const wx = interpolate(f, [wf, wf + 26], [1350, -380], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.09} oy={900}>
      <Mall id="a1" f={f} pan={f * 1.2} />
      <Svg>
        <Crowd f={f} only="far" />
        <Crowd f={f} only="near" speed={1.2} />
        <Fig look={MOM} x={400} pose={pose} emotion={panic > 0.5 ? "scared" : "calm"} f={f} />
        <Q x={330} y={470} sc={q} f={f} />
        <Q x={520} y={400} sc={pop(at(T("толпе")) + 12)} f={f + 9} fs={90} />
        {f >= wf && f < wf + 30 && <Fig look={{ ...PASS[3], top: "#232032", topD: "#232032", pants: "#14121e", hair: "#14121e", skin: "#4a3d44", skinD: "#4a3d44" }} x={wx} y={1460} pose={P.walk(f, -1, 0.14)} f={f} detail={false} />}
        <No x={790} y={620} r={215} sc={no} shake={shake} />
      </Svg>
    </Cam>
  );
};

// ---------- 2. причина ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const lookKid = at(T("малыш"));
  const lostF = at(T("затерялся"));
  const outF = at(T("выйти"));
  const doorF = at(T("здания"));
  const turned = interpolate(f, [lookKid - 4, lookKid + 6], [0, 1], clamp);
  const shockK = interpolate(f, [lostF - 4, lostF + 6], [0, 1], clamp);
  let pose = blend(P.idle(f), { ...P.idle(f), head: -14, lookX: -0.9 }, turned);
  pose = blend(pose, P.shock(f), shockK);
  pose = { ...pose, head: pose.head + (1 - turned) * 26, lookX: pose.lookX + (1 - turned) * 1.8 };
  const kx = interpolate(f, [0, doorF + 6], [560, 960], clamp);
  const KY = 1120;
  const ks = persp(KY) * 0.62;
  const kPose = f < doorF + 10 ? P.walk(f, 1, wstep(2.7, ks)) : P.idle(f);
  const kidOp = interpolate(f, [doorF + 4, doorF + 20], [1, 0], clamp);
  const q = pop(lostF);
  const halo = pop(lookKid);
  const pan = interpolate(f, [0, dur], [0, 160], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.07} px={-pan * 0.3} oy={900}>
      <Mall id="a2" f={f} pan={pan} exitBlink={f > outF ? 1 : 0} />
      <Svg>
        <Crowd f={f} only="far" speed={0.7} />
        <g opacity={kidOp}>
          <g opacity={halo > 0 && f < lostF ? 1 : 0}>
            <ellipse cx={kx} cy={KY - 150} rx={120 + Math.sin(f / 4) * 10} ry={170} fill="#ffd166" opacity={0.2} stroke="#ffd166" strokeWidth={6} strokeDasharray="14 12" />
          </g>
          <Fig look={KID} x={kx} y={KY} kid pose={kPose} emotion="happy" f={f} />
          <Balloon x={kx + 70} y={KY - 470} f={f} hx={kx + 38} hy={KY - 190} />
        </g>
        {f > outF - 4 && f < doorF + 20 && <path d={`M ${kx + 60} ${KY - 20} L 940 ${KY - 20}`} stroke="#ff4d4d" strokeWidth={9} strokeDasharray="22 16" strokeDashoffset={-f * 2} opacity={0.9} />}
        <Crowd f={f} only="near" speed={0.9} />
        <Fig look={MOM} x={250} pose={pose} emotion={shockK > 0.5 ? "shock" : "calm"} f={f} />
        <Q x={560} y={560} sc={q} f={f} fs={160} />
        {pop(lostF) > 0 && <Label x={250} y={400} t="!" sc={pop(lostF + 3)} col="#ff6b6b" fs={150} />}
      </Svg>
    </Cam>
  );
};

// ---------- 3. карта сверху ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const slide = interpolate(f, [0, 12], [60, 0], clamp);
  const noF = at(T("не", 1));
  const lastF = at(T("последний"));
  const grow = interpolate(f, [noF, dur], [40, 330], clamp);
  const hold = pop(lastF - 6);
  const PX = 540, PY = 980;
  const arrows = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const shops = [[100, 520, 260, 200], [100, 780, 200, 260], [720, 520, 260, 220], [780, 800, 200, 240], [420, 1250, 280, 150], [100, 1220, 240, 160], [740, 1240, 240, 160]];
  const names = ["МАГАЗИН", "КАФЕ", "ОДЕЖДА", "ИГРУШКИ", "АПТЕКА", "ОБУВЬ", "КИНО"];
  return (
    <Cam dur={dur} z0={1.03} z1={1.0} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#13203a" />
        {Array.from({ length: 12 }, (_, i) => <path key={"v" + i} d={`M ${i * 100} 420 V 1500`} stroke="#27407a" strokeWidth={2} opacity={0.5} />)}
        {Array.from({ length: 12 }, (_, i) => <path key={"h" + i} d={`M 0 ${420 + i * 100} H ${W}`} stroke="#27407a" strokeWidth={2} opacity={0.5} />)}
        <g transform={`translate(0 ${slide}) translate(540 440) scale(0.78) translate(-540 -440)`}>
          <rect x={60} y={440} width={960} height={1000} rx={30} fill="#1b2d52" stroke="#6aa2ff" strokeWidth={5} />
          {shops.map(([x, y, w, h], i) => (
            <g key={i}><rect x={x} y={y} width={w} height={h} rx={16} fill="#27407a" stroke="#6aa2ff" strokeWidth={3} /><text x={x + w / 2} y={y + h / 2 + 12} textAnchor="middle" fontFamily={FONT} fontSize={32} fill="#6aa2ff" opacity={0.7}>{names[i]}</text></g>
          ))}
          <rect x={470} y={440} width={140} height={40} fill="#2fbf6a" /><text x={540} y={470} textAnchor="middle" fontFamily={FONT} fontSize={26} fill="#fff">ВЫХОД</text>
          {f > noF && <circle cx={PX} cy={PY} r={grow} fill="#ff4d4d" fillOpacity={0.12} stroke="#ff4d4d" strokeWidth={5} strokeDasharray="18 14" strokeDashoffset={-f * 2} />}
          <path d={`M ${PX} ${PY} C ${PX + 60} ${PY - 120} ${PX + 40} ${PY - 220} ${PX + 120} ${PY - 380}`} stroke="#ffd166" strokeWidth={8} fill="none" strokeDasharray="4 22" strokeLinecap="round" strokeDashoffset={-f * 1.2} />
          {f > noF && arrows.map(([dx, dy], i) => {
            const k = (f * 0.06 + i * 0.25) % 1;
            return <g key={i} opacity={0.9 * (1 - k)} transform={`translate(${PX + dx * (70 + k * 70)} ${PY + dy * (70 + k * 70)}) rotate(${Math.atan2(dy, dx) * 57.3})`}><path d="M -26 -14 L 14 0 L -26 14 Z" fill="#ff4d4d" /></g>;
          })}
          <g transform={`translate(${PX} ${PY})`}>
            <circle r={36 + Math.sin(f / 4) * 6} fill="#ffd166" opacity={0.35} />
            <circle r={22} fill="#ffd166" stroke={INK} strokeWidth={6} />
            <path d="M -9 0 L -2 8 L 11 -8" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g transform={`translate(${PX} ${PY + 100 + Math.sin(f / 8) * 4})`}>
            <circle r={44} fill="#e8566d" stroke={INK} strokeWidth={7} />
            <circle cy={-6} r={20} fill="#f0c4a0" stroke={INK} strokeWidth={5} />
            <text y={80} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="#fff">Я</text>
          </g>
        </g>
        <Label x={640} y={410} t="Стой здесь" sc={pop(2)} col="#ffd166" fs={76} />
        <Label x={540} y={1560 + 20 * (1 - hold)} t="Тут видела в последний раз" sc={hold} col="#fff" fs={50} />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 4. охрана ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const goF = at(T("Иди"));
  const annF = at(T("объявят"));
  const closeF = at(T("перекроют"));
  const close = interpolate(f, [closeF, closeF + 16], [0, 1], clamp);
  const spk = pop(annF - 4);
  const mx = interpolate(f, [goF - 18, goF + 60], [-80, 235], clamp);
  const walking = f > goF - 18 && f < goF + 60;
  let pose = walking ? P.walk(f, 1, wstep(4.8, HS)) : P.idle(f);
  pose = blend(pose, P.point(f), interpolate(f, [annF - 4, annF + 10], [0, 1], clamp));
  const gp = blend(P.idle(f), { ...P.idle(f), aR: 55, eR: 125, head: 6 }, interpolate(f, [annF - 8, annF + 6], [0, 1], clamp));
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Mall id="a4" f={f} exitOn={false} />
      <Svg>
        <g transform="translate(790 440)">
          <rect width={230} height={600} rx={14} fill="#bfe6f5" stroke={INK} strokeWidth={7} />
          <rect x={113} y={0} width={4} height={600} fill={INK} />
          <clipPath id="dclip"><rect width={230} height={600} /></clipPath>
          <g clipPath="url(#dclip)"><g transform={`translate(0 ${(1 - close) * -600})`}>
            <rect width={230} height={600} rx={14} fill="#555a66" fillOpacity={0.95} stroke={INK} strokeWidth={7} />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M 0 ${i * 95} L 230 ${i * 95 + 75}`} stroke="#ffd166" strokeWidth={14} opacity={0.85} />)}
          </g></g>
          <rect x={20} y={-70} width={190} height={56} rx={12} fill={close > 0 && Math.floor(f / 5) % 2 ? "#ff4d4d" : "#2f9a5a"} stroke={INK} strokeWidth={6} />
          <text x={115} y={-30} textAnchor="middle" fontFamily={FONT} fontSize={36} fill="#fff">{close > 0.5 ? "ЗАКРЫТО" : "ВЫХОД"}</text>
        </g>
        <g transform={`translate(430 400) scale(${spk})`} opacity={Math.min(1, spk * 1.6)}>
          <path d="M -50 -34 H -10 L 60 -80 V 80 L -10 34 H -50 Z" fill="#ffd166" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${90 + i * 40} ${-30 - i * 22} Q ${130 + i * 40} 0 ${90 + i * 40} ${30 + i * 22}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.3 + 0.7 * Math.max(0, Math.sin(f / 3 - i))} />)}
        </g>
        <Crowd f={f} only="far" speed={0.4} />
        <Fig look={GUARD} x={600} y={1110} pose={gp} f={f} />
        <g transform="translate(430 1050)">
          <rect width={340} height={160} rx={14} fill="#6b4a3a" stroke={INK} strokeWidth={7} />
          <rect x={16} y={14} width={308} height={26} rx={8} fill="#8a6a56" />
          <text x={170} y={118} textAnchor="middle" fontFamily={FONT} fontSize={48} fill="#ffd166">ОХРАНА</text>
        </g>
        <Fig look={MOM} x={mx} pose={pose} emotion={f > annF ? "determined" : "scared"} f={f} />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 5. 112 ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const callF = at(T("Звони"));
  const d1 = at(T("сто"));
  const d2 = at(T("двенадцать"));
  const waitF = at(T("один"));
  const ph = pop(callF);
  const phoneOut = interpolate(f, [waitF - 6, waitF + 8], [0, 1], clamp);
  const digits = f >= d2 + 8 ? "112" : f >= d2 ? "11" : f >= d1 ? "1" : "";
  const tap = f >= d1 && f < d1 + 6 ? 1 : f >= d2 && f < d2 + 6 ? 1 : f >= d2 + 14 && f < d2 + 22 ? 2 : 0;
  const calling = f >= d2 + 14;
  const callPose = blend(P.idle(f), P.call(f), interpolate(f, [callF, callF + 12], [0, 1], clamp));
  const waitK = pop(waitF);
  const clk = interpolate(f, [waitF, dur], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Mall id="a5" f={f} exitOn={false} />
      <Svg>
        <Crowd f={f} only="far" speed={0.5} />
        <g transform={`translate(${760 + phoneOut * 700} 700) scale(${ph}) rotate(${Math.sin(f / 9) * 1.2})`} opacity={Math.min(1, ph * 1.6)}>
          <rect x={-170} y={-290} width={340} height={580} rx={50} fill="#222733" stroke={INK} strokeWidth={9} />
          <rect x={-148} y={-258} width={296} height={516} rx={32} fill="#eefaf2" />
          <text y={-150} textAnchor="middle" fontFamily={FONT} fontSize={110} fill={INK}>{digits || "—"}</text>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
            const cx = -90 + (i % 3) * 90, cy = -70 + Math.floor(i / 3) * 76;
            return <circle key={i} cx={cx} cy={cy} r={29} fill={tap === 1 && i === 0 ? "#ffd166" : "#fff"} stroke={INK} strokeWidth={4} />;
          })}
          <circle cy={190} r={52 + (tap === 2 ? 8 : 0) + (calling ? Math.sin(f / 3) * 4 : 0)} fill="#2fbf5f" stroke={INK} strokeWidth={7} />
          <path d="M -22 -20 Q -30 26 20 30 L 32 10 L 16 -2 L 6 10 Q -6 5 -10 -8 L 0 -16 L -10 -34 Z" transform="translate(0 190)" fill="#fff" />
          {calling && [0, 1, 2].map((i) => <circle key={i} cy={190} r={70 + ((f * 2 + i * 22) % 66)} fill="none" stroke="#2fbf5f" strokeWidth={5} opacity={0.6 - ((f * 2 + i * 22) % 66) / 120} />)}
          {tap > 0 && <g transform={`translate(${tap === 1 ? -90 : 6} ${tap === 1 ? -70 : 200})`}><circle r={26} fill="#fff" opacity={0.9} stroke={INK} strokeWidth={5} /><circle r={40 + (f % 6) * 3} fill="none" stroke="#fff" strokeWidth={4} opacity={0.5} /></g>}
        </g>
        <Ring x={800} y={GY + 6} sc={waitK} f={f} />
        <g opacity={waitK}>
          <Fig look={DAD} x={800} pose={P.wait(f)} emotion="calm" f={f} />
          <g transform="translate(940 560)">
            <circle r={54} fill="#fff" stroke={INK} strokeWidth={6} />
            <path d={`M 0 0 L 0 -34 A 34 34 0 ${clk > 0.5 ? 1 : 0} 1 ${34 * Math.sin(clk * 6.283)} ${-34 * Math.cos(clk * 6.283)} Z`} fill="#ffd166" stroke={INK} strokeWidth={3} />
          </g>
          <Label x={800} y={350} t="ждёт здесь" sc={waitK} col="#ffd166" fs={56} />
        </g>
        <Fig look={MOM} x={270} pose={callPose} emotion={f > d2 ? "determined" : "scared"} f={f} />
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
  const shareF = at(T("Перешли"));
  const share = pop(shareF);
  const sub = pop(at(T("подпишись")));
  const kx = interpolate(f, [shareF - 40, shareF - 4], [1250, 470], clamp);
  const kidRun = f < shareF - 4 && f > shareF - 40;
  const hug = interpolate(f, [shareF - 4, shareF + 10], [0, 1], clamp);
  const mp = blend(P.idle(f), { ...P.idle(f), aL: 52, eL: 110, aR: 52, eR: 110, head: 10, lean: -3 }, hug);
  const wag = Math.sin(f * 0.9) * 14;
  return (
    <Cam dur={dur} z0={1} z1={1.05} oy={900}>
      <Mall id="a6" f={f} exitOn={false} />
      <Svg>
        <Crowd f={f} only="far" speed={0.4} />
        <g transform={`translate(660 470) scale(${card * 0.72})`} opacity={Math.min(1, card * 1.6)}>
          <rect x={-380} y={-200} width={760} height={400} rx={36} fill="#1f1b2e" stroke="#fff" strokeWidth={8} />
          <text y={-130} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#ffd166">СЛЕДУЮЩЕЕ ВИДЕО</text>
          <g transform={`translate(0 30) scale(${dog})`}>
            <ellipse cx={0} cy={30} rx={110} ry={56} fill="#c68642" stroke={INK} strokeWidth={7} />
            <g transform={`rotate(${Math.sin(f / 8) * 4} 120 -14)`}>
              <circle cx={120} cy={-14} r={52} fill="#c68642" stroke={INK} strokeWidth={7} />
              <path d="M 100 -54 L 90 -100 L 128 -64 Z M 150 -56 L 168 -98 L 176 -48 Z" fill="#8a5a28" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <circle cx={136} cy={-20} r={7} fill={INK} /><ellipse cx={166} cy={-2} rx={14} ry={10} fill={INK} />
            </g>
            <rect x={-80} y={70} width={26} height={60} rx={12} fill="#c68642" stroke={INK} strokeWidth={6} />
            <rect x={40} y={70} width={26} height={60} rx={12} fill="#c68642" stroke={INK} strokeWidth={6} />
            <g transform={`rotate(${wag} -108 20)`}><path d="M -108 20 Q -160 -20 -150 -60" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" /><path d="M -108 20 Q -160 -20 -150 -60" stroke="#c68642" strokeWidth={8} fill="none" strokeLinecap="round" /></g>
          </g>
        </g>
        <Fig look={MOM} x={250} pose={mp} emotion={hug > 0.5 ? "relieved" : "calm"} f={f} />
        <Fig look={KID} x={kx} y={GY} kid pose={kidRun ? P.run(f, -1) : P.idle(f)} emotion="happy" f={f} />
        <Label x={760} y={880} t="Перешли" sc={share} col="#ffd166" fs={72} />
        <g transform={`translate(760 990) scale(${share})`} opacity={Math.min(1, share * 1.6)}>
          <path d="M -90 -20 H 20 V -70 L 110 0 L 20 70 V 20 H -90 Z" fill="#ffd166" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        </g>
        <g transform={`translate(760 1150) scale(${sub * 0.8})`} opacity={Math.min(1, sub * 1.6)}>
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
  { f: "warn", t: 0.0, vol: 0.5 },
  { f: "impactMetal_medium_000", t: T("не"), vol: 0.5 },
  { f: "pop", t: T("наугад"), vol: 0.5 },
  { f: "footstep_concrete_000", t: TT(1) + 0.3, vol: 0.4 },
  { f: "footstep_concrete_001", t: TT(1) + 0.7, vol: 0.4 },
  { f: "pop", t: T("малыш"), vol: 0.5 },
  { f: "impactSoft_medium_000", t: T("затерялся"), vol: 0.6 },
  { f: "warn", t: T("выйти"), vol: 0.4 },
  { f: "ding", t: T("Первое"), vol: 0.45 },
  { f: "pop", t: T("последний"), vol: 0.5 },
  { f: "ding", t: T("Второе"), vol: 0.45 },
  { f: "footstep_concrete_000", t: T("Иди") + 0.1, vol: 0.4 },
  { f: "footstep_concrete_001", t: T("Иди") + 0.4, vol: 0.4 },
  { f: "notify", t: T("объявят"), vol: 0.55 },
  { f: "impactMetal_medium_000", t: T("перекроют") + 0.15, vol: 0.6 },
  { f: "ding", t: T("Третье"), vol: 0.45 },
  { f: "click", t: T("сто"), vol: 0.5 },
  { f: "click", t: T("двенадцать"), vol: 0.5 },
  { f: "notify", t: T("двенадцать") + 0.7, vol: 0.5 },
  { f: "confirm", t: T("один"), vol: 0.4 },
  { f: "pop", t: T("собака"), vol: 0.5 },
  { f: "chime", t: T("Перешли"), vol: 0.45 },
  { f: "chime", t: T("подпишись") + 0.2, vol: 0.5 },
];
