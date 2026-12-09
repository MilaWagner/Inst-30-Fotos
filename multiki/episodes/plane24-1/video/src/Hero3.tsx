import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import timings from "./timings.json";

// старт текущей сцены в кадрах (задаёт Episode)
export const SceneStart = React.createContext(0);

export type Emotion = "calm" | "scared" | "shock" | "determined" | "relieved" | "sad";
export type Action =
  | "idle"
  | "march"
  | "panic"
  | "point"
  | "phone"
  | "hug"
  | "wipe"
  | "wave"
  | "press"
  | "knock";

export type Look = {
  skin: string;
  skinShade: string;
  hair: string;
  top: string;
  topDark: string;
  pants: string;
  glasses?: boolean;
  mustache?: boolean;
  beard?: string;
  cap?: string;
  bald?: boolean;
  bun?: boolean;
  lashes?: boolean;
};

export const GENA: Look = {
  skin: "#efc09a",
  skinShade: "#d29a72",
  hair: "#6a6e78",
  top: "#6b7fa8",
  topDark: "#46557a",
  pants: "#3b3f4d",
  glasses: true,
  mustache: true,
};

const INK = "#1c1a24";
const NS = "FPS";
void NS;

type Pose = { aL: number; eL: number; aR: number; eR: number; lL: number; kL: number; lR: number; kR: number; bob: number; tilt: number; lean: number };

const pose0 = (action: Action, f: number): Pose => {
  const s = Math.sin;
  const base: Pose = { aL: 7 + s(f / 17) * 3, eL: 8, aR: 7 + s(f / 19) * 3, eR: 8, lL: 0, kL: 0, lR: 0, kR: 0, bob: s(f / 14) * 2.5, tilt: s(f / 29) * 1.6, lean: 0 };
  switch (action) {
    case "march": {
      const p = f / 6;
      return { aL: 20 + s(p) * 22, eL: 55 + s(p - 0.6) * 26, aR: 20 - s(p) * 22, eR: 55 - s(p - 0.6) * 26, lL: Math.max(0, s(p)) * 26, kL: Math.max(0, s(p)) * 55, lR: Math.max(0, -s(p)) * 26, kR: Math.max(0, -s(p)) * 55, bob: -Math.abs(s(p)) * 11, tilt: s(p - 0.9) * 2, lean: 3 };
    }
    case "panic":
      return { aL: 118 + s(f * 0.32) * 24, eL: 34 + s(f * 0.4 - 0.7) * 20, aR: 118 - s(f * 0.32 + 1) * 24, eR: 34 + s(f * 0.36 - 0.7) * 20, lL: s(f * 0.28) * 5, kL: 0, lR: -s(f * 0.28) * 5, kR: 0, bob: s(f * 0.45) * 4, tilt: s(f * 0.26) * 3, lean: s(f * 0.2) * 2.5 };
    case "point":
      return { ...base, aR: 92 + s(f / 11) * 3, eR: 4, bob: s(f / 14) * 2, lean: -3 };
    case "phone":
      return { ...base, aL: 38 + s(f / 16) * 2.5, eL: 120, bob: s(f / 14) * 2 };
    case "hug":
      return { aL: 38, eL: 128, aR: 38, eR: 128, lL: 0, kL: 0, lR: 0, kR: 0, bob: s(f / 12) * 2.2, tilt: s(f / 19) * 2, lean: 2 };
    case "wipe":
      return { ...base, aR: 120, eR: 118 + s(f / 5) * 10, bob: s(f / 12) * 3 };
    case "wave":
      return { ...base, aR: 145 + s(f / 5) * 15, eR: 40 + s(f / 5) * 20 };
    case "press":
      return { ...base, aR: 62 + Math.max(0, s(f / 8)) * 7, eR: 28 - Math.max(0, s(f / 8)) * 8, lean: -2 };
    case "knock": {
      const hit = Math.max(0, s(f / 5));
      return { ...base, aR: 80 - hit * 10, eR: 70 + hit * 26, lean: -4 };
    }
    default:
      return base;
  }
};

