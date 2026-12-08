// ---------- 10. в следующем видео ----------
export const C10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const ang = lerp(f, [0, dur], [10, 55]);
  const pulse = 1 + Math.sin(f / 4) * 0.02;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Room glow={0.2}>
        <Door x={620} y={640} angle={ang} light={Math.min(1, f / 60)} />
        {Array.from({ length: 6 }).map((_, i) => (
          <ellipse key={i} cx={680 + i * 60 + Math.sin(f / 20 + i) * 20} cy={1215} rx={120} ry={20} fill="#d7f04a" opacity={0.28} />
        ))}
        <Pop at={2} ox={540} oy={470}>
          <g transform={`translate(540 470) scale(${pulse}) translate(-540 -470)`}>
            <rect x={90} y={350} width={900} height={240} rx={40} fill="#16120f" stroke="#d7f04a" strokeWidth={8} opacity={0.94} />
            <text x={540} y={448} textAnchor="middle" fontFamily={FONT} fontSize={70} fill="#d7f04a" fontWeight={900}>
              В СЛЕДУЮЩЕМ ВИДЕО:
            </text>
            <text x={540} y={535} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#fff" fontWeight={900}>
              ПРОПАЛА СВЯЗЬ
            </text>
          </g>
        </Pop>
      </Room>
      <Svg>
        <G xc={330} s={0.8} emotion="scared" action="panic" />
      </Svg>
    </Cam>
  );
};

// ---------- 11. перешли, подпишись ----------
export const C11: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 4) * 0.03;
  const bell = Math.sin(f / 3) * 12;
  return (
    <Cam dur={dur} z0={1} z1={1.05} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="bg11" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1f3a35" />
            <stop offset="1" stopColor="#101a19" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#bg11)" />
        <rect x={0} y={1248} width={W} height={H - 1248} fill="#0b1211" />
        <Pop at={4} ox={540} oy={420}>
          <g transform={`translate(540 420) scale(${pulse}) translate(-540 -420)`}>
            <rect x={90} y={340} width={900} height={160} rx={44} fill="#d7f04a" stroke={INK} strokeWidth={8} />
            <text x={540} y={450} textAnchor="middle" fontFamily={FONT} fontSize={100} fill={INK} fontWeight={900}>
              ПЕРЕШЛИ
            </text>
          </g>
        </Pop>
        <Pop at={44} ox={540} oy={600}>
          <g transform={`translate(540 600) scale(${pulse}) translate(-540 -600)`}>
            <rect x={90} y={520} width={900} height={160} rx={44} fill="#ff3d5e" stroke={INK} strokeWidth={8} />
            <text x={500} y={625} textAnchor="middle" fontFamily={FONT} fontSize={84} fill="#fff" fontWeight={900}>
              ПОДПИШИСЬ
            </text>
            <g transform={`translate(918 600) rotate(${bell})`}>
              <path d="M -26 14 Q -26 -34 0 -38 Q 26 -34 26 14 L 36 28 L -36 28 Z" fill="#ffe066" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <circle cx={0} cy={38} r={9} fill="#ffe066" stroke={INK} strokeWidth={4} />
            </g>
          </g>
        </Pop>
      </Svg>
      <Svg>
        <G xc={540} s={0.78} emotion="calm" action="wave" />
      </Svg>
    </Cam>
  );
};

