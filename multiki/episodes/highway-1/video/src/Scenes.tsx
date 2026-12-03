import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

export const HUD_LABEL = "ТРАССА";
export const HUD_COLOR = "#ff6a2b";
export const VIG = (p: number) => `rgba(30,4,0,${p})`;

const VITYA: Look = {
  skin: "#d8a67e",
  skinShade: "#b4825a",
  hair: "#8a8a90",
  top: "#6b7a3a",
  topDark: "#46531f",
  pants: "#2c2f3a",
  beard: "#8a8a90",
  cap: "#c0392b",
};
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const GROUND = 1240;
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; ground?: number; flip?: boolean }> = ({ xc, s = 0.85, emotion = "calm", action = "idle", ground = GROUND, flip }) => (
  <Hero emotion={emotion} action={action} look={VITYA} x={xc - 200 * s} y={ground + 8 - 728 * s} scale={s} flip={flip} />
);

// ---------- дождь ----------
const Rain: React.FC<{ n?: number; op?: number }> = ({ n = 46, op = 0.4 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x = ((hash(i) * 1300 + f * 9) % 1300) - 100;
        const y = ((hash(i + 40) * 1500 + f * 36) % 1500) - 100;
        return <line key={i} x1={x} y1={y} x2={x - 18} y2={y + 80} stroke="#cfe6ff" strokeWidth={3} opacity={op} />;
      })}
    </g>
  );
};

// ---------- дорога в перспективе (вид из машины) ----------
const VP = { x: 540, y: 560 };
const RoadView: React.FC<{ speed?: number; lights?: boolean; children?: React.ReactNode }> = ({ speed = 1, lights = true, children }) => {
  const f = useCurrentFrame();
  const dashes = Array.from({ length: 8 }).map((_, i) => {
    const z = ((i / 8 + f * 0.012 * speed) % 1);
    const y = VP.y + (H - VP.y) * z * z;
    const w = 4 + z * z * 30;
    const h = 6 + z * z * 120;
    return <rect key={i} x={VP.x - w / 2} y={y} width={w} height={h} fill="#ffd9a0" opacity={0.85} />;
  });
  return (
    <g>
      <defs>
        <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#05060f" />
          <stop offset="1" stopColor="#3a1a2a" />
        </linearGradient>
        <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2430" />
          <stop offset="1" stopColor="#0a0810" />
        </linearGradient>
        <radialGradient id="hl" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff2c0" stopOpacity={0.95} />
          <stop offset="1" stopColor="#ffa040" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#nsky)" />
      <polygon points={`${VP.x - 8},${VP.y} ${VP.x + 8},${VP.y} 1400,${H} -320,${H}`} fill="url(#road)" />
      <polygon points={`${VP.x - 8},${VP.y} ${VP.x - 12},${VP.y} -420,${H} -320,${H}`} fill="#e8e8e8" opacity={0.6} />
      <polygon points={`${VP.x + 8},${VP.y} ${VP.x + 12},${VP.y} 1500,${H} 1400,${H}`} fill="#e8e8e8" opacity={0.6} />
      {dashes}
      {lights && Array.from({ length: 5 }).map((_, i) => <circle key={i} cx={VP.x - 60 + i * 30 + Math.sin(f / 20 + i) * 6} cy={VP.y - 8} r={9} fill="url(#hl)" />)}
      {children}
    </g>
  );
};

