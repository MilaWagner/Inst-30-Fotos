import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

// ---------- кабина с объёмом: градиенты, блики, свет, тень ----------
const Cabin: React.FC<{ light?: number; gap?: number; indicator?: string; flash?: number; children?: React.ReactNode }> = ({
  light = 1,
  gap = 0,
  indicator = "3",
  flash = 0,
  children,
}) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id="cw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9b585" />
          <stop offset="0.6" stopColor="#a8825a" />
          <stop offset="1" stopColor="#5f4630" />
        </linearGradient>
        <linearGradient id="cd" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8b95a0" />
          <stop offset="0.45" stopColor="#d6dde3" />
          <stop offset="0.55" stopColor="#c0c8d0" />
          <stop offset="1" stopColor="#7a8591" />
        </linearGradient>
        <radialGradient id="lamp" cx="0.5" cy="0" r="0.95">
          <stop offset="0" stopColor="#fff3c4" stopOpacity={0.95} />
          <stop offset="1" stopColor="#fff3c4" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.55} />
        </radialGradient>
        <linearGradient id="refl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.35} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cw)" />
      {[0, 810].map((x) => (
        <g key={x}>
          <rect x={x} y={0} width={270} height={1560} fill="#c19a6a" stroke={INK} strokeWidth={5} />
          <rect x={x + 30} y={260} width={210} height={1100} fill="#a98358" stroke="#6a4f30" strokeWidth={4} />
          <rect x={x + 30} y={260} width={210} height={90} fill="#fff" opacity={0.07} />
          <rect x={x} y={960} width={270} height={26} fill="#d8dde1" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <rect x={270} y={430} width={270 - gap / 2} height={1130} fill="url(#cd)" stroke={INK} strokeWidth={6} />
      <rect x={540 + gap / 2} y={430} width={270 - gap / 2} height={1130} fill="url(#cd)" stroke={INK} strokeWidth={6} />
      <path d={`M 300 430 L ${420 - gap / 3} 430 L ${300 - gap / 3} 1560 L 280 1560 Z`} fill="url(#refl)" />
      {gap > 0 && <rect x={540 - gap / 2} y={430} width={gap} height={1130} fill="#fff9e0" opacity={0.85} />}
      <rect x={420} y={336} width={240} height={86} rx={14} fill="#111" stroke={INK} strokeWidth={5} />
      <text x={540} y={402} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={Math.floor(f / 8) % 2 ? "#ff4f3d" : "#6b1d16"}>
        {indicator}
      </text>
      <rect x={0} y={1560} width={W} height={360} fill="#3f3226" stroke={INK} strokeWidth={5} />
      <rect x={0} y={1560} width={W} height={120} fill="#fff" opacity={0.06} />
      <ellipse cx={540} cy={40} rx={440} ry={600} fill="url(#lamp)" opacity={light} />
      {children}
      <rect width={W} height={H} fill="#04050c" opacity={(1 - light) * 0.86} />
      <rect width={W} height={H} fill="url(#vig)" />
      {flash > 0 && <rect width={W} height={H} fill="#ff2a2a" opacity={flash} />}
    </Svg>
  );
};

const HeroAt: React.FC<{ emotion?: Emotion; action?: Action; x?: number; y?: number; s?: number; body?: boolean; flip?: boolean; tint?: string }> = ({ emotion = "calm", action = "idle", x = 340, y = 800, s = 1.05, body = true, flip, tint }) => (
  <Hero emotion={emotion} action={action} x={x} y={y} scale={s} body={body} flip={flip} tint={tint} />
);

type P = { dur: number };

// 1. Блядь, лифт встал
export const L1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = Math.max(0, 1 - f / 36);
  const sx = Math.sin(f * 3.1) * 24 * k;
  const sy = Math.cos(f * 4.3) * 18 * k;
  return (
    <Cam dur={dur} z0={1.18} z1={1.0} oy={900}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, ${sy}px) rotate(${Math.sin(f * 2.3) * 1.6 * k}deg)` }}>
        <Cabin indicator="3—4" light={f % 9 < 2 && f > 6 ? 0.25 : 1} flash={interpolate(f, [0, 3, 14], [0.7, 0.4, 0], clamp)}>
          <HeroAt emotion="shock" action="panic" x={290} y={760} s={1.15} />
        </Cabin>
      </div>
    </Cam>
  );
};

// 2. Свет мигнул и погас
export const L2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const seq = [1, 0.1, 1, 0.05, 0.5, 0, 0.8, 0.1, 0.2, 0.05];
  const light = seq[Math.min(seq.length - 1, Math.floor(f / 4))] * (f > 40 ? 0.3 : 1);
  return (
    <Cam dur={dur} z0={1.05} z1={1.22} px={-30} oy={850}>
      <Cabin light={light} indicator="3—4">
        <HeroAt emotion="scared" action="hug" x={290} y={780} s={1.1} tint="#ff6a50" />
      </Cabin>
    </Cam>
  );
};

// 3. Двери я раздвигать не стал
export const L3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const gap = interpolate(f, [4, 20, 40, 56], [0, 70, 70, 0], clamp);
  const ban = spring({ frame: f - 14, fps: 30, config: { damping: 8 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.15} oy={900}>
      <Cabin light={0.4} gap={gap} indicator="3—4">
        <HeroAt emotion="determined" action="idle" x={180} y={800} s={1.05} />
        <g transform={`translate(780 900) scale(${ban})`}>
          <circle r={190} fill="none" stroke="#e5252a" strokeWidth={34} />
          <line x1={-134} y1={-134} x2={134} y2={134} stroke="#e5252a" strokeWidth={34} strokeLinecap="round" />
        </g>
      </Cabin>
    </Cam>
  );
};

const Panel: React.FC<{ pressed?: number; children?: React.ReactNode }> = ({ pressed = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id="pn" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c9d0d6" />
          <stop offset="1" stopColor="#7e8893" />
        </linearGradient>
        <radialGradient id="bt" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset="1" stopColor="#e0a21b" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="#2b2420" />
      <rect x={300} y={240} width={480} height={1140} rx={36} fill="url(#pn)" stroke={INK} strokeWidth={8} />
      <rect x={340} y={290} width={400} height={120} rx={14} fill="#0e1210" stroke={INK} strokeWidth={5} />
      <text x={540} y={380} textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#ff4f3d">
        3—4
      </text>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={420 + (i % 2) * 120} cy={500 + Math.floor(i / 2) * 110} r={38} fill="#d8dde1" stroke={INK} strokeWidth={5} />
      ))}
      <g transform={`translate(540 ${1060 + pressed * 14})`}>
        <circle r={150 + Math.sin(f / 4) * 3} fill="#ffcf3a" opacity={0.25 + pressed * 0.3} />
        <circle r={110 - pressed * 6} fill="url(#bt)" stroke={INK} strokeWidth={8} />
        <path d="M -42 24 Q -42 -48 0 -48 Q 42 -48 42 24 L 56 24 L 56 40 L -56 40 L -56 24 Z" fill="#6a4a0a" stroke={INK} strokeWidth={4} />
        <circle cy={52} r={9} fill="#6a4a0a" />
      </g>
      {children}
    </Svg>
  );
};

const PressHand: React.FC<{ n?: number }> = ({ n = 1 }) => {
  const f = useCurrentFrame();
  const press = Math.max(0, Math.sin(f / (n === 2 ? 5 : 8)));
  return (
    <g transform={`translate(${760 - press * 150} ${1250 - press * 150}) rotate(${-20 + press * 6})`}>
      <rect x={-34} y={0} width={68} height={420} rx={34} fill="#46557a" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={-6} r={50} fill="#efc09a" stroke={INK} strokeWidth={6} />
      <rect x={-12} y={-92} width={26} height={90} rx={13} fill="#efc09a" stroke={INK} strokeWidth={6} />
    </g>
  );
};

// 4. Нажал кнопку вызова
export const L4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, Math.sin(f / 8));
  return (
    <Cam dur={dur} z0={1.0} z1={1.15} oy={1000}>
      <Panel pressed={p}>
        <PressHand />
      </Panel>
    </Cam>
  );
};

// 5. и держал. Тишина
export const L5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.1} z1={1.2} oy={1000}>
      <Panel pressed={1}>
        <g transform="translate(560 1160)">
          <rect x={-30} y={0} width={60} height={440} rx={30} fill="#46557a" stroke={INK} strokeWidth={6} transform="rotate(-24 0 0)" />
          <circle cx={-24} cy={-4} r={50} fill="#efc09a" stroke={INK} strokeWidth={6} />
        </g>
        {[0, 1, 2].map((i) => {
          const t = ((f + i * 14) % 44) / 44;
          return <circle key={i} cx={540} cy={1060} r={150 + t * 360} fill="none" stroke="#ffcf3a" strokeWidth={8} opacity={(1 - t) * 0.6} />;
        })}
      </Panel>
    </Cam>
  );
};

// 6. Нажал ещё раз
export const L6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, Math.sin(f / 5));
  return (
    <Cam dur={dur} z0={1.0} z1={1.18} oy={1000} ox={600}>
      <Panel pressed={p}>
        <PressHand n={2} />
      </Panel>
    </Cam>
  );
};

// 7. Динамик ожил
export const L7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f - 6, fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#2b2420" />
        <rect x={340} y={380} width={400} height={560} rx={36} fill="#aab2ba" stroke={INK} strokeWidth={8} />
        {Array.from({ length: 5 }).map((_, r) =>
          Array.from({ length: 5 }).map((__, c) => (
            <circle key={`${r}${c}`} cx={410 + c * 62} cy={460 + r * 70} r={12} fill="#2c3238" />
          ))
        )}
        <circle cx={540} cy={1010} r={34} fill={Math.floor(f / 6) % 2 ? "#3ddc84" : "#1c6b41"} stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((i) => {
          const t = ((f + i * 10) % 30) / 30;
          return <circle key={i} cx={540} cy={660} r={240 + t * 220} fill="none" stroke="#7cf2c8" strokeWidth={8} opacity={(1 - t) * 0.7} />;
        })}
        <g transform={`translate(560 1180) scale(${pop})`}>
          <path d="M -300 -120 Q -300 -220 -190 -220 L 190 -220 Q 300 -220 300 -120 Q 300 -20 190 -20 L 40 -20 L -20 60 L -30 -20 L -190 -20 Q -300 -20 -300 -120 Z" fill="#fff" stroke={INK} strokeWidth={7} />
          <text x={0} y={-100} textAnchor="middle" fontFamily={FONT} fontSize={68} fill="#1b2a44">
            «Слушаю вас»
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 8. Я чуть не расплакался
export const L8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const tear = (f * 5) % 160;
  return (
    <Cam dur={dur} z0={1.0} z1={1.16} oy={800}>
      <Cabin light={0.55} indicator="3—4">
        <HeroAt emotion="sad" action="wipe" x={120} y={560} s={1.7} body={false} />
        <g transform={`translate(${380 + 40} ${790 + tear})`} opacity={1 - tear / 200}>
          <path d="M 0 0 q 16 28 0 40 q -16 -12 0 -40 Z" fill="#8fd4ff" stroke={INK} strokeWidth={3} />
        </g>
      </Cabin>
    </Cam>
  );
};

// 9. Назвал этаж и адрес
export const L9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f - 4, fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} oy={900}>
      <Cabin light={0.6} indicator="3—4">
        <HeroAt emotion="determined" action="point" x={150} y={780} s={1.05} />
        <g transform={`translate(780 820) scale(${pop})`}>
          <rect x={-190} y={-110} width={380} height={220} rx={28} fill="#fff" stroke={INK} strokeWidth={7} />
          <text x={0} y={-10} textAnchor="middle" fontFamily={FONT} fontSize={72} fill="#1b2a44">
            7 этаж
          </text>
          <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#4a5568">
            адрес…
          </text>
        </g>
      </Cabin>
    </Cam>
  );
};

// 10. Сел на пол, включил фонарик
export const L10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const drop = interpolate(f, [0, 14], [0, 300], { ...clamp, easing: out });
  const beam = interpolate(f, [16, 26], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1.0} z1={1.14} oy={1000}>
      <Cabin light={0.12} indicator="3—4">
        <path d={`M 520 ${1180 + drop * 0.1} L 1080 700 L 1080 1500 Z`} fill="#fff6c8" opacity={0.28 * beam} />
        <HeroAt emotion="calm" action="phone" x={170} y={640 + drop} s={1.05} />
      </Cabin>
    </Cam>
  );
};

// 11. Через сорок минут
export const L11: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f - 2, fps: 30, config: { damping: 9 } });
  const min = Math.min(40, Math.floor(interpolate(f, [4, dur - 8], [0, 40], clamp)));
  return (
    <Cam dur={dur} z0={1.0} z1={1.1} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#10131c" />
        <g transform={`translate(540 760) scale(${pop})`}>
          <circle r={290} fill="#f3ead2" stroke={INK} strokeWidth={14} />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={0} y1={-262} x2={0} y2={-228} stroke={INK} strokeWidth={9} transform={`rotate(${i * 30})`} />
          ))}
          <line x1={0} y1={0} x2={0} y2={-170} stroke={INK} strokeWidth={16} strokeLinecap="round" transform={`rotate(${min * 0.5})`} />
          <line x1={0} y1={0} x2={0} y2={-240} stroke="#d63a2b" strokeWidth={9} strokeLinecap="round" transform={`rotate(${min * 6})`} />
          <circle r={16} fill={INK} />
        </g>
        <text x={540} y={1200} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#fff" stroke={INK} strokeWidth={10}>
          +{min} мин
        </text>
      </Svg>
    </Cam>
  );
};

// 12. лифт дёрнулся и поехал
export const L12: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const jolt = f < 14 ? Math.sin(f * 2.4) * 30 * (1 - f / 14) : 0;
  const ind = f < 24 ? "3—4" : f < 40 ? "4" : "5";
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} oy={900}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${jolt}px)` }}>
        <Cabin light={interpolate(f, [0, 20], [0.2, 1], clamp)} indicator={ind}>
          <HeroAt emotion="shock" action="idle" x={290} y={800} s={1.05} />
        </Cabin>
      </div>
    </Cam>
  );
};

