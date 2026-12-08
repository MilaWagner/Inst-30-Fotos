import React from "react";
import { Hero, Look } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";

const MAN: Look = { skin: "#e8b48e", skinShade: "#c28a64", hair: "#2b2b33", top: "#2f9e9a", topDark: "#1f6f6c", pants: "#3a3f55", glasses: true, bald: true, beard: "#3a2d26" };

export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <Svg>
      <defs>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a0f2a" /><stop offset="0.6" stopColor="#4a1f35" /><stop offset="1" stopColor="#d9692b" /></linearGradient>
        <radialGradient id="cg" cx="0.5" cy="0.62" r="0.6"><stop offset="0" stopColor="#ffb347" stopOpacity={0.55} /><stop offset="1" stopColor="#ffb347" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cv)" />
      {[[0, 640, 150], [160, 760, 190], [380, 560, 170], [560, 700, 210], [790, 600, 160], [930, 720, 150]].map(([x, y, w], i) => (
        <rect key={i} x={x} y={y + 380} width={w + 4} height={H} fill="#0d0715" />
      ))}
      <rect y={1250} width={W} height={H} fill="#0d0715" />
      <rect width={W} height={H} fill="url(#cg)" />
      <text x={540} y={400} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#fff" stroke={INK} strokeWidth={30} paintOrder="stroke">СВЯЗИ НЕТ</text>
      <text x={540} y={540} textAnchor="middle" fontFamily={FONT} fontSize={104} fill="#ffd166" stroke={INK} strokeWidth={24} paintOrder="stroke">ВТОРЫЕ СУТКИ</text>
      <g transform="translate(740 1030) rotate(8)">
        <rect x={-170} y={-290} width={340} height={580} rx={46} fill="#101018" stroke="#e8e2d6" strokeWidth={9} />
        <rect x={-148} y={-264} width={296} height={528} rx={28} fill="#1b1f33" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-104 + i * 46} y={-120 - i * 26} width={30} height={34 + i * 26} fill="#667" />)}
        <path d="M -120 -170 L 120 -10" stroke="#ff4d4d" strokeWidth={18} strokeLinecap="round" />
        <text y={90} textAnchor="middle" fontFamily={FONT} fontSize={50} fill="#fff">НЕТ СЕТИ</text>
      </g>
      <Hero emotion="scared" action="phone" look={MAN} x={80} y={1330 - 728 * 1.0 + 8} scale={1.0} />
      <rect x={120} y={1500} width={840} height={110} rx={28} fill="#ff4d4d" stroke={INK} strokeWidth={7} />
      <text x={540} y={1578} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#fff">5 ДЕЛ ДО ТЕМНОТЫ</text>
    </Svg>
  </div>
);
