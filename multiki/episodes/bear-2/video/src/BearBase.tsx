import React, { useContext } from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look, SceneStart } from "./Hero3";
import { Bear, BearMode } from "./Bear";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import timings from "./timings.json";

const GROUND = 1150;
const norm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
export const tw = (word: string, nth = 1) => {
  const ws = (timings as any).words as { w: string; s: number }[];
  let c = 0;
  for (const w of ws) if (norm(w.w) === norm(word) && ++c === nth) return w.s;
  throw new Error("word not found " + word);
};
const useAbs = () => {
  const f = useCurrentFrame();
  const st = useContext(SceneStart);
  return (st + f) / 30;
};

const VILL: Look = {
  skin: "#e8b48c",
  skinShade: "#c98f68",
  hair: "#4a3a2a",
  top: "#3f8a58",
  topDark: "#285a39",
  pants: "#3d3a4a",
  beard: "#7b5a3a",
};

export const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; flip?: boolean; ground?: number; body?: boolean }> = ({
  xc,
  s = 0.62,
  emotion = "calm",
  action = "idle",
  flip,
  ground = GROUND,
  body = true,
}) => <Hero emotion={emotion} action={action} look={VILL} x={xc - 200 * s} y={ground + 8 - 728 * s} scale={s} flip={flip} body={body} />;

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Spruce: React.FC<{ x: number; base: number; h: number; fill: string }> = ({ x, base, h, fill }) => (
  <g>
    <rect x={x - 8} y={base - 20} width={16} height={30} fill="#1a1020" />
    {[0, 1, 2, 3].map((i) => {
      const w = (h * 0.36) * (1 - i * 0.2);
      const y = base - h * 0.28 * i;
      return <polygon key={i} points={`${x - w},${y} ${x + w},${y} ${x},${y - h * 0.4}`} fill={fill} />;
    })}
  </g>
);

export const Snow: React.FC<{ n?: number }> = ({ n = 70 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const sp = 3 + hash(i + 7) * 5;
        const y = (hash(i + 99) * H + f * sp) % H;
        const x = (hash(i) * W + Math.sin(f / 22 + i) * 34 + f * 1.2) % W;
        return <circle key={i} cx={x} cy={y} r={2 + hash(i + 3) * 4} fill="#fff" opacity={0.55 + hash(i + 5) * 0.4} />;
      })}
    </>
  );
};