// 13. Я вышел на этаж
export const L13: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const gap = interpolate(f, [0, 24], [0, 280], { ...clamp, easing: out });
  const walk = interpolate(f, [18, dur], [0, 520], { ...clamp });
  return (
    <Cam dur={dur} z0={1.0} z1={1.14} oy={900}>
      <Cabin light={1} gap={gap} indicator="7">
        <Svg>
          <rect x={540 - gap / 2} y={430} width={gap} height={1130} fill="#fff8d8" opacity={0.9} />
        </Svg>
        <HeroAt emotion="relieved" action="march" x={290 + walk * 0.1} y={800 + walk * 0.1} s={1.05 - walk * 0.0004} />
      </Cabin>
    </Cam>
  );
};

// 14. Живой, злой и опоздавший
export const L14: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f - 6, fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur} z0={1.0} z1={1.12} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="hall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9dcc4" />
            <stop offset="1" stopColor="#b09a74" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#hall)" />
        <rect y={1500} width={W} height={420} fill="#7a6a54" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={110 + i * 330} y={520} width={220} height={700} fill="#8a6f4a" stroke={INK} strokeWidth={6} />
        ))}
        <HeroAt emotion="determined" action="phone" x={290} y={760} s={1.1} />
        <g transform={`translate(800 600) scale(${pop})`}>
          <rect x={-150} y={-70} width={300} height={140} rx={24} fill="#d63a2b" stroke={INK} strokeWidth={7} />
          <text textAnchor="middle" y={26} fontFamily={FONT} fontSize={64} fill="#fff">
            09:47
          </text>
        </g>
      </Svg>
    </Cam>
  );
};
