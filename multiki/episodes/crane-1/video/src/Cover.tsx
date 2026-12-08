import React from "react";
import { Svg, FONT } from "./Common";
import { Hero } from "./Hero3";
import { WORKER } from "./Crane";

export const Cover: React.FC = () => {
  const s = 0.62;
  return (
    <div style={{ width: 1080, height: 1920, position: "relative", overflow: "hidden", background: "#000" }}>
      <Svg>
        <defs>
          <linearGradient id="csky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a2146" />
            <stop offset="0.55" stopColor="#d9503c" />
            <stop offset="1" stopColor="#ffc46a" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#csky)" />
        {Array.from({ length: 16 }).map((_, i) => {
          const h = 220 + ((i * 97) % 340);
          return <rect key={i} x={i * 72 - 10} y={1760 - h} width={64} height={h} fill="#0f1730" opacity={0.85} />;
        })}
        <rect y={1760} width={1080} height={200} fill="#22222b" />
        {/* башня */}
        <g stroke="#f2b01e" strokeWidth={14} strokeLinecap="round">
          <line x1={760} y1={1010} x2={760} y2={1760} />
          <line x1={900} y1={1010} x2={900} y2={1760} />
          {Array.from({ length: 10 }).map((_, i) => (
            <g key={i} strokeWidth={7}>
              <line x1={760} y1={1010 + i * 75} x2={900} y2={1085 + i * 75} />
              <line x1={900} y1={1010 + i * 75} x2={760} y2={1085 + i * 75} />
            </g>
          ))}
        </g>
        {/* стрела */}
        <g stroke="#f2b01e" strokeWidth={12} strokeLinecap="round">
          <line x1={40} y1={1010} x2={940} y2={1010} />
          <line x1={40} y1={920} x2={940} y2={920} />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={40 + i * 75} y1={1010} x2={115 + i * 75} y2={920} strokeWidth={6} />
          ))}
        </g>
        <rect x={40} y={1010} width={900} height={18} fill="#40404c" stroke="#10131c" strokeWidth={4} />
        {/* падающая лестница */}
        <g transform="translate(150 1500) rotate(-28)">
          <rect x={-34} y={-190} width={12} height={380} fill="#d6d9e3" stroke="#10131c" strokeWidth={4} />
          <rect x={22} y={-190} width={12} height={380} fill="#d6d9e3" stroke="#10131c" strokeWidth={4} />
          {Array.from({ length: 10 }).map((_, i) => (
            <rect key={i} x={-34} y={-170 + i * 38} width={68} height={9} fill="#d6d9e3" stroke="#10131c" strokeWidth={3} />
          ))}
        </g>
        <g stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.85}>
          <line x1={270} y1={1100} x2={225} y2={1300} strokeDasharray="4 22" />
        </g>
        <Hero emotion="shock" action="panic" look={WORKER} x={420 - 200 * s} y={1028 - 728 * s} scale={s} />
      </Svg>
      {/* заголовок */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 110, textAlign: "center", fontFamily: FONT, fontWeight: 900, textTransform: "uppercase", lineHeight: 1.0 }}>
        <div style={{ fontSize: 140, color: "#fff", WebkitTextStroke: "14px #10131c", paintOrder: "stroke fill", textShadow: "0 10px 0 #10131c" }}>ЛЕСТНИЦЫ</div>
        <div style={{ fontSize: 104, color: "#ffd23c", WebkitTextStroke: "14px #10131c", paintOrder: "stroke fill", textShadow: "0 10px 0 #10131c" }}>НЕТ. 30 МЕТРОВ</div>
        
      </div>
    </div>
  );
};
