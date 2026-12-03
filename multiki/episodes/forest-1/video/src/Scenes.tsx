import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Hero } from "./Hero";

const W = 1080;
const H = 1920;
const INK = "#1b1424";
const FONT = "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif";
const out = Easing.out(Easing.cubic);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- камера: всегда наезд/отъезд/панорама ----------
export const Cam: React.FC<{
  dur: number;
  z0?: number;
  z1?: number;
  px?: number;
  py?: number;
  ox?: number;
  oy?: number;
  children: React.ReactNode;
}> = ({ dur, z0 = 1, z1 = 1.14, px = 0, py = 0, ox = 540, oy = 900, children }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  const z = z0 + (z1 - z0) * t;
  const tx = px * t;
  const ty = py * t;
  // удар при смене сцены
  const punch = interpolate(f, [0, 7], [1.07, 1], { ...clamp, easing: out });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: `${ox}px ${oy}px`,
        transform: `translate(${tx}px, ${ty}px) scale(${z * punch})`,
      }}
    >
      {children}
    </div>
  );
};

export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, ...style }}>
    {children}
  </svg>
);

// ---------- кабина лифта ----------
const Cabin: React.FC<{ light?: number; gap?: number; indicator?: string; hero?: React.ReactNode }> = ({
  light = 1,
  gap = 0,
  indicator = "3",
  hero,
}) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e7c690" />
          <stop offset="0.55" stopColor="#bd9763" />
          <stop offset="1" stopColor="#6d5236" />
        </linearGradient>
        <linearGradient id="door" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9aa3ad" />
          <stop offset="0.5" stopColor="#c9d0d6" />
          <stop offset="1" stopColor="#8d97a2" />
        </linearGradient>
        <radialGradient id="lamp" cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor="#fff3c4" stopOpacity={0.95} />
          <stop offset="1" stopColor="#fff3c4" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#wall)" />
      {/* боковые панели */}
      {[0, 810].map((x) => (
        <g key={x}>
          <rect x={x} y={0} width={270} height={1560} fill="#caa271" stroke={INK} strokeWidth={5} />
          <rect x={x + 30} y={260} width={210} height={1100} fill="#b8915f" stroke="#7a5b37" strokeWidth={4} />
          <rect x={x} y={960} width={270} height={26} fill="#d8dde1" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      {/* двери */}
      <rect x={270} y={430} width={270 - gap / 2} height={1130} fill="url(#door)" stroke={INK} strokeWidth={6} />
      <rect x={540 + gap / 2} y={430} width={270 - gap / 2} height={1130} fill="url(#door)" stroke={INK} strokeWidth={6} />
      {gap > 0 && <rect x={540 - gap / 2} y={430} width={gap} height={1130} fill="#07080c" />}
      {/* табло */}
      <rect x={420} y={336} width={240} height={86} rx={14} fill="#111" stroke={INK} strokeWidth={5} />
      <text x={540} y={402} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={Math.floor(f / 8) % 2 ? "#ff4f3d" : "#6b1d16"}>
        {indicator}
      </text>
      {/* пол */}
      <rect x={0} y={1560} width={W} height={360} fill="#4a3c2e" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={i * 216} y1={1560} x2={i * 216 - 120 + (i - 2.5) * 60} y2={1920} stroke="#2e241a" strokeWidth={4} />
      ))}
      {/* лампа */}
      <ellipse cx={540} cy={40} rx={420} ry={560} fill="url(#lamp)" opacity={light} />
      {hero}
      {/* затемнение по свету */}
      <rect width={W} height={H} fill="#04050c" opacity={(1 - light) * 0.88} />
    </Svg>
  );
};

