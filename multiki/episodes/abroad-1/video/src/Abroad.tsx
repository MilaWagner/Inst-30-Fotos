import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import { G, GROUND, hash, Bubble, Check, Slash, Phone, usePop } from "./Kit";

const TRAV: Look = { skin: "#d9a47e", skinShade: "#b97f58", hair: "#4a2f1d", top: "#2f9e8f", topDark: "#1d6a60", pants: "#c9a063", beard: "#4a2f1d", cap: "#f2d16b" };
const BAR: Look = { skin: "#f0c8a4", skinShade: "#d09f78", hair: "#2a1a12", top: "#f3e9d2", topDark: "#cbbd97", pants: "#3a3040" };
const DRV: Look = { skin: "#d2a07a", skinShade: "#b27c56", hair: "#1c1c22", top: "#f0b429", topDark: "#b97f10", pants: "#2a2a3a", mustache: true };

// ---------- закатный город ----------
const SunsetBg: React.FC<{ scroll?: number; glow?: number }> = ({ scroll = 0, glow = 1 }) => {
  const layer = (period: number, fill: string, minH: number, maxH: number, seed: number, sp: number, win: boolean) => {
    const sc = scroll * sp;
    const base = Math.floor(sc / period);
    const off = sc - base * period;
    const out: React.ReactNode[] = [];
    for (let i = -1; i <= Math.ceil(W / period) + 1; i++) {
      const idx = i + base;
      const h = minH + hash(idx + seed) * (maxH - minH);
      const x = i * period - off;
      out.push(
        <g key={i}>
          <rect x={x} y={GROUND - h} width={period * 0.94} height={h + 20} fill={fill} />
          {win &&
            Array.from({ length: Math.floor(h / 120) }).map((_, r) =>
              [0, 1].map((c) => (
                <rect key={`${r}${c}`} x={x + 40 + c * 120} y={GROUND - h + 50 + r * 120} width={54} height={70} rx={6} fill={hash(idx * 7 + r * 3 + c) > 0.55 ? "#ffd28a" : "#5a2f5e"} opacity={0.9} />
              ))
            )}
        </g>
      );
    }
    return out;
  };
  return (
    <Svg>
      <defs>
        <linearGradient id="ss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a2d7a" />
          <stop offset="0.45" stopColor="#d0527a" />
          <stop offset="0.8" stopColor="#ff9a56" />
          <stop offset="1" stopColor="#ffd08a" />
        </linearGradient>
        <radialGradient id="sg" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff2b0" stopOpacity={0.95} />
          <stop offset="1" stopColor="#ffb347" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a3b55" />
          <stop offset="1" stopColor="#24142e" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#ss)" />
      <circle cx={760} cy={1010} r={520 * glow} fill="url(#sg)" />
      <circle cx={760} cy={1010} r={150} fill="#fff6c8" />
      {layer(420, "#8a3f7a", 220, 520, 3, 0.2, false)}
      {layer(380, "#5a2a66", 300, 700, 9, 0.5, true)}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#road)" />
      <rect x={0} y={GROUND} width={W} height={42} fill="#8a6070" opacity={0.75} />
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={((i * 280 - scroll * 1.0) % 1680 + 1680) % 1680 - 200} y={GROUND + 190} width={140} height={14} rx={7} fill="#e9c27a" opacity={0.5} />
      ))}
    </Svg>
  );
};

const Shop: React.FC<{ x: number; text: string; col: string; w?: number }> = ({ x, text, col, w = 250 }) => (
  <g transform={`translate(${x} ${GROUND - 330})`}>
    <rect x={0} y={0} width={w} height={330} fill="#3c2250" stroke={INK} strokeWidth={5} />
    <rect x={20} y={110} width={w - 40} height={200} rx={6} fill="#ffd28a" opacity={0.85} />
    <path d={`M -10 40 L ${w + 10} 40 L ${w - 10} 110 L 10 110 Z`} fill={col} stroke={INK} strokeWidth={5} />
    <text x={w / 2} y={86} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff">
      {text}
    </text>
  </g>
);

