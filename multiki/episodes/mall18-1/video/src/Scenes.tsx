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

export const HUD_LABEL = "ПОЖАР В ТЦ";
export const HUD_COLOR = "#ff5a4d";
export const VIG = (p: number) => `rgba(30,6,4,${p})`;
export const ANCHORS = ["Нажмёшь", "Когда", "Первое", "Второе", "Третье", "Четвёртое", "следующем"];

const FPS = 30;
const GROUND = 1120;

// новая героиня: девушка в бирюзовой куртке, рыжие волосы
const GIRL: Look = { skin: "#f6d5bd", skinShade: "#d9a98a", hair: "#d2561f", top: "#1f9d9a", topDark: "#146e72", pants: "#34384a" };

const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground?: number; emotion?: any; action?: any; flip?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.9, ground = GROUND, emotion = "calm", action = "idle", flip, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={GIRL} x={xc - 200 * s} y={ground - 728 * s + 8} scale={s} flip={flip} speak prev={prev} switchAt={switchAt} />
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

// ---------- атриум торгового центра ----------
const Mall: React.FC<{ id: string; f: number; smoke?: number; glow?: number; alarm?: boolean }> = ({ id, f, smoke = 0, glow = 0, alarm = false }) => {
  const shops = [
    { x: 20, c: "#e0527a" }, { x: 380, c: "#4a7fe0" }, { x: 740, c: "#e0a43a" },
  ];
  const flash = alarm ? Math.max(0, Math.sin(f / 3)) * 0.16 : 0;
  return (
    <Svg>
      <defs>
        <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efe6dc" /><stop offset="1" stopColor="#cfc3b8" /></linearGradient>
        <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9d2c8" /><stop offset="1" stopColor="#a9a094" /></linearGradient>
        <linearGradient id={id + "s"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2a2e" stopOpacity={0.96} /><stop offset="0.7" stopColor="#3b3a3e" stopOpacity={0.8} /><stop offset="1" stopColor="#4a4a4e" stopOpacity={0} /></linearGradient>
        <radialGradient id={id + "g"} cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ff8a2a" stopOpacity={0.7} /><stop offset="1" stopColor="#ff8a2a" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}w)`} />
      {/* потолок и светильники */}
      <rect width={W} height={150} fill="#bdb4aa" />
      {[120, 420, 720, 1000].map((x) => <rect key={x} x={x - 60} y={96} width={120} height={22} rx={11} fill="#fff7e0" opacity={0.85} />)}
      {/* второй этаж */}
      <rect y={170} width={W} height={20} fill="#9b9188" stroke={INK} strokeWidth={4} />
      {shops.map((s, i) => (
        <g key={i}>
          <rect x={s.x + 40} y={196} width={280} height={74} rx={10} fill={s.c} stroke={INK} strokeWidth={5} />
          <rect x={s.x + 60} y={284} width={240} height={200} fill="#1d2230" stroke={INK} strokeWidth={5} opacity={0.85} />
        </g>
      ))}
      {/* балкон */}
      <rect y={540} width={W} height={26} fill="#8f867d" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 22 }).map((_, i) => <path key={i} d={`M ${i * 50 + 10} 490 V 540`} stroke={INK} strokeWidth={5} opacity={0.5} />)}
      <path d="M 0 490 H 1080" stroke={INK} strokeWidth={8} opacity={0.6} />
      {/* первый этаж: витрины */}
      {shops.map((s, i) => (
        <g key={"b" + i}>
          <rect x={s.x + 20} y={590} width={320} height={80} rx={12} fill={s.c} stroke={INK} strokeWidth={5} />
          <rect x={s.x + 40} y={690} width={280} height={410} fill="#1d2230" stroke={INK} strokeWidth={5} opacity={0.82} />
          <rect x={s.x + 60} y={720} width={90} height={380} fill="#ffffff" opacity={0.06} />
        </g>
      ))}
      {/* пол */}
      <rect y={GROUND} width={W} height={H - GROUND} fill={`url(#${id}f)`} />
      {[1, 2, 3, 4].map((i) => <path key={i} d={`M 0 ${GROUND + i * 120} H ${W}`} stroke="#00000022" strokeWidth={3} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${i * 220 + 40} ${GROUND} L ${i * 260 - 80} ${H}`} stroke="#00000018" strokeWidth={3} />)}
      {/* зарево */}
      {glow > 0 && <ellipse cx={200} cy={850} rx={420} ry={360} fill={`url(#${id}g)`} opacity={glow * (0.8 + Math.sin(f / 4) * 0.2)} />}
      {/* дым сверху */}
      {smoke > 0 && (
        <g>
          <rect width={W} height={150 + smoke * 760} fill={`url(#${id}s)`} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={(i * 230 + f * 2.2 * (i % 2 ? 1 : -1) + 1080) % 1280 - 100} cy={140 + smoke * 740 - 40 + Math.sin(f / 18 + i) * 24} r={150 + (i % 3) * 30} fill="#3a3a3e" opacity={0.5 * Math.min(1, smoke * 2)} />
          ))}
        </g>
      )}
      {alarm && <rect width={W} height={H} fill="#ff2a2a" opacity={flash} />}
    </Svg>
  );
};

