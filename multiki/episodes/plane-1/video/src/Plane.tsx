import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import { G, GROUND, hash, Bubble, Check, usePop } from "./Kit";

const PAX: Look = { skin: "#e0aa84", skinShade: "#bd855e", hair: "#3a2a1a", top: "#6f8fb5", topDark: "#4a6a92", pants: "#2f3b52" };
const FA: Look = { skin: "#f0c8a4", skinShade: "#d09f78", hair: "#c9a24a", top: "#24396e", topDark: "#16254c", pants: "#24396e" };

// тряска
const Shake: React.FC<{ amp: number; children: React.ReactNode; rot?: number }> = ({ amp, children, rot = 0.4 }) => {
  const f = useCurrentFrame();
  const x = (Math.sin(f * 2.7) + Math.sin(f * 4.3 + 1)) * amp;
  const y = (Math.cos(f * 3.1) + Math.sin(f * 5.1)) * amp * 0.8;
  const r = Math.sin(f * 1.9) * amp * 0.06 * rot;
  return (
    <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 900px", transform: `translate(${x}px, ${y}px) rotate(${r}deg)` }}>{children}</div>
  );
};

const Clouds: React.FC<{ speed: number; storm?: number; sx?: number; sy?: number }> = ({ speed, storm = 0, sx = 0, sy = 0 }) => {
  const f = useCurrentFrame();
  const col = storm > 0 ? "#6b7686" : "#fff";
  return (
    <g transform={`translate(${sx} ${sy})`}>
      {Array.from({ length: 7 }).map((_, i) => {
        const x = (((i * 190 - f * speed) % 1330) + 1330) % 1330 - 200;
        const y = 80 + hash(i) * 520;
        const r = 60 + hash(i + 7) * 70;
        return (
          <g key={i} opacity={0.9}>
            <circle cx={x} cy={y} r={r} fill={col} />
            <circle cx={x + r * 0.9} cy={y + 10} r={r * 0.8} fill={col} />
            <circle cx={x - r * 0.9} cy={y + 18} r={r * 0.7} fill={col} />
          </g>
        );
      })}
    </g>
  );
};

// салон в разрезе: вид с прохода — окно, спинка кресла, пол
const Cabin: React.FC<{ storm?: number; flash?: boolean; children?: React.ReactNode; speed?: number }> = ({ storm = 0, flash, children, speed = 14 }) => {
  const f = useCurrentFrame();
  const lit = flash && f % 53 > 49;
  return (
    <Svg>
      <defs>
        <linearGradient id="pw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9e2ea" />
          <stop offset="1" stopColor="#aebccb" />
        </linearGradient>
        <linearGradient id="psky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={storm ? "#46506a" : "#4aa8ee"} />
          <stop offset="1" stopColor={storm ? "#8a93a6" : "#bfe6ff"} />
        </linearGradient>
        <clipPath id="winclip">
          <rect x={620} y={440} width={320} height={460} rx={150} />
        </clipPath>
        <linearGradient id="seat" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3f6fb5" />
          <stop offset="1" stopColor="#2a4d86" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#pw)" />
      <path d="M 0 0 L 1080 0 L 1080 300 Q 540 440 0 300 Z" fill="#c4cfda" stroke={INK} strokeWidth={6} />
      <rect x={60} y={120} width={960} height={90} rx={30} fill="#e9eff4" stroke={INK} strokeWidth={5} />
      {/* окно */}
      <rect x={600} y={420} width={360} height={500} rx={170} fill="#8e9bab" stroke={INK} strokeWidth={8} />
      <g clipPath="url(#winclip)">
        <rect x={620} y={440} width={320} height={460} fill="url(#psky)" />
        <Clouds speed={speed} storm={storm} sx={560} sy={380} />
        {lit && <rect x={620} y={440} width={320} height={460} fill="#fff" opacity={0.85} />}
      </g>
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#586a80" />
      <rect x={0} y={GROUND} width={W} height={20} fill="#7a8da4" />
      {/* кресло (спинка за героем) */}
      <rect x={110} y={560} width={460} height={680} rx={90} fill="url(#seat)" stroke={INK} strokeWidth={7} />
      <rect x={230} y={500} width={220} height={120} rx={50} fill="#e9eff4" stroke={INK} strokeWidth={5} />
      {children}
    </Svg>
  );
};

