import React from "react";
import { Hero, Look } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";

const MAN: Look = { skin: "#f4d3b6", skinShade: "#d6a982", hair: "#c4561f", top: "#2f5fb3", topDark: "#1f4284", pants: "#6b5b4a" };

const Line: React.FC<{ y: number; fs: number; t: string; fill: string; sw: number; len: number }> = ({ y, fs, t, fill, sw, len }) => (
  <text x={540} y={y} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={fill} stroke={INK} strokeWidth={sw} paintOrder="stroke" textLength={len} lengthAdjust="spacingAndGlyphs">{t}</text>
);

export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <Svg>
      <defs>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b0d14" /><stop offset="0.55" stopColor="#1d2230" /><stop offset="1" stopColor="#3a1a1a" /></linearGradient>
        <radialGradient id="rg" cx="0.5" cy="0.62" r="0.5"><stop offset="0" stopColor="#ffd166" stopOpacity={0.45} /><stop offset="1" stopColor="#ffd166" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cv)" />
      <rect width={W} height={H} fill="url(#rg)" />
      <Line y={175} fs={150} t="ПОЕЗД ВСТАЛ" fill="#fff" sw={30} len={900} />
      <Line y={345} fs={190} t="В ТОННЕЛЕ —" fill="#ff6b6b" sw={34} len={960} />
      <Line y={470} fs={96} t="НЕ ОТКРЫВАЙ ДВЕРИ" fill="#fff" sw={22} len={960} />
      <Line y={580} fs={96} t="И НЕ ИДИ ПО ПУТЯМ." fill="#fff" sw={22} len={960} />
      <Line y={765} fs={160} t="СДЕЛАЙ ЭТО." fill="#ffd166" sw={30} len={900} />
      {/* тоннель */}
      <path d="M 300 1200 V 1000 Q 300 790 540 790 Q 780 790 780 1000 V 1200 Z" fill="#05060b" stroke="#3a3f4b" strokeWidth={14} />
      <circle cx={540} cy={960} r={34} fill="#ffe9a8" opacity={0.85} />
      <path d="M 532 990 L 330 1580 M 548 990 L 760 1580" stroke="#9aa3b0" strokeWidth={14} strokeLinecap="round" />
      <path d="M 580 990 L 960 1580" stroke="#ffd166" strokeWidth={18} strokeLinecap="round" />
      {[[640, 1190], [700, 1290], [610, 1130]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill="#fff" />)}
      {/* двери вагона */}
      <rect x={700} y={1000} width={340} height={600} rx={12} fill="#454c57" stroke={INK} strokeWidth={7} />
      <rect x={716} y={1016} width={150} height={568} fill="#8a93a0" stroke={INK} strokeWidth={7} />
      <rect x={874} y={1016} width={150} height={568} fill="#7e8793" stroke={INK} strokeWidth={7} />
      <rect x={734} y={1046} width={114} height={240} rx={10} fill="#06070d" stroke={INK} strokeWidth={5} />
      <rect x={892} y={1046} width={114} height={240} rx={10} fill="#06070d" stroke={INK} strokeWidth={5} />
      <g transform="translate(870 1300)">
        <circle r={150} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={32} />
        <circle r={150} fill="none" stroke="#ff4d4d" strokeWidth={20} />
        <path d="M -104 -104 L 104 104" stroke={INK} strokeWidth={32} strokeLinecap="round" />
        <path d="M -104 -104 L 104 104" stroke="#ff4d4d" strokeWidth={20} strokeLinecap="round" />
      </g>
      <Hero emotion="scared" action="idle" look={MAN} x={-50} y={1560 - 728 + 8} scale={1.0} />
    </Svg>
  </div>
);
