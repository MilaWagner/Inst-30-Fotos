import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, clamp } from "./Common";

export const HUD_LABEL = "ЗАЛИВ";
export const HUD_COLOR = "#46b4ff";
export const VIG = (p: number) => `rgba(0,18,50,${p})`;

// новая героиня: Марина
const MARINA: Look = {
  skin: "#f3c9aa",
  skinShade: "#d4a07c",
  hair: "#b4442a",
  top: "#2ea67a",
  topDark: "#1d7655",
  pants: "#2d3550",
  bun: true,
  lashes: true,
};
const NEIGHBOR: Look = {
  skin: "#e8b894",
  skinShade: "#c79670",
  hair: "#3a3a44",
  top: "#9b59b6",
  topDark: "#6c3483",
  pants: "#4a4a58",
  bald: true,
  mustache: true,
};

const FLOOR = 1240;
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; look?: Look; flip?: boolean; ground?: number }> = ({ xc, s = 0.62, emotion = "calm", action = "idle", look = MARINA, flip, ground = FLOOR }) => (
  <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground + 2 - 728 * s} scale={s} flip={flip} />
);

const Drip: React.FC<{ x: number; y0: number; y1: number; off: number; speed?: number }> = ({ x, y0, y1, off, speed = 1.4 }) => {
  const f = useCurrentFrame();
  const k = ((f * speed + off) % 36) / 36;
  const y = y0 + (y1 - y0) * k * k;
  return <ellipse cx={x} cy={y} rx={5} ry={9 + k * 5} fill="#3aa0ff" stroke="#1b6fd0" strokeWidth={2} opacity={k < 0.95 ? 0.95 : 0} />;
};

const Bolt: React.FC<{ x1: number; y1: number; x2: number; y2: number; seed?: number; w?: number }> = ({ x1, y1, x2, y2, seed = 0, w = 9 }) => {
  const f = useCurrentFrame();
  const on = (f + seed) % 6 < 4;
  if (!on) return null;
  const n = 7;
  const pts = Array.from({ length: n + 1 }).map((_, i) => {
    const t = i / n;
    const j = i === 0 || i === n ? 0 : (((i * 37 + Math.floor((f + seed) / 2) * 53) % 60) - 30);
    return `${x1 + (x2 - x1) * t + j},${y1 + (y2 - y1) * t + (j * 0.4)}`;
  });
  return (
    <>
      <polyline points={pts.join(" ")} fill="none" stroke="#fff3a0" strokeWidth={w + 10} opacity={0.35} strokeLinejoin="round" />
      <polyline points={pts.join(" ")} fill="none" stroke="#ffe600" strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
    </>
  );
};