// ---------- кабина: панель, руль, стойки ----------
const Cockpit: React.FC<{ rpm?: number; warn?: boolean; hazard?: boolean; hands?: boolean; children?: React.ReactNode }> = ({ rpm = 0.6, warn = false, hazard = false, hands = true, children }) => {
  const f = useCurrentFrame();
  const blink = hazard && f % 14 < 7;
  const wipe = Math.sin(f / 8) * 38 - 30;
  return (
    <g>
      {/* стойки */}
      <polygon points="0,0 120,0 20,980 0,980" fill="#0d0b12" />
      <polygon points="1080,0 960,0 1060,980 1080,980" fill="#0d0b12" />
      <rect x={0} y={0} width={W} height={90} fill="#0d0b12" />
      <rect x={430} y={90} width={220} height={74} rx={16} fill="#1b1822" stroke="#2a2630" strokeWidth={4} />
      <rect x={444} y={102} width={192} height={50} rx={10} fill="#3a1a2a" />
      {/* дворник */}
      <g transform={`translate(540 1010) rotate(${wipe})`}>
        <rect x={-14} y={-540} width={8} height={540} fill="#0d0b12" />
      </g>
      {/* панель */}
      <path d="M 0 1000 Q 540 930 1080 1000 L 1080 1920 L 0 1920 Z" fill="#14111c" />
      <path d="M 0 1000 Q 540 930 1080 1000" fill="none" stroke="#2a2438" strokeWidth={8} />
      {/* приборы */}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${i ? 650 : 420} 1090)`}>
          <circle r={104} fill="#0a0810" stroke="#3a2f4a" strokeWidth={8} />
          {Array.from({ length: 9 }).map((_, k) => (
            <line key={k} x1={0} y1={-90} x2={0} y2={-76} stroke="#ff9a5c" strokeWidth={4} transform={`rotate(${-120 + k * 30})`} />
          ))}
          <line x1={0} y1={0} x2={0} y2={-84} stroke="#ff5a2b" strokeWidth={7} strokeLinecap="round" transform={`rotate(${-120 + (i ? Math.min(0.2, rpm) : rpm) * 240})`} />
          <circle r={9} fill="#ff5a2b" />
        </g>
      ))}
      {/* контрольки */}
      {warn && (
        <g opacity={f % 16 < 10 ? 1 : 0.3}>
          <rect x={500} y={1220} width={80} height={44} rx={8} fill="#ff2b2b" />
          <text x={540} y={1252} textAnchor="middle" fontFamily={FONT} fontSize={26} fill="#fff">
            ENG
          </text>
        </g>
      )}
      {hazard && (
        <g transform="translate(540 1180)">
          <rect x={-46} y={-40} width={92} height={80} rx={14} fill="#1a1320" stroke="#3a2f4a" strokeWidth={5} />
          <path d="M 0 -26 L 28 24 L -28 24 Z" fill="none" stroke="#ff2b2b" strokeWidth={9} strokeLinejoin="round" opacity={blink ? 1 : 0.35} />
        </g>
      )}
      {/* руль */}
      <g transform="translate(290 1480)">
        <ellipse rx={300} ry={190} fill="none" stroke="#08060c" strokeWidth={46} />
        <ellipse rx={300} ry={190} fill="none" stroke="#2b2438" strokeWidth={10} />
      </g>
      {hands && (
        <>
          <g transform="translate(70 1470)">
            <rect x={-60} y={40} width={120} height={200} rx={50} fill="#46531f" />
            <ellipse cx={0} cy={0} rx={52} ry={62} fill="#d8a67e" stroke={INK} strokeWidth={5} />
          </g>
          <g transform="translate(470 1330)">
            <rect x={-60} y={50} width={120} height={240} rx={50} fill="#46531f" />
            <ellipse cx={0} cy={0} rx={52} ry={62} fill="#d8a67e" stroke={INK} strokeWidth={5} />
          </g>
        </>
      )}
      {hazard && <rect width={W} height={H} fill="#ff7a1a" opacity={blink ? 0.2 : 0} />}
      {children}
    </g>
  );
};

type P = { dur: number };

// 1. Мотор, блядь, заглох
export const T1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const rpm = interpolate(f, [8, 30], [0.62, 0], { ...clamp, easing: out });
  const dead = f > 26;
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={1100}>
      <Svg>
        <RoadView speed={dead ? interpolate(f, [26, 80], [1, 0.2], clamp) : 1} lights={!dead || f < 40}>
          <Rain />
        </RoadView>
        <Cockpit rpm={rpm} warn={dead}>
          {dead && (
            <g transform={`translate(780 520) scale(${spring({ frame: f - 26, fps: 30, config: { damping: 7 } })}) rotate(-6)`}>
              <rect x={-190} y={-60} width={380} height={120} rx={22} fill="#ff2b2b" stroke={INK} strokeWidth={7} />
              <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff">
                ТИШИНА
              </text>
            </g>
          )}
        </Cockpit>
        {f < 12 && <rect width={W} height={H} fill="#fff" opacity={0.0} />}
      </Svg>
    </Cam>
  );
};

// 2. Ночь, дождь, фуры идут стеной
export const T2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [10, dur - 6], [0, 1], clamp);
  const sc = 0.3 + t * t * 6;
  const flash = interpolate(t, [0.75, 1], [0, 0.8], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.04} ox={540} oy={1100}>
      <Svg>
        <RoadView speed={0.3} lights={false}>
          <g transform={`translate(${520 + t * t * 260} ${VP.y + t * t * 460}) scale(${sc})`}>
            <rect x={-130} y={-120} width={260} height={150} rx={14} fill="#1d1a26" />
            <circle cx={-80} cy={-20} r={26} fill="#fff6d0" />
            <circle cx={80} cy={-20} r={26} fill="#fff6d0" />
            <circle cx={-80} cy={-20} r={80} fill="url(#hl)" />
            <circle cx={80} cy={-20} r={80} fill="url(#hl)" />
          </g>
          <g transform={`translate(${620 - t * 100} ${VP.y - 20}) scale(${0.25 + t * 0.4})`} opacity={0.8}>
            <rect x={-110} y={-100} width={220} height={120} rx={12} fill="#1d1a26" />
            <circle cx={-70} cy={-10} r={20} fill="#fff6d0" />
            <circle cx={70} cy={-10} r={20} fill="#fff6d0" />
          </g>
          <Rain n={70} op={0.5} />
        </RoadView>
        <Cockpit rpm={0} warn hazard={false} />
        <rect width={W} height={H} fill="#fff6d0" opacity={flash} />
        <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontSize={130} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke" opacity={interpolate(f, [6, 14], [0, 1], clamp)}>
          ФУРЫ
        </text>
      </Svg>
    </Cam>
  );
};

// 3. Сначала включил аварийку
export const T3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const press = f > 12;
  return (
    <Cam dur={dur} z0={1} z1={1.14} ox={540} oy={1180}>
      <Svg>
        <RoadView speed={0.1} lights={false}>
          <Rain />
        </RoadView>
        <Cockpit rpm={0} warn hazard={press} hands>
          <g transform={`translate(540 ${1130 + (f > 10 && f < 16 ? 14 : 0)})`}>
            <rect x={-30} y={-70} width={60} height={160} rx={28} fill="#46531f" />
            <ellipse cx={0} cy={-76} rx={34} ry={42} fill="#d8a67e" stroke={INK} strokeWidth={5} />
          </g>
        </Cockpit>
        {press && f % 14 < 7 && (
          <text x={540} y={760} textAnchor="middle" fontFamily={FONT} fontSize={84} fill="#ff9a2b" stroke={INK} strokeWidth={9} paintOrder="stroke">
            тик-тик
          </text>
        )}
      </Svg>
    </Cam>
  );
};

// ---------- обочина, вид сзади / сбоку ----------
const Roadside: React.FC<{ children?: React.ReactNode; hazard?: boolean; trucks?: boolean; dawn?: number }> = ({ children, hazard = true, trucks = false, dawn = 0 }) => {
  const f = useCurrentFrame();
  const blink = hazard && f % 14 < 7;
  return (
    <Svg>
      <defs>
        <linearGradient id="rs" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dawn ? "#6b4a8a" : "#05060f"} />
          <stop offset="1" stopColor={dawn ? "#ffb070" : "#3a1a2a"} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#rs)" />
      <rect y={900} width={W} height={H - 900} fill="#1b1822" />
      <rect y={1240} width={W} height={H - 1240} fill="#0d0b12" />
      <rect y={1236} width={W} height={10} fill="#e8e8e8" opacity={0.5} />
      {trucks && (
        <g>
          {[0, 1].map((i) => {
            const k = ((f * 0.02 + i * 0.5) % 1);
            const x = 1300 - k * 1700;
            return (
              <g key={i} transform={`translate(${x} 1000)`}>
                <rect x={0} y={-160} width={560} height={160} rx={10} fill="#1d1a26" />
                <circle cx={-10} cy={-40} r={22} fill="#fff6d0" />
                <polygon points="-10,-40 -500,-110 -500,60" fill="#ffe2a0" opacity={0.25} />
              </g>
            );
          })}
        </g>
      )}
      {children}
      <Rain n={40} op={0.35} />
      {hazard && <rect width={W} height={H} fill="#ff7a1a" opacity={blink ? 0.1 : 0} />}
    </Svg>
  );
};

const CarBack: React.FC<{ x: number; y: number; s?: number; trunk?: boolean; hazard?: boolean }> = ({ x, y, s = 1, trunk = true, hazard = true }) => {
  const f = useCurrentFrame();
  const blink = hazard && f % 14 < 7;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={300} ry={24} fill="#000" opacity={0.5} />
      <rect x={-260} y={-250} width={520} height={190} rx={50} fill="#9a2f2a" stroke={INK} strokeWidth={7} />
      <rect x={-210} y={-380} width={420} height={150} rx={46} fill="#7a1f1c" stroke={INK} strokeWidth={7} />
      <rect x={-170} y={-350} width={340} height={96} rx={22} fill="#1a2436" opacity={0.85} />
      <rect x={-240} y={-210} width={90} height={50} rx={12} fill={blink ? "#ffa030" : "#5a2a10"} />
      <rect x={150} y={-210} width={90} height={50} rx={12} fill={blink ? "#ffa030" : "#5a2a10"} />
      {trunk && <polygon points="-150,-250 150,-250 130,-340 -130,-340" fill="#6a1a18" stroke={INK} strokeWidth={5} />}
      <rect x={-60} y={-190} width={120} height={36} rx={8} fill="#e8e8e8" />
      <circle cx={-190} cy={-30} r={48} fill="#14141f" stroke={INK} strokeWidth={5} />
      <circle cx={190} cy={-30} r={48} fill="#14141f" stroke={INK} strokeWidth={5} />
      {blink && <ellipse cx={0} cy={-190} rx={380} ry={120} fill="#ff9a2b" opacity={0.16} />}
    </g>
  );
};

const Triangle: React.FC<{ x: number; y: number; s?: number; k?: number }> = ({ x, y, s = 1, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * k})`}>
    <polygon points="0,-120 100,50 -100,50" fill="#ff2b2b" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <polygon points="0,-72 54,24 -54,24" fill="#fff" />
  </g>
);

