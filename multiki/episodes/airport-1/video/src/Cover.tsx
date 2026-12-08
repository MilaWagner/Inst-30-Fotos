import React from "react";
import { Hero, Look } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";

const MAN: Look = { skin: "#c98f68", skinShade: "#a56f4a", hair: "#2a2118", top: "#7a4bb0", topDark: "#563478", pants: "#2c3350", bald: true, mustache: true };

export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <Svg>
      <defs>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141a35" /><stop offset="0.55" stopColor="#3a2250" /><stop offset="1" stopColor="#6b1f2f" /></linearGradient>
        <radialGradient id="rg" cx="0.7" cy="0.62" r="0.5"><stop offset="0" stopColor="#ff4d4d" stopOpacity={0.45} /><stop offset="1" stopColor="#ff4d4d" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cv)" />
      <rect width={W} height={H} fill="url(#rg)" />
      <text x={540} y={290} textAnchor="middle" fontFamily={FONT} fontSize={184} fill="#fff" stroke={INK} strokeWidth={32} paintOrder="stroke">ЗАКРЫЛИ</text>
      <text x={540} y={470} textAnchor="middle" fontFamily={FONT} fontSize={164} fill="#ff6b6b" stroke={INK} strokeWidth={30} paintOrder="stroke">ТЕРМИНАЛ</text>
      <text x={540} y={620} textAnchor="middle" fontFamily={FONT} fontSize={90} fill="#fff" stroke={INK} strokeWidth={22} paintOrder="stroke">НЕ БЕГИ К ВЫХОДУ</text>
      {/* закрытый выход */}
      <rect x={600} y={760} width={400} height={720} fill="#7b8396" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M 600 ${760 + i * 60} H 1000`} stroke="#00000044" strokeWidth={5} />)}
      <rect x={640} y={690} width={320} height={64} rx={12} fill="#17a05a" stroke={INK} strokeWidth={6} />
      <text x={800} y={738} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff">ВЫХОД</text>
      <g transform="translate(800 1080)">
        <circle r={190} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={38} />
        <circle r={190} fill="none" stroke="#ff4d4d" strokeWidth={24} />
        <path d="M -132 -132 L 132 132" stroke={INK} strokeWidth={38} strokeLinecap="round" />
        <path d="M -132 -132 L 132 132" stroke="#ff4d4d" strokeWidth={24} strokeLinecap="round" />
      </g>
      <Hero emotion="scared" action="idle" look={MAN} x={20} y={1480 - 728 + 8} scale={1.0} />
      <rect x={140} y={1590} width={800} height={110} rx={28} fill="#4cd37b" stroke={INK} strokeWidth={7} />
      <text x={540} y={1664} textAnchor="middle" fontFamily={FONT} fontSize={56} fill={INK}>БЕГИ СЮДА</text>
    </Svg>
  </div>
);
