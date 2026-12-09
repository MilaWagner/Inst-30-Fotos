import React, { useId } from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
// начало n-го вхождения слова в озвучке (сек)
export const T = (w: string, n = 0): number => {
  const ks = WS.map((x, i) => (nm(x.w) === nm(w) ? i : -1)).filter((i) => i >= 0);
  if (ks.length <= n) throw new Error("word not found: " + w);
  return WS[ks[n]].s;
};

export const HUD_LABEL = "ТРАССА НОЧЬЮ";
export const HUD_COLOR = "#ffb347";
export const VIG = (p: number) => `rgba(4,6,18,${p})`;
export const ANCHORS = ["Не", "Заглохла", "Так", "Делай", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];
export const HUD_END = 8; // индекс сцены, с которой HUD пропадает

const FPS = 30;

const KOSTYA: Look = { skin: "#e8b48e", skinShade: "#c48862", hair: "#2b2b33", top: "#e0762f", topDark: "#b0561d", pants: "#2f3f66" };
const KOSTYA_VEST: Look = { ...KOSTYA, vest: "#c8ff3a" };
const ANYA: Look = { skin: "#f0c4a4", skinShade: "#cf9a78", hair: "#7a3b1d", top: "#7a4fb0", topDark: "#593a85", pants: "#2a2a35" };

const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground: number; look?: Look; emotion?: any; action?: any; flip?: boolean; speak?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.9, ground, look = KOSTYA, emotion = "calm", action = "idle", flip, speak = false, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground - 728 * s + 8} scale={s} flip={flip} speak={speak} prev={prev} switchAt={switchAt} />
);

const Tag: React.FC<{ x: number; y: number; t: string; sc: number; col?: string; size?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, t, sc, col = "#fff", size = 58, anchor = "middle" }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={sc > 0.02 ? 1 : 0}>
    <text textAnchor={anchor} fontFamily={FONT} fontSize={size} fill={col} stroke={INK} strokeWidth={size * 0.22} paintOrder="stroke">{t}</text>
  </g>
);

const Progress: React.FC<{ step: number }> = ({ step }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 70, top: 326, display: "flex", gap: 14 }}>
      {[1, 2, 3, 4].map((n) => {
        const done = n < step, act = n === step;
        const sc = act ? 1 + Math.sin(f / 9) * 0.04 : 1;
        return (
          <div key={n} style={{ width: 54, height: 54, borderRadius: 27, transform: `scale(${sc})`, background: done ? "#4cd37b" : act ? "#ffb347" : "rgba(255,255,255,0.18)", border: `3px solid ${INK}`, color: INK, fontFamily: FONT, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>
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

// ---------- мир: ночная трасса, вид сбоку ----------
const RAIL_Y = 985; // ограждение
const SHOULDER = 1100; // земля обочины (колёса)
const LANE = 1270; // земля полосы

const NightRoad: React.FC<{ id: string; dashShift?: number; children?: React.ReactNode; front?: React.ReactNode }> = ({ id, dashShift = 0, children, front }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id={id + "s"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050818" /><stop offset="1" stopColor="#233258" /></linearGradient>
      </defs>
      <rect width={W} height={RAIL_Y - 30} fill={`url(#${id}s)`} />
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={(i * 193) % W} cy={(i * 71) % 620 + 60} r={1.5 + (i % 3)} fill="#fff" opacity={0.35 + 0.35 * Math.abs(Math.sin(f / 20 + i))} />)}
      <circle cx={870} cy={400} r={70} fill="#f1efe0" opacity={0.92} />
      <circle cx={840} cy={382} r={70} fill="#050818" opacity={0.0} />
      <path d={`M 0 ${RAIL_Y - 30} L 0 ${RAIL_Y - 170} Q 160 ${RAIL_Y - 260} 330 ${RAIL_Y - 150} Q 520 ${RAIL_Y - 60} 700 ${RAIL_Y - 190} Q 880 ${RAIL_Y - 260} ${W} ${RAIL_Y - 120} V ${RAIL_Y - 30} Z`} fill="#0b1426" />
      <path d={`M 0 ${RAIL_Y - 30} L 0 ${RAIL_Y - 90} Q 220 ${RAIL_Y - 150} 430 ${RAIL_Y - 70} Q 700 ${RAIL_Y - 20} ${W} ${RAIL_Y - 100} V ${RAIL_Y - 30} Z`} fill="#0a1a1c" />
      <rect y={RAIL_Y - 30} width={W} height={SHOULDER - RAIL_Y + 30} fill="#0d1d20" />
      {children}
      {/* ограждение */}
      {Array.from({ length: 13 }).map((_, i) => <rect key={i} x={i * 90 - 10} y={RAIL_Y - 6} width={16} height={60} fill="#6d7886" stroke={INK} strokeWidth={3} />)}
      <rect x={-10} y={RAIL_Y - 16} width={W + 20} height={30} rx={6} fill="#a3afbd" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 13 }).map((_, i) => <rect key={i} x={i * 90 + 20} y={RAIL_Y - 12} width={28} height={22} fill="#e65a4a" opacity={0.85} />)}
      {/* обочина и дорога */}
      <rect y={RAIL_Y + 50} width={W} height={SHOULDER - RAIL_Y - 50 + 22} fill="#2a2f3a" />
      <rect y={SHOULDER + 22} width={W} height={10} fill="#e9e9ee" opacity={0.85} />
      <rect y={SHOULDER + 32} width={W} height={H} fill="#191c25" />
      {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={((i * 220 + dashShift + f * 0) % (W + 440)) - 220} y={LANE + 80} width={120} height={10} fill="#e9e9ee" opacity={0.6} />)}
      {front}
    </Svg>
  );
};

