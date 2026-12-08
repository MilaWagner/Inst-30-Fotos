import React from "react";
import { Svg, W, H, INK, FONT } from "./Common";
import { Hero, Look } from "./Hero3";

const HERO: Look = { skin: "#f0c3a0", skinShade: "#d19b75", hair: "#b5532a", top: "#2f9e8f", topDark: "#1f6d63", pants: "#3a3f55", beard: "#9a4421" };
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const T = { fontFamily: FONT, fontWeight: 900, paintOrder: "stroke fill", strokeLinejoin: "round" } as const;

// Стиль: яркая серия как у Sunken Archives — огромный белый курсив с чёрной обводкой + красная «кисточная» плашка
export const Cover2: React.FC = () => (
  <Svg>
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b0d1f" /><stop offset="0.55" stopColor="#3a1230" /><stop offset="1" stopColor="#7a1020" />
      </linearGradient>
      <radialGradient id="gl" cx="0.5" cy="0.62" r="0.6"><stop offset="0" stopColor="#d7f04a" stopOpacity={0.75} /><stop offset="1" stopColor="#d7f04a" stopOpacity={0} /></radialGradient>
      <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="26" /></filter>
    </defs>
    <rect width={W} height={H} fill="url(#bg)" />
    <rect width={W} height={H} fill="url(#gl)" />
    {/* лучи драмы */}
    {Array.from({ length: 14 }).map((_, i) => (
      <polygon key={i} points={`540,1150 ${-300 + i * 140},0 ${-230 + i * 140},0`} fill="#fff" opacity={0.045} />
    ))}
    {/* желтое облако */}
    {Array.from({ length: 12 }).map((_, i) => (
      <circle key={i} cx={hash(i) * 1080} cy={880 + hash(i + 9) * 260} r={170 + hash(i + 30) * 150} fill={i % 2 ? "#d3e631" : "#b2c91f"} opacity={0.85} />
    ))}
    {/* дома */}
    {Array.from({ length: 7 }).map((_, i) => {
      const bx = i * 170 - 40; const bh = 380 + hash(i + 5) * 380;
      return (
        <g key={i}>
          <rect x={bx} y={1560 - bh} width={150} height={bh + 400} fill="#2b2f4a" stroke={INK} strokeWidth={6} />
          {Array.from({ length: Math.floor(bh / 95) }).map((_, r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={bx + 22 + c * 62} y={1560 - bh + 28 + r * 95} width={42} height={56} fill={hash(i * 9 + r + c) > 0.55 ? "#ffd166" : "#1c2036"} />))}
        </g>
      );
    })}
    <rect x={0} y={1560} width={W} height={400} fill="#1a1218" />
    <g transform="translate(260 1230)"><Hero emotion="shock" action="panic" look={HERO} scale={1.0} /></g>
    {/* заголовок */}
    <g transform="translate(80 0) translate(540 0) skewX(-9) translate(-540 0)">
      <text x={560} y={235} textAnchor="middle" fontSize={178} fill="#fff" stroke="#000" strokeWidth={34} {...T}>ЖЁЛТОЕ</text>
      <text x={560} y={410} textAnchor="middle" fontSize={178} fill="#fff" stroke="#000" strokeWidth={34} {...T}>ОБЛАКО</text>
      <g filter="url(#rough)"><rect x={40} y={470} width={930} height={330} fill="#e5101f" stroke="#000" strokeWidth={10} /></g>
      <text x={550} y={620} textAnchor="middle" fontSize={150} fill="#fff" stroke="#000" strokeWidth={16} {...T}>НЕ БЕГИ</text><text x={550} y={770} textAnchor="middle" fontSize={150} fill="#fff" stroke="#000" strokeWidth={16} {...T}>К ВЫХОДУ</text>
    </g>
  </Svg>
);
