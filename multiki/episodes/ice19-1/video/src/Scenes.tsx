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

export const HUD_LABEL = "ЛЁД ТРЕЩИТ";
export const HUD_COLOR = "#7fd8ff";
export const VIG = (p: number) => `rgba(8,18,34,${p})`;
export const ANCHORS = ["Лёд", "Треск", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];

const FPS = 30;
const GROUND = 1190;

// Новый герой: пожилой рыбак, бирюзовая куртка, седая борода
const FISH: Look = { skin: "#e8b48c", skinShade: "#c48660", hair: "#d9d9de", top: "#1f9bb0", topDark: "#146a7c", pants: "#3a3f5c", beard: "#c9c9d0" };

const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground?: number; emotion?: any; action?: any; flip?: boolean; speak?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.85, ground = GROUND, emotion = "calm", action = "idle", flip, speak = true, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={FISH} x={xc - 200 * s} y={ground - 728 * s + 8} scale={s} flip={flip} speak={speak} prev={prev} switchAt={switchAt} />
);

const Progress: React.FC<{ step: number }> = ({ step }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 70, top: 352, display: "flex", gap: 14 }}>
      {[1, 2, 3, 4].map((n) => {
        const done = n < step, act = n === step;
        const sc = act ? 1 + Math.sin(f / 5) * 0.06 : 1;
        return (
          <div key={n} style={{ width: 54, height: 54, borderRadius: 27, transform: `scale(${sc})`, background: done ? "#4cd37b" : act ? "#ffd166" : "rgba(255,255,255,0.3)", border: `3px solid ${INK}`, color: INK, fontFamily: FONT, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {done ? <svg width={34} height={34} viewBox="-16 -16 32 32"><path d="M -10 0 L -3 8 L 11 -9" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : n}
          </div>
        );
      })}
    </div>
  );
};

