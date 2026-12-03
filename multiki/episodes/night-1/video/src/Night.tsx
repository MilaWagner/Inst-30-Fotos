import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

// ---------- герои ----------
const GUY: Look = {
  skin: "#e8b48c",
  skinShade: "#c98f68",
  hair: "#2b2b38",
  top: "#ff7a3d",
  topDark: "#c24f1f",
  pants: "#2c3350",
  cap: "#1f2433",
};
const SELLER: Look = {
  skin: "#f1c9a5",
  skinShade: "#d4a27c",
  hair: "#7a4b2a",
  top: "#4fb286",
  topDark: "#2f7d5c",
  pants: "#33384a",
  beard: "#5a3a20",
};

const GROUND = 1240;
// герой: xc — центр, s — масштаб; ноги стоят на земле
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; look?: Look; flip?: boolean; ground?: number; body?: boolean; dy?: number; tint?: string }> = ({
  xc,
  s = 0.9,
  emotion = "calm",
  action = "idle",
  look = GUY,
  flip,
  ground = GROUND,
  body = true,
  dy = 0,
  tint,
}) => <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground + 8 - 728 * s + dy} scale={s} flip={flip} body={body} tint={tint} />;

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- ночной город с параллаксом ----------
const Skyline: React.FC<{ scroll: number; period: number; fill: string; minH: number; maxH: number; seed: number; windows?: boolean }> = ({
  scroll,
  period,
  fill,
  minH,
  maxH,
  seed,
  windows,
}) => {
  const base = Math.floor(scroll / period);
  const off = scroll - base * period;
  const items: React.ReactNode[] = [];
  for (let i = -1; i <= Math.ceil(W / period) + 1; i++) {
    const idx = i + base;
    const h = minH + hash(idx + seed) * (maxH - minH);
    const x = i * period - off;
    items.push(
      <g key={i}>
        <rect x={x} y={GROUND - h} width={period * 0.92} height={h + 30} fill={fill} />
        {windows &&
          Array.from({ length: Math.floor(h / 110) }).map((_, r) =>
            [0, 1, 2].map((c) => {
              const lit = hash(idx * 13 + r * 7 + c + seed) > 0.6;
              return (
                <rect
                  key={`${r}${c}`}
                  x={x + 40 + c * (period * 0.92 - 80) / 3}
                  y={GROUND - h + 50 + r * 110}
                  width={46}
                  height={62}
                  rx={5}
                  fill={lit ? (hash(idx + r + c) > 0.5 ? "#ffd38a" : "#9fd6ff") : "#1a1c40"}
                  opacity={lit ? 0.95 : 0.8}
                />
              );
            })
          )}
      </g>
    );
  }
  return <>{items}</>;
};

const Lamps: React.FC<{ scroll: number; on?: boolean; period?: number; offset?: number }> = ({ scroll, on = true, period = 640, offset = 300 }) => {
  const base = Math.floor(scroll / period);
  const off = scroll - base * period;
  const items: React.ReactNode[] = [];
  for (let i = -1; i <= Math.ceil(W / period) + 1; i++) {
    const x = i * period + offset - off;
    items.push(
      <g key={i}>
        {on && <polygon points={`${x - 26},760 ${x + 26},760 ${x + 230},${GROUND + 40} ${x - 230},${GROUND + 40}`} fill="url(#cone)" />}
        <rect x={x - 8} y={770} width={16} height={GROUND - 770 + 20} fill="#0b0c1c" />
        <rect x={x - 44} y={748} width={88} height={26} rx={12} fill="#0b0c1c" />
        {on && <circle cx={x} cy={778} r={16} fill="#fff1b0" />}
        {on && <ellipse cx={x} cy={GROUND + 28} rx={210} ry={26} fill="#ffd98a" opacity={0.22} />}
      </g>
    );
  }
  return <>{items}</>;
};

