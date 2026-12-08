import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

// ---------- герои ----------
export const ANYA: Look = {
  skin: "#f3cba8",
  skinShade: "#d8a47f",
  hair: "#4a2a22",
  top: "#b79bff",
  topDark: "#7d62c9",
  pants: "#3f4457",
  long: true,
};
export const DRUNK: Look = {
  skin: "#e39a82",
  skinShade: "#bf6f5c",
  hair: "#2a2020",
  top: "#e8e8ee",
  topDark: "#b9b9c6",
  pants: "#3a4a38",
  bald: true,
  beard: "#4a3a30",
};

const GROUND = 1240;
const G: React.FC<{
  xc: number;
  s?: number;
  emotion?: Emotion;
  action?: Action;
  look?: Look;
  flip?: boolean;
  ground?: number;
  belly?: boolean;
  extra?: React.ReactNode;
}> = ({ xc, s = 0.9, emotion = "calm", action = "idle", look = ANYA, flip, ground = GROUND, belly, extra }) => (
  <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground + 8 - 728 * s} scale={s} flip={flip} belly={belly} extra={extra} />
);

// топор в руке (координаты героя)
const AxeHeld: React.FC = () => (
  <g transform="translate(70 560) rotate(-8)">
    <rect x={-7} y={-210} width={14} height={250} rx={6} fill="#8a5a33" stroke={INK} strokeWidth={4} />
    <path d="M 7 -200 Q 70 -220 74 -150 Q 70 -120 7 -128 Z" fill="#c6ccd6" stroke={INK} strokeWidth={5} />
    <path d="M 20 -190 Q 60 -196 62 -158" fill="none" stroke="#fff" strokeWidth={4} opacity={0.6} />
  </g>
);

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- общие куски ----------
const Wall: React.FC<{ wall?: string; stripe?: string; floor?: string; floor2?: string; glow?: number }> = ({
  wall = "#35283f",
  stripe = "#3d2e49",
  floor = "#5b3b2d",
  floor2 = "#3d261d",
  glow = 0.35,
}) => (
  <>
    <defs>
      <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={floor} />
        <stop offset="1" stopColor={floor2} />
      </linearGradient>
      <radialGradient id="lamp" cx="0.5" cy="0.1" r="0.8">
        <stop offset="0" stopColor="#ffd98a" stopOpacity={glow} />
        <stop offset="1" stopColor="#ffd98a" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={W} height={GROUND} fill={wall} />
    {Array.from({ length: 14 }).map((_, i) => (
      <rect key={i} x={i * 80} y={0} width={40} height={GROUND} fill={stripe} />
    ))}
    <rect x={0} y={GROUND - 40} width={W} height={40} fill="#241826" />
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#fl)" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={0} y={GROUND + 40 + i * 70} width={W} height={4} fill="#2a1912" opacity={0.6} />
    ))}
    <rect width={W} height={H} fill="url(#lamp)" />
  </>
);

const Door: React.FC<{ x: number; y?: number; w?: number; h?: number; shake?: number; f: number; axe?: boolean; strike?: number }> = ({
  x,
  y = 460,
  w = 330,
  h = 780,
  shake = 0,
  f,
  axe,
  strike = 0,
}) => {
  const sx = Math.sin(f * 2.3) * shake;
  const hit = strike > 0;
  return (
    <g transform={`translate(${x + sx} ${y})`}>
      <rect x={-16} y={-16} width={w + 32} height={h + 16} fill="#1a1020" />
      <rect width={w} height={h} fill="#7a4b2a" stroke={INK} strokeWidth={6} />
      <rect x={34} y={40} width={w - 68} height={280} rx={10} fill="#8a5a33" stroke={INK} strokeWidth={4} />
      <rect x={34} y={380} width={w - 68} height={340} rx={10} fill="#8a5a33" stroke={INK} strokeWidth={4} />
      <circle cx={w - 54} cy={400} r={14} fill="#ffd166" stroke={INK} strokeWidth={4} />
      <circle cx={w / 2} cy={200} r={14} fill="#222" stroke={INK} strokeWidth={4} />
      <rect x={w - 100} y={440} width={56} height={18} rx={8} fill="#c9c9d6" stroke={INK} strokeWidth={4} />
      {/* цепочка */}
      <path d={`M ${w - 100} 470 Q ${w - 70} 500 ${w - 40} 470`} fill="none" stroke="#d8d8e2" strokeWidth={5} />
      {axe && hit && (
        <g transform={`translate(${w * 0.5} 250) rotate(${-8})`} opacity={Math.min(1, strike * 3)}>
          <path d="M -20 -110 L 30 -120 L 54 60 L -44 90 Z" fill="#0d0710" />
          <path d="M -90 -16 L 60 -60 L 70 60 L -80 90 Z" fill="#c6ccd6" stroke={INK} strokeWidth={5} />
          <path d="M -60 -6 L 40 -34" stroke="#fff" strokeWidth={5} opacity={0.7} />
          {[-1, 0, 1, 2].map((i) => (
            <path key={i} d={`M ${-40 + i * 36} ${-70 - hash(i) * 40} l 8 -26 l 10 28 Z`} fill="#c58a52" stroke={INK} strokeWidth={3} />
          ))}
        </g>
      )}
    </g>
  );
};