const Beam: React.FC<{ x: number; y: number; len?: number; spread?: number; op?: number }> = ({ x, y, len = 520, spread = 110, op = 0.45 }) => {
  const id = useId().replace(/:/g, "");
  return (
    <g opacity={op}>
      <defs>
        <linearGradient id={"b" + id} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff3b0" stopOpacity={0.95} /><stop offset="1" stopColor="#fff3b0" stopOpacity={0} /></linearGradient>
      </defs>
      <path d={`M ${x} ${y - 10} L ${x + len} ${y - spread} L ${x + len} ${y + spread * 0.9} L ${x} ${y + 10} Z`} fill={`url(#b${id})`} />
    </g>
  );
};

type CarProps = { x: number; y: number; s?: number; color?: string; lights?: boolean; hazard?: number; smoke?: number; flat?: boolean; driver?: any; taxi?: boolean; tilt?: number };
const Car: React.FC<CarProps> = ({ x, y, s = 1.2, color = "#cfd3dc", lights = false, hazard = 0, smoke = 0, flat = false, driver, taxi = false, tilt = 0 }) => {
  const f = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  const blink = hazard > 0 && Math.floor(f / 8) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <defs>
        <clipPath id={"w" + id}><path d="M -76 -114 L -48 -156 Q -42 -164 -26 -164 L 60 -164 Q 78 -164 86 -150 L 108 -114 Z" /></clipPath>
      </defs>
      {lights && <Beam x={184} y={-78} len={620} spread={150} op={0.5} />}
      <ellipse cx={0} cy={4} rx={200} ry={12} fill="#000" opacity={0.4} />
      <path d="M -182 -40 L -182 -82 Q -180 -100 -150 -104 L -92 -108 L -52 -160 Q -42 -172 -22 -172 L 66 -172 Q 88 -172 98 -156 L 128 -110 L 160 -102 Q 184 -98 184 -78 L 184 -40 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -76 -114 L -48 -156 Q -42 -164 -26 -164 L 60 -164 Q 78 -164 86 -150 L 108 -114 Z" fill="#1e3558" stroke={INK} strokeWidth={5} />
      {driver && (
        <g clipPath={`url(#w${id})`}>
          <rect x={-80} y={-170} width={190} height={60} fill="#1e3558" />
          <Hero emotion={driver.emotion ?? "scared"} action="idle" look={KOSTYA} x={-8 - 60} y={-128 - 42} scale={0.3} body={false} />
        </g>
      )}
      <path d="M 14 -164 V -114" stroke={INK} strokeWidth={5} />
      <path d="M -20 -104 h 22" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {taxi && (
        <g>
          <rect x={-26} y={-198} width={80} height={30} rx={8} fill="#fff6b0" stroke={INK} strokeWidth={5} />
          <text x={14} y={-175} textAnchor="middle" fontFamily={FONT} fontSize={22} fill={INK}>ТАКСИ</text>
        </g>
      )}
      <rect x={-182} y={-66} width={364} height={8} fill="#000" opacity={0.18} />
      {[-110, 112].map((cx, i) => {
        const fl = flat && i === 0;
        return (
          <g key={i}>
            <circle cx={cx} cy={-40} r={46} fill="#0d0f14" />
            {fl ? (
              <g>
                <ellipse cx={cx} cy={-22} rx={42} ry={24} fill="#161821" stroke={INK} strokeWidth={5} />
                <ellipse cx={cx} cy={-22} rx={20} ry={10} fill="#8a919e" stroke={INK} strokeWidth={4} />
              </g>
            ) : (
              <g>
                <circle cx={cx} cy={-34} r={36} fill="#161821" stroke={INK} strokeWidth={5} />
                <circle cx={cx} cy={-34} r={17} fill="#8a919e" stroke={INK} strokeWidth={4} />
              </g>
            )}
          </g>
        );
      })}
      <rect x={176} y={-92} width={12} height={22} rx={5} fill={lights ? "#fff7c2" : "#566074"} stroke={INK} strokeWidth={3} />
      <rect x={-188} y={-92} width={12} height={22} rx={5} fill={hazard > 0 || lights ? "#ff3b3b" : "#7a2a2a"} stroke={INK} strokeWidth={3} />
      {hazard > 0 && (
        <>
          <circle cx={182} cy={-84} r={blink ? 46 : 8} fill="#ffa02e" opacity={blink ? 0.55 : 0} />
          <circle cx={-182} cy={-84} r={blink ? 46 : 8} fill="#ffa02e" opacity={blink ? 0.55 : 0} />
          <rect x={174} y={-96} width={14} height={14} rx={4} fill={blink ? "#ffb347" : "#7a5a2a"} stroke={INK} strokeWidth={3} />
          <rect x={-190} y={-96} width={14} height={14} rx={4} fill={blink ? "#ffb347" : "#7a5a2a"} stroke={INK} strokeWidth={3} />
        </>
      )}
      {smoke > 0 &&
        [0, 1, 2, 3].map((i) => {
          const p = ((f * 2 + i * 34) % 136) / 136;
          return <circle key={i} cx={150 + Math.sin(f / 7 + i * 2) * 14 + p * 20} cy={-120 - p * 150} r={(18 + i * 5) * (0.6 + p)} fill="#c7ccd6" opacity={(1 - p) * 0.6 * smoke} />;
        })}
    </g>
  );
};