// ---------- лифт ----------
const Lift: React.FC<{ x: number; y: number; stuck?: boolean; f: number; glowBtn?: boolean }> = ({ x, y, stuck, f, glowBtn }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-20} y={-20} width={340} height={560} rx={14} fill="#5a606b" stroke={INK} strokeWidth={7} />
    <rect x={0} y={0} width={150} height={520} fill="#a9b1bb" stroke={INK} strokeWidth={6} />
    <rect x={150} y={0} width={150} height={520} fill="#9aa3ae" stroke={INK} strokeWidth={6} />
    <rect x={30} y={-90} width={240} height={60} rx={10} fill="#10131d" stroke={INK} strokeWidth={5} />
    <text x={150} y={-46} textAnchor="middle" fontFamily={FONT} fontSize={40} fill={stuck ? "#ff5a4d" : "#7dffb0"}>{stuck ? "СТОП" : "▼ 1"}</text>
    {/* кнопка вызова */}
    <g transform="translate(360 280)">
      <rect x={-30} y={-70} width={60} height={140} rx={16} fill="#2c313c" stroke={INK} strokeWidth={5} />
      <circle cy={-24} r={17} fill={glowBtn ? "#ffd166" : "#9aa3ae"} stroke={INK} strokeWidth={4} />
      <circle cy={26} r={17} fill="#9aa3ae" stroke={INK} strokeWidth={4} />
      {glowBtn && <circle cy={-24} r={30 + Math.sin(f / 3) * 5} fill="none" stroke="#ffd166" strokeWidth={5} opacity={0.8} />}
    </g>
  </g>
);