// 4. Надел жилет и достал знак
export const T4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const vest = spring({ frame: Math.max(0, f - 8), fps: 30, config: { damping: 12 } });
  const tri = spring({ frame: Math.max(0, f - 40), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={1000}>
      <Roadside>
        <CarBack x={720} y={1230} s={1.05} />
        <G xc={280} s={0.9} emotion="determined" action={f < 36 ? "idle" : "point"} />
        {/* жилет */}
        <g transform={`translate(280 ${1240 - 728 * 0.9 + 262 * 0.9 + 140}) scale(${vest})`} opacity={vest}>
          <rect x={-72} y={-110} width={144} height={190} rx={28} fill="#d6ff3d" opacity={0.92} stroke={INK} strokeWidth={5} />
          <rect x={-72} y={-40} width={144} height={20} fill="#fff" opacity={0.9} />
          <rect x={-72} y={20} width={144} height={20} fill="#fff" opacity={0.9} />
        </g>
        <Triangle x={470} y={1000} s={0.7} k={tri} />
      </Roadside>
    </Cam>
  );
};

// 5. Вышел и встал за отбойник
export const T5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur * 0.6], [0, 1], { ...clamp, easing: out });
  const xc = 260 + t * 520;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={1000}>
      <Roadside trucks>
        <CarBack x={190} y={1130} s={0.6} trunk={false} />
        <G xc={xc} s={0.8} emotion="determined" action={t < 1 ? "march" : "idle"} ground={1200} />
        {/* отбойник поверх */}
        <g>
          <rect x={0} y={1060} width={W} height={50} rx={16} fill="#b6bcc6" stroke={INK} strokeWidth={6} />
          <rect x={0} y={1110} width={W} height={26} fill="#8a909c" />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={40 + i * 150} y={1136} width={16} height={110} fill="#6a707c" />
          ))}
        </g>
        </Roadside>
    </Cam>
  );
};

