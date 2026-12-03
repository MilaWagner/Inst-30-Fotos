import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

export const HUD_LABEL = "ГАЗ";
export const HUD_COLOR = "#7be0b0";
export const VIG = (p: number) => `rgba(10,40,30,${p * 0.6})`;

const TIM: Look = {
  skin: "#f1c9a5",
  skinShade: "#d4a27c",
  hair: "#d9a441",
  top: "#35a58a",
  topDark: "#217a65",
  pants: "#5a6a7a",
  glasses: true,
};
const WORKER: Look = {
  skin: "#e0b08a",
  skinShade: "#c08e68",
  hair: "#4a3a2a",
  top: "#ff8a1f",
  topDark: "#c25f0a",
  pants: "#2f3b52",
  cap: "#ffd400",
  mustache: true,
};
const NEIGHBOR: Look = {
  skin: "#f3d2b8",
  skinShade: "#d6aa8a",
  hair: "#b0b0b8",
  top: "#b07ad6",
  topDark: "#7a4aa0",
  pants: "#6a5a7a",
  glasses: true,
};

const GROUND = 1240;
const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; look?: Look; flip?: boolean; ground?: number; dy?: number; tint?: string }> = ({ xc, s = 0.85, emotion = "calm", action = "idle", look = TIM, flip, ground = GROUND, dy = 0, tint }) => (
  <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground + 8 - 728 * s + dy} scale={s} flip={flip} tint={tint} />
);

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- кухня (светлая, мятно-жёлтая) ----------
const Cloud: React.FC<{ amount: number; ox?: number; oy?: number; dir?: number }> = ({ amount, ox = 770, oy = 800, dir = 0 }) => {
  const f = useCurrentFrame();
  if (amount <= 0) return null;
  return (
    <g>
      {Array.from({ length: 9 }).map((_, i) => {
        const k = ((f * (1.2 + hash(i) * 0.8) + i * 31) % 120) / 120;
        const x = ox + (hash(i + 2) - 0.5) * 260 - dir * k * 520 + Math.sin(f / 14 + i) * 30;
        const y = oy - k * 360 - (dir ? 0 : 0);
        return <circle key={i} cx={x} cy={y} r={46 + hash(i + 7) * 60} fill="#9fe8a8" opacity={(1 - k) * 0.36 * amount} />;
      })}
    </g>
  );
};

const Stove: React.FC<{ knobs?: number[]; pot?: boolean; zoom?: number }> = ({ knobs = [0, 0, 0, 0], pot }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={560} y={760} width={400} height={480} fill="#f4f4f0" stroke={INK} strokeWidth={6} />
      <rect x={560} y={760} width={400} height={44} fill="#cfd6d6" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <ellipse cx={640 + (i % 2) * 160} cy={782 + Math.floor(i / 2) * 0} rx={52} ry={12} fill="#2a2e36" opacity={i < 2 ? 1 : 0} />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={`k${i}`} transform={`translate(${608 + i * 95} 850)`}>
          <circle r={30} fill="#2a2e36" stroke={INK} strokeWidth={5} />
          <line x1={0} y1={0} x2={0} y2={-22} stroke="#fff" strokeWidth={7} strokeLinecap="round" transform={`rotate(${knobs[i] === 1 ? 0 : 90})`} />
        </g>
      ))}
      <rect x={590} y={920} width={340} height={260} rx={14} fill="#dfe6e6" stroke={INK} strokeWidth={6} />
      <rect x={620} y={950} width={280} height={170} rx={10} fill="#8ea4a8" opacity={0.6} />
      {pot && (
        <g>
          <rect x={620} y={690} width={180} height={96} rx={12} fill="#c0392b" stroke={INK} strokeWidth={6} />
          <rect x={606} y={706} width={20} height={20} rx={8} fill="#7e231a" />
          <rect x={796} y={706} width={20} height={20} rx={8} fill="#7e231a" />
          {[0, 1, 2].map((i) => {
            const k = ((f + i * 15) % 45) / 45;
            return <path key={i} d={`M ${670 + i * 40} ${680 - k * 130} q 18 -26 0 -52`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={(1 - k) * 0.8} />;
          })}
        </g>
      )}
    </g>
  );
};

