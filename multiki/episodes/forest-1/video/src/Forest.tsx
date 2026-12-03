import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Emotion } from "./Hero2";
import { Cam, Svg } from "./Scenes";

const W = 1080;
const H = 1920;
const INK = "#14241a";
const FONT = "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);

const Sky: React.FC<{ t: number }> = ({ t }) => {
  // t: 0 день ... 1 сумерки
  const mix = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
  return (
    <>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix([108, 178, 235], [58, 40, 100])} />
          <stop offset="0.6" stopColor={mix([200, 230, 250], [255, 120, 80])} />
          <stop offset="1" stopColor={mix([255, 240, 200], [255, 190, 90])} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#sky)" />
    </>
  );
};

const Trees: React.FC<{ layer: number; shift?: number; tone?: number }> = ({ layer, shift = 0, tone = 0 }) => {
  const dark = [[38, 94, 64], [28, 72, 52], [18, 50, 40]][layer];
  const col = `rgb(${dark.map((v) => Math.round(v * (1 - tone * 0.55))).join(",")})`;
  const n = 7 + layer * 2;
  const base = 1280 + layer * 150;
  const sz = 520 - layer * 110;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x = ((i * (W / (n - 2)) + shift * (1 + layer * 0.6)) % (W + 400)) - 200;
        return (
          <g key={i} transform={`translate(${x} ${base})`}>
            <rect x={-18} y={-30} width={36} height={80} fill="#4a3220" stroke={INK} strokeWidth={4} />
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M 0 ${-sz + k * sz * 0.28} L ${sz * 0.34 - k * 14} ${-sz * 0.35 + k * sz * 0.28} L ${-(sz * 0.34 - k * 14)} ${-sz * 0.35 + k * sz * 0.28} Z`} fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            ))}
          </g>
        );
      })}
    </g>
  );
};

const Forest: React.FC<{ tone?: number; shift?: number; sun?: number; children?: React.ReactNode }> = ({ tone = 0, shift = 0, sun = 560, children }) => (
  <Svg>
    <Sky t={tone} />
    <circle cx={780} cy={sun} r={120} fill="#fff1b8" opacity={0.95} />
    <Trees layer={2} shift={shift * 0.3} tone={tone} />
    <rect x={0} y={1420} width={W} height={500} fill={`rgb(${[74, 104, 58].map((v) => Math.round(v * (1 - tone * 0.5))).join(",")})`} />
    <Trees layer={1} shift={shift * 0.6} tone={tone} />
    <Trees layer={0} shift={shift} tone={tone} />
    <rect x={0} y={1640} width={W} height={280} fill={`rgb(${[84, 60, 36].map((v) => Math.round(v * (1 - tone * 0.5))).join(",")})`} />
    {children}
  </Svg>
);

const Man: React.FC<{ emotion?: Emotion; x: number; y: number; s: number; body?: boolean; shake?: number }> = ({ emotion = "scared", x, y, s, body = true, shake = 0 }) => {
  const f = useCurrentFrame();
  const sx = Math.sin(f * 2.7) * 5 * shake;
  return (
    <g transform={`translate(${x + sx} ${y}) scale(${s})`}>
      {body && <rect x={66} y={266} width={268} height={320} rx={44} fill="#c8532a" stroke={INK} strokeWidth={6} />}
      <Hero emotion={emotion} x={0} y={0} scale={1} body={body} />
      <path d="M 96 190 Q 120 330 200 330 Q 280 330 304 190 Q 260 252 200 252 Q 140 252 96 190 Z" fill="#6b5a4a" stroke={INK} strokeWidth={5} />
      <path d="M 76 104 Q 84 -14 200 -16 Q 316 -14 324 104 Z" fill="#c8532a" stroke={INK} strokeWidth={6} />
      <path d="M 66 104 Q 200 134 346 104 L 346 118 Q 200 150 66 118 Z" fill="#a8421f" stroke={INK} strokeWidth={5} />
    </g>
  );
};

const Flash: React.FC<{ color?: string; at?: number; len?: number }> = ({ color = "#ff9f1c", at = 0, len = 14 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <rect width={W} height={H} fill={color} opacity={interpolate(f, [at, at + 3, at + len], [0.65, 0.35, 0], clamp)} />
    </Svg>
  );
};

// ---------- сцены ----------
export const F1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = Math.max(0, 1 - f / 40);
  const sx = Math.sin(f * 3.3) * 22 * k;
  const sy = Math.cos(f * 4.1) * 18 * k;
  const spin = Math.sin(f / 5) * 220;
  return (
    <Cam dur={dur} z0={1.2} z1={1.0} oy={800}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, ${sy}px)` }}>
        <Forest tone={0.35} shift={spin}>
          <Man emotion="shock" x={250} y={560} s={1.2} shake={1} />
          {/* вопросы над головой */}
          {[0, 1, 2].map((i) => (
            <text key={i} x={330 + i * 120} y={420 - ((f * 3 + i * 25) % 80)} fontFamily={FONT} fontSize={90} fill="#fff" stroke={INK} strokeWidth={6} opacity={0.9}>
              ?
            </text>
          ))}
        </Forest>
      </div>
      <Flash />
    </Cam>
  );
};

