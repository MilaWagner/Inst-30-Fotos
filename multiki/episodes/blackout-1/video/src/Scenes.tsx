import React, { useId } from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

export const HUD_LABEL = "ВЕЧЕР";
export const HUD_COLOR = "#ffb347";
export const VIG = (p: number) => `rgba(30,8,0,${p})`;

const ROMA: Look = {
  skin: "#d9a47c",
  skinShade: "#b97f57",
  hair: "#3a2a20",
  top: "#b5523d",
  topDark: "#7e3526",
  pants: "#3d4a63",
  beard: "#3a2a20",
};

// герой внутри панели (координаты локальные для панели)
const G: React.FC<{ xc: number; ground: number; s?: number; emotion?: Emotion; action?: Action; flip?: boolean; dy?: number }> = ({ xc, ground, s = 0.7, emotion = "calm", action = "idle", flip, dy = 0 }) => (
  <Hero emotion={emotion} action={action} look={ROMA} x={xc - 200 * s} y={ground + 8 - 728 * s + dy} scale={s} flip={flip} />
);

// ---------- панель комикса ----------
const Panel: React.FC<{ x: number; y: number; w: number; h: number; delay?: number; bg?: string; tilt?: number; children: React.ReactNode }> = ({ x, y, w, h, delay = 0, bg = "#2a1a14", tilt = 0, children }) => {
  const f = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  const k = spring({ frame: Math.max(0, f - delay), fps: 30, config: { damping: 13, stiffness: 170 } });
  if (f < delay) return null;
  return (
    <g transform={`translate(${x + w / 2} ${y + h / 2}) rotate(${tilt * (1 - k)}) scale(${0.7 + 0.3 * k}) translate(${-w / 2} ${-h / 2})`} opacity={Math.min(1, k * 2)}>
      <defs>
        <clipPath id={`pc${id}`}>
          <rect width={w} height={h} rx={26} />
        </clipPath>
      </defs>
      <rect x={6} y={10} width={w} height={h} rx={26} fill="#000" opacity={0.35} />
      <g clipPath={`url(#pc${id})`}>
        <rect width={w} height={h} fill={bg} />
        {children}
      </g>
      <rect width={w} height={h} rx={26} fill="none" stroke="#fff3dc" strokeWidth={8} />
      <rect width={w} height={h} rx={26} fill="none" stroke={INK} strokeWidth={3} />
    </g>
  );
};

const Burst: React.FC<{ x: number; y: number; r: number; fill: string; text: string; fs?: number; t: number; color?: string }> = ({ x, y, r, fill, text, fs = 70, t, color = "#2a1208" }) => {
  const k = spring({ frame: Math.max(0, t), fps: 30, config: { damping: 8, stiffness: 200 } });
  const pts = Array.from({ length: 16 })
    .map((_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const rr = i % 2 ? r * 0.7 : r;
      return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
    })
    .join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(-6)`}>
      <polygon points={pts} fill={fill} stroke={INK} strokeWidth={6} />
      <text x={0} y={fs * 0.35} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill={color}>
        {text}
      </text>
    </g>
  );
};

const Check: React.FC<{ x: number; y: number; t: number; ok?: boolean }> = ({ x, y, t, ok = true }) => {
  const k = spring({ frame: Math.max(0, t), fps: 30, config: { damping: 9 } });
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={52} fill={ok ? "#3ddc84" : "#ff4d4d"} stroke={INK} strokeWidth={6} />
      {ok ? (
        <path d="M -24 2 L -6 22 L 28 -18" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M -22 -22 L 22 22 M 22 -22 L -22 22" stroke="#fff" strokeWidth={13} strokeLinecap="round" />
      )}
    </g>
  );
};

const Bulb: React.FC<{ x: number; y: number; on: boolean; s?: number }> = ({ x, y, on, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on && <circle r={190} fill="#ffcf6a" opacity={0.28} />}
    <rect x={-6} y={-120} width={12} height={90} fill="#222" />
    <path d="M -22 -30 L 22 -30 L 24 -8 Q 54 20 30 56 Q 0 76 -30 56 Q -54 20 -24 -8 Z" fill={on ? "#fff4b8" : "#454049"} stroke={INK} strokeWidth={5} />
    <rect x={-20} y={-34} width={40} height={20} rx={4} fill="#777" stroke={INK} strokeWidth={4} />
  </g>
);

const Clock: React.FC<{ x: number; y: number; r: number; hour: number; min: number }> = ({ x, y, r, hour, min }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#fff7e6" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-r * 0.86} x2={0} y2={-r * 0.74} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${(hour % 12) * 30 + min * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${min * 6})`} />
    <circle r={9} fill={INK} />
  </g>
);