const Kitchen: React.FC<{ gas?: number; openW?: number; evening?: boolean; knobs?: number[]; pot?: boolean; children?: React.ReactNode }> = ({ gas = 0, openW = 0, evening = false, knobs, pot, children }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id="kw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={evening ? "#f2c98a" : "#f7f3c4"} />
          <stop offset="1" stopColor={evening ? "#e0a96a" : "#e5ecb0"} />
        </linearGradient>
        <linearGradient id="kf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b8956a" />
          <stop offset="1" stopColor="#7b5a3a" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#kw)" />
      {/* плитка */}
      {Array.from({ length: 9 }).map((_, r) =>
        Array.from({ length: 10 }).map((__, c) => (
          <rect key={`${r}${c}`} x={c * 110 - 10} y={760 + r * 0} width={0} height={0} fill="none" />
        ))
      )}
      <rect x={0} y={700} width={W} height={540} fill={evening ? "#c9e3d2" : "#bfe8d4"} />
      {Array.from({ length: 5 }).map((_, r) =>
        Array.from({ length: 11 }).map((__, c) => (
          <rect key={`t${r}${c}`} x={c * 100 - 5} y={706 + r * 100} width={92} height={92} rx={6} fill="none" stroke="#97cdb3" strokeWidth={3} />
        ))
      )}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#kf)" />
      <rect x={0} y={GROUND - 24} width={W} height={26} fill="#fff" opacity={0.18} />
      {/* окно */}
      <g>
        <rect x={80} y={380} width={330} height={440} fill={evening ? "#34406e" : "#9fd6ff"} stroke={INK} strokeWidth={8} />
        <rect x={80} y={380 - openW * 0} width={330} height={220 * (1 - openW * 0.0)} fill="none" />
        <rect x={92} y={392 + openW * 150} width={306} height={196} fill={evening ? "#2a3560" : "#bfe6ff"} stroke="#fff" strokeWidth={9} opacity={0.9} />
        <rect x={92} y={600} width={306} height={208} fill={evening ? "#2a3560" : "#bfe6ff"} stroke="#fff" strokeWidth={9} opacity={0.9} />
        <path d={`M 80 380 Q ${140 + Math.sin(f / 6) * 30 * openW} 520 80 ${690}`} fill="#ff9aa8" opacity={0.85} stroke={INK} strokeWidth={4} />
        <path d={`M 410 380 Q ${350 - Math.sin(f / 6 + 1) * 30 * openW} 520 410 ${690}`} fill="#ff9aa8" opacity={0.85} stroke={INK} strokeWidth={4} />
        <rect x={60} y={816} width={370} height={20} rx={8} fill="#e8d8a0" stroke={INK} strokeWidth={5} />
      </g>
      <Stove knobs={knobs} pot={pot} />
      <Cloud amount={gas} oy={880} dir={openW > 0.5 ? 1 : 0} ox={openW > 0.5 ? 700 : 770} />
      {children}
    </Svg>
  );
};

type P = { dur: number };

// 1. Чувствую, блядь, запах газа на кухне
export const K1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={500} oy={1000}>
      <Kitchen gas={1}>
        <G xc={300} s={0.9} emotion="scared" action="wave" />
        {/* запах-завитки к герою */}
        {[0, 1, 2].map((i) => {
          const k = ((f + i * 14) % 42) / 42;
          return <path key={i} d={`M ${560 - k * 160} ${900 + i * 40 - k * 40} q -22 -24 -44 0 q -22 24 -44 0`} fill="none" stroke="#6bbf6e" strokeWidth={9} strokeLinecap="round" opacity={1 - k} />;
        })}
        <text x={300} y={540} textAnchor="middle" fontFamily={FONT} fontSize={110} fill="#2f9e57" stroke={INK} strokeWidth={9} paintOrder="stroke" opacity={interpolate(f, [30, 40], [0, 1], clamp)}>
          ФУ!
        </text>
      </Kitchen>
    </Cam>
  );
};

