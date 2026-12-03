import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import { G, GROUND, hash, Bubble, Check, Phone, usePop } from "./Kit";

const TEAL = "#2ee6c8";
const RED = "#ff5577";
const BIZ: Look = { skin: "#c98f68", skinShade: "#a56f4c", hair: "#16161c", top: "#3b4f7a", topDark: "#26355a", pants: "#1e2430", glasses: true };
const Q1: Look = { skin: "#f0c8a4", skinShade: "#d09f78", hair: "#8a5a2a", top: "#d4563c", topDark: "#9c3a24", pants: "#2c3350" };
const Q2: Look = { skin: "#9a6a4a", skinShade: "#7a4e34", hair: "#111", top: "#e8d34a", topDark: "#b09a22", pants: "#3a3a50", cap: "#444" };
const Q3: Look = { skin: "#e8b48c", skinShade: "#c98f68", hair: "#c9c9d0", top: "#7a5aa8", topDark: "#563c80", pants: "#2a2a38", glasses: true };
const Q4: Look = { skin: "#f1c9a5", skinShade: "#d4a27c", hair: "#2a1a12", top: "#3f9a6a", topDark: "#2a6a46", pants: "#33384a", beard: "#2a1a12" };

const Neon: React.FC<{ tint?: string }> = ({ tint = TEAL }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id="nw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a0f14" />
          <stop offset="1" stopColor="#18262e" />
        </linearGradient>
        <linearGradient id="nf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2c35" />
          <stop offset="1" stopColor="#070a0e" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#nw)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={i * 100 - 10} y={0} width={3} height={GROUND} fill={tint} opacity={0.08} />
      ))}
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} x={0} y={160 + i * 160} width={W} height={3} fill={tint} opacity={0.08} />
      ))}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#nf)" />
      <rect x={0} y={GROUND} width={W} height={6} fill={tint} opacity={0.55 + Math.sin(f / 9) * 0.1} />
      {Array.from({ length: 6 }).map((_, i) => (
        <line key={i} x1={540 + (i - 2.5) * 40} y1={GROUND + 6} x2={540 + (i - 2.5) * 360} y2={H} stroke={tint} strokeWidth={2} opacity={0.18} />
      ))}
    </Svg>
  );
};

const ATM: React.FC<{ x: number; y: number; s?: number; screen?: React.ReactNode; scr?: string; glow?: string }> = ({ x, y, s = 1, screen, scr = "#14323a", glow = TEAL }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-20} y={-30} width={500} height={1000} rx={50} fill={glow} opacity={0.12} />
    <rect x={0} y={0} width={460} height={940} rx={36} fill="#2b3640" stroke={INK} strokeWidth={8} />
    <rect x={0} y={0} width={460} height={940} rx={36} fill="none" stroke={glow} strokeWidth={4} opacity={0.8} />
    <rect x={40} y={50} width={380} height={290} rx={20} fill={scr} stroke={INK} strokeWidth={6} />
    {screen}
    <rect x={60} y={400} width={170} height={190} rx={14} fill="#1a2128" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 12 }).map((_, i) => (
      <rect key={i} x={72 + (i % 3) * 52} y={414 + Math.floor(i / 3) * 44} width={42} height={34} rx={7} fill="#4a5a68" />
    ))}
    <rect x={270} y={410} width={150} height={26} rx={8} fill="#0b0f13" stroke={glow} strokeWidth={3} />
    <rect x={270} y={540} width={150} height={60} rx={10} fill="#0b0f13" stroke={INK} strokeWidth={5} />
    <rect x={60} y={720} width={340} height={120} rx={12} fill="#0b0f13" stroke={INK} strokeWidth={6} />
  </g>
);

type P = { dur: number };

