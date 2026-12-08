import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, clamp, out } from "./Common";

export const HUD_LABEL = "ОТОПЛЕНИЕ";
export const HUD_COLOR = "#5ee7ff";
export const VIG = (p: number) => `rgba(8,20,50,${p})`;

// новый герой: парень в кепке и очках, оранжевый пуховик
const HERO: Look = {
  skin: "#e2b08a",
  skinShade: "#bf8b64",
  hair: "#2b2230",
  top: "#f08a2e",
  topDark: "#b55f14",
  pants: "#2d3550",
  glasses: true,
  cap: "#3a6fd8",
};

const GROUND = 1240;
export const G: React.FC<{ xc: number; s?: number; emotion?: Emotion; action?: Action; flip?: boolean; dy?: number }> = ({
  xc,
  s = 0.85,
  emotion = "calm",
  action = "idle",
  flip,
  dy = 0,
}) => <Hero emotion={emotion} action={action} look={HERO} x={xc - 200 * s} y={GROUND + 8 - 728 * s + dy} scale={s} flip={flip} />;

const hp = (xc: number, s: number, hx: number, hy: number) => ({ x: xc - 200 * s + hx * s, y: GROUND + 8 - 728 * s + hy * s });

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const lerp = (f: number, a: number[], b: number[]) => interpolate(f, a, b, clamp);
const stroke = { fontFamily: FONT, fontWeight: 900, paintOrder: "stroke fill" } as const;

const Pop: React.FC<{ at: number; children: React.ReactNode; ox?: number; oy?: number }> = ({ at, children, ox = 0, oy = 0 }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: out });
  const s = 0.4 + t * 0.6;
  return (
    <g opacity={t} transform={`translate(${ox} ${oy}) scale(${s}) translate(${-ox} ${-oy})`}>
      {children}
    </g>
  );
};

// ---------- холодная комната ----------
export const Room: React.FC<{ children?: React.ReactNode; win?: boolean }> = ({ children, win = true }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <defs>
        <linearGradient id="hw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c4d6e6" />
          <stop offset="1" stopColor="#8fa7c0" />
        </linearGradient>
        <linearGradient id="hf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a6a86" />
          <stop offset="1" stopColor="#2d3750" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={1190} fill="url(#hw)" />
      <rect x={0} y={1190} width={W} height={H - 1190} fill="url(#hf)" />
      <rect x={0} y={1176} width={W} height={20} fill="#e8f2fa" opacity={0.85} />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={i * 150 - 60} y1={1196} x2={i * 190 - 380} y2={H} stroke="#000" opacity={0.12} strokeWidth={4} />
      ))}
      {win && (
        <g>
          <rect x={64} y={430} width={280} height={400} rx={10} fill="#0e1a36" stroke={INK} strokeWidth={8} />
          {Array.from({ length: 18 }).map((_, i) => (
            <circle key={i} cx={80 + ((hash(i) * 260 + f * (1 + hash(i + 3))) % 250)} cy={450 + ((hash(i + 7) * 380 + f * (2 + hash(i))) % 360)} r={3 + hash(i + 2) * 4} fill="#fff" opacity={0.9} />
          ))}
          <rect x={64} y={430} width={280} height={400} rx={10} fill="#bfe6ff" opacity={0.18} />
          <line x1={204} y1={430} x2={204} y2={830} stroke={INK} strokeWidth={8} />
          <line x1={64} y1={630} x2={344} y2={630} stroke={INK} strokeWidth={8} />
          {/* иней по углам */}
          {Array.from({ length: 10 }).map((_, i) => (
            <circle key={i} cx={70 + hash(i) * 50} cy={436 + hash(i + 5) * 60 + i * 6} r={8 + hash(i + 1) * 12} fill="#eaf6ff" opacity={0.7} />
          ))}
          <rect x={44} y={830} width={320} height={22} rx={6} fill="#dfe8f0" stroke={INK} strokeWidth={5} />
        </g>
      )}
      {children}
    </Svg>
  );
};

