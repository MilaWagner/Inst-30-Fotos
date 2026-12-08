import React from "react";
import { Hero, Look } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";

const MAN: Look = { skin: "#c68e63", skinShade: "#a06c45", hair: "#1d1b24", top: "#7a5cc9", topDark: "#523d92", pants: "#2d3548", mustache: true };

export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <Svg>
      <defs>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1030" /><stop offset="0.6" stopColor="#2a1f4d" /><stop offset="1" stopColor="#4a1f3a" /></linearGradient>
        <radialGradient id="rg" cx="0.7" cy="0.62" r="0.55"><stop offset="0" stopColor="#ff4d4d" stopOpacity={0.4} /><stop offset="1" stopColor="#ff4d4d" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cv)" />
      <rect width={W} height={H} fill="url(#rg)" />
      <text x={540} y={250} textAnchor="middle" fontFamily={FONT} fontSize={100} fill="#fff" stroke={INK} strokeWidth={26} paintOrder="stroke">НОЧЬЮ ПРИШЛО</text>
      <text x={540} y={400} textAnchor="middle" fontFamily={FONT} fontSize={104} fill="#ff6b6b" stroke={INK} strokeWidth={30} paintOrder="stroke">«НЕ ВЫХОДИТЕ»</text>
      <text x={540} y={590} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#ffd166" stroke={INK} strokeWidth={34} paintOrder="stroke">НЕ ВЫХОДИ</text>
      {/* дверь */}
      <rect x={640} y={760} width={330} height={640} rx={8} fill="#3a2a22" stroke={INK} strokeWidth={7} />
      <rect x={662} y={782} width={286} height={596} fill="#7a4f33" stroke={INK} strokeWidth={6} />
      <rect x={690} y={812} width={230} height={230} fill="none" stroke="#a87049" strokeWidth={5} />
      <rect x={690} y={1090} width={230} height={230} fill="none" stroke="#a87049" strokeWidth={5} />
      <circle cx={900} cy={1080} r={16} fill="#e1c15a" stroke={INK} strokeWidth={5} />
      <g transform="translate(805 1070)">
        <circle r={170} fill="#ff4d4d" fillOpacity={0.2} stroke={INK} strokeWidth={34} />
        <circle r={170} fill="none" stroke="#ff4d4d" strokeWidth={22} />
        <path d="M -120 -120 L 120 120" stroke={INK} strokeWidth={34} strokeLinecap="round" />
        <path d="M -120 -120 L 120 120" stroke="#ff4d4d" strokeWidth={22} strokeLinecap="round" />
      </g>
      <Hero emotion="scared" action="phone" look={MAN} x={50} y={1480 - 728 + 8} scale={1.0} />
      <rect x={140} y={1590} width={800} height={110} rx={28} fill="#ff4d4d" stroke={INK} strokeWidth={7} />
      <text x={540} y={1664} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#fff">СДЕЛАЙ ТРИ ВЕЩИ</text>
    </Svg>
  </div>
);
