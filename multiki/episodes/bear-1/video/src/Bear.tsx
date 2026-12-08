import React from "react";
import { useCurrentFrame } from "remotion";

const INK = "#1c1a24";
const FUR = "#6a4630";
const FURD = "#45291b";
const FURL = "#8a5d3d";
const MUZ = "#c79a6e";

export type BearMode = "walk" | "idle" | "sniff" | "stand" | "sit" | "lunge";

const Leg: React.FC<{ hx: number; hy: number; a: number; fill: string }> = ({ hx, hy, a, fill }) => (
  <g transform={`translate(${hx} ${hy}) rotate(${a})`}>
    <rect x={-27} y={-10} width={54} height={132} rx={25} fill={fill} stroke={INK} strokeWidth={5} />
    <ellipse cx={6} cy={122} rx={38} ry={16} fill={FURD} stroke={INK} strokeWidth={5} />
  </g>
);

// медведь смотрит вправо; (x, y) — центр между лапами на земле
export const Bear: React.FC<{
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  mode?: BearMode;
  phase?: number;
  drool?: boolean;
  hungry?: boolean;
}> = ({ x, y, s = 0.95, flip, mode = "idle", phase = 0, drool, hungry }) => {
  const f = useCurrentFrame() + phase;
  const sn = Math.sin;
  const p = f / 4.2;
  let sw = 0;
  let bob = sn(f / 14) * 2;
  if (mode === "walk") {
    sw = sn(p) * 24;
    bob = -Math.abs(sn(p)) * 7;
  }
  if (mode === "lunge") {
    sw = sn(f / 2) * 38;
    bob = -Math.abs(sn(f / 2.2)) * 12;
  }
  const stand = mode === "stand";
  const sit = mode === "sit";
  const sniff = mode === "sniff";
  const headRot = sniff ? 28 + sn(f / 5) * 6 : stand ? -8 : sit ? -4 : sn(f / 30) * 3;
  const headDy = sniff ? 38 : 0;
  const bodyRot = stand ? -64 : sit ? -26 : 0;
  const pivotX = -110;
  const pivotY = -40;
  const frontA = stand ? 64 + 26 + sn(f / 6) * 5 : sw;
  const sitDy = sit ? 42 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={20} cy={8} rx={230} ry={24} fill="#000" opacity={0.25} />
      <g transform={`translate(0 ${bob + sitDy})`}>
        {/* задние лапы */}
        <Leg hx={-90} hy={-120} a={sit ? 0 : -sw} fill={FURD} />
        <g transform={`rotate(${bodyRot} ${pivotX} ${pivotY})`}>
          {/* дальняя передняя лапа */}
          <Leg hx={110} hy={-118} a={stand ? frontA - 12 : -sw} fill={FURD} />
          {/* горб и тело */}
          <ellipse cx={60} cy={-218} rx={98} ry={64} fill={FUR} stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={-150} rx={178} ry={106} fill={FUR} stroke={INK} strokeWidth={5} />
          <path d="M -120 -190 Q -20 -240 90 -222" stroke={FURL} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} />
          {/* голова */}
          <g transform={`translate(196 ${-170 + headDy}) rotate(${headRot})`}>
            <circle cx={-26} cy={-56} r={23} fill={FURD} stroke={INK} strokeWidth={5} />
            <circle cx={30} cy={-60} r={23} fill={FURD} stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={0} r={68} fill={FUR} stroke={INK} strokeWidth={5} />
            <ellipse cx={54} cy={20} rx={48} ry={33} fill={MUZ} stroke={INK} strokeWidth={5} />
            <ellipse cx={92} cy={6} rx={18} ry={13} fill={INK} />
            <path d="M 50 40 Q 70 52 96 38" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <circle cx={26} cy={-14} r={9} fill="#fff" stroke={INK} strokeWidth={3} />
            <circle cx={29} cy={-13} r={5} fill={INK} />
            {hungry && <path d="M 8 -32 L 44 -26" stroke={INK} strokeWidth={7} strokeLinecap="round" />}
            {drool && (
              <>
                <path d={`M 70 46 q 2 ${18 + ((f * 2) % 26)} 0 ${30 + ((f * 2) % 26)}`} stroke="#bfe6ff" strokeWidth={6} fill="none" strokeLinecap="round" />
                <circle cx={70} cy={80 + ((f * 2) % 26)} r={6} fill="#bfe6ff" />
              </>
            )}
          </g>
          {/* ближняя передняя лапа */}
          <Leg hx={150} hy={-112} a={stand ? frontA + 8 : sw} fill={FUR} />
        </g>
        <Leg hx={-140} hy={-118} a={sit ? 0 : sw} fill={FUR} />
      </g>
    </g>
  );
};