const Pack: React.FC<{ xc: number; s?: number; ground?: number }> = ({ xc, s = 0.9, ground = GROUND }) => {
  const ox = xc - 200 * s;
  const oy = ground + 8 - 728 * s;
  return (
    <g transform={`translate(${ox} ${oy}) scale(${s})`}>
      <rect x={78} y={230} width={244} height={320} rx={64} fill="#c8553d" stroke={INK} strokeWidth={6} />
      <rect x={118} y={430} width={164} height={92} rx={24} fill="#a8402b" stroke={INK} strokeWidth={5} />
      <rect x={140} y={196} width={120} height={50} rx={22} fill="#e3a23f" stroke={INK} strokeWidth={5} />
    </g>
  );
};

type P = { dur: number };

// 1. Приехал, блядь, в чужую страну — а интернета нет
export const A1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = usePop(70, 9);
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={500} oy={1000}>
      <SunsetBg />
      <Svg>
        <Shop x={640} text="ΚΑΦΕ" col="#e0457b" />
        <Shop x={900} text="ΞΕΝΟ" col="#3f8fd2" w={220} />
        <g transform="translate(130 640)">
          <rect x={-10} y={0} width={20} height={600} fill="#2a2036" />
          <rect x={-86} y={-60} width={172} height={110} rx={16} fill="#2e6fd8" stroke={INK} strokeWidth={6} />
          <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff">
            ΣΤΑΣΗ
          </text>
        </g>
        <Pack xc={470} s={0.92} />
        <G xc={470} s={0.92} look={TRAV} emotion={f > 20 ? "shock" : "calm"} action={f > 14 ? "panic" : "idle"} />
        {/* wifi с крестом */}
        <g transform={`translate(780 560) scale(${k})`}>
          <circle r={110} fill="#2a1a3e" stroke={INK} strokeWidth={7} />
          <g fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round">
            <path d="M -62 -14 Q 0 -66 62 -14" />
            <path d="M -38 14 Q 0 -14 38 14" />
          </g>
          <circle cx={0} cy={44} r={11} fill="#fff" />
          <line x1={-76} y1={76} x2={76} y2={-76} stroke="#ff4d6d" strokeWidth={15} strokeLinecap="round" />
        </g>
      </Svg>
    </Cam>
  );
};

// 2. Телефон показывает «нет сети»
export const A2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pulse = (f % 26) / 26;
  const shake = Math.sin(f * 2.2) * Math.max(0, 1 - f / 30) * 10;
  return (
    <Cam dur={dur} z0={1.02} z1={1.1} ox={540} oy={880}>
      <Svg>
        <rect width={W} height={H} fill="#24122e" />
        <circle cx={540} cy={880} r={520 + pulse * 120} fill="#ff4d6d" opacity={0.2 * (1 - pulse)} />
        <Phone x={540 + shake} y={870} rot={-3 + shake * 0.3} glow="#ff4d6d" screen="#e9e5ee">
          <g>
            <text x={-210} y={-390} fontFamily={FONT} fontSize={30} fill="#333">
              21:47
            </text>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={120 + i * 26} y={-410 + (3 - i) * -8 + 24} width={16} height={10 + i * 8} fill="#bbb" />
            ))}
            <line x1={110} y1={-380} x2={236} y2={-410} stroke="#ff4d6d" strokeWidth={8} />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={-230} y={-330 + i * 120} width={460} height={6} fill="#cfc9d6" />
            ))}
            <g transform="translate(0 -40)">
              <circle r={110} fill="#2a1a3e" />
              <g fill="none" stroke="#fff" strokeWidth={15} strokeLinecap="round">
                <path d="M -66 -14 Q 0 -70 66 -14" />
                <path d="M -40 16 Q 0 -14 40 16" />
              </g>
              <circle cx={0} cy={48} r={12} fill="#fff" />
              <line x1={-82} y1={82} x2={82} y2={-82} stroke="#ff4d6d" strokeWidth={16} strokeLinecap="round" />
            </g>
            <text x={0} y={190} textAnchor="middle" fontFamily={FONT} fontSize={72} fill="#ff4d6d">
              Нет сети
            </text>
            <text x={0} y={250} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#665e72">
              Нет подключения к интернету
            </text>
          </g>
        </Phone>
      </Svg>
    </Cam>
  );
};