const Street: React.FC<{ scroll?: number; lamps?: boolean; dark?: number }> = ({ scroll = 0, lamps = true, dark = 0 }) => (
  <Svg>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#090b25" />
        <stop offset="0.6" stopColor="#25164f" />
        <stop offset="1" stopColor="#4a2060" />
      </linearGradient>
      <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#262850" />
        <stop offset="1" stopColor="#0a0a18" />
      </linearGradient>
      <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe9a0" stopOpacity={0.55} />
        <stop offset="1" stopColor="#ffe9a0" stopOpacity={0.04} />
      </linearGradient>
      <radialGradient id="moon" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0.3" stopColor="#fff7d6" stopOpacity={0.9} />
        <stop offset="1" stopColor="#fff7d6" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#sky)" />
    {Array.from({ length: 34 }).map((_, i) => (
      <circle key={i} cx={hash(i) * W} cy={60 + hash(i + 50) * 700} r={1.5 + hash(i + 9) * 2.4} fill="#fff" opacity={0.35 + hash(i + 3) * 0.5} />
    ))}
    <circle cx={850} cy={330} r={170} fill="url(#moon)" />
    <circle cx={850} cy={330} r={62} fill="#fff4cf" />
    <Skyline scroll={scroll * 0.25} period={360} fill="#171941" minH={300} maxH={640} seed={4} />
    <Skyline scroll={scroll * 0.55} period={480} fill="#0f1130" minH={380} maxH={780} seed={11} windows />
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#gr)" />
    <rect x={0} y={GROUND} width={W} height={46} fill="#34376a" opacity={0.7} />
    <rect x={0} y={GROUND + 46} width={W} height={8} fill="#0a0a18" />
    {Array.from({ length: 6 }).map((_, i) => {
      const x = ((i * 260 - (scroll * 1.0) % 260) + 260) % 1560 - 200;
      return <rect key={i} x={x} y={GROUND + 160} width={130} height={14} rx={7} fill="#3a3d70" opacity={0.6} />;
    })}
    <Lamps scroll={scroll * 1.0} on={lamps} />
    {dark > 0 && <rect width={W} height={H} fill="#02030c" opacity={dark} />}
  </Svg>
);

// ---------- незнакомец (силуэт) ----------
const Stranger: React.FC<{ x: number; s?: number; walk?: boolean; eyes?: boolean; alpha?: number; shadowDir?: number; flip?: boolean }> = ({
  x,
  s = 1,
  walk = false,
  eyes = true,
  alpha = 1,
  shadowDir = 1,
  flip,
}) => {
  const f = useCurrentFrame();
  const sw = walk ? Math.sin(f / 4.5) * 24 : 0;
  const rim = "#5a56a0";
  return (
    <g transform={`translate(${x} ${GROUND + 14}) scale(${flip ? -s : s} ${s})`} opacity={alpha}>
      <polygon points={`-40,0 ${shadowDir * 520},26 ${shadowDir * 520},-8 40,0`} fill="#000" opacity={0.4} />
      <ellipse cx={0} cy={0} rx={120} ry={16} fill="#000" opacity={0.5} />
      <g transform={`rotate(${sw} -26 -250)`}>
        <rect x={-48} y={-250} width={44} height={250} rx={20} fill="#0b0b16" stroke={rim} strokeWidth={3} />
      </g>
      <g transform={`rotate(${-sw} 26 -250)`}>
        <rect x={4} y={-250} width={44} height={250} rx={20} fill="#0b0b16" stroke={rim} strokeWidth={3} />
      </g>
      <g transform={`rotate(${-sw * 0.7} -88 -480)`}>
        <rect x={-120} y={-490} width={38} height={230} rx={19} fill="#0c0c18" stroke={rim} strokeWidth={3} />
      </g>
      <rect x={-84} y={-540} width={168} height={300} rx={62} fill="#0c0c18" stroke={rim} strokeWidth={4} />
      <g transform={`rotate(${sw * 0.7} 88 -480)`}>
        <rect x={82} y={-490} width={38} height={230} rx={19} fill="#0c0c18" stroke={rim} strokeWidth={3} />
      </g>
      <circle cx={0} cy={-612} r={78} fill="#0c0c18" stroke={rim} strokeWidth={4} />
      <ellipse cx={0} cy={-606} rx={46} ry={50} fill="#04040a" />
      {eyes && (
        <>
          <circle cx={-18} cy={-612} r={8} fill="#fff" opacity={0.95} />
          <circle cx={18} cy={-612} r={8} fill="#fff" opacity={0.95} />
        </>
      )}
    </g>
  );
};

const Steps: React.FC<{ x: number; f: number; period?: number }> = ({ x, f, period = 11 }) => {
  const k = (f % period) / period;
  const side = Math.floor(f / period) % 2;
  return (
    <text
      x={x + (side ? 60 : -20)}
      y={GROUND + 120 - k * 30}
      fontFamily={FONT}
      fontSize={54}
      fill="#c9c6ff"
      opacity={(1 - k) * 0.85}
      textAnchor="middle"
    >
      топ
    </text>
  );
};

