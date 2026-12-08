import React from "react";
import { Hero, Look } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";

const MAN: Look = { skin: "#f0c9a0", skinShade: "#cf9f72", hair: "#d4a53a", top: "#3f9e63", topDark: "#2a6e43", pants: "#4a3b2e" };

export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <Svg>
      <defs>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14161d" /><stop offset="0.55" stopColor="#3a1f28" /><stop offset="1" stopColor="#6b1f1f" /></linearGradient>
        <linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#10131a" /></linearGradient>
        <radialGradient id="rg" cx="0.65" cy="0.65" r="0.55"><stop offset="0" stopColor="#ff4d4d" stopOpacity={0.45} /><stop offset="1" stopColor="#ff4d4d" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cv)" />
      <rect width={W} height={H} fill="url(#rg)" />
      <text x={540} y={300} textAnchor="middle" fontFamily={FONT} fontSize={236} fill="#fff" stroke={INK} strokeWidth={36} paintOrder="stroke">НЕ ЛЕЗЬ</text>
      <text x={540} y={490} textAnchor="middle" fontFamily={FONT} fontSize={176} fill="#ff6b6b" stroke={INK} strokeWidth={34} paintOrder="stroke">В ШАХТУ,</text>
      <text x={540} y={630} textAnchor="middle" fontFamily={FONT} fontSize={94} fill="#fff" stroke={INK} strokeWidth={24} paintOrder="stroke">ЕСЛИ ЛИФТ ВСТАЛ</text>
      {/* двери */}
      <rect x={482} y={802} width={556} height={686} rx={10} fill="#454c57" stroke={INK} strokeWidth={7} />
      <rect x={500} y={820} width={240} height={650} fill="#b3bbc6" stroke={INK} strokeWidth={7} />
      <rect x={740} y={820} width={80} height={650} fill="url(#sh)" />
      <path d="M 780 820 V 1470" stroke="#3a3f4b" strokeWidth={5} />
      <rect x={820} y={820} width={198} height={650} fill="#a7b0bb" stroke={INK} strokeWidth={7} />
      <rect x={520} y={840} width={200} height={610} fill="none" stroke="#ffffff66" strokeWidth={4} />
      <rect x={840} y={840} width={158} height={610} fill="none" stroke="#ffffff66" strokeWidth={4} />
      <rect x={640} y={700} width={140} height={78} rx={12} fill="#10121a" stroke={INK} strokeWidth={5} />
      <text x={710} y={764} textAnchor="middle" fontFamily={FONT} fontSize={64} fill="#ff4d4d">7</text>
      <g transform="translate(760 1160)">
        <circle r={190} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={38} />
        <circle r={190} fill="none" stroke="#ff4d4d" strokeWidth={24} />
        <path d="M -132 -132 L 132 132" stroke={INK} strokeWidth={38} strokeLinecap="round" />
        <path d="M -132 -132 L 132 132" stroke="#ff4d4d" strokeWidth={24} strokeLinecap="round" />
      </g>
      <Hero emotion="scared" action="idle" look={MAN} x={50} y={1480 - 728 + 8} scale={1.0} />
      <rect x={160} y={1590} width={760} height={110} rx={28} fill="#ff4d4d" stroke={INK} strokeWidth={7} />
      <text x={540} y={1664} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#fff">СДЕЛАЙ ВОТ ЭТО</text>
    </Svg>
  </div>
);