// батарея, heat 0 = ледяная, иней
export const Radiator: React.FC<{ x: number; y: number; w?: number; h?: number; frost?: number }> = ({ x, y, w = 360, h = 300, frost = 1 }) => (
  <g>
    <rect x={x - 12} y={y - 10} width={w + 24} height={22} rx={8} fill="#cfd8e2" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 8 }).map((_, i) => (
      <g key={i}>
        <rect x={x + i * (w / 8) + 4} y={y} width={w / 8 - 8} height={h} rx={14} fill="#d9e8f6" stroke={INK} strokeWidth={5} />
        <rect x={x + i * (w / 8) + 4} y={y} width={w / 8 - 8} height={h * 0.45} rx={14} fill="#bfe6ff" opacity={0.55 * frost} />
      </g>
    ))}
    {Array.from({ length: 14 }).map((_, i) => (
      <circle key={i} cx={x + hash(i) * w} cy={y + 20 + hash(i + 8) * (h - 40)} r={5 + hash(i + 3) * 9} fill="#fff" opacity={0.8 * frost} />
    ))}
    {/* сосульки */}
    {Array.from({ length: 6 }).map((_, i) => (
      <path key={i} d={`M ${x + 30 + i * 62} ${y + h} l 11 0 l -5 ${34 + hash(i) * 28} z`} fill="#eaf6ff" stroke={INK} strokeWidth={3} />
    ))}
  </g>
);

export const Breath: React.FC<{ xc: number; s: number }> = ({ xc, s }) => {
  const f = useCurrentFrame();
  const m = hp(xc, s, 235, 228);
  return (
    <g>
      {Array.from({ length: 5 }).map((_, i) => {
        const p = ((f + i * 18) % 90) / 90;
        return <circle key={i} cx={m.x + p * 90 + Math.sin(i + f / 12) * 8} cy={m.y - p * 70} r={14 + p * 30} fill="#fff" opacity={(1 - p) * 0.55} />;
      })}
    </g>
  );
};

export const Stove: React.FC<{ x: number; y: number; fire?: number }> = ({ x, y, fire = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={x} y={y} width={420} height={560} rx={18} fill="#e9edf2" stroke={INK} strokeWidth={6} />
      <rect x={x + 30} y={y + 40} width={360} height={230} rx={10} fill="#3a3f4c" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => {
        const cx = x + 100 + (i % 2) * 220;
        const cy = y + 100 + Math.floor(i / 2) * 110;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={34} fill="#222" stroke={INK} strokeWidth={4} />
            {fire > 0 &&
              Array.from({ length: 8 }).map((_, k) => {
                const a = (k / 8) * Math.PI * 2;
                return <ellipse key={k} cx={cx + Math.cos(a) * 30} cy={cy + Math.sin(a) * 30} rx={5} ry={9 + Math.sin(f / 3 + k) * 3} fill="#4aa8ff" opacity={fire} transform={`rotate(${(a * 180) / Math.PI + 90} ${cx + Math.cos(a) * 30} ${cy + Math.sin(a) * 30})`} />;
              })}
          </g>
        );
      })}
      <rect x={x + 40} y={y + 310} width={340} height={200} rx={12} fill="#cfd6de" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={x + 90 + i * 80} cy={y + 290} r={14} fill="#b9c2cc" stroke={INK} strokeWidth={4} />
      ))}
    </g>
  );
};

export const NoSign: React.FC<{ cx: number; cy: number; r?: number }> = ({ cx, cy, r = 200 }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="rgba(255,255,255,0.15)" stroke="#ff2f4f" strokeWidth={r * 0.17} />
    <line x1={cx - r * 0.7} y1={cy - r * 0.7} x2={cx + r * 0.7} y2={cy + r * 0.7} stroke="#ff2f4f" strokeWidth={r * 0.17} strokeLinecap="round" />
  </g>
);

const Plate: React.FC<{ x: number; y: number; w: number; h?: number; text: string; fill?: string; color?: string; size?: number }> = ({ x, y, w, h = 130, text, fill = "#ffd166", color = INK, size = 62 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={28} fill={fill} stroke={INK} strokeWidth={8} />
    <text x={x + w / 2} y={y + h / 2 + size * 0.34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color}>
      {text}
    </text>
  </g>
);

type P = { dur: number };

// 1. батареи ледяные
export const H1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = lerp(f, [14, 26], [0, 1]);
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={700} oy={850}>
      <Room>
        <Radiator x={560} y={740} />
        <g opacity={pop} transform={`translate(0 ${(1 - pop) * 30})`}>
          <rect x={470} y={470} width={420} height={170} rx={30} fill="#10203f" stroke="#5ee7ff" strokeWidth={8} />
          <text x={680} y={585} textAnchor="middle" fontSize={110} fill="#5ee7ff" {...stroke}>+9°</text>
        </g>
      </Room>
      <Svg>
        <Breath xc={250} s={0.85} />
        <G xc={250} s={0.85} emotion="scared" action="idle" />
      </Svg>
    </Cam>
  );
};