const Truck: React.FC<{ x: number; y: number; s?: number; lights?: boolean }> = ({ x, y, s = 1.1, lights = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {lights && <Beam x={216} y={-84} len={700} spread={190} op={0.6} />}
    <ellipse cx={-60} cy={4} rx={290} ry={12} fill="#000" opacity={0.4} />
    <rect x={-340} y={-250} width={400} height={200} rx={10} fill="#8d97a8" stroke={INK} strokeWidth={6} />
    <path d="M 70 -50 V -190 Q 70 -204 84 -204 H 150 L 214 -128 V -50 Z" fill="#c24636" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 112 -184 H 146 L 190 -132 H 112 Z" fill="#1e3558" stroke={INK} strokeWidth={5} />
    <rect x={-340} y={-60} width={560} height={14} fill="#2a2f3a" stroke={INK} strokeWidth={4} />
    {[-270, -190, 120].map((cx, i) => (
      <g key={i}>
        <circle cx={cx} cy={-38} r={40} fill="#161821" stroke={INK} strokeWidth={5} />
        <circle cx={cx} cy={-38} r={18} fill="#8a919e" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <rect x={206} y={-100} width={12} height={24} rx={5} fill={lights ? "#fff7c2" : "#566074"} stroke={INK} strokeWidth={3} />
  </g>
);

const Sign: React.FC<{ x: number; y: number; sc?: number; s?: number }> = ({ x, y, sc = 1, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc * s})`} opacity={sc > 0.02 ? 1 : 0}>
    <path d="M 0 -118 L 56 -18 H -56 Z" fill="#e63b2e" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 0 -88 L 34 -30 H -34 Z" fill="#fff" />
    <rect x={-48} y={-14} width={96} height={12} rx={4} fill="#a62b22" stroke={INK} strokeWidth={4} />
  </g>
);

const Warn: React.FC<{ x: number; y: number; sc: number }> = ({ x, y, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={sc > 0.02 ? 1 : 0}>
    <path d="M 0 -90 L 90 70 H -90 Z" fill="#ffd166" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <text y={42} textAnchor="middle" fontFamily={FONT} fontSize={90} fill={INK}>!</text>
  </g>
);

const Cross: React.FC<{ x: number; y: number; sc: number; r?: number }> = ({ x, y, sc, r = 90 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={sc > 0.02 ? 1 : 0}>
    <circle r={r} fill="#ff4d4d" stroke={INK} strokeWidth={9} />
    <path d={`M ${-r * 0.5} ${-r * 0.5} L ${r * 0.5} ${r * 0.5} M ${r * 0.5} ${-r * 0.5} L ${-r * 0.5} ${r * 0.5}`} stroke="#fff" strokeWidth={r * 0.22} strokeLinecap="round" />
  </g>
);

const Check: React.FC<{ x: number; y: number; sc: number; r?: number }> = ({ x, y, sc, r = 80 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={sc > 0.02 ? 1 : 0}>
    <circle r={r} fill="#4cd37b" stroke={INK} strokeWidth={9} />
    <path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.38} L ${r * 0.5} ${-r * 0.35}`} fill="none" stroke="#fff" strokeWidth={r * 0.2} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

// ---------- 1. ХУК: не сиди в машине ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const hit = at(T("влетят"));
  const truckX = interpolate(f, [0, hit + 10], [-900, 240], { ...clamp, easing: (t) => t * t });
  const glare = interpolate(f, [hit - 30, hit], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={1000}>
      <NightRoad id="s1" front={<Truck x={truckX} y={LANE + 30} s={1.1} />}>
        <Car x={640} y={SHOULDER} s={1.25} driver={{ emotion: f > hit - 20 ? "shock" : "scared" }} />
      </NightRoad>
      <Svg>
        <rect width={W} height={H} fill="#fff6c8" opacity={glare * 0.16} />
        <Warn x={300} y={720} sc={pop(hit - 4)} />
      </Svg>
    </Cam>
  );
};

// ---------- 2. Контекст: заглохла ночью, замечают поздно ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const carPass = interpolate(f, [at(T("замечают")) - 40, at(T("поздно")) + 10], [-760, 1500], clamp);
  const late = pop(at(T("поздно")) - 4);
  return (
    <Cam dur={dur} z0={1.04} z1={1} oy={1000}>
      <NightRoad id="s2" front={<Car x={carPass} y={LANE + 20} s={1.2} color="#7d8fb4" lights />}>
        <Car x={440} y={SHOULDER} s={1.25} smoke={1} />
        <G xc={780} s={0.62} ground={SHOULDER - 6} emotion={late > 0.2 ? "shock" : "scared"} action="idle" speak />
      </NightRoad>
      <Svg>
        <Tag x={540} y={560} t="ТЕМНО — ПОЗДНО ВИДНО" sc={late} col="#ff6b6b" size={58} />
      </Svg>
    </Cam>
  );
};

// ---------- 3. Случай: колесо, нет знака, такси ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const tHit = at(T("въехало")) + 4;
  const taxiX = interpolate(f, [at(T("не", 1)) - 20, tHit], [-520, 262], { ...clamp, easing: (t) => t * t });
  const taxiY = interpolate(f, [tHit - 36, tHit], [LANE + 20, SHOULDER], { ...clamp, easing: out });
  const bump = f >= tHit ? interpolate(f, [tHit, tHit + 14], [1, 0], clamp) : 0;
  const star = f >= tHit ? pop(tHit) : 0;
  const carX = 700 + bump * 28;
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={1000}>
      <NightRoad id="s3">
        <Car x={carX} y={SHOULDER} s={1.2} flat />
        <g transform={`translate(${520 + (1 - pop(at(T("колеса,")))) * 0} ${SHOULDER - 270})`}>
          <Tag x={0} y={0} t="СПУЩЕНО" sc={pop(at(T("спущенного")))} col="#ffd166" size={44} />
        </g>
        <Car x={taxiX + bump * 28} y={taxiY} s={1.2} color="#ffcc29" lights taxi tilt={bump * -2} />
      </NightRoad>
      <Svg>
        <Cross x={760} y={620} sc={pop(at(T("знак,")))} r={80} />
        <Tag x={760} y={760} t="БЕЗ ЗНАКА" sc={pop(at(T("знак,")))} col="#ff6b6b" size={50} />
        <g transform={`translate(440 ${SHOULDER - 160}) scale(${star})`} opacity={star > 0.02 ? 1 : 0}>
          <path d="M 0 -80 L 22 -26 L 80 -34 L 38 6 L 62 62 L 0 30 L -62 62 L -38 6 L -80 -34 L -22 -26 Z" fill="#ffd166" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        </g>
      </Svg>
    </Cam>
  );
};

