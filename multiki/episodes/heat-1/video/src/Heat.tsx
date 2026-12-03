import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Hero, Emotion } from "./Hero";
import { Cam, Svg, RuleCard } from "./Scenes";

const W = 1080;
const H = 1920;
const INK = "#1b1424";
const FONT = "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);

// ---------- герой в шапке и шарфе, пар изо рта ----------
const ColdHero: React.FC<{ emotion?: Emotion; x: number; y: number; scale: number; body?: boolean; shiver?: number }> = ({
  emotion = "scared",
  x,
  y,
  scale,
  body = true,
  shiver = 0,
}) => {
  const f = useCurrentFrame();
  const sx = Math.sin(f * 2.9) * 6 * shiver;
  const sy = Math.cos(f * 3.7) * 3 * shiver;
  return (
    <g transform={`translate(${x + sx} ${y + sy}) scale(${scale})`}>
      <Hero emotion={emotion} x={0} y={0} scale={1} body={body} tint="#6fa8ff" />
      {/* шапка */}
      <path d="M 76 112 Q 70 -22 200 -26 Q 330 -22 324 112 Z" fill="#3b6ea8" stroke={INK} strokeWidth={6} />
      <rect x={72} y={70} width={256} height={46} rx={18} fill="#2c5586" stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line key={i} x1={92 + i * 32} y1={74} x2={92 + i * 32} y2={112} stroke="#1f3f66" strokeWidth={4} />
      ))}
      <circle cx={200} cy={-38} r={30} fill="#e9eef7" stroke={INK} strokeWidth={6} />
      {/* шарф */}
      {body && (
        <>
          <rect x={120} y={246} width={160} height={52} rx={22} fill="#e8b93a" stroke={INK} strokeWidth={6} />
          <rect x={230} y={290} width={46} height={110} rx={16} fill="#e8b93a" stroke={INK} strokeWidth={6} />
        </>
      )}
      {/* пар */}
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 14) % 42) / 42;
        return (
          <circle
            key={i}
            cx={270 + t * 70}
            cy={232 - t * 70}
            r={12 + t * 28}
            fill="#e8f4ff"
            opacity={(1 - t) * 0.7}
          />
        );
      })}
    </g>
  );
};

// ---------- комната ----------
const Snow: React.FC<{ n?: number; area?: [number, number, number, number] }> = ({ n = 28, area = [0, 0, W, H] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const x = area[0] + ((i * 137) % area[2]) + Math.sin((f + i * 9) / 14) * 22;
        const y = area[1] + (((f * (3 + (i % 4))) + i * 211) % area[3]);
        return <circle key={i} cx={x} cy={y} r={4 + (i % 4) * 2} fill="#fff" opacity={0.85} />;
      })}
    </>
  );
};

const Radiator: React.FC<{ x: number; y: number; s?: number; ice?: boolean }> = ({ x, y, s = 1, ice = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-20} y={-20} width={480} height={26} rx={8} fill="#cfd6df" stroke={INK} strokeWidth={5} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <rect key={i} x={i * 58} y={0} width={44} height={300} rx={20} fill="#e9edf2" stroke={INK} strokeWidth={5} />
    ))}
    {ice &&
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i} opacity={0.9}>
          <rect x={i * 58 + 4} y={270} width={36} height={34} rx={14} fill="#a8dcff" />
          <path d={`M ${i * 58 + 22} 120 l 6 14 l 14 0 l -11 9 l 4 14 l -13 -8 l -13 8 l 4 -14 l -11 -9 l 14 0 z`} fill="#bfe8ff" />
        </g>
      ))}
    <rect x={-20} y={298} width={480} height={26} rx={8} fill="#cfd6df" stroke={INK} strokeWidth={5} />
  </g>
);

