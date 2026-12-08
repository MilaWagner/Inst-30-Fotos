import React from "react";
import { Hero, Look } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";

const MAN: Look = { skin: "#e0b08a", skinShade: "#b98560", hair: "#3b2a1c", beard: "#4a3321", top: "#4f7a4a", topDark: "#365634", pants: "#3a3d48", cap: "#8a5a34" };

export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <Svg>
      <defs>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2540" /><stop offset="1" stopColor="#7d90b8" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cv)" />
      {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={(i * 173) % W} cy={(i * 83) % 1300} r={2 + (i % 3)} fill="#fff" opacity={0.75} />)}
      {[[70, 1.1], [980, 1.25], [300, 0.75], [800, 0.8]].map(([x, s], i) => (
        <g key={i} transform={`translate(${x} 1360) scale(${s})`}>
          <rect x={-12} y={-40} width={24} height={50} fill="#2e2018" stroke={INK} strokeWidth={4} />
          {[0, 1, 2].map((k) => <path key={k} d={`M -${130 - k * 28} ${-40 - k * 110} L 0 ${-190 - k * 110} L ${130 - k * 28} ${-40 - k * 110} Z`} fill="#1f3d2e" stroke={INK} strokeWidth={5} />)}
        </g>
      ))}
      <rect y={1330} width={W} height={H} fill="#eef4fb" />
      <rect y={1390} width={W} height={H} fill="#d6e2f2" />
      <rect x={470} y={1340} width={520} height={170} rx={16} fill="#241810" stroke={INK} strokeWidth={7} />
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M ${490 + i * 50} ${1330 + (i % 2) * 8} l 46 ${-14 + (i % 3) * 10}`} stroke={INK} strokeWidth={18} strokeLinecap="round" />)}
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M ${490 + i * 50} ${1330 + (i % 2) * 8} l 46 ${-14 + (i % 3) * 10}`} stroke="#a8794a" strokeWidth={10} strokeLinecap="round" />)}
      <path d="M 480 1318 Q 730 1210 980 1318 Z" fill="#fff" stroke={INK} strokeWidth={6} />
      <circle cx={740} cy={1130} r={110} fill="#ff4d4d" stroke={INK} strokeWidth={10} />
      <path d="M 690 1080 L 790 1180 M 790 1080 L 690 1180" stroke="#fff" strokeWidth={26} strokeLinecap="round" />
      <text x={540} y={250} textAnchor="middle" fontFamily={FONT} fontSize={92} fill="#fff" stroke={INK} strokeWidth={18} paintOrder="stroke">РОЕШЬ ЗЕМЛЯНКУ</text>
      <text x={540} y={355} textAnchor="middle" fontFamily={FONT} fontSize={92} fill="#fff" stroke={INK} strokeWidth={18} paintOrder="stroke">НА ЗИМУ?</text>
      <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontSize={178} fill="#ff6b6b" stroke={INK} strokeWidth={32} paintOrder="stroke">НЕ КЛАДИ</text>
      <text x={540} y={715} textAnchor="middle" fontFamily={FONT} fontSize={158} fill="#fff" stroke={INK} strokeWidth={30} paintOrder="stroke">КРЫШУ ИЗ</text>
      <text x={540} y={868} textAnchor="middle" fontFamily={FONT} fontSize={124} fill="#ffd166" stroke={INK} strokeWidth={26} paintOrder="stroke">ОДНИХ ВЕТОК</text>
      <Hero emotion="determined" action="point" look={MAN} x={70} y={1480 - 728 * 0.8 + 8} scale={0.8} />
      <rect x={160} y={1600} width={760} height={120} rx={30} fill="#4cd37b" stroke={INK} strokeWidth={8} />
      <text x={540} y={1682} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={INK}>ВОТ ЧТО ДЕРЖИТ</text>
    </Svg>
  </div>
);