// ---------- зимний водоём ----------
const Pine: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-h * 0.04} y={-h * 0.2} width={h * 0.08} height={h * 0.2} fill="#4a3a30" />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${-h * (0.3 - i * 0.06)} ${-h * (0.18 + i * 0.26)} L 0 ${-h * (0.52 + i * 0.26)} L ${h * (0.3 - i * 0.06)} ${-h * (0.18 + i * 0.26)} Z`} fill={i % 2 ? "#ffffff" : "#3f7d6a"} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    ))}
  </g>
);

const CRACKS = [
  "M 540 1330 L 500 1260 L 540 1200 L 470 1130 L 420 1070",
  "M 540 1330 L 600 1270 L 580 1200 L 660 1150 L 700 1090",
  "M 500 1260 L 400 1250 L 330 1200",
  "M 600 1270 L 720 1290 L 800 1250",
  "M 540 1200 L 560 1120 L 520 1050",
];

const Lake: React.FC<{ id: string; f: number; crack?: number; dusk?: number; shoreR?: boolean; snow?: boolean }> = ({ id, f, crack = 0, dusk = 0, shoreR = true, snow = true }) => {
  const s1 = dusk ? "#5a6a9a" : "#a9d6ee";
  const s2 = dusk ? "#f0a878" : "#eaf7ff";
  return (
    <Svg>
      <defs>
        <linearGradient id={id + "s"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s1} /><stop offset="1" stopColor={s2} /></linearGradient>
        <linearGradient id={id + "i"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dusk ? "#7f93bd" : "#cdeefc"} /><stop offset="1" stopColor={dusk ? "#4e5f8a" : "#8fcbe6"} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}s)`} />
      <circle cx={230} cy={520} r={80} fill={dusk ? "#ffb066" : "#fffbe0"} opacity={0.85} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Pine key={i} x={90 + i * 190} y={930} h={380 + (i % 3) * 70} />)}
      <rect y={930} width={W} height={H - 930} fill={`url(#${id}i)`} />
      <path d={`M 0 930 H ${W}`} stroke="#fff" strokeWidth={10} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${120 + i * 330} ${1020 + i * 90} q 90 -26 190 0`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.5} strokeLinecap="round" />)}
      {shoreR && (
        <g>
          <path d={`M 840 ${H} L 900 1060 Q 1000 1020 ${W + 20} 1030 L ${W + 20} ${H} Z`} fill="#f7fbff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <Pine x={990} y={1060} h={360} />
        </g>
      )}
      {CRACKS.map((d, i) => {
        const p = Math.max(0, Math.min(1, crack * 1.4 - i * 0.18));
        return (
          <g key={i}>
            <path d={d} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} stroke="#ffffff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
      {snow && [...Array(14)].map((_, i) => <circle key={i} cx={(i * 211 + f * (1 + (i % 3) * 0.5)) % W} cy={(i * 137 + f * (2 + (i % 4))) % 900} r={5 + (i % 3) * 2} fill="#fff" opacity={0.8} />)}
    </Svg>
  );
};

const No: React.FC<{ x: number; y: number; r: number; sc: number }> = ({ x, y, r, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#ff4d4d" fillOpacity={0.2} stroke={INK} strokeWidth={r * 0.2} />
    <circle r={r} fill="none" stroke="#ff4d4d" strokeWidth={r * 0.12} />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke="#ff4d4d" strokeWidth={r * 0.12} strokeLinecap="round" />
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
const Foot: React.FC<{ x: number; y: number; op: number }> = ({ x, y, op }) => (
  <ellipse cx={x} cy={y} rx={34} ry={14} fill="#6f9fb8" stroke={INK} strokeWidth={4} opacity={op} />
);

// ---------- 1. ХУК ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const crackF = at(T("затрещал"));
  const stopF = at(T("не"));
  const walking = f < stopF + 4;
  const no = pop(stopF);
  const hx = interpolate(f, [0, stopF + 4], [180, 470], { ...clamp });
  const cr = interpolate(f, [crackF, crackF + 40], [0, 1], { ...clamp });
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={900}>
      <Lake id="a1" f={f} crack={cr} />
      <Svg>
        <No x={620} y={720} r={230} sc={no} />
        <Label x={540} y={430} t="ТРЕСК!" sc={pop(crackF)} col="#7fd8ff" fs={110} />
        <G xc={hx} s={0.9} emotion={walking ? "calm" : "scared"} action={walking ? "march" : "idle"} prev="march" switchAt={stopF + 4} />
      </Svg>
    </Cam>
  );
};

// ---------- 2. причина: тонкий лёд, под ним вода ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(at(T("держит")) - 10);
  const b = pop(at(T("сильнее")) - 14);
  const w = pop(at(T("ледяная")));
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Lake id="a2" f={f} crack={1} />
      <Svg>
        <Label x={540} y={520} t="ЛЁД НЕ ДЕРЖИТ" sc={a} col="#fff" fs={84} />
        <g transform={`translate(840 760) scale(${b})`} opacity={Math.min(1, b * 1.6)}>
          <circle r={120} fill="#e5413a" fillOpacity={0.25} stroke={INK} strokeWidth={8} />
          {[-1, 1].map((k) => <path key={k} d={`M ${k * 30 - 30} -50 l 18 40 l -18 40`} stroke="#ff4d4d" strokeWidth={12} fill="none" strokeLinecap="round" />)}
          <text y={160} textAnchor="middle" fontFamily={FONT} fontSize={50} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke">БЕГ</text>
        </g>
        {/* вода под льдом */}
        <g transform={`translate(540 1700) scale(${w})`} opacity={Math.min(1, w * 1.6)}>
          <rect x={-190} y={-60} width={380} height={140} rx={30} fill="#1d5f8f" stroke={INK} strokeWidth={8} />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${-150 + i * 100} ${Math.sin(f / 6 + i) * 6} q 25 -22 50 0`} stroke="#8fd4ff" strokeWidth={8} fill="none" strokeLinecap="round" />)}
          <text y={-90} textAnchor="middle" fontFamily={FONT} fontSize={46} fill="#8fd4ff" stroke={INK} strokeWidth={12} paintOrder="stroke">ВОДА ПОД ЛЬДОМ</text>
        </g>
        <G xc={540} s={0.82} emotion={f < 20 ? "calm" : "scared"} action="idle" />
      </Svg>
    </Cam>
  );
};

// ---------- 3. Замри ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const st = pop(at(T("замри")) - 3);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Lake id="a3" f={f} crack={1} />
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