const Plug: React.FC<{ x: number; y: number; t: number; label: string; icon: React.ReactNode }> = ({ x, y, t, label, icon }) => {
  const k = interpolate(t, [0, 16], [0, 1], { ...clamp, easing: out });
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform="translate(-300 0)">{icon}</g>
      {/* розетка */}
      <rect x={250} y={-60} width={110} height={120} rx={22} fill="#efe6d4" stroke={INK} strokeWidth={6} />
      <circle cx={285} cy={-6} r={9} fill={INK} />
      <circle cx={325} cy={-6} r={9} fill={INK} />
      {/* шнур и вилка */}
      <path d={`M -140 0 Q 20 ${60 - k * 30} ${150 - k * 120} 0`} fill="none" stroke="#2a2a2a" strokeWidth={10} />
      <g transform={`translate(${150 - k * 120} 0)`}>
        <rect x={0} y={-30} width={80} height={60} rx={14} fill="#2a2a2a" stroke={INK} strokeWidth={4} />
        <rect x={80} y={-18} width={30} height={9} fill="#bbb" />
        <rect x={80} y={9} width={30} height={9} fill="#bbb" />
      </g>
      <text x={0} y={-80} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#ffe0a8">
        {label}
      </text>
      {k > 0.9 && <g transform="translate(-110 -10)"><circle r={0} /></g>}
    </g>
  );
};

type P = { dur: number };

// 1. Свет, блядь, погас
export const B1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const off = f > 14;
  const flick = f > 10 && f < 14 && f % 2 === 0;
  const dark = off ? interpolate(f, [14, 18], [0, 0.82], clamp) : 0;
  return (
    <Cam dur={dur} z0={1} z1={1.04}>
      <Svg>
        <rect width={W} height={H} fill="#1b110d" />
        <Panel x={40} y={340} w={1000} h={500} bg="#6a4630">
          <rect y={380} width={1000} height={130} fill="#3a2418" />
          <rect x={720} y={150} width={200} height={230} fill="#251610" stroke={INK} strokeWidth={5} />
          <rect x={90} y={130} width={160} height={200} fill="#2a2a50" stroke={INK} strokeWidth={5} />
          <Bulb x={500} y={110} on={!off && !flick} s={1.1} />
          <G xc={470} ground={470} s={0.6} emotion={off ? "shock" : "calm"} action={off ? "panic" : "idle"} />
          <rect width={1000} height={500} fill="#05030a" opacity={dark} />
          <Burst x={820} y={130} r={110} fill="#ffe14d" text="ЩЁЛК!" fs={56} t={f - 14} />
        </Panel>
        <Panel x={40} y={870} w={1000} h={360} delay={22} bg="#07040c" tilt={-4}>
          {[330, 670].map((ex) => (
            <g key={ex}>
              <ellipse cx={ex} cy={170} rx={64} ry={78} fill="#fff" />
              <circle cx={ex + Math.sin(f / 9) * 14} cy={175} r={22} fill="#07040c" />
            </g>
          ))}
          <text x={500} y={330} textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#ff8a3d">
            ТЬМА
          </text>
        </Panel>
      </Svg>
    </Cam>
  );
};