type DoorState = "closed" | "open";
export const Village: React.FC<{ door?: DoorState; lit?: number; peek?: boolean }> = ({ door = "closed", lit = 0.8, peek }) => (
  <>
    <defs>
      <linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1a2250" />
        <stop offset="0.55" stopColor="#5b4a8a" />
        <stop offset="0.82" stopColor="#f09a6a" />
        <stop offset="1" stopColor="#f6c490" />
      </linearGradient>
      <linearGradient id="vsnow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#dbe6f7" />
        <stop offset="1" stopColor="#8d9fc8" />
      </linearGradient>
      <radialGradient id="vglow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd98a" stopOpacity={0.85} />
        <stop offset="1" stopColor="#ffd98a" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} fill="url(#vsky)" />
    <circle cx={190} cy={760} r={120} fill="#ffe2b0" opacity={0.5} />
    <circle cx={190} cy={760} r={56} fill="#fff1cf" />
    {/* дальний лес */}
    {Array.from({ length: 16 }).map((_, i) => (
      <Spruce key={`a${i}`} x={i * 80 - 20 + hash(i) * 30} base={930} h={200 + hash(i + 2) * 150} fill="#3b3568" />
    ))}
    {Array.from({ length: 12 }).map((_, i) => (
      <Spruce key={`b${i}`} x={i * 110 - 30 + hash(i + 40) * 40} base={1010} h={300 + hash(i + 8) * 190} fill="#1f1d44" />
    ))}
    <rect x={0} y={1000} width={W} height={H - 1000} fill="url(#vsnow)" />
    <path d="M 0 1010 Q 300 980 560 1012 T 1080 1000 L 1080 1040 L 0 1040 Z" fill="#eef3fb" />
    {/* дом */}
    <g>
      <rect x={640} y={560} width={520} height={GROUND - 560} fill="#7a4f33" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={640} y1={600 + i * 62} x2={1160} y2={600 + i * 62} stroke="#5d3a24" strokeWidth={5} />
      ))}
      <polygon points="610,575 900,360 1190,575" fill="#e8eef8" stroke={INK} strokeWidth={6} />
      <polygon points="610,575 900,360 1190,575 1190,600 610,600" fill="none" />
      <rect x={610} y={565} width={580} height={26} fill="#cfd9ee" stroke={INK} strokeWidth={5} />
      {/* окно */}
      <rect x={690} y={690} width={130} height={150} fill="#ffd27a" stroke={INK} strokeWidth={6} opacity={0.4 + lit * 0.6} />
      <rect x={690} y={690} width={130} height={150} fill="none" stroke="#3a2416" strokeWidth={8} />
      <line x1={755} y1={690} x2={755} y2={840} stroke="#3a2416" strokeWidth={6} />
      <line x1={690} y1={765} x2={820} y2={765} stroke="#3a2416" strokeWidth={6} />
      <ellipse cx={755} cy={770} rx={200} ry={200} fill="url(#vglow)" opacity={lit * 0.6} />
      {/* дверь */}
      <rect x={860} y={690} width={150} height={GROUND - 690} fill={door === "open" ? "#2a1a10" : "#4a2e1c"} stroke={INK} strokeWidth={6} />
      {door === "open" ? (
        <>
          <rect x={870} y={700} width={130} height={GROUND - 700} fill="#ffcf7a" opacity={0.85} />
          <polygon points={`860,690 905,705 905,${GROUND} 860,${GROUND}`} fill="#6a4128" stroke={INK} strokeWidth={5} />
        </>
      ) : (
        <>
          <rect x={874} y={706} width={122} height={190} rx={6} fill="#5d3a24" stroke="#2f1c10" strokeWidth={4} />
          <rect x={874} y={920} width={122} height={190} rx={6} fill="#5d3a24" stroke="#2f1c10" strokeWidth={4} />
          <circle cx={982} cy={930} r={9} fill="#ffd98a" stroke={INK} strokeWidth={3} />
        </>
      )}
      {/* крыльцо */}
      <rect x={830} y={GROUND - 14} width={210} height={30} fill="#9a6a44" stroke={INK} strokeWidth={5} />
      {peek && (
        <g clipPath="url(#winclip)">
          <G xc={755} s={0.36} emotion="relieved" body={false} ground={975} />
        </g>
      )}
    </g>
    {/* забор */}
    {Array.from({ length: 9 }).map((_, i) => (
      <g key={i}>
        <rect x={20 + i * 80} y={1090} width={20} height={70} fill="#8a5d3d" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <rect x={0} y={1112} width={W} height={12} fill="#8a5d3d" stroke={INK} strokeWidth={3} />
    <defs>
      <clipPath id="winclip">
        <rect x={694} y={694} width={122} height={142} />
      </clipPath>
    </defs>
  </>
);

export const Badge: React.FC<{ n: string; text: string; color?: string; wide?: number }> = ({ n, text, color = "#5ee7ff", wide = 730 }) => {
  const f = useCurrentFrame();
  const sp = spring({ frame: f - 3, fps: 30, config: { damping: 11, mass: 0.6 } });
  return (
    <g transform={`translate(70 372) scale(${interpolate(sp, [0, 1], [0.4, 1])})`} opacity={Math.min(1, sp * 1.6)}>
      <rect x={0} y={0} width={wide} height={118} rx={59} fill="rgba(14,12,34,0.82)" stroke={color} strokeWidth={6} />
      <circle cx={59} cy={59} r={44} fill={color} />
      <text x={59} y={78} textAnchor="middle" fontFamily={FONT} fontSize={58} fill={INK}>
        {n}
      </text>
      <text x={124} y={79} fontFamily={FONT} fontSize={text.length > 14 ? 46 : 54} fill="#fff" letterSpacing={2}>
        {text}
      </text>
    </g>
  );
};

export const Cross: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => {
  const k = interpolate(t, [0, 8], [0, 1], clamp);
  return (
    <g transform={`translate(${x} ${y}) scale(${0.5 + k * 0.5})`} opacity={k}>
      <circle r={r} fill="none" stroke="#ff4d6d" strokeWidth={14} />
      <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} stroke="#ff4d6d" strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};

export const Scene: React.FC<{ dur: number; z0?: number; z1?: number; px?: number; py?: number; ox?: number; oy?: number; children: React.ReactNode }> = ({
  dur,
  children,
  ...cam
}) => (
  <Cam dur={dur} {...cam}>
    <Svg>{children}</Svg>
  </Cam>
);

// ---------------- B1: «Медведь у крыльца» ----------------
export const B1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const bx = interpolate(f, [0, dur], [200, 560], { ...clamp, easing: out });
  const sp = spring({ frame: f - 6, fps: 30, config: { damping: 9 } });
  return (
    <Scene dur={dur} z0={1.02} z1={1.2} ox={620} oy={900}>
      <Village />
      <Bear x={bx} y={GROUND + 30} mode="walk" s={1.0} />
      <G xc={790} s={0.62} emotion="scared" />
      <g transform={`translate(790 640) scale(${sp})`}>
        <circle r={46} fill="#ff4d6d" stroke={INK} strokeWidth={6} />
        <text y={20} textAnchor="middle" fontFamily={FONT} fontSize={66} fill="#fff">!</text>
      </g>
      <Snow />
    </Scene>
  );
};

// ---------------- B2: «Он не злой, он голодный» ----------------
export const B2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbs();
  const hungryAt = tw("голодный");
  const hungry = t >= hungryAt - 0.1;
  const sp = spring({ frame: f - Math.round((hungryAt - 0.1 - (t - f / 30)) * 30), fps: 30, config: { damping: 10 } });
  const wob = Math.sin(f * 1.2) * 4;
  return (
    <Scene dur={dur} z0={1.0} z1={1.28} ox={540} oy={900} px={-60}>
      <Village />
      <Bear x={500} y={GROUND + 30} mode="sniff" s={1.0} drool={hungry} hungry={hungry} />
      <G xc={790} s={0.62} emotion="scared" />
      {hungry && (
        <>
          <g transform={`translate(${380 + wob} 700) scale(${Math.max(0.01, sp)})`}>
            <ellipse cx={0} cy={0} rx={120} ry={80} fill="#fff" stroke={INK} strokeWidth={6} />
            <circle cx={90} cy={96} r={14} fill="#fff" stroke={INK} strokeWidth={5} />
            <circle cx={120} cy={126} r={8} fill="#fff" stroke={INK} strokeWidth={4} />
            <rect x={-26} y={-8} width={60} height={18} rx={9} fill="#c0392b" stroke={INK} strokeWidth={4} transform="rotate(-24)" />
            <circle cx={-34} cy={-4} r={20} fill="#e07a6a" stroke={INK} strokeWidth={4} />
          </g>
          <text x={560 + wob} y={1000} fontFamily={FONT} fontSize={64} fill="#ffd166" stroke={INK} strokeWidth={10} paintOrder="stroke" textAnchor="middle" transform={`rotate(${wob / 2} 560 1000)`}>
            ГРРР…
          </text>
        </>
      )}
      <Snow />
    </Scene>
  );
};