type RoomProps = {
  drips?: boolean;
  dripSpeed?: number;
  stain?: number;
  puddle?: number;
  dark?: number; // 0..1 затемнение (свет выключен)
  lampOn?: boolean;
  clean?: boolean;
  basins?: number;
  children?: React.ReactNode;
};
const Room: React.FC<RoomProps> = ({ drips = false, dripSpeed = 1.4, stain = 0, puddle = 0, dark = 0, lampOn = true, clean = false, basins = 0, children }) => (
  <Svg>
    <defs>
      <linearGradient id="bgN" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#141e34" />
        <stop offset="1" stopColor="#0b1222" />
      </linearGradient>
      <linearGradient id="wallR" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#f4e6d2" />
        <stop offset="1" stopColor="#e6d2b8" />
      </linearGradient>
      <linearGradient id="floorR" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8a5a3a" />
        <stop offset="1" stopColor="#5b3a26" />
      </linearGradient>
      <linearGradient id="waterR" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6cc4ff" />
        <stop offset="1" stopColor="#2a86e0" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#bgN)" />
    <rect x={60} y={400} width={960} height={840} fill="url(#wallR)" stroke={INK} strokeWidth={8} />
    <rect x={60} y={400} width={960} height={56} fill="#cdb79b" stroke={INK} strokeWidth={6} />
    <rect x={60} y={FLOOR} width={960} height={680} fill="url(#floorR)" stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <line key={i} x1={60 + i * 192} y1={FLOOR} x2={20 + i * 208} y2={1920} stroke="#4a2e1c" strokeWidth={4} opacity={0.6} />
    ))}
    {/* картина и окно */}
    <rect x={130} y={560} width={190} height={250} fill="#9fd0ff" stroke={INK} strokeWidth={7} />
    <line x1={225} y1={560} x2={225} y2={810} stroke={INK} strokeWidth={5} />
    <line x1={130} y1={685} x2={320} y2={685} stroke={INK} strokeWidth={5} />
    {/* диван */}
    <rect x={640} y={1060} width={300} height={140} rx={26} fill="#d9694f" stroke={INK} strokeWidth={6} />
    <rect x={640} y={1000} width={300} height={90} rx={24} fill="#b9533c" stroke={INK} strokeWidth={6} />
    {/* пятно и лампа */}
    {stain > 0 && <ellipse cx={540} cy={462} rx={190 * stain} ry={34 * stain} fill="#7a98b8" opacity={0.8} />}
    <line x1={540} y1={456} x2={540} y2={520} stroke={INK} strokeWidth={5} />
    <path d="M 490 560 Q 540 480 590 560 Z" fill={lampOn && !clean ? "#ffe9a0" : "#d8cfa8"} stroke={INK} strokeWidth={5} />
    {lampOn && <ellipse cx={540} cy={580} rx={110} ry={26} fill="#fff6c0" opacity={0.4} />}
    {drips && [380, 540, 700].map((x, i) => <Drip key={i} x={x + i * 8} y0={462} y1={FLOOR - 6} off={i * 12} speed={dripSpeed} />)}
    {puddle > 0 && <ellipse cx={540} cy={FLOOR + 14} rx={50 + puddle * 280} ry={11 + puddle * 8} fill="url(#waterR)" stroke="#1b6fd0" strokeWidth={3} opacity={0.92} />}
    {basins > 0 &&
      [380, 540, 700].map((x, i) => (
        <g key={i} transform={`translate(${x + i * 8} ${FLOOR + 6})`} opacity={Math.min(1, basins * 2)}>
          <path d="M -44 -44 L 44 -44 L 34 0 L -34 0 Z" fill={["#ff6b6b", "#ffd166", "#4dd0a8"][i]} stroke={INK} strokeWidth={5} />
          <rect x={-36} y={-34 - basins * 8} width={72} height={8 + basins * 8} fill="url(#waterR)" opacity={0.95} />
        </g>
      ))}
    {children}
    {dark > 0 && <rect x={60} y={400} width={960} height={1520} fill="#04081a" opacity={dark} />}
  </Svg>
);