export const F2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pct = Math.max(0, 3 - Math.floor(f / 6));
  const dead = pct === 0 && Math.floor(f / 4) % 2 === 0;
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#1f3a2c" />
        <rect x={290} y={220} width={500} height={1040} rx={70} fill="#0d1210" stroke="#aeb6bf" strokeWidth={12} />
        <rect x={315} y={260} width={450} height={960} rx={44} fill="#050807" />
        <rect x={420} y={520} width={240} height={110} rx={16} fill="none" stroke={dead ? "#e5252a" : "#fff"} strokeWidth={10} />
        <rect x={430} y={532} width={Math.max(8, pct * 22)} height={86} rx={8} fill="#e5252a" />
        <text x={540} y={800} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#e5252a">
          {pct}%
        </text>
        <text x={540} y={940} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#8f98ad">
          нет сети
        </text>
      </Svg>
    </Cam>
  );
};

export const F3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 0.85], clamp);
  return (
    <Cam dur={dur} z0={1.0} z1={1.1} oy={900}>
      <Forest tone={t} sun={560 + t * 700} />
    </Cam>
  );
};

export const F4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const hand = interpolate(f, [4, 14], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.0} z1={1.14} oy={800}>
      <Forest tone={0.7}>
        <Man emotion="determined" x={250} y={560} s={1.25} />
        <g transform={`translate(${760 - hand * 80} ${820 - hand * 40})`} opacity={hand}>
          <rect x={-45} y={-20} width={90} height={190} rx={40} fill="#2c5a37" stroke={INK} strokeWidth={6} />
          <circle cx={0} cy={-30} r={64} fill="#e0a878" stroke={INK} strokeWidth={6} />
        </g>
      </Forest>
    </Cam>
  );
};

const Clock: React.FC<{ hour: number; dur: number; tone: number }> = ({ hour, dur, tone }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f - 2, fps: 30, config: { damping: 9 } });
  const ang = interpolate(f, [4, 40], [0, 120], { ...clamp, easing: out }) + (hour - 1) * 0;
  return (
    <Cam dur={dur} z0={1.0} z1={1.1} oy={900}>
      <Forest tone={tone}>
        <g transform={`translate(540 700) scale(${pop})`}>
          <circle r={280} fill="#fff7e0" stroke={INK} strokeWidth={14} />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={0} y1={-250} x2={0} y2={-215} stroke={INK} strokeWidth={9} transform={`rotate(${i * 30})`} />
          ))}
          <line x1={0} y1={0} x2={0} y2={-160} stroke={INK} strokeWidth={16} strokeLinecap="round" transform={`rotate(${(hour - 1) * 30 + ang * 0.25})`} />
          <line x1={0} y1={0} x2={0} y2={-230} stroke="#c8532a" strokeWidth={9} strokeLinecap="round" transform={`rotate(${ang * 3})`} />
          <circle r={16} fill={INK} />
        </g>
        <text x={540} y={1120} textAnchor="middle" fontFamily={FONT} fontSize={170} fill="#fff" stroke={INK} strokeWidth={10}>
          ЧАС {hour}
        </text>
      </Forest>
    </Cam>
  );
};
export const F5: React.FC<{ dur: number }> = ({ dur }) => <Clock hour={1} dur={dur} tone={0.55} />;
export const F8: React.FC<{ dur: number }> = ({ dur }) => <Clock hour={2} dur={dur} tone={0.7} />;
export const F11: React.FC<{ dur: number }> = ({ dur }) => <Clock hour={3} dur={dur} tone={0.85} />;