// 2. Свет выключать не стал — искра
export const K2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const ban = spring({ frame: Math.max(0, f - 12), fps: 30, config: { damping: 10 } });
  return (
    <Cam dur={dur} z0={1} z1={1.08} ox={400} oy={900}>
      <Kitchen gas={0.7}>
        <g transform="translate(420 760)">
          <rect x={-60} y={-90} width={120} height={180} rx={18} fill="#fff" stroke={INK} strokeWidth={7} />
          <rect x={-22} y={-50} width={44} height={86} rx={8} fill="#d9d9d9" stroke={INK} strokeWidth={5} />
          <g transform={`translate(0 0) scale(${ban})`}>
            <circle r={150} fill="none" stroke="#e03e3e" strokeWidth={20} />
            <line x1={-106} y1={106} x2={106} y2={-106} stroke="#e03e3e" strokeWidth={20} strokeLinecap="round" />
          </g>
        </g>
        <g transform={`translate(240 560) scale(${1 + Math.sin(f / 3) * 0.08})`} opacity={interpolate(f, [26, 34], [0, 1], clamp)}>
          <path d="M 20 -80 L -50 10 L -8 10 L -30 80 L 50 -20 L 8 -20 Z" fill="#ffd400" stroke={INK} strokeWidth={6} />
          <text x={10} y={150} textAnchor="middle" fontFamily={FONT} fontSize={60} fill="#e03e3e" stroke={INK} strokeWidth={7} paintOrder="stroke">
            искра
          </text>
        </g>
        <G xc={780} s={0.8} emotion="determined" action="point" flip />
      </Kitchen>
    </Cam>
  );
};

// 3. Окно открыл настежь
export const K3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [6, 30], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={300} oy={900}>
      <Kitchen gas={1 - o * 0.7} openW={o}>
        <G xc={560} s={0.82} emotion="determined" action="point" flip />
        {o > 0.3 && Array.from({ length: 6 }).map((_, i) => {
          const k = ((f * 3 + i * 20) % 90) / 90;
          return <rect key={i} x={520 - k * 520} y={500 + i * 46} width={120} height={8} rx={4} fill="#fff" opacity={(1 - k) * 0.7} />;
        })}
      </Kitchen>
    </Cam>
  );
};