// ---------- 4. Делай по порядку ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={1000}>
      <NightRoad id="s4">
        <Car x={800} y={SHOULDER} s={1.0} hazard={1} />
        <G xc={360} s={0.85} ground={SHOULDER + 6} emotion="determined" action="point" prev="idle" switchAt={0} speak />
      </NightRoad>
      <Svg>
        {[1, 2, 3, 4].map((n) => (
          <g key={n} transform={`translate(${200 + n * 130} 560) scale(${pop(6 + n * 4)})`}>
            <circle r={46} fill="#ffb347" stroke={INK} strokeWidth={7} />
            <text y={16} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={INK}>{n}</text>
          </g>
        ))}
        <Tag x={540} y={470} t="4 ШАГА" sc={pop(2)} col="#ffd166" size={70} />
      </Svg>
    </Cam>
  );
};

// ---------- 5. Первое: аварийка ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const on = at(T("аварийку.")) - 8;
  const hz = f >= on ? 1 : 0;
  const btn = pop(at(T("Включи")));
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={1000}>
      <NightRoad id="s5">
        <Car x={560} y={SHOULDER} s={1.3} hazard={hz} driver={{ emotion: "determined" }} />
      </NightRoad>
      <Svg>
        <g transform={`translate(540 620) scale(${btn})`} opacity={btn > 0.02 ? 1 : 0}>
          <rect x={-120} y={-120} width={240} height={240} rx={40} fill={hz && Math.floor(f / 8) % 2 === 0 ? "#ffb347" : "#3a3f4d"} stroke={INK} strokeWidth={9} />
          <path d="M 0 -78 L 70 50 H -70 Z" fill="none" stroke="#e63b2e" strokeWidth={16} strokeLinejoin="round" />
          <path d="M 0 -40 L 36 22 H -36 Z" fill="none" stroke="#e63b2e" strokeWidth={10} strokeLinejoin="round" />
        </g>
        <Tag x={540} y={820} t="АВАРИЙКА" sc={pop(at(T("аварийку.")) - 2)} col="#ffd166" size={78} />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 6. Второе: жилет, выйти, документы ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const vestT = at(T("жилет"));
  const outT = at(T("выйди"));
  const heroX = interpolate(f, [outT, outT + 40], [560, 340], { ...clamp, easing: out });
  const pasX = interpolate(f, [at(T("пассажиры")), at(T("пассажиры")) + 40], [620, 800], { ...clamp, easing: out });
  const showHero = f >= outT - 2;
  const vest = f >= vestT;
  const docs = pop(at(T("Документы")));
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={1000}>
      <NightRoad id="s6">
        <Car x={620} y={SHOULDER} s={1.2} hazard={1} driver={showHero ? undefined : { emotion: "determined" }} />
        {showHero && <G xc={heroX} s={0.8} ground={SHOULDER + 6} look={vest ? KOSTYA_VEST : KOSTYA} emotion="determined" action={f < outT + 40 ? "march" : "idle"} speak />}
        {f >= at(T("пассажиры")) && <G xc={pasX} s={0.62} ground={SHOULDER + 6} look={ANYA} emotion="scared" action={f < at(T("пассажиры")) + 40 ? "march" : "idle"} />}
      </NightRoad>
      <Svg>
        <Tag x={540} y={520} t="ЖИЛЕТ" sc={pop(vestT - 2)} col="#c8ff3a" size={84} />
        <Tag x={540} y={640} t="ВЫХОДИ САМ" sc={pop(outT)} col="#ffd166" size={54} />
        <g transform={`translate(780 760) scale(${docs})`} opacity={docs > 0.02 ? 1 : 0}>
          <rect x={-60} y={-80} width={120} height={160} rx={14} fill="#2a4f9e" stroke={INK} strokeWidth={7} />
          <circle cy={-20} r={26} fill="#e8d28a" stroke={INK} strokeWidth={5} />
          <rect x={-34} y={30} width={68} height={12} rx={5} fill="#e8d28a" />
        </g>
        <Tag x={780} y={900} t="ДОКУМЕНТЫ" sc={docs} col="#fff" size={40} />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 7. Третье: знак на 30 м ----------