// 2. Сначала выглянул в окно: во дворе темно у всех
export const B2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.05}>
      <Svg>
        <rect width={W} height={H} fill="#1b110d" />
        <Panel x={40} y={340} w={480} h={900} bg="#3a2418" tilt={-3}>
          <rect x={80} y={90} width={320} height={460} fill="#10163a" stroke="#fff3dc" strokeWidth={14} />
          <line x1={240} y1={90} x2={240} y2={550} stroke="#fff3dc" strokeWidth={10} />
          <line x1={80} y1={320} x2={400} y2={320} stroke="#fff3dc" strokeWidth={10} />
          <G xc={260} ground={880} s={0.88} emotion="shock" action="point" flip />
        </Panel>
        <Panel x={560} y={340} w={480} h={900} delay={14} bg="#0a0d28" tilt={3}>
          {Array.from({ length: 24 }).map((_, i) => {
            const r = Math.floor(i / 3);
            const c = i % 3;
            return (
              <g key={i}>
                <rect x={30 + c * 150} y={30 + r * 105} width={110} height={78} rx={8} fill="#171a42" stroke="#272b66" strokeWidth={3} />
                {f > 24 + i * 1.5 && <path d={`M ${55 + c * 150} ${50 + r * 105} L ${105 + c * 150} ${88 + r * 105} M ${105 + c * 150} ${50 + r * 105} L ${55 + c * 150} ${88 + r * 105}`} stroke="#ff8a3d" strokeWidth={7} strokeLinecap="round" opacity={0.85} />}
              </g>
            );
          })}
          <circle cx={380} cy={820} r={42} fill="#e8e0c8" />
          <circle cx={398} cy={806} r={36} fill="#0a0d28" />
        </Panel>
      </Svg>
    </Cam>
  );
};

// 3. Значит, авария, а не щиток
export const B3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.04}>
      <Svg>
        <rect width={W} height={H} fill="#1b110d" />
        <Panel x={40} y={340} w={1000} h={440} bg="#4a3326" tilt={2}>
          <rect x={90} y={50} width={300} height={340} rx={14} fill="#aab2ba" stroke={INK} strokeWidth={7} />
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x={120 + (i % 3) * 84} y={90 + Math.floor(i / 3) * 140} width={60} height={110} rx={8} fill="#2d3340" stroke={INK} strokeWidth={4} />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={`s${i}`} x={126 + (i % 3) * 84} y={96 + Math.floor(i / 3) * 140} width={48} height={52} rx={6} fill="#e8e8e8" />
          ))}
          <text x={700} y={200} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#fff3dc">
            ЩИТОК
          </text>
          <text x={700} y={290} textAnchor="middle" fontFamily={FONT} fontSize={52} fill="#9ad6a8">
            в порядке
          </text>
          <Check x={850} y={100} t={f - 12} />
        </Panel>
        <Panel x={40} y={810} w={1000} h={420} delay={22} bg="#0a0d28" tilt={-2}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x={20 + i * 150} y={120 + (i % 3) * 40} width={120} height={300} fill="#171a42" />
          ))}
          <g transform={`translate(500 190) scale(${1 + Math.sin(f / 4) * 0.04})`}>
            <path d="M 20 -150 L -70 20 L -10 20 L -40 150 L 80 -30 L 14 -30 Z" fill="#ffe14d" stroke={INK} strokeWidth={7} />
          </g>
          <text x={820} y={290} textAnchor="middle" fontFamily={FONT} fontSize={76} fill="#ff8a3d">
            АВАРИЯ
          </text>
          <Check x={880} y={110} t={f - 30} ok={false} />
        </Panel>
      </Svg>
    </Cam>
  );
};