const Banner: React.FC<{ n: number; text: string; sub?: string; dur: number; y?: number }> = ({ n, text, sub, dur, y = 450 }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: out });
  const k = interpolate(f, [0, 9], [0.7, 1], { ...clamp, easing: out });
  return (
    <g transform={`translate(540 ${y}) scale(${k})`} opacity={a}>
      <circle cx={-360} cy={0} r={74} fill="#ffd166" stroke={INK} strokeWidth={8} />
      <text x={-360} y={34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill={INK}>
        {n}
      </text>
      <text x={-250} y={sub ? -4 : 22} fontFamily={FONT} fontWeight={900} fontSize={60} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke">
        {text}
      </text>
      {sub && (
        <text x={-250} y={62} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#ffd166" stroke={INK} strokeWidth={10} paintOrder="stroke">
          {sub}
        </text>
      )}
    </g>
  );
};

const tall = (dur: number) => dur; // читаемость

// ---------- СЦЕНЫ ----------

// 1: «Сосед, блядь, ломится с топором, а ты беременная»
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const strikeAt = [20, 52, 84, 112];
  let strike = 0;
  for (const s of strikeAt) {
    const d = f - s;
    if (d >= 0 && d < 7) strike = 1 - d / 7;
  }
  const shake = strike > 0 ? 7 : 1.5;
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={680} oy={900}>
      <Svg>
        <Wall />
        <rect x={60} y={560} width={220} height={300} rx={8} fill="#2b2038" stroke={INK} strokeWidth={5} />
        <rect x={80} y={580} width={180} height={260} fill="#4a3a66" />
        <circle cx={170} cy={700} r={40} fill="#ffd166" opacity={0.5} />
        <Door x={600} shake={shake} f={f} axe strike={strike} />
        <G xc={250} s={0.95} emotion="scared" action="idle" belly />
      </Svg>
    </Cam>
  );
};

// 2: «Не кричи.» — тихо, палец у губ / значок
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = interpolate(f, [0, 8], [0.4, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.1} z1={1} ox={540} oy={800}>
      <Svg>
        <Wall wall="#2a2036" stripe="#33283f" />
        <Door x={640} shake={2} f={f} axe strike={f % 40 < 6 ? 1 : 0} />
        <G xc={300} s={0.95} emotion="scared" action="press" belly />
        <g transform={`translate(330 450) scale(${pop})`}>
          <circle r={110} fill="#ff4d6d" stroke={INK} strokeWidth={9} />
          <path d="M -60 -44 L -60 44 L -20 44 L 36 80 L 36 -80 L -20 -44 Z" fill="#fff" stroke={INK} strokeWidth={6} />
          <path d="M -86 -86 L 86 86" stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d="M -86 -86 L 86 86" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
        </g>
      </Svg>
    </Cam>
  );
};

// 3: «Первое. Не открывай и молчи.» — глазок
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 6) * 22;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={800}>
      <Svg>
        <defs>
          <clipPath id="peep">
            <circle cx={540} cy={900} r={340} />
          </clipPath>
          <radialGradient id="peepg" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.6" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.75} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="#140d1a" />
        <circle cx={540} cy={900} r={375} fill="#0a0610" stroke="#c9c9d6" strokeWidth={14} />
        <g clipPath="url(#peep)"><g transform="translate(0 80)">
          <rect x={170} y={450} width={740} height={740} fill="#2c2a3a" />
          <rect x={170} y={1000} width={740} height={200} fill="#4a3b36" />
          <rect x={470} y={560} width={140} height={440} fill="#1a1620" />
          <ellipse cx={540} cy={500} rx={260} ry={34} fill="#ffe9a0" opacity={0.45} />
          <g transform={`translate(${sway} 0)`}>
            <G xc={540} s={0.78} ground={1130} look={DRUNK} emotion="determined" action="idle" extra={<AxeHeld />} />
          </g>
          <circle cx={540} cy={820} r={350} fill="url(#peepg)" />
        </g></g>
        <g opacity={0.7}>
          <path d="M 320 540 Q 380 470 460 450" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5} />
        </g>
        <Banner n={1} text="НЕ ОТКРЫВАЙ" sub="и молчи" dur={dur} />
      </Svg>
    </Cam>
  );
};

