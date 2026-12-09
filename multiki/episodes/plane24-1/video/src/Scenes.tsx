import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, clamp } from "./Common";

export const HUD_LABEL = "БОЛТАНКА";
export const HUD_COLOR = "#ffb020";
export const VIG = (p: number) => `rgba(10,14,34,${p})`;

// новая героиня: Лена, бирюзовый свитер, пучок
const LENA: Look = {
  skin: "#f0c4a0",
  skinShade: "#d19a76",
  hair: "#2b1b17",
  top: "#2f9aa0",
  topDark: "#1f6e75",
  pants: "#3a3f66",
  bun: true,
  lashes: true,
};

const SEAT = "#8a2f45";
const SEAT_D = "#5e1d2f";
const SEATY = 1090; // уровень бёдер сидящей героини
const HS = 0.85;
const HXC = 400;
const heroY = SEATY - 520 * HS;

const L: React.FC<{ emotion?: Emotion; action?: Action; speak?: boolean; dy?: number; xc?: number }> = ({ emotion = "calm", action = "idle", speak, dy = 0, xc = HXC }) => (
  <Hero emotion={emotion} action={action} look={LENA} x={xc - 200 * HS} y={heroY + dy} scale={HS} speak={speak} />
);

const Cloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity={0.95}>
    <ellipse cx={0} cy={0} rx={120} ry={44} />
    <ellipse cx={-70} cy={12} rx={80} ry={36} />
    <ellipse cx={80} cy={14} rx={90} ry={36} />
    <ellipse cx={10} cy={-30} rx={70} ry={38} />
  </g>
);

// салон: стена, багажная полка, иллюминатор, спинка кресла за героиней
const Cabin: React.FC<{ children?: React.ReactNode; front?: boolean; back?: boolean; floorOnly?: boolean; behind?: React.ReactNode; seatX?: number }> = ({ children, front = true, back = true, behind }) => (
  <Svg>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4aa3e8" />
        <stop offset="1" stopColor="#bfe3fb" />
      </linearGradient>
      <clipPath id="win">
        <rect x={700} y={520} width={250} height={340} rx={110} />
      </clipPath>
    </defs>
    <rect width={W} height={H} fill="#d6dce6" />
    <rect y={0} width={W} height={430} fill="#eef0f5" />
    <rect y={250} width={W} height={180} rx={40} fill="#f7f8fb" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={i * 270 + 20} y1={262} x2={i * 270 + 20} y2={420} stroke="#c3c9d6" strokeWidth={5} />
    ))}
    <rect x={680} y={500} width={290} height={380} rx={130} fill="#c3c9d6" stroke={INK} strokeWidth={6} />
    <g clipPath="url(#win)">
      <rect x={700} y={520} width={250} height={340} fill="url(#sky)" />
      <circle cx={880} cy={600} r={46} fill="#ffe27a" />
      <Cloud x={780} y={760} s={0.5} />
    </g>
    {behind}
    {back && (
      <g>
        <rect x={HXC - 190} y={640} width={380} height={460} rx={90} fill={SEAT_D} stroke={INK} strokeWidth={6} />
        <rect x={HXC - 150} y={560} width={300} height={140} rx={60} fill={SEAT_D} stroke={INK} strokeWidth={6} />
      </g>
    )}
    {children}
    {front && (
      <g>
        <rect x={0} y={SEATY} width={W} height={H - SEATY} fill="#4a5568" />
        <rect x={HXC - 260} y={SEATY - 4} width={520} height={120} rx={50} fill={SEAT} stroke={INK} strokeWidth={6} />
        <rect x={HXC - 260} y={SEATY + 100} width={520} height={H} fill={SEAT_D} stroke={INK} strokeWidth={6} />
        <rect x={HXC - 300} y={SEATY - 40} width={50} height={150} rx={22} fill="#2f3540" stroke={INK} strokeWidth={5} />
        <rect x={HXC + 250} y={SEATY - 40} width={50} height={150} rx={22} fill="#2f3540" stroke={INK} strokeWidth={5} />
      </g>
    )}
  </Svg>
);

const Belt: React.FC<{ k?: number }> = ({ k = 1 }) => {
  const w = 190 * HS * 1.0 * 1.28 * k;
  const x0 = HXC - 100 * HS * 1.28;
  return (
    <g>
      <rect x={x0} y={SEATY - 40} width={w} height={26} rx={8} fill="#ff9f1c" stroke={INK} strokeWidth={5} />
      {k >= 1 && <rect x={HXC - 24} y={SEATY - 46} width={48} height={38} rx={8} fill="#cfd5de" stroke={INK} strokeWidth={5} />}
    </g>
  );
};

