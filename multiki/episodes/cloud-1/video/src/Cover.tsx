import React from "react";
import { Svg, W, H, INK, FONT } from "./Common";
import { Hero, Look } from "./Hero3";

const HERO: Look = { skin: "#f0c3a0", skinShade: "#d19b75", hair: "#b5532a", top: "#2f9e8f", topDark: "#1f6d63", pants: "#3a3f55", beard: "#9a4421" };
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const stroke = { fontFamily: FONT, fontWeight: 900, paintOrder: "stroke fill" } as const;

export const Cover: React.FC = () => (
  <Svg>
    <defs>
      <linearGradient id="cs" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a8bd2a" />
        <stop offset="1" stopColor="#ecefb0" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#cs)" />
    {Array.from({ length: 16 }).map((_, i) => (
      <circle key={i} cx={hash(i) * 1080} cy={120 + hash(i + 20) * 700} r={150 + hash(i + 40) * 170} fill={i % 2 ? "#d3e631" : "#b2c91f"} opacity={0.9} />
    ))}
    {Array.from({ length: 7 }).map((_, i) => {
      const bx = i * 170 - 40;
      const bh = 300 + hash(i + 5) * 300;
      return (
        <g key={i}>
          <rect x={bx} y={1480 - bh} width={150} height={bh + 200} fill="#46536e" stroke={INK} strokeWidth={5} />
          {Array.from({ length: Math.floor(bh / 90) }).map((_, r) =>
            [0, 1].map((c) => <rect key={`${r}${c}`} x={bx + 22 + c * 62} y={1480 - bh + 28 + r * 90} width={42} height={54} fill={hash(i * 9 + r + c) > 0.5 ? "#ffe9a0" : "#2f3a54"} />)
          )}
        </g>
      );
    })}
    <rect x={0} y={1480} width={W} height={H} fill="#3a2f27" />
    <g transform="translate(120 1190)">
      <Hero emotion="shock" action="panic" look={HERO} scale={0.9} />
    </g>
    <rect x={40} y={190} width={1000} height={760} rx={50} fill="#16120f" opacity={0.55} />
    <text x={540} y={330} textAnchor="middle" fontSize={122} fill="#fff" stroke="#16120f" strokeWidth={22} {...stroke}>НАД РАЙОНОМ</text>
    <text x={540} y={462} textAnchor="middle" fontSize={98} fill="#d7f04a" stroke="#16120f" strokeWidth={22} {...stroke}>ЖЁЛТОЕ ОБЛАКО.</text>
    <text x={540} y={680} textAnchor="middle" fontSize={190} fill="#ff3d5e" stroke="#16120f" strokeWidth={26} {...stroke}>НЕ БЕГИ</text>
    <text x={540} y={880} textAnchor="middle" fontSize={160} fill="#ff3d5e" stroke="#16120f" strokeWidth={26} {...stroke}>К ВЫХОДУ</text>
  </Svg>
);