// 6. Знак поставил на тридцать метров (вид сверху)
export const T6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const hx = interpolate(f, [4, 36], [200, 840], { ...clamp, easing: out });
  const dim = spring({ frame: Math.max(0, f - 34), fps: 30, config: { damping: 12 } });
  const blink = f % 14 < 7;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={800}>
      <Svg>
        <rect width={W} height={H} fill="#15121c" />
        <rect y={420} width={W} height={760} fill="#262330" />
        <rect y={420} width={W} height={16} fill="#e8e8e8" />
        <rect y={1164} width={W} height={16} fill="#e8e8e8" />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={i * 160} y={792} width={90} height={12} fill="#ffd9a0" />
        ))}
        <rect y={1180} width={W} height={60} fill="#3a2f2a" />
        {/* машина сверху */}
        <g transform="translate(160 1010)">
          <rect x={-120} y={-72} width={240} height={144} rx={36} fill="#9a2f2a" stroke={INK} strokeWidth={7} />
          <rect x={-50} y={-56} width={110} height={112} rx={24} fill="#1a2436" opacity={0.8} />
          <rect x={-126} y={-60} width={14} height={34} rx={6} fill={blink ? "#ffa030" : "#5a2a10"} />
          <rect x={-126} y={26} width={14} height={34} rx={6} fill={blink ? "#ffa030" : "#5a2a10"} />
          {blink && <ellipse cx={-130} cy={0} rx={140} ry={140} fill="#ff9a2b" opacity={0.2} />}
        </g>
        {/* знак */}
        <g transform="translate(900 1010)">
          <polygon points="0,-60 52,34 -52,34" fill="#ff2b2b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <polygon points="0,-30 28,16 -28,16" fill="#fff" />
        </g>
        {/* размер */}
        <g transform={`translate(0 880) scale(${dim})`} style={{ transformOrigin: "540px 0" }}>
          <line x1={290} y1={0} x2={850} y2={0} stroke="#ff6a2b" strokeWidth={10} />
          <path d="M 290 0 l 36 -20 v 40 Z M 850 0 l -36 -20 v 40 Z" fill="#ff6a2b" />
          <text x={570} y={-30} textAnchor="middle" fontFamily={FONT} fontSize={110} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
            30 м
          </text>
        </g>
        <g transform={`translate(${hx} 1200)`} opacity={f < 36 ? 1 : 0.0}>
          <ellipse cx={0} cy={0} rx={26} ry={26} fill="#d6ff3d" stroke={INK} strokeWidth={5} />
        </g>
      </Svg>
    </Cam>
  );
};