// 3. Автобус уехал, вокруг чужие буквы
export const A3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 70], [0, 1], { ...clamp, easing: out });
  const bx = 120 + t * 1400;
  const glyphs = ["Ω", "Ξ", "ΦΑΡΜ", "ΨΩ", "Λ", "ΔΡΟΜΟΣ", "Σ"];
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={400} oy={1000}>
      <SunsetBg scroll={f * 4} />
      <Svg>
        {/* дым */}
        {Array.from({ length: 5 }).map((_, i) => {
          const px = bx - 260 - i * 70;
          return <circle key={i} cx={px} cy={GROUND - 40 - i * 8} r={30 + i * 14} fill="#e9d0c0" opacity={Math.max(0, 0.5 - i * 0.09) * (t < 1 ? 1 : 0)} />;
        })}
        <g transform={`translate(${bx} ${GROUND + 24})`}>
          <ellipse cx={0} cy={10} rx={380} ry={24} fill="#000" opacity={0.4} />
          <rect x={-340} y={-300} width={680} height={260} rx={36} fill="#2e6fd8" stroke={INK} strokeWidth={7} />
          <rect x={-340} y={-130} width={680} height={40} fill="#f3c740" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={-310 + i * 125} y={-260} width={100} height={92} rx={12} fill="#bfe3f2" stroke={INK} strokeWidth={4} />
          ))}
          {[-210, 210].map((wx) => (
            <g key={wx} transform={`translate(${wx} -30)`}>
              <circle r={58} fill="#15151f" stroke={INK} strokeWidth={6} />
              <circle r={26} fill="#9aa0b8" />
            </g>
          ))}
        </g>
        {glyphs.map((g, i) => {
          const sx = 120 + ((i * 163) % 880);
          const sy = 380 + ((i * 211) % 520);
          const k = usePop(30 + i * 7, 10);
          return (
            <text key={i} x={sx} y={sy + Math.sin(f / 9 + i) * 10} textAnchor="middle" fontFamily={FONT} fontSize={70 + (i % 3) * 22} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke" opacity={k * 0.92}>
              {g}
            </text>
          );
        })}
        <G xc={250} s={0.85} look={TRAV} emotion="sad" action="idle" />
      </Svg>
    </Cam>
  );
};

// 4. Я не стал ходить кругами — карта
export const A4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const spiral: string[] = [];
  for (let a = 0; a < 6.3 * 2; a += 0.2) {
    const r = 30 + a * 22;
    spiral.push(`${a === 0 ? "M" : "L"} ${540 + Math.cos(a) * r} ${860 + Math.sin(a) * r}`);
  }
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={860}>
      <Svg>
        <rect width={W} height={H} fill="#2b1d3d" />
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={`h${i}`} x={0} y={120 + i * 200} width={W} height={34} fill="#4a3166" />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={`v${i}`} x={60 + i * 200} y={0} width={34} height={H} fill="#4a3166" />
        ))}
        <path d={spiral.join(" ")} fill="none" stroke="#ff9a56" strokeWidth={12} strokeDasharray="22 16" strokeLinecap="round" strokeDashoffset={-f * 2} />
        <g transform="translate(540 860)">
          <circle r={26} fill="#ff4d6d" stroke="#fff" strokeWidth={7} />
        </g>
        <Slash x={540} y={860} r={380} start={14} />
      </Svg>
    </Cam>
  );
};

