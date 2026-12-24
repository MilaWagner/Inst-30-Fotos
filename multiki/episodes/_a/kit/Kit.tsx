import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Figure, Look, P, Pose } from "./Hero4";
import { W, H, FONT, INK, clamp } from "./Common";

// ===== Общий стиль всех роликов серии «выживание» =====
export const TONE = { yellow: "#ffd23f", red: "#ff4d5a", green: "#3ddc84", blue: "#4ea8ff", white: "#ffffff" } as const;
export type Tone = keyof typeof TONE;
export const BG = "#07090f";
const FPS = 30;

export const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number, damp = 12) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: damp, mass: 0.5 } }));
};
export const ease = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });

// ---------- шапка: время, заголовок, подзаголовок ----------
export const Header: React.FC<{ t: string; title: string; sub: string; tone: Tone; dot: number; dots?: number }> = ({ t, title, sub, tone, dot, dots = 8 }) => {
  const f = useCurrentFrame();
  const k = Math.min(1, spring({ frame: f, fps: FPS, config: { damping: 14, mass: 0.5 } }));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center", fontFamily: FONT, color: "#fff" }}>
      <div style={{ display: "none", fontSize: 64, fontWeight: 900, letterSpacing: 1, transform: `translateY(${(1 - k) * -24}px)`, opacity: k }}>{t}</div>
      <div style={{ display: "none", justifyContent: "center", alignItems: "center", gap: 18, margin: "6px auto 10px", height: 14, width: 460, position: "relative" }}>
        <div style={{ position: "absolute", left: 0, right: 0, height: 2, background: "rgba(255,255,255,0.28)" }} />
        {Array.from({ length: dots }, (_, i) => (
          <div key={i} style={{ width: i === dot ? 14 : 8, height: i === dot ? 14 : 8, borderRadius: 8, background: i === dot ? "#fff" : "rgba(255,255,255,0.55)", position: "relative" }} />
        ))}
      </div>
      <div style={{ fontSize: 58, fontWeight: 900, color: TONE[tone], textTransform: "uppercase", textShadow: `0 0 28px ${TONE[tone]}66`, opacity: k, transform: `scale(${0.9 + 0.1 * k})` }}>{title}</div>
      <div style={{ fontSize: 28, color: "rgba(255,255,255,0.62)", marginTop: 0, opacity: k }}>{sub}</div>
    </div>
  );
};

// ---------- ЭКГ внизу ----------
export const Ecg: React.FC<{ bpm: number; tone: Tone; label: string; panic?: number; flat?: boolean }> = ({ bpm, tone, label, panic = 0, flat }) => {
  const f = useCurrentFrame();
  const col = TONE[tone];
  const beatLen = (60 / bpm) * FPS;
  const wPx = 760;
  const pts: string[] = [];
  const speed = 7;
  for (let x = 0; x <= wPx; x += 4) {
    const tt = (x + f * speed) / speed; // frames
    const ph = (tt % beatLen) / beatLen;
    let y = 0;
    if (!flat) {
      if (ph > 0.1 && ph < 0.16) y = -4;
      else if (ph > 0.2 && ph < 0.23) y = 6;
      else if (ph >= 0.23 && ph < 0.26) y = -50;
      else if (ph >= 0.26 && ph < 0.29) y = 22;
      else if (ph > 0.4 && ph < 0.5) y = -9;
      y += (Math.sin(x * 0.9 + f) + Math.sin(x * 2.1)) * panic * 5;
    } else y = Math.sin(x * 0.2) * 1;
    pts.push(`${x},${60 + y}`);
  }
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1590, height: 200, fontFamily: FONT }}>
      <svg width={wPx + 10} height={120} style={{ position: "absolute", left: 0, top: 10 }}>
        <defs><linearGradient id="ecgfade" x1="0" x2="1"><stop offset="0" stopColor={col} stopOpacity={0} /><stop offset="0.25" stopColor={col} stopOpacity={1} /><stop offset="1" stopColor={col} stopOpacity={1} /></linearGradient></defs>
        <polyline points={pts.join(" ")} fill="none" stroke="url(#ecgfade)" strokeWidth={4} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", right: 0, top: 0, textAlign: "right", color: col, lineHeight: 1 }}>
        <div style={{ fontSize: 76, fontWeight: 900 }}>{flat ? "—" : Math.round(bpm + Math.sin(f / 9) * 2)}</div>
        <div style={{ fontSize: 22, color: "rgba(255,255,255,0.5)" }}>уд/мин</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 138, textAlign: "center", fontSize: 24, color: "rgba(255,255,255,0.45)", letterSpacing: 1 }}>{label}</div>
    </div>
  );
};