const Sign: React.FC<{ x: number; y: number; on: boolean; s?: number }> = ({ x, y, on, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-95} y={-60} width={190} height={120} rx={22} fill="#20242e" stroke={INK} strokeWidth={6} />
    <circle cx={-45} cy={0} r={34} fill={on ? "#ff3b30" : "#444a58"} />
    {on && <circle cx={-45} cy={0} r={52} fill="#ff3b30" opacity={0.35} />}
    {/* значок ремня */}
    <circle cx={-45} cy={-16} r={7} fill={on ? "#fff" : "#6b7280"} />
    <rect x={-58} y={-8} width={26} height={22} rx={6} fill={on ? "#fff" : "#6b7280"} />
    <rect x={-8} y={-6} width={90} height={12} rx={6} fill={on ? "#ff3b30" : "#444a58"} opacity={0.0} />
    <text x={32} y={9} fontFamily={FONT} fontSize={28} fill={on ? "#fff" : "#7a8190"} textAnchor="middle">
      {on ? "ВКЛ" : "ВЫКЛ"}
    </text>
  </g>
);

const Check: React.FC<{ x: number; y: number; ok: boolean; s?: number }> = ({ x, y, ok, s = 1 }) => {
  const f = useCurrentFrame();
  const p = spring({ frame: f, fps: 30, config: { damping: 9 } });
  return (
    <g transform={`translate(${x} ${y}) scale(${p * s})`}>
      <circle r={52} fill={ok ? "#2ecc71" : "#e03e3e"} stroke={INK} strokeWidth={7} />
      {ok ? (
        <path d="M -24 2 L -6 22 L 28 -18" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M -22 -22 L 22 22 M 22 -22 L -22 22" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" />
      )}
    </g>
  );
};

type P = { dur: number };

// 1. Не пристегнёшься — болтанка выкинет тебя из кресла!
export const S1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const up = interpolate(f, [60, 76, 90, 104], [0, -175, -175, 0], clamp);
  const hit = f >= 76 && f < 92;
  return (
    <Cam dur={dur} z0={1.0} z1={1.06} ox={540} oy={800}>
      <Cabin>
        <L emotion={f >= 58 ? "shock" : "scared"} action={f >= 58 ? "panic" : "idle"} speak dy={up} />
        {hit && (
          <g transform={`translate(${HXC} 450)`}>
            <path d="M -70 0 L -20 -30 L 0 -80 L 20 -30 L 70 0 L 20 20 L 0 70 L -20 20 Z" fill="#ffd23f" stroke={INK} strokeWidth={6} opacity={0.9} />
          </g>
        )}
      </Cabin>
    </Cam>
  );
};

const Plane: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M -230 -20 L -300 -150 L -240 -150 L -120 -30 Z" fill="#e8ecf2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -40 10 L -160 110 L -90 110 L 60 20 Z" fill="#cbd3de" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -270 0 Q -270 -50 -200 -52 L 170 -52 Q 290 -40 310 10 Q 290 56 150 56 L -200 56 Q -270 56 -270 0 Z" fill="#fff" stroke={INK} strokeWidth={7} />
    <path d="M 200 -44 Q 290 -38 306 8 L 190 8 Z" fill="#9fb6d6" stroke={INK} strokeWidth={5} />
    {[-150, -100, -50, 0, 50, 100, 150].map((cx) => (
      <circle key={cx} cx={cx} cy={-10} r={12} fill="#6fa8dc" stroke={INK} strokeWidth={4} />
    ))}
    <path d="M -270 24 L 300 24" stroke="#e03e3e" strokeWidth={9} />
  </g>
);

// 2. Она бьёт внезапно, даже в ясном небе
export const S2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const drop = interpolate(f, [8, 20, 34, 52], [0, 150, 150, 0], clamp);
  const arrow = interpolate(f, [8, 20], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1.0} z1={1.07} ox={540} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3f94e0" />
            <stop offset="1" stopColor="#c9e8fb" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#sky2)" />
        <circle cx={200} cy={460} r={90} fill="#ffe27a" />
        <Cloud x={820} y={1000} s={0.9} />
        <Cloud x={180} y={1100} s={0.7} />
        <g opacity={arrow}>
          {[300, 540, 780].map((x, i) => (
            <g key={i} transform={`translate(${x} ${760 + drop * 0.3})`}>
              <path d="M -30 0 L 30 0 L 30 90 L 60 90 L 0 160 L -60 90 L -30 90 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={0.85} />
            </g>
          ))}
        </g>
        <Plane x={540} y={760 + drop + Math.sin(f / 3) * 6} rot={drop > 60 ? 4 : -1} />
        <g transform="translate(540 1130)">
          <rect x={-300} y={-52} width={600} height={104} rx={52} fill="#fff" stroke={INK} strokeWidth={7} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={56} fill={INK}>
            ЧИСТОЕ НЕБО
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 3. Первое: ремень застёгнут, даже если табло погашено
export const S3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [34, 46], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1.0} z1={1.07} ox={540} oy={850}>
      <Cabin>
        <L emotion="calm" speak />
        {k > 0 && <Belt k={k} />}
        <Sign x={800} y={340} on={false} s={1.1} />
        {f > 125 && <Check x={760} y={900} ok />}
      </Cabin>
    </Cam>
  );
};