type P = { dur: number };

// 1. Иду, блядь, по двору — а сзади шаги
export const N1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.09} ox={540} oy={1000}>
      <Street scroll={f * 9} />
      <Svg>
        <Stranger x={90 + Math.sin(f / 12) * 6} s={0.95} walk alpha={0.92} shadowDir={1} />
        <Steps x={90} f={f} />
        <G xc={560} s={0.88} emotion={f > 40 ? "scared" : "calm"} action="march" />
      </Svg>
    </Cam>
  );
};

// 2. Остановился — остановились
export const N2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const freeze = interpolate(f, [0, 4], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.16} ox={400} oy={1000}>
      <Street scroll={0} dark={0.12 * freeze} />
      <Svg>
        <Stranger x={130} s={0.95} shadowDir={1} />
        <G xc={600} s={0.88} emotion="scared" action="idle" />
        <text x={600} y={500} textAnchor="middle" fontFamily={FONT} fontSize={140} fill="#ff4d6d" opacity={interpolate(f, [8, 14], [0, 1], clamp)}>
          !
        </text>
      </Svg>
    </Cam>
  );
};

// 3. Не побежал и не обернулся
const Slash: React.FC<{ cx: number; cy: number; r: number; t: number }> = ({ cx, cy, r, t }) => {
  const k = spring({ frame: t, fps: 30, config: { damping: 12 } });
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      <circle r={r} fill="#10122e" stroke="#ff4d6d" strokeWidth={12} />
      <line x1={-r * 0.7} y1={r * 0.7} x2={r * 0.7} y2={-r * 0.7} stroke="#ff4d6d" strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};
export const N3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={1000}>
      <Street scroll={f * 11} />
      <Svg>
        <Stranger x={-30} s={0.95} walk alpha={0.55} />
        <G xc={540} s={0.88} emotion="determined" action="march" />
        {/* бегущий человечек */}
        <g transform="translate(300 470)" opacity={interpolate(f, [4, 10], [0, 1], clamp)}>
          <g stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none">
            <circle cx={6} cy={-48} r={16} fill="#fff" />
            <path d="M 0 -26 L -8 20 L -34 46 M -8 20 L 22 36 L 20 66 M 0 -20 L -30 -4 M 0 -20 L 32 -30" />
          </g>
        </g>
        <Slash cx={300} cy={470} r={104} t={Math.max(0, f - 7)} />
        {/* стрелка поворота */}
        <g transform="translate(780 470)" opacity={interpolate(f, [30, 36], [0, 1], clamp)}>
          <path d="M -44 18 A 44 44 0 1 1 28 38" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
          <polygon points="-70,10 -20,10 -46,50" fill="#fff" />
        </g>
        <Slash cx={780} cy={470} r={104} t={Math.max(0, f - 34)} />
      </Svg>
    </Cam>
  );
};