// герой сидит: верх тела над подлокотником/столиком
const Seated: React.FC<{ xc?: number; s?: number; emotion?: any; action?: any; look?: Look; tray?: React.ReactNode; belt?: boolean; dy?: number }> = ({ xc = 340, s = 0.9, emotion = "calm", action = "idle", look = PAX, tray, belt = true, dy = 0 }) => {
  const top = GROUND + 8 - 728 * s;
  const cut = top + 530 * s;
  return (
    <g>
      <clipPath id="seatclip">
        <rect x={0} y={0} width={W} height={cut} />
      </clipPath>
      <g clipPath="url(#seatclip)" transform={`translate(0 ${dy})`}>
        <G xc={xc} s={s} look={look} emotion={emotion} action={action} />
      </g>
      <rect x={xc - 190 * s} y={cut - 8 + dy} width={380 * s} height={120} rx={36} fill="#3f6fb5" stroke={INK} strokeWidth={6} />
      {belt && <rect x={xc - 180 * s} y={cut - 10 + dy} width={360 * s} height={24} rx={8} fill="#2a2a34" stroke={INK} strokeWidth={4} />}
      {belt && <rect x={xc - 26} y={cut - 18 + dy} width={52} height={40} rx={8} fill="#cfd6dd" stroke={INK} strokeWidth={4} />}
      {tray}
    </g>
  );
};

type P = { dur: number };

const Cup: React.FC<{ x: number; y: number; hop?: number }> = ({ x, y, hop = 0 }) => (
  <g transform={`translate(${x} ${y - hop})`}>
    <path d="M -34 0 L -28 -78 L 28 -78 L 34 0 Z" fill="#fff" stroke={INK} strokeWidth={5} />
    <rect x={-30} y={-60} width={60} height={40} fill="#8b5a3c" opacity={0.85} />
  </g>
);

// 1. Самолёт трясёт, стаканы прыгают
export const P1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const hop = (k: number) => Math.max(0, Math.sin(f * 0.9 + k)) * 36;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Shake amp={13}>
        <Cabin storm={1} flash speed={26}>
          <Seated xc={340} s={0.9} emotion="scared" action="panic" tray={
            <g>
              <rect x={560} y={1060} width={440} height={26} rx={8} fill="#e9eff4" stroke={INK} strokeWidth={5} />
              <Cup x={660} y={1060} hop={hop(0)} />
              <Cup x={780} y={1060} hop={hop(2)} />
              <Cup x={900} y={1060} hop={hop(4)} />
            </g>
          } />
        </Cabin>
      </Shake>
    </Cam>
  );
};

// 2. Табло «пристегнуть ремни»
export const P2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const on = f > 8;
  const ring = ((f - 8) % 30) / 30;
  return (
    <Cam dur={dur} z0={1.05} z1={1.2} ox={540} oy={760}>
      <Shake amp={7}>
        <Svg>
          <rect width={W} height={H} fill="#c4cfda" />
          <rect x={90} y={330} width={900} height={110} rx={40} fill="#e9eff4" stroke={INK} strokeWidth={6} />
          <rect x={300} y={520} width={480} height={460} rx={50} fill="#1b2230" stroke={INK} strokeWidth={8} />
          {on && <circle cx={540} cy={720} r={260 + ring * 120} fill="#ffb400" opacity={0.2 * (1 - ring)} />}
          <g transform="translate(540 710)" opacity={on ? 1 : 0.2}>
            <circle r={150} fill="none" stroke="#ffb400" strokeWidth={14} />
            <path d="M -90 20 L 90 20" stroke="#ffb400" strokeWidth={26} strokeLinecap="round" />
            <circle cx={0} cy={-62} r={26} fill="#ffb400" />
            <path d="M -60 20 Q -50 -30 0 -30 Q 50 -30 60 20" fill="#ffb400" />
          </g>
          <text x={540} y={940} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#ffb400">ПРИСТЕГНИТЕ РЕМНИ</text>
        </Svg>
      </Shake>
    </Cam>
  );
};

// 3. Я уже пристёгнут — проверил дважды
export const P3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const tug = Math.max(0, Math.sin(f / 5)) * 18;
  return (
    <Cam dur={dur} z0={1.05} z1={1.14} ox={540} oy={900}>
      <Shake amp={6}>
        <Svg>
          <rect width={W} height={H} fill="#3f6fb5" />
          <rect x={0} y={880} width={W} height={150} fill="#2a2a34" stroke={INK} strokeWidth={6} />
          <g transform={`translate(540 955) rotate(${-tug / 6})`}>
            <rect x={-130} y={-80} width={260} height={160} rx={26} fill="#cfd6dd" stroke={INK} strokeWidth={8} />
            <rect x={-70} y={-34} width={140} height={68} rx={14} fill="#e04b4b" stroke={INK} strokeWidth={5} />
            <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="#fff">PUSH</text>
          </g>
          <Check x={300} y={560} r={100} start={14} />
          <Check x={780} y={560} r={100} start={64} />
        </Svg>
      </Shake>
    </Cam>
  );
};

