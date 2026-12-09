import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
// начало слова в озвучке (сек); n — какое по счёту вхождение (с 0)
export const T = (w: string, n = 0): number => {
  const k = WS.map((x, i) => (nm(x.w) === nm(w) ? i : -1)).filter((i) => i >= 0)[n];
  if (k === undefined) throw new Error("word not found: " + w);
  return WS[k].s;
};

export const HUD_LABEL = "ЗАПАХ ГАЗА";
export const HUD_COLOR = "#7dffb0";
export const VIG = (p: number) => `rgba(8,14,10,${p})`;
export const ANCHORS = ["Включишь", "Пахнет", "Одна", "Первое", "Второе", "Третье", "Четвёртое", "Назови", "В", "Перешли"];

const FPS = 30;
const GROUND = 1190;

// новая героиня: Лида, халат, пучок
const LIDA: Look = { skin: "#f0c2a0", skinShade: "#d39a78", hair: "#9a3d2b", bun: "#9a3d2b", top: "#d7648f", topDark: "#a8416a", pants: "#4b5486" };

const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground?: number; emotion?: any; action?: any; flip?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.74, ground = GROUND, emotion = "calm", action = "idle", flip, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={LIDA} x={xc - 200 * s} y={ground - 728 * s + 8} scale={s} flip={flip} speak prev={prev} switchAt={switchAt} />
);