// 4. Свернул туда, где светло
export const N4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  const xc = 260 + t * 320;
  return (
    <Cam dur={dur} z0={1.04} z1={1.0} ox={540} oy={1000}>
      <Street scroll={f * 10} dark={0.4 * (1 - t)} />
      <Svg>
        <defs>
          <radialGradient id="warm" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffe29a" stopOpacity={0.75} />
            <stop offset="1" stopColor="#ffe29a" stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse cx={820} cy={GROUND + 20} rx={460} ry={120} fill="url(#warm)" opacity={t * 0.9 + 0.1} />
        <Stranger x={70} s={0.95} eyes walk alpha={0.8 * (1 - t) + 0.12} />
        <G xc={xc} s={0.88} emotion={t > 0.6 ? "calm" : "determined"} action="march" />
        {/* вывеска магазина вдали */}
        <g transform="translate(860 720)" opacity={interpolate(f, [10, 20], [0, 1], clamp)}>
          <rect x={-130} y={-50} width={260} height={100} rx={18} fill="#0e1330" stroke="#5ee7ff" strokeWidth={6} />
          <text x={0} y={26} textAnchor="middle" fontFamily={FONT} fontSize={72} fill="#5ee7ff" opacity={Math.floor(f / 9) % 7 === 0 ? 0.4 : 1}>
            24 ч
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 5. Достал телефон и позвонил — громко
export const N5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: Math.max(0, f - 6), fps: 30, config: { damping: 11 } });
  const ring = (f % 24) / 24;
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={500} oy={1000}>
      <Street scroll={0} />
      <Svg>
        <Stranger x={980} s={0.7} alpha={0.55} shadowDir={-1} flip />
        <G xc={360} s={0.9} emotion="calm" action="phone" />
        {/* карточка звонка */}
        <g transform={`translate(780 640) rotate(${-4 + Math.sin(f / 7) * 1.2}) scale(${pop})`}>
          <rect x={-170} y={-260} width={340} height={520} rx={44} fill="#12142e" stroke="#5ee7ff" strokeWidth={6} />
          <circle cx={0} cy={-120} r={70} fill="#ff9ac1" stroke={INK} strokeWidth={5} />
          <circle cx={-22} cy={-134} r={7} fill={INK} />
          <circle cx={22} cy={-134} r={7} fill={INK} />
          <path d="M -26 -100 Q 0 -80 26 -100" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={50} fill="#fff">
            Алёна
          </text>
          <text x={0} y={52} textAnchor="middle" fontFamily={FONT} fontSize={28} fill="#8ea2ff">
            звонок…
          </text>
          <circle cx={0} cy={160} r={50 + ring * 30} fill="none" stroke="#3ddc84" strokeWidth={5} opacity={1 - ring} />
          <circle cx={0} cy={160} r={44} fill="#3ddc84" stroke={INK} strokeWidth={5} />
          <path d="M -16 150 Q -22 140 -12 136 L -4 146 L -8 152 Q 0 168 14 172 L 18 166 L 28 172 Q 26 184 12 182 Q -12 178 -16 150 Z" fill="#fff" />
        </g>
        {/* громко */}
        <g transform={`translate(420 560) scale(${spring({ frame: Math.max(0, f - 40), fps: 30, config: { damping: 10 } })})`}>
          <path d="M -250 -70 Q -250 -140 -170 -140 L 170 -140 Q 250 -140 250 -70 Q 250 0 170 0 L 40 0 L -10 60 L -20 0 L -170 0 Q -250 0 -250 -70 Z" fill="#fff" stroke={INK} strokeWidth={7} />
          <text x={0} y={-52} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#1b2a44">
            ДА, Я ИДУ!
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 6. Сказал, где я и во что одет — карта
export const N6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pin = spring({ frame: Math.max(0, f - 6), fps: 30, config: { damping: 8, stiffness: 140 } });
  const msg = spring({ frame: Math.max(0, f - 34), fps: 30, config: { damping: 14 } });
  const pulse = (f % 30) / 30;
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={800}>
      <Svg>
        <rect width={W} height={H} fill="#0f1f3a" />
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={`h${i}`} x={0} y={140 + i * 190} width={W} height={36} fill="#24406b" />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={`v${i}`} x={60 + i * 200} y={0} width={36} height={H} fill="#24406b" />
        ))}
        {Array.from({ length: 8 }).map((_, r) =>
          Array.from({ length: 5 }).map((__, c) => (
            <rect key={`${r}${c}`} x={110 + c * 200} y={190 + r * 190} width={140} height={134} rx={12} fill={hash(r * 5 + c) > 0.7 ? "#2b6b52" : "#183056"} />
          ))
        )}
        <path d="M 160 1480 L 160 1000 L 560 1000 L 560 760" fill="none" stroke="#5ee7ff" strokeWidth={14} strokeDasharray="30 22" strokeLinecap="round" strokeDashoffset={-f * 2} />
        <circle cx={560} cy={760} r={60 + pulse * 120} fill="#ff4d6d" opacity={(1 - pulse) * 0.5} />
        <g transform={`translate(560 ${760 - (1 - pin) * 400}) scale(${pin})`}>
          <path d="M 0 0 C -80 -90 -64 -150 0 -150 C 64 -150 80 -90 0 0 Z" fill="#ff4d6d" stroke={INK} strokeWidth={6} />
          <circle cx={0} cy={-100} r={22} fill="#fff" />
        </g>
        <g transform={`translate(540 ${360 + (1 - msg) * 120})`} opacity={msg}>
          <rect x={-380} y={-70} width={760} height={140} rx={40} fill="#fff" stroke={INK} strokeWidth={6} />
          <text x={0} y={-6} textAnchor="middle" fontFamily={FONT} fontSize={46} fill="#1b2a44">
            Садовая, 12
          </text>
          <text x={0} y={46} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#e0602a">
            рыжая толстовка
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// ---------- магазин ----------
const Shop: React.FC<{ children?: React.ReactNode; door?: number; flick?: boolean }> = ({ children, door = 0, flick }) => {
  const f = useCurrentFrame();
  const fl = flick && Math.floor(f / 5) % 11 === 0 ? 0.82 : 1;
  return (
    <Svg>
      <defs>
        <linearGradient id="shopw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9f2f7" />
          <stop offset="1" stopColor="#b9cfda" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#shopw)" opacity={fl} />
      <rect x={0} y={GROUND - 20} width={W} height={H} fill="#7d8f9c" />
      <rect x={0} y={GROUND - 20} width={W} height={50} fill="#9fb2be" />
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={i * 200 - 20} y={GROUND + 30} width={4} height={600} fill="#6b7d89" opacity={0.5} />
      ))}
      {/* стеллажи */}
      {[0, 1].map((k) => (
        <g key={k} transform={`translate(${20 + k * 0} ${420 + k * 0})`}>
          {k === 0 &&
            [0, 1, 2, 3].map((r) => (
              <g key={r}>
                <rect x={0} y={r * 190} width={330} height={16} fill="#5b6c78" />
                {Array.from({ length: 6 }).map((_, c) => (
                  <rect key={c} x={10 + c * 52} y={r * 190 - 100} width={42} height={100} rx={8} fill={["#ff6b6b", "#ffd166", "#4dd0a8", "#6ea8ff", "#c792ea", "#ff9f43"][(c + r * 2) % 6]} stroke={INK} strokeWidth={3} />
                ))}
              </g>
            ))}
        </g>
      ))}
      {/* вывеска */}
      <rect x={430} y={330} width={330} height={96} rx={20} fill="#10122e" stroke="#5ee7ff" strokeWidth={6} />
      <text x={595} y={402} textAnchor="middle" fontFamily={FONT} fontSize={64} fill="#5ee7ff">
        24 / 7
      </text>
      {/* дверь */}
      <g transform="translate(790 560)">
        <rect x={0} y={0} width={270} height={720} fill="#2d3a55" stroke={INK} strokeWidth={6} />
        <rect x={14} y={14} width={120 - door * 90} height={692} fill="#bfe3f2" opacity={0.7} stroke={INK} strokeWidth={4} />
        <rect x={136 + door * 90} y={14} width={120 - door * 90} height={692} fill="#bfe3f2" opacity={0.7} stroke={INK} strokeWidth={4} />
      </g>
      {children}
    </Svg>
  );
};