// 4. Выдернул из розеток всё, что греет и жужжит
const Kettle: React.FC = () => (
  <g>
    <path d="M -70 40 L -50 -50 Q 0 -90 50 -50 L 70 40 Z" fill="#c0392b" stroke={INK} strokeWidth={6} />
    <path d="M 70 -30 Q 120 -20 100 30" fill="none" stroke={INK} strokeWidth={10} />
    <rect x={-80} y={36} width={160} height={24} rx={8} fill="#444" stroke={INK} strokeWidth={5} />
  </g>
);
const Heater: React.FC = () => (
  <g>
    <rect x={-80} y={-60} width={160} height={110} rx={14} fill="#ddd" stroke={INK} strokeWidth={6} />
    {[-50, -20, 10, 40].map((x) => (
      <rect key={x} x={x - 6} y={-44} width={12} height={78} rx={6} fill="#ff7a3d" />
    ))}
  </g>
);
const Toaster: React.FC = () => (
  <g>
    <rect x={-80} y={-40} width={160} height={90} rx={22} fill="#9bb4c8" stroke={INK} strokeWidth={6} />
    <rect x={-50} y={-50} width={100} height={14} rx={7} fill="#333" />
  </g>
);
export const B4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.04}>
      <Svg>
        <rect width={W} height={H} fill="#1b110d" />
        {[
          { y: 340, label: "чайник", icon: <Kettle />, d: 0 },
          { y: 640, label: "обогреватель", icon: <Heater />, d: 18 },
          { y: 940, label: "тостер", icon: <Toaster />, d: 36 },
        ].map((p, i) => (
          <Panel key={i} x={40} y={p.y} w={1000} h={280} delay={p.d} bg="#3a2418" tilt={i % 2 ? 3 : -3}>
            <Plug x={450} y={150} t={f - p.d - 14} label={p.label} icon={<g transform="translate(150 0)">{p.icon}</g>} />
          </Panel>
        ))}
      </Svg>
    </Cam>
  );
};

// 5. Свечи не зажёг, взял фонарик
export const B5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const fl = 1 + Math.sin(f / 2) * 0.1;
  return (
    <Cam dur={dur} z0={1} z1={1.05}>
      <Svg>
        <rect width={W} height={H} fill="#1b110d" />
        <Panel x={40} y={340} w={480} h={900} bg="#2a1a14" tilt={-3}>
          <rect x={200} y={450} width={80} height={260} rx={10} fill="#f1e2c0" stroke={INK} strokeWidth={6} />
          <path d={`M 240 ${450} Q 205 400 240 ${340 - fl * 10} Q 275 400 240 450 Z`} fill="#ffb347" stroke={INK} strokeWidth={5} />
          <ellipse cx={240} cy={720} rx={120} ry={22} fill="#7e5a3a" stroke={INK} strokeWidth={5} />
          <g transform="translate(240 520)">
            <circle r={190} fill="none" stroke="#ff4d4d" strokeWidth={22} />
            <line x1={-135} y1={135} x2={135} y2={-135} stroke="#ff4d4d" strokeWidth={22} strokeLinecap="round" />
          </g>
        </Panel>
        <Panel x={560} y={340} w={480} h={900} delay={16} bg="#120d1e" tilt={3}>
          <polygon points="300,430 420,300 420,640 300,540" fill="#fff1c2" opacity={0.32 + Math.sin(f / 6) * 0.05} />
          <polygon points="300,440 480,330 480,640 300,530" fill="#fff1c2" opacity={0.18} />
          <G xc={190} ground={850} s={0.82} emotion="determined" action="point" />
          <g transform="translate(300 485) rotate(-12)">
            <rect x={-6} y={-20} width={70} height={42} rx={8} fill="#333" stroke={INK} strokeWidth={4} />
            <rect x={60} y={-28} width={22} height={58} rx={6} fill="#ffe66d" stroke={INK} strokeWidth={4} />
          </g>
          <Check x={400} y={110} t={f - 30} />
        </Panel>
      </Svg>
    </Cam>
  );
};

