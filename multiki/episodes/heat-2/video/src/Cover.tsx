import React from "react";
import { Svg, W, H, INK, FONT } from "./Common";
import { Room, Radiator, Stove, NoSign, G, Breath } from "./Scenes";

const stroke = { fontFamily: FONT, fontWeight: 900, paintOrder: "stroke fill" } as const;

export const Cover: React.FC = () => (
  <>
    <Room win={false} />
    <Svg>
      <rect x={0} y={0} width={W} height={H} fill="#0a1a38" opacity={0.28} />
      <Radiator x={330} y={1000} w={330} h={240} />
      <Stove x={660} y={800} fire={1} />
      <NoSign cx={870} cy={960} r={190} />
      <Breath xc={170} s={0.62} />
      <G xc={170} s={0.62} emotion="scared" action="idle" />
      <text x={540} y={330} textAnchor="middle" fontSize={178} fill="#fff" stroke="#0a1a38" strokeWidth={28} {...stroke}>БАТАРЕИ</text>
      <text x={540} y={505} textAnchor="middle" fontSize={178} fill="#5ee7ff" stroke="#0a1a38" strokeWidth={28} {...stroke}>ЛЕДЯНЫЕ?</text>
      <rect x={40} y={545} width={1000} height={230} rx={30} fill="#ff2f4f" stroke={INK} strokeWidth={8} />
      <text x={540} y={650} textAnchor="middle" fontSize={96} fill="#fff" stroke="none" {...stroke}>НЕ ВКЛЮЧАЙ</text>
      <text x={540} y={750} textAnchor="middle" fontSize={96} fill="#fff" stroke="none" {...stroke}>ГАЗОВУЮ ПЛИТУ</text>
    </Svg>
  </>
);