const Counter: React.FC = () => (
  <g>
    <rect x={500} y={1010} width={420} height={260} rx={14} fill="#e8eef2" stroke={INK} strokeWidth={6} />
    <rect x={500} y={1010} width={420} height={36} fill="#c4d0d8" stroke={INK} strokeWidth={4} />
    <rect x={640} y={930} width={130} height={90} rx={10} fill="#2b3342" stroke={INK} strokeWidth={5} />
    <rect x={656} y={944} width={98} height={34} rx={6} fill="#7de8c0" />
  </g>
);

// 7. Зашёл в магазин, встал у кассы
export const N7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur - 12], [0, 1], { ...clamp, easing: out });
  const open = interpolate(f, [0, 10], [0, 1], clamp);
  const xc = 880 - t * 520;
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={1000}>
      <Shop door={open} flick />
      <Svg>
        <G xc={720} s={0.86} look={SELLER} emotion="calm" action="idle" ground={1010 + 260 - 0} />
        <Counter />
        <G xc={xc} s={0.9} emotion={t > 0.9 ? "relieved" : "calm"} action={t > 0.92 ? "idle" : "march"} />
      </Svg>
    </Cam>
  );
};

// 8. Продавец кивнул
export const N8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const nod = Math.max(0, Math.sin(f / 5)) * 16;
  const chk = spring({ frame: Math.max(0, f - 22), fps: 30, config: { damping: 10 } });
  return (
    <Cam dur={dur} z0={1.1} z1={1.25} ox={700} oy={900}>
      <Shop flick />
      <Svg>
        <G xc={700} s={1.0} look={SELLER} emotion="calm" action="idle" ground={1270} dy={nod} />
        <Counter />
        <g transform={`translate(380 620) scale(${chk})`}>
          <circle r={90} fill="#3ddc84" stroke={INK} strokeWidth={7} />
          <path d="M -44 4 L -12 38 L 46 -30" fill="none" stroke="#fff" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <G xc={120} s={0.8} emotion="relieved" action="idle" />
      </Svg>
    </Cam>
  );
};