// 4. Столик убрал, вещи под кресло
export const P4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const fold = interpolate(f, [8, 30], [0, 1], { ...clamp, easing: out });
  const bag = interpolate(f, [44, 70], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Shake amp={8}>
        <Cabin storm={1} speed={20}>
          <Seated xc={340} s={0.9} emotion="determined" action="idle" tray={
            <g transform={`translate(560 ${1073}) rotate(${-fold * 88})`}>
              <rect x={0} y={-13} width={440} height={26} rx={8} fill="#e9eff4" stroke={INK} strokeWidth={5} />
            </g>
          } />
          <g transform={`translate(${760 - bag * 200} ${1070 + bag * 110})`}>
            <rect x={-90} y={-70} width={180} height={140} rx={30} fill="#d4563c" stroke={INK} strokeWidth={6} />
            <rect x={-50} y={-100} width={100} height={36} rx={14} fill="none" stroke={INK} strokeWidth={8} />
          </g>
          <rect x={420} y={1170} width={300} height={80} rx={14} fill="#2a4d86" stroke={INK} strokeWidth={5} />
        </Cabin>
      </Shake>
    </Cam>
  );
};

// 5. Бортпроводница: сидим спокойно
export const P5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 6) * 14;
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Shake amp={7}>
        <Cabin storm={1} speed={20}>
          <Seated xc={290} s={0.8} emotion="calm" action="idle" />
          <g transform={`translate(${sway} 0)`}>
            <G xc={800} s={0.88} look={FA} emotion="calm" action="point" ground={GROUND + 6} />
          </g>
          <Bubble x={780} y={520} w={480} lines={["Сидим", "спокойно"]} start={20} tail={-1} />
        </Cabin>
      </Shake>
    </Cam>
  );
};

// 6. Дышал: вдох 4, выдох 6
export const P6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const inh = f >= 20 && f < 80;
  const k = f < 20 ? 0 : inh ? (f - 20) / 60 : f < 140 ? 1 - (f - 80) / 60 : 0;
  const r = 90 + k * 130;
  const cnt = inh ? Math.min(4, 1 + Math.floor((f - 20) / 15)) : f >= 80 ? Math.min(6, 1 + Math.floor((f - 80) / 10)) : 0;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Shake amp={4}>
        <Cabin speed={10}>
          <Seated xc={340} s={0.9} emotion="calm" action="idle" />
          <g transform="translate(790 640)">
            <circle r={r + 30} fill="#7cc4ff" opacity={0.25} />
            <circle r={r} fill="#7cc4ff" stroke={INK} strokeWidth={7} />
            <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={cnt ? 80 : 40} fill={INK}>{cnt || "…"}</text>
            <text x={0} y={r + 76} textAnchor="middle" fontFamily={FONT} fontSize={54} fill={INK} stroke="#fff" strokeWidth={8} paintOrder="stroke">{inh ? "ВДОХ" : f >= 80 ? "ВЫДОХ" : ""}</text>
          </g>
        </Cabin>
      </Shake>
    </Cam>
  );
};

const PlaneShape: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -300 0 Q -300 -50 -230 -52 L 260 -52 Q 360 -48 380 0 Q 360 40 260 44 L -230 44 Q -300 44 -300 0 Z" fill="#f4f7fa" stroke={INK} strokeWidth={7} />
    <path d="M -300 -20 L -360 -120 L -300 -120 L -230 -52 Z" fill="#e0e6ec" stroke={INK} strokeWidth={6} />
    <path d="M -20 30 L -140 150 L -60 150 L 90 36 Z" fill="#d6dde4" stroke={INK} strokeWidth={6} />
    <path d="M -20 -48 L -120 -140 L -50 -140 L 80 -50 Z" fill="#d6dde4" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 12 }).map((_, i) => (
      <circle key={i} cx={-200 + i * 38} cy={-8} r={9} fill="#7cc4ff" stroke={INK} strokeWidth={3} />
    ))}
    <rect x={-300} y={20} width={640} height={10} fill="#2e6fd8" />
  </g>
);

// 7. Трясло минут десять — снаружи
export const P7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const mins = Math.min(10, Math.floor(f / 10));
  const lit = f % 47 > 43;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="storm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2c3446" />
            <stop offset="1" stopColor="#6b7686" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#storm)" />
        <Clouds speed={36} storm={1} sy={300} />
        <Clouds speed={22} storm={1} sy={900} />
        <g transform={`translate(${Math.sin(f * 2.3) * 16} ${Math.sin(f * 3.1) * 22})`}>
          <PlaneShape x={540} y={760} s={1.1} rot={Math.sin(f * 1.4) * 5} />
        </g>
        {lit && <rect width={W} height={H} fill="#fff" opacity={0.55} />}
        <g transform="translate(540 1120)">
          <rect x={-190} y={-84} width={380} height={168} rx={40} fill="#12142e" stroke="#7cc4ff" strokeWidth={6} />
          <text x={0} y={34} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#7cc4ff">{mins} мин</text>
        </g>
      </Svg>
    </Cam>
  );
};