const Room: React.FC<{ dark?: number; children?: React.ReactNode; frost?: number }> = ({ dark = 0, children, frost = 0.6 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id="rwall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7b8fa8" />
          <stop offset="1" stopColor="#4c5b72" />
        </linearGradient>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1b36" />
          <stop offset="1" stopColor="#2a4a78" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#rwall)" />
      <rect x={0} y={1180} width={W} height={740} fill="#3d3328" stroke={INK} strokeWidth={5} />
      <rect x={0} y={1160} width={W} height={26} fill="#d8dde1" stroke={INK} strokeWidth={5} />
      {/* окно */}
      <g>
        <rect x={560} y={300} width={400} height={640} fill="#d9dee4" stroke={INK} strokeWidth={7} />
        <rect x={580} y={320} width={360} height={600} fill="url(#night)" />
        <circle cx={850} cy={420} r={44} fill="#f6f1d8" opacity={0.9} />
        <g clipPath="inset(0)">
          <Snow n={22} area={[580, 320, 360, 600]} />
        </g>
        <line x1={760} y1={320} x2={760} y2={920} stroke="#d9dee4" strokeWidth={10} />
        <line x1={580} y1={620} x2={940} y2={620} stroke="#d9dee4" strokeWidth={10} />
        {/* иней по краям стекла */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <circle key={i} cx={590 + i * 52} cy={330 + (i % 3) * 14} r={30 + (i % 4) * 9} fill="#e8f6ff" opacity={frost * 0.8} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle key={i} cx={600 + i * 55} cy={910 - (i % 3) * 12} r={26 + (i % 3) * 10} fill="#e8f6ff" opacity={frost * 0.85} />
        ))}
      </g>
      <Radiator x={80} y={820} s={0.8} />
      {children}
      <rect width={W} height={H} fill="#04060c" opacity={dark * 0.8} />
      {/* холодный свет */}
      <rect width={W} height={H} fill="#5fa3ff" opacity={0.06 + Math.sin(f / 10) * 0.01} />
    </Svg>
  );
};

const Flash: React.FC<{ color?: string; at?: number; len?: number }> = ({ color = "#ff1f1f", at = 0, len = 14 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <rect width={W} height={H} fill={color} opacity={interpolate(f, [at, at + 3, at + len], [0.7, 0.4, 0], clamp)} />
    </Svg>
  );
};

