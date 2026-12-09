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

export const HUD_LABEL = "БЕШЕНСТВО";
export const HUD_COLOR = "#ff9b4a";
export const VIG = (p: number) => `rgba(24,10,20,${p})`;
export const ANCHORS = ["Укусила", "Вирус", "А", "Первое", "Второе", "Третье", "В", "Перешли"];

const FPS = 30;
const GROUND = 1190;

// Новый герой: курьер в оранжевой куртке, чёрные волосы, без очков
const COURIER: Look = { skin: "#f0c4a0", skinShade: "#cf9870", hair: "#2a2430", top: "#f08a2c", topDark: "#b25f14", pants: "#2f3a52" };

const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground?: number; emotion?: any; action?: any; flip?: boolean; speak?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.85, ground = GROUND, emotion = "calm", action = "idle", flip, speak = true, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={COURIER} x={xc - 200 * s} y={ground - 728 * s + 8} scale={s} flip={flip} speak={speak} prev={prev} switchAt={switchAt} />
);

const Progress: React.FC<{ step: number }> = ({ step }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 70, top: 352, display: "flex", gap: 14 }}>
      {[1, 2, 3].map((n) => {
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

// ---------- двор ----------
const Block: React.FC<{ x: number; w: number; h: number; c: string; seed: number; lit: boolean }> = ({ x, w, h, c, seed, lit }) => (
  <g>
    <rect x={x} y={960 - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={5} />
    {[...Array(Math.floor(h / 90))].map((_, r) =>
      [...Array(Math.floor(w / 80))].map((__, k) => (
        <rect key={r + "_" + k} x={x + 20 + k * 80} y={960 - h + 24 + r * 90} width={44} height={56} rx={6} fill={lit && (r * 7 + k * 3 + seed) % 4 === 0 ? "#ffd98a" : "#35405e"} stroke={INK} strokeWidth={3} />
      ))
    )}
  </g>
);

const Yard: React.FC<{ id: string; f: number; dusk?: number; lamp?: boolean }> = ({ id, f, dusk = 0, lamp = true }) => {
  const sk1 = dusk ? "#3c3f78" : "#f2a46e";
  const sk2 = dusk ? "#f0a070" : "#ffd9a0";
  return (
    <Svg>
      <defs>
        <linearGradient id={id + "s"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sk1} /><stop offset="1" stopColor={sk2} /></linearGradient>
        <linearGradient id={id + "a"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b5f72" /><stop offset="1" stopColor="#3f4254" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}s)`} />
      <circle cx={850} cy={560} r={90} fill="#fff1c9" opacity={0.7} />
      <Block x={-20} w={320} h={520} c="#8a93b8" seed={1} lit />
      <Block x={300} w={240} h={380} c="#a58f98" seed={2} lit />
      <Block x={540} w={300} h={560} c="#7f8bb0" seed={3} lit />
      <Block x={840} w={260} h={420} c="#9c92ac" seed={4} lit />
      {/* забор и асфальт */}
      <rect y={960} width={W} height={30} fill="#7a6a58" stroke={INK} strokeWidth={5} />
      {[...Array(14)].map((_, i) => <rect key={i} x={i * 80 + 10} y={880} width={36} height={100} fill="#a58a66" stroke={INK} strokeWidth={4} />)}
      <rect y={990} width={W} height={H - 990} fill={`url(#${id}a)`} />
      <rect y={990} width={W} height={26} fill="#8d8f9c" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 280} y={1320} width={150} height={16} rx={8} fill="#c9ccd8" opacity={0.5} />)}
      {lamp && (
        <g>
          <rect x={980} y={640} width={20} height={360} fill="#3a3a48" stroke={INK} strokeWidth={4} />
          <rect x={920} y={620} width={110} height={30} rx={12} fill="#ffe08a" stroke={INK} strokeWidth={4} />
        </g>
      )}
    </Svg>
  );
};

// ---------- собака (бродячая, мультяшная) ----------
const Dog: React.FC<{ x: number; y: number; s?: number; f: number; run?: boolean; flip?: boolean; bark?: boolean }> = ({ x, y, s = 1, f, run, flip, bark }) => {
  const p = f / 3;
  const sw = (k: number) => (run ? Math.sin(p + k) * 28 : Math.sin(f / 18 + k) * 3);
  const bob = run ? -Math.abs(Math.sin(p)) * 10 : Math.sin(f / 14) * 2;
  const tail = Math.sin(f / (run ? 2 : 6)) * (run ? 12 : 8);
  const leg = (cx: number, k: number, col: string) => (
    <g transform={`translate(${cx} -70) rotate(${sw(k)})`}>
      <rect x={-13} y={0} width={26} height={74} rx={13} fill={col} stroke={INK} strokeWidth={5} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={140} ry={16} fill="#000" opacity={0.25} />
      <g transform={`translate(0 ${bob})`}>
        {leg(-70, 0, "#8a5f38")}
        {leg(60, 2, "#8a5f38")}
        <path d={`M -112 -118 Q -170 ${-150 + tail} -150 ${-190 + tail} Q -128 ${-150 + tail} -100 -100 Z`} fill="#a87646" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={0} cy={-112} rx={122} ry={58} fill="#b98a5a" stroke={INK} strokeWidth={5} />
        <path d="M -30 -150 Q 10 -118 -30 -76 Q -70 -110 -30 -150 Z" fill="#8a5f38" opacity={0.55} />
        {leg(-40, 1, "#a87646")}
        {leg(90, 3, "#a87646")}
        {/* голова */}
        <g transform="translate(118 -158)">
          <path d="M -34 -34 L -52 -92 L 2 -52 Z" fill="#6e4a2a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <ellipse cx={0} cy={0} rx={56} ry={50} fill="#b98a5a" stroke={INK} strokeWidth={5} />
          <ellipse cx={46} cy={16} rx={44} ry={28} fill="#d7b087" stroke={INK} strokeWidth={5} />
          {bark ? (
            <>
              <path d="M 30 30 Q 70 62 96 28 Z" fill="#7a1f2e" stroke={INK} strokeWidth={4} />
              <path d="M 44 30 l 6 12 l 6 -12 M 70 30 l 6 12 l 6 -12" fill="#fff" stroke={INK} strokeWidth={3} />
            </>
          ) : (
            <path d="M 34 34 Q 66 44 92 30" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          )}
          <ellipse cx={88} cy={6} rx={13} ry={10} fill={INK} />
          <circle cx={14} cy={-8} r={9} fill="#fff" stroke={INK} strokeWidth={3} />
          <circle cx={16} cy={-8} r={5} fill={INK} />
          <path d="M -4 -26 L 30 -20" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      </g>
    </g>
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
const Virus: React.FC<{ x: number; y: number; r: number; rot: number }> = ({ x, y, r, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {[...Array(10)].map((_, i) => (
      <g key={i} transform={`rotate(${i * 36})`}>
        <line x1={0} y1={-r} x2={0} y2={-r * 1.45} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />
        <circle cx={0} cy={-r * 1.5} r={r * 0.2} fill="#7be06b" stroke={INK} strokeWidth={3} />
      </g>
    ))}
    <circle r={r} fill="#6fcf5f" stroke={INK} strokeWidth={r * 0.14} />
    <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.22} fill="#c9f5b8" opacity={0.7} />
  </g>
);

// ---------- 1. ХУК ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const biteF = at(T("Укусила")) + 14;
  const dogX = interpolate(f, [biteF, biteF + 150], [640, 1500], { ...clamp });
  const hit = f >= biteF && f < biteF + 12;
  const no = pop(at(T("жди")));
  const lab = pop(at(T("жди")));
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Yard id="a1" f={f} />
      <Svg>
        <Dog x={dogX} y={1200} s={0.95} f={f} run={f >= biteF} bark={f < biteF} />
        <g transform={`translate(380 1010)`} opacity={f > biteF ? 1 : 0}>
          <circle r={28 + (hit ? 10 : 0)} fill="#ff4d4d" stroke={INK} strokeWidth={6} />
          <text y={14} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#fff">!</text>
        </g>
        <Label x={540} y={470} t="НЕ ЖДИ ДО ЗАВТРА" sc={lab} col="#ffd166" fs={80} />
        <g opacity={no > 0 ? 1 : 0}>
          <g transform={`translate(800 700) scale(${no})`}>
            <rect x={-130} y={-120} width={260} height={240} rx={26} fill="#fff" stroke={INK} strokeWidth={8} />
            <rect x={-130} y={-120} width={260} height={70} rx={26} fill="#e5413a" stroke={INK} strokeWidth={8} />
            <text y={-64} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff">ЗАВТРА</text>
            <text y={60} textAnchor="middle" fontFamily={FONT} fontSize={110} fill={INK}>10</text>
          </g>
          <No x={800} y={700} r={190} sc={no} />
        </g>
        <G xc={360} s={0.9} emotion="scared" action="idle" />
      </Svg>
    </Cam>
  );
};

// ---------- 2. вирус в слюне; месяцами ничего не чувствуешь ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(at(T("Вирус")));
  const cal = pop(at(T("месяцами")) - 4);
  const drop = (f * 5) % 200;
  const calm = f > at(T("месяцами"));
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Yard id="a2" f={f} lamp={false} />
      <Svg>
        <Dog x={830} y={1200} s={0.7} f={f} bark />
        {calm ? null : (
          <>
            {[0, 1, 2].map((i) => (
              <g key={i} opacity={a}>
                <Virus x={860 + i * 18} y={1010 + ((drop + i * 70) % 200)} r={22 - i * 3} rot={f * 2 + i * 40} />
              </g>
            ))}
            <g transform={`translate(560 650) scale(${a})`} opacity={Math.min(1, a * 1.6)}>
              <Virus x={0} y={0} r={90} rot={f * 1.5} />
            </g>
            <Label x={540} y={430} t="ВИРУС В СЛЮНЕ" sc={a} col="#9af08a" fs={84} />
          </>
        )}
        {calm && (
          <g transform={`translate(740 650) scale(${cal})`} opacity={Math.min(1, cal * 1.6)}>
            <rect x={-250} y={-190} width={500} height={380} rx={34} fill="#fff" stroke={INK} strokeWidth={8} />
            <rect x={-250} y={-190} width={500} height={100} rx={34} fill="#4a7cd8" stroke={INK} strokeWidth={8} />
            <text y={-112} textAnchor="middle" fontFamily={FONT} fontSize={58} fill="#fff">МЕСЯЦЫ</text>
            {[...Array(12)].map((_, i) => <rect key={i} x={-200 + (i % 4) * 100} y={-60 + Math.floor(i / 4) * 66} width={70} height={50} rx={10} fill="#e3e8f4" stroke={INK} strokeWidth={4} />)}
            <text y={165} textAnchor="middle" fontFamily={FONT} fontSize={40} fill={INK}>БЕЗ СИМПТОМОВ</text>
          </g>
        )}
        <G xc={300} s={0.82} emotion={calm ? "calm" : "scared"} action="idle" />
      </Svg>
    </Cam>
  );
};