export const F6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sec = Math.min(60, Math.floor(interpolate(f, [0, dur], [0, 60], clamp)));
  const breathe = 1 + Math.sin(f / 8) * 0.04;
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} oy={800}>
      <Forest tone={0.6}>
        <rect x={200} y={1100} width={360} height={140} rx={30} fill="#6b4a2c" stroke={INK} strokeWidth={7} />
        <g transform={`scale(${breathe})`} style={{ transformOrigin: "380px 700px" }}>
          <Man emotion="calm" x={210} y={620} s={1.0} />
        </g>
        <g transform="translate(820 700)">
          <rect x={-130} y={-70} width={260} height={140} rx={30} fill="#0d1210" stroke="#7cf2c8" strokeWidth={7} />
          <text textAnchor="middle" y={28} fontFamily={FONT} fontSize={90} fill="#7cf2c8">
            {String(sec).padStart(2, "0")}с
          </text>
        </g>
      </Forest>
    </Cam>
  );
};

export const F7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const grow = spring({ frame: f - 2, fps: 30, config: { damping: 10 } });
  const bolt = Math.floor(f / 5) % 3 === 0;
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} oy={800}>
      <Forest tone={0.75}>
        <Man emotion="scared" x={250} y={720} s={1.1} shake={1.5} />
        <g transform={`translate(540 360) scale(${grow})`}>
          <ellipse cx={0} cy={0} rx={300} ry={130} fill="#3a3a52" stroke={INK} strokeWidth={8} />
          <ellipse cx={-170} cy={40} rx={140} ry={90} fill="#46465f" stroke={INK} strokeWidth={8} />
          <ellipse cx={170} cy={40} rx={150} ry={90} fill="#46465f" stroke={INK} strokeWidth={8} />
          {bolt && <path d="M -20 100 L 40 200 L 0 200 L 50 320 L -40 210 L 0 210 Z" fill="#ffd21f" stroke={INK} strokeWidth={5} />}
        </g>
      </Forest>
    </Cam>
  );
};