// 4: «Он пьян, ему нужна реакция» — шкала реакции
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = f < 36 ? interpolate(f, [0, 34], [0.08, 1], { ...clamp, easing: out }) : interpolate(f, [36, 70], [1, 0.05], clamp);
  const lab = f < 36 ? "КРИЧИШЬ" : "МОЛЧИШЬ";
  const col = f < 36 ? "#ff4d6d" : "#5ee7ff";
  const shake = f < 36 ? 5 : 1;
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={800}>
      <Svg>
        <Wall wall="#2a2036" stripe="#33283f" />
        <Door x={640} shake={shake * k + 0.5} f={f} axe strike={f % 24 < 5 && f < 36 ? 1 : 0} />
        <rect x={100} y={460} width={140} height={700} rx={30} fill="#120c1a" stroke={INK} strokeWidth={8} />
        <rect x={116} y={1144 - 668 * k} width={108} height={668 * k} rx={22} fill={col} />
        <text x={170} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
          РЕАКЦИЯ
        </text>
        <text x={170} y={1220} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={col} stroke={INK} strokeWidth={10} paintOrder="stroke">
          {lab}
        </text>
        <G xc={420} s={0.7} look={DRUNK} emotion="determined" action="idle" ground={1240} flip extra={<AxeHeld />} />
      </Svg>
    </Cam>
  );
};

// кухня
const Kitchen: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Wall wall="#2e3a3a" stripe="#354343" floor="#5a4a3a" floor2="#3a2e22" glow={0.4} />
    <rect x={60} y={620} width={360} height={30} fill="#7a5a3a" stroke={INK} strokeWidth={5} />
    <rect x={80} y={380} width={320} height={240} rx={10} fill="#25303a" stroke={INK} strokeWidth={5} />
    <circle cx={240} cy={500} r={70} fill="#ffd166" opacity={0.22} />
    <rect x={430} y={1020} width={220} height={220} rx={16} fill="#6e4a30" stroke={INK} strokeWidth={5} />
    <ellipse cx={540} cy={1020} rx={140} ry={26} fill="#8a5a33" stroke={INK} strokeWidth={5} />
    <circle cx={500} cy={990} r={24} fill="#e0603a" stroke={INK} strokeWidth={4} />
    <circle cx={560} cy={996} r={22} fill="#7dc15a" stroke={INK} strokeWidth={4} />
  </>
);

const Phone: React.FC<{ f: number; mode: "dial" | "call" }> = ({ f, mode }) => {
  const digits = ["1", "1", "2"];
  const shown = mode === "dial" ? Math.min(3, Math.floor(f / 11)) : 3;
  const chips = [
    { t: "АДРЕС", at: 14.4 - 13.96 },
    { t: "Я БЕРЕМЕННА", at: 15.52 - 13.96 },
    { t: "ТОПОР У ДВЕРИ", at: 16.84 - 13.96 },
  ];
  return (
    <g transform="translate(500 570) scale(0.92)">
      <rect width={440} height={720} rx={50} fill="#101018" stroke={INK} strokeWidth={8} />
      <rect x={18} y={26} width={404} height={668} rx={36} fill={mode === "dial" ? "#1f2433" : "#14301f"} />
      <text x={220} y={140} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="#fff" letterSpacing={14}>
        {digits.slice(0, shown).join("")}
        {mode === "dial" && shown < 3 && f % 12 < 6 ? "|" : ""}
      </text>
      {mode === "dial" ? (
        <>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => (
            <g key={n} transform={`translate(${70 + (i % 3) * 110} ${210 + Math.floor(i / 3) * 96})`}>
              <circle r={38} fill={n === 1 && shown < 2 ? "#5ee7ff" : n === 2 && shown === 2 ? "#5ee7ff" : "#2c3550"} />
              <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#fff">
                {n}
              </text>
            </g>
          ))}
          <circle cx={220} cy={600} r={52} fill="#2ecb6e" stroke={INK} strokeWidth={6} />
          <path d="M 200 590 q 6 -14 20 -6 l 10 10 q -6 14 -18 18 q -12 -6 -12 -22 Z" fill="#fff" />
        </>
      ) : (
        <>
          <text x={220} y={206} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#7dffb0">
            ЭКСТРЕННАЯ СЛУЖБА
          </text>
          {chips.map((c, i) => {
            const a = interpolate(f / 30, [c.at - 0.05, c.at + 0.2], [0, 1], clamp);
            return (
              <g key={i} transform={`translate(40 ${260 + i * 120}) scale(${0.85 + 0.15 * a})`} opacity={a}>
                <rect width={360} height={92} rx={46} fill="#2ecb6e" stroke={INK} strokeWidth={6} />
                <text x={180} y={62} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={INK}>
                  ✓ {c.t}
                </text>
              </g>
            );
          })}
        </>
      )}
    </g>
  );
};