// ---------- рамка сцены ----------
export const Frame: React.FC<{ t: string; title: string; sub: string; tone: Tone; dot: number; bpm: number; label: string; panic?: number; flat?: boolean; bg?: string; children: React.ReactNode }> = ({ t, title, sub, tone, dot, bpm, label, panic, flat, bg = BG, children }) => {
  const f = useCurrentFrame();
  const punch = interpolate(f, [0, 8], [1.05, 1], { ...clamp });
  return (
    <div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="stage"><rect x={0} y={300} width={W} height={950} /></clipPath>
          <linearGradient id="fadeB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.9} /></linearGradient>
          <linearGradient id="fadeT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.85} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient>
        </defs>
        <g clipPath="url(#stage)" style={{ transform: `scale(${punch})`, transformOrigin: "540px 780px" } as any}>{children}</g>
        <rect x={0} y={300} width={W} height={90} fill="url(#fadeT)" />
        <rect x={0} y={1130} width={W} height={120} fill="url(#fadeB)" />
        <rect x={0} y={1520} width={W} height={400} fill="#05070c" />
      </svg>
      <Header t={t} title={title} sub={sub} tone={tone} dot={dot} />
      <Ecg bpm={bpm} tone={tone} label={label} panic={panic} flat={flat} />
    </div>
  );
};

// ---------- герои ----------
export const mk = (o: Partial<Look> & { top: string }): Look => ({ skin: "#e8b48c", skinD: "#c98f68", hair: "#4a2b1a", topD: o.top, pants: "#2c3a63", ...o });
export const ARTEM: Look = mk({ skin: "#e9b28a", skinD: "#c98f68", hair: "#5a2f18", top: "#f2b632", topD: "#c78a14", pants: "#2e4c8c", style: "curly", freckles: true, bigEars: true });

// крупный план лица (ставим фигуру так, что голова в центре)
export const Closeup: React.FC<{ look: Look; cx: number; cy: number; size: number; emotion?: any; pose?: Pose; lid?: number; f: number; kid?: boolean }> = ({ look, cx, cy, size, emotion = "calm", pose, lid = 0, f, kid }) => (
  <Figure look={look} x={cx} y={cy + 828 * size * (kid ? 1.3 * 0.62 : 1)} s={size} pose={pose ?? P.idle(f)} emotion={emotion} f={f} shadow={false} lid={lid} kid={kid} />
);

// лежит на спине: голова слева, ноги справа
export const Lying: React.FC<{ look: Look; x: number; y: number; s: number; f: number; emotion?: any; lid?: number; pose?: Partial<Pose>; fat?: number }> = ({ look, x, y, s, f, emotion = "calm", lid = 0, pose, fat }) => {
  const base = P.idle(f);
  const p: Pose = { ...base, head: pose?.head ?? 0, bob: 0, lean: 0, ...pose } as Pose;
  p.head = pose?.head ?? 0;
  return (
    <g transform={`rotate(-90 ${x} ${y})`}>
      <Figure look={look} x={x} y={y} s={s} pose={p} emotion={emotion} f={f} shadow={false} lid={lid} fat={fat} />
    </g>
  );
};

