import React from "react";
import { Svg, W, H, INK, FONT } from "./Common";
import { Village, G, Snow } from "./BearScenes";
import { Bear } from "./Bear";

export const Cover: React.FC = () => (
  <div style={{ width: W, height: H, position: "relative", background: "#000" }}>
    <Svg>
      <defs>
        <linearGradient id="cvtop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a0620" stopOpacity={0.9} />
          <stop offset="1" stopColor="#0a0620" stopOpacity={0} />
        </linearGradient>
        <radialGradient id="cvred" cx="0.5" cy="0.62" r="0.7">
          <stop offset="0" stopColor="#ff2d55" stopOpacity={0} />
          <stop offset="1" stopColor="#ff2d55" stopOpacity={0.35} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="#1a2250" />
      <g transform="translate(540 1580) scale(1.22) translate(-540 -1150)">
        <Village lit={1} />
        <Bear x={300} y={1180} s={1.0} mode="idle" hungry drool />
        <G xc={790} s={0.66} emotion="scared" />
      </g>
      <Snow n={80} />
      <rect width={W} height={H} fill="url(#cvred)" />
      <rect width={W} height={760} fill="url(#cvtop)" />
      <text x={540} y={420} textAnchor="middle" fontFamily={FONT} fontSize={176} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">
        МЕДВЕДЬ
      </text>
      <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontSize={126} fill="#fff" stroke={INK} strokeWidth={18} paintOrder="stroke">
        У КРЫЛЬЦА
      </text>
      <g transform="translate(540 700) rotate(-4)">
        <rect x={-330} y={-70} width={660} height={140} rx={28} fill="#ff2d55" stroke="#fff" strokeWidth={9} />
        <text y={42} textAnchor="middle" fontFamily={FONT} fontSize={108} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
          НЕ БЕГИ!
        </text>
      </g>
    </Svg>
  </div>
);