// 4. Конфорки проверил — все закрыты
export const K4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const ks = [0, 1, 2, 3].map((i) => (f > 8 + i * 8 ? 0 : 1));
  return (
    <Cam dur={dur} z0={1.0} z1={1.28} ox={760} oy={900}>
      <Kitchen gas={0.2} openW={1} knobs={ks}>
        <G xc={330} s={0.82} emotion="calm" action="idle" />
        {[0, 1, 2, 3].map((i) => {
          const k = spring({ frame: Math.max(0, f - 14 - i * 8), fps: 30, config: { damping: 9 } });
          return (
            <g key={i} transform={`translate(${608 + i * 95} 770) scale(${k})`}>
              <circle r={26} fill="#3ddc84" stroke={INK} strokeWidth={5} />
              <path d="M -12 2 L -3 12 L 14 -9" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
      </Kitchen>
    </Cam>
  );
};

// 5. Позвонил с лестницы: сто четыре
export const K5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const digits = ["1", "0", "4"].map((d, i) => (f > 20 + i * 12 ? d : ""));
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={540} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="st" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d7dde0" />
            <stop offset="1" stopColor="#aab4b9" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#st)" />
        <rect y={GROUND} width={W} height={H - GROUND} fill="#7c868c" />
        {/* лестница */}
        {Array.from({ length: 6 }).map((_, i) => (
          <g key={i}>
            <rect x={560 + i * 90} y={GROUND - 70 - i * 70} width={540} height={70} fill="#c6ced2" stroke={INK} strokeWidth={5} />
          </g>
        ))}
        <path d="M 540 1120 L 1080 600" stroke="#3a4a5a" strokeWidth={14} />
        <path d="M 540 1060 L 1080 540" stroke="#3a4a5a" strokeWidth={10} />
        <rect x={110} y={500} width={230} height={740} fill="#7a5a3a" stroke={INK} strokeWidth={7} />
        <text x={225} y={640} textAnchor="middle" fontFamily={FONT} fontSize={90} fill="#ffe08a">
          12
        </text>
        <G xc={440} s={0.84} emotion="scared" action="phone" />
        {/* клавиатура */}
        <g transform="translate(790 470)">
          <rect x={-150} y={-90} width={300} height={130} rx={24} fill="#14232e" stroke="#7be0b0" strokeWidth={6} />
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#7be0b0" letterSpacing={14}>
            {digits.join(" ")}
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// ---------- переписка ----------
type Msg = { who: "me" | "op"; lines: string[]; t: number };
const Chat: React.FC<{ msgs: Msg[]; op?: boolean }> = ({ msgs }) => {
  const f = useCurrentFrame();
  const vis = msgs.filter((m) => f >= m.t);
  const y0 = 470;
  let y = y0;
  const items = vis.map((m, i) => {
    const hgt = 50 + m.lines.length * 56;
    const cy = y;
    y += hgt + 36;
    const k = spring({ frame: Math.max(0, f - m.t), fps: 30, config: { damping: 12 } });
    const me = m.who === "me";
    return (
      <g key={i} transform={`translate(${me ? 970 : 130} ${cy}) scale(${k})`} style={{ transformOrigin: "0 0" }}>
        <g transform={`translate(${me ? -(560) : 0} 0)`}>
          <rect width={560} height={hgt} rx={34} fill={me ? "#aef0cc" : "#fff3b0"} stroke={INK} strokeWidth={5} />
          {m.lines.map((l, j) => (
            <text key={j} x={34} y={62 + j * 56} fontFamily={FONT} fontSize={44} fill="#1d2b24">
              {l}
            </text>
          ))}
        </g>
      </g>
    );
  });
  return (
    <g>
      <rect x={90} y={330} width={900} height={910} rx={46} fill="#f6fbf3" stroke={INK} strokeWidth={8} />
      <rect x={90} y={330} width={900} height={110} rx={46} fill="#7be0b0" stroke={INK} strokeWidth={8} />
      <rect x={90} y={400} width={900} height={40} fill="#7be0b0" />
      <circle cx={160} cy={385} r={32} fill="#fff3b0" stroke={INK} strokeWidth={5} />
      <text x={160} y={398} textAnchor="middle" fontFamily={FONT} fontSize={36} fill={INK}>
        1
      </text>
      <text x={220} y={398} fontFamily={FONT} fontSize={44} fill={INK}>
        104 · Газовая служба
      </text>
      {items}
      {vis.length > 0 && f % 40 < 24 && f - vis[vis.length - 1].t > 28 && (
        <g transform={`translate(${vis[vis.length - 1].who === "me" ? 140 : 800} ${y})`}>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={i * 36} cy={0} r={11} fill="#8aa89a" opacity={0.4 + 0.6 * ((Math.floor(f / 6) % 3) === i ? 1 : 0)} />
          ))}
        </g>
      )}
    </g>
  );
};

const M1: Msg = { who: "me", lines: ["Пахнет газом на кухне"], t: 6 };
const M2: Msg = { who: "me", lines: ["Ленина, 5, кв. 12", "3 этаж"], t: 40 };
const M3: Msg = { who: "op", lines: ["Выйдите из квартиры.", "Ничего не включайте."], t: 12 };

// 6. Сказал адрес и этаж
export const K6: React.FC<P> = ({ dur }) => (
  <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={800}>
    <Svg>
      <rect width={W} height={H} fill="#e9f5df" />
      <Chat msgs={[M1, { ...M2, t: 24 }]} />
    </Svg>
  </Cam>
);