// 2. не включай газовую плиту
export const H2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const hx = lerp(f, [0, 30], [180, 380]);
  const walking = f < 32;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={650} oy={800}>
      <Room win={false}>
        <rect x={0} y={560} width={W} height={20} fill="#9fb2c8" opacity={0.0} />
        <Stove x={600} y={640} />
        <Pop at={34} ox={810} oy={720}>
          <NoSign cx={810} cy={800} r={230} />
        </Pop>
      </Room>
      <Svg>
        <G xc={hx} s={0.85} emotion={walking ? "scared" : "determined"} action={walking ? "march" : "idle"} />
      </Svg>
    </Cam>
  );
};

// 3. вот что делать вместо этого
export const H3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Room>
        <Radiator x={560} y={760} frost={0.8} />
        <Pop at={6} ox={540} oy={470}>
          <Plate x={150} y={330} w={780} h={150} text="ВМЕСТО ЭТОГО" fill="#ffd166" size={78} />
        </Pop>
        <Pop at={26} ox={540} oy={640}>
          <Plate x={250} y={520} w={580} h={120} text="3 ДЕЙСТВИЯ" fill="#5ee7ff" size={64} />
        </Pop>
      </Room>
      <Svg>
        <G xc={270} s={0.85} emotion="determined" action="point" />
      </Svg>
    </Cam>
  );
};

// 4. первое: замерь температуру, сфоткай
export const H4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const merc = lerp(f, [0, 40], [0.2, 0.34]);
  const flash = f >= 98 && f < 104 ? 0.85 * (1 - (f - 98) / 6) : 0;
  const photo = lerp(f, [104, 118], [0, 1]);
  return (
    <Cam dur={dur} z0={1} z1={1.07} ox={700} oy={800}>
      <Room>
        {/* большой термометр на стене */}
        <g transform="translate(640 380)">
          <rect x={0} y={0} width={120} height={620} rx={60} fill="#f4f7fa" stroke={INK} strokeWidth={8} />
          <rect x={44} y={50} width={32} height={520} rx={16} fill="#cfe0ef" />
          <rect x={44} y={50 + 520 * (1 - merc)} width={32} height={520 * merc} rx={16} fill="#2c8cff" />
          <circle cx={60} cy={640} r={60} fill="#2c8cff" stroke={INK} strokeWidth={8} />
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={i} x1={96} y1={70 + i * 62} x2={120} y2={70 + i * 62} stroke={INK} strokeWidth={4} />
          ))}
          <text x={190} y={330} fontSize={120} fill="#fff" stroke="#10203f" strokeWidth={22} {...stroke}>+9°</text>
        </g>
        <Pop at={104} ox={850} oy={300}>
          <g transform={`rotate(${-6 + photo * 6} 850 300)`}>
            <rect x={720} y={180} width={300} height={250} rx={14} fill="#fff" stroke={INK} strokeWidth={6} />
            <rect x={740} y={200} width={260} height={170} fill="#8fb4d8" />
            <text x={870} y={310} textAnchor="middle" fontSize={64} fill="#fff" stroke="#10203f" strokeWidth={12} {...stroke}>+9°</text>
          </g>
        </Pop>
        <rect width={W} height={H} fill="#fff" opacity={flash} />
      </Room>
      <Svg>
        <G xc={260} s={0.85} emotion="calm" action="phone" />
      </Svg>
    </Cam>
  );
};

