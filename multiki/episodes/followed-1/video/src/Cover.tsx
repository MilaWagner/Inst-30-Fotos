import React from "react";
import { Hero } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";
import { MAN, Street, Stalker } from "./Scenes";

export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <Street id="cv" lamps={[900]} />
    <Svg>
      <defs><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.6} /><stop offset="0.8" stopColor="#000" stopOpacity={0.4} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient></defs><rect width={W} height={820} fill="url(#fd)" />
      <text x={540} y={250} textAnchor="middle" fontFamily={FONT} fontSize={118} fill="#fff" stroke={INK} strokeWidth={26} paintOrder="stroke">ИДУТ ЗА ТОБОЙ</text>
      <text x={540} y={450} textAnchor="middle" fontFamily={FONT} fontSize={200} fill="#ff6b6b" stroke={INK} strokeWidth={34} paintOrder="stroke">НОЧЬЮ?</text>
      <text x={540} y={610} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#fff" stroke={INK} strokeWidth={22} paintOrder="stroke">НЕ БЕГИ ДОМОЙ</text>
      <Stalker x={170} s={1.05} ground={1480} f={0} />
      <Hero emotion="scared" action="idle" look={MAN} x={480} y={1480 - 728 + 8} scale={1.0} />
      <rect x={140} y={1590} width={800} height={110} rx={28} fill="#ff4d4d" stroke={INK} strokeWidth={7} />
      <text x={540} y={1664} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#fff">СНАЧАЛА СДЕЛАЙ ЭТО</text>
    </Svg>
  </div>
);