// ---------- сцены ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  // кабину трясёт: рывок лифта в самом начале
  const k = Math.max(0, 1 - f / 40);
  const sx = Math.sin(f * 3.1) * 26 * k;
  const sy = Math.cos(f * 4.3) * 20 * k;
  const rot = Math.sin(f * 2.3) * 2.2 * k;
  const lamp = f < 6 ? 1 : f % 9 < 2 ? 0.2 : 1;
  const emo = f < 40 ? "shock" : "scared";
  return (
    <Cam dur={dur} z0={1.2} z1={1.0} oy={800}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg)` }}>
        <Cabin
          light={lamp}
          indicator="3—4"
          hero={<Hero emotion={emo} x={310} y={540} scale={1.15} tint="#ff6a50" />}
        />
      </div>
      {/* красная вспышка на первом слове */}
      <Svg>
        <rect width={W} height={H} fill="#ff1f1f" opacity={interpolate(f, [0, 3, 14], [0.75, 0.45, 0], clamp)} />
        {/* линии скорости по краям */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const x = i < 4 ? 20 + i * 40 : 1060 - (i - 4) * 40;
          const h = 300 + ((i * 97 + f * 41) % 420);
          return <rect key={i} x={x} y={(f * 60 + i * 230) % 2200 - 300} width={7} height={h} fill="#fff" opacity={0.18 * k} />;
        })}
      </Svg>
    </Cam>
  );
};

export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const seq = [1, 0.15, 1, 0.05, 0.6, 0.0, 0.0, 0.9, 0.1, 0.25];
  const light = f < 10 ? 1 : seq[Math.min(seq.length - 1, Math.floor((f - 10) / 3))] * (f > 36 ? 0.35 : 1);
  return (
    <Cam dur={dur} z0={1.08} z1={1.22} px={-40} oy={800}>
      <Cabin
        light={light}
        indicator="3—4"
        hero={<Hero emotion="scared" x={340} y={600} scale={1} tint="#ff6a50" />}
      />
    </Cam>
  );
};

export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f - 6, fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1} z1={1.1} oy={800}>
      <Cabin light={0.35} indicator="" hero={<Hero emotion="shock" x={90} y={384} scale={1.9} tint="#ff6a50" body={false} />} />
      <Svg>
        <g transform={`translate(780 520) scale(${pop})`}>
          <path
            d="M 0 0 q -120 -20 -110 -110 q 10 -90 120 -90 q 120 0 120 90 q 0 80 -90 100 l -10 50 z"
            fill="#fff"
            stroke={INK}
            strokeWidth={7}
          />
          <text x={10} y={-65} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#d63a2b">
            ?
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

export const RuleCard: React.FC<{ n: number; text: string; dur: number }> = ({ n, text, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sl = spring({ frame: f, fps, config: { damping: 11, mass: 0.7 } });
  const y = interpolate(sl, [0, 1], [900, 0]);
  const rot = interpolate(sl, [0, 1], [-14, -3]);
  const shown = Math.max(0, Math.floor(interpolate(f, [6, 6 + text.length * 0.55], [0, text.length], clamp)));
  return (
    <Cam dur={dur} z0={1} z1={1.12} oy={800}>
      <Svg>
        <defs>
          <radialGradient id="vg" cx="0.5" cy="0.45" r="0.8">
            <stop offset="0" stopColor="#1f2b4a" />
            <stop offset="1" stopColor="#07090f" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#vg)" />
        <g transform={`translate(540 ${760 + y}) rotate(${rot})`}>
          <rect x={-360} y={-380} width={720} height={760} rx={20} fill="#f3ead2" stroke={INK} strokeWidth={7} />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={-310} y1={-150 + i * 92} x2={310} y2={-150 + i * 92} stroke="#b8a97f" strokeWidth={3} />
          ))}
          <circle cx={0} cy={-380} r={26} fill="#d63a2b" stroke={INK} strokeWidth={6} />
          <text x={-310} y={-300} fontFamily="Georgia, serif" fontSize={60} fontStyle="italic" fill="#3a2f55">
            Правило
          </text>
          <text x={170} y={-90} textAnchor="middle" fontFamily={FONT} fontSize={230} fill="#d63a2b" transform="rotate(-4)">
            №{n}
          </text>
          <text x={-300} y={120} fontFamily="Georgia, serif" fontSize={58} fontStyle="italic" fill="#3a2f55">
            {text.slice(0, shown)}
          </text>
        </g>
      </Svg>
    </Cam>
  );
};
export const S4: React.FC<{ dur: number }> = ({ dur }) => <RuleCard n={1} text="не раздвигай двери" dur={dur} />;
export const S7: React.FC<{ dur: number }> = ({ dur }) => <RuleCard n={2} text="не бойся задохнуться" dur={dur} />;
export const S11: React.FC<{ dur: number }> = ({ dur }) => <RuleCard n={3} text="нажми кнопку вызова" dur={dur} />;

const Hand: React.FC<{ x: number; y: number; rot?: number; scale?: number; flip?: boolean }> = ({
  x,
  y,
  rot = 0,
  scale = 1,
  flip,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -scale : scale} ${scale})`}>
    <rect x={-30} y={60} width={120} height={400} rx={50} fill="#b53f2d" stroke={INK} strokeWidth={6} />
    <rect x={-60} y={-80} width={44} height={170} rx={22} fill="#f1c196" stroke={INK} strokeWidth={6} />
    <rect x={-8} y={-110} width={44} height={200} rx={22} fill="#f1c196" stroke={INK} strokeWidth={6} />
    <rect x={44} y={-92} width={44} height={182} rx={22} fill="#f1c196" stroke={INK} strokeWidth={6} />
    <rect x={92} y={-60} width={40} height={150} rx={20} fill="#f1c196" stroke={INK} strokeWidth={6} />
    <rect x={-40} y={40} width={190} height={110} rx={50} fill="#f1c196" stroke={INK} strokeWidth={6} />
  </g>
);