export const F9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.0} z1={1.14} oy={1000}>
      <Forest tone={0.7}>
        <path d="M 120 1450 Q 400 1330 600 1500 Q 800 1650 1000 1560 L 1080 1920 L 0 1920 Z" fill="#4aa8e8" stroke={INK} strokeWidth={8} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M ${200 + i * 170} ${1560 + (i % 2) * 70} q 40 -20 80 0`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" transform={`translate(${(f * 6) % 200} 0)`} opacity={0.8} />
        ))}
        <Man emotion="determined" x={140} y={780} s={0.9} />
        <g transform={`translate(${620 + (f % 30)} 1480)`}>
          <path d="M 0 0 L 220 40 L 0 80 Z" fill="#7cf2c8" stroke={INK} strokeWidth={7} />
        </g>
      </Forest>
    </Cam>
  );
};

export const F10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f - 2, fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.1} oy={900}>
      <Forest tone={0.75}>
        <g transform={`translate(540 1400) scale(${pop})`}>
          {[-260, 0, 260].map((x, i) => (
            <g key={i} transform={`translate(${x} 0)`}>
              <rect x={-80} y={-120} width={160} height={120} fill="#e8d4a8" stroke={INK} strokeWidth={6} />
              <path d="M -100 -120 L 0 -210 L 100 -120 Z" fill="#c8532a" stroke={INK} strokeWidth={6} />
              <rect x={-24} y={-90} width={48} height={50} fill={Math.floor(f / 10 + i) % 2 ? "#ffd21f" : "#ffb347"} stroke={INK} strokeWidth={4} />
            </g>
          ))}
        </g>
        <path d="M 150 1100 Q 540 900 930 1100" stroke="#7cf2c8" strokeWidth={22} fill="none" strokeLinecap="round" strokeDasharray="40 30" strokeDashoffset={-f * 4} />
        <path d="M 900 1070 L 960 1130 L 880 1140 Z" fill="#7cf2c8" stroke={INK} strokeWidth={5} />
      </Forest>
    </Cam>
  );
};

export const F12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const climb = interpolate(f, [0, 40], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.0} z1={1.2} oy={700}>
      <Svg>
        <Sky t={0.9} />
        <path d="M -100 1500 Q 300 900 540 880 Q 800 900 1180 1500 L 1180 1920 L -100 1920 Z" fill="#2c5a37" stroke={INK} strokeWidth={8} />
        {Array.from({ length: 12 }).map((_, i) => (
          <circle key={i} cx={80 + i * 85} cy={1040 + (i % 3) * 18} r={7} fill={Math.floor(f / 6 + i) % 4 ? "#ffd21f" : "#fff"} opacity={climb} />
        ))}
        <path d="M 0 1010 L 1080 1040" stroke="#fff" strokeWidth={3} opacity={climb * 0.4} />
        <g transform={`translate(${540} ${1500 - climb * 600})`}>
          <Man emotion="relieved" x={-160} y={-640} s={0.9} />
        </g>
      </Svg>
    </Cam>
  );
};

export const F13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.0} z1={1.14} oy={900}>
      <Forest tone={0.9}>
        <Man emotion="calm" x={80} y={700} s={1.0} />
        {[0, 1, 2].map((i) => {
          const t = ((f + i * 12) % 36) / 36;
          return <circle key={i} cx={470} cy={640} r={80 + t * 340} fill="none" stroke="#7cf2c8" strokeWidth={10} opacity={1 - t} />;
        })}
        <g transform={`translate(${900 - ((f * 14) % 900)} 1560)`}>
          <rect x={0} y={-40} width={200} height={70} rx={20} fill="#e5252a" stroke={INK} strokeWidth={6} />
          <circle cx={40} cy={36} r={24} fill="#222" stroke={INK} strokeWidth={5} />
          <circle cx={160} cy={36} r={24} fill="#222" stroke={INK} strokeWidth={5} />
          <circle cx={-30} cy={-6} r={16} fill="#ffd21f" />
        </g>
      </Forest>
    </Cam>
  );
};

export const F14: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} oy={800}>
      <Svg>
        <Sky t={1} />
        <rect y={1360} width={W} height={560} fill="#2a2a32" />
        <rect y={1620} width={W} height={20} fill="#ffd21f" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 300 + 60} y={1780} width={140} height={18} fill="#fff" opacity={0.8} />
        ))}
        <circle cx={850} cy={420} r={90} fill="#fff1b8" opacity={0.4} />
        <g transform={`translate(${(f * 9) % 1400 - 200} 1470)`}>
          <rect x={0} y={-50} width={220} height={80} rx={22} fill="#7cf2c8" stroke={INK} strokeWidth={6} />
          <circle cx={46} cy={34} r={26} fill="#222" stroke={INK} strokeWidth={5} />
          <circle cx={174} cy={34} r={26} fill="#222" stroke={INK} strokeWidth={5} />
        </g>
        <Man emotion="relieved" x={250} y={500} s={1.15} />
      </Svg>
    </Cam>
  );
};