// 7. Диспетчер ответила: выйдите, ничего не включайте
export const K7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={800}>
      <Svg>
        <rect width={W} height={H} fill="#e9f5df" />
        <Chat msgs={[{ ...M1, t: -99 }, { ...M2, t: -99 }, { ...M3, t: 14 }]} />
        {f > 60 && (
          <g transform={`translate(840 1080) scale(${spring({ frame: f - 60, fps: 30, config: { damping: 9 } })})`}>
            <circle r={70} fill="#fff3b0" stroke={INK} strokeWidth={6} />
            <path d="M -30 0 L 20 0 M 4 -22 L 26 0 L 4 22" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </Svg>
    </Cam>
  );
};

// 8. Я вышел и постучал соседям
export const K8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const open = interpolate(f, [34, 52], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={540} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#d8e4dc" />
        <rect y={GROUND} width={W} height={H - GROUND} fill="#8a958f" />
        <rect y={GROUND - 20} width={W} height={20} fill="#fff" opacity={0.2} />
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x={90 + i * 640} y={480} width={250} height={760} fill="#8d6a45" stroke={INK} strokeWidth={7} />
            <circle cx={300 + i * 640} cy={880} r={14} fill="#ffd166" />
            <text x={215 + i * 640} y={600} textAnchor="middle" fontFamily={FONT} fontSize={70} fill="#ffe08a">
              {13 + i}
            </text>
          </g>
        ))}
        <rect x={730} y={480} width={250 * (1 - open * 0.8)} height={760} fill="#8d6a45" stroke={INK} strokeWidth={7} />
        {open > 0 && <rect x={730 + 250 * (1 - open * 0.8)} y={480} width={250 * open * 0.8} height={760} fill="#ffe9a0" />}
        {open > 0.5 && (
          <g transform={`translate(${860} 0)`} opacity={open}>
            <G xc={0} s={0.72} look={NEIGHBOR} emotion="shock" action="idle" ground={1240} />
          </g>
        )}
        <G xc={330} s={0.88} emotion="determined" action="knock" />
        {f % 12 < 6 && f > 6 && f < 36 && (
          <text x={190} y={540} textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#ff6b3d" stroke={INK} strokeWidth={8} paintOrder="stroke">
            ТУК-ТУК
          </text>
        )}
      </Svg>
    </Cam>
  );
};

