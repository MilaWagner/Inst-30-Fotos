import React from "react";
import { Hero } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";
import { ANYA, DRUNK } from "./Neighbor";

// обложка 1080x1920: крупное название + драматичная картинка
export const Cover: React.FC = () => (
  <div style={{ width: W, height: H, background: "#000" }}>
    <Svg>
      <defs>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a0a16" />
          <stop offset="0.6" stopColor="#1d0a26" />
          <stop offset="1" stopColor="#0a0610" />
        </linearGradient>
        <radialGradient id="cvl" cx="0.5" cy="0.55" r="0.6">
          <stop offset="0" stopColor="#ff4d6d" stopOpacity={0.55} />
          <stop offset="1" stopColor="#ff4d6d" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cv)" />
      <rect width={W} height={H} fill="url(#cvl)" />
      {/* дверь с топором */}
      <g transform="translate(560 760)">
        <rect x={-14} y={-14} width={420} height={1000} fill="#12060c" />
        <rect width={392} height={980} fill="#7a4b2a" stroke={INK} strokeWidth={8} />
        <rect x={40} y={50} width={312} height={380} rx={12} fill="#8a5a33" stroke={INK} strokeWidth={5} />
        <rect x={40} y={490} width={312} height={420} rx={12} fill="#8a5a33" stroke={INK} strokeWidth={5} />
        <circle cx={330} cy={470} r={18} fill="#ffd166" stroke={INK} strokeWidth={5} />
        {/* трещины */}
        <path d="M 196 180 L 150 40 M 196 180 L 280 60 M 196 180 L 120 300 M 196 180 L 290 310" stroke="#2a140a" strokeWidth={8} strokeLinecap="round" />
        {/* лезвие топора */}
        <g transform="translate(196 190) rotate(-14)">
          <path d="M -150 -120 L 80 -150 L 110 120 L -140 150 Z" fill="#0a0408" />
          <path d="M 20 -90 L 150 -100 L 160 100 L 30 110 Z" fill="#8c93a3" stroke={INK} strokeWidth={7} />
          <path d="M 28 -86 Q -150 -150 -120 0 Q -150 140 28 106 Z" fill="#dfe6f2" stroke={INK} strokeWidth={7} />
          <path d="M -90 -60 Q -120 0 -90 70" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.85} />
          <rect x={150} y={-30} width={150} height={26} rx={10} fill="#8a5a33" stroke={INK} strokeWidth={6} />
        </g>
      </g>
      {/* героиня */}
      <Hero emotion="scared" action="idle" look={ANYA} x={20} y={760} scale={1.05} belly />
      {/* заголовок */}
      <text x={540} y={380} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={190} fill="#fff" stroke={INK} strokeWidth={30} paintOrder="stroke">
        СОСЕД
      </text>
      <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={140} fill="#ff4d6d" stroke={INK} strokeWidth={30} paintOrder="stroke">
        С ТОПОРОМ
      </text>
      <text x={540} y={680} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill="#ffd166" stroke={INK} strokeWidth={18} paintOrder="stroke">
        а ты беременная
      </text>
    </Svg>
  </div>
);