// 7. Позвонил 112, назвал километр
export const T7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: Math.max(0, f - 6), fps: 30, config: { damping: 11 } });
  const ring = (f % 24) / 24;
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={1000}>
      <Roadside trucks hazard={false}>
        <g transform="translate(790 1236)">
          <rect x={-8} y={-560} width={16} height={560} fill="#8a909c" stroke={INK} strokeWidth={4} />
          <rect x={-90} y={-640} width={180} height={150} rx={14} fill="#fff" stroke={INK} strokeWidth={6} />
          <text x={0} y={-596} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={INK}>
            КМ
          </text>
          <text x={0} y={-526} textAnchor="middle" fontFamily={FONT} fontSize={74} fill={INK}>
            247
          </text>
        </g>
        <G xc={330} s={0.88} emotion="calm" action="phone" ground={1240} />
        <g transform={`translate(790 520) rotate(-3) scale(${pop})`}>
          <rect x={-150} y={-100} width={300} height={200} rx={32} fill="#14172e" stroke="#ff6a2b" strokeWidth={6} />
          <text x={-40} y={20} textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#fff">
            112
          </text>
          <circle cx={90} cy={0} r={34 + ring * 20} fill="none" stroke="#3ddc84" strokeWidth={5} opacity={1 - ring} />
          <circle cx={90} cy={0} r={32} fill="#3ddc84" stroke={INK} strokeWidth={5} />
        </g>
      </Roadside>
    </Cam>
  );
};