// 1. Карта заблокирована
export const C1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const flash = Math.floor(f / 7) % 2 ? RED : "#7a1f33";
  const lk = usePop(40, 8);
  return (
    <Cam dur={dur} z0={1} z1={1.09} ox={540} oy={900}>
      <Neon />
      <Svg>
        <ATM x={80} y={340} s={0.9} scr="#2a0f18" glow={RED} screen={
          <g>
            <text x={230} y={190} textAnchor="middle" fontFamily={FONT} fontSize={120} fill={flash}>✕</text>
            <text x={230} y={280} textAnchor="middle" fontFamily={FONT} fontSize={40} fill={flash}>DECLINED</text>
          </g>
        } />
        <G xc={780} s={0.9} look={BIZ} emotion="shock" action="panic" />
        <g transform={`translate(780 470) rotate(-10) scale(${lk})`}>
          <rect x={-120} y={-76} width={240} height={152} rx={18} fill="#2b3a5a" stroke={INK} strokeWidth={6} />
          <rect x={-100} y={-30} width={60} height={44} rx={8} fill="#e8c34a" />
          <g transform="translate(70 36)">
            <circle r={40} fill={RED} stroke={INK} strokeWidth={5} />
            <rect x={-16} y={-4} width={32} height={24} rx={4} fill="#fff" />
            <path d="M -10 -4 L -10 -16 A 10 10 0 0 1 10 -16 L 10 -4" fill="none" stroke="#fff" strokeWidth={6} />
          </g>
        </g>
      </Svg>
    </Cam>
  );
};

// 2. Экран банкомата
export const C2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = Math.sin(f * 2.4) * Math.max(0, 1 - (f - 40) / 10) * (f > 40 ? 10 : 0);
  const dots = Math.min(4, Math.floor(f / 9));
  const dec = f > 40;
  return (
    <Cam dur={dur} z0={1.05} z1={1.2} ox={540} oy={700}>
      <Neon tint={RED} />
      <Svg>
        <g transform={`translate(${sh} 0)`}>
          <rect x={60} y={300} width={960} height={760} rx={50} fill="#2b3640" stroke={INK} strokeWidth={10} />
          <rect x={110} y={350} width={860} height={660} rx={30} fill={dec ? "#2a0f18" : "#14323a"} stroke={INK} strokeWidth={8} />
          {!dec && (
            <>
              <text x={540} y={560} textAnchor="middle" fontFamily={FONT} fontSize={66} fill={TEAL}>Введите PIN</text>
              {Array.from({ length: 4 }).map((_, i) => (
                <circle key={i} cx={390 + i * 100} cy={720} r={30} fill={i < dots ? "#fff" : "none"} stroke="#fff" strokeWidth={6} />
              ))}
            </>
          )}
          {dec && (
            <>
              <text x={540} y={620} textAnchor="middle" fontFamily={FONT} fontSize={200} fill={RED}>✕</text>
              <text x={540} y={760} textAnchor="middle" fontFamily={FONT} fontSize={74} fill={RED}>ОПЕРАЦИЯ</text>
              <text x={540} y={850} textAnchor="middle" fontFamily={FONT} fontSize={74} fill={RED}>ОТКЛОНЕНА</text>
            </>
          )}
        </g>
      </Svg>
    </Cam>
  );
};

// ряд людей в очереди
const Queue: React.FC<{ mood: "angry" | "calm"; f: number }> = ({ mood, f }) => {
  const looks = [Q1, Q2, Q3, Q4];
  return (
    <>
      {looks.map((l, i) => (
        <G key={i} xc={160 + i * 240} s={0.62} look={l} emotion={mood === "angry" ? "determined" : "calm"} action={mood === "angry" && i % 2 ? "wipe" : "idle"} ground={GROUND - 20 + (i % 2) * 14} />
      ))}
    </>
  );
};