// ---------- 3. признаки — почти всегда смертельно ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(at(T("признаки")) - 4);
  const b = pop(at(T("смертельна")) - 8);
  const flash = f % 40 < 4 ? 1 : 0.75;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Yard id="a3" f={f} dusk={1} lamp={false} />
      <Svg>
        <g transform={`translate(690 700) scale(${a})`} opacity={Math.min(1, a * 1.6) * flash}>
          <path d="M 0 -230 L 240 180 L -240 180 Z" fill="#ffd166" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
          <rect x={-18} y={-110} width={36} height={170} rx={16} fill={INK} />
          <circle cy={110} r={22} fill={INK} />
        </g>
        <Label x={540} y={440} t="ПОЯВИЛИСЬ ПРИЗНАКИ" sc={a} col="#fff" fs={64} />
        <Label x={690} y={985} t="ПОЧТИ ВСЕГДА" sc={b} col="#ff6b6b" fs={66} />
        <Label x={690} y={1070} t="СМЕРТЕЛЬНО" sc={b} col="#ff6b6b" fs={66} />
        <G xc={200} s={0.62} emotion="shock" action="idle" ground={1190} />
      </Svg>
    </Cam>
  );
};

// ---------- 4. Первое: мыло 15 минут ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const lab = pop(at(T("мылом")) - 6);
  const tm = pop(at(T("пятнадцать")) - 4);
  const water = pop(at(T("Мой")));
  const prog = interpolate(f, [at(T("пятнадцать")), at(T("минут")) + 40], [0, 1], { ...clamp });
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Yard id="a4" f={f} dusk={0} lamp={false} />
      <Svg>
        {/* кран и раковина */}
        <g transform="translate(790 1030)">
          <rect x={-210} y={90} width={420} height={110} rx={30} fill="#e9eef7" stroke={INK} strokeWidth={8} />
          <rect x={-170} y={120} width={340} height={60} rx={20} fill="#a8c6e8" stroke={INK} strokeWidth={5} />
          <path d="M -120 90 V 0 Q -120 -50 -60 -50 H 20 V 10" fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" />
          <path d="M -120 90 V 0 Q -120 -50 -60 -50 H 20 V 10" fill="none" stroke="#c9d3e0" strokeWidth={20} strokeLinecap="round" />
          {water > 0.1 && [0, 1, 2, 3].map((i) => <rect key={i} x={10} y={20 + ((f * 14 + i * 22) % 70)} width={14} height={26} rx={7} fill="#6fc0ff" />)}
          <rect x={-300} y={120} width={90} height={50} rx={22} fill="#ffb3d1" stroke={INK} strokeWidth={6} />
          <text x={-255} y={156} textAnchor="middle" fontFamily={FONT} fontSize={26} fill={INK}>МЫЛО</text>
        </g>
        {/* таймер */}
        <g transform={`translate(790 680) scale(${tm})`} opacity={Math.min(1, tm * 1.6)}>
          <circle r={150} fill="#fff" stroke={INK} strokeWidth={10} />
          <circle r={118} fill="none" stroke="#e3e8f4" strokeWidth={30} />
          <circle r={118} fill="none" stroke="#4cd37b" strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - prog} transform="rotate(-90)" />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={84} fill={INK}>15</text>
          <text y={72} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={INK}>МИНУТ</text>
        </g>
        <Label x={460} y={500} t="ВОДА + МЫЛО" sc={lab} col="#ffd166" fs={74} />
        <G xc={310} s={0.82} emotion="determined" action="idle" />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 5. Второе: в тот же день в травмпункт ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const t0 = at(T("тот"));
  const lab = 0;
  const a2 = pop(at(T("даже")));
  const hx = interpolate(f, [4, at(T("травмпункт")) + 40], [170, 480], { ...clamp });
  const walking = f < at(T("пустяковая")) - 10;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Yard id="a5" f={f} dusk={0} lamp={false} />
      <Svg>
        {/* здание */}
        <g transform="translate(790 1000)">
          <rect x={-190} y={-380} width={380} height={390} fill="#f4f6fb" stroke={INK} strokeWidth={8} />
          <rect x={-190} y={-380} width={380} height={70} fill="#e5413a" stroke={INK} strokeWidth={8} />
          <text y={-326} textAnchor="middle" fontFamily={FONT} fontSize={36} fill="#fff">ТРАВМПУНКТ</text>
          <g transform="translate(0 -190)">
            <circle r={78} fill="#fff" stroke={INK} strokeWidth={7} />
            <rect x={-18} y={-52} width={36} height={104} fill="#e5413a" />
            <rect x={-52} y={-18} width={104} height={36} fill="#e5413a" />
          </g>
          <rect x={-60} y={-60} width={120} height={70} rx={8} fill="#8fcbe6" stroke={INK} strokeWidth={6} />
        </g>
        <Label x={400} y={470} t="В ТОТ ЖЕ ДЕНЬ" sc={pop(t0)} col="#ffd166" fs={66} />
        <g transform={`translate(430 555) scale(${a2})`} opacity={Math.min(1, a2 * 1.6)}>
          <rect x={-330} y={-45} width={660} height={90} rx={30} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={14} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={INK}>ДАЖЕ ЕСЛИ РАНКА МАЛЕНЬКАЯ</text>
        </g>
        <G xc={hx} s={0.82} emotion="determined" action={walking ? "march" : "idle"} prev="march" switchAt={at(T("пустяковая")) - 10} />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 6. Третье: прививки, курс до конца ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const sy = pop(at(T("прививки")) - 6);
  const lab = pop(at(T("бросай")) - 10);
  const dots = interpolate(f, [at(T("прививки")), at(T("курс")) + 20], [0, 5], { ...clamp });
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={900}>
      <Yard id="a6" f={f} dusk={1} lamp={false} />
      <Svg>
        <g transform={`translate(800 720) rotate(-35) scale(${sy})`} opacity={Math.min(1, sy * 1.6)}>
          <rect x={-170} y={-30} width={300} height={60} rx={14} fill="#f4f6fb" stroke={INK} strokeWidth={8} />
          <rect x={-150} y={-18} width={170} height={36} rx={8} fill="#6fcf5f" />
          <rect x={130} y={-10} width={90} height={20} fill="#c9d3e0" stroke={INK} strokeWidth={5} />
          <path d="M 220 0 H 300" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <rect x={-200} y={-50} width={30} height={100} rx={8} fill="#c9d3e0" stroke={INK} strokeWidth={6} />
          <rect x={-250} y={-12} width={60} height={24} rx={8} fill="#c9d3e0" stroke={INK} strokeWidth={6} />
        </g>
        <g transform="translate(700 1050)">
          {[0, 1, 2, 3, 4].map((i) => {
            const done = dots > i + 0.5;
            return (
              <g key={i} transform={`translate(${(i - 2) * 105} 0)`} opacity={sy > 0 ? 1 : 0}>
                <circle r={40} fill={done ? "#4cd37b" : "rgba(255,255,255,0.8)"} stroke={INK} strokeWidth={7} />
                {done && <path d="M -20 0 L -6 16 L 24 -16" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              </g>
            );
          })}
        </g>
        <Label x={460} y={460} t="НЕ БРОСАЙ КУРС" sc={lab} col="#ffd166" fs={80} />
        <Label x={460} y={550} t="ВРАЧ НАЗНАЧИТ ПРИВИВКИ" sc={sy} col="#fff" fs={46} />
        <G xc={280} s={0.78} emotion="relieved" action="idle" ground={1190} />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 7. следующее видео: заблокировали карту за границей ----------
export const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  const c = pop(30);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f4f8a" /><stop offset="1" stopColor="#8fc4ee" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g7)" />
        <rect y={1150} width={W} height={H - 1150} fill="#d9cfa8" />
        <path d="M 0 1150 Q 540 1110 1080 1150 L 1080 1190 L 0 1190 Z" fill="#c4b887" />
        <g transform={`translate(710 ${860 + Math.sin(f / 12) * 8}) rotate(-8)`}>
          <rect x={-250} y={-150} width={500} height={300} rx={34} fill="#3d4a7a" stroke={INK} strokeWidth={9} />
          <rect x={-250} y={-90} width={500} height={60} fill="#1b1f33" />
          <rect x={-200} y={30} width={110} height={80} rx={12} fill="#f0c860" stroke={INK} strokeWidth={5} />
          <g transform={`scale(${c})`} opacity={Math.min(1, c * 1.6)}>
            <circle r={110} fill="#ff4d4d" fillOpacity={0.35} stroke="#ff4d4d" strokeWidth={22} />
            <path d="M -70 -70 L 70 70" stroke="#ff4d4d" strokeWidth={22} strokeLinecap="round" />
          </g>
        </g>
        <G xc={240} s={0.7} ground={1190} emotion="shock" action="idle" speak={false} />
        <g transform={`translate(540 290) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 430) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={60} fill="#ffd166" stroke={INK} strokeWidth={18} paintOrder="stroke">КАРТА ЗАБЛОКИРОВАНА</text>
          <text y={80} textAnchor="middle" fontFamily={FONT} fontSize={60} fill="#ffd166" stroke={INK} strokeWidth={18} paintOrder="stroke">ЗА ГРАНИЦЕЙ</text>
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
      <Yard id="a8" f={f} dusk={1} lamp />
      <Svg>
        <g transform={`translate(540 420) scale(${0.6 + a * 0.4})`}>
          <rect x={-450} y={-130} width={900} height={280} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-20} textAnchor="middle" fontFamily={FONT} fontSize={64} fill={INK}>ПЕРЕШЛИ ТОМУ,</text>
          <text y={80} textAnchor="middle" fontFamily={FONT} fontSize={64} fill={INK}>КТО БОИТСЯ СОБАК</text>
        </g>
        <g transform={`translate(720 ${720 + sh}) scale(${b})`} opacity={b > 0 ? 1 : 0}>
          <rect x={-330} y={-80} width={660} height={160} rx={34} fill="#ff4d4d" stroke={INK} strokeWidth={8} />
          <text y={26} textAnchor="middle" fontFamily={FONT} fontSize={84} fill="#fff">ПОДПИШИСЬ</text>
        </g>
        <G xc={260} s={0.75} ground={1190} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [S1, S2, S3, S4, S5, S6, S7, S8];

type Ev = { f: string; t: number; vol: number };
export const makeEvents = (TT: (i: number) => number): Ev[] => {
  const steps: Ev[] = [];
  for (let i = 0; i < 5; i++) steps.push({ f: `footstep_concrete_00${i % 4}`, t: T("Второе") + 0.9 + i * 0.5, vol: 0.5 });
  return [
    ...steps,
    { f: "impactGeneric_light_000", t: 0.9, vol: 0.6 },
    { f: "error", t: T("жди"), vol: 0.45 },
    { f: "impact", t: T("труп") - 0.1, vol: 0.55 },
    { f: "pop", t: T("Вирус") + 0.1, vol: 0.4 },
    { f: "slime", t: T("слюне"), vol: 0.4 },
    { f: "tick", t: T("месяцами") + 0.1, vol: 0.4 },
    { f: "warn", t: T("признаки"), vol: 0.4 },
    { f: "impactSoft_heavy_000", t: T("смертельна"), vol: 0.6 },
    { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
    { f: "slime", t: T("Мой") + 0.1, vol: 0.4 },
    { f: "slime", t: T("мылом") + 0.3, vol: 0.3 },
    { f: "tick", t: T("пятнадцать"), vol: 0.45 },
    { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
    { f: "impactMetal_light_000", t: T("травмпункт") + 0.1, vol: 0.4 },
    { f: "ding", t: TT(5) + 0.3, vol: 0.4 },
    { f: "click", t: T("прививки"), vol: 0.5 },
    { f: "confirm", t: T("курс") + 0.15, vol: 0.4 },
    { f: "whoosh", t: TT(6) + 0.05, vol: 0.5 },
    { f: "riser", t: TT(6) + 0.25, vol: 0.3 },
    { f: "ding", t: T("подпишись"), vol: 0.5 },
  ];
};