// ---------- сцены ----------
export const H1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = Math.max(0, 1 - f / 40);
  const sx = Math.sin(f * 3.1) * 26 * k;
  const sy = Math.cos(f * 4.3) * 20 * k;
  const rot = Math.sin(f * 2.3) * 2 * k;
  return (
    <Cam dur={dur} z0={1.2} z1={1.0} oy={800}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg)` }}>
        <Room>
          <ColdHero emotion="shock" x={250} y={560} scale={1.2} shiver={1} />
        </Room>
      </div>
      <Flash />
      <Svg>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const x = i < 4 ? 20 + i * 40 : 1060 - (i - 4) * 40;
          const h = 300 + ((i * 97 + f * 41) % 420);
          return <rect key={i} x={x} y={((f * 60 + i * 230) % 2200) - 300} width={7} height={h} fill="#fff" opacity={0.18 * k} />;
        })}
      </Svg>
    </Cam>
  );
};

export const H2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const grow = interpolate(f, [0, 30], [0.3, 1], clamp);
  const hand = interpolate(f, [4, 18], [260, 0], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.0} z1={1.2} ox={540} oy={1000}>
      <Svg>
        <rect width={W} height={H} fill="#243246" />
        <rect y={1300} width={W} height={620} fill="#3d3328" />
        <Radiator x={110} y={640} s={1.6} />
        {/* рука на батарее */}
        <g transform={`translate(${520 - hand * 0.4} ${860 - hand})`}>
          <rect x={-40} y={-380} width={140} height={400} rx={60} fill="#b53f2d" stroke={INK} strokeWidth={6} transform="rotate(8)" />
          <circle cx={30} cy={40} r={78} fill="#f1c196" stroke={INK} strokeWidth={6} />
        </g>
        <g opacity={grow}>
          <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontSize={140} fill="#a8dcff" stroke={INK} strokeWidth={8}>
            ХОЛОДНАЯ
          </text>
        </g>
        <g transform={`translate(880 700) scale(${grow * 1.2}) rotate(${f * 2})`}>
          {[0, 60, 120].map((a) => (
            <line key={a} x1={0} y1={-60} x2={0} y2={60} stroke="#bfe8ff" strokeWidth={10} strokeLinecap="round" transform={`rotate(${a})`} />
          ))}
        </g>
      </Svg>
    </Cam>
  );
};

export const H3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f - 3, fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="nt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a1530" />
            <stop offset="1" stopColor="#2d5b94" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#nt)" />
        <Snow n={60} />
        <g transform={`translate(540 760) scale(${pop})`}>
          <rect x={-250} y={-230} width={500} height={460} rx={40} fill="#0b1226" stroke="#a8dcff" strokeWidth={10} />
          <text textAnchor="middle" y={60} fontFamily={FONT} fontSize={240} fill="#8fd4ff" stroke={INK} strokeWidth={6}>
            −20°
          </text>
          <text textAnchor="middle" y={150} fontFamily={FONT} fontSize={54} fill="#cfe6ff" letterSpacing={6}>
            НА УЛИЦЕ
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

export const H4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f - 6, fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1} z1={1.1} oy={800}>
      <Room>
        <ColdHero emotion="shock" x={90} y={384} scale={1.9} body={false} shiver={0.7} />
        <g transform={`translate(790 520) scale(${pop})`}>
          <path d="M 0 0 q -120 -20 -110 -110 q 10 -90 120 -90 q 120 0 120 90 q 0 80 -90 100 l -10 50 z" fill="#fff" stroke={INK} strokeWidth={7} />
          <text x={10} y={-65} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#d63a2b">
            3
          </text>
        </g>
      </Room>
    </Cam>
  );
};

export const H5: React.FC<{ dur: number }> = ({ dur }) => <RuleCard n={1} text="замерь и звони" dur={dur} />;
export const H9: React.FC<{ dur: number }> = ({ dur }) => <RuleCard n={2} text="не грейся газом" dur={dur} />;
export const H13: React.FC<{ dur: number }> = ({ dur }) => <RuleCard n={3} text="дрожь - сигнал" dur={dur} />;

export const H6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const level = interpolate(f, [4, 40], [0.7, 0.25], { ...clamp, easing: out });
  const val = Math.round(interpolate(f, [4, 40], [20, 9], { ...clamp, easing: out }));
  return (
    <Cam dur={dur} z0={1.0} z1={1.15} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#1d2a40" />
        <rect x={420} y={300} width={240} height={1000} rx={120} fill="#eef3f8" stroke={INK} strokeWidth={9} />
        <rect x={500} y={360} width={80} height={900 * level + 40} rx={40} fill="#e5252a" transform={`translate(0 ${900 - 900 * level - 40})`} />
        <circle cx={540} cy={1380} r={130} fill="#e5252a" stroke={INK} strokeWidth={9} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <line key={i} x1={680} y1={380 + i * 110} x2={760} y2={380 + i * 110} stroke="#eef3f8" strokeWidth={8} />
        ))}
        <text x={700} y={700} fontFamily={FONT} fontSize={130} fill="#8fd4ff" stroke={INK} strokeWidth={6}>
          +{val}°
        </text>
        <text x={540} y={230} textAnchor="middle" fontFamily={FONT} fontSize={60} fill="#cfe6ff" letterSpacing={5}>
          В КВАРТИРЕ
        </text>
      </Svg>
    </Cam>
  );
};

export const H7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const shot = f > 14;
  return (
    <Cam dur={dur} z0={1.0} z1={1.1} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#16202f" />
        <rect x={260} y={220} width={560} height={1120} rx={70} fill="#0c1018" stroke="#aeb6bf" strokeWidth={12} />
        <rect x={290} y={270} width={500} height={1020} rx={40} fill="#26364f" />
        <rect x={520} y={420} width={60} height={560} rx={30} fill="#eef3f8" />
        <rect x={535} y={620} width={30} height={360} rx={15} fill="#e5252a" />
        <circle cx={550} cy={1020} r={60} fill="#e5252a" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${300 + (i % 2) * 380} ${290 + Math.floor(i / 2) * 960} l 40 0 m -40 0 l 0 40`} stroke="#fff" strokeWidth={6} fill="none" />
        ))}
        <circle cx={540} cy={1230} r={44} fill="#fff" stroke={INK} strokeWidth={6} />
        <text x={540} y={380} textAnchor="middle" fontFamily={FONT} fontSize={50} fill="#fff">
          {shot ? "СОХРАНЕНО" : "ФОТО"}
        </text>
      </Svg>
      <Flash color="#ffffff" at={14} len={10} />
    </Cam>
  );
};