// ---------- общие куски ----------
const Tag: React.FC<{ x: number; y: number; t: string; sc: number; col?: string; size?: number }> = ({ x, y, t, sc, col = "#fff", size = 70 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={sc > 0.02 ? 1 : 0}>
    <text textAnchor="middle" fontFamily={FONT} fontSize={size} fill={col} stroke={INK} strokeWidth={size * 0.22} paintOrder="stroke">{t}</text>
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
          <div key={n} style={{ width: 54, height: 54, borderRadius: 27, transform: `scale(${sc})`, background: done ? "#4cd37b" : act ? "#7dffb0" : "rgba(255,255,255,0.18)", border: `3px solid ${INK}`, color: INK, fontFamily: FONT, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>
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

const Cross: React.FC<{ x: number; y: number; sc: number; r?: number }> = ({ x, y, sc, r = 70 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={sc > 0.02 ? 1 : 0}>
    <circle r={r} fill="#ff4d4d" stroke={INK} strokeWidth={8} />
    <path d={`M ${-r * 0.5} ${-r * 0.5} L ${r * 0.5} ${r * 0.5} M ${r * 0.5} ${-r * 0.5} L ${-r * 0.5} ${r * 0.5}`} stroke="#fff" strokeWidth={r * 0.22} strokeLinecap="round" />
  </g>
);

const Boom: React.FC<{ x: number; y: number; sc: number; R?: number }> = ({ x, y, sc, R = 380 }) => {
  const pts = (r: number, k: number) => Array.from({ length: 24 }).map((_, i) => {
    const a = (i / 24) * Math.PI * 2, rr = i % 2 ? r * k : r;
    return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={sc > 0.02 ? 1 : 0}>
      <polygon points={pts(R, 0.62)} fill="#ff5a36" stroke={INK} strokeWidth={10} />
      <polygon points={pts(R * 0.72, 0.62)} fill="#ffb02e" stroke={INK} strokeWidth={8} />
      <polygon points={pts(R * 0.44, 0.62)} fill="#fff1a8" stroke={INK} strokeWidth={6} />
    </g>
  );
};

// ---------- кухня ----------
const SW = { x: 640, y: 880 }; // выключатель
const VALVE = { x: 1030, y: 960 }; // кран на трубе
const BURN = { x: 280, y: 858 };

const GasCloud: React.FC<{ k: number }> = ({ k }) => {
  const f = useCurrentFrame();
  const blobs = [[160, 1080, 120], [330, 1000, 140], [520, 1100, 130], [720, 1040, 150], [900, 1090, 130], [250, 760, 150], [470, 800, 160], [700, 770, 150], [900, 800, 140], [180, 520, 140], [420, 560, 150], [650, 540, 150], [880, 580, 130], [540, 1180, 140]];
  return (
    <g>
      {blobs.map(([x, y, r], i) => {
        const v = Math.max(0, Math.min(1, k * (blobs.length + 2) - i));
        if (v <= 0) return null;
        return <circle key={i} cx={x + Math.sin(f / 21 + i) * 18} cy={y + Math.cos(f / 17 + i * 2) * 14} r={r * (0.5 + 0.5 * v)} fill="#86e08a" opacity={0.34 * v} />;
      })}
    </g>
  );
};

const Kitchen: React.FC<{ id: string; gas?: number; flame?: number; win?: number; valve?: number; knobHi?: number; lamp?: boolean; bulb?: boolean; children?: React.ReactNode }> = ({ id, gas = 0, flame = 0, win = 0, valve = 0, knobHi = 0, children }) => {
  const f = useCurrentFrame();
  const sash = win * 110;
  return (
    <Svg>
      <defs>
        <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6e2b6" /><stop offset="1" stopColor="#e6c58c" /></linearGradient>
        <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a6446" /><stop offset="1" stopColor="#523824" /></linearGradient>
      </defs>
      <rect width={W} height={GROUND} fill={`url(#${id}w)`} />
      <rect y={GROUND - 10} width={W} height={H - GROUND + 10} fill={`url(#${id}f)`} />
      <rect y={GROUND - 10} width={W} height={14} fill="#3a2718" />
      {/* плитка */}
      <rect y={820} width={W} height={330} fill="#bfe3df" opacity={0.55} />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${i * 80} 820 V 1150`} stroke="#ffffff" strokeWidth={3} opacity={0.5} />)}
      {[900, 980, 1060].map((y) => <path key={y} d={`M 0 ${y} H ${W}`} stroke="#ffffff" strokeWidth={3} opacity={0.5} />)}
      {/* лампа */}
      <path d="M 540 0 V 330" stroke={INK} strokeWidth={6} />
      <path d="M 460 400 Q 540 300 620 400 Z" fill="#ffd166" stroke={INK} strokeWidth={6} />
      {/* окно */}
      <rect x={690} y={380} width={300} height={340} rx={14} fill="#9fd2f0" stroke={INK} strokeWidth={8} />
      <rect x={700 + sash} y={390} width={140} height={320} fill="#c8e8fa" stroke={INK} strokeWidth={6} opacity={0.9} />
      <rect x={840 - (win > 0.02 ? 0 : 0)} y={390} width={140} height={320} fill="#b6def4" stroke={INK} strokeWidth={6} opacity={0.9} />
      <path d="M 840 380 V 720" stroke={INK} strokeWidth={8} />
      {/* плита */}
      <rect x={110} y={900} width={340} height={260} rx={14} fill="#d9dde6" stroke={INK} strokeWidth={7} />
      <rect x={140} y={960} width={280} height={170} rx={10} fill="#8d94a6" stroke={INK} strokeWidth={5} />
      <rect x={100} y={868} width={360} height={36} rx={10} fill="#4b4f5e" stroke={INK} strokeWidth={6} />
      <path d={`M ${BURN.x - 70} ${BURN.y} H ${BURN.x + 70}`} stroke="#222" strokeWidth={10} strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx={170 + i * 70} cy={934} r={18} fill={i === 1 && knobHi > 0.02 ? "#ffd166" : "#f2f2f6"} stroke={INK} strokeWidth={5} />
          <path d={`M ${170 + i * 70} 934 v -14`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
      {knobHi > 0.02 && <circle cx={240} cy={934} r={48 * knobHi} fill="none" stroke="#ffd166" strokeWidth={9} />}
      {/* пламя конфорки */}
      {flame > 0.02 && (
        <g transform={`translate(${BURN.x} ${BURN.y}) scale(${flame})`}>
          <path d={`M -40 0 Q -28 ${-44 - Math.sin(f / 3) * 5} -12 -10 Q 0 ${-70 - Math.sin(f / 2) * 6} 12 -10 Q 28 ${-44 - Math.sin(f / 4) * 5} 40 0 Z`} fill="#ff9d2e" stroke={INK} strokeWidth={5} />
          <path d="M -16 0 Q 0 -44 16 0 Z" fill="#6ec0ff" />
        </g>
      )}
      {/* труба */}
      <path d={`M 450 1128 H ${VALVE.x} V 760`} stroke={INK} strokeWidth={34} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M 450 1128 H ${VALVE.x} V 760`} stroke="#f2c230" strokeWidth={20} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <g transform={`translate(${VALVE.x} ${VALVE.y})`}>
        <rect x={-26} y={-26} width={52} height={52} rx={10} fill="#8d94a6" stroke={INK} strokeWidth={6} />
        <g transform={`rotate(${valve * 90})`}>
          <rect x={-50} y={-10} width={100} height={20} rx={10} fill={valve > 0.5 ? "#4cd37b" : "#ff5a4a"} stroke={INK} strokeWidth={5} />
        </g>
      </g>
      {/* выключатель */}
      <rect x={SW.x - 36} y={SW.y - 54} width={72} height={108} rx={14} fill="#fff" stroke={INK} strokeWidth={6} />
      <rect x={SW.x - 16} y={SW.y - 28} width={32} height={56} rx={8} fill="#d8dbe3" stroke={INK} strokeWidth={5} />
      <GasCloud k={gas} />
      {children}
    </Svg>
  );
};

const Spark: React.FC<{ x: number; y: number; sc: number }> = ({ x, y, sc }) => {
  const f = useCurrentFrame();
  const j = Math.sin(f * 2) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={sc > 0.02 ? 1 : 0}>
      <path d={`M -70 -40 L -20 ${-5 + j} L -40 20 L 20 ${10 - j} L 0 50 L 80 ${-20 + j}`} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M -70 -40 L -20 ${-5 + j} L -40 20 L 20 ${10 - j} L 0 50 L 80 ${-20 + j}`} fill="none" stroke="#ffe14d" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// ---------- 1. ХУК ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const tBoom = at(T("квартиру")) - 6;
  const boom = interpolate(f, [tBoom, tBoom + 14], [0, 1], { ...clamp, easing: out });
  const flash = interpolate(f, [tBoom, tBoom + 7, tBoom + 24], [0, 0.35, 0], clamp);
  const x = interpolate(f, [0, 22], [100, 380], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Kitchen id="k1">
        <Cross x={SW.x} y={SW.y - 140} sc={pop(at(T("свет")))} r={78} />
        <Boom x={540} y={760} sc={boom} R={440} />
        <G xc={x} emotion={f < tBoom ? "determined" : "shock"} action={f < 20 ? "march" : "point"} prev="march" switchAt={20} />
      </Kitchen>
      <Svg><rect width={W} height={H} fill="#fff" opacity={flash} /></Svg>
    </Cam>
  );
};

// ---------- 2. причина: конфорку задуло ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const tOut = at(T("задуло"));
  const flame = 1 - interpolate(f, [tOut - 4, tOut + 6], [0, 1], clamp);
  const gas = interpolate(f, [tOut, at(T("копится")) + 20], [0.0, 1], clamp);
  return (
    <Cam dur={dur} z0={1.04} z1={1} oy={950}>
      <Kitchen id="k2" gas={gas} flame={flame}>
        <Tag x={300} y={700} t="ГАЗ" sc={pop(at(T("газом")))} col="#7dffb0" size={110} />
        <G xc={640} emotion={f < tOut ? "calm" : "shock"} action="idle" />
      </Kitchen>
    </Cam>
  );
};

// ---------- 3. искра -> взрыв ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const tB = at(T("взрыв")) - 4;
  const flash = interpolate(f, [tB, tB + 7, tB + 26], [0, 0.35, 0], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={SW.x} oy={SW.y}>
      <Kitchen id="k3" gas={1}>
        <Spark x={SW.x} y={SW.y} sc={pop(at(T("искра")))} />
        <Boom x={SW.x - 100} y={780} sc={interpolate(f, [tB, tB + 14], [0, 1], { ...clamp, easing: out })} R={460} />
        <G xc={380} emotion="shock" action="point" />
      </Kitchen>
      <Svg><rect width={W} height={H} fill="#fff" opacity={flash} /></Svg>
    </Cam>
  );
};

// ---------- иконки запретов ----------
const Icon: React.FC<{ k: "bulb" | "bell" | "phone" | "fire"; x: number; y: number; sc: number }> = ({ k, x, y, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={sc > 0.02 ? 1 : 0}>
    <rect x={-80} y={-80} width={160} height={160} rx={30} fill="#fff" stroke={INK} strokeWidth={7} />
    {k === "bulb" && (
      <g>
        <circle cy={-14} r={34} fill="#ffe14d" stroke={INK} strokeWidth={6} />
        <rect x={-18} y={18} width={36} height={26} rx={6} fill="#aab" stroke={INK} strokeWidth={5} />
      </g>
    )}
    {k === "bell" && (
      <g>
        <path d="M -38 20 Q -38 -40 0 -44 Q 38 -40 38 20 Z" fill="#ffc83d" stroke={INK} strokeWidth={6} />
        <circle cy={32} r={9} fill={INK} />
      </g>
    )}
    {k === "phone" && (
      <g>
        <rect x={-26} y={-46} width={52} height={92} rx={10} fill="#3a4056" stroke={INK} strokeWidth={6} />
        <rect x={-18} y={-34} width={36} height={58} rx={4} fill="#8fd4ff" />
      </g>
    )}
    {k === "fire" && (
      <g>
        <path d="M 0 -52 Q 38 -10 30 20 Q 22 48 0 48 Q -22 48 -30 20 Q -34 0 -10 -24 Q -8 -8 4 -6 Q 0 -30 0 -52 Z" fill="#ff8a2e" stroke={INK} strokeWidth={6} />
      </g>
    )}
  </g>
);

// ---------- 4. Первое: ничего не включай ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const at = useAt();
  const pop = usePop();
  const items: ["bulb" | "bell" | "phone" | "fire", string, number][] = [["bulb", "свет", 190], ["bell", "звонок", 410], ["phone", "телефон", 630], ["fire", "огонь", 850]];
  return (
    <>
      <Cam dur={dur} z0={1} z1={1.04} oy={900}>
        <Kitchen id="k4" gas={1}>
          {items.map(([k, w, x]) => (
            <g key={k}>
              <Icon k={k} x={x} y={540} sc={pop(at(T(w, w === "свет" ? 1 : 0)) - 2)} />
              <Cross x={x + 50} y={600} sc={pop(at(T(w, w === "свет" ? 1 : 0)) + 9)} r={50} />
            </g>
          ))}
          <G xc={540} emotion="determined" action="idle" />
        </Kitchen>
      </Cam>
      <Progress step={1} />
    </>
  );
};

// ---------- 5. Второе: перекрой краны ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const tPipe = at(T("трубе"));
  const valve = interpolate(f, [tPipe, tPipe + 14], [0, 1], { ...clamp, easing: out });
  const knob = pop(at(T("плиты")) - 6);
  const gas = 1 - interpolate(f, [tPipe + 10, tPipe + 50], [0, 0.4], clamp);
  const x = interpolate(f, [0, 30], [420, 830], { ...clamp, easing: out });
  return (
    <>
      <Cam dur={dur} z0={1} z1={1.05} ox={780} oy={950}>
        <Kitchen id="k5" gas={gas} valve={valve} knobHi={knob}>
          <Cross x={VALVE.x - 120} y={VALVE.y - 130} sc={0} />
          <G xc={x} emotion="determined" action={f < 28 ? "march" : "press"} prev="march" switchAt={28} />
        </Kitchen>
      </Cam>
      <Progress step={2} />
    </>
  );
};

// ---------- 6. Третье: открой окно ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const win = interpolate(f, [at(T("открой")), at(T("открой")) + 20], [0, 1], { ...clamp, easing: out });
  const gas = 0.6 - interpolate(f, [at(T("окно")), at(T("окно")) + 40], [0, 0.35], clamp);
  return (
    <>
      <Cam dur={dur} z0={1} z1={1.06} ox={820} oy={600}>
        <Kitchen id="k6" gas={gas} win={win} valve={1}>
          {win > 0.1 && [0, 1, 2].map((i) => (
            <path key={i} d={`M ${760 + ((f * 7 + i * 90) % 280)} ${470 + i * 70} h 90 l -22 -18 m 22 18 l -22 18`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.85} />
          ))}
          <G xc={560} emotion="determined" action="point" />
        </Kitchen>
      </Cam>
      <Progress step={3} />
    </>
  );
};

// ---------- двор ----------
const Yard: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => (
  <Svg>
    <defs>
      <linearGradient id={id + "s"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#223a6b" /><stop offset="1" stopColor="#f3a76b" /></linearGradient>
    </defs>
    <rect width={W} height={GROUND} fill={`url(#${id}s)`} />
    {/* дом */}
    <rect x={380} y={300} width={760} height={GROUND - 290} fill="#c9b6a0" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 3 }).map((__, c) => (
      <rect key={r * 3 + c} x={430 + c * 230} y={350 + r * 190} width={130} height={130} rx={8} fill={(r + c) % 3 === 0 ? "#ffe9a8" : "#5f7fa8"} stroke={INK} strokeWidth={6} />
    )))}
    <rect x={720} y={GROUND - 250} width={200} height={250} rx={10} fill="#6a5240" stroke={INK} strokeWidth={7} />
    <rect x={700} y={GROUND - 290} width={240} height={40} fill="#8a8e9a" stroke={INK} strokeWidth={6} />
    <rect y={GROUND - 10} width={W} height={H - GROUND + 10} fill="#58606e" />
    <rect y={GROUND - 10} width={W} height={16} fill="#3a404c" />
    {children}
  </Svg>
);

// ---------- 7. Четвёртое: выйди и позвони ----------
export const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const tCall = at(T("позвони"));
  const x = interpolate(f, [0, tCall - 8], [820, 330], { ...clamp, easing: out });
  const walking = f < tCall - 8;
  return (
    <>
      <Cam dur={dur} z0={1} z1={1.05} oy={900}>
        <Yard id="y7">
          <G xc={x} emotion="determined" action={walking ? "march" : "phone"} prev="march" switchAt={tCall - 8} flip={walking} />
          <g transform={`translate(660 500)`}>
            <g transform={`scale(${pop(at(T("сто")))})`} opacity={pop(at(T("сто"))) > 0.02 ? 1 : 0}>
              <circle r={125} fill="#ffd166" stroke={INK} strokeWidth={10} />
              <text textAnchor="middle" y={38} fontFamily={FONT} fontSize={100} fill={INK}>104</text>
            </g>
          </g>
        </Yard>
      </Cam>
      <Progress step={4} />
    </>
  );
};

// ---------- 8. адрес и бригада ----------
export const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const tVan = at(T("бригаду"));
  const vx = interpolate(f, [tVan - 6, tVan + 26], [1300, 780], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.05} oy={900}>
      <Yard id="y8">
        <g transform={`translate(${vx} ${GROUND - 70})`}>
          <rect x={-190} y={-150} width={380} height={150} rx={26} fill="#e8402c" stroke={INK} strokeWidth={8} />
          <rect x={-190} y={-70} width={380} height={24} fill="#ffd166" />
          <rect x={20} y={-135} width={140} height={70} rx={10} fill="#bfe3f5" stroke={INK} strokeWidth={6} />
          <text x={-90} y={-92} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">ГАЗ</text>
          <circle cx={-110} cy={4} r={34} fill="#2b2b33" stroke={INK} strokeWidth={6} />
          <circle cx={110} cy={4} r={34} fill="#2b2b33" stroke={INK} strokeWidth={6} />
          <rect x={-40} y={-176} width={80} height={28} rx={8} fill={Math.floor(f / 6) % 2 ? "#ff3b3b" : "#4da6ff"} stroke={INK} strokeWidth={5} />
        </g>
        {/* выноска «адрес» */}
        <g transform={`translate(330 560) scale(${pop(at(T("адрес")) - 2)})`} opacity={pop(at(T("адрес"))) > 0.02 ? 1 : 0}>
          <rect x={-190} y={-70} width={380} height={130} rx={30} fill="#fff" stroke={INK} strokeWidth={8} />
          <path d="M -30 60 L 0 110 L 30 60 Z" fill="#fff" stroke={INK} strokeWidth={8} />
          <text textAnchor="middle" y={26} fontFamily={FONT} fontSize={72} fill={INK}>АДРЕС</text>
        </g>
        <G xc={330} emotion="calm" action="phone" />
      </Yard>
    </Cam>
  );
};