// 4. Второе: затяни низко, на бёдрах
export const S4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 4) * 0.08;
  return (
    <Cam dur={dur} z0={1.0} z1={1.08} ox={540} oy={900}>
      <Cabin>
        <L emotion="determined" speak />
        <Belt />
        <g transform={`translate(${HXC} ${SEATY - 28}) scale(${pulse})`}>
          <ellipse rx={175} ry={46} fill="none" stroke="#2ecc71" strokeWidth={8} strokeDasharray="18 10" />
        </g>
        <g transform="translate(715 1000)">
          <path d="M 0 0 L -90 40" stroke="#2ecc71" strokeWidth={9} strokeLinecap="round" />
        </g>
        <Check x={780} y={960} ok />
        {f > 40 && <Check x={120} y={900} ok={false} s={0.8} />}
        {f > 40 && <path d="M 175 905 L 235 915" stroke="#e03e3e" strokeWidth={8} strokeLinecap="round" />}
      </Cabin>
    </Cam>
  );
};

const Item: React.FC<{ kind: "cup" | "phone" | "laptop"; x: number; y: number; r: number }> = ({ kind, x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    {kind === "cup" && (
      <>
        <path d="M -34 -44 L 34 -44 L 26 44 L -26 44 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-34} y={-58} width={68} height={16} rx={6} fill="#c8553d" stroke={INK} strokeWidth={5} />
      </>
    )}
    {kind === "phone" && <rect x={-26} y={-46} width={52} height={92} rx={12} fill="#2f3540" stroke={INK} strokeWidth={6} />}
    {kind === "laptop" && (
      <>
        <rect x={-62} y={-40} width={124} height={80} rx={8} fill="#aab3c2" stroke={INK} strokeWidth={6} />
        <rect x={-50} y={-30} width={100} height={58} rx={4} fill="#6fa8dc" />
      </>
    )}
  </g>
);

// 5. Третье: вещи под кресло, иначе летят как снаряды
export const S5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const slide = interpolate(f, [40, 62], [0, 1], clamp);
  const bagX = 540 + slide * 160;
  const bagY = SEATY - 70 + slide * 190;
  const fly = (f - 82) / 40;
  const flying = f >= 82;
  const items = [
    { kind: "cup" as const, dx: 0, dy: 0, sp: 1 },
    { kind: "phone" as const, dx: 90, dy: 60, sp: 0.8 },
    { kind: "laptop" as const, dx: -80, dy: 120, sp: 0.9 },
  ];
  return (
    <Cam dur={dur} z0={1.0} z1={1.06} ox={540} oy={900}>
      <Cabin>
        <L emotion={f >= 82 ? "scared" : "calm"} action="idle" speak />
        {!flying && f < 70 && (
          <g transform={`translate(${bagX} ${bagY})`}>
            <rect x={-70} y={-60} width={140} height={120} rx={28} fill="#e8a33d" stroke={INK} strokeWidth={6} />
            <rect x={-40} y={-84} width={80} height={36} rx={16} fill="none" stroke={INK} strokeWidth={7} />
            <rect x={-46} y={0} width={92} height={36} rx={10} fill="#c98621" stroke={INK} strokeWidth={5} />
          </g>
        )}
        <Belt />
        {f >= 70 && f < 82 && <Check x={780} y={900} ok />}
        {flying &&
          items.map((it, i) => {
            const t = Math.max(0, fly) * it.sp;
            return <Item key={i} kind={it.kind} x={470 + it.dx + t * 520} y={960 + it.dy * 0.4 - Math.sin(Math.min(t, 1.3) * 2.2) * 560} r={t * 420} />;
          })}
      </Cabin>
      {/* сумка скрывается за передней частью кресла */}
    </Cam>
  );
};

// 6. Четвёртое: табло загорелось — вернись на место
export const S6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const lit = f >= 12;
  const walk = interpolate(f, [4, 78], [120, 430], clamp);
  const arrived = f >= 78;
  const G = 1230;
  const s = 0.55;
  return (
    <Cam dur={dur} z0={1.0} z1={1.06} ox={540} oy={850}>
      <Cabin front={false} back={false}>
        <rect y={G + 10} width={W} height={H - G} fill="#4a5568" />
        {/* кресло справа */}
        <g>
          <rect x={640} y={820} width={320} height={420} rx={80} fill={SEAT} stroke={INK} strokeWidth={6} />
          <rect x={660} y={700} width={280} height={200} rx={70} fill={SEAT_D} stroke={INK} strokeWidth={6} />
        </g>
        <Sign x={540} y={340} on={lit} s={1.3} />
        <Hero emotion={lit ? "scared" : "calm"} action={arrived ? "idle" : "march"} look={LENA} x={walk - 200 * s} y={G - 728 * s} scale={s} speak />
        <g transform="translate(560 780)">
          <path d="M -40 0 L 40 0 L 40 -26 L 100 24 L 40 74 L 40 48 L -40 48 Z" fill="#ffd23f" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={arrived ? 0 : 1} />
        </g>
      </Cabin>
    </Cam>
  );
};