// 5. Кафе, пароль от вайфая
export const A5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const gest = f > 70 && f < 140;
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="cafe" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7a3f26" />
            <stop offset="1" stopColor="#c98a4f" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#cafe)" />
        {[0, 1].map((r) => (
          <g key={r}>
            <rect x={80} y={400 + r * 200} width={920} height={16} fill="#4a2a18" />
            {Array.from({ length: 9 }).map((_, c) => (
              <g key={c}>
                <rect x={100 + c * 100} y={340 + r * 200} width={56} height={60} rx={10} fill={["#f3e9d2", "#e0457b", "#3f8fd2"][(c + r) % 3]} stroke={INK} strokeWidth={3} />
              </g>
            ))}
          </g>
        ))}
        <rect x={0} y={GROUND - 30} width={W} height={H} fill="#5a3320" />
        <G xc={780} s={0.8} look={BAR} emotion="calm" action="idle" ground={1160} />
        <rect x={480} y={1010} width={600} height={300} rx={16} fill="#8a5232" stroke={INK} strokeWidth={6} />
        <rect x={480} y={1010} width={600} height={40} fill="#b57a4c" stroke={INK} strokeWidth={4} />
        <rect x={560} y={940} width={80} height={70} rx={10} fill="#e9e5ee" stroke={INK} strokeWidth={5} />
        <Pack xc={290} s={0.88} />
        <G xc={290} s={0.88} look={TRAV} emotion="calm" action={gest ? "wave" : "point"} />
        <Bubble x={280} y={560} w={540} lines={["WI-FI?", "PASSWORD?"]} start={45} tail={1} />
        <Bubble x={800} y={640} w={500} lines={["OK! SUN2024"]} start={105} fill="#fff6c8" tail={-1} />
      </Svg>
    </Cam>
  );
};

// 6. Скачал карту без интернета
export const A6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [8, dur - 16], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1.02} z1={1.1} ox={540} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#1b1030" />
        <Phone x={540} y={880} rot={4} glow="#3ddc84" screen="#f6f2ea">
          <g>
            <rect x={-230} y={-420} width={460} height={420} rx={24} fill="#cfe7d8" />
            {Array.from({ length: 5 }).map((_, i) => (
              <rect key={i} x={-230} y={-380 + i * 80} width={460} height={14} fill="#fff" />
            ))}
            {Array.from({ length: 4 }).map((_, i) => (
              <rect key={i} x={-170 + i * 120} y={-420} width={14} height={420} fill="#fff" />
            ))}
            <circle cx={30} cy={-180} r={18} fill="#e0457b" stroke="#fff" strokeWidth={6} />
            <text x={0} y={80} textAnchor="middle" fontFamily={FONT} fontSize={48} fill="#1b2a44">
              Офлайн-карта
            </text>
            <text x={0} y={130} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#665e72">
              Район · центр
            </text>
            <rect x={-210} y={190} width={420} height={44} rx={22} fill="#ddd6e4" />
            <rect x={-210} y={190} width={420 * p} height={44} rx={22} fill="#3ddc84" />
            <text x={0} y={290} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#1b2a44">
              {Math.round(p * 100)}%
            </text>
          </g>
        </Phone>
        {p >= 1 && <Check x={820} y={560} r={100} start={dur - 14} />}
      </Svg>
    </Cam>
  );
};

