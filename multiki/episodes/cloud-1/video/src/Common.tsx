import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

export const W = 1080;
export const H = 1920;
export const INK = "#1b1424";
export const FONT = "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif";
export const out = Easing.out(Easing.cubic);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Cam: React.FC<{
  dur: number;
  z0?: number;
  z1?: number;
  px?: number;
  py?: number;
  ox?: number;
  oy?: number;
  children: React.ReactNode;
}> = ({ dur, z0 = 1, z1 = 1.14, px = 0, py = 0, ox = 540, oy = 900, children }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  const z = z0 + (z1 - z0) * t;
  const tx = px * t;
  const ty = py * t;
  // удар при смене сцены
  const punch = interpolate(f, [0, 7], [1.03, 1], { ...clamp, easing: out });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: `${ox}px ${oy}px`,
        transform: `translate(${tx}px, ${ty}px) scale(${z * punch})`,
      }}
    >
      {children}
    </div>
  );
};

export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, ...style }}>
    {children}
  </svg>
);

