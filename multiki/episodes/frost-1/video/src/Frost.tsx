import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

const WARM = "#ff9248";
const ICE = "#9fd0ff";
const PARKA: Look = {
  skin: "#e9bc9c",
  skinShade: "#cb9a78",
  hair: "#4a423c",
  top: "#8a97a6",
  topDark: "#5a6572",
  pants: "#3b4452",
  cap: "#2a303a",
  beard: "#5a5048",
};

const GROUND = 1250;
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; ground?: number; dy?: number; tint?: string }> = ({
  xc,
  s = 0.9,
  emotion = "calm",
  action = "idle",
  ground = GROUND,
  dy = 0,
  tint,
}) => <Hero emotion={emotion} action={action} look={PARKA} x={xc - 200 * s} y={ground + 8 - 728 * s + dy} scale={s} tint={tint} />;

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- минимализм: ночное небо и снег ----------
const Field: React.FC<{ dawn?: number; stars?: number; snow?: number }> = ({ dawn = 0, stars = 1, snow = 1 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dawn > 0 ? "#33425c" : "#0a1422"} />
          <stop offset="1" stopColor={dawn > 0 ? "#d9a08a" : "#22344a"} />
        </linearGradient>
        <linearGradient id="fsnow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8f0f8" />
          <stop offset="1" stopColor="#b9c9da" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#fsky)" />
      {Array.from({ length: 50 }).map((_, i) => (
        <circle key={i} cx={hash(i) * W} cy={hash(i + 40) * 820} r={1.4 + hash(i + 7) * 2} fill="#fff" opacity={stars * (0.2 + hash(i + 3) * 0.6) * (0.7 + Math.sin(f / 20 + i) * 0.3)} />
      ))}
      <rect x={0} y={1180} width={W} height={H - 1180} fill="url(#fsnow)" />
      <ellipse cx={200} cy={1190} rx={520} ry={40} fill="#d8e4f0" />
      <ellipse cx={900} cy={1196} rx={560} ry={36} fill="#cfdcea" />
      {Array.from({ length: 44 }).map((_, i) => {
        const x = (hash(i) * W + Math.sin(f / 30 + i) * 30) % W;
        const y = ((hash(i + 11) * 1900 + f * (1.4 + hash(i + 5) * 1.6)) % 1900);
        return <circle key={i} cx={x} cy={y} r={2 + hash(i + 2) * 3} fill="#fff" opacity={0.7 * snow} />;
      })}
    </Svg>
  );
};

const Breath: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const k = ((f + i * 20) % 60) / 60;
        return <circle key={i} cx={x + k * 60 * s} cy={y - k * 70 * s} r={(10 + k * 30) * s} fill="#fff" opacity={(1 - k) * 0.55} />;
      })}
    </g>
  );
};

const Car: React.FC<{ x: number; s?: number; hazard?: boolean; lit?: number; headlights?: boolean; trunk?: boolean }> = ({ x, s = 1, hazard, lit = 0.35, headlights, trunk }) => {
  const f = useCurrentFrame();
  const blink = hazard && Math.floor(f / 12) % 2 === 0;
  return (
    <g transform={`translate(${x} ${GROUND + 20}) scale(${s})`}>
      <ellipse cx={0} cy={10} rx={300} ry={22} fill="#7c8ea4" opacity={0.5} />
      <path d="M -270 -20 L -270 -110 Q -265 -140 -230 -148 L -150 -160 L -100 -250 Q -86 -274 -56 -274 L 110 -274 Q 140 -274 156 -250 L 214 -160 L 250 -148 Q 280 -140 280 -110 L 280 -20 Z" fill="#2b3440" stroke={INK} strokeWidth={6} />
      <path d="M -80 -246 L 100 -246 L 150 -166 L -120 -166 Z" fill="#141a22" />
      <path d="M -80 -246 L 100 -246 L 150 -166 L -120 -166 Z" fill={WARM} opacity={lit} />
      <line x1={10} y1={-246} x2={10} y2={-166} stroke="#2b3440" strokeWidth={8} />
      {trunk && <path d="M -270 -110 L -330 -190 L -300 -200 L -250 -128 Z" fill="#3a4654" stroke={INK} strokeWidth={5} />}
      <circle cx={-250} cy={-70} r={12} fill={blink ? WARM : "#4a3a2a"} />
      <circle cx={262} cy={-72} r={12} fill={blink || headlights ? WARM : "#4a3a2a"} />
      {headlights && <polygon points="270,-76 700,-150 700,10 270,-60" fill="#ffd9a8" opacity={0.28} />}
      {[-170, 180].map((wx) => (
        <g key={wx} transform={`translate(${wx} 0)`}>
          <circle r={58} fill="#10151c" stroke={INK} strokeWidth={5} />
          <circle r={26} fill="#8795a6" />
        </g>
      ))}
    </g>
  );
};