// 7. Показал таксисту адрес
export const A7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = usePop(10, 11);
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <SunsetBg glow={0.8} />
      <Svg>
        {/* такси */}
        <g transform={`translate(760 ${GROUND + 30})`}>
          <ellipse cx={0} cy={12} rx={330} ry={24} fill="#000" opacity={0.4} />
          <path d="M -300 -40 L -300 -150 Q -290 -190 -240 -200 L -140 -220 L -80 -330 Q -60 -360 -20 -360 L 150 -360 Q 190 -360 210 -330 L 270 -220 L 310 -200 Q 350 -190 350 -150 L 350 -40 Z" fill="#ffd400" stroke={INK} strokeWidth={7} />
          <rect x={-40} y={-420} width={100} height={52} rx={10} fill="#fff" stroke={INK} strokeWidth={5} />
          <text x={10} y={-380} textAnchor="middle" fontFamily={FONT} fontSize={30} fill={INK}>
            TAXI
          </text>
          <path d="M -60 -330 L 150 -330 L 196 -232 L -90 -232 Z" fill="#8cd8ff" stroke={INK} strokeWidth={5} />
          <clipPath id="w7">
            <path d="M -60 -330 L 150 -330 L 196 -232 L -90 -232 Z" />
          </clipPath>
          <g clipPath="url(#w7)">
            <G xc={30} s={0.3} look={DRV} emotion="calm" body={false} ground={-100} dy={-6} />
          </g>
          {[-170, 200].map((wx) => (
            <g key={wx} transform={`translate(${wx} 0)`}>
              <circle r={66} fill="#14141f" stroke={INK} strokeWidth={6} />
              <circle r={32} fill="#9aa0b8" />
            </g>
          ))}
        </g>
        <Pack xc={250} s={0.86} />
        <G xc={250} s={0.86} look={TRAV} emotion="determined" action="point" />
        {/* бумажка с адресом */}
        <g transform={`translate(430 700) rotate(-5) scale(${k})`}>
          <rect x={-260} y={-160} width={520} height={320} rx={10} fill="#fff9e8" stroke={INK} strokeWidth={7} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-220} y={80 + i * 0} width={0} height={0} fill="none" />
          ))}
          <text x={0} y={-60} textAnchor="middle" fontFamily={FONT} fontSize={66} fill="#c0392b">
            HOTEL SUN
          </text>
          <text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#2a2a3a">
            Odos Iras 12
          </text>
          <text x={0} y={90} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#2a2a3a">
            PLAKA
          </text>
        </g>
        <Bubble x={820} y={560} w={300} lines={["OK!"]} start={95} fill="#fff6c8" tail={-1} />
      </Svg>
    </Cam>
  );
};