// ---------- 9. тизер: льёт с потолка ----------
export const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const t0 = at(T("потолка"));
  const drops = [0, 1, 2];
  return (
    <Cam dur={dur} z0={1.03} z1={1} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#b9c9d8" />
        <rect y={GROUND - 10} width={W} height={H - GROUND + 10} fill="#6b5640" />
        <rect width={W} height={330} fill="#dfe6ec" stroke={INK} strokeWidth={6} />
        <ellipse cx={540} cy={330} rx={230} ry={60} fill="#9a8a68" stroke={INK} strokeWidth={6} opacity={interpolate(f, [t0 - 10, t0 + 20], [0, 1], clamp)} />
        {drops.map((i) => {
          const p = ((f - t0 - i * 9) % 27 + 27) % 27;
          const on = f > t0 - 4;
          return on ? <path key={i} d={`M ${500 + i * 40} ${360 + p * 28} q 14 26 0 38 q -14 -12 0 -38 Z`} fill="#6ec3ff" stroke={INK} strokeWidth={4} /> : null;
        })}
        <path d="M 440 1070 H 640 L 622 1180 H 458 Z" fill="#9aa4b4" stroke={INK} strokeWidth={6} />
        <Tag x={540} y={560} t="ЛЬЁТ С ПОТОЛКА" sc={pop(t0)} col="#7fd4ff" size={92} />
        <G xc={800} emotion="scared" action="idle" />
      </Svg>
    </Cam>
  );
};