// 9. Тот человек прошёл мимо окна
export const N9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [4, dur - 6], [0, 1], clamp);
  const sx = -160 + t * 1300;
  const wy = 360;
  return (
    <Cam dur={dur} z0={1.02} z1={1.08} ox={540} oy={900}>
      <Shop flick />
      <Svg>
        {/* окно на улицу */}
        <defs>
          <clipPath id="win">
            <rect x={60} y={wy} width={960} height={920} rx={20} />
          </clipPath>
        </defs>
        <g clipPath="url(#win)">
          <rect x={60} y={wy} width={960} height={920} fill="#0b0d26" />
          <g transform="translate(0 0)">
            <rect x={60} y={GROUND - 120} width={960} height={400} fill="#1a1b3c" />
            <rect x={60} y={GROUND - 120} width={960} height={40} fill="#34376a" />
            <polygon points="560,700 620,700 820,1240 360,1240" fill="#ffe9a0" opacity={0.2} />
            <rect x={582} y={700} width={16} height={560} fill="#0b0c1c" />
            <circle cx={590} cy={700} r={18} fill="#fff1b0" />
            <g transform="translate(0 -120)">
              <Stranger x={sx} s={0.78} walk eyes={false} shadowDir={sx < 590 ? 1 : -1} />
            </g>
          </g>
        </g>
        <rect x={60} y={wy} width={960} height={920} rx={20} fill="none" stroke="#6b7d89" strokeWidth={26} />
        <line x1={540} y1={wy} x2={540} y2={wy + 920} stroke="#6b7d89" strokeWidth={14} />
        <rect x={60} y={wy} width={960} height={920} rx={20} fill="#fff" opacity={0.08} />
        {/* прямой взгляд — пунктир вперёд */}
        {t > 0.2 && t < 0.95 && (
          <line x1={sx + 30} y1={wy + 430} x2={sx + 320} y2={wy + 430} stroke="#ff4d6d" strokeWidth={8} strokeDasharray="14 14" opacity={0.9} />
        )}
        <G xc={170} s={0.62} emotion="calm" action="idle" ground={1500} />
      </Svg>
    </Cam>
  );
};

// 10. Может, он просто шёл домой
export const N10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur * 0.62], [0, 1], clamp);
  const sx = 80 + t * 680;
  const door = interpolate(f, [dur * 0.55, dur * 0.7], [0, 1], clamp);
  const gone = interpolate(f, [dur * 0.7, dur * 0.8], [1, 0], clamp);
  const win = interpolate(f, [dur * 0.82, dur * 0.9], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={700} oy={1000}>
      <Street scroll={0} lamps />
      <Svg>
        {/* подъезд */}
        <rect x={640} y={420} width={440} height={GROUND - 420 + 30} fill="#2a2347" stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((r) =>
          [0, 1].map((c) => {
            const on = r === 0 && c === 1 && win > 0.5;
            return <rect key={`${r}${c}`} x={690 + c * 190} y={470 + r * 200} width={120} height={140} rx={8} fill={on ? "#ffd38a" : "#161a3a"} stroke={INK} strokeWidth={4} />;
          })
        )}
        <rect x={760} y={940} width={200} height={300} fill="#3a2c4f" stroke={INK} strokeWidth={6} />
        <rect x={776} y={956} width={168} height={284} fill={door > 0 ? "#ffcf7a" : "#4a3a63"} opacity={door > 0 ? 0.55 + door * 0.4 : 1} />
        <Stranger x={sx} s={0.82} walk={t < 1} eyes={false} alpha={gone} shadowDir={-1} />
        <rect x={0} y={0} width={0} height={0} />
      </Svg>
    </Cam>
  );
};