// 5: «Второе. Звони сто двенадцать.»
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={850}>
      <Svg>
        <Kitchen f={f} />
        <G xc={260} s={0.92} emotion="determined" action="phone" belly />
        <Phone f={f} mode="dial" />
        <Banner n={2} text="ЗВОНИ 112" dur={dur} />
      </Svg>
    </Cam>
  );
};

// 6: «Назови адрес, скажи, что беременная, скажи про топор»
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.04} z1={1} ox={540} oy={850}>
      <Svg>
        <Kitchen f={f} />
        <G xc={260} s={0.92} emotion="scared" action="phone" belly />
        <Phone f={f} mode="call" />
        <Banner n={2} text="ЗВОНИ 112" dur={dur} />
      </Svg>
    </Cam>
  );
};

// 7: «Третье. Уходи в дальнюю комнату с замком» — план квартиры
export const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pts = [
    [210, 1010],
    [210, 820],
    [520, 820],
    [520, 640],
    [840, 640],
  ];
  const prog = interpolate(f, [18, dur - 6], [0, 1], { ...clamp, easing: out });
  const seg = pts.length - 1;
  const p = Math.min(seg - 1e-6, prog * seg);
  const i = Math.floor(p);
  const t = p - i;
  const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t;
  const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
  const pulse = 1 + Math.sin(f / 4) * 0.08;
  return (
    <Cam dur={dur} z0={1} z1={1.04} ox={540} oy={800}>
      <Svg>
        <rect width={W} height={H} fill="#12202e" />
        {Array.from({ length: 20 }).map((_, k) => (
          <rect key={k} x={0} y={k * 100} width={W} height={2} fill="#1f3448" />
        ))}
        {/* квартира */}
        <rect x={110} y={520} width={860} height={560} fill="#1c2f42" stroke="#9fd6ff" strokeWidth={8} />
        <rect x={110} y={760} width={420} height={320} fill="none" stroke="#9fd6ff" strokeWidth={6} />
        <rect x={530} y={520} width={440} height={240} fill="#27425d" stroke="#9fd6ff" strokeWidth={6} />
        <rect x={110} y={520} width={420} height={240} fill="none" stroke="#9fd6ff" strokeWidth={6} />
        <text x={320} y={650} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#9fd6ff">КУХНЯ</text>
        <text x={320} y={930} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#9fd6ff">ПРИХОЖАЯ</text>
        <text x={750} y={880} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#9fd6ff">ЗАЛ</text>
        <text x={750} y={590} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#7dffb0">СПАЛЬНЯ</text>
        {/* замок */}
        <g transform="translate(900 560)">
          <rect x={-26} y={-8} width={52} height={42} rx={8} fill="#7dffb0" stroke={INK} strokeWidth={4} />
          <path d="M -14 -8 q 0 -28 14 -28 q 14 0 14 28" fill="none" stroke="#7dffb0" strokeWidth={8} />
        </g>
        {/* входная дверь + топор */}
        <rect x={96} y={980} width={28} height={110} fill="#ff4d6d" />
        <g transform={`translate(50 1040) scale(${pulse})`}>
          <circle r={50} fill="#ff4d6d" stroke={INK} strokeWidth={6} />
          <rect x={-5} y={-30} width={10} height={60} rx={4} fill="#8a5a33" />
          <path d="M 5 -28 Q 34 -34 34 -10 Q 30 4 5 0 Z" fill="#dfe6f2" stroke={INK} strokeWidth={3} />
        </g>
        {/* путь */}
        <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke="#7dffb0" strokeWidth={10} strokeDasharray="22 16" opacity={0.75} />
        <g transform={`translate(${x} ${y})`}>
          <circle r={44} fill="#b79bff" stroke={INK} strokeWidth={7} />
          <circle r={18} cy={6} fill="#f3cba8" stroke={INK} strokeWidth={4} />
        </g>
        <Banner n={3} text="ДАЛЬНЯЯ КОМНАТА" sub="с замком" dur={dur} />
      </Svg>
    </Cam>
  );
};