type P = { dur: number };

// 1. Машина встала, блядь, в поле — минус двадцать пять
export const F1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = spring({ frame: Math.max(0, f - 14), fps: 30, config: { damping: 14 } });
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={1000}>
      <Field />
      <Svg>
        <Car x={640} s={0.8} hazard />
        <G xc={250} s={0.85} emotion="scared" action="hug" />
        <Breath x={265} y={GROUND - 728 * 0.85 + 190 * 0.85} />
        <g transform={`translate(540 520) scale(${k})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={190} fill="#fff" stroke="#22344a" strokeWidth={14} paintOrder="stroke">
            −25°
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 2. Телефон ловит одну палочку
export const F2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const bar = (i: number) => (i === 0 ? WARM : "#3a4a5e");
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={900}>
      <Field snow={0.6} />
      <Svg>
        <G xc={360} s={0.9} emotion="calm" action="phone" tint={WARM} />
        <g transform="translate(790 560)">
          <rect x={-120} y={-170} width={240} height={340} rx={36} fill="#0b1018" stroke={ICE} strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-76 + i * 38} y={60 - i * 34} width={24} height={30 + i * 34} rx={6} fill={bar(i)} opacity={i === 0 ? (Math.floor(f / 10) % 2 ? 1 : 0.5) : 1} />
          ))}
          <text x={0} y={-90} textAnchor="middle" fontFamily={FONT} fontSize={36} fill={ICE}>
            сеть
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 3. Позвонил, назвал километр трассы
export const F3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pulse = (f % 36) / 36;
  const pop = spring({ frame: Math.max(0, f - 40), fps: 30, config: { damping: 12 } });
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={640} oy={900}>
      <Field />
      <Svg>
        <rect x={160} y={600} width={30} height={650} fill="#c9d6e4" stroke={INK} strokeWidth={5} />
        <g transform={`translate(175 560)`}>
          <rect x={-120} y={-80} width={240} height={150} rx={12} fill="#e4ecf4" stroke={INK} strokeWidth={6} />
          <text x={0} y={-4} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#22344a">
            КМ
          </text>
          <text x={0} y={52} textAnchor="middle" fontFamily={FONT} fontSize={64} fill={WARM}>
            214
          </text>
        </g>
        <G xc={640} s={0.88} emotion="calm" action="phone" tint={WARM} />
        <circle cx={760} cy={620} r={40 + pulse * 120} fill="none" stroke={WARM} strokeWidth={6} opacity={1 - pulse} />
        <g transform={`translate(780 360) scale(${pop})`}>
          <rect x={-160} y={-48} width={320} height={96} rx={48} fill="#fff" stroke={INK} strokeWidth={5} />
          <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#22344a">
            километр 214
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 4. Заглушил двигатель, берёг бензин
export const F4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const needle = interpolate(f, [0, dur], [-30, -62], clamp);
  const puff = interpolate(f, [0, 22], [1, 0], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={900}>
      <Field snow={0.7} />
      <Svg>
        <Car x={380} s={0.62} lit={0.15} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={120 - i * 40} cy={1190 - i * 40 - f} r={20 + i * 12} fill="#fff" opacity={puff * 0.4} />
        ))}
        <g transform="translate(790 700)">
          <circle r={190} fill="#0b1018" stroke={ICE} strokeWidth={8} />
          <path d="M -150 40 A 150 150 0 0 1 150 40" fill="none" stroke="#3a4a5e" strokeWidth={14} />
          <path d="M -150 40 A 150 150 0 0 1 -112 -80" fill="none" stroke="#ff4d4d" strokeWidth={14} />
          <line x1={0} y1={0} x2={Math.sin((needle * Math.PI) / 180) * 140} y2={-Math.cos((needle * Math.PI) / 180) * 140} stroke={WARM} strokeWidth={10} strokeLinecap="round" />
          <circle r={16} fill={WARM} />
          <text x={-130} y={100} fontFamily={FONT} fontSize={40} fill="#ff4d4d">
            E
          </text>
          <text x={110} y={100} fontFamily={FONT} fontSize={40} fill="#fff">
            F
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 5. Нашёл одеяло, надел всё
export const F5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const bl = interpolate(f, [30, 70], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Field snow={0.6} />
      <Svg>
        <Car x={800} s={0.7} lit={0.2} trunk />
        <G xc={380} s={0.9} emotion="calm" action={bl > 0.8 ? "hug" : "march"} />
        {/* одеяло на плечах */}
        <g opacity={bl} transform={`translate(0 ${(1 - bl) * -60})`}>
          <path d={`M ${380 - 150} ${1250 - 728 * 0.9 + 290 * 0.9} Q ${380} ${1250 - 728 * 0.9 + 250 * 0.9} ${380 + 150} ${1250 - 728 * 0.9 + 290 * 0.9} L ${380 + 190} ${1250 - 728 * 0.9 + 470 * 0.9} L ${380 - 190} ${1250 - 728 * 0.9 + 470 * 0.9} Z`} fill="#c9a07a" stroke={INK} strokeWidth={5} />
          <path d={`M ${380 - 170} ${1250 - 728 * 0.9 + 400 * 0.9} L ${380 + 170} ${1250 - 728 * 0.9 + 400 * 0.9}`} stroke={WARM} strokeWidth={14} />
        </g>
        <Breath x={398} y={1250 - 728 * 0.9 + 190 * 0.9} />
      </Svg>
    </Cam>
  );
};

// 6. Не спал, шевелил пальцами каждые пять минут
export const F6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={900}>
      <Field snow={0.4} />
      <Svg>
        <g transform="translate(330 860)">
          {/* руки в варежках */}
          <rect x={-120} y={20} width={240} height={180} rx={60} fill="#5a6572" stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-96 + i * 50} y={-80 - Math.abs(Math.sin(f / 4 + i)) * 40} width={40} height={120} rx={20} fill="#e9bc9c" stroke={INK} strokeWidth={5} />
          ))}
        </g>
        <g transform="translate(760 860)">
          <circle r={190} fill="#0b1018" stroke={ICE} strokeWidth={8} />
          <circle r={150} fill="none" stroke="#3a4a5e" strokeWidth={22} />
          <path d={`M 0 -150 A 150 150 0 ${t > 0.5 ? 1 : 0} 1 ${Math.sin(t * Math.PI * 2) * 150} ${-Math.cos(t * Math.PI * 2) * 150}`} fill="none" stroke={WARM} strokeWidth={22} strokeLinecap="round" />
          <text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontSize={90} fill="#fff">
            5
          </text>
          <text x={0} y={80} textAnchor="middle" fontFamily={FONT} fontSize={36} fill={ICE}>
            мин
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 7. Тёплый чай из термоса
export const F7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.02} z1={1.1} ox={540} oy={900}>
      <Field snow={0.3} stars={0.5} />
      <Svg>
        <defs>
          <radialGradient id="tglow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={WARM} stopOpacity={0.7} />
            <stop offset="1" stopColor={WARM} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={540} cy={820} r={420} fill="url(#tglow)" />
        <rect x={380} y={640} width={190} height={420} rx={40} fill="#cfd6de" stroke={INK} strokeWidth={7} />
        <rect x={380} y={640} width={190} height={90} rx={30} fill={WARM} stroke={INK} strokeWidth={7} />
        <path d="M 640 760 L 780 760 L 760 960 Q 710 1000 660 960 Z" fill="#fff" stroke={INK} strokeWidth={7} />
        <path d="M 780 800 Q 850 820 780 900" fill="none" stroke={INK} strokeWidth={9} />
        <ellipse cx={710} cy={762} rx={70} ry={14} fill="#c98a4a" />
        {[0, 1, 2].map((i) => {
          const k = ((f + i * 20) % 60) / 60;
          return <path key={i} d={`M ${690 + i * 22} ${740 - k * 220} q 24 -30 0 -60 q -24 -30 0 -60`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={1 - k} />;
        })}
      </Svg>
    </Cam>
  );
};

// 8. Через два часа вдали загорелись огни
export const F8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  const lights = interpolate(f, [30, 60], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.04} ox={540} oy={1100}>
      <Field snow={0.5} />
      <Svg>
        <g transform="translate(540 1170)" opacity={lights}>
          <circle cx={-28 - t * 40} cy={0} r={14 + t * 20} fill="#ffd27a" />
          <circle cx={28 + t * 40} cy={0} r={14 + t * 20} fill="#ffd27a" />
          <ellipse cx={0} cy={4} rx={160 + t * 140} ry={30 + t * 40} fill="#ffd27a" opacity={0.25} />
        </g>
        <G xc={250} s={0.78} emotion="calm" action="idle" />
        <Breath x={262} y={GROUND - 728 * 0.78 + 190 * 0.78} s={0.8} />
        <g transform="translate(800 460)">
          <circle r={110} fill="#0b1018" stroke={ICE} strokeWidth={7} />
          <line x1={0} y1={0} x2={0} y2={-66} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
          <line x1={0} y1={0} x2={Math.cos((t * 4 * Math.PI) / 2) * 50} y2={Math.sin((t * 4 * Math.PI) / 2) * 50} stroke={WARM} strokeWidth={8} strokeLinecap="round" />
        </g>
        <text x={800} y={650} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={WARM}>
          2 часа
        </text>
      </Svg>
    </Cam>
  );
};

// 9. Эвакуатор
export const F9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: out });
  const x = 1500 - t * 760;
  const beacon = Math.floor(f / 5) % 2 === 0;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={640} oy={1000}>
      <Field snow={0.5} />
      <Svg>
        <Car x={230} s={0.55} lit={0.15} />
        <g transform={`translate(${x} ${GROUND + 20}) scale(-0.62 0.62)`}>
          <ellipse cx={0} cy={10} rx={360} ry={22} fill="#7c8ea4" opacity={0.5} />
          <rect x={-300} y={-200} width={420} height={30} fill="#3a4654" stroke={INK} strokeWidth={5} />
          <rect x={-320} y={-160} width={640} height={150} rx={20} fill={WARM} stroke={INK} strokeWidth={6} />
          <path d="M 120 -160 L 200 -160 L 290 -90 L 320 -90 L 320 -20 L 120 -20 Z" fill="#2b3440" stroke={INK} strokeWidth={5} />
          <rect x={140} y={-146} width={90} height={50} fill="#9fd0ff" />
          <rect x={-60} y={-290} width={60} height={30} rx={8} fill={beacon ? "#ffd27a" : "#6a4a20"} />
          <circle cx={-180} cy={-10} r={52} fill="#10151c" stroke={INK} strokeWidth={5} />
          <circle cx={190} cy={-10} r={52} fill="#10151c" stroke={INK} strokeWidth={5} />
          <polygon points="320,-60 700,-130 700,10 320,-40" fill="#ffd9a8" opacity={0.28} />
        </g>
        {beacon && <circle cx={x + 40} cy={GROUND - 190} r={120} fill="#ffd27a" opacity={0.25} />}
      </Svg>
    </Cam>
  );
};

// 10. Я пережил эту ночь
export const F10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const dawn = interpolate(f, [0, dur + 60], [0, 1], clamp);
  return (
    <Cam dur={dur + 60} z0={1} z1={1.06} ox={540} oy={1000}>
      <Field dawn={1} stars={1 - dawn} snow={0.5} />
      <Svg>
        <ellipse cx={540} cy={1190} rx={600} ry={110 * dawn + 10} fill="#ffcf9a" opacity={0.5 * dawn} />
        <Car x={760} s={0.7} lit={0.2} />
        <G xc={330} s={0.9} emotion="relieved" action="wave" />
        <Breath x={348} y={GROUND - 728 * 0.9 + 190 * 0.9} />
        <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontSize={120} fill="#fff" stroke="#22344a" strokeWidth={14} paintOrder="stroke" opacity={interpolate(f, [24, 40], [0, 1], clamp)}>
          ЖИВ
        </text>
      </Svg>
    </Cam>
  );
};
