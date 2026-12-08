import React from "react";
import { Hero, Look } from "./Hero3";
import { Svg, W, H, INK, FONT } from "./Common";

const MAN: Look = { skin: "#e3b894", skinShade: "#bf9068", hair: "#cfcfd4", top: "#e08a2e", topDark: "#a85f17", pants: "#27405f", glasses: true, beard: "#bdbdc4" };

export const Cover: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "#000" }}>
    <Svg>
      <defs>
        <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12142e" /><stop offset="0.6" stopColor="#2e1f45" /><stop offset="1" stopColor="#4a1f3a" /></linearGradient>
        <radialGradient id="rg" cx="0.7" cy="0.7" r="0.5"><stop offset="0" stopColor="#ffd166" stopOpacity={0.5} /><stop offset="1" stopColor="#ffd166" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cv)" />
      <rect width={W} height={H} fill="url(#rg)" />
      <text x={540} y={240} textAnchor="middle" fontFamily={FONT} fontSize={118} fill="#fff" stroke={INK} strokeWidth={26} paintOrder="stroke">ЗОВУТ ИЗ-ЗА</text>
      <text x={540} y={370} textAnchor="middle" fontFamily={FONT} fontSize={118} fill="#ffd166" stroke={INK} strokeWidth={26} paintOrder="stroke">ДВЕРИ ТВОИМ</text>
      <text x={540} y={500} textAnchor="middle" fontFamily={FONT} fontSize={118} fill="#ffd166" stroke={INK} strokeWidth={26} paintOrder="stroke">ГОЛОСОМ —</text>
      <text x={540} y={640} textAnchor="middle" fontFamily={FONT} fontSize={100} fill="#ff6b6b" stroke={INK} strokeWidth={26} paintOrder="stroke">НЕ ОТВЕЧАЙ</text>
      <text x={540} y={750} textAnchor="middle" fontFamily={FONT} fontSize={100} fill="#ff6b6b" stroke={INK} strokeWidth={26} paintOrder="stroke">И НЕ ОТКРЫВАЙ</text>
      {/* дверь */}
      <rect x={622} y={930} width={356} height={600} rx={10} fill="#2c2230" stroke={INK} strokeWidth={8} />
      <rect x={640} y={948} width={320} height={582} fill="#5d3b52" stroke={INK} strokeWidth={8} />
      <rect x={672} y={992} width={256} height={200} fill="none" stroke="#7d5472" strokeWidth={5} />
      <rect x={672} y={1250} width={256} height={220} fill="none" stroke="#7d5472" strokeWidth={5} />
      <circle cx={800} cy={1050} r={20} fill="#10121a" stroke="#cfd5dc" strokeWidth={7} />
      <circle cx={676} cy={1260} r={16} fill="#cfd5dc" stroke={INK} strokeWidth={5} />
      <rect x={648} y={1520} width={304} height={10} fill="#ffd166" />
      <path d="M 590 1160 Q 540 1230 590 1300 M 550 1130 Q 480 1230 550 1330" fill="none" stroke="#ffd166" strokeWidth={12} strokeLinecap="round" />
      <Hero emotion="scared" action="idle" look={MAN} x={40} y={1530 - 728 + 8} scale={1.0} />
    </Svg>
  </div>
);