export const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const putT = at(T("тридцати")) + 10;
  const walk = interpolate(f, [8, putT], [760, 230], { ...clamp });
  const placed = f >= putT;
  const dim = pop(at(T("тридцати")) - 6);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={1000}>
      <NightRoad id="s7">
        <Car x={880} y={SHOULDER} s={1.0} hazard={1} />
        {placed && <Sign x={walk - 10} y={SHOULDER + 6} sc={pop(putT)} s={1.2} />}
        <G xc={walk} s={0.8} ground={SHOULDER + 8} look={KOSTYA_VEST} emotion="determined" action={placed ? "point" : "march"} flip speak />
        {!placed && <Sign x={walk - 80} y={SHOULDER - 190} sc={1} s={0.5} />}
      </NightRoad>
      <Svg>
        <g opacity={dim > 0.02 ? 1 : 0}>
          <path d={`M 230 ${SHOULDER - 200} H 700`} stroke="#ffd166" strokeWidth={8} strokeLinecap="round" strokeDasharray="4 18" />
          <path d={`M 230 ${SHOULDER - 226} v 52 M 700 ${SHOULDER - 226} v 52`} stroke="#ffd166" strokeWidth={8} strokeLinecap="round" />
        </g>
        <Tag x={465} y={SHOULDER - 250} t="30 МЕТРОВ" sc={dim} col="#ffd166" size={66} />
        <Tag x={540} y={560} t="ЗНАК" sc={pop(at(T("Знак", 1)))} col="#ff6b6b" size={84} />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 8. Четвёртое: за ограждение + эвакуатор ----------