// 8. Через сорок минут приехал эвакуатор
export const T8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [8, dur - 8], [0, 1], { ...clamp, easing: out });
  const cx = -700 + t * 1000;
  const beacon = (f % 16) / 16;
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={1000}>
      <Roadside hazard={false}>
        <ellipse cx={cx + 340} cy={1130} rx={620} ry={260} fill="#ff9a2b" opacity={0.08 + Math.sin(f / 3) * 0.05} />
        <g transform={`translate(${cx} 1236)`}>
          <ellipse cx={300} cy={10} rx={380} ry={26} fill="#000" opacity={0.5} />
          <rect x={-20} y={-180} width={440} height={130} rx={12} fill="#ffd400" stroke={INK} strokeWidth={7} />
          <rect x={420} y={-250} width={170} height={200} rx={26} fill="#ffd400" stroke={INK} strokeWidth={7} />
          <path d="M 440 -230 L 560 -230 L 580 -150 L 440 -150 Z" fill="#9fd6ff" stroke={INK} strokeWidth={5} />
          <circle cx={500} cy={-262} r={20} fill={beacon < 0.5 ? "#ff9a2b" : "#7a4a0a"} stroke={INK} strokeWidth={4} />
          {[60, 330, 520].map((wx) => (
            <g key={wx} transform={`translate(${wx} -30)`}>
              <circle r={56} fill="#14141f" stroke={INK} strokeWidth={6} />
              <circle r={24} fill="#aab0c0" />
              <g transform={`rotate(${f * 14})`}>
                <line x1={-20} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={6} />
                <line x1={0} y1={-20} x2={0} y2={20} stroke={INK} strokeWidth={6} />
              </g>
            </g>
          ))}
          <path d="M 40 -180 L -150 -240" stroke={INK} strokeWidth={14} />
        </g>
        <g transform="translate(850 560)">
          <circle r={130} fill="#fff7e6" stroke={INK} strokeWidth={8} />
          <path d={`M 0 0 L 0 -110 A 110 110 0 ${t > 0.5 ? 1 : 0} 1 ${Math.sin(t * 1.3 * Math.PI) * 110} ${-Math.cos(t * 1.3 * Math.PI) * 110} Z`} fill="#ff9a5c" />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={54} fill={INK}>
            40 мин
          </text>
        </g>
      </Roadside>
    </Cam>
  );
};

// 9. Я сидел в тёплой кабине и пил чай
export const T9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const steam = (i: number) => {
    const k = ((f + i * 18) % 54) / 54;
    return <path key={i} d={`M ${470 + i * 26} ${975 - k * 120} q 12 -26 0 -52`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={(1 - k) * 0.6} />;
  };
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={1000}>
      <Svg>
        <defs>
          <linearGradient id="cab" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6a3a1a" />
            <stop offset="1" stopColor="#2a1408" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#cab)" />
        <rect x={110} y={380} width={860} height={560} rx={30} fill="#0a0e24" stroke={INK} strokeWidth={8} />
        <g>
          {Array.from({ length: 10 }).map((_, i) => (
            <circle key={i} cx={160 + hash(i) * 760} cy={430 + hash(i + 9) * 460} r={10 + hash(i + 3) * 18} fill={i % 2 ? "#ff9a2b" : "#ffd9a0"} opacity={0.4 + Math.sin(f / 5 + i) * 0.2} />
          ))}
          <Rain n={50} op={0.5} />
        </g>
        <G xc={540} s={0.9} emotion="relieved" action="phone" ground={1330} />
        <g transform="translate(446 985)">
          <path d="M 0 0 L 90 0 L 78 70 L 12 70 Z" fill="#fff3dc" stroke={INK} strokeWidth={5} />
          <ellipse cx={45} cy={6} rx={42} ry={8} fill="#7a3d1a" />
        </g>
        {[0, 1, 2].map(steam)}
        <path d="M 0 1130 Q 540 1060 1080 1130 L 1080 1920 L 0 1920 Z" fill="#1a0f08" />
        <path d="M 0 1130 Q 540 1060 1080 1130" fill="none" stroke="#ff9a2b" strokeWidth={8} opacity={0.6} />
        <rect x={420} y={1140} width={240} height={110} rx={20} fill="#2a1a10" stroke="#ff9a2b" strokeWidth={5} />
        <text x={540} y={1210} textAnchor="middle" fontFamily={FONT} fontSize={56} fill="#ffd9a0">
          +22°
        </text>
      </Svg>
    </Cam>
  );
};