const Switch: React.FC<{ x: number; y: number; s?: number; wet?: boolean; ban?: boolean }> = ({ x, y, s = 1, wet, ban }) => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 4) * 0.06;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-52} y={-78} width={104} height={156} rx={16} fill="#fafafa" stroke={INK} strokeWidth={7} />
      <rect x={-22} y={-42} width={44} height={84} rx={10} fill="#e4e4ea" stroke={INK} strokeWidth={5} />
      <rect x={-18} y={-38} width={36} height={38} rx={8} fill="#c9ccd6" />
      {wet && (
        <>
          <path d="M -30 -80 Q -34 -20 -26 40 Q -22 80 -28 100" fill="none" stroke="#3aa0ff" strokeWidth={7} strokeLinecap="round" opacity={0.9} />
          <path d="M 28 -80 Q 32 -10 24 50 Q 20 90 26 110" fill="none" stroke="#3aa0ff" strokeWidth={7} strokeLinecap="round" opacity={0.9} />
        </>
      )}
      {ban && (
        <g transform={`scale(${pulse})`}>
          <circle r={118} fill="none" stroke="#e03e3e" strokeWidth={16} />
          <line x1={-84} y1={-84} x2={84} y2={84} stroke="#e03e3e" strokeWidth={16} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

type P = { dur: number };

// 1. Льёт с потолка — не включай свет!
export const S1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const stain = interpolate(f, [0, 20], [0.6, 1], clamp);
  const puddle = interpolate(f, [8, dur], [0.15, 0.5], clamp);
  return (
    <Cam dur={dur} z0={1.0} z1={1.08} ox={540} oy={900}>
      <Room drips dripSpeed={2} stain={stain} puddle={puddle}>
        <Switch x={900} y={840} s={1} ban />
        <G xc={560} emotion="scared" action="point" />
        <path d="M 700 760 L 800 800" stroke="#e03e3e" strokeWidth={0} />
      </Room>
    </Cam>
  );
};

// 2. Один щелчок, и ударит током
export const S2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const hit = f > 30;
  return (
    <Cam dur={dur} z0={1.05} z1={1.25} ox={780} oy={850}>
      <Room drips stain={1} puddle={0.5} dripSpeed={2}>
        <Switch x={900} y={840} s={1} wet />
        {hit && <Bolt x1={900} y1={840} x2={430} y2={900} seed={0} />}
        {hit && <Bolt x1={900} y1={840} x2={430} y2={1000} seed={3} w={6} />}
        <G xc={400} emotion={hit ? "shock" : "scared"} action={hit ? "panic" : "point"} />
        {hit && <rect x={60} y={400} width={960} height={840} fill="#fff" opacity={((f % 6) < 2 ? 0.22 : 0) as number} />}
      </Room>
    </Cam>
  );
};

// 3. Сосед сверху забыл кран; вода → проводка → замыкание
export const S3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const flow = interpolate(f, [10, 70], [0, 1], clamp);
  const seep = interpolate(f, [60, 95], [0, 1], clamp);
  const short = f > 100;
  const flood = interpolate(f, [0, 120], [0.2, 1], clamp);
  return (
    <Cam dur={dur} z0={1.0} z1={1.07} ox={540} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="bgM" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#141e34" />
            <stop offset="1" stopColor="#0b1222" />
          </linearGradient>
          <linearGradient id="wM" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6cc4ff" />
            <stop offset="1" stopColor="#2a86e0" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#bgM)" />
        {/* верхний этаж: ванная соседа */}
        <rect x={60} y={330} width={960} height={420} fill="#cfe4f5" stroke={INK} strokeWidth={8} />
        <rect x={60} y={720} width={960} height={40} fill="#8a96a8" stroke={INK} strokeWidth={6} />
        {/* раковина */}
        <rect x={560} y={600} width={260} height={110} rx={26} fill="#fafcff" stroke={INK} strokeWidth={6} />
        <rect x={572} y={640 - flood * 26} width={236} height={50 + flood * 26} rx={16} fill="url(#wM)" />
        <rect x={680} y={540} width={16} height={60} fill="#aab6c4" stroke={INK} strokeWidth={3} />
        <rect x={640} y={528} width={80} height={18} rx={8} fill="#aab6c4" stroke={INK} strokeWidth={3} />
        <rect x={690} y={570} width={8} height={90} fill="#6cc4ff" />
        {flood > 0.7 && <rect x={820} y={640} width={12} height={90} fill="#6cc4ff" opacity={0.9} />}
        <ellipse cx={680} cy={738} rx={40 + flood * 150} ry={9} fill="#3aa0ff" opacity={0.85} />
        {/* сосед */}
        <G xc={250} s={0.4} emotion="calm" action="idle" look={NEIGHBOR} ground={720} />
        <text x={300} y={500} fontFamily={FONT} fontSize={44} fill="#5a7fa8" opacity={0.85}>
          ...
        </text>
        {/* перекрытие */}
        <rect x={60} y={760} width={960} height={80} fill="#9a9aa4" stroke={INK} strokeWidth={6} />
        <line x1={120} y1={800} x2={960} y2={800} stroke="#d63a3a" strokeWidth={7} strokeDasharray="22 10" />
        {/* вода сквозь перекрытие */}
        <rect x={500} y={760} width={14} height={Math.max(0, 80 * flow)} fill="#3aa0ff" />
        <ellipse cx={540} cy={846} rx={26 + seep * 160} ry={14 + seep * 8} fill="#7a98b8" opacity={seep * 0.9} />
        {/* нижняя квартира */}
        <rect x={60} y={840} width={960} height={400} fill="#f4e6d2" stroke={INK} strokeWidth={8} />
        <rect x={60} y={1240} width={960} height={40} fill="#5b3a26" stroke={INK} strokeWidth={6} />
        {seep > 0.4 && [420, 540, 650].map((x, i) => <Drip key={i} x={x} y0={846} y1={1228} off={i * 11} speed={1.6} />)}
        <path d="M 490 960 Q 540 880 590 960 Z" fill="#ffe9a0" stroke={INK} strokeWidth={5} />
        <line x1={540} y1={848} x2={540} y2={925} stroke={INK} strokeWidth={5} />
        {short && (
          <>
            <Bolt x1={540} y1={800} x2={640} y2={930} seed={0} w={8} />
            <Bolt x1={540} y1={800} x2={440} y2={930} seed={2} w={8} />
            <circle cx={540} cy={800} r={26 + (f % 8)} fill="#fff3a0" opacity={0.7} />
          </>
        )}
        {/* провод в перекрытии */}
        <path d="M 120 800 Q 330 780 540 800 T 960 800" fill="none" stroke="#f0a020" strokeWidth={6} />
        <G xc={800} s={0.5} emotion={short ? "shock" : "scared"} action={short ? "panic" : "idle"} ground={1240} />
        {short && <rect x={60} y={840} width={960} height={400} fill="#fff" opacity={f % 6 < 2 ? 0.25 : 0} />}
      </Svg>
    </Cam>
  );
};

