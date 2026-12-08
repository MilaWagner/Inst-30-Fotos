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

export const HUD_LABEL = "ТЕРМИНАЛ ЗАКРЫТ";
export const HUD_COLOR = "#ff6b6b";
export const VIG = (p: number) => `rgba(8,8,24,${p})`;
export const ANCHORS = ["Закрыли", "Первое", "Второе", "Третье", "Четвёртое", "следующем", "Перешли"];

const FPS = 30;
const GROUND = 1120;

// герой: лысый, усы, фиолетовая куртка
const MAN: Look = { skin: "#c98f68", skinShade: "#a56f4a", hair: "#2a2118", top: "#7a4bb0", topDark: "#563478", pants: "#2c3350", bald: true, mustache: true };
// сотрудник аэропорта: жёлтый жилет, тёмная форма
const STAFF: Look = { skin: "#f0c9a0", skinShade: "#cf9f72", hair: "#3a2a20", top: "#e6b02e", topDark: "#b8861a", pants: "#1f2a4a", glasses: true };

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

// ---------- зал терминала: стена с окнами, потолок, пол ----------
const Hall: React.FC<{ id: string; dim?: number; plane?: number }> = ({ id, dim = 0, plane = 0 }) => (
  <Svg>
    <defs>
      <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#26355c" /><stop offset="1" stopColor="#3b4f80" /></linearGradient>
      <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8b93a8" /><stop offset="1" stopColor="#4a5068" /></linearGradient>
      <linearGradient id={id + "s"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f1a38" /><stop offset="1" stopColor="#32487a" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}w)`} />
    <rect y={0} width={W} height={130} fill="#1a2240" />
    {[100, 330, 560, 790].map((x) => <rect key={x} x={x} y={40} width={150} height={36} rx={18} fill="#fff6d8" opacity={0.85 - dim} />)}
    {/* большое окно с самолётом */}
    <rect x={60} y={300} width={960} height={430} fill={`url(#${id}s)`} stroke={INK} strokeWidth={7} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${60 + (i + 1) * 192} 300 V 730`} stroke={INK} strokeWidth={6} />)}
    <g transform={`translate(${300 + plane} 600)`}>
      <rect x={-170} y={-26} width={340} height={52} rx={26} fill="#e8edf5" stroke={INK} strokeWidth={5} />
      <path d="M -20 -22 L -100 -96 L -56 -96 L 36 -22 Z M -20 22 L -100 96 L -56 96 L 36 22 Z" fill="#c9d3e4" stroke={INK} strokeWidth={5} />
      <path d="M 130 -26 L 180 -64 L 160 -26 Z" fill="#c9d3e4" stroke={INK} strokeWidth={5} />
    </g>
    <rect y={730} width={W} height={20} fill="#222a4a" />
    <rect y={GROUND - 6} width={W} height={H - GROUND + 6} fill={`url(#${id}f)`} />
    {[1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 0 ${GROUND + i * 120} H ${W}`} stroke="#00000033" strokeWidth={3} />)}
    {[-3, -2, -1, 0, 1, 2, 3].map((i) => <path key={i} d={`M ${540 + i * 100} ${GROUND} L ${540 + i * 360} ${H}`} stroke="#00000022" strokeWidth={3} />)}
    <rect width={W} height={H} fill="#050a1c" opacity={dim} />
  </Svg>
);

// ---------- знаки ----------
const No: React.FC<{ x: number; y: number; r: number; sc: number }> = ({ x, y, r, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={r * 0.2} />
    <circle r={r} fill="none" stroke="#ff4d4d" strokeWidth={r * 0.12} />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke="#ff4d4d" strokeWidth={r * 0.12} strokeLinecap="round" />
  </g>
);
const Check: React.FC<{ x: number; y: number; r: number; sc: number }> = ({ x, y, r, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#4cd37b" stroke={INK} strokeWidth={r * 0.16} />
    <path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.4} L ${r * 0.5} ${-r * 0.35}`} stroke={INK} strokeWidth={r * 0.24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Tag: React.FC<{ x: number; y: number; t: string; sc: number; bg?: string; fg?: string; size?: number; w?: number }> = ({ x, y, t, sc, bg = "#4cd37b", fg = INK, size = 56, w = 560 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.7} rx={size * 0.5} fill={bg} stroke={INK} strokeWidth={7} />
    <text y={size * 0.28} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={fg}>{t}</text>
  </g>
);
const Bubble: React.FC<{ x: number; y: number; t: string; sc: number; col?: string }> = ({ x, y, t, sc, col = "#fff" }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <text textAnchor="middle" fontFamily={FONT} fontSize={84} fill={col} stroke={INK} strokeWidth={16} paintOrder="stroke" style={{ textTransform: "uppercase" }}>{t}</text>
  </g>
);
// зелёный человечек «эвакуация»
const Runner: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-70} width={140} height={140} rx={16} fill="#17a05a" stroke={INK} strokeWidth={6} />
    <circle cx={-6} cy={-36} r={11} fill="#fff" />
    <path d="M -6 -22 L 8 8 L 34 18 M 8 8 L -2 40 L -26 46 M -6 -22 L -34 -6 L -46 12 M -6 -22 L 22 -34" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 40 -30 H 62 M 40 -8 H 62" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </g>
);
// маленький человек в толпе
const Person: React.FC<{ x: number; y: number; c: string; s?: number; ph?: number }> = ({ x, y, c, s = 1, ph = 0 }) => {
  const f = useCurrentFrame();
  const j = Math.sin(f / 4 + ph) * 5;
  return (
    <g transform={`translate(${x + j} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={44} ry={12} fill="#00000033" />
      <rect x={-34} y={-150} width={68} height={150} rx={30} fill={c} stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-190} r={32} fill="#e6bf98" stroke={INK} strokeWidth={5} />
      <circle cx={-10} cy={-192} r={4} fill={INK} /><circle cx={11} cy={-192} r={4} fill={INK} />
      <path d="M -12 -176 Q 0 -184 12 -176" stroke={INK} strokeWidth={4} fill="none" />
    </g>
  );
};
const CROWD = ["#e05a5a", "#4b7bd6", "#e6a21f", "#58b36a", "#a65bd6", "#d6704b", "#3fa7b8"];

// ---------- 1. ХУК: терминал закрыли, не беги к выходу, беги сюда ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const tStart = at(T("терминал"));
  const shut = interpolate(f, [tStart, tStart + 22], [0, 1], { ...clamp, easing: out });
  const nsign = pop(at(T("выходу")));
  const arrow = pop(at(T("сюда")));
  const pulse = Math.sin(f / 4) * 14;
  const alarm = f > tStart;
  const turned = f > at(T("сюда"));
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={820}>
      <Hall id="h1" dim={alarm ? 0.35 : 0} plane={interpolate(f, [0, 90], [0, 220], clamp)} />
      <Svg>
        {/* выход справа с опускающейся решёткой */}
        <rect x={700} y={560} width={300} height={GROUND - 560} fill="#1b2340" stroke={INK} strokeWidth={7} />
        <rect x={700} y={560} width={300} height={(GROUND - 560) * shut} fill="#7b8396" stroke={INK} strokeWidth={7} />
        {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M 700 ${560 + i * 56} H 1000`} stroke="#00000044" strokeWidth={4} opacity={shut} />)}
        <rect x={730} y={480} width={240} height={64} rx={12} fill="#17a05a" stroke={INK} strokeWidth={6} />
        <text x={850} y={528} textAnchor="middle" fontFamily={FONT} fontSize={42} fill="#fff">ВЫХОД</text>
        <No x={850} y={820} r={150} sc={nsign} />
        {/* служебная дверь слева */}
        <rect x={70} y={640} width={190} height={GROUND - 640} fill="#59627a" stroke={INK} strokeWidth={7} />
        <rect x={86} y={660} width={158} height={GROUND - 690} fill="none" stroke="#ffffff55" strokeWidth={4} />
        <rect x={76} y={590} width={178} height={38} rx={8} fill="#e6b02e" stroke={INK} strokeWidth={5} />
        <text x={165} y={617} textAnchor="middle" fontFamily={FONT} fontSize={22} fill={INK}>СЛУЖЕБНАЯ</text>
        <g transform={`translate(${190 + (turned ? pulse * 0.4 : 0)} 480) scale(${arrow})`} opacity={Math.min(1, arrow * 1.6)}>
          <path d="M 120 0 H -90 M -90 0 L -30 -60 M -90 0 L -30 60" stroke={INK} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M 120 0 H -90 M -90 0 L -30 -60 M -90 0 L -30 60" stroke="#4cd37b" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
        <G xc={turned ? 480 : 520} s={0.9} emotion={turned ? "determined" : "scared"} action={turned ? "point" : "idle"} prev="idle" switchAt={at(T("сюда"))} flip={turned} />
        {alarm && <rect width={W} height={H} fill="#ff2a2a" opacity={0.06 + Math.abs(Math.sin(f / 8)) * 0.08} />}
      </Svg>
      <Progress step={0} />
    </Cam>
  );
};

// ---------- 2. служебная дверь + зелёные указатели ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const sb = pop(at(T("служебную")));
  const rn = pop(at(T("указатели")));
  const chev = Math.floor(f / 5) % 4;
  const hx = interpolate(f, [0, 40], [120, 340], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.04} z1={1} px={-8} oy={800}>
      <Hall id="h2" dim={0.3} plane={120} />
      <Svg>
        <rect x={560} y={500} width={360} height={GROUND - 500} fill="#59627a" stroke={INK} strokeWidth={8} />
        <rect x={584} y={526} width={312} height={GROUND - 552} fill="none" stroke="#ffffff55" strokeWidth={5} />
        <circle cx={620} cy={860} r={14} fill="#c9ced6" stroke={INK} strokeWidth={4} />
        <Tag x={740} y={440} t="СЛУЖЕБНАЯ ДВЕРЬ" sc={sb} bg="#e6b02e" size={40} w={480} />
        <Runner x={940} y={420} s={rn * 1.3} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${160 + i * 110} ${GROUND + 70})`} opacity={i === chev ? 1 : 0.35}>
            <path d="M -26 -30 L 14 0 L -26 30" stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M -26 -30 L 14 0 L -26 30" stroke="#4cd37b" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
        <G xc={hx} s={0.9} emotion="determined" action={f < 36 ? "march" : "point"} prev="march" switchAt={36} />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 3. держись рядом с персоналом ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const route = pop(at(T("маршрут")) - 6);
  const rx = interpolate(f, [0, 26], [160, 330], { ...clamp, easing: out });
  const dash = (f * 4) % 40;
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={820}>
      <Hall id="h3" dim={0.25} plane={60} />
      <Svg>
        <path d={`M 360 ${GROUND + 20} Q 700 ${GROUND + 120} 980 ${GROUND - 30}`} stroke="#4cd37b" strokeWidth={14} strokeDasharray="24 16" strokeDashoffset={-dash} fill="none" strokeLinecap="round" opacity={route} />
        <G xc={780} s={0.92} look={STAFF} emotion="calm" action="point" flip speak={false} />
        <G xc={rx} s={0.9} emotion="calm" action={f < 24 ? "march" : "idle"} prev="march" switchAt={24} />
        <Tag x={540} y={470} t="ЗНАЮТ МАРШРУТ" sc={route} size={50} w={600} />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 4. не лезь в толпу у закрытых дверей ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const nsign = pop(at(T("толпу")));
  const dv = pop(at(T("давка")));
  const px = [720, 790, 860, 930, 760, 830, 900, 980, 700, 880, 950, 810];
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={820}>
      <Hall id="h4" dim={0.3} plane={80} />
      <Svg>
        <rect x={640} y={560} width={400} height={GROUND - 560} fill="#7b8396" stroke={INK} strokeWidth={8} />
        {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M 640 ${560 + i * 56} H 1040`} stroke="#00000044" strokeWidth={4} />)}
        {px.map((x, i) => <Person key={i} x={x} y={GROUND + 20 + (i % 3) * 36} c={CROWD[i % CROWD.length]} s={0.8 + (i % 3) * 0.08} ph={i} />)}
        <No x={840} y={760} r={170} sc={nsign} />
        <Bubble x={560} y={500} t="ДАВКА" sc={dv} col="#ff6b6b" />
        <G xc={250} s={0.92} emotion="scared" action="idle" />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 5. эскалатор — ловушка, иди по лестнице ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const nsign = pop(at(T("ловушка")));
  const ok = pop(at(T("лестнице")));
  const hx = interpolate(f, [at(T("лестнице")) - 10, at(T("лестнице")) + 24], [200, 330], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={820}>
      <Hall id="h5" dim={0.25} plane={40} />
      <Svg>
        {/* эскалатор справа */}
        <path d={`M 560 ${GROUND} L 1040 ${GROUND - 380} V ${GROUND - 300} L 600 ${GROUND + 60} Z`} fill="#4a5068" stroke={INK} strokeWidth={7} />
        {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${580 + i * 52} ${GROUND + 20 - i * 40} l 14 -40`} stroke="#00000066" strokeWidth={6} />)}
        {[0, 1, 2, 3].map((i) => <Person key={i} x={650 + i * 90} y={GROUND - 10 - i * 80} c={CROWD[(i + 2) % CROWD.length]} s={0.55} ph={i * 2} />)}
        <No x={810} y={700} r={160} sc={nsign} />
        {/* лестница слева */}
        {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={70 + i * 36} y={GROUND - i * 34} width={160} height={34} fill="#8b93a8" stroke={INK} strokeWidth={5} />)}
        <Check x={190} y={600} r={80} sc={ok} />
        <G xc={hx} s={0.88} emotion="determined" action="march" />
      </Svg>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 6. следующее видео: заперли в квартире ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  const lock = interpolate(f, [8, 26], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Svg>
        <defs><linearGradient id="g6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2a4e" /><stop offset="1" stopColor="#1a1226" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#g6)" />
        <rect y={GROUND} width={W} height={H - GROUND} fill="#241a33" />
        <rect x={380} y={640} width={320} height={GROUND - 640} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={8} />
        <rect x={410} y={670} width={260} height={GROUND - 700} fill="none" stroke="#ffffff44" strokeWidth={5} />
        <circle cx={650} cy={900} r={16} fill="#e6b02e" stroke={INK} strokeWidth={5} />
        <g transform={`translate(540 760) scale(${lock})`} opacity={lock}>
          <path d="M -50 0 V -40 a 50 50 0 0 1 100 0 V 0" stroke={INK} strokeWidth={26} fill="none" />
          <path d="M -50 0 V -40 a 50 50 0 0 1 100 0 V 0" stroke="#c9ced6" strokeWidth={14} fill="none" />
          <rect x={-70} y={0} width={140} height={110} rx={16} fill="#e6b02e" stroke={INK} strokeWidth={7} />
        </g>
        <g transform={`translate(540 ${290}) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 ${420}) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={112} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">ЗАПЕРЛИ</text>
          <text y={120} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">В КВАРТИРЕ</text>
        </g>
        <G xc={200} s={0.75} emotion="scared" action="panic" />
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
        <defs><linearGradient id="g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10192a" /><stop offset="1" stopColor="#35295c" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#g7)" />
        {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={(i * 337) % W} cy={((i * 211) % 900) + 100} r={2 + (i % 3)} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 12 + i))} />)}
        <g transform={`translate(540 400) scale(${0.6 + a * 0.4})`}>
          <rect x={-440} y={-120} width={880} height={260} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-24} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>ПЕРЕШЛИ ТОМУ,</text>
          <text y={70} textAnchor="middle" fontFamily={FONT} fontSize={64} fill={INK}>КТО ЧАСТО ЛЕТАЕТ</text>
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
  { f: "metal", t: T("терминал"), vol: 0.5 },
  { f: "deny", t: T("выходу"), vol: 0.5 },
  { f: "chime", t: T("сюда"), vol: 0.5 },
  { f: "ding", t: TT(1) + 0.3, vol: 0.4 },
  { f: "pop", t: T("служебную"), vol: 0.5 },
  { f: "chime", t: T("указатели"), vol: 0.4 },
  { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
  { f: "chime", t: T("маршрут"), vol: 0.5 },
  { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
  { f: "deny", t: T("толпу"), vol: 0.5 },
  { f: "thud", t: T("давка"), vol: 0.5 },
  { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
  { f: "deny", t: T("ловушка"), vol: 0.5 },
  { f: "chime", t: T("лестнице"), vol: 0.5 },
  { f: "impact", t: TT(5) + 0.3, vol: 0.5 },
  { f: "whoosh", t: TT(6), vol: 0.5 },
  { f: "ding", t: T("подпишись"), vol: 0.5 },
];