export const H8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 3) * 0.06;
  const num = "№ 4721";
  const shown = Math.max(0, Math.floor(interpolate(f, [24, 40], [0, num.length], clamp)));
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#1b2236" />
        <rect x={290} y={220} width={500} height={1040} rx={70} fill="#11141d" stroke="#aeb6bf" strokeWidth={12} />
        <rect x={315} y={260} width={450} height={960} rx={44} fill="#0b0f1a" />
        <text x={540} y={470} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#fff">
          АВАРИЙНАЯ
        </text>
        <text x={540} y={545} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#fff">
          СЛУЖБА
        </text>
        <rect x={350} y={640} width={380} height={110} rx={20} fill="#1e2a44" stroke="#ffd21f" strokeWidth={5} />
        <text x={540} y={718} textAnchor="middle" fontFamily={FONT} fontSize={60} fill="#ffd21f">
          {num.slice(0, shown)}
        </text>
        <text x={540} y={830} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#8f98ad">
          запиши номер заявки
        </text>
        <g transform={`translate(540 1010) scale(${pulse})`}>
          <circle r={110} fill="#2fc15f" stroke={INK} strokeWidth={8} />
          <path d="M -48 -30 q 0 70 70 70 l 22 -26 l -34 -26 l -14 14 q -20 -12 -26 -34 l 14 -14 l -26 -34 z" fill="#fff" />
        </g>
      </Svg>
    </Cam>
  );
};

const Ban: React.FC<{ f: number }> = ({ f }) => {
  const p = interpolate(f, [10, 22], [0, 1], { ...clamp, easing: out });
  return (
    <g opacity={p} transform={`translate(540 760) scale(${0.6 + 0.4 * p})`}>
      <circle r={360} fill="none" stroke="#e5252a" strokeWidth={46} />
      <line x1={-254} y1={-254} x2={254} y2={254} stroke="#e5252a" strokeWidth={46} strokeLinecap="round" />
    </g>
  );
};