// 5. второе: звонок в аварийную службу
export const H5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const ring = 1 + Math.sin(f / 3) * 0.04;
  const ticket = lerp(f, [100, 114], [0, 1]);
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={720} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="bg5" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1c2c4e" />
            <stop offset="1" stopColor="#0f1730" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#bg5)" />
        <g transform={`translate(560 330) scale(${f < 100 ? ring : 1})`}>
          <rect width={400} height={760} rx={50} fill="#101014" stroke="#5ee7ff" strokeWidth={10} />
          <rect x={20} y={60} width={360} height={640} rx={24} fill="#e9eef6" />
          <circle cx={200} cy={210} r={80} fill="#2c8cff" stroke={INK} strokeWidth={6} />
          <text x={200} y={235} textAnchor="middle" fontSize={80} fill="#fff" {...stroke}>☎</text>
          <text x={200} y={360} textAnchor="middle" fontSize={44} fill={INK} {...stroke} stroke="none">АВАРИЙНАЯ</text>
          <text x={200} y={414} textAnchor="middle" fontSize={44} fill={INK} {...stroke} stroke="none">СЛУЖБА</text>
          <Pop at={100} ox={200} oy={560}>
            <rect x={36} y={470} width={328} height={170} rx={22} fill="#ffd166" stroke={INK} strokeWidth={6} />
            <text x={200} y={528} textAnchor="middle" fontSize={34} fill={INK} {...stroke} stroke="none">ЗАЯВКА</text>
            <text x={200} y={610} textAnchor="middle" fontSize={76} fill={INK} {...stroke} stroke="none">№ 4471</text>
          </Pop>
        </g>
      </Svg>
      <Svg>
        <G xc={250} s={0.85} emotion="calm" action="phone" />
      </Svg>
    </Cam>
  );
};

// 6. третье: сухая одежда слоями
export const H6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const layers = ["ФУТБОЛКА", "СВИТЕР", "КУРТКА"];
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={700} oy={800}>
      <Room>
        {layers.map((t, i) => (
          <Pop key={i} at={10 + i * 22} ox={700} oy={460 + i * 150}>
            <Plate x={470} y={380 + i * 150} w={460 - i * 0} h={120} text={`${i + 1}. ${t}`} fill={["#f4f7fa", "#8fd6ff", "#f08a2e"][i]} size={54} />
          </Pop>
        ))}
      </Room>
      <Svg>
        <G xc={250} s={0.85} emotion={f > 60 ? "relieved" : "calm"} action="idle" />
      </Svg>
    </Cam>
  );
};

// 7. плиту и самодельные печки не включай
export const H7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const blink = f % 18 < 10 ? 1 : 0.55;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={640} oy={800}>
      <Room win={false}>
        <Stove x={110} y={640} />
        {/* самодельная печка: кирпичи и спираль */}
        <g transform="translate(620 840)">
          <rect width={360} height={340} rx={14} fill="#a1523a" stroke={INK} strokeWidth={6} />
          {[0, 1, 2].map((r) => (
            <line key={r} x1={0} y1={85 + r * 85} x2={360} y2={85 + r * 85} stroke={INK} strokeWidth={4} />
          ))}
          <path d="M 60 170 q 30 -50 60 0 t 60 0 t 60 0 t 60 0" fill="none" stroke="#ff7a30" strokeWidth={14} />
        </g>
        <Pop at={20} ox={540} oy={900}>
          <g opacity={blink}>
            <NoSign cx={540} cy={960} r={300} />
          </g>
        </Pop>
        <Pop at={30} ox={540} oy={520}>
          <Plate x={290} y={400} w={500} h={130} text="ОПАСНО" fill="#ff2f4f" color="#fff" size={84} />
        </Pop>
      </Room>
    </Cam>
  );
};

// 8. дрожь не проходит, вызывай скорую
export const H8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = Math.sin(f * 2.2) * 5;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={700} oy={800}>
      <Room>
        <Pop at={44} ox={760} oy={620}>
          <g>
            <circle cx={760} cy={620} r={200} fill="#fff" stroke={INK} strokeWidth={10} />
            <rect x={730} y={500} width={60} height={240} fill="#ff2f4f" />
            <rect x={640} y={590} width={240} height={60} fill="#ff2f4f" />
          </g>
          <Plate x={540} y={860} w={440} h={110} text="СКОРАЯ" fill="#5ee7ff" size={64} />
        </Pop>
      </Room>
      <Svg>
        <g transform={`translate(${sh} 0)`}>
          <G xc={270} s={0.85} emotion="sad" action="hug" />
        </g>
        <Breath xc={270} s={0.85} />
      </Svg>
    </Cam>
  );
};