// 4. Первое: сухими руками выключи автоматы в щитке
export const S4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const off = f > 62;
  const dark = interpolate(f, [62, 78], [0, 0.55], clamp);
  return (
    <Cam dur={dur} z0={1.05} z1={1.22} ox={800} oy={850}>
      <Room drips stain={1} puddle={0.4} lampOn={!off} dark={dark}>
        {/* щиток */}
        <rect x={800} y={620} width={190} height={250} rx={10} fill="#aab2ba" stroke={INK} strokeWidth={7} />
        <rect x={816} y={642} width={158} height={206} fill="#2d3340" />
        {[0, 1, 2, 3].map((i) => {
          const sw = off && f > 62 + i * 4;
          return (
            <g key={i}>
              <rect x={826 + i * 36} y={668} width={26} height={150} rx={4} fill="#e8e8ee" />
              <rect x={830 + i * 36} y={sw ? 750 : 676} width={18} height={60} rx={3} fill={sw ? "#d63a3a" : "#3ddc84"} stroke={INK} strokeWidth={3} />
            </g>
          );
        })}
        <G xc={640} emotion="determined" action="press" />
        {off && (
          <g transform={`translate(895 560) scale(${spring({ frame: f - 62, fps: 30, config: { damping: 8 } })})`}>
            <rect x={-80} y={-34} width={160} height={50} rx={10} fill="#e03e3e" stroke={INK} strokeWidth={4} />
            <text x={0} y={4} textAnchor="middle" fontFamily={FONT} fontSize={32} fill="#fff">
              ВЫКЛ
            </text>
          </g>
        )}
      </Room>
    </Cam>
  );
};