export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gap = interpolate(f, [4, 20], [14, 120], { ...clamp, easing: out });
  const stamp = spring({ frame: f - 20, fps, config: { damping: 7, mass: 0.6 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} oy={900}>
      <Cabin indicator="" gap={gap} light={0.8} />
      <Svg>
        <Hand x={540 - gap / 2 - 100} y={680} rot={-8} />
        <Hand x={540 + gap / 2 + 100} y={680} rot={8} flip />
        <g transform={`translate(540 820) rotate(-12) scale(${stamp * 1.2})`} opacity={stamp}>
          <circle r={250} fill="none" stroke="#e5252a" strokeWidth={34} />
          <line x1={-176} y1={-176} x2={176} y2={176} stroke="#e5252a" strokeWidth={34} strokeLinecap="round" />
        </g>
      </Svg>
    </Cam>
  );
};

export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const lift = interpolate(f, [14, dur], [0, 330], { ...clamp, easing: Easing.in(Easing.cubic) });
  const jolt = f > 14 ? Math.sin(f * 2.4) * 4 : 0;
  const pulse = Math.floor(f / 5) % 2;
  return (
    <Cam dur={dur} z0={1.04} z1={1.0} py={-30} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#222633" />
        {/* шахта */}
        <rect x={200} y={0} width={680} height={H} fill="#0d0f17" stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={i} x1={200} y1={i * 300} x2={880} y2={i * 300} stroke="#161a26" strokeWidth={4} />
        ))}
        {/* перекрытие этажа */}
        <rect x={0} y={840} width={200} height={110} fill="#8b8f99" stroke={INK} strokeWidth={6} />
        <rect x={880} y={840} width={200} height={110} fill="#8b8f99" stroke={INK} strokeWidth={6} />
        {/* кабина едет вверх */}
        <g transform={`translate(${jolt} ${-lift})`}>
          <rect x={250} y={640} width={580} height={620} rx={14} fill="#c79d68" stroke={INK} strokeWidth={7} />
          <rect x={290} y={690} width={500} height={520} fill="#e7c690" stroke={INK} strokeWidth={5} />
          <line x1={540} y1={690} x2={540} y2={1210} stroke={INK} strokeWidth={5} />
        </g>
        {/* опасная щель */}
        <rect
          x={250}
          y={1260 - lift}
          width={580}
          height={Math.max(8, 900 - (1260 - lift))}
          fill={pulse ? "#ff3b30" : "#b01f18"}
          opacity={0.78}
        />
        <g transform="translate(540 420)">
          <path d="M 0 -120 L 120 90 L -120 90 Z" fill="#ffd23c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <text y={62} textAnchor="middle" fontFamily={FONT} fontSize={120} fill={INK}>
            !
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

export const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f - 4, fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1} z1={1.12} oy={800}>
      <Cabin light={0.4} indicator="" hero={<Hero emotion="scared" x={100} y={391} scale={1.85} body={false} />} />
      <Svg>
        <g transform={`translate(790 520) scale(${pop})`}>
          <circle r={150} fill="#fff" stroke={INK} strokeWidth={7} />
          <text y={30} textAnchor="middle" fontFamily={FONT} fontSize={120} fill="#2d6bd6">
            O₂
          </text>
          <line x1={-110} y1={-110} x2={110} y2={110} stroke="#e5252a" strokeWidth={22} strokeLinecap="round" opacity={f > 18 ? 1 : 0} />
        </g>
      </Svg>
    </Cam>
  );
};