// ---------- 10. перешли + подпишись ----------
export const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const sub = pop(at(T("подпишись")) - 4);
  const fwd = pop(at(T("перешли")));
  return (
    <Cam dur={dur} z0={1} z1={1.04} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#16324a" />
        <rect y={GROUND - 10} width={W} height={H - GROUND + 10} fill="#0f2233" />
        <g transform={`translate(690 580) scale(${fwd})`} opacity={fwd > 0.02 ? 1 : 0}>
          <circle r={170} fill="#4cd37b" stroke={INK} strokeWidth={10} />
          <path d="M -90 -10 L 100 -80 L 40 90 L 8 24 Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        </g>
        <g transform={`translate(690 900) scale(${sub})`} opacity={sub > 0.02 ? 1 : 0}>
          <rect x={-250} y={-70} width={500} height={140} rx={70} fill="#ff3b3b" stroke={INK} strokeWidth={10} />
          <text textAnchor="middle" y={26} fontFamily={FONT} fontSize={56} fill="#fff">ПОДПИСАТЬСЯ</text>
        </g>
        <G xc={230} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

export const ORDER = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10] as React.FC<{ dur: number }>[];

// звуки: только из multiki/library (reel-sfx), t — секунды
export const makeEvents = (_: (i: number) => number) => {
  const E = (t: number, f: string, vol = 1) => ({ t, f, vol });
  return [
    E(T("свет") + 0.05, "click", 1),
    E(T("квартиру") - 0.12, "impact", 1.3),
    E(T("квартиру") - 0.1, "thud", 0.9),
    E(T("газом") + 0.05, "puff", 0.7),
    E(T("конфорку") + 0.7, "puff", 0.7),
    E(T("газ") + 0.1, "fan", 0.5),
    E(T("копится") - 0.2, "puff", 0.7),
    E(T("искра") + 0.02, "crack", 0.8),
    E(T("взрыв") - 0.1, "impact", 1.3),
    E(T("взрыв") - 0.08, "thud", 1),
    E(T("первое"), "pop", 0.9),
    E(T("свет", 1), "pop", 0.8),
    E(T("звонок"), "pop", 0.8),
    E(T("телефон"), "pop", 0.8),
    E(T("огонь"), "pop", 0.8),
    E(T("свет", 1) + 0.32, "click", 0.8),
    E(T("звонок") + 0.32, "click", 0.8),
    E(T("телефон") + 0.32, "click", 0.8),
    E(T("огонь") + 0.32, "click", 0.8),
    E(T("второе"), "pop", 0.9),
    E(T("плиты") - 0.05, "press", 0.9),
    E(T("трубе") + 0.05, "press", 1),
    E(T("третье"), "pop", 0.9),
    E(T("открой") + 0.05, "slide", 0.9),
    E(T("четвёртое"), "pop", 0.9),
    E(T("выйди") + 0.1, "latch", 0.9),
    E(T("сто") - 0.05, "ding", 0.9),
    E(T("адрес") - 0.05, "pop", 0.8),
    E(T("бригаду") - 0.1, "whoosh", 0.7),
    E(T("бригаду") + 0.5, "thud", 0.6),
    E(T("потолка") + 0.1, "pop", 0.8),
    E(T("перешли"), "pop", 0.9),
    E(T("подпишись"), "ding", 0.9),
  ];
};