// 5. Второе: звони в аварийную службу, номер на стенде в подъезде
export const S5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: Math.max(0, f - 55), fps: 30, config: { damping: 11 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.07} ox={540} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="hall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a4a78" />
            <stop offset="1" stopColor="#14284a" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#hall)" />
        <rect y={FLOOR} width={W} height={H - FLOOR} fill="#0d1a30" />
        {/* стенд */}
        <g transform="translate(700 760)">
          <rect x={-260} y={-300} width={520} height={560} rx={14} fill="#8a6a46" stroke={INK} strokeWidth={8} />
          <rect x={-236} y={-276} width={472} height={512} fill="#e9f1fa" stroke={INK} strokeWidth={5} />
          <rect x={-236} y={-276} width={472} height={90} fill="#e03e3e" />
          <text x={0} y={-212} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#fff">
            АВАРИЙНАЯ СЛУЖБА
          </text>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={-200} y={-150 + i * 46} width={i === 2 ? 330 : 400 - i * 30} height={16} rx={8} fill="#9aaac0" />
          ))}
          <text x={0} y={140} textAnchor="middle" fontFamily={FONT} fontSize={54} fill={INK}>
            ☎ 8-XXX-XXX
          </text>
        </g>
        <G xc={190} s={0.7} emotion="calm" action={f < 55 ? "point" : "phone"} />
        {f >= 55 && (
          <g transform={`translate(330 640) scale(${pop})`}>
            <rect x={-130} y={-56} width={260} height={90} rx={26} fill="#fff" stroke="#46b4ff" strokeWidth={6} />
            <text x={0} y={8} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#1f6fd0">
              Звоню...
            </text>
          </g>
        )}
      </Svg>
    </Cam>
  );
};

// 6. Запиши номер заявки
export const S6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [8, 44], [0, 1], clamp);
  return (
    <Cam dur={dur + 20} z0={1.0} z1={1.1} ox={640} oy={850}>
      <Svg>
        <rect width={W} height={H} fill="#1a3560" />
        <rect y={FLOOR} width={W} height={H - FLOOR} fill="#0d1a30" />
        <G xc={250} s={0.7} emotion="determined" action="idle" />
        <g transform="translate(700 800) rotate(-3)">
          <rect x={-250} y={-300} width={500} height={600} rx={18} fill="#fff8d6" stroke={INK} strokeWidth={8} />
          <rect x={-250} y={-300} width={500} height={70} fill="#ffd23f" stroke={INK} strokeWidth={6} />
          <text x={0} y={-250} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={INK}>
            ЗАЯВКА №
          </text>
          <text x={-200} y={-120} fontFamily={FONT} fontSize={64} fill="#1f4aa8" opacity={1} style={{ clipPath: `inset(0 ${100 - w * 100}% 0 0)` }}>
            47 / 03:12
          </text>
          <line x1={-200} y1={-100} x2={200} y2={-100} stroke="#9aaac0" strokeWidth={5} />
          <text x={-200} y={20} fontFamily={FONT} fontSize={44} fill="#1f4aa8" style={{ clipPath: `inset(0 ${100 - interpolate(f, [30, 52], [0, 1], clamp) * 100}% 0 0)` }}>
            дежурный: Ирина
          </text>
          <line x1={-200} y1={40} x2={200} y2={40} stroke="#9aaac0" strokeWidth={5} />
        </g>
      </Svg>
    </Cam>
  );
};

// 7. Третье: подставь тазы и сними на видео
export const S7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const basins = interpolate(f, [4, 40], [0, 1], clamp);
  const rec = f > 56;
  const flash = f > 80 && f < 86 ? 1 - (f - 80) / 6 : 0;
  return (
    <Cam dur={dur} z0={1.0} z1={1.07} ox={540} oy={900}>
      <Room drips stain={1} puddle={0} basins={basins} dark={0.25} lampOn={false}>
        <G xc={560} emotion="calm" action={rec ? "phone" : "idle"} />
        {rec && (
          <g transform="translate(540 700)">
            <rect x={-300} y={-170} width={600} height={340} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="16 10" />
            {[[-300, -170], [300, -170], [-300, 170], [300, 170]].map(([x, y], i) => (
              <path key={i} d={`M ${x} ${y} l ${x < 0 ? 30 : -30} 0 M ${x} ${y} l 0 ${y < 0 ? 30 : -30}`} stroke="#fff" strokeWidth={9} />
            ))}
            <circle cx={-260} cy={-130} r={13} fill="#ff2b2b" opacity={f % 24 < 14 ? 1 : 0.2} />
            <text x={-232} y={-118} fontFamily={FONT} fontSize={34} fill="#fff">
              REC
            </text>
          </g>
        )}
        <rect x={60} y={400} width={960} height={840} fill="#fff" opacity={flash} />
      </Room>
    </Cam>
  );
};