export const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const behindT = at(T("ограждение,"));
  const heroX = interpolate(f, [behindT - 20, behindT + 14], [640, 520], { ...clamp, easing: out });
  const evac = pop(at(T("эвакуатор.")) - 4);
  const passX = interpolate(f, [0, 700], [-500, 1700], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={1000}>
      <NightRoad id="s8" front={<Car x={passX} y={LANE + 20} s={1.2} color="#9a6b52" lights />}>
        <G xc={heroX} s={0.7} ground={RAIL_Y + 18} look={KOSTYA_VEST} emotion="relieved" action={f > behindT + 20 ? "phone" : "idle"} speak />
        <G xc={heroX + 130} s={0.55} ground={RAIL_Y + 18} look={ANYA} emotion="calm" action="idle" />
      </NightRoad>
      <Svg>
        <Sign x={150} y={SHOULDER + 30} sc={1} s={0.9} />
        <Car x={310} y={SHOULDER + 20} s={0.8} hazard={1} />
        <Tag x={540} y={470} t="ЗА ОГРАЖДЕНИЕМ" sc={pop(behindT - 2)} col="#4cd37b" size={64} />
        <g transform={`translate(860 640) scale(${evac})`} opacity={evac > 0.02 ? 1 : 0}>
          <rect x={-120} y={-80} width={240} height={160} rx={30} fill="#ffcc29" stroke={INK} strokeWidth={8} />
          <path d="M -50 -80 L -90 -130 H 90 L 50 -80" fill="#fff6b0" stroke={INK} strokeWidth={6} />
          <text y={30} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={INK}>ЭВАКУАТОР</text>
        </g>
      </Svg>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 9. следующее видео: пожар в ТЦ ----------
export const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="g9" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1020" /><stop offset="1" stopColor="#5a2418" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g9)" />
        <rect x={120} y={780} width={840} height={520} fill="#2a2f45" stroke={INK} strokeWidth={8} />
        <rect x={120} y={730} width={840} height={70} fill="#4a5278" stroke={INK} strokeWidth={8} />
        <text x={540} y={782} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff">ТОРГОВЫЙ ЦЕНТР</text>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={170 + i * 200} y={850} width={150} height={150} fill="#ffcf70" stroke={INK} strokeWidth={5} />)}
        {[0, 1, 2, 3].map((i) => {
          const fl = 0.8 + Math.sin(f / 3 + i) * 0.18;
          return (
            <g key={i} transform={`translate(${245 + i * 200} 1000) scale(${fl})`}>
              <path d="M -50 0 Q -70 -90 0 -150 Q 10 -90 60 -70 Q 70 -20 50 0 Z" fill="#ff7a1a" stroke={INK} strokeWidth={6} />
              <path d="M -22 0 Q -34 -50 0 -80 Q 8 -46 30 -34 Q 34 -10 22 0 Z" fill="#ffd166" />
            </g>
          );
        })}
        {[0, 1, 2].map((i) => <circle key={i} cx={300 + i * 240 + Math.sin(f / 9 + i) * 20} cy={700 - ((f * 3 + i * 70) % 260)} r={42 + i * 8} fill="#3a3340" opacity={0.6} />)}
        <g transform={`translate(540 400) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 530) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={104} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">ПОЖАР В ТЦ</text>
        </g>
      </Svg>
    </Cam>
  );
};

// ---------- 10. перешли + подпишись ----------
export const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(3);
  const b = pop(at(T("Подпишись")) - 4);
  const sh = Math.sin(f / 9) * 5;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={700}>
      <Svg>
        <defs>
          <linearGradient id="g10" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1030" /><stop offset="1" stopColor="#1d3a6a" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g10)" />
        {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={(i * 337) % W} cy={((i * 211) % 900) + 100} r={2 + (i % 3)} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 12 + i))} />)}
        <g transform={`translate(540 400) scale(${0.6 + a * 0.4})`}>
          <rect x={-440} y={-120} width={880} height={260} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-24} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>ПЕРЕШЛИ ТОМУ,</text>
          <text y={70} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>КТО ЕЗДИТ ПО ТРАССАМ</text>
        </g>
        <g transform={`translate(540 ${640 + sh}) scale(${b})`} opacity={b > 0 ? 1 : 0}>
          <rect x={-330} y={-80} width={660} height={160} rx={34} fill="#ff4d4d" stroke={INK} strokeWidth={8} />
          <text y={26} textAnchor="middle" fontFamily={FONT} fontSize={84} fill="#fff">ПОДПИШИСЬ</text>
        </g>
        <G xc={540} s={0.75} ground={1330} look={KOSTYA_VEST} emotion="relieved" action="wave" speak />
      </Svg>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10];

type Ev = { f: string; t: number; vol: number };
export const makeEvents = (TT: (i: number) => number): Ev[] => [
  { f: "braam", t: 0, vol: 0.5 },
  { f: "truck", t: 0.2, vol: 0.5 },
  { f: "chord", t: T("влетят") - 0.05, vol: 0.6 },
  { f: "pass", t: T("замечают") - 0.6, vol: 0.7 },
  { f: "ping", t: T("поздно") , vol: 0.35 },
  { f: "crunch", t: T("въехало") + 0.12, vol: 0.9 },
  { f: "deny", t: T("знак,"), vol: 0.5 },
  { f: "ping", t: TT(3) + 0.3, vol: 0.4 },
  { f: "hazard", t: T("аварийку.") - 0.25, vol: 0.7 },
  { f: "hazard", t: T("аварийку.") + 0.25, vol: 0.7 },
  { f: "ping", t: TT(5) + 0.3, vol: 0.4 },
  { f: "door", t: T("выйди") - 0.1, vol: 0.8 },
  { f: "step", t: T("выйди") + 0.25, vol: 0.5 },
  { f: "step", t: T("выйди") + 0.55, vol: 0.5 },
  { f: "pop", t: T("жилет"), vol: 0.5 },
  { f: "pop", t: T("Документы"), vol: 0.5 },
  { f: "ping", t: TT(6) + 0.3, vol: 0.4 },
  { f: "step", t: TT(6) + 0.5, vol: 0.45 },
  { f: "step", t: TT(6) + 0.85, vol: 0.45 },
  { f: "step", t: TT(6) + 1.2, vol: 0.45 },
  { f: "pop", t: T("тридцати"), vol: 0.5 },
  { f: "click", t: T("тридцати") + 0.9, vol: 0.6 },
  { f: "ping", t: TT(7) + 0.3, vol: 0.4 },
  { f: "pass", t: T("ограждение,") + 0.2, vol: 0.45 },
  { f: "pop", t: T("эвакуатор."), vol: 0.5 },
  { f: "chord", t: TT(8) + 0.1, vol: 0.45 },
  { f: "ping", t: T("Подпишись"), vol: 0.5 },
];