// ---------------- B3: «Не беги» ----------------
export const B3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbs();
  const hx = interpolate(f, [0, dur], [640, 1010], { ...clamp });
  const bx = interpolate(f, [8, dur], [120, 700], { ...clamp, easing: out });
  const stamp = spring({ frame: f - Math.round((tw("беги") - (t - f / 30)) * 30), fps: 30, config: { damping: 9, mass: 0.7 } });
  return (
    <Scene dur={dur} z0={1.05} z1={1.0} ox={540} oy={900}>
      <Village />
      {Array.from({ length: 5 }).map((_, i) => (
        <rect key={i} x={hx - 220 - ((f * 14 + i * 90) % 220)} y={800 + i * 70} width={120} height={6} rx={3} fill="#fff" opacity={0.6} />
      ))}
      <Bear x={bx} y={GROUND + 30} mode="lunge" s={1.0} hungry />
      <G xc={hx} s={0.62} emotion="shock" action="march" />
      <g transform={`translate(520 520) rotate(-6) scale(${Math.max(0.01, stamp)})`}>
        <rect x={-340} y={-90} width={680} height={180} rx={30} fill="rgba(255,77,109,0.92)" stroke="#fff" strokeWidth={10} />
        <text y={36} textAnchor="middle" fontFamily={FONT} fontSize={118} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke">
          НЕ БЕГИ
        </text>
      </g>
      <Snow n={90} />
    </Scene>
  );
};