// 8. Четвёртое: дождись акта о заливе
export const S8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sig = (a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
  const stamp = spring({ frame: Math.max(0, f - 62), fps: 30, config: { damping: 7 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.08} ox={640} oy={850}>
      <Svg>
        <rect width={W} height={H} fill="#1a3560" />
        <rect y={FLOOR} width={W} height={H - FLOOR} fill="#0d1a30" />
        <G xc={230} s={0.7} emotion="relieved" action="idle" />
        <g transform="translate(700 790) rotate(2)">
          <rect x={-270} y={-330} width={540} height={680} fill="#fff" stroke={INK} strokeWidth={8} />
          <text x={0} y={-262} textAnchor="middle" fontFamily={FONT} fontSize={54} fill={INK}>
            АКТ О ЗАЛИВЕ
          </text>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={-220} y={-200 + i * 50} width={i % 3 === 2 ? 280 : 440} height={14} rx={7} fill="#c3ccd8" />
          ))}
          <path d="M -210 200 q 30 -50 60 0 t 60 0 t 50 -10" fill="none" stroke="#1f4aa8" strokeWidth={6} strokeLinecap="round" strokeDasharray="400" strokeDashoffset={400 * (1 - sig(14, 34))} />
          <path d="M 40 200 q 30 -40 60 0 t 60 -6 t 40 6" fill="none" stroke="#1f4aa8" strokeWidth={6} strokeLinecap="round" strokeDasharray="400" strokeDashoffset={400 * (1 - sig(36, 56))} />
          <g transform={`translate(120 80) rotate(-14) scale(${stamp})`}>
            <circle r={90} fill="none" stroke="#d63a3a" strokeWidth={9} />
            <text x={0} y={12} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#d63a3a">
              ПЕЧАТЬ
            </text>
          </g>
        </g>
      </Svg>
    </Cam>
  );
};