// ---------- 4. назад по своим следам ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const lab = pop(at(T("следам")) - 6);
  const t0 = at(T("иди"));
  const hx = interpolate(f, [t0, t0 + 110], [260, 600], { ...clamp });
  const prints = [0, 1, 2, 3, 4, 5, 6].map((i) => 220 + i * 62);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Lake id="a4" f={f} crack={1} />
      <Svg>
        {prints.map((x, i) => <Foot key={i} x={x} y={1215 + (i % 2) * 18} op={1} />)}
        <Label x={420} y={560} t="ПО СВОИМ СЛЕДАМ" sc={lab} col="#ffd166" fs={64} />
        <Arrow x={760} y={730} rot={0} sc={lab} />
        <G xc={hx} s={0.82} emotion="determined" action="march" />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- полынья ----------
const Hole: React.FC<{ x: number; y: number; f: number; sc?: number }> = ({ x, y, f, sc = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <ellipse rx={250} ry={62} fill="#fff" stroke={INK} strokeWidth={8} />
    <ellipse rx={220} ry={44} fill="#1d5f8f" />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${-120 + i * 90} ${Math.sin(f / 5 + i) * 4} q 22 -14 44 0`} stroke="#8fd4ff" strokeWidth={6} fill="none" strokeLinecap="round" />)}
  </g>
);

// ---------- 5. провалился: руки на кромку ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(at(T("раскинь")));
  const c = pop(at(T("выползай")));
  const hx = 540;
  const gy = 1290;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Lake id="a5" f={f} crack={1} />
      <Svg>
        <defs>
          <clipPath id="above"><rect x={0} y={0} width={W} height={gy - 120} /></clipPath>
        </defs>
        <Hole x={hx} y={gy - 100} f={f} />
        <g clipPath="url(#above)">
          <G xc={hx} s={0.82} ground={gy + 150} emotion="scared" action="panic" />
        </g>
        <path d={`M ${hx - 250} ${gy - 100} Q ${hx} ${gy - 20} ${hx + 250} ${gy - 100} L ${hx + 250} ${gy + 40} L ${hx - 250} ${gy + 40} Z`} fill="#1d5f8f" opacity={0.0} />
        <ellipse cx={hx} cy={gy - 80} rx={218} ry={30} fill="#1d5f8f" opacity={0.85} />
        <Arrow x={190} y={940} rot={180} sc={a} />
        <Arrow x={890} y={940} rot={0} sc={a} />
        <Label x={540} y={520} t="РУКИ НА ЛЁД" sc={a} col="#fff" fs={80} />
        <Label x={540} y={640} t="ВЫПОЛЗАЙ ГРУДЬЮ" sc={c} col="#ffd166" fs={56} />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 6. помочь другому: ползком, палка, 112 ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const crawl = interpolate(f, [at(T("ползи")), at(T("подай"))], [100, 360], { ...clamp });
  const stick = pop(at(T("палку")));
  const num = pop(at(T("сто")));
  const gy = 1250;
  const wob = Math.sin(f / 5) * 4;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Lake id="a6" f={f} crack={1} shoreR={false} />
      <Svg>
        <Hole x={800} y={gy - 40} f={f} sc={0.85} />
        {/* пострадавший в полынье */}
        <g transform={`translate(800 ${gy - 90 + wob})`}>
          <circle r={50} fill="#efc09a" stroke={INK} strokeWidth={5} />
          <path d="M -50 -8 Q 0 -70 50 -8 Q 0 -34 -50 -8 Z" fill="#6a6e78" stroke={INK} strokeWidth={4} />
          <circle cx={-16} cy={0} r={6} fill={INK} />
          <circle cx={16} cy={0} r={6} fill={INK} />
          <path d="M -12 22 Q 0 14 12 22" stroke={INK} strokeWidth={4} fill="none" />
          <path d="M -80 30 L -50 -60" stroke="#efc09a" strokeWidth={22} strokeLinecap="round" />
          <path d="M 80 30 L 56 -70" stroke="#efc09a" strokeWidth={22} strokeLinecap="round" />
        </g>
        <ellipse cx={800} cy={gy - 50} rx={190} ry={26} fill="#1d5f8f" opacity={0.85} />
        {/* спасатель лёжа */}
        <g transform={`translate(${crawl} 0)`}>
          <g transform={`rotate(-90 ${200} ${gy - 120})`}>
            <G xc={200} s={0.55} ground={gy + 40} emotion="determined" action="idle" />
          </g>
          {stick > 0 && <line x1={150} y1={gy - 110} x2={150 + 340 * stick} y2={gy - 112} stroke="#8a6038" strokeWidth={16} strokeLinecap="round" />}
        </g>
        <g transform={`translate(340 640) scale(${num})`} opacity={Math.min(1, num * 1.6)}>
          <rect x={-250} y={-90} width={500} height={180} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-6} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={INK}>ЗВОНИ</text>
          <text y={64} textAnchor="middle" fontFamily={FONT} fontSize={86} fill={INK}>112</text>
        </g>
        <Label x={760} y={560} t="ПОЛЗИ" sc={pop(at(T("ползи")))} col="#ffd166" fs={72} />
      </Svg>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 7. следующее видео: гроза в открытом поле ----------
export const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  const flash = f % 46 < 3 ? 0.5 : 0;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2f4a" /><stop offset="1" stopColor="#6d7aa0" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g7)" />
        {[0, 1, 2].map((i) => <ellipse key={i} cx={220 + i * 320 + Math.sin(f / 30 + i) * 30} cy={760 + (i % 2) * 70} rx={300} ry={90} fill="#3b4060" stroke={INK} strokeWidth={5} />)}
        <path d="M 640 840 L 590 1000 L 650 1000 L 570 1180 L 700 990 L 640 990 L 690 840 Z" fill="#ffe36b" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={f % 46 < 14 ? 1 : 0.15} />
        <rect y={1200} width={W} height={H - 1200} fill="#4f7a3e" />
        <path d="M 0 1200 Q 540 1150 1080 1200 L 1080 1240 L 0 1240 Z" fill="#5f8f4a" />
        <G xc={540} s={0.7} ground={1400} emotion="scared" action="idle" speak={false} />
        <rect width={W} height={H} fill="#fff" opacity={flash} />
        <g transform={`translate(540 290) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 430) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={80} fill="#ffd166" stroke={INK} strokeWidth={20} paintOrder="stroke">ГРОЗА В ПОЛЕ</text>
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
      <Lake id="a8" f={f} crack={0} dusk={1} snow={false} shoreR={false} />
      <Svg>
        <g transform={`translate(540 420) scale(${0.6 + a * 0.4})`}>
          <rect x={-450} y={-130} width={900} height={280} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-20} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>ПЕРЕШЛИ РЫБАКУ</text>
          <text y={80} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={INK}>И ТОМУ, КТО ХОДИТ ПО ЛЬДУ</text>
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
  for (let i = 0; i < 4; i++) steps.push({ f: `footstep_snow_00${i % 4}`, t: 0.2 + i * 0.4, vol: 0.7 });
  for (let i = 0; i < 3; i++) steps.push({ f: `footstep_snow_00${i % 4}`, t: T("иди") + 0.2 + i * 0.8, vol: 0.5 });
  return [
    ...steps,
    { f: "impactGlass_heavy_000", t: T("затрещал"), vol: 0.6 },
    { f: "crack", t: T("затрещал") + 0.25, vol: 0.5 },
    { f: "error", t: T("не"), vol: 0.45 },
    { f: "impactGlass_light_000", t: T("треск"), vol: 0.5 },
    { f: "crumble", t: T("сильнее"), vol: 0.35 },
    { f: "slime", t: T("ледяная"), vol: 0.4 },
    { f: "impact", t: T("замри") - 0.05, vol: 0.55 },
    { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
    { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
    { f: "snap", t: T("следам"), vol: 0.45 },
    { f: "impactGlass_medium_000", t: T("провалился"), vol: 0.5 },
    { f: "impactSoft_heavy_000", t: T("провалился") + 0.15, vol: 0.7 },
    { f: "dive", t: T("раскинь"), vol: 0.3 },
    { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
    { f: "rustle", t: T("ползи"), vol: 0.5 },
    { f: "knock1", t: T("палку"), vol: 0.5 },
    { f: "click", t: T("сто"), vol: 0.5 },
    { f: "notify", t: T("двенадцать") + 0.1, vol: 0.5 },
    { f: "whoosh", t: TT(6) + 0.05, vol: 0.5 },
    { f: "riser", t: TT(6) + 0.25, vol: 0.3 },
    { f: "ding", t: T("подпишись"), vol: 0.5 },
  ];
};