// follow-through: предплечья отстают от плеч, голова от корпуса; смена действия — плавный переход
const smooth = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const poseSmooth = (action: Action, f: number, prev?: Action, switchAt = 0): Pose => {
  const cur = pose0(action, f);
  if (!prev || prev === action) return cur;
  const k = smooth((f - switchAt) / 10);
  if (k >= 1) return cur;
  const a = pose0(prev, f);
  const m = (x: number, y: number) => x + (y - x) * k;
  return { aL: m(a.aL, cur.aL), eL: m(a.eL, cur.eL), aR: m(a.aR, cur.aR), eR: m(a.eR, cur.eR), lL: m(a.lL, cur.lL), kL: m(a.kL, cur.kL), lR: m(a.lR, cur.lR), kR: m(a.kR, cur.kR), bob: m(a.bob, cur.bob), tilt: m(a.tilt, cur.tilt), lean: m(a.lean, cur.lean) };
};
const pose = (action: Action, f: number, prev?: Action, switchAt = 0): Pose => {
  const P = poseSmooth(action, f, prev, switchAt);
  const Pl = poseSmooth(action, f - 3, prev, switchAt);
  const Ph = poseSmooth(action, f - 5, prev, switchAt);
  return { ...P, eL: Pl.eL, eR: Pl.eR, kL: Pl.kL, kR: Pl.kR, tilt: Ph.tilt };
};
export const headRot = (emotion: Emotion, action: Action, f: number, prev?: Action, switchAt = 0) => {
  const tremble = emotion === "scared" || emotion === "shock" ? Math.sin(f / 9) * 0.6 : 0;
  return pose(action, f, prev, switchAt).tilt + tremble;
};
export const rigPose = pose;

const talkingNow = (t: number) => {
  const ws = (timings as any).words as { s: number; e: number }[];
  return ws.some((w) => t >= w.s - 0.02 && t <= w.e);
};

const Limb: React.FC<{ w: number; l1: number; l2: number; a: number; b: number; fill: string; fill2: string; hand?: string; foot?: boolean; side: 1 | -1 }> = ({ w, l1, l2, a, b, fill, fill2, hand, foot, side }) => (
  <g transform={`rotate(${a * side})`}>
    <rect x={-w / 2} y={-w / 2} width={w} height={l1 + w / 2} rx={w / 2} fill={fill} stroke={INK} strokeWidth={5} />
    <g transform={`translate(0 ${l1}) rotate(${-b * side})`}>
      <rect x={-w / 2 + 2} y={-w / 2} width={w - 4} height={l2 + w / 2} rx={(w - 4) / 2} fill={fill2} stroke={INK} strokeWidth={5} />
      {hand && <circle cx={0} cy={l2 + 6} r={w / 2 + 3} fill={hand} stroke={INK} strokeWidth={5} />}
      {foot && <rect x={-w / 2 - 6 + (side === 1 ? -10 : 10)} y={l2 - 6} width={w + 28} height={34} rx={17} fill="#f1f1f4" stroke={INK} strokeWidth={5} />}
    </g>
  </g>
);