export const H10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.0} z1={1.14} oy={800}>
      <Svg>
        <rect width={W} height={H} fill="#2a2430" />
        <rect y={1000} width={W} height={920} fill="#3a3140" />
        {/* газовая плита */}
        <rect x={190} y={620} width={700} height={480} rx={26} fill="#dfe3e8" stroke={INK} strokeWidth={8} />
        <rect x={230} y={660} width={620} height={90} rx={16} fill="#2b2f38" stroke={INK} strokeWidth={6} />
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${380 + i * 320} 560)`}>
            <ellipse rx={90} ry={22} fill="#8a919b" stroke={INK} strokeWidth={6} />
            {[-1, 0, 1].map((k) => (
              <path
                key={k}
                d={`M ${k * 40} -10 q ${-18 + Math.sin(f / 2 + k) * 8} ${-60} ${0} ${-110 - Math.cos(f / 2 + i + k) * 18} q ${22} ${60} ${0} ${110}`}
                fill={k === 0 ? "#ffcf3a" : "#ff6b2c"}
                stroke={INK}
                strokeWidth={4}
              />
            ))}
          </g>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={300 + i * 160} cy={960} r={34} fill="#aeb6bf" stroke={INK} strokeWidth={6} />
        ))}
        <Ban f={f} />
      </Svg>
    </Cam>
  );
};

export const H11: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.0} z1={1.14} oy={800}>
      <Svg>
        <rect width={W} height={H} fill="#2a2430" />
        <rect y={1100} width={W} height={820} fill="#3a3140" />
        {/* самодельная печка: бочка с трубой */}
        <rect x={430} y={150} width={90} height={420} fill="#7d838d" stroke={INK} strokeWidth={7} />
        <rect x={330} y={560} width={420} height={470} rx={50} fill="#8a4a32" stroke={INK} strokeWidth={8} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={340} y1={660 + i * 110} x2={740} y2={660 + i * 110} stroke={INK} strokeWidth={5} />
        ))}
        <rect x={430} y={760} width={220} height={150} rx={18} fill="#1a1010" stroke={INK} strokeWidth={6} />
        <path d={`M 540 900 q -${40 + Math.sin(f / 2) * 10} -70 0 -${110 + Math.cos(f / 2) * 14} q 40 70 0 110`} fill="#ff6b2c" stroke={INK} strokeWidth={4} />
        <circle cx={500 + Math.sin(f / 8) * 14} cy={110 - (f % 30)} r={46} fill="#555b66" opacity={0.7} />
        <Ban f={f} />
      </Svg>
    </Cam>
  );
};

export const H12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f, fps: 30, config: { damping: 7, mass: 0.7 } });
  const blink = Math.floor(f / 6) % 2 === 0;
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} oy={900}>
      <Svg>
        <rect width={W} height={H} fill={blink ? "#3a0c10" : "#14070a"} />
        <g transform={`translate(540 760) scale(${pop})`}>
          <path d="M 0 -330 L 330 250 L -330 250 Z" fill="#ffc933" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
          <text textAnchor="middle" y={170} fontFamily={FONT} fontSize={420} fill={INK}>
            !
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

export const H14: React.FC<{ dur: number }> = ({ dur }) => (
  <Cam dur={dur} z0={1.0} z1={1.15} oy={800}>
    <Room>
      <ColdHero emotion="scared" x={250} y={540} scale={1.25} shiver={3} />
    </Room>
  </Cam>
);

export const H15: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [0, 25], [0, 0.55], clamp);
  return (
    <Cam dur={dur} z0={1.0} z1={1.2} oy={800}>
      <Room dark={fade}>
        <ColdHero emotion="calm" x={250} y={540} scale={1.25} shiver={0} />
      </Room>
      <Svg>
        {/* линия пульса: дрожь затихает */}
        <path
          d={`M 60 1600 ${Array.from({ length: 18 }).map((_, i) => `L ${60 + i * 56} ${1600 - Math.max(0, 1 - f / 40) * Math.sin(i * 1.6 + f / 2) * 90}`).join(" ")}`}
          stroke="#e5252a"
          strokeWidth={10}
          fill="none"
        />
      </Svg>
    </Cam>
  );
};

export const H16: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const digits = ["1", "0", "3"];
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
          или 112
        </text>
        <g transform={`translate(540 1010) scale(${pulse})`}>
          <circle r={110} fill="#2fc15f" stroke={INK} strokeWidth={8} />
          <path d="M -48 -30 q 0 70 70 70 l 22 -26 l -34 -26 l -14 14 q -20 -12 -26 -34 l 14 -14 l -26 -34 z" fill="#fff" />
        </g>
      </Svg>
    </Cam>
  );
};

export const H17: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f - 6, fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.16} oy={1000}>
      <Svg>
        <rect width={W} height={H} fill="#1f2c40" />
        <rect y={1300} width={W} height={620} fill="#3d3328" />
        <Radiator x={110} y={760} s={1.6} />
        <g transform={`translate(790 700) scale(${pop})`}>
          <path d="M 0 0 q -120 -20 -110 -110 q 10 -90 120 -90 q 120 0 120 90 q 0 80 -90 100 l -10 50 z" fill="#fff" stroke={INK} strokeWidth={7} />
          <text x={10} y={-80} textAnchor="middle" fontFamily={FONT} fontSize={72} fill="#d63a2b">
            7 дней
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

export const H18: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f, fps: 30, config: { damping: 9, mass: 0.8 } });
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
        <g transform={`translate(540 1000) scale(${0.6 + 0.4 * pop})`} opacity={pop}>
          {[0, 60, 120].map((a) => (
            <line key={a} x1={0} y1={-130} x2={0} y2={130} stroke="#8fd4ff" strokeWidth={14} strokeLinecap="round" transform={`rotate(${a})`} />
          ))}
        </g>
      </Svg>
    </Cam>
  );
};

export const H19: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 4, fps, config: { damping: 10 } });
  const fly = interpolate(f, [30, dur], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.08} oy={900}>
      <Svg>
        <defs>
          <radialGradient id="endbg2" cx="0.5" cy="0.4" r="0.8">
            <stop offset="0" stopColor="#25304f" />
            <stop offset="1" stopColor="#07090f" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#endbg2)" />
        <g transform={`translate(540 640) scale(${pop})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#fff" stroke={INK} strokeWidth={6}>
            ОТПРАВЬ ТОМУ,
          </text>
          <text y={110} textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#ffc933" stroke={INK} strokeWidth={6}>
            У КОГО ДОМА
          </text>
          <text y={220} textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#ffc933" stroke={INK} strokeWidth={6}>
            ХОЛОДНО
          </text>
        </g>
        <g transform={`translate(${200 + fly * 620} ${960 - fly * 120}) rotate(${-10 - fly * 8})`}>
          <path d="M 0 0 L 160 -50 L 70 70 L 50 20 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 50 20 L 160 -50" stroke={INK} strokeWidth={6} />
        </g>
        <text x={540} y={1120} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#9fb0d6" letterSpacing={4}>
          ПРАВИЛА ВЫЖИВАНИЯ · ОТОПЛЕНИЕ
        </text>
      </Svg>
    </Cam>
  );
};