const Arrow: React.FC<{ x: number; y: number; rot: number; color?: string; o?: number }> = ({ x, y, rot, color = "#69d6ff", o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <path d="M -60 -40 L 0 0 L -60 40 M -10 -40 L 50 0 L -10 40" fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

export const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const flow = (f * 9) % 400;
  return (
    <Cam dur={dur} z0={1} z1={1.12} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#10182b" />
        <rect x={230} y={0} width={620} height={H} fill="#1a2440" stroke={INK} strokeWidth={6} />
        {/* вентиляционные прорези */}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={250 + i * 140} y={120} width={100} height={22} rx={8} fill="#09111f" stroke="#69d6ff" strokeWidth={4} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={250 + i * 140} y={1560} width={100} height={22} rx={8} fill="#09111f" stroke="#69d6ff" strokeWidth={4} />
        ))}
        {/* кабина */}
        <rect x={300} y={560} width={480} height={640} rx={14} fill="#c79d68" stroke={INK} strokeWidth={7} />
        <rect x={335} y={600} width={410} height={560} fill="#e7c690" stroke={INK} strokeWidth={5} />
        <g transform="translate(420 760) scale(0.62)">
          <Hero emotion="calm" body />
        </g>
        {/* потоки воздуха */}
        {[0, 1, 2, 3].map((i) => {
          const y = 200 + ((flow + i * 100) % 1400);
          return <Arrow key={i} x={300 + i * 140} y={y} rot={90} o={interpolate(y, [180, 300, 1380, 1500], [0, 1, 1, 0], clamp)} />;
        })}
      </Svg>
    </Cam>
  );
};

export const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const badge = spring({ frame: f - 10, fps, config: { damping: 8 } });
  return (
    <Cam dur={dur} z0={1} z1={1.12} oy={800}>
      <Cabin
        light={0.9}
        indicator=""
        hero={<Hero emotion="relieved" x={90} y={384} scale={1.9} body={false} tint="#ffd9a0" />}
      />
      <Svg>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const p = ((f * 3 + i * 40) % 260) / 260;
          return (
            <g key={i} transform={`translate(${160 + i * 150} ${1100 - p * 700})`} opacity={1 - p}>
              <circle r={42} fill="#cfefff" opacity={0.85} stroke="#69d6ff" strokeWidth={5} />
              <text y={14} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#2d6bd6">
                O₂
              </text>
            </g>
          );
        })}
        <g transform={`translate(800 520) scale(${badge})`}>
          <circle r={110} fill="#3ecf6b" stroke={INK} strokeWidth={8} />
          <path d="M -50 0 L -12 40 L 56 -40" fill="none" stroke="#fff" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Svg>
    </Cam>
  );
};

const Panel: React.FC<{ pressed?: boolean; glow?: boolean }> = ({ pressed, glow }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={340} y={240} width={400} height={1200} rx={40} fill="#aeb6bf" stroke={INK} strokeWidth={8} />
      <rect x={400} y={300} width={280} height={120} rx={16} fill="#2a2f3a" stroke={INK} strokeWidth={5} />
      <text x={540} y={385} textAnchor="middle" fontFamily={FONT} fontSize={72} fill="#ffb02e">
        3
      </text>
      {[5, 4, 3, 2, 1].map((n, i) => (
        <g key={n}>
          <circle cx={540} cy={520 + i * 124} r={46} fill="#d9dee3" stroke={INK} strokeWidth={6} />
          <text x={540} y={540 + i * 124} textAnchor="middle" fontFamily={FONT} fontSize={50} fill={INK}>
            {n}
          </text>
        </g>
      ))}
      {glow && (
        <circle
          cx={540}
          cy={1230}
          r={70 + ((f * 4) % 90)}
          fill="none"
          stroke="#ffc933"
          strokeWidth={10}
          opacity={1 - ((f * 4) % 90) / 90}
        />
      )}
      <g transform={`translate(540 1230) scale(${pressed ? 0.9 : 1})`}>
        <circle r={78} fill="#ffc933" stroke={INK} strokeWidth={8} />
        <path d="M -34 22 Q -34 -34 0 -38 Q 34 -34 34 22 Z M -12 34 Q 0 52 12 34" fill={INK} />
      </g>
    </g>
  );
};