// 9. во второй части: УК не отвечает
export const H9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const ring = 1 + Math.sin(f / 2.5) * 0.06;
  return (
    <Cam dur={dur} z0={1} z1={1.06} ox={640} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="bg9" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a3550" />
            <stop offset="1" stopColor="#141b2e" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#bg9)" />
        {/* дверь УК */}
        <rect x={600} y={720} width={330} height={500} rx={12} fill="#6b7790" stroke={INK} strokeWidth={8} />
        <rect x={640} y={760} width={250} height={110} rx={12} fill="#e9eef6" stroke={INK} strokeWidth={5} />
        <text x={765} y={840} textAnchor="middle" fontSize={78} fill={INK} {...stroke} stroke="none">УК</text>
        <circle cx={668} cy={1000} r={16} fill="#d9b24a" stroke={INK} strokeWidth={4} />
        <text x={765} y={940} textAnchor="middle" fontSize={34} fill="#fff" opacity={0.8} {...stroke} stroke="none">ЗАКРЫТО</text>
        <Pop at={12} ox={540} oy={500}>
          <Plate x={90} y={360} w={900} h={150} text="ВО ВТОРОЙ ЧАСТИ:" fill="#ffd166" size={70} />
          <Plate x={90} y={530} w={900} h={150} text="УК НЕ ОТВЕЧАЕТ" fill="#ff5a7a" color="#fff" size={76} />
        </Pop>
        <g transform={`translate(330 1000) scale(${ring}) translate(-330 -1000)`} opacity={0}>
          <circle cx={330} cy={1000} r={40} fill="#fff" />
        </g>
      </Svg>
      <Svg>
        <G xc={290} s={0.85} emotion="sad" action="phone" />
      </Svg>
    </Cam>
  );
};

// 10. перешли / подпишись
export const H10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 4) * 0.02;
  return (
    <Cam dur={dur} z0={1} z1={1.05} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="bg10" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b3a5c" />
            <stop offset="1" stopColor="#0d1830" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#bg10)" />
        <Pop at={6} ox={540} oy={420}>
          <g transform={`translate(540 440) scale(${pulse}) translate(-540 -440)`}>
            <Plate x={90} y={350} w={900} h={170} text="ПЕРЕШЛИ" fill="#5ee7ff" size={110} />
          </g>
        </Pop>
        <Pop at={18} ox={540} oy={640}>
          <g transform={`translate(540 655) scale(${pulse}) translate(-540 -655)`}>
            <Plate x={90} y={570} w={900} h={170} text="ПОДПИШИСЬ" fill="#ff2f4f" color="#fff" size={110} />
          </g>
        </Pop>
        <Pop at={30} ox={540} oy={880}>
          <Plate x={140} y={750} w={800} h={100} text="кому дома холодно" fill="#fff" size={52} />
        </Pop>
      </Svg>
      <Svg>
        <G xc={540} s={0.55} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

export const ORDER: React.FC<P>[] = [H1, H2, H3, H4, H5, H6, H7, H8, H9, H10];
export const ANCHORS = ["Батареи", "Не", "Вот", "Первое", "Второе", "Третье", "Плиту", "Если", "Во", "Перешли"];

export const makeEvents = (T: (i: number) => number): { f: string; t: number; vol: number }[] => [
  { f: "braamdark", t: 0, vol: 0.6 },
  { f: "riser", t: 0.2, vol: 0.4 },
  { f: "warn", t: T(1) + 1.0, vol: 0.5 },
  { f: "ding", t: T(2) + 0.2, vol: 0.5 },
  { f: "click", t: T(3) + 3.3, vol: 0.7 },
  { f: "pop", t: T(3) + 3.5, vol: 0.5 },
  { f: "buzz", t: T(4), vol: 0.35 },
  { f: "notify", t: T(4) + 3.4, vol: 0.5 },
  { f: "pop", t: T(5) + 0.3, vol: 0.5 },
  { f: "pop", t: T(5) + 0.9, vol: 0.5 },
  { f: "pop", t: T(5) + 1.6, vol: 0.5 },
  { f: "warn", t: T(6) + 0.4, vol: 0.5 },
  { f: "thud", t: T(6) + 0.9, vol: 0.5 },
  { f: "chime", t: T(7) + 1.5, vol: 0.5 },
  { f: "braam", t: T(8), vol: 0.45 },
  { f: "ding", t: T(9) + 0.2, vol: 0.6 },
  { f: "chime", t: T(9) + 0.5, vol: 0.5 },
];