export const H23: React.FC<{ dur: number }> = ({ dur }) => (
  <Cam dur={dur} z0={1.0} z1={1.15} oy={800}>
    <Room>
      <ColdHero emotion="determined" x={250} y={540} scale={1.25} shiver={0.4} />
    </Room>
  </Cam>
);

export const H21: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const warm = interpolate(f, [0, 40], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1.0} z1={1.15} oy={1000}>
      <Svg>
        <defs>
          <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff9a4d" />
            <stop offset="1" stopColor="#ffd27a" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="#3a3140" />
        <rect x={560} y={260} width={420} height={640} fill="#d9dee4" stroke={INK} strokeWidth={7} />
        <rect x={580} y={280} width={380} height={600} fill="url(#dawn)" opacity={0.4 + warm * 0.6} />
        <circle cx={770} cy={640} r={90} fill="#fff3c4" opacity={warm} />
        <rect y={1300} width={W} height={620} fill="#4a3a2a" />
        <Radiator x={110} y={720} s={1.6} ice={false} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M ${200 + i * 140} 640 q 30 -60 0 -120 q -30 -60 0 -120`}
            stroke="#ff8a3d"
            strokeWidth={14}
            fill="none"
            strokeLinecap="round"
            opacity={warm * 0.8}
            transform={`translate(0 ${-((f * 3 + i * 40) % 160)})`}
          />
        ))}
        <rect width={W} height={H} fill="#ff9a4d" opacity={warm * 0.12} />
      </Svg>
    </Cam>
  );
};

export const H22: React.FC<{ dur: number }> = ({ dur }) => (
  <Cam dur={dur} z0={1.0} z1={1.12} oy={800}>
    <Svg>
      <defs>
        <linearGradient id="warmwall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8b27a" />
          <stop offset="1" stopColor="#a8704a" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#warmwall)" />
      <rect x={0} y={1180} width={W} height={740} fill="#4a3a2a" stroke={INK} strokeWidth={5} />
      <circle cx={850} cy={420} r={120} fill="#fff3c4" opacity={0.9} />
      <Radiator x={80} y={820} s={0.8} ice={false} />
      <ColdHero emotion="relieved" x={250} y={560} scale={1.2} shiver={0} />
    </Svg>
  </Cam>
);