const No: React.FC<{ x: number; y: number; r: number; sc: number }> = ({ x, y, r, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={r * 0.2} />
    <circle r={r} fill="none" stroke="#ff4d4d" strokeWidth={r * 0.12} />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke="#ff4d4d" strokeWidth={r * 0.12} strokeLinecap="round" />
  </g>
);

const Flame: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M 0 -120 Q ${40 + Math.sin(f / 3) * 8} -50 50 0 Q 0 40 -50 0 Q ${-40 + Math.sin(f / 4) * 8} -50 0 -120 Z`} fill="#ff7a1a" stroke={INK} strokeWidth={6} />
    <path d="M 0 -60 Q 24 -20 24 6 Q 0 26 -24 6 Q -24 -20 0 -60 Z" fill="#ffd166" />
  </g>
);

// ---------- 1. ХУК ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const hx = interpolate(f, [0, 24], [-160, 250], { ...clamp, easing: out });
  const arrived = f > 24;
  const no = pop(at(T("можешь")));
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={820}>
      <Mall id="m1" f={f} smoke={0.1} glow={0.5} alarm />
      <Svg>
        <Lift x={600} y={560} f={f} glowBtn={f > at(T("кнопку")) && f < at(T("можешь"))} />
        <No x={760} y={820} r={190} sc={no} />
        <G xc={hx} s={0.92} emotion={arrived ? "scared" : "calm"} action={arrived ? "press" : "march"} prev="march" switchAt={24} />
      </Svg>
    </Cam>
  );
};

// ---------- 2. причина: дым опаснее огня ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const sm = interpolate(f, [at(T("дым")), at(T("задыхаешься"))], [0.15, 0.85], { ...clamp });
  const fl = pop(at(T("огонь")) - 6);
  const cl = pop(at(T("дым")));
  return (
    <Cam dur={dur} z0={1} z1={1.06} px={-6} oy={820}>
      <Mall id="m2" f={f} smoke={sm} glow={0.8} alarm />
      <Svg>
        {/* горит магазин */}
        <Flame x={190} y={980} s={1.5 * Math.min(1, fl + 0.4)} f={f} />
        <Flame x={110} y={1030} s={1} f={f + 5} />
        <Flame x={290} y={1040} s={0.9} f={f + 9} />
        <g transform={`translate(780 370) scale(${cl})`} opacity={Math.min(1, cl * 1.6)}>
          <rect x={-250} y={-70} width={500} height={140} rx={34} fill="#ffd166" stroke={INK} strokeWidth={8} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={INK}>ДЫМ ОПАСНЕЕ</text>
        </g>
        <G xc={760} s={0.9} emotion="scared" action="panic" />
      </Svg>
    </Cam>
  );
};

// ---------- 3. звонок 101 / 112 ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(at(T("сто")));
  const b = pop(at(T("сто", 1)));
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-8} oy={800}>
      <Mall id="m3" f={f} smoke={0.5} glow={0.4} alarm />
      <Svg>
        <g transform={`translate(790 760) rotate(5)`}>
          <rect x={-170} y={-300} width={340} height={600} rx={48} fill="#101018" stroke="#e8e2d6" strokeWidth={8} />
          <rect x={-148} y={-274} width={296} height={548} rx={28} fill="#1b2a3d" />
          <text y={-130} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#fff">ПОЖАРНЫМ</text>
          <g transform={`translate(0 -20) scale(${a})`} opacity={Math.min(1, a * 1.6)}>
            <text textAnchor="middle" fontFamily={FONT} fontSize={120} fill="#ffd166">101</text>
          </g>
          <g transform={`translate(0 120) scale(${b})`} opacity={Math.min(1, b * 1.6)}>
            <text textAnchor="middle" fontFamily={FONT} fontSize={120} fill="#4cd37b">112</text>
          </g>
        </g>
        <G xc={290} s={0.92} emotion="determined" action="phone" />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 4. лифты и эскалаторы не трогай ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const stuck = f > at(T("встанет"));
  const n1 = pop(at(T("лифты")) + 2);
  const n2 = pop(at(T("эскалаторы")));
  return (
    <Cam dur={dur} z0={1} z1={1.07} px={-6} oy={820}>
      <Mall id="m4" f={f} smoke={stuck ? 0.55 : 0.45} glow={0.3} alarm />
      <Svg>
        <Lift x={80} y={560} f={f} stuck={stuck} />
        <No x={250} y={820} r={170} sc={n1} />
        {/* эскалатор */}
        <g transform="translate(560 0)">
          <path d="M 0 1120 L 400 700 L 400 780 L 80 1120 Z" fill="#7d858f" stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${i * 62 + 20} ${1100 - i * 64} l 40 -42`} stroke={INK} strokeWidth={5} />)}
          <path d="M 20 1090 L 420 680" stroke="#ffd166" strokeWidth={14} strokeLinecap="round" />
        </g>
        <No x={850} y={880} r={150} sc={n2} />
        <G xc={540} s={0.85} emotion="scared" action="point" flip />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 5. лестница, зелёный знак, вниз ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const sign = pop(at(T("знаку")) - 10);
  const dn = pop(at(T("вниз")));
  const up = pop(at(T("вверх")) - 4);
  const hx = interpolate(f, [at(T("иди")) - 4, dur], [140, 560], { ...clamp });
  const hy = interpolate(f, [at(T("иди")) - 4, dur], [GROUND - 20, GROUND + 90], { ...clamp });
  return (
    <Cam dur={dur} z0={1} z1={1.06} px={-6} oy={820}>
      <Mall id="m5" f={f} smoke={0.5} glow={0.2} alarm />
      <Svg>
        {/* лестница вниз */}
        <g transform="translate(560 820)">
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 70} y={i * 54} width={520 - i * 70} height={60} fill={i % 2 ? "#a9a094" : "#bdb4aa"} stroke={INK} strokeWidth={5} />)}
        </g>
        {/* знак выхода */}
        <g transform={`translate(780 640) scale(${sign})`} opacity={Math.min(1, sign * 1.6)}>
          <rect x={-190} y={-85} width={380} height={170} rx={18} fill="#1fae5b" stroke={INK} strokeWidth={8} />
          <circle cx={-110} cy={-38} r={14} fill="#fff" />
          <path d="M -110 -20 L -80 20 L -50 24 M -110 -20 L -140 20 L -170 14 M -110 -20 L -108 30 L -76 70 M -108 30 L -140 70" stroke="#fff" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 20 -10 H 150 M 100 -50 L 150 -10 L 100 30" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={50} y={64} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#fff">ВЫХОД</text>
        </g>
        {/* стрелка вниз */}
        <g transform={`translate(880 1000) scale(${dn})`} opacity={Math.min(1, dn * 1.6)}>
          <path d="M -50 -60 H 50 V 0 H 90 L 0 90 L -90 0 H -50 Z" fill="#4cd37b" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        </g>
        {/* вверх — нельзя */}
        <g transform={`translate(240 560) scale(${up})`} opacity={Math.min(1, up * 1.6)}>
          <path d="M -40 60 H 40 V 0 H 70 L 0 -70 L -70 0 H -40 Z" fill="#ff5a4d" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <No x={0} y={0} r={110} sc={1} />
        </g>
        <G xc={hx} ground={hy} s={0.85} emotion="determined" action="march" />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 6. пригнись, мокрая ткань ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const cloth = pop(at(T("мокрую")) - 4);
  const bend = interpolate(f, [at(T("пригнись")) - 6, at(T("пригнись")) + 14], [0, 1], { ...clamp, easing: out });
  const s = 0.85, xc = 400;
  const headY = GROUND - 728 * s + 8 + 140 * s;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={820}>
      <Mall id="m6" f={f} smoke={0.85} glow={0.2} alarm />
      <Svg>
        {/* граница чистого воздуха */}
        <path d="M 40 1010 H 1040" stroke="#4cd37b" strokeWidth={6} strokeDasharray="22 16" opacity={0.7} />
        <g transform={`translate(${xc} ${GROUND}) rotate(${bend * 14}) scale(1 ${1 - bend * 0.12}) translate(${-xc} ${-GROUND})`}>
          <G xc={xc} s={s} emotion="scared" action="wipe" />
          <g transform={`translate(${xc} ${headY + 78 * s}) scale(${cloth})`} opacity={Math.min(1, cloth * 1.6)}>
            <path d="M -66 -12 Q 0 -30 66 -12 L 58 44 Q 0 58 -58 44 Z" fill="#7fc6ff" stroke={INK} strokeWidth={5} />
            <path d="M -30 8 H 30 M -24 26 H 24" stroke="#fff" strokeWidth={4} opacity={0.6} />
          </g>
        </g>
        <g transform={`translate(790 560) scale(${pop(at(T("дыму")))})`}>
          <rect x={-220} y={-70} width={440} height={140} rx={32} fill="#ffd166" stroke={INK} strokeWidth={8} />
          <path d="M -150 -30 V 30 M -180 6 L -150 38 L -120 6" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={40} y={22} textAnchor="middle" fontFamily={FONT} fontSize={58} fill={INK}>ПРИГНИСЬ</text>
        </g>
        {[0, 1, 2].map((i) => <path key={i} d={`M ${300 + i * 30} ${((f * 3 + i * 40) % 120) + 740} q 8 14 0 22 q -8 -8 0 -22 Z`} fill="#8fd4ff" stroke={INK} strokeWidth={3} opacity={cloth > 0.3 ? 0.9 : 0} />)}
      </Svg>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 7. концовка ----------