export const S12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 4) * 10;
  return (
    <Cam dur={dur} z0={1} z1={1.12} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#caa271" />
        <rect width={W} height={H} fill="#2a2030" opacity={0.25} />
        <g transform="translate(54 -110) scale(0.9)">
          <Panel glow />
          <g transform={`translate(${interpolate(f, [0, 12], [380, 0], { ...clamp, easing: out })} ${bob})`}>
            <Arrow x={850} y={1000} rot={-135} color="#e5252a" />
          </g>
        </g>
      </Svg>
    </Cam>
  );
};

export const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const press = interpolate(f, [2, 8], [-80, 0], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.04} z1={1.14} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#caa271" />
        <rect width={W} height={H} fill="#2a2030" opacity={0.25} />
        <g transform="translate(54 -110) scale(0.9)">
          <Panel pressed glow />
          <g transform={`translate(${520} ${1230 + 120 - press})`}>
            <rect x={-46} y={-40} width={92} height={420} rx={46} fill="#f1c196" stroke={INK} strokeWidth={7} />
            <rect x={-70} y={140} width={140} height={260} rx={44} fill="#e0553d" stroke={INK} strokeWidth={7} />
          </g>
        </g>
      </Svg>
    </Cam>
  );
};

const Waves: React.FC<{ cx: number; cy: number; crossed?: boolean }> = ({ cx, cy, crossed }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const p = ((f * 2.2 + i * 30) % 90) / 90;
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={80 + p * 220}
            fill="none"
            stroke={crossed ? "#8a8f9a" : "#3ecf6b"}
            strokeWidth={10}
            opacity={crossed ? 0.25 * (1 - p) : 1 - p}
          />
        );
      })}
    </g>
  );
};

const Intercom: React.FC = () => (
  <g>
    <rect x={380} y={380} width={320} height={420} rx={36} fill="#aeb6bf" stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={430} x2={650} y1={450 + i * 52} y2={450 + i * 52} stroke="#4a515c" strokeWidth={12} strokeLinecap="round" />
    ))}
    <circle cx={540} cy={720} r={26} fill="#3a404b" stroke={INK} strokeWidth={5} />
  </g>
);

export const S14: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 14, fps, config: { damping: 10 } });
  return (
    <Cam dur={dur} z0={1} z1={1.12} oy={600}>
      <Svg>
        <rect width={W} height={H} fill="#caa271" />
        <rect width={W} height={H} fill="#2a2030" opacity={0.25} />
        <Waves cx={540} cy={590} />
        <Intercom />
        <g transform={`translate(540 1010) scale(${pop})`}>
          <rect x={-300} y={-90} width={600} height={170} rx={50} fill="#fff" stroke={INK} strokeWidth={7} />
          <text y={32} textAnchor="middle" fontFamily={FONT} fontSize={86} fill={INK}>
            «Слушаю вас»
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

export const S15: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.04} z1={1.16} oy={600}>
      <Cabin light={0.55} indicator="" />
      <Svg>
        <g transform="translate(0 -90)">
          <Waves cx={540} cy={590} crossed />
          <Intercom />
        </g>
        <text
          x={540}
          y={1000}
          textAnchor="middle"
          fontFamily={FONT}
          fontSize={160}
          fill="#e8ecf3"
          stroke={INK}
          strokeWidth={8}
          opacity={interpolate(f, [4, 14], [0, 1], clamp)}
        >
          …
        </text>
      </Svg>
    </Cam>
  );
};

export const S16: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const digits = ["1", "1", "2"];
  const shown = Math.min(3, Math.floor(f / 7));
  const pulse = 1 + Math.sin(f / 3) * 0.06;
  return (
    <Cam dur={dur} z0={1} z1={1.12} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#1b2236" />
        <rect x={290} y={220} width={500} height={1040} rx={70} fill="#11141d" stroke="#aeb6bf" strokeWidth={12} />
        <rect x={315} y={260} width={450} height={960} rx={44} fill="#0b0f1a" />
        <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontSize={200} fill="#fff" letterSpacing={20}>
          {digits.slice(0, shown).join("")}
        </text>
        <text x={540} y={680} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#8f98ad">
          Экстренный вызов
        </text>
        <g transform={`translate(540 1010) scale(${pulse})`}>
          <circle r={110} fill="#2fc15f" stroke={INK} strokeWidth={8} />
          <path d="M -48 -30 q 0 70 70 70 l 22 -26 l -34 -26 l -14 14 q -20 -12 -26 -34 l 14 -14 l -26 -34 z" fill="#fff" />
        </g>
      </Svg>
    </Cam>
  );
};