// ---------------- B4: «Первое. Замри» ----------------
export const B4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbs();
  const bx = interpolate(f, [0, 60], [160, 330], { ...clamp, easing: out });
  const talk = t >= tw("Говори") - 0.05;
  const pulse = (f / 8) % 3;
  return (
    <Scene dur={dur} z0={1.0} z1={1.12} ox={560} oy={950}>
      <Village />
      <Bear x={bx} y={GROUND + 30} mode={f < 60 ? "walk" : "idle"} s={1.0} />
      <G xc={690} s={0.62} emotion="determined" />
      {talk &&
        [0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M ${650 - i * 34} ${815 - 24 - i * 8} Q ${620 - i * 40 - 10} 815 ${650 - i * 34} ${815 + 24 + i * 8}`}
            fill="none"
            stroke="#5ee7ff"
            strokeWidth={8}
            strokeLinecap="round"
            opacity={Math.max(0, 1 - Math.abs(pulse - i) * 0.6)}
          />
        ))}
      <Badge n="1" text="ЗАМРИ" />
      <Snow />
    </Scene>
  );
};

// ---------------- B5: «Второе. Не кидай ему еду» ----------------
export const B5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbs();
  const showX = t >= tw("кидай") - 0.1;
  const sign = t >= tw("здесь") - 0.05;
  const sp = spring({ frame: f - Math.round((tw("здесь") - 0.05 - (t - f / 30)) * 30), fps: 30, config: { damping: 10 } });
  return (
    <Scene dur={dur} z0={1.02} z1={1.14} ox={520} oy={950}>
      <Village />
      <Bear x={340} y={GROUND + 30} mode={sign ? "sit" : "idle"} s={1.0} hungry={!sign} />
      <G xc={690} s={0.62} emotion="scared" action="hold" />
      <ellipse cx={690} cy={1000} rx={52} ry={26} fill="#e0b070" stroke={INK} strokeWidth={5} />
      <path d="M 660 996 L 676 984 M 690 998 L 706 986 M 716 996 L 728 988" stroke="#a87a3c" strokeWidth={5} strokeLinecap="round" />
      {showX && <Cross x={690} y={1000} r={90} t={f - Math.round((tw("кидай") - 0.1 - (t - f / 30)) * 30)} />}
      {sign && (
        <g transform={`translate(330 620) scale(${Math.max(0.01, sp)})`}>
          <rect x={-190} y={-60} width={380} height={110} rx={18} fill="#8a5d3d" stroke={INK} strokeWidth={6} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={50} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">
            ТУТ КОРМЯТ
          </text>
        </g>
      )}
      <Badge n="2" text="НЕ КОРМИ" color="#ffd166" />
      <Snow />
    </Scene>
  );
};

// ---------------- B6: «Третье. Руки вверх, назад» ----------------
export const B6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbs();
  const up = t >= tw("Подними") - 0.05;
  const s = interpolate(t, [tw("стань"), tw("выше") + 0.2], [0.62, 0.74], clamp);
  const back = interpolate(t, [tw("медленно"), tw("назад") + 0.4], [0, 1], clamp);
  const hx = 640 + back * 150;
  const bearStand = t >= tw("стань") - 0.1;
  return (
    <Scene dur={dur} z0={1.0} z1={1.1} ox={560} oy={900}>
      <Village />
      <Bear x={bearStand ? 360 - back * 40 : 340} y={GROUND + 30} mode={bearStand ? "stand" : "idle"} s={0.95} />
      <G xc={hx} s={s} emotion="determined" action={up ? "armsup" : "idle"} />
      <Badge n="3" text="РУКИ ВВЕРХ, НАЗАД" color="#7bf59a" wide={820} />
      <Snow />
    </Scene>
  );
};

// ---------------- B7: «Четвёртое. Дверь» ----------------
export const B7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = useAbs();
  const tOpen = tw("Зашёл");
  const tClose = tw("закрыл");
  const opened = t >= tOpen - 0.2 && t < tClose + 0.1;
  const inside = t >= tClose - 0.2;
  const hx = interpolate(t, [tw("Дверь"), tOpen], [700, 940], clamp);
  const peekT = t >= tw("выходи") - 0.1;
  return (
    <Scene dur={dur} z0={1.0} z1={1.1} ox={560} oy={900}>
      <Village door={opened ? "open" : "closed"} lit={inside ? 1 : 0.6} peek={peekT} />
      <Bear x={430} y={GROUND + 30} mode={inside ? "sit" : "idle"} s={0.95} hungry />
      {!inside && <G xc={hx} s={0.62} emotion="scared" action={t < tOpen - 0.2 ? "march" : "idle"} />}
      <Badge n="4" text="ДВЕРЬ ЗА СПИНОЙ" color="#ff9ecf" wide={820} />
      <Snow />
    </Scene>
  );
};

// ---------------- B8: финал ----------------
export const B8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const bx = interpolate(f, [20, dur], [440, -300], { ...clamp });
  const sp = spring({ frame: f - 4, fps: 30, config: { damping: 11 } });
  const sp2 = spring({ frame: f - 40, fps: 30, config: { damping: 11 } });
  return (
    <Scene dur={dur} z0={1.0} z1={1.08} ox={540} oy={900}>
      <Village peek lit={1} />
      <Bear x={bx} y={GROUND + 30} mode="walk" flip s={0.95} />
      <g transform={`translate(70 380) scale(${Math.max(0.01, sp)})`}>
        <rect x={0} y={0} width={780} height={150} rx={30} fill="#ffd166" stroke={INK} strokeWidth={8} />
        <text x={390} y={104} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={INK}>
          ЧАСТЬ 2 — СКОРО
        </text>
      </g>
      <g transform={`translate(70 560) scale(${Math.max(0.01, sp2)})`}>
        <rect x={0} y={0} width={780} height={190} rx={30} fill="rgba(14,12,34,0.85)" stroke="#5ee7ff" strokeWidth={7} />
        <text x={390} y={82} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#fff">
          ПЕРЕШЛИ ТОМУ,
        </text>
        <text x={390} y={152} textAnchor="middle" fontFamily={FONT} fontSize={54} fill="#5ee7ff">
          КОМУ ПРИГОДИТСЯ
        </text>
      </g>
      <Snow />
    </Scene>
  );
};