export const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(at(T("потерялся")) - 6);
  const b = pop(at(T("перешли")));
  const c = pop(at(T("подпишись")) - 4);
  return (
    <Cam dur={dur} z0={1} z1={1.05} oy={820}>
      <Mall id="m7" f={f} smoke={0} glow={0} />
      <Svg>
        <rect width={W} height={H} fill="#0b1220" opacity={0.55} />
        <g transform={`translate(540 380) scale(${Math.max(0.01, pop(4))})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#ffd166" stroke={INK} strokeWidth={12} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 500) scale(${a})`} opacity={Math.min(1, a * 1.6)}>
          <rect x={-420} y={-70} width={840} height={150} rx={34} fill="#ffd166" stroke={INK} strokeWidth={8} />
          <text y={-6} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={INK}>ПОТЕРЯЛСЯ РЕБЁНОК</text>
          <text y={50} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={INK}>В ТОЛПЕ</text>
        </g>
        <g transform={`translate(250 660) scale(${b * 0.8})`} opacity={Math.min(1, b * 1.6)}>
          <rect x={-220} y={-44} width={440} height={88} rx={30} fill="#4cd37b" stroke={INK} strokeWidth={7} />
          <text y={18} textAnchor="middle" fontFamily={FONT} fontSize={46} fill={INK}>ПЕРЕШЛИ</text>
        </g>
        <g transform={`translate(830 660) scale(${c * 0.8})`} opacity={Math.min(1, c * 1.6)}>
          <rect x={-220} y={-44} width={440} height={88} rx={30} fill="#ff5a4d" stroke={INK} strokeWidth={7} />
          <text y={18} textAnchor="middle" fontFamily={FONT} fontSize={46} fill="#fff">ПОДПИШИСЬ</text>
        </g>
        <G xc={540} s={0.7} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

export const ORDER = [S1, S2, S3, S4, S5, S6, S7];

// звуковые события: t в секундах озвучки, f — файл в public/sfx, vol — относительная громкость
export const makeEvents = (_sceneT: (i: number) => number) => {
  const ev: { t: number; f: string; vol: number }[] = [
    { t: 0.0, f: "braamdark.wav", vol: 0.9 },
    { t: T("лифта") - 0.05, f: "ping.wav", vol: 0.8 },
    { t: T("дым") - 0.15, f: "whoosh1.wav", vol: 0.8 },
    { t: T("сто") - 0.05, f: "click.wav", vol: 1 },
    { t: T("сто", 1) - 0.05, f: "click.wav", vol: 1 },
    { t: T("трогай") - 0.05, f: "deny.wav", vol: 0.9 },
    { t: T("встанет") + 0.1, f: "metal.ogg", vol: 0.8 },
    { t: T("знаку"), f: "pop.wav", vol: 0.8 },
    { t: T("вниз"), f: "pop.wav", vol: 0.8 },
    { t: T("мокрую"), f: "pop.wav", vol: 0.8 },
    { t: T("потерялся") - 0.1, f: "pop.wav", vol: 0.8 },
  ];
  // шаги по лестнице
  const t0 = T("иди"), t1 = T("вверх");
  for (let t = t0, i = 0; t < t1; t += 0.36, i++) ev.push({ t, f: `step${i % 5}.ogg`, vol: 0.7 });
  return ev;
};