// 6. Достал павербанк и позвонил в аварийку
export const B6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const bars = Math.min(4, Math.floor((f - 10) / 8));
  const ring = (f % 24) / 24;
  return (
    <Cam dur={dur} z0={1} z1={1.04}>
      <Svg>
        <rect width={W} height={H} fill="#1b110d" />
        <Panel x={40} y={340} w={1000} h={400} bg="#2a1a14" tilt={2}>
          <rect x={120} y={110} width={240} height={190} rx={28} fill="#ffd166" stroke={INK} strokeWidth={7} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={150 + i * 50} y={160} width={36} height={90} rx={6} fill={i < bars ? "#3ddc84" : "#6b5a3a"} />
          ))}
          <path d="M 360 205 Q 500 205 560 150 Q 620 100 680 140" fill="none" stroke="#2a2a2a" strokeWidth={12} />
          <rect x={680} y={70} width={160} height={280} rx={28} fill="#14172e" stroke="#fff3dc" strokeWidth={8} />
          <text x={760} y={230} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#3ddc84">
            {Math.min(100, Math.max(0, (f - 10) * 5))}%
          </text>
        </Panel>
        <Panel x={40} y={770} w={1000} h={470} delay={20} bg="#14172e" tilt={-2}>
          <circle cx={200} cy={235} r={92} fill="#ffb347" stroke={INK} strokeWidth={6} />
          <path d="M 160 200 L 240 200 L 240 270 L 160 270 Z" fill="#fff" opacity={0} />
          <text x={500} y={170} textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff3dc">
            Аварийка
          </text>
          <text x={500} y={240} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#8ea2ff">
            идёт вызов…
          </text>
          <circle cx={820} cy={235} r={50 + ring * 40} fill="none" stroke="#3ddc84" strokeWidth={6} opacity={1 - ring} />
          <circle cx={820} cy={235} r={50} fill="#3ddc84" stroke={INK} strokeWidth={6} />
          <path d="M 800 220 Q 794 210 806 206 L 814 216 L 810 222 Q 818 238 832 242 L 836 236 L 846 242 Q 844 254 830 252 Q 806 248 800 220 Z" fill="#fff" />
          <path d="M 180 215 Q 200 190 220 215 L 220 260 L 180 260 Z" fill="#2a1a14" />
        </Panel>
      </Svg>
    </Cam>
  );
};

