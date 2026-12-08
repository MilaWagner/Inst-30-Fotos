import React from "react";
import { Hero, Look } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";

const MAN: Look = { skin: "#e9b98f", skinShade: "#c48f66", hair: "#c48f66", top: "#7b5cc4", topDark: "#573f94", pants: "#3a3a46", bald: true, beard: "#4a3426" };

export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <Svg>
      <defs>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1430" /><stop offset="0.55" stopColor="#3a2a5c" /><stop offset="1" stopColor="#5a2a4a" /></linearGradient>
        <clipPath id="tubc"><rect x={98} y={1240} width={524} height={190} rx={30} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#cv)" />
      <text x={540} y={240} textAnchor="middle" fontFamily={FONT} fontSize={116} fill="#fff" stroke={INK} strokeWidth={30} paintOrder="stroke">ЗАПЕРЛИ ДОМА</text>
      <text x={540} y={370} textAnchor="middle" fontFamily={FONT} fontSize={112} fill="#fff" stroke={INK} strokeWidth={30} paintOrder="stroke">НА НЕДЕЛЮ —</text>
      <text x={540} y={600} textAnchor="middle" fontFamily={FONT} fontSize={200} fill="#ff6b6b" stroke={INK} strokeWidth={36} paintOrder="stroke">НЕ ПЕЙ</text>
      <text x={540} y={750} textAnchor="middle" fontFamily={FONT} fontSize={100} fill="#fff" stroke={INK} strokeWidth={28} paintOrder="stroke">ВОДУ ИЗ ВАННЫ</text>
      {/* ванна */}
      <rect x={80} y={1180} width={560} height={300} rx={46} fill="#e8ecf2" stroke={INK} strokeWidth={8} />
      <rect x={98} y={1200} width={524} height={250} rx={30} fill="#c9d2de" />
      <g clipPath="url(#tubc)"><rect x={98} y={1250} width={524} height={200} fill="#58b8ff" /></g>
      <rect x={110} y={1470} width={26} height={30} rx={8} fill="#8b93a1" stroke={INK} strokeWidth={5} />
      <rect x={584} y={1470} width={26} height={30} rx={8} fill="#8b93a1" stroke={INK} strokeWidth={5} />
      <g transform="translate(360 1010)">
        <circle r={170} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={34} />
        <circle r={170} fill="none" stroke="#ff4d4d" strokeWidth={20} />
        <path d="M -120 -120 L 120 120" stroke={INK} strokeWidth={34} strokeLinecap="round" />
        <path d="M -120 -120 L 120 120" stroke="#ff4d4d" strokeWidth={20} strokeLinecap="round" />
      </g>
      <Hero emotion="scared" action="idle" look={MAN} x={640} y={1500 - 728 * 1.05 + 8} scale={1.05} />
      <rect x={160} y={1650} width={760} height={110} rx={28} fill="#ff4d4d" stroke={INK} strokeWidth={7} />
      <text x={540} y={1724} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#fff">ОНА ДЛЯ ДРУГОГО</text>
    </Svg>
  </div>
);
