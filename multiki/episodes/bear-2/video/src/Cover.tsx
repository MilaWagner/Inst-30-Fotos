import React from "react";
import { Hero, Look } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";
import { Bear } from "./Bear";
import { Village } from "./BearBase";

const HERO: Look = { skin: "#e8b48c", skinShade: "#c98f68", hair: "#1c1c22", top: "#e0a526", topDark: "#a8751a", pants: "#3a4252", glasses: true };

export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <Svg>
      <Village />
      <rect width={W} height={H} fill="#0a0a24" opacity={0.25} />
      <Bear x={330} y={1480} mode="lunge" s={1.45} hungry />
      <Hero emotion="shock" action="panic" look={HERO} x={600} y={1480 - 728 * 0.95 + 8} scale={0.95} flip />
      <text x={540} y={290} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#fff" stroke={INK} strokeWidth={32} paintOrder="stroke">ПОБЕЖИШЬ</text>
      <text x={540} y={440} textAnchor="middle" fontFamily={FONT} fontSize={110} fill="#fff" stroke={INK} strokeWidth={24} paintOrder="stroke">ОТ МЕДВЕДЯ —</text>
      <text x={540} y={620} textAnchor="middle" fontFamily={FONT} fontSize={170} fill="#ff6b6b" stroke={INK} strokeWidth={30} paintOrder="stroke">И ТЫ ТРУП</text>
      <rect x={90} y={1620} width={900} height={110} rx={28} fill="#ffd166" stroke={INK} strokeWidth={7} />
      <text x={540} y={1694} textAnchor="middle" fontFamily={FONT} fontSize={50} fill={INK}>ВОТ ЧТО ДЕЛАТЬ ВМЕСТО ЭТОГО</text>
    </Svg>
  </div>
);