// 8: «подопри дверь шкафом. Держись подальше»
export const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [4, dur - 8], [0, 1], { ...clamp, easing: out });
  const left = 560 - 300 * k;
  const hx = left + 300 + 150;
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={850}>
      <Svg>
        <Wall wall="#2b2740" stripe="#322d4a" floor="#4e3a33" floor2="#32241f" />
        <Door x={110} shake={k < 1 ? 3 : 1.2} f={f} w={200} h={780} axe strike={f % 30 < 5 ? 1 : 0} />
        {/* шкаф */}
        <g transform={`translate(${left} 520)`}>
          <rect width={300} height={720} rx={8} fill="#a87442" stroke={INK} strokeWidth={7} />
          <rect x={18} y={18} width={125} height={684} fill="#b8844f" stroke={INK} strokeWidth={4} />
          <rect x={157} y={18} width={125} height={684} fill="#b8844f" stroke={INK} strokeWidth={4} />
          <circle cx={128} cy={380} r={10} fill="#ffd166" stroke={INK} strokeWidth={3} />
          <circle cx={172} cy={380} r={10} fill="#ffd166" stroke={INK} strokeWidth={3} />
        </g>
        <G xc={hx} s={0.88} emotion="determined" action="press" belly flip />
        <text x={540} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={76} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">
          ШКАФ К ДВЕРИ
        </text>
      </Svg>
    </Cam>
  );
};

// 9: «Он протрезвеет, а ты будешь целой»
export const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const flash = Math.floor(f / 8) % 2;
  return (
    <Cam dur={dur} z0={1.06} z1={1} ox={540} oy={850}>
      <Svg>
        <Wall wall="#2d2c48" stripe="#36345a" glow={0.5} />
        <rect width={W} height={H} fill={flash ? "#ff3b4a" : "#2f6bff"} opacity={0.12} />
        {/* окно с рассветом */}
        <rect x={110} y={420} width={330} height={440} fill="#ffd8a0" stroke={INK} strokeWidth={8} />
        <rect x={110} y={420} width={330} height={440} fill="url(#lamp)" />
        <rect x={110} y={420} width={330} height={150} fill="#ff9d6b" opacity={0.7} />
        <line x1={275} y1={420} x2={275} y2={860} stroke={INK} strokeWidth={8} />
        <line x1={110} y1={640} x2={440} y2={640} stroke={INK} strokeWidth={8} />
        <rect x={560} y={440} width={300} height={800} fill="#a87442" stroke={INK} strokeWidth={7} />
        <rect x={578} y={458} width={125} height={764} fill="#b8844f" stroke={INK} strokeWidth={4} />
        <rect x={717} y={458} width={125} height={764} fill="#b8844f" stroke={INK} strokeWidth={4} />
        <G xc={300} s={0.95} emotion="relieved" action="hug" belly />
      </Svg>
    </Cam>
  );
};

// 10: «Часть два — скоро. Перешли…»
export const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: out });
  const nudge = Math.sin(f / 5) * 14;
  return (
    <Cam dur={dur} z0={1} z1={1.04} ox={540} oy={850}>
      <Svg>
        <defs>
          <linearGradient id="endg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1030" />
            <stop offset="1" stopColor="#3c1a52" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#endg)" />
        <g opacity={a}>
          <text x={540} y={470} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill="#ffd166" stroke={INK} strokeWidth={18} paintOrder="stroke">
            ЧАСТЬ 2
          </text>
          <text x={540} y={600} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">
            СКОРО
          </text>
          <g transform={`translate(${540 + nudge} 820)`}>
            <circle r={120} fill="#5ee7ff" stroke={INK} strokeWidth={9} />
            <path d="M -50 10 L 20 -50 L 20 -10 Q 60 -10 80 40 Q 50 10 20 14 L 20 54 Z" fill={INK} />
          </g>
          <text x={540} y={1040} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke">
            ПЕРЕШЛИ ТОМУ,
          </text>
          <text x={540} y={1120} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#ffd166" stroke={INK} strokeWidth={12} paintOrder="stroke">
            КОМУ ПРИГОДИТСЯ
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

export { tall };