// 8. Облака разошлись, стало тихо
export const P8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 50], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="calm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2f93e8" />
            <stop offset="1" stopColor="#bfe6ff" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#calm)" />
        <circle cx={820} cy={420} r={160} fill="#fff6c8" opacity={t} />
        {[0, 1, 2].map((i) => (
          <polygon key={i} points={`820,420 ${300 + i * 200},1400 ${420 + i * 200},1400`} fill="#fff6c8" opacity={0.12 * t} />
        ))}
        <g transform={`translate(${-t * 900} 0)`}>
          <Clouds speed={0} storm={0} sy={760} sx={0} />
        </g>
        <g transform={`translate(${t * 900} 0)`}>
          <Clouds speed={0} storm={0} sy={900} sx={420} />
        </g>
        <PlaneShape x={540} y={760 + Math.sin(f / 18) * 8} s={1.1} />
        <rect x={0} y={1320} width={W} height={H} fill="#f4f9ff" opacity={0.9} />
      </Svg>
    </Cam>
  );
};

// 9. Допил кофе
export const P9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Cabin speed={6}>
        <Seated xc={340} s={0.9} emotion="relieved" action="idle" tray={
          <g>
            <rect x={560} y={1060} width={440} height={26} rx={8} fill="#e9eff4" stroke={INK} strokeWidth={5} />
            <Cup x={760} y={1060} />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M ${742 + i * 18} 960 q 14 -30 0 -60`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.7 - ((f / 3 + i * 8) % 24) / 40} transform={`translate(0 ${-((f + i * 9) % 40)})`} />
            ))}
          </g>
        } />
      </Cabin>
    </Cam>
  );
};

// 10. Сел вовремя
export const P10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  const px = 120 + t * 700;
  const py = 900 + out(t) * 220;
  return (
    <Cam dur={dur} z0={1.02} z1={1.1} ox={540} oy={1000}>
      <Svg>
        <defs>
          <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a6fb0" />
            <stop offset="1" stopColor="#ffc89a" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#dusk)" />
        <rect x={0} y={1180} width={W} height={H} fill="#3a3f4e" />
        <rect x={0} y={1180} width={W} height={10} fill="#e9eff4" />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={((i * 220 - f * 18) % 1760 + 1760) % 1760 - 200} y={1320} width={120} height={14} fill="#e9eff4" opacity={0.8} />
        ))}
        {t > 0.7 && Array.from({ length: 4 }).map((_, i) => (
          <circle key={i} cx={px - 170 - i * 50} cy={1190 - (f % 20) * 1.2} r={26 + i * 12} fill="#e9d6c8" opacity={0.6 - i * 0.12} />
        ))}
        <PlaneShape x={px} y={Math.min(py, 1090)} s={0.9} rot={-4 + t * 4} />
        <g transform="translate(540 480)" opacity={usePop(26)}>
          <rect x={-300} y={-110} width={600} height={220} rx={30} fill="#12142e" stroke="#7cc4ff" strokeWidth={6} />
          <text x={0} y={-24} textAnchor="middle" fontFamily={FONT} fontSize={50} fill="#7cc4ff">ПРИЛЁТ 14:05</text>
          <text x={0} y={60} textAnchor="middle" fontFamily={FONT} fontSize={64} fill="#7dffb8">ВОВРЕМЯ ✓</text>
        </g>
      </Svg>
    </Cam>
  );
};

// 11. Я пережил этот рейс
export const P11: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const word = usePop(24, 9);
  return (
    <Cam dur={dur + 80} z0={1} z1={1.07} ox={540} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="gate" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bfe6ff" />
            <stop offset="1" stopColor="#f4f9ff" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#gate)" />
        <rect x={60} y={380} width={960} height={720} rx={30} fill="#8fd0ff" stroke={INK} strokeWidth={8} opacity={0.65} />
        <PlaneShape x={850} y={700} s={0.5} />
        <rect x={0} y={GROUND} width={W} height={H} fill="#8a96a8" />
        <rect x={0} y={GROUND} width={W} height={16} fill="#aebccb" />
        <G xc={440} s={0.9} look={PAX} emotion="relieved" action="wave" />
        <g transform={`translate(540 560) scale(${word})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={140} fill="#ffe08a" stroke={INK} strokeWidth={14} paintOrder="stroke">ПЕРЕЖИЛ</text>
          <text x={0} y={140} textAnchor="middle" fontFamily={FONT} fontSize={140} fill="#ffe08a" stroke={INK} strokeWidth={14} paintOrder="stroke">РЕЙС</text>
        </g>
      </Svg>
    </Cam>
  );
};
