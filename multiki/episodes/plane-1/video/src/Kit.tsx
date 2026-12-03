import React from "react";
import { spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { FONT, INK } from "./Common";

export const GROUND = 1240;
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// герой: xc — центр, s — масштаб, ноги на линии ground
export const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; look: Look; flip?: boolean; ground?: number; body?: boolean; dy?: number; tint?: string }> = ({
  xc,
  s = 0.9,
  emotion = "calm",
  action = "idle",
  look,
  flip,
  ground = GROUND,
  body = true,
  dy = 0,
  tint,
}) => <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground + 8 - 728 * s + dy} scale={s} flip={flip} body={body} tint={tint} />;

export const usePop = (start: number, damping = 11) => {
  const f = useCurrentFrame();
  return spring({ frame: Math.max(0, f - start), fps: 30, config: { damping } });
};

// речевой пузырь с хвостиком вниз-влево
export const Bubble: React.FC<{ x: number; y: number; w?: number; lines: string[]; start?: number; fill?: string; color?: string; size?: number; tail?: number }> = ({
  x,
  y,
  w = 520,
  lines,
  start = 0,
  fill = "#fff",
  color = "#1b2a44",
  size = 56,
  tail = -1,
}) => {
  const k = usePop(start);
  const h = 40 + lines.length * (size + 14);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={44} fill={fill} stroke={INK} strokeWidth={7} />
      <path d={`M ${tail * 70 - 24} -2 L ${tail * 120} 60 L ${tail * 70 + 40} -2 Z`} fill={fill} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={tail * 70 - 22} y={-12} width={60} height={14} fill={fill} />
      {lines.map((t, i) => (
        <text key={i} x={0} y={-h + 20 + (i + 1) * (size + 6) - 8} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={color}>
          {t}
        </text>
      ))}
    </g>
  );
};

export const Check: React.FC<{ x: number; y: number; r?: number; start?: number }> = ({ x, y, r = 80, start = 0 }) => {
  const k = usePop(start, 9);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={r} fill="#3ddc84" stroke={INK} strokeWidth={7} />
      <path d={`M ${-r * 0.5} 4 L ${-r * 0.14} ${r * 0.42} L ${r * 0.52} ${-r * 0.34}`} fill="none" stroke="#fff" strokeWidth={r * 0.24} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

export const Slash: React.FC<{ x: number; y: number; r?: number; start?: number; col?: string }> = ({ x, y, r = 100, start = 0, col = "#ff4d6d" }) => {
  const k = usePop(start, 12);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={r} fill="none" stroke={col} strokeWidth={13} />
      <line x1={-r * 0.7} y1={r * 0.7} x2={r * 0.7} y2={-r * 0.7} stroke={col} strokeWidth={13} strokeLinecap="round" />
    </g>
  );
};

// корпус телефона (экран внутри — children в координатах -w/2..w/2, -h/2..h/2)
export const Phone: React.FC<{ x: number; y: number; w?: number; h?: number; rot?: number; scale?: number; screen?: string; children?: React.ReactNode; glow?: string }> = ({
  x,
  y,
  w = 520,
  h = 940,
  rot = 0,
  scale = 1,
  screen = "#fff",
  children,
  glow,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    {glow && <rect x={-w / 2 - 20} y={-h / 2 - 20} width={w + 40} height={h + 40} rx={74} fill={glow} opacity={0.35} />}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={62} fill="#14151c" stroke={INK} strokeWidth={8} />
    <rect x={-w / 2 + 18} y={-h / 2 + 18} width={w - 36} height={h - 36} rx={46} fill={screen} />
    <rect x={-60} y={-h / 2 + 30} width={120} height={22} rx={11} fill="#14151c" />
    {children}
  </g>
);