export const Hero: React.FC<{
  emotion?: Emotion;
  action?: Action;
  look?: Look;
  x?: number;
  y?: number;
  scale?: number;
  body?: boolean;
  tint?: string;
  flip?: boolean;
  speak?: boolean;
  prev?: Action;
  switchAt?: number;
}> = ({ emotion = "calm", action = "idle", look = GENA, x = 0, y = 0, scale = 1, body = true, tint, flip, speak = false, prev, switchAt = 0 }) => {
  const f = useCurrentFrame();
  const start = React.useContext(SceneStart);
  const id = useId().replace(/:/g, "");
  const P = pose(action, f, prev, switchAt);
  const talking = speak && talkingNow((start + f) / 30);
  const mouthOpen = talking ? 0.2 + Math.abs(Math.sin(f * 0.7)) * 0.35 : 0;
  const blink = f % 92 > 87;
  const eyeOpen = blink ? 0.08 : 1;
  const big = emotion === "scared" || emotion === "shock";
  const eyeR = big ? 29 : 23;
  const pupil = emotion === "shock" ? 6 : big ? 9 : 11;
  const lookX = Math.sin(f / 31) * 5;
  const tremble = emotion === "scared" || emotion === "shock" ? Math.sin(f / 9) * 0.6 : 0;

  const brow = (side: -1 | 1) => {
    const bx = 200 + side * 62;
    if (big) return `M ${bx - 26 * side} 98 L ${bx + 26 * side} 80`;
    if (emotion === "determined") return `M ${bx - 26 * side} 82 L ${bx + 26 * side} 102`;
    if (emotion === "sad") return `M ${bx - 26 * side} 96 L ${bx + 26 * side} 82`;
    if (emotion === "relieved") return `M ${bx - 26} 92 Q ${bx} 80 ${bx + 26} 92`;
    return `M ${bx - 26} 92 L ${bx + 26} 90`;
  };

  const mouth = () => {
    const o = mouthOpen;
    if (o > 0.05) return <ellipse cx={200} cy={222} rx={22 + o * 6} ry={5 + o * 22} fill="#5b1d2b" stroke={INK} strokeWidth={4} />;
    if (emotion === "shock") return <ellipse cx={200} cy={226} rx={12} ry={14} fill="#5b1d2b" stroke={INK} strokeWidth={4} />;
    if (emotion === "scared") return <path d="M 172 226 Q 200 208 228 226" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    if (emotion === "determined") return <path d="M 172 220 L 228 218" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    if (emotion === "relieved") return <path d="M 164 208 Q 200 246 236 208" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    if (emotion === "sad") return <path d="M 172 230 Q 200 212 228 230" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    return <path d="M 172 220 Q 200 228 228 220" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  };

  const eye = (cx: number) => (
    <g>
      <ellipse cx={cx} cy={140} rx={eyeR} ry={eyeR * eyeOpen} fill="#fff" stroke={INK} strokeWidth={4} />
      {emotion === "relieved" ? (
        <path d={`M ${cx - 20} 142 Q ${cx} 124 ${cx + 20} 142`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      ) : (
        eyeOpen > 0.5 && (
          <>
            <circle cx={cx + lookX} cy={142} r={pupil} fill={INK} />
            <circle cx={cx + lookX - 3} cy={138} r={3.5} fill="#fff" />
          </>
        )
      )}
    </g>
  );

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale}) ${flip ? "translate(-400 0)" : ""}`}>
      <defs>
        <linearGradient id={`top${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={look.top} />
          <stop offset="1" stopColor={look.topDark} />
        </linearGradient>
        <linearGradient id={`pants${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={look.pants} />
          <stop offset="1" stopColor="#262833" />
        </linearGradient>
        <radialGradient id={`skin${id}`} cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#fff2e0" stopOpacity={0.55} />
          <stop offset="0.35" stopColor={look.skin} />
          <stop offset="1" stopColor={look.skinShade} />
        </radialGradient>
      </defs>
      {body && <ellipse cx={200} cy={728} rx={170} ry={22} fill="#000" opacity={0.28} />}
      <g transform={`translate(${P.lean} ${P.bob})`}>
        {body && (
          <>
            {/* ноги */}
            <g transform="translate(160 536)">
              <Limb w={64} l1={92} l2={92} a={P.lL * -1} b={P.kL} fill={`url(#pants${id})`} fill2={`url(#pants${id})`} foot side={1} />
            </g>
            <g transform="translate(240 536)">
              <Limb w={64} l1={92} l2={92} a={P.lR * 1} b={P.kR} fill={`url(#pants${id})`} fill2={`url(#pants${id})`} foot side={-1} />
            </g>
            {/* задняя рука (правая) */}
            <g transform="translate(290 304)">
              <Limb w={52} l1={116} l2={104} a={P.aR} b={P.eR} fill={look.topDark} fill2={look.topDark} hand={look.skin} side={-1} />
            </g>
            {/* торс */}
            <rect x={108} y={262} width={184} height={290} rx={52} fill={`url(#top${id})`} stroke={INK} strokeWidth={5} />
            <path d="M 160 262 Q 200 322 240 262" fill={look.topDark} stroke={INK} strokeWidth={5} />
            <rect x={150} y={452} width={100} height={56} rx={18} fill={look.topDark} opacity={0.4} />
            <path d="M 126 300 Q 118 420 130 520" stroke="#fff" strokeWidth={6} opacity={0.15} fill="none" strokeLinecap="round" />
            {/* передняя рука (левая) */}
            <g transform="translate(110 304)">
              <Limb w={52} l1={116} l2={104} a={P.aL} b={P.eL} fill={look.top} fill2={look.top} hand={look.skin} side={1} />
            </g>
          </>
        )}
        <g transform={`rotate(${P.tilt + tremble} 200 260)`}>
          <rect x={166} y={236} width={68} height={48} fill={look.skinShade} stroke={INK} strokeWidth={5} />
          <circle cx={84} cy={150} r={25} fill={`url(#skin${id})`} stroke={INK} strokeWidth={5} />
          <circle cx={316} cy={150} r={25} fill={`url(#skin${id})`} stroke={INK} strokeWidth={5} />
          <ellipse cx={200} cy={140} rx={120} ry={126} fill={`url(#skin${id})`} stroke={INK} strokeWidth={6} />
          {look.bun && <circle cx={200} cy={-6} r={44} fill={look.hair} stroke={INK} strokeWidth={5} />}
          {!look.bald && (
            <>
              <path d="M 82 122 Q 74 14 200 10 Q 326 14 318 122 Q 296 60 200 54 Q 104 60 82 122 Z" fill={look.hair} stroke={INK} strokeWidth={5} />
              <path d="M 118 50 Q 150 22 196 40 Q 150 44 130 82 Z" fill="#fff" opacity={0.14} />
            </>
          )}
          {look.cap && (
            <>
              <path d="M 78 100 Q 80 -4 200 -4 Q 320 -4 322 100 Q 200 62 78 100 Z" fill={look.cap} stroke={INK} strokeWidth={5} />
              <path d="M 150 86 Q 320 60 372 112 Q 330 128 190 112 Z" fill={look.cap} stroke={INK} strokeWidth={5} />
              <path d="M 120 20 Q 160 4 210 12" fill="none" stroke="#fff" strokeWidth={6} opacity={0.2} strokeLinecap="round" />
            </>
          )}
          {eye(140)}
          {eye(260)}
          {look.lashes && <path d="M 112 122 L 100 112 M 124 112 L 118 98 M 288 122 L 300 112 M 276 112 L 282 98" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
          {look.glasses && (
            <g fill="none" stroke={INK} strokeWidth={6}>
              <ellipse cx={140} cy={140} rx={40} ry={36} />
              <ellipse cx={260} cy={140} rx={40} ry={36} />
              <path d="M 180 138 Q 200 128 220 138" />
              <path d="M 100 134 L 84 128 M 300 134 L 316 128" />
            </g>
          )}
          <path d={brow(-1)} stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
          <path d={brow(1)} stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
          <path d="M 196 160 Q 186 190 206 192" fill="none" stroke={look.skinShade} strokeWidth={6} strokeLinecap="round" />
          {look.mustache && <path d="M 150 206 Q 176 190 200 204 Q 224 190 250 206 Q 224 218 200 212 Q 176 218 150 206 Z" fill={look.hair} stroke={INK} strokeWidth={4} />}
          {look.beard && <path d="M 96 190 Q 120 330 200 330 Q 280 330 304 190 Q 260 252 200 252 Q 140 252 96 190 Z" fill={look.beard} stroke={INK} strokeWidth={5} />}
          {mouth()}
          {(emotion === "scared" || emotion === "relieved") && (
            <>
              <ellipse cx={108} cy={192} rx={20} ry={11} fill="#ef8f86" opacity={0.55} />
              <ellipse cx={292} cy={192} rx={20} ry={11} fill="#ef8f86" opacity={0.55} />
            </>
          )}
          {(emotion === "scared" || emotion === "shock") && (
            <path d={`M 318 ${70 + ((f * 2) % 40)} q 14 24 0 36 q -14 -12 0 -36 Z`} fill="#8fd4ff" stroke={INK} strokeWidth={3} />
          )}
          {tint && <ellipse cx={200} cy={140} rx={120} ry={126} fill={tint} opacity={0.2} />}
        </g>
      </g>
    </g>
  );
};