// 7. Сказали: ждите, два часа
export const B7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const bub = spring({ frame: Math.max(0, f - 8), fps: 30, config: { damping: 11 } });
  const sweep = interpolate(f, [18, dur - 6], [0, 720], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.06}>
      <Svg>
        <rect width={W} height={H} fill="#1b110d" />
        <Panel x={40} y={340} w={1000} h={900} bg="#2d1d24" tilt={-2}>
          <g transform={`translate(500 220) scale(${bub})`}>
            <path d="M -380 -90 Q -380 -160 -300 -160 L 300 -160 Q 380 -160 380 -90 Q 380 -20 300 -20 L 60 -20 L -10 50 L -30 -20 L -300 -20 Q -380 -20 -380 -90 Z" fill="#fff" stroke={INK} strokeWidth={7} />
            <text x={0} y={-62} textAnchor="middle" fontFamily={FONT} fontSize={70} fill="#2a1a2a">
              «Ждите. Два часа.»
            </text>
          </g>
          <g transform="translate(500 590)">
            <circle r={210} fill="#fff7e6" stroke={INK} strokeWidth={9} />
            <path d={`M 0 0 L 0 -190 A 190 190 0 ${sweep > 180 ? 1 : 0} 1 ${Math.sin((sweep * Math.PI) / 180) * 190} ${-Math.cos((sweep * Math.PI) / 180) * 190} Z`} fill="#ff8a3d" opacity={0.85} />
            <circle r={210} fill="none" stroke={INK} strokeWidth={9} />
            <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${sweep})`} />
            <circle r={12} fill={INK} />
            <text x={0} y={90} textAnchor="middle" fontFamily={FONT} fontSize={74} fill={INK}>
              2 ч
            </text>
          </g>
          <G xc={150} ground={880} s={0.62} emotion="sad" action="idle" />
        </Panel>
      </Svg>
    </Cam>
  );
};

// 8. Я нашёл плед и налил чай
export const B8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const steam = (i: number) => {
    const k = ((f + i * 16) % 50) / 50;
    return <path key={i} d={`M ${230 + i * 36} ${220 - k * 120} q 14 -30 0 -60`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={(1 - k) * 0.7} />;
  };
  return (
    <Cam dur={dur} z0={1} z1={1.05}>
      <Svg>
        <rect width={W} height={H} fill="#1b110d" />
        <Panel x={40} y={340} w={560} h={900} bg="#3a2418" tilt={-3}>
          <G xc={280} ground={850} s={0.86} emotion="relieved" action="idle" />
          <g transform="translate(280 560)">
            <path d="M -190 -50 Q 0 -110 190 -50 L 215 330 L -215 330 Z" fill="#c0392b" stroke={INK} strokeWidth={6} />
            {Array.from({ length: 6 }).map((_, i) => (
              <line key={i} x1={-200 + i * 80} y1={-30} x2={-210 + i * 84} y2={330} stroke="#7e231a" strokeWidth={10} opacity={0.8} />
            ))}
            {Array.from({ length: 5 }).map((_, i) => (
              <line key={`h${i}`} x1={-210} y1={20 + i * 65} x2={210} y2={20 + i * 65} stroke="#7e231a" strokeWidth={10} opacity={0.8} />
            ))}
          </g>
        </Panel>
        <Panel x={640} y={340} w={400} h={900} delay={16} bg="#2d1d12" tilt={3}>
          <g transform="translate(200 620)">
            <rect x={-70} y={-170} width={140} height={300} rx={34} fill="#9aa7b5" stroke={INK} strokeWidth={6} />
            <rect x={-70} y={-170} width={140} height={60} rx={26} fill="#d0453b" stroke={INK} strokeWidth={6} />
          </g>
          <g transform="translate(120 700)">
            <path d="M 0 0 L 160 0 L 140 130 L 20 130 Z" fill="#fff3dc" stroke={INK} strokeWidth={6} />
            <path d="M 160 22 Q 214 30 188 90" fill="none" stroke={INK} strokeWidth={9} />
            <ellipse cx={80} cy={10} rx={74} ry={12} fill="#7a3d1a" />
          </g>
          <g transform="translate(-30 480)">{[0, 1, 2].map(steam)}</g>
        </Panel>
      </Svg>
    </Cam>
  );
};

// 9. В десять вечера щёлкнуло — и холодильник загудел
export const B9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const on = f > 40;
  const wave = (i: number) => {
    const k = ((f + i * 10) % 30) / 30;
    return <circle key={i} cx={470} cy={170} r={40 + k * 150} fill="none" stroke="#9ad6ff" strokeWidth={8} opacity={(1 - k) * 0.7} />;
  };
  return (
    <Cam dur={dur} z0={1} z1={1.04}>
      <Svg>
        <rect width={W} height={H} fill="#1b110d" />
        <Panel x={40} y={340} w={480} h={430} bg="#2a1a14" tilt={-3}>
          <Clock x={240} y={215} r={150} hour={10} min={0} />
        </Panel>
        <Panel x={560} y={340} w={480} h={430} delay={20} bg={on ? "#8a6a3e" : "#120d18"} tilt={3}>
          <Bulb x={240} y={70} on={on} s={1.1} />
          {on && <Burst x={240} y={310} r={110} fill="#ffe14d" text="ЩЁЛК!" fs={52} t={f - 40} />}
        </Panel>
        <Panel x={40} y={800} w={1000} h={440} delay={46} bg="#3d2f24" tilt={2}>
          <rect x={120} y={50} width={260} height={370} rx={18} fill="#e8eef2" stroke={INK} strokeWidth={7} />
          <line x1={120} y1={190} x2={380} y2={190} stroke={INK} strokeWidth={6} />
          <rect x={340} y={90} width={14} height={70} rx={7} fill="#9aa7b5" />
          <rect x={340} y={230} width={14} height={110} rx={7} fill="#9aa7b5" />
          <g transform="translate(120 0)">{[0, 1, 2].map(wave)}</g>
          <text x={760} y={260} textAnchor="middle" fontFamily={FONT} fontSize={90} fill="#9ad6ff" transform={`rotate(${Math.sin(f) * 2} 760 230)`}>
            ГММММ
          </text>
        </Panel>
      </Svg>
    </Cam>
  );
};

// 10. Свет вернулся
export const B10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [0, 10], [1, 0], clamp);
  return (
    <Cam dur={dur} z0={1.06} z1={1.0}>
      <Svg>
        <defs>
          <radialGradient id="rw" cx="0.5" cy="0.4" r="0.8">
            <stop offset="0" stopColor="#ffe9b0" />
            <stop offset="1" stopColor="#d99a52" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#rw)" />
        <rect y={1180} width={W} height={H} fill="#7a4e2e" />
        <rect x={120} y={560} width={200} height={260} fill="#a9c7e8" stroke={INK} strokeWidth={6} />
        <Bulb x={540} y={330} on s={1.5} />
        <Hero emotion="relieved" action="wave" look={ROMA} x={540 - 200 * 0.95} y={1190 + 8 - 728 * 0.95} scale={0.95} />
        <rect width={W} height={H} fill="#fff" opacity={flash} />
      </Svg>
    </Cam>
  );
};

// 11. Я пережил этот вечер
export const B11: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const st = spring({ frame: Math.max(0, f - 10), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur + 80} z0={1.0} z1={1.07}>
      <Svg>
        <defs>
          <radialGradient id="rw2" cx="0.5" cy="0.4" r="0.8">
            <stop offset="0" stopColor="#ffe9b0" />
            <stop offset="1" stopColor="#c98a45" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#rw2)" />
        <rect y={1180} width={W} height={H} fill="#7a4e2e" />
        <rect x={60} y={900} width={340} height={300} rx={28} fill="#8f3a2a" stroke={INK} strokeWidth={6} />
        <Hero emotion="relieved" action="idle" look={ROMA} x={620 - 200 * 0.88} y={1190 + 8 - 728 * 0.88} scale={0.88} />
        <g transform={`translate(540 450) scale(${st}) rotate(-6)`}>
          <rect x={-340} y={-90} width={680} height={180} rx={24} fill="#fff7e6" stroke={INK} strokeWidth={8} />
          <text x={0} y={-6} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#2a1a14">
            22:40
          </text>
          <text x={0} y={56} textAnchor="middle" fontFamily={FONT} fontSize={58} fill="#c0392b">
            свет есть
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [B1, B2, B3, B4, B5, B6, B7, B8, B9, B10, B11];
export const ANCHORS = ["Свет", "Сначала", "Значит", "Выдернул", "Свечи", "Достал", "Сказали", "Я", "В", "Свет", "Я"];

export const makeEvents = (T: (i: number) => number): { f: string; t: number; vol: number }[] => [
  { f: "braam", t: 0, vol: 0.8 },
  { f: "glitcherr", t: 0.4, vol: 0.5 },
  { f: "impact", t: 0.5, vol: 0.8 },
  { f: "braamdark", t: 0.9, vol: 0.5 },
  { f: "pop", t: T(1) + 0.4, vol: 0.5 },
  { f: "tick", t: T(1) + 1.2, vol: 0.4 },
  { f: "pop", t: T(2) + 0.3, vol: 0.5 },
  { f: "ding", t: T(2) + 0.5, vol: 0.5 },
  { f: "warn", t: T(2) + 1.0, vol: 0.4 },
  { f: "click", t: T(3) + 0.5, vol: 0.7 },
  { f: "click", t: T(3) + 1.1, vol: 0.7 },
  { f: "click", t: T(3) + 1.7, vol: 0.7 },
  { f: "deny", t: T(4) + 0.3, vol: 0.5 },
  { f: "click", t: T(4) + 0.9, vol: 0.5 },
  { f: "ding", t: T(4) + 1.1, vol: 0.4 },
  { f: "notify", t: T(5) + 0.5, vol: 0.5 },
  { f: "tick", t: T(5) + 1.2, vol: 0.4 },
  { f: "tick", t: T(5) + 1.6, vol: 0.4 },
  { f: "notify", t: T(6) + 0.2, vol: 0.4 },
  { f: "tick", t: T(6) + 0.9, vol: 0.4 },
  { f: "tick", t: T(6) + 1.4, vol: 0.4 },
  { f: "pop", t: T(7) + 0.2, vol: 0.5 },
  { f: "pop", t: T(7) + 0.8, vol: 0.5 },
  { f: "tick", t: T(8) + 0.2, vol: 0.5 },
  { f: "click", t: T(8) + 1.4, vol: 0.8 },
  { f: "impact", t: T(8) + 1.45, vol: 0.5 },
  { f: "buzz", t: T(8) + 2.2, vol: 0.4 },
  { f: "chime", t: T(9), vol: 0.6 },
  { f: "ding", t: T(9) + 0.2, vol: 0.6 },
  { f: "chime", t: T(10) + 0.4, vol: 0.5 },
];