// 9. Бригада приехала за двадцать минут
export const K9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur - 10], [0, 1], { ...clamp, easing: out });
  const cx = -420 + t * 1000;
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={900}>
      <Svg>
        <defs>
          <linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9fd6ff" />
            <stop offset="1" stopColor="#e5f7ff" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#dsky)" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={i * 400 - 40} y={560 - (i % 2) * 120} width={340} height={720} fill={["#c9b8a0", "#b8c4d0", "#d0c0b0"][i]} stroke={INK} strokeWidth={5} />
        ))}
        <rect y={1180} width={W} height={H - 1180} fill="#555d68" />
        <rect y={1176} width={W} height={20} fill="#9aa3ad" />
        <g transform={`translate(${cx} 1240)`}>
          <ellipse cx={200} cy={14} rx={330} ry={26} fill="#000" opacity={0.3} />
          <rect x={-60} y={-250} width={420} height={210} rx={24} fill="#e8412f" stroke={INK} strokeWidth={7} />
          <rect x={360} y={-190} width={150} height={150} rx={22} fill="#e8412f" stroke={INK} strokeWidth={7} />
          <path d="M 380 -170 L 470 -170 L 490 -110 L 380 -110 Z" fill="#9fd6ff" stroke={INK} strokeWidth={5} />
          <rect x={-60} y={-130} width={420} height={50} fill="#fff" opacity={0.9} />
          <text x={150} y={-168} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#fff">
            ГАЗ · 104
          </text>
          <rect x={160} y={-300} width={110} height={34} rx={10} fill={f % 10 < 5 ? "#ff9f1c" : "#7a4a0a"} stroke={INK} strokeWidth={4} />
          {[40, 400].map((wx) => (
            <g key={wx} transform={`translate(${wx} -10)`}>
              <circle r={56} fill="#17171f" stroke={INK} strokeWidth={6} />
              <circle r={26} fill="#aab0c0" />
              <g transform={`rotate(${f * 16})`}>
                <line x1={-22} y1={0} x2={22} y2={0} stroke={INK} strokeWidth={6} />
                <line x1={0} y1={-22} x2={0} y2={22} stroke={INK} strokeWidth={6} />
              </g>
            </g>
          ))}
        </g>
        <g transform="translate(830 560)">
          <circle r={130} fill="#fff7e6" stroke={INK} strokeWidth={8} />
          <path d={`M 0 0 L 0 -110 A 110 110 0 ${t > 0.5 ? 1 : 0} 1 ${Math.sin(t * 2.1 * Math.PI) * 110} ${-Math.cos(t * 2.1 * Math.PI) * 110} Z`} fill="#7be0b0" />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={56} fill={INK}>
            20 мин
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 10. Нашли трещину в шланге
export const K10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const mag = spring({ frame: Math.max(0, f - 10), fps: 30, config: { damping: 11 } });
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={640} oy={900}>
      <Kitchen gas={0.5} openW={1}>
        <G xc={250} s={0.84} look={WORKER} emotion="determined" action="point" />
        {/* шланг */}
        <path d="M 360 1040 Q 560 1100 760 1020 Q 880 960 960 1000" fill="none" stroke="#ff9f1c" strokeWidth={34} strokeLinecap="round" />
        <path d="M 360 1040 Q 560 1100 760 1020 Q 880 960 960 1000" fill="none" stroke="#c76a00" strokeWidth={34} strokeLinecap="round" strokeDasharray="6 22" />
        <g transform={`translate(700 1038) scale(${mag})`}>
          <circle r={130} fill="#bfe8ff" opacity={0.45} stroke={INK} strokeWidth={10} />
          <path d="M -50 -4 L -20 12 L 6 -10 L 34 14 L 56 0" fill="none" stroke="#e03e3e" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <line x1={92} y1={92} x2={170} y2={170} stroke={INK} strokeWidth={22} strokeLinecap="round" />
        </g>
        {[0, 1, 2].map((i) => {
          const k = ((f + i * 14) % 40) / 40;
          return <circle key={i} cx={720 + i * 14} cy={1020 - k * 130} r={16 + k * 20} fill="#9fe8a8" opacity={(1 - k) * 0.7} />;
        })}
      </Kitchen>
    </Cam>
  );
};

// 11. Заменили
export const K11: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const swap = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: out });
  const ck = spring({ frame: Math.max(0, f - 12), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur + 30} z0={1.04} z1={1.0} ox={640} oy={900}>
      <Kitchen gas={0} openW={1}>
        <G xc={250} s={0.84} look={WORKER} emotion="relieved" action="idle" />
        <path d="M 360 1040 Q 560 1100 760 1020 Q 880 960 960 1000" fill="none" stroke="#ffd400" strokeWidth={34} strokeLinecap="round" transform={`translate(0 ${(1 - swap) * 260})`} />
        <path d="M 360 1040 Q 560 1100 760 1020 Q 880 960 960 1000" fill="none" stroke="#ff9f1c" strokeWidth={34} strokeLinecap="round" opacity={1 - swap} transform={`translate(0 ${swap * 260})`} />
        <g transform={`translate(700 880) scale(${ck})`}>
          <circle r={64} fill="#3ddc84" stroke={INK} strokeWidth={6} />
          <path d="M -26 2 L -8 22 L 28 -18" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Kitchen>
    </Cam>
  );
};

// 12. Вечером на кухне пахло только супом
export const K12: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={640} oy={900}>
      <Kitchen evening openW={0} pot knobs={[1, 0, 0, 0]}>
        <G xc={360} s={0.88} emotion="relieved" action="idle" />
        {[0, 1].map((i) => {
          const k = ((f + i * 25) % 70) / 70;
          return (
            <g key={i} transform={`translate(${760 + i * 70} ${620 - k * 150}) scale(${0.8 + k * 0.4})`} opacity={1 - k}>
              <path d="M 0 20 C -40 -10 -34 -40 0 -22 C 34 -40 40 -10 0 20 Z" fill="#ff6b8b" stroke={INK} strokeWidth={4} />
            </g>
          );
        })}
      </Kitchen>
    </Cam>
  );
};

