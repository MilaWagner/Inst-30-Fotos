import React from "react";
import { Hero, Look } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";

const HERO: Look = { skin: "#b97a54", skinShade: "#945a3a", hair: "#e6e6ee", top: "#d6336c", topDark: "#9c2150", pants: "#27324f", glasses: true, cap: "#f2c230" };

export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <Svg>
      <defs>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f1a36" /><stop offset="0.55" stopColor="#1f3a66" /><stop offset="1" stopColor="#2b2a4a" /></linearGradient>
        <radialGradient id="rg" cx="0.35" cy="0.7" r="0.5"><stop offset="0" stopColor="#ff9a3c" stopOpacity={0.4} /><stop offset="1" stopColor="#ff9a3c" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cv)" />
      <rect width={W} height={H} fill="url(#rg)" />
      <text x={540} y={250} textAnchor="middle" fontFamily={FONT} fontSize={230} fill="#fff" stroke={INK} strokeWidth={36} paintOrder="stroke">НЕ</text>
      <text x={540} y={430} textAnchor="middle" fontFamily={FONT} fontSize={176} fill="#fff" stroke={INK} strokeWidth={34} paintOrder="stroke">ВКЛЮЧАЙ</text>
      <text x={540} y={590} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#ff6b6b" stroke={INK} strokeWidth={30} paintOrder="stroke">ДУХОВКУ,</text>
      <text x={540} y={700} textAnchor="middle" fontFamily={FONT} fontSize={68} fill="#fff" stroke={INK} strokeWidth={18} paintOrder="stroke">ЕСЛИ НЕТ ОТОПЛЕНИЯ</text>
      {/* духовка */}
      <g transform="translate(110 860)">
        <rect width={500} height={420} rx={22} fill="#c9ced6" stroke={INK} strokeWidth={9} />
        <rect x={50} y={100} width={400} height={270} rx={14} fill="#2a2a34" stroke={INK} strokeWidth={8} />
        <rect x={72} y={122} width={356} height={226} rx={8} fill="#ff9a3c" opacity={0.7} />
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={80 + i * 114} cy={50} r={22} fill="#10121a" stroke={INK} strokeWidth={5} />)}
      </g>
      <g transform="translate(360 1070)">
        <circle r={230} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={44} />
        <circle r={230} fill="none" stroke="#ff4d4d" strokeWidth={28} />
        <path d="M -160 -160 L 160 160" stroke={INK} strokeWidth={44} strokeLinecap="round" />
        <path d="M -160 -160 L 160 160" stroke="#ff4d4d" strokeWidth={28} strokeLinecap="round" />
      </g>
      <Hero emotion="scared" action="idle" look={HERO} x={560} y={1500 - 728 + 8} scale={1.0} />
      <rect x={160} y={1590} width={760} height={110} rx={28} fill="#ff4d4d" stroke={INK} strokeWidth={7} />
      <text x={540} y={1664} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#fff">ВОТ ЧТО ВМЕСТО</text>
    </Svg>
  </div>
);