// ---------- «рентген» ----------
export const Xray: React.FC<{ cx: number; cy: number; s: number; f: number; breathe?: number; bpm?: number; tint?: string; children?: React.ReactNode }> = ({ cx, cy, s, f, breathe = 0.5, bpm = 80, tint = "#ff5a6e", children }) => {
  const beat = (f / FPS) * (bpm / 60);
  const hb = 1 + Math.max(0, Math.sin(beat * 6.283)) ** 6 * 0.14;
  const lung = 1 + breathe * 0.12;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <defs>
        <radialGradient id="xg" cx="0.5" cy="0.4" r="0.7"><stop offset="0" stopColor={tint} stopOpacity={0.28} /><stop offset="1" stopColor={tint} stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse cx={0} cy={-80} rx={330} ry={560} fill="url(#xg)" />
      {/* силуэт */}
      <path d="M -52 -470 Q -62 -420 -48 -392 L -140 -340 Q -190 -320 -200 -250 L -245 40 L -232 52 L -196 70 L -160 -140 L -150 80 Q -145 200 -130 250 L -146 520 L -130 545 L -60 545 L -58 250 L -50 360 L -48 500 L -46 545 L 46 545 L 48 360 L 50 250 L 58 545 L 130 545 L 146 520 L 130 250 Q 145 200 150 80 L 160 -140 L 196 70 L 232 52 L 245 40 L 200 -250 Q 190 -320 140 -340 L 48 -392 Q 62 -420 52 -470 Z" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.5)" strokeWidth={4} strokeLinejoin="round" transform="translate(0 0)" />
      <circle cx={0} cy={-500} r={74} fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.5)" strokeWidth={4} />
      {/* скелет */}
      <g stroke="rgba(235,240,250,0.8)" strokeWidth={5} fill="none" strokeLinecap="round">
        <ellipse cx={0} cy={-505} rx={44} ry={52} />
        <path d="M 0 -440 V 20" strokeWidth={14} strokeDasharray="12 6" />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 0 ${-380 + i * 34} Q ${-90 - i * 4} ${-370 + i * 34} ${-110 + i * 6} ${-330 + i * 36}`} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 0 ${-380 + i * 34} Q ${90 + i * 4} ${-370 + i * 34} ${110 - i * 6} ${-330 + i * 36}`} />)}
        <path d="M -130 -330 H 130" strokeWidth={8} />
        <path d="M -130 -330 L -190 -100 L -210 40 M 130 -330 L 190 -100 L 210 40" strokeWidth={10} />
        <path d="M -100 40 Q 0 120 100 40 Q 70 -10 0 -6 Q -70 -10 -100 40 Z" fill="rgba(235,240,250,0.12)" />
        <path d="M -70 60 L -78 280 L -74 520 M 70 60 L 78 280 L 74 520" strokeWidth={12} />
      </g>
      {/* органы */}
      <path d="M -6 -520 Q -20 -560 -50 -540 Q -80 -520 -58 -496 Q -50 -470 -6 -474 Q 6 -474 6 -520 Z" fill="#f1a3b0" stroke="#c86f82" strokeWidth={3} transform="translate(0 0)" />
      <path d="M 6 -520 Q 20 -560 50 -540 Q 80 -520 58 -496 Q 50 -470 6 -474 Z" fill="#f4b3be" stroke="#c86f82" strokeWidth={3} />
      <g transform={`translate(0 -260) scale(${lung} ${lung}) translate(0 260)`}>
        <path d="M -20 -360 Q -110 -380 -122 -300 Q -128 -220 -90 -170 Q -50 -150 -22 -190 Z" fill="#e0848f" opacity={0.85} />
        <path d="M 20 -360 Q 110 -380 122 -300 Q 128 -220 90 -170 Q 50 -150 22 -190 Z" fill="#e0848f" opacity={0.85} />
      </g>
      <g transform={`translate(-10 -250) scale(${hb}) translate(10 250)`}>
        <path d="M -10 -280 Q -50 -290 -52 -250 Q -52 -214 -10 -176 Q 36 -214 36 -250 Q 34 -290 -10 -280 Z" fill="#e5283f" stroke="#7a0f1e" strokeWidth={4} />
      </g>
      <path d="M 30 -170 Q 120 -190 120 -130 Q 100 -90 30 -100 Z" fill="#a8523c" stroke="#6a2f20" strokeWidth={3} />
      <g fill="#e8949c" stroke="#b25a68" strokeWidth={3}>
        <path d="M -90 -80 Q -30 -100 0 -70 Q 40 -100 90 -80 Q 100 -20 60 -10 Q 0 20 -60 -10 Q -100 -20 -90 -80 Z" />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${-70 + i * 10} ${-60 + i * 22} Q 0 ${-40 + i * 22} ${70 - i * 10} ${-60 + i * 22}`} fill="none" />)}
      </g>
      {children}
    </g>
  );
};

// ---------- мелочи ----------
export const Dust: React.FC<{ f: number; x0: number; x1: number; y0: number; y1: number; n?: number; col?: string; speed?: number }> = ({ f, x0, x1, y0, y1, n = 24, col = "#9a7a5a", speed = 1 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const k = (((f * 0.012 * speed + i * 0.137) % 1) + 1) % 1;
      const x = x0 + ((i * 97) % 1000) / 1000 * (x1 - x0) + Math.sin(f / 15 + i) * 8;
      return <circle key={i} cx={x} cy={y0 + k * (y1 - y0)} r={2 + (i % 4)} fill={col} opacity={Math.sin(k * 3.14) * 0.9} />;
    })}
  </g>
);
export const Stamp: React.FC<{ x: number; y: number; t: string; col: string; sc: number; rot?: number; fs?: number }> = ({ x, y, t, col, sc, rot = -6, fs = 120 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, sc * 2)}>
    <rect x={-fs * t.length * 0.34} y={-fs * 0.72} width={fs * t.length * 0.68} height={fs * 1.1} rx={16} fill="rgba(0,0,0,0.55)" stroke={col} strokeWidth={10} />
    <text textAnchor="middle" y={fs * 0.2} fontFamily={FONT} fontSize={fs} fill={col}>{t}</text>
  </g>
);
export const Bubble: React.FC<{ x: number; y: number; t: string; sc: number; tail?: number; col?: string; fs?: number }> = ({ x, y, t, sc, tail = 0, col = "#fff", fs = 44 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 2)}>
    <rect x={-fs * t.length * 0.3 - 28} y={-fs} width={fs * t.length * 0.6 + 56} height={fs * 1.7} rx={26} fill={col} />
    <path d={`M ${tail - 20} ${fs * 0.7} L ${tail} ${fs * 1.5} L ${tail + 24} ${fs * 0.7} Z`} fill={col} />
    <text textAnchor="middle" y={fs * 0.28} fontFamily={FONT} fontSize={fs} fill="#12151f">{t}</text>
  </g>
);
export const Label: React.FC<{ x: number; y: number; t: string; sc?: number; col?: string; fs?: number; rot?: number }> = ({ x, y, t, sc = 1, col = "#fff", fs = 56, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, sc * 2)}>
    <text textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={col} stroke="#05070c" strokeWidth={fs * 0.22} paintOrder="stroke" style={{ textTransform: "uppercase" }}>{t}</text>
  </g>
);
// полоска-индикатор
export const Meter: React.FC<{ x: number; y: number; w: number; v: number; col: string; label: string; right?: string }> = ({ x, y, w, v, col, label, right }) => (
  <g transform={`translate(${x} ${y})`}>
    <text fontFamily={FONT} fontSize={30} fill="rgba(255,255,255,0.75)" y={-14}>{label}</text>
    {right && <text x={w} textAnchor="end" fontFamily={FONT} fontSize={30} fill={col} y={-14}>{right}</text>}
    <rect width={w} height={30} rx={15} fill="rgba(255,255,255,0.12)" />
    <rect width={Math.max(0, Math.min(1, v)) * w} height={30} rx={15} fill={col} />
  </g>
);
export const Phone: React.FC<{ x: number; y: number; s: number; children: React.ReactNode; battery?: number; glow?: boolean }> = ({ x, y, s, children, battery = 9 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-190} y={-340} width={380} height={680} rx={54} fill="#0e1118" stroke="#4a5266" strokeWidth={8} />
    <rect x={-170} y={-312} width={340} height={624} rx={36} fill="#121a2a" />
    <text x={-150} y={-280} fontFamily={FONT} fontSize={24} fill="rgba(255,255,255,0.6)">{battery}%</text>
    <rect x={118} y={-298} width={34} height={18} rx={4} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
    <rect x={121} y={-295} width={Math.max(2, battery * 0.28)} height={12} rx={2} fill={battery < 15 ? "#ff4d5a" : "#3ddc84"} />
    {children}
  </g>
);
export { INK };