// 7. В следующем видео — землетрясение
export const S7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: Math.max(0, f - 6), fps: 30, config: { damping: 9 } });
  const sh = Math.sin(f * 1.7) * 7;
  return (
    <Cam dur={dur} z0={1.0} z1={1.06} ox={540} oy={900}>
      <Svg>
        <rect width={W} height={H} fill="#243452" />
        <rect y={1230} width={W} height={H - 1230} fill="#141c2e" />
        <g transform={`translate(${sh} 0)`}>
          <rect x={300} y={780} width={440} height={450} fill="#c9a37a" stroke={INK} strokeWidth={8} />
          <path d="M 270 790 L 520 620 L 770 790 Z" fill="#a8483a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <rect x={360} y={860} width={90} height={110} fill="#8fc6e8" stroke={INK} strokeWidth={6} />
          <rect x={590} y={860} width={90} height={110} fill="#8fc6e8" stroke={INK} strokeWidth={6} />
          <rect x={480} y={1060} width={90} height={170} fill="#6b4a2a" stroke={INK} strokeWidth={6} />
          <path d="M 520 790 L 500 870 L 540 920 L 505 1000" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <path d="M 0 1235 L 300 1230 L 330 1250 L 700 1240 L 740 1262 L 1080 1250" fill="none" stroke={INK} strokeWidth={8} />
        <g transform={`translate(540 480) scale(${pop}) rotate(-3)`}>
          <rect x={-360} y={-70} width={720} height={140} rx={28} fill="#ffd23f" stroke={INK} strokeWidth={8} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={64} fill={INK}>
            СЛЕДУЮЩЕЕ ВИДЕО
          </text>
        </g>
      </Svg>
    </Cam>
  );
};

// 8. Перешли тому, кто боится летать, и подпишись
export const S8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = spring({ frame: Math.max(0, f - 4), fps: 30, config: { damping: 9 } });
  const b = spring({ frame: Math.max(0, f - 70), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur + 80} z0={1.0} z1={1.05} ox={540} oy={900}>
      <Cabin>
        <L emotion="relieved" action="wave" />
        <Belt />
        <g transform={`translate(790 330) scale(${a})`}>
          <circle r={95} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <path d="M -44 8 L 50 -34 L 18 48 L 2 12 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
        <g transform={`translate(790 960) scale(${b})`}>
          <rect x={-190} y={-60} width={380} height={120} rx={60} fill="#e03e3e" stroke={INK} strokeWidth={8} />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontSize={52} fill="#fff">
            ПОДПИШИСЬ
          </text>
        </g>
      </Cabin>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [S1, S2, S3, S4, S5, S6, S7, S8];
export const ANCHORS = ["Не", "Она", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];

// звуки: только из multiki/library (reel-sfx, sonniss), t — секунды
export const makeEvents = (T: (i: number) => number): { f: string; t: number; vol: number }[] => {
  const E = (t: number, f: string, vol = 1) => ({ t, f, vol });
  return [
    E(1.95, "drop.wav", 1.0),
    E(3.0, "impact.wav", 1.1),
    E(4.1, "drop2.wav", 0.9),
    E(T(2) + 0.1, "pop.wav", 0.9),
    E(11.2, "latch.wav", 1.1),
    E(14.9, "pop.wav", 0.8),
    E(T(3) + 0.1, "pop.wav", 0.9),
    E(17.8, "pop.wav", 0.8),
    E(T(4) + 0.1, "pop.wav", 0.9),
    E(20.2, "swipe.wav", 0.8),
    E(20.4, "rustle.wav", 0.6),
    E(21.4, "debris.wav", 0.6),
    E(22.8, "thud.wav", 0.5),
    E(T(5) + 0.1, "pop.wav", 0.9),
    E(25.0, "ding.wav", 1.0),
    E(T(6) + 0.1, "pop.wav", 0.8),
    E(28.9, "boom.wav", 0.5),
    E(29.1, "debris.wav", 0.4),
    E(T(7) + 0.1, "pop.wav", 0.8),
    E(T(7) + 2.6, "pop.wav", 0.8),
    ...[0, 5, 10, 15, 20, 25, 30].map((t) => E(t, "ambient.wav", 0.22)),
  ];
};