// 9. В следующем видео — запах газа в квартире
export const S9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: Math.max(0, f - 6), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.07} ox={540} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#111a2c" />
        <rect y={FLOOR} width={W} height={H - FLOOR} fill="#0a101d" />
        <g transform={`translate(540 600) scale(${pop}) rotate(-3)`}>
          <rect x={-360} y={-70} width={720} height={140} rx={28} fill="#ffd23f" stroke={INK} strokeWidth={8} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={66} fill={INK}>
            СЛЕДУЮЩЕЕ ВИДЕО
          </text>
        </g>
        {/* плита */}
        <rect x={520} y={900} width={400} height={340} rx={18} fill="#d9dde6" stroke={INK} strokeWidth={7} />
        {[640, 800].map((x) => (
          <g key={x}>
            <circle cx={x} cy={940} r={52} fill="#3a3f4b" stroke={INK} strokeWidth={5} />
            <path d={`M ${x - 22} 936 Q ${x} ${900 - (f % 6)} ${x + 22} 936 Q ${x} 954 ${x - 22} 936 Z`} fill="#6cc4ff" stroke="#1f6fd0" strokeWidth={3} />
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${600 + i * 90} 850 q 20 -30 0 -60 q -20 -30 0 -60`} fill="none" stroke="#9fe870" strokeWidth={7} strokeLinecap="round" opacity={0.7} transform={`translate(0 ${-((f * 2 + i * 20) % 80)})`} />
        ))}
        <G xc={280} s={0.7} emotion="scared" action="idle" />
      </Svg>
    </Cam>
  );
};

// 10. Перешли тому, кого могут залить, и подпишись
export const S10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = spring({ frame: Math.max(0, f - 4), fps: 30, config: { damping: 9 } });
  const b = spring({ frame: Math.max(0, f - 60), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur + 80} z0={1.0} z1={1.05} ox={540} oy={900}>
      <Room clean stain={0}>
        <G xc={300} emotion="relieved" action="wave" />
        <g transform={`translate(740 640) scale(${a})`}>
          <circle r={110} fill="#46b4ff" stroke={INK} strokeWidth={8} />
          <path d="M -40 30 L 50 -10 L -40 -50 L -40 -14 L 20 -10 L -40 -6 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
        <g transform={`translate(740 900) scale(${b})`}>
          <rect x={-190} y={-60} width={380} height={120} rx={60} fill="#e03e3e" stroke={INK} strokeWidth={8} />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontSize={52} fill="#fff">
            ПОДПИШИСЬ
          </text>
        </g>
      </Room>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10];
export const ANCHORS = ["Льёт", "Один", "Сосед", "Первое", "Второе", "Запиши", "Третье", "Четвёртое", "В", "Перешли"];

export const makeEvents = (T: (i: number) => number): { f: string; t: number; vol: number }[] => [
  { f: "braamdark.wav", t: 0, vol: 0.8 },
  ...[0.3, 0.9, 1.4, 2.0, 2.5].map((t) => ({ f: "drip.ogg", t, vol: 0.5 })),
  { f: "buzz.wav", t: T(1) + 0.9, vol: 0.5 },
  { f: "switch.wav", t: T(1) + 0.95, vol: 0.7 },
  { f: "zap.wav", t: T(1) + 1.0, vol: 0.9 },
  { f: "drip.ogg", t: T(2) + 1.6, vol: 0.5 },
  { f: "drip.ogg", t: T(2) + 2.2, vol: 0.5 },
  { f: "zap.wav", t: T(2) + 3.35, vol: 0.9 },
  { f: "buzz.wav", t: T(2) + 3.4, vol: 0.5 },
  { f: "switch.wav", t: T(3) + 1.95, vol: 0.8 },
  { f: "switch.wav", t: T(3) + 2.1, vol: 0.8 },
  { f: "switch.wav", t: T(3) + 2.25, vol: 0.8 },
  { f: "latch.wav", t: T(3) + 2.4, vol: 0.5 },
  { f: "notify.wav", t: T(4) + 1.8, vol: 0.6 },
  { f: "ding.wav", t: T(4) + 2.4, vol: 0.4 },
  { f: "pen.wav", t: T(5) + 0.3, vol: 0.6 },
  { f: "pen.wav", t: T(5) + 0.7, vol: 0.6 },
  { f: "splash.ogg", t: T(6) + 0.3, vol: 0.5 },
  { f: "splash.ogg", t: T(6) + 0.7, vol: 0.5 },
  { f: "pop.wav", t: T(6) + 1.1, vol: 0.5 },
  { f: "shutter.wav", t: T(6) + 2.67, vol: 0.7 },
  { f: "paper.wav", t: T(7) + 0.2, vol: 0.5 },
  { f: "pen.wav", t: T(7) + 0.5, vol: 0.6 },
  { f: "pen.wav", t: T(7) + 1.3, vol: 0.6 },
  { f: "thud.wav", t: T(7) + 2.05, vol: 0.6 },
  { f: "confirm.wav", t: T(7) + 2.1, vol: 0.5 },
  { f: "pop.wav", t: T(8) + 0.2, vol: 0.5 },
  { f: "ding.wav", t: T(9) + 0.2, vol: 0.5 },
  { f: "pop.wav", t: T(9) + 2.0, vol: 0.5 },
  { f: "confirm.wav", t: T(9) + 2.1, vol: 0.4 },
];
