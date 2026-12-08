import React from "react";
import { Hero, Look } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";

const MAN: Look = { skin: "#e9bd96", skinShade: "#c8946c", hair: "#c9ccd4", top: "#3b6fb5", topDark: "#27497a", pants: "#2b2f3a" };
const T: React.CSSProperties = {};
void T;

export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <Svg>
      <defs>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1530" /><stop offset="0.6" stopColor="#2a2040" /><stop offset="1" stopColor="#4a1f2c" /></linearGradient>
        <radialGradient id="rg" cx="0.66" cy="0.7" r="0.5"><stop offset="0" stopColor="#ffcf6a" stopOpacity={0.5} /><stop offset="1" stopColor="#ffcf6a" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cv)" />
      <rect width={W} height={H} fill="url(#rg)" />
      <text x={540} y={230} textAnchor="middle" fontFamily={FONT} fontSize={176} fill="#fff" stroke={INK} strokeWidth={34} paintOrder="stroke">УВИДЕЛ</text>
      <text x={540} y={380} textAnchor="middle" fontFamily={FONT} fontSize={116} fill="#ff6b6b" stroke={INK} strokeWidth={28} paintOrder="stroke">ПРЕСТУПЛЕНИЕ</text>
      <text x={540} y={530} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#fff" stroke={INK} strokeWidth={30} paintOrder="stroke">В ОКНЕ —</text>
      <text x={540} y={660} textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#ffd166" stroke={INK} strokeWidth={26} paintOrder="stroke">НЕ ВКЛЮЧАЙ СВЕТ.</text>
      <text x={540} y={780} textAnchor="middle" fontFamily={FONT} fontSize={104} fill="#fff" stroke={INK} strokeWidth={26} paintOrder="stroke">ВОТ ПОЧЕМУ.</text>
      {/* дом напротив */}
      <rect x={430} y={900} width={600} height={800} fill="#1a2036" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 3 }).map((__, c) => {
        const key = r === 2 && c === 1;
        const lit = (r * 5 + c * 2) % 4 < 1;
        return <rect key={r + "_" + c} x={460 + c * 190} y={930 + r * 150} width={150} height={110} fill={key ? "#ffcf6a" : lit ? "#7a6a46" : "#10142a"} stroke={INK} strokeWidth={5} />;
      }))}
      <g transform="translate(725 1335)">
        <path d="M -42 0 V -34 a 18 18 0 0 1 36 0 V 0 Z" fill="#1b1424" />
        <circle cx={-24} cy={-66} r={12} fill="#1b1424" />
        <path d="M 14 0 V -44 a 18 18 0 0 1 36 0 V 0 Z" fill="#1b1424" transform="rotate(14 32 0)" />
        <circle cx={32} cy={-80} r={12} fill="#1b1424" />
      </g>
      {/* лампа с запретом */}
      <g transform="translate(400 1480) scale(0.8)">
        <path d="M -70 -110 L 70 -110 L 105 -10 L -105 -10 Z" fill="#ffd166" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <rect x={-9} y={-10} width={18} height={130} fill="#8a8f9c" stroke={INK} strokeWidth={6} />
        <rect x={-70} y={116} width={140} height={26} rx={9} fill="#8a8f9c" stroke={INK} strokeWidth={6} />
        <circle cy={20} r={190} fill="#ff4d4d" fillOpacity={0.15} stroke={INK} strokeWidth={38} />
        <circle cy={20} r={190} fill="none" stroke="#ff4d4d" strokeWidth={24} />
        <path d="M -132 -112 L 132 152" stroke={INK} strokeWidth={38} strokeLinecap="round" />
        <path d="M -132 -112 L 132 152" stroke="#ff4d4d" strokeWidth={24} strokeLinecap="round" />
      </g>
      <Hero emotion="shock" action="idle" look={MAN} x={-60} y={1700 - 728 + 8} scale={0.9} flip={false} />
    </Svg>
  </div>
);