export const S17: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const flick = 0.9 + Math.sin(f * 0.8) * 0.05;
  return (
    <Cam dur={dur} z0={1} z1={1.13} oy={700}>
      <Svg>
        <defs>
          <radialGradient id="beam" cx="0.5" cy="0.38" r="0.5">
            <stop offset="0" stopColor="#eaf4ff" stopOpacity={0.35 * flick} />
            <stop offset="1" stopColor="#eaf4ff" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="#03040a" />
      </Svg>
      <Svg>
        <g opacity={0.9}>
          <Hero emotion="scared" x={100} y={391} scale={1.85} body={false} tint="#6fb4ff" />
        </g>
        <rect width={W} height={H} fill="url(#beam)" />
        <rect width={W} height={H} fill="#03040a" opacity={0.55} />
      </Svg>
    </Cam>
  );
};

export const S18: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const bars = [60, 110, 160, 210];
  return (
    <Cam dur={dur} z0={1.02} z1={1.14} oy={800}>
      <Svg>
        <rect width={W} height={H} fill="#06070d" />
        <rect x={250} y={260} width={580} height={1000} rx={64} fill="#0f1320" stroke="#aeb6bf" strokeWidth={10} />
        <g transform="translate(540 600)">
          {bars.map((h, i) => (
            <rect key={i} x={-120 + i * 62} y={120 - h} width={44} height={h} rx={8} fill="#394056" />
          ))}
          <line x1={-150} y1={140} x2={150} y2={-110} stroke="#e5252a" strokeWidth={22} strokeLinecap="round" />
        </g>
        <text x={540} y={900} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#fff" opacity={Math.floor(f / 6) % 5 ? 1 : 0.4}>
          Нет сети
        </text>
      </Svg>
    </Cam>
  );
};

export const S19: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 9, mass: 0.8 } });
  const glitch = Math.floor(f / 3) % 7 === 0 ? 8 : 0;
  return (
    <Cam dur={dur} z0={1} z1={1.1} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#06070d" />
        <g transform={`translate(${540 + glitch} 640) scale(${pop})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={190} fill="#e5252a" stroke={INK} strokeWidth={8}>
            ЧАСТЬ 2
          </text>
          <text y={150} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#fff" letterSpacing={14}>
            СКОРО
          </text>
        </g>
        {/* лифт-иконка */}
        <g transform={`translate(540 960) scale(${0.6 + 0.4 * pop})`} opacity={pop}>
          <rect x={-90} y={-130} width={180} height={260} rx={14} fill="#2a2f3a" stroke="#aeb6bf" strokeWidth={8} />
          <line x1={0} y1={-130} x2={0} y2={130} stroke="#aeb6bf" strokeWidth={8} />
          <path d="M -26 -190 L 0 -222 L 26 -190 Z" fill="#ffc933" />
          <path d="M -26 190 L 0 222 L 26 190 Z" fill="#ffc933" />
        </g>
      </Svg>
    </Cam>
  );
};

export const S20: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 4, fps, config: { damping: 10 } });
  const fly = interpolate(f, [30, dur], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.08} oy={900}>
      <Svg>
        <defs>
          <radialGradient id="endbg" cx="0.5" cy="0.4" r="0.8">
            <stop offset="0" stopColor="#25304f" />
            <stop offset="1" stopColor="#07090f" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#endbg)" />
        <g transform={`translate(540 640) scale(${pop})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#fff" stroke={INK} strokeWidth={6}>
            ОТПРАВЬ ТОМУ,
          </text>
          <text y={110} textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#ffc933" stroke={INK} strokeWidth={6}>
            КТО ЕЗДИТ
          </text>
          <text y={220} textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#ffc933" stroke={INK} strokeWidth={6}>
            В ЛИФТЕ
          </text>
        </g>
        <g transform={`translate(${200 + fly * 620} ${960 - fly * 120}) rotate(${-10 - fly * 8})`}>
          <path d="M 0 0 L 160 -50 L 70 70 L 50 20 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 50 20 L 160 -50" stroke={INK} strokeWidth={6} />
        </g>
        <text x={540} y={1120} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#9fb0d6" letterSpacing={4}>
          ПРАВИЛА ВЫЖИВАНИЯ · ЧАСТЬ 1
        </text>
      </Svg>
    </Cam>
  );
};