// 13. Я пережил этот день
export const K13: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const st = spring({ frame: Math.max(0, f - 8), fps: 30, config: { damping: 8 } });
  return (
    <Cam dur={dur + 80} z0={1.0} z1={1.08} ox={540} oy={900}>
      <Kitchen evening openW={0} pot knobs={[1, 0, 0, 0]}>
        <G xc={340} s={0.9} emotion="relieved" action="wave" />
        <g transform={`translate(640 520) scale(${st}) rotate(-8)`}>
          <rect x={-300} y={-80} width={600} height={160} rx={26} fill="#fff7e6" stroke="#2f9e57" strokeWidth={10} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={86} fill="#2f9e57">
            ВСЁ ЦЕЛО
          </text>
        </g>
      </Kitchen>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [K1, K2, K3, K4, K5, K6, K7, K8, K9, K10, K11, K12, K13];
export const ANCHORS = ["Чувствую", "Свет", "Окно", "Конфорки", "Позвонил", "Сказал", "Диспетчер", "Я", "Бригада", "Нашли", "Заменили", "Вечером", "Я"];

export const makeEvents = (T: (i: number) => number): { f: string; t: number; vol: number }[] => [
  { f: "braam", t: 0, vol: 0.7 },
  { f: "warn", t: 0.9, vol: 0.4 },
  { f: "pop", t: T(0) + 1.3, vol: 0.5 },
  { f: "click", t: T(1) + 0.4, vol: 0.6 },
  { f: "deny", t: T(1) + 0.6, vol: 0.5 },
  { f: "buzz", t: T(1) + 1.1, vol: 0.4 },
  { f: "metal", t: T(2) + 0.2, vol: 0.5 },
  { f: "whoosh", t: T(2) + 0.5, vol: 0.5 },
  { f: "click", t: T(3) + 0.3, vol: 0.6 },
  { f: "click", t: T(3) + 0.55, vol: 0.6 },
  { f: "click", t: T(3) + 0.8, vol: 0.6 },
  { f: "click", t: T(3) + 1.05, vol: 0.6 },
  { f: "tick", t: T(4) + 0.7, vol: 0.5 },
  { f: "tick", t: T(4) + 1.1, vol: 0.5 },
  { f: "tick", t: T(4) + 1.5, vol: 0.5 },
  { f: "notify", t: T(4) + 2.0, vol: 0.4 },
  { f: "pop", t: T(5) + 0.2, vol: 0.5 },
  { f: "type", t: T(5) + 0.9, vol: 0.5 },
  { f: "pop", t: T(5) + 1.5, vol: 0.5 },
  { f: "notify", t: T(6) + 0.5, vol: 0.5 },
  { f: "ding", t: T(6) + 2.0, vol: 0.4 },
  { f: "knock", t: T(7) + 0.2, vol: 0.7 },
  { f: "knock", t: T(7) + 0.6, vol: 0.7 },
  { f: "knock", t: T(7) + 1.0, vol: 0.7 },
  { f: "click", t: T(7) + 1.4, vol: 0.5 },
  { f: "whoosh", t: T(8) + 0.1, vol: 0.6 },
  { f: "ding", t: T(8) + 1.4, vol: 0.4 },
  { f: "sweep", t: T(9) + 0.3, vol: 0.4 },
  { f: "warn", t: T(9) + 0.8, vol: 0.3 },
  { f: "metal", t: T(10) + 0.2, vol: 0.6 },
  { f: "ding", t: T(10) + 0.5, vol: 0.6 },
  { f: "chime", t: T(11) + 0.3, vol: 0.4 },
  { f: "chime", t: T(12) + 0.3, vol: 0.5 },
  { f: "ding", t: T(12) + 0.6, vol: 0.5 },
];