// 10. Я пережил эту ночь
export const T10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const st = spring({ frame: Math.max(0, f - 10), fps: 30, config: { damping: 8 } });
  const tx = interpolate(f, [0, dur + 80], [300, 1200], clamp);
  return (
    <Cam dur={dur + 80} z0={1} z1={1.06} ox={540} oy={900}>
      <Roadside hazard={false} dawn={1}>
        <g transform={`translate(${tx} 1180) scale(0.6)`}>
          <rect x={-20} y={-180} width={440} height={130} rx={12} fill="#ffd400" stroke={INK} strokeWidth={7} />
          <rect x={420} y={-250} width={170} height={200} rx={26} fill="#ffd400" stroke={INK} strokeWidth={7} />
          <rect x={20} y={-300} width={340} height={120} rx={40} fill="#9a2f2a" stroke={INK} strokeWidth={7} />
          {[60, 330, 520].map((wx) => (
            <circle key={wx} cx={wx} cy={-30} r={56} fill="#14141f" stroke={INK} strokeWidth={6} />
          ))}
        </g>
        <G xc={300} s={0.9} emotion="relieved" action="wave" ground={1250} />
        <g transform={`translate(660 420) scale(${st}) rotate(-6)`}>
          <rect x={-290} y={-80} width={580} height={160} rx={26} fill="#fff7e6" stroke="#ff6a2b" strokeWidth={10} />
          <text x={0} y={24} textAnchor="middle" fontFamily={FONT} fontSize={92} fill="#ff6a2b">
            УТРО. ЖИВОЙ
          </text>
        </g>
      </Roadside>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [T1, T2, T3, T4, T5, T6, T7, T8, T9, T10];
export const ANCHORS = ["Мотор", "Ночь", "Сначала", "Надел", "Вышел", "Знак", "Позвонил", "Через", "Я", "Я"];

export const makeEvents = (T: (i: number) => number): { f: string; t: number; vol: number }[] => [
  { f: "braam", t: 0, vol: 0.8 },
  { f: "buzz", t: 0.8, vol: 0.4 },
  { f: "thud", t: 1.0, vol: 0.6 },
  { f: "warn", t: 1.1, vol: 0.4 },
  { f: "braamdark", t: T(1), vol: 0.6 },
  { f: "whoosh", t: T(1) + 2.0, vol: 0.9 },
  { f: "boom", t: T(1) + 2.3, vol: 0.5 },
  { f: "press", t: T(2) + 0.4, vol: 0.8 },
  ...Array.from({ length: 5 }).map((_, i) => ({ f: "tick", t: T(2) + 0.5 + i * 0.38, vol: 0.5 })),
  { f: "click", t: T(3) + 0.3, vol: 0.5 },
  { f: "pop", t: T(3) + 1.5, vol: 0.6 },
  ...Array.from({ length: 4 }).map((_, i) => ({ f: "tick", t: T(4) + 0.3 + i * 0.3, vol: 0.5 })),
  { f: "whoosh", t: T(4) + 1.6, vol: 0.5 },
  { f: "thud", t: T(5) + 1.1, vol: 0.6 },
  { f: "ding", t: T(5) + 1.2, vol: 0.4 },
  { f: "notify", t: T(6) + 0.3, vol: 0.5 },
  { f: "tick", t: T(6) + 1.0, vol: 0.4 },
  { f: "tick", t: T(6) + 1.4, vol: 0.4 },
  { f: "whoosh", t: T(7) + 0.2, vol: 0.6 },
  { f: "ding", t: T(7) + 1.6, vol: 0.4 },
  { f: "chime", t: T(8) + 0.3, vol: 0.4 },
  { f: "pop", t: T(8) + 1.4, vol: 0.4 },
  { f: "chime", t: T(9) + 0.3, vol: 0.5 },
  { f: "ding", t: T(9) + 0.7, vol: 0.5 },
];