// 11. Такси
export const N11: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  const cx = -380 + t * 1300;
  const wheel = f * 14;
  return (
    <Cam dur={dur} z0={1.0} z1={1.06} ox={540} oy={1000}>
      <Street scroll={f * 16} />
      <Svg>
        {/* линии скорости */}
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={((i * 330 - f * 40) % 1500 + 1500) % 1500 - 300} y={1000 + (i % 3) * 90} width={220} height={8} rx={4} fill="#fff" opacity={0.18} />
        ))}
        <g transform={`translate(${cx} ${GROUND + 40})`}>
          <ellipse cx={0} cy={20} rx={300} ry={26} fill="#000" opacity={0.45} />
          <polygon points="200,-60 760,-60 1000,-60 1000,0 200,0" fill="url(#cone)" opacity={0} />
          <path d="M -280 -40 L -280 -150 Q -270 -190 -220 -200 L -120 -220 L -60 -330 Q -40 -360 0 -360 L 150 -360 Q 190 -360 210 -330 L 270 -220 L 300 -200 Q 340 -190 340 -150 L 340 -40 Z" fill="#ffd400" stroke={INK} strokeWidth={7} />
          <rect x={-30} y={-420} width={100} height={52} rx={10} fill="#fff" stroke={INK} strokeWidth={5} />
          <text x={20} y={-380} textAnchor="middle" fontFamily={FONT} fontSize={30} fill={INK}>
            TAXI
          </text>
          <path d="M -40 -330 L 140 -330 L 190 -230 L -70 -230 Z" fill="#8cd8ff" stroke={INK} strokeWidth={5} />
          <g clipPath="url(#cwin)">
            <clipPath id="cwin">
              <path d="M -40 -330 L 140 -330 L 190 -230 L -70 -230 Z" />
            </clipPath>
            <g transform="translate(40 -250)">
              <Hero emotion="relieved" look={GUY} x={-50} y={-74} scale={0.3} body={false} />
            </g>
          </g>
          <polygon points="340,-110 760,-170 760,-20 340,-60" fill="#ffe9a0" opacity={0.35} />
          <circle cx={340} cy={-86} r={22} fill="#fff7c4" />
          {[-170, 190].map((wx) => (
            <g key={wx} transform={`translate(${wx} 0)`}>
              <circle r={68} fill="#14141f" stroke={INK} strokeWidth={6} />
              <circle r={34} fill="#9aa0b8" />
              <g transform={`rotate(${wheel})`}>
                <line x1={-30} y1={0} x2={30} y2={0} stroke={INK} strokeWidth={6} />
                <line x1={0} y1={-30} x2={0} y2={30} stroke={INK} strokeWidth={6} />
              </g>
            </g>
          ))}
        </g>
      </Svg>
    </Cam>
  );
};

// 12. Дома в два. Целый.
export const N12: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const door = interpolate(f, [18, 40], [0, 1], { ...clamp, easing: out });
  const word = spring({ frame: Math.max(0, f - 52), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur + 60} z0={1} z1={1.08} ox={540} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="hall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a2a4a" />
            <stop offset="1" stopColor="#1b1428" />
          </linearGradient>
          <radialGradient id="room" cx="0.5" cy="0.5" r="0.7">
            <stop offset="0" stopColor="#ffe2a0" stopOpacity={0.9} />
            <stop offset="1" stopColor="#ffb86b" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#hall)" />
        <rect x={0} y={GROUND + 10} width={W} height={H} fill="#120d1c" />
        <rect x={330} y={420} width={420} height={GROUND - 420 + 10} fill="#2a1d36" stroke={INK} strokeWidth={6} />
        <rect x={350} y={440} width={380} height={GROUND - 450} fill="#ffcf7a" opacity={door * 0.9} />
        <polygon points={`350,${GROUND} 730,${GROUND} ${860 + door * 120},${GROUND + 180} ${220 - door * 120},${GROUND + 180}`} fill="url(#room)" opacity={door * 0.8} />
        <g transform={`translate(350 440)`}>
          <polygon points={`0,0 ${380 * (1 - door * 0.7)},${-20 * door} ${380 * (1 - door * 0.7)},${GROUND - 450 + 20 * door} 0,${GROUND - 450}`} fill="#5b3f78" stroke={INK} strokeWidth={6} />
        </g>
        <rect x={760} y={820} width={110} height={70} rx={10} fill="#10122e" stroke="#ff4d6d" strokeWidth={5} />
        <text x={815} y={870} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#ff4d6d">
          02:07
        </text>
        <G xc={250} s={0.9} emotion="relieved" action="wave" />
        <g transform={`translate(540 560) scale(${word})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={170} fill="#ffd166" stroke={INK} strokeWidth={14} paintOrder="stroke">
            ЦЕЛЫЙ
          </text>
        </g>
      </Svg>
    </Cam>
  );
};