// 8. Через двадцать минут — маршрут на карте
export const A8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pts = [
    [160, 1420],
    [160, 1000],
    [560, 1000],
    [560, 640],
    [840, 640],
  ];
  const t = interpolate(f, [4, dur - 14], [0, 1], clamp);
  const segLen = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = segLen.reduce((a, b) => a + b, 0);
  let d = t * total;
  let cx = pts[0][0];
  let cy = pts[0][1];
  for (let i = 0; i < segLen.length; i++) {
    if (d <= segLen[i]) {
      cx = pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * d) / segLen[i];
      cy = pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * d) / segLen[i];
      break;
    }
    d -= segLen[i];
    cx = pts[i + 1][0];
    cy = pts[i + 1][1];
  }
  const mins = Math.round(t * 20);
  const hk = usePop(dur - 20, 8);
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#2b1d3d" />
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={`h${i}`} x={0} y={140 + i * 200} width={W} height={34} fill="#4a3166" />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={`v${i}`} x={60 + i * 200} y={0} width={34} height={H} fill="#4a3166" />
        ))}
        <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#3ddc84" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={0.35} />
        <g transform={`translate(${cx} ${cy})`}>
          <circle r={46} fill="#ffd400" stroke={INK} strokeWidth={7} />
          <text y={14} textAnchor="middle" fontFamily={FONT} fontSize={36} fill={INK}>
            T
          </text>
        </g>
        <g transform={`translate(840 ${640}) scale(${hk})`}>
          <path d="M 0 40 C -70 -40 -56 -110 0 -110 C 56 -110 70 -40 0 40 Z" fill="#ff4d6d" stroke={INK} strokeWidth={6} transform="translate(0 -20)" />
          <circle cx={0} cy={-90} r={18} fill="#fff" />
        </g>
        <g transform="translate(540 400)">
          <rect x={-190} y={-84} width={380} height={168} rx={40} fill="#12142e" stroke="#ffb347" strokeWidth={6} />
          <text x={0} y={34} textAnchor="middle" fontFamily={FONT} fontSize={110} fill="#ffb347">
            {String(mins).padStart(2, "0")}:00
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 9. Ключ в руке, зарядка в розетке
export const A9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const kk = usePop(8, 8);
  const sock = usePop(52, 10);
  const bat = interpolate(f, [58, 80], [0.08, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="lobby" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2d9b0" />
            <stop offset="1" stopColor="#caa070" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#lobby)" />
        <rect x={0} y={GROUND - 20} width={W} height={H} fill="#7a4a30" />
        <rect x={560} y={1010} width={520} height={300} rx={16} fill="#8a5232" stroke={INK} strokeWidth={6} />
        <rect x={560} y={1010} width={520} height={40} fill="#b57a4c" />
        <rect x={380} y={300} width={320} height={120} rx={16} fill="#2b1d3d" stroke="#ffb347" strokeWidth={5} />
        <text x={540} y={384} textAnchor="middle" fontFamily={FONT} fontSize={64} fill="#ffb347">
          HOTEL SUN
        </text>
        <Pack xc={280} s={0.9} />
        <G xc={280} s={0.9} look={TRAV} emotion="relieved" action="wave" />
        {/* ключ */}
        <g transform={`translate(430 600) rotate(-14) scale(${kk})`}>
          <circle r={64} fill="none" stroke="#ffd400" strokeWidth={26} />
          <rect x={52} y={-12} width={170} height={24} rx={8} fill="#ffd400" stroke={INK} strokeWidth={5} />
          <rect x={180} y={10} width={20} height={40} fill="#ffd400" stroke={INK} strokeWidth={5} />
          <rect x={150} y={10} width={20} height={30} fill="#ffd400" stroke={INK} strokeWidth={5} />
          <rect x={-70} y={64} width={140} height={60} rx={10} fill="#fff" stroke={INK} strokeWidth={5} />
          <text x={0} y={108} textAnchor="middle" fontFamily={FONT} fontSize={42} fill={INK}>
            № 214
          </text>
        </g>
        {/* розетка с зарядкой */}
        <g transform={`translate(830 760) scale(${sock})`}>
          <circle r={110} fill="#f6f2ea" stroke={INK} strokeWidth={7} />
          <circle cx={-34} cy={0} r={12} fill="#2a2a3a" />
          <circle cx={34} cy={0} r={12} fill="#2a2a3a" />
          <rect x={-60} y={44} width={120} height={150} rx={20} fill="#14151c" stroke={INK} strokeWidth={6} />
          <rect x={-46} y={62} width={92} height={110} rx={10} fill="#f6f2ea" />
          <rect x={-34} y={150 - 78 * bat} width={68} height={78 * bat} rx={6} fill="#3ddc84" />
          <path d="M 8 -150 L -26 -90 L -2 -90 L -14 -50 L 28 -112 L 4 -112 Z" fill="#ffd400" stroke={INK} strokeWidth={4} transform="translate(0 -20)" />
        </g>
      </Svg>
    </Cam>
  );
};

// 10. Я добрался — балкон на закате
export const A10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const word = usePop(28, 9);
  return (
    <Cam dur={dur + 80} z0={1} z1={1.07} ox={540} oy={900}>
      <SunsetBg glow={1.15} />
      <Svg>
        <rect x={0} y={GROUND - 60} width={W} height={H} fill="#2a1638" />
        <rect x={0} y={GROUND - 120} width={W} height={36} fill="#4a2a5a" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 14 }).map((_, i) => (
          <rect key={i} x={20 + i * 78} y={GROUND - 84} width={20} height={400} fill="#4a2a5a" stroke={INK} strokeWidth={4} />
        ))}
        <G xc={540} s={0.9} look={TRAV} emotion="relieved" action="wave" ground={GROUND - 84} />
        <g transform={`translate(540 520) scale(${word})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#ffd166" stroke={INK} strokeWidth={14} paintOrder="stroke">
            ДОБРАЛСЯ
          </text>
        </g>
      </Svg>
    </Cam>
  );
};