// 3. За спиной очередь
export const C3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={1000}>
      <Neon />
      <Svg>
        <ATM x={760} y={560} s={0.62} scr="#2a0f18" glow={RED} />
        <Queue mood="angry" f={f} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${160 + i * 240} ${620})`} opacity={usePop(6 + i * 4)}>
            <circle r={44} fill="#12142e" stroke={RED} strokeWidth={6} />
            <line x1={0} y1={0} x2={0} y2={-26} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
            <line x1={0} y1={0} x2={Math.cos(f / 4 + i) * 22} y2={Math.sin(f / 4 + i) * 22} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}
      </Svg>
    </Cam>
  );
};

// 4. Я отошёл, открыл приложение
export const C4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const open = usePop(24, 12);
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={400} oy={1000}>
      <Neon />
      <Svg>
        <ATM x={760} y={560} s={0.62} />
        <G xc={720} s={0.5} look={Q1} emotion="calm" ground={GROUND - 30} />
        <G xc={860} s={0.5} look={Q2} emotion="determined" ground={GROUND - 24} />
        <G xc={330} s={0.92} look={BIZ} emotion="calm" action="phone" />
        <g transform={`translate(340 560) scale(${open})`}>
          <rect x={-100} y={-100} width={200} height={200} rx={46} fill="#10202a" stroke={TEAL} strokeWidth={6} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={TEAL}>NEO</text>
        </g>
      </Svg>
    </Cam>
  );
};

const AppHeader: React.FC<{ y?: number }> = ({ y = -380 }) => (
  <g>
    <rect x={-230} y={y - 40} width={460} height={100} fill="#0f1a20" />
    <text x={-200} y={y + 24} fontFamily={FONT} fontSize={46} fill={TEAL}>NeoBank</text>
  </g>
);

// 5. Там уведомление: подозрительная операция
export const C5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const n = usePop(6, 10);
  const pulse = (f % 24) / 24;
  return (
    <Cam dur={dur} z0={1.02} z1={1.1} ox={540} oy={900}>
      <Neon tint={RED} />
      <Svg>
        <Phone x={540} y={880} screen="#0f1a20" glow={RED}>
          <AppHeader />
          <text x={-200} y={-290} fontFamily={FONT} fontSize={30} fill="#7d99a6">Карта ••4417</text>
          <g transform={`translate(0 ${-110 + (1 - n) * -300}) scale(${n})`}>
            <rect x={-215} y={-150} width={430} height={420} rx={28} fill="#2a0f18" stroke={RED} strokeWidth={6} />
            <circle cx={0} cy={-70} r={56 + pulse * 20} fill={RED} opacity={0.2 * (1 - pulse)} />
            <circle cx={0} cy={-70} r={50} fill={RED} />
            <text x={0} y={-48} textAnchor="middle" fontFamily={FONT} fontSize={72} fill="#fff">!</text>
            <text x={0} y={50} textAnchor="middle" fontFamily={FONT} fontSize={42} fill="#fff">Подозрительная</text>
            <text x={0} y={100} textAnchor="middle" fontFamily={FONT} fontSize={42} fill="#fff">операция</text>
            <text x={0} y={190} textAnchor="middle" fontFamily={FONT} fontSize={64} fill={RED}>420,00 €</text>
            <text x={0} y={240} textAnchor="middle" fontFamily={FONT} fontSize={26} fill="#c9a0aa">Карта заблокирована</text>
          </g>
        </Phone>
      </Svg>
    </Cam>
  );
};

// 6. Нажал «Это был я» и позвонил
export const C6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sw = f > 56;
  const press = usePop(24, 10);
  const rip = interpolate(f, [30, 50], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1.02} z1={1.1} ox={540} oy={900}>
      <Neon />
      <Svg>
        <Phone x={540} y={880} screen="#0f1a20" glow={TEAL}>
          <AppHeader />
          {!sw ? (
            <g>
              <rect x={-215} y={-250} width={430} height={200} rx={24} fill="#2a0f18" stroke={RED} strokeWidth={5} />
              <text x={0} y={-130} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#fff">Это вы совершили</text>
              <text x={0} y={-80} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#fff">операцию?</text>
              <g transform="translate(0 110)">
                <circle r={40 + rip * 200} fill={TEAL} opacity={0.35 * (1 - rip)} />
                <rect x={-200} y={-60} width={400} height={120} rx={60} fill={TEAL} transform={`scale(${1 - press * 0.04})`} />
                <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={52} fill="#07211d">Это был я</text>
              </g>
              <rect x={-200} y={230} width={400} height={100} rx={50} fill="none" stroke="#4a5a68" strokeWidth={5} />
              <text x={0} y={296} textAnchor="middle" fontFamily={FONT} fontSize={40} fill="#7d99a6">Не я</text>
            </g>
          ) : (
            <g>
              <circle cx={0} cy={-120} r={110} fill="#1c3a44" stroke={TEAL} strokeWidth={6} />
              <path d="M -40 -150 Q -52 -176 -26 -184 L -8 -156 L -22 -144 Q 0 -100 38 -88 L 50 -104 L 78 -86 Q 74 -62 44 -66 Q -34 -78 -40 -150 Z" fill={TEAL} />
              <text x={0} y={80} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#fff">Поддержка</text>
              <text x={0} y={140} textAnchor="middle" fontFamily={FONT} fontSize={40} fill={TEAL}>00:{String(Math.floor((f - 56) / 30)).padStart(2, "0")}</text>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <rect key={i} x={-180 + i * 42} y={260 - Math.abs(Math.sin(f / 4 + i)) * 60} width={22} height={Math.abs(Math.sin(f / 4 + i)) * 120 + 10} rx={8} fill={TEAL} />
              ))}
            </g>
          )}
        </Phone>
      </Svg>
    </Cam>
  );
};

// 7. Кодовое слово
export const C7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const word = "АРБУЗ".split("");
  return (
    <Cam dur={dur} z0={1} z1={1.1} ox={540} oy={800}>
      <Neon />
      <Svg>
        <rect x={110} y={400} width={860} height={520} rx={44} fill="#0f1a20" stroke={TEAL} strokeWidth={6} />
        <text x={540} y={520} textAnchor="middle" fontFamily={FONT} fontSize={46} fill="#7d99a6">Кодовое слово</text>
        {word.map((ch, i) => {
          const shown = f > 14 + i * 5;
          return (
            <g key={i} transform={`translate(${290 + i * 125} 700)`}>
              <rect x={-52} y={-80} width={104} height={130} rx={20} fill="#18262e" stroke={TEAL} strokeWidth={4} />
              <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={86} fill={shown ? "#fff" : TEAL}>
                {shown ? ch : "•"}
              </text>
            </g>
          );
        })}
        <Bubble x={540} y={260} w={640} lines={["«Арбуз»"]} start={4} tail={1} />
      </Svg>
    </Cam>
  );
};

// 8. Разблокировали за 4 минуты
export const C8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur - 8], [0, 1], clamp);
  const open = interpolate(f, [dur - 30, dur - 14], [0, 1], clamp);
  const sec = Math.round((1 - t) * 240);
  const mm = Math.floor(sec / 60);
  return (
    <Cam dur={dur} z0={1.04} z1={1.14} ox={540} oy={900}>
      <Neon />
      <Svg>
        <g transform="translate(540 700)">
          <circle r={320} fill={TEAL} opacity={0.12 + open * 0.18} />
          <rect x={-250} y={-60} width={500} height={380} rx={50} fill={open > 0.5 ? TEAL : "#3a4a58"} stroke={INK} strokeWidth={8} />
          <path d={`M -130 -60 L -130 -150 A 130 130 0 0 1 130 ${-150 - open * 40} L 130 ${-60 - open * 40}`} fill="none" stroke="#c9d6dd" strokeWidth={42} strokeLinecap="round" />
          <circle cx={0} cy={110} r={44} fill="#0b0f13" />
          <rect x={-10} y={110} width={20} height={80} rx={8} fill="#0b0f13" />
        </g>
        <g transform="translate(540 1130)">
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={120} fill={TEAL}>{String(mm).padStart(2, "0")}:{String(sec % 60).padStart(2, "0")}</text>
        </g>
        {open > 0.9 && <Check x={860} y={420} r={90} start={dur - 16} />}
      </Svg>
    </Cam>
  );
};

// 9. Вернулся к банкомату, снял наличные
export const C9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const bills = [0, 1, 2, 3, 4, 5];
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={900}>
      <Neon />
      <Svg>
        <ATM x={80} y={340} s={0.9} scr="#0f3a2a" screen={
          <g>
            <text x={230} y={170} textAnchor="middle" fontFamily={FONT} fontSize={56} fill="#7dffb8">ВЫДАЧА</text>
            <text x={230} y={236} textAnchor="middle" fontFamily={FONT} fontSize={56} fill="#7dffb8">НАЛИЧНЫХ</text>
            <text x={230} y={296} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="#fff">200 €</text>
          </g>
        } />
        {bills.map((i) => {
          const k = ((f - 10 - i * 6) % 40) / 40;
          const on = f > 10 + i * 6;
          return (
            on && (
              <g key={i} transform={`translate(${260 + i * 30} ${1000 + k * 90}) rotate(${-14 + i * 6})`} opacity={1 - k * 0.5}>
                <rect x={-80} y={-36} width={160} height={72} rx={8} fill="#8fd9a0" stroke={INK} strokeWidth={5} />
                <circle r={20} fill="#5fb978" />
              </g>
            )
          );
        })}
        <G xc={800} s={0.9} look={BIZ} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

// 10. Очередь даже не заметила
export const C10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={540} oy={1000}>
      <Neon />
      <Svg>
        <Queue mood="calm" f={f} />
        <G xc={880} s={0.5} look={BIZ} emotion="relieved" action="wave" ground={GROUND - 10} />
        {[0, 2].map((i) => (
          <text key={i} x={190 + i * 240 + Math.sin(f / 8 + i) * 8} y={560 - ((f + i * 20) % 60)} fontFamily={FONT} fontSize={64} fill="#7d99a6" opacity={0.8}>z</text>
        ))}
      </Svg>
    </Cam>
  );
};

// 11. Ужин оплачен. Отпуск продолжается
export const C11: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const st = usePop(30, 8);
  return (
    <Cam dur={dur + 70} z0={1} z1={1.07} ox={540} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="dk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b2a5a" />
            <stop offset="0.7" stopColor="#ff7a6a" />
            <stop offset="1" stopColor="#ffc68a" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#dk)" />
        <circle cx={800} cy={1000} r={110} fill="#fff1c0" />
        <rect x={0} y={1010} width={W} height={300} fill="#1f3f6a" opacity={0.85} />
        <rect x={0} y={1200} width={W} height={H} fill="#5a3a28" />
        <rect x={120} y={1120} width={840} height={36} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={5} />
        <G xc={340} s={0.8} look={BIZ} emotion="relieved" action="idle" ground={1130} />
        <ellipse cx={720} cy={1110} rx={130} ry={24} fill="#f6f2ea" stroke={INK} strokeWidth={5} />
        <circle cx={660} cy={1084} r={26} fill="#d4563c" />
        <circle cx={730} cy={1080} r={30} fill="#8fd9a0" />
        <g transform={`translate(560 640) rotate(-5) scale(${st})`}>
          <rect x={-190} y={-210} width={380} height={420} rx={14} fill="#fff9e8" stroke={INK} strokeWidth={6} />
          <text x={0} y={-140} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#2a2a3a">ЧЕК</text>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-140} y={-100 + i * 50} width={280} height={12} rx={6} fill="#c9c5b8" />
          ))}
          <rect x={-150} y={70} width={300} height={90} rx={12} fill="none" stroke="#2a9d6a" strokeWidth={8} transform="rotate(-6)" />
          <text x={0} y={140} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#2a9d6a" transform="rotate(-6)">ОПЛАЧЕНО</text>
        </g>
      </Svg>
    </Cam>
  );
};
