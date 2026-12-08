import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
export const T = (w: string, n = 0): number => {
  const ks = WS.map((x, i) => (nm(x.w) === nm(w) ? i : -1)).filter((i) => i >= 0);
  if (ks.length <= n) throw new Error("word not found: " + w);
  return WS[ks[n]].s;
};

export const HUD_LABEL = "ГОЛОС ЗА ДВЕРЬЮ";
export const HUD_COLOR = "#ffd166";
export const VIG = (p: number) => `rgba(6,6,18,${p})`;
export const ANCHORS = ["Зовут", "Первое", "Второе", "Третье", "последнее", "В", "Перешли"];

const FPS = 30;
const GROUND = 1120;

const MAN: Look = { skin: "#e3b894", skinShade: "#bf9068", hair: "#cfcfd4", top: "#e08a2e", topDark: "#a85f17", pants: "#27405f", glasses: true, beard: "#bdbdc4" };

const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground?: number; look?: Look; emotion?: any; action?: any; flip?: boolean; speak?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.9, ground = GROUND, look = MAN, emotion = "calm", action = "idle", flip, speak = true, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground - 728 * s + 8} scale={s} flip={flip} speak={speak} prev={prev} switchAt={switchAt} />
);

const Progress: React.FC<{ step: number }> = ({ step }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 70, top: 352, display: "flex", gap: 14 }}>
      {[1, 2, 3].map((n) => {
        const done = n < step, act = n === step;
        const sc = act ? 1 + Math.sin(f / 5) * 0.06 : 1;
        return (
          <div key={n} style={{ width: 54, height: 54, borderRadius: 27, transform: `scale(${sc})`, background: done ? "#4cd37b" : act ? "#ffd166" : "rgba(255,255,255,0.22)", border: `3px solid ${INK}`, color: INK, fontFamily: FONT, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {done ? (
              <svg width={34} height={34} viewBox="-16 -16 32 32"><path d="M -10 0 L -3 8 L 11 -9" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : (
              n
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- ночная комната ----------
const Room: React.FC<{ id: string; dark?: number }> = ({ id, dark = 0 }) => (
  <Svg>
    <defs>
      <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2146" /><stop offset="1" stopColor="#2a2f5a" /></linearGradient>
      <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b2438" /><stop offset="1" stopColor="#15111f" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}w)`} />
    {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M ${i * 96 + 20} 0 V ${GROUND}`} stroke="#ffffff0d" strokeWidth={4} />)}
    <rect y={GROUND} width={W} height={H - GROUND} fill={`url(#${id}f)`} />
    <rect y={GROUND - 16} width={W} height={22} fill="#0000004d" />
    {[1, 2, 3].map((i) => <path key={i} d={`M 0 ${GROUND + i * 130} H ${W}`} stroke="#00000044" strokeWidth={3} />)}
    <rect width={W} height={H} fill="#020310" opacity={dark} />
  </Svg>
);

const Moon: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={56} fill="#fff3c9" stroke={INK} strokeWidth={5} />
    <circle cx={-18} cy={-10} r={9} fill="#e8d8a0" />
    <circle cx={14} cy={18} r={7} fill="#e8d8a0" />
  </g>
);

const NightWindow: React.FC<{ x: number; y: number; w: number; h: number; open?: number; moon?: boolean; lightOn?: number }> = ({ x, y, w, h, open = 0, moon = true, lightOn = 0 }) => {
  const pw = (w - 36) / 2;
  const shift = open * (pw - 8);
  return (
    <g>
      <rect x={x - 18} y={y - 18} width={w + 36} height={h + 36} rx={10} fill="#2c2f4d" stroke={INK} strokeWidth={7} />
      <rect x={x} y={y} width={w} height={h} fill="#0b1030" />
      {moon && <Moon x={x + w * 0.5} y={y + h * 0.26} />}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={x + 40 + ((i * 97) % (w - 80))} cy={y + 30 + ((i * 53) % (h * 0.5))} r={3} fill="#fff" opacity={0.7} />)}
      <path d={`M ${x} ${y + h} v -${h * 0.22} h 60 v -${h * 0.1} h 50 v ${h * 0.14} h 70 v -${h * 0.2} h 60 v ${h * 0.3} h ${Math.max(0, w - 240)} v ${h * 0.08} z`} fill="#141b3d" />
      {lightOn > 0 && <rect x={x + 8} y={y + h * 0.82} width={34} height={22} fill="#ffd166" opacity={0.8} />}
      {/* створки: две половины, закрываются к центру */}
      <rect x={x + 10 - shift} y={y + 8} width={pw - 4} height={h - 16} fill="#9aa5d6" fillOpacity={0.18} stroke={INK} strokeWidth={6} />
      <rect x={x + w - pw - 6 + shift} y={y + 8} width={pw - 4} height={h - 16} fill="#9aa5d6" fillOpacity={0.18} stroke={INK} strokeWidth={6} />
      <path d={`M ${x + w / 2} ${y} V ${y + h}`} stroke={INK} strokeWidth={6} />
      <rect x={x - 28} y={y + h + 18} width={w + 56} height={26} rx={8} fill="#3b3f63" stroke={INK} strokeWidth={5} />
    </g>
  );
};

const Door: React.FC<{ x: number; y: number; w: number; h: number; locked?: number }> = ({ x, y, w, h, locked = 0 }) => (
  <g>
    <rect x={x - 16} y={y - 16} width={w + 32} height={h + 16} rx={8} fill="#3a2a22" stroke={INK} strokeWidth={6} />
    <rect x={x} y={y} width={w} height={h} fill="#7a4f33" stroke={INK} strokeWidth={6} />
    <rect x={x + 26} y={y + 30} width={w - 52} height={h * 0.38} fill="none" stroke="#a87049" strokeWidth={5} />
    <rect x={x + 26} y={y + h * 0.5} width={w - 52} height={h * 0.38} fill="none" stroke="#a87049" strokeWidth={5} />
    <circle cx={x + w - 40} cy={y + h * 0.5} r={14} fill="#e1c15a" stroke={INK} strokeWidth={5} />
    {locked > 0 && (
      <g transform={`translate(${x + w - 40} ${y + h * 0.5 - 70}) scale(${locked})`}>
        <path d="M -18 0 v -22 a 18 18 0 0 1 36 0 v 22" fill="none" stroke={INK} strokeWidth={12} />
        <path d="M -18 0 v -22 a 18 18 0 0 1 36 0 v 22" fill="none" stroke="#cfd5dc" strokeWidth={6} />
        <rect x={-30} y={0} width={60} height={46} rx={9} fill="#ffd166" stroke={INK} strokeWidth={6} />
        <circle cy={22} r={7} fill={INK} />
      </g>
    )}
  </g>
);

const No: React.FC<{ x: number; y: number; r: number; sc: number }> = ({ x, y, r, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={r * 0.2} />
    <circle r={r} fill="none" stroke="#ff4d4d" strokeWidth={r * 0.12} />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke="#ff4d4d" strokeWidth={r * 0.12} strokeLinecap="round" />
  </g>
);

const Bubble: React.FC<{ x: number; y: number; t: string; sc: number; col?: string; size?: number }> = ({ x, y, t, sc, col = "#fff", size = 64 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <text textAnchor="middle" fontFamily={FONT} fontSize={size} fill={col} stroke={INK} strokeWidth={14} paintOrder="stroke" style={{ textTransform: "uppercase" }}>{t}</text>
  </g>
);


// ---------- входная дверь с глазком ----------
const Entry: React.FC<{ x: number; y: number; w: number; h: number; peep?: boolean; glow?: number; shake?: number }> = ({ x, y, w, h, peep = true, glow = 0, shake = 0 }) => (
  <g transform={`translate(${shake} 0)`}>
    <rect x={x - 18} y={y - 18} width={w + 36} height={h + 18} rx={8} fill="#2c2230" stroke={INK} strokeWidth={7} />
    <rect x={x} y={y} width={w} height={h} fill="#5d3b52" stroke={INK} strokeWidth={7} />
    <rect x={x + 30} y={y + 36} width={w - 60} height={h * 0.34} fill="none" stroke="#7d5472" strokeWidth={5} />
    <rect x={x + 30} y={y + h * 0.5} width={w - 60} height={h * 0.38} fill="none" stroke="#7d5472" strokeWidth={5} />
    {peep && <circle cx={x + w / 2} cy={y + h * 0.28} r={16} fill="#10121a" stroke="#cfd5dc" strokeWidth={6} />}
    <circle cx={x + 34} cy={y + h * 0.52} r={14} fill="#cfd5dc" stroke={INK} strokeWidth={5} />
    <rect x={x + 26} y={y + h * 0.6} width={20} height={44} rx={6} fill="#cfd5dc" stroke={INK} strokeWidth={5} />
    {/* полоска света под дверью */}
    {glow > 0 && <rect x={x + 6} y={y + h - 8} width={w - 12} height={8} fill="#ffd166" opacity={glow} />}
  </g>
);

const Waves: React.FC<{ x: number; y: number; f: number; col?: string }> = ({ x, y, f, col = "#ffd166" }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const p = ((f / 14 + i / 3) % 1);
      return <path key={i} d={`M ${x - 30 - p * 140} ${y - 70 - p * 30} Q ${x - 70 - p * 140} ${y} ${x - 30 - p * 140} ${y + 70 + p * 30}`} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" opacity={1 - p} />;
    })}
  </g>
);

const Mouth: React.FC<{ x: number; y: number; sc: number }> = ({ x, y, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={110} fill="#10121a" fillOpacity={0.55} stroke={INK} strokeWidth={9} />
    <path d="M -58 20 Q 0 -10 58 20 Q 0 70 -58 20 Z" fill="#e0526a" stroke={INK} strokeWidth={8} />
    <path d="M -58 20 Q 0 40 58 20" fill="none" stroke={INK} strokeWidth={6} />
    <path d="M -70 -60 L 70 80" stroke={INK} strokeWidth={26} strokeLinecap="round" />
    <path d="M -70 -60 L 70 80" stroke="#ff4d4d" strokeWidth={14} strokeLinecap="round" />
  </g>
);

// ---------- 1. ХУК: зовут твоим голосом ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const call = pop(at(T("Зовут")) + 8);
  const no1 = pop(at(T("отвечай")));
  const no2 = pop(at(T("открывай")));
  const hx = interpolate(f, [0, 20], [-200, 230], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={820}>
      <Room id="s1" />
      <Svg>
        <NightWindow x={60} y={600} w={300} h={380} />
        <Entry x={700} y={620} w={290} h={500} glow={0.9} shake={f > 18 ? Math.sin(f * 0.8) * 1.4 : 0} />
        <Waves x={700} y={820} f={f} />
        <Bubble x={820} y={540} t="Это мой голос?" sc={call} col="#ffd166" size={46} />
        <No x={840} y={330} r={100} sc={no1} />
        <g transform="translate(845 430)" opacity={no1 > 0.2 ? 0 : 0} />
        
        <G xc={hx} s={0.92} emotion={f < 26 ? "calm" : "scared"} action={f < 22 ? "march" : "idle"} prev="march" switchAt={22} />
      </Svg>
    </Cam>
  );
};

// ---------- 2. не подходи к двери и молчи ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const s1 = pop(at(T("подходи")));
  const s2 = pop(at(T("молчи")));
  return (
    <Cam dur={dur} z0={1} z1={1.07} px={-8} oy={820}>
      <Room id="s2" />
      <Svg>
        <Entry x={720} y={640} w={270} h={480} glow={0.9} />
        {/* линия на полу */}
        <path d="M 520 1135 H 700" stroke="#ff4d4d" strokeWidth={12} strokeDasharray="26 16" />
        <No x={560} y={900} r={120} sc={s1} />
        <Mouth x={780} y={480} sc={s2} />
        <Bubble x={520} y={470} t="тсс" sc={s2} col="#fff" size={80} />
        <G xc={190} s={0.92} emotion="scared" action="idle" />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 3. глазок / камера, свет не включай ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const p1 = pop(at(T("глазок")));
  const p2 = pop(at(T("камеру")));
  const nl = pop(at(T("включай")));
  return (
    <Cam dur={dur} z0={1} z1={1.07} px={-8} oy={820}>
      <Room id="s3" />
      <Svg>
        <Entry x={760} y={650} w={240} h={470} />
        {/* вид в глазок */}
        <g transform={`translate(520 ${500}) scale(${p1})`} opacity={Math.min(1, p1 * 1.6)}>
          <circle r={130} fill="#10121a" stroke="#cfd5dc" strokeWidth={12} />
          <circle r={118} fill="#223052" />
          <ellipse cx={0} cy={-18} rx={34} ry={40} fill="#0a0c14" />
          <path d="M -70 90 Q 0 20 70 90 Z" fill="#0a0c14" />
        </g>
        {/* телефон-камера */}
        <g transform={`translate(840 ${400}) scale(${p2})`} opacity={Math.min(1, p2 * 1.6)}>
          <rect x={-70} y={-120} width={140} height={230} rx={20} fill="#10121a" stroke="#e8e2d6" strokeWidth={7} />
          <rect x={-56} y={-100} width={112} height={180} rx={10} fill="#223052" />
          <ellipse cx={0} cy={-30} rx={20} ry={26} fill="#0a0c14" />
          <rect x={-40} y={-90} width={30} height={12} rx={6} fill="#ff4d4d" />
          <circle cx={-26} cy={-84} r={5} fill="#fff" opacity={Math.floor(f / 10) % 2 ? 1 : 0.2} />
        </g>
        {/* выключатель */}
        <g transform="translate(120 880)">
          <rect x={-40} y={-60} width={80} height={120} rx={14} fill="#d8dfe8" stroke={INK} strokeWidth={6} />
          <rect x={-18} y={-32} width={36} height={64} rx={8} fill="#8a93a3" stroke={INK} strokeWidth={5} />
        </g>
        <No x={120} y={760} r={90} sc={nl} />
        <G xc={310} s={0.92} emotion="determined" action="point" />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 4. соседям / 112 ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const nb = pop(at(T("соседям")));
  const c = pop(at(T("двенадцать")) - 8);
  const ring = 1 + Math.sin(f / 4) * 0.05;
  return (
    <Cam dur={dur} z0={1} z1={1.07} px={-8} oy={820}>
      <Room id="s4" dark={0.08} />
      <Svg>
        {/* соседская стена и дверь */}
        <rect x={560} y={500} width={470} height={620} fill="#242b52" stroke={INK} strokeWidth={6} opacity={0.0} />
        <Door x={640} y={690} w={200} h={430} />
        <rect x={868} y={760} width={80} height={80} rx={8} fill="#ffd166" stroke={INK} strokeWidth={6} />
        <Bubble x={740} y={640} t="сосед" sc={nb} col="#7fd1ff" size={80} />
        <g transform={`translate(840 ${400}) scale(${c * ring})`} opacity={Math.min(1, c * 1.6)}>
          <rect x={-170} y={-70} width={340} height={140} rx={34} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={34} textAnchor="middle" fontFamily={FONT} fontSize={96} fill={INK}>112</text>
        </g>
        <G xc={250} s={0.92} emotion="calm" action="phone" />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 5. запиши время ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const w0 = at(T("запиши"));
  const wr = interpolate(f, [w0, w0 + 40], [0, 1], clamp);
  const cl = pop(at(T("время")) - 4);
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={820}>
      <Room id="s5" dark={0.18} />
      <Svg>
        {/* часы */}
        <g transform={`translate(840 ${470}) scale(${cl})`} opacity={Math.min(1, cl * 1.6)}>
          <circle r={120} fill="#fff" stroke={INK} strokeWidth={10} />
          {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M 0 -100 V -86`} transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={6} />)}
          <path d="M 0 0 L 0 -80" stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${f * 6})`} />
          <path d="M 0 0 L 52 -30" stroke={INK} strokeWidth={13} strokeLinecap="round" />
          <circle r={9} fill={INK} />
        </g>
        {/* блокнот */}
        <g transform="translate(700 900) rotate(-4)">
          <rect x={-170} y={-150} width={340} height={300} rx={14} fill="#fff6d8" stroke={INK} strokeWidth={7} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M -140 ${-90 + i * 56} H ${140 - (i === 0 ? 0 : 0)}`} stroke="#9ab" strokeWidth={4} />)}
          <path d={`M -130 -96 h ${240 * wr}`} stroke="#c33" strokeWidth={10} strokeLinecap="round" />
          <text x={-130} y={-60} fontFamily={FONT} fontSize={44} fill={INK} opacity={wr}>03:07</text>
          <path d={`M -130 -34 h ${200 * wr}`} stroke="#445" strokeWidth={8} strokeLinecap="round" />
          <path d={`M -130 22 h ${160 * wr}`} stroke="#445" strokeWidth={8} strokeLinecap="round" />
          <g transform={`translate(${-120 + 240 * wr} ${-90 + Math.sin(f / 2) * 4}) rotate(40)`}>
            <rect x={-8} y={-70} width={16} height={80} rx={4} fill="#e8b92b" stroke={INK} strokeWidth={5} />
          </g>
        </g>
        <G xc={230} s={0.92} emotion="determined" action="point" />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 6. следующее видео: отключили отопление ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  const frost = interpolate(f, [10, 70], [0, 1], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Room id="s6" dark={0.1} />
      <Svg>
        <NightWindow x={620} y={600} w={340} h={420} />
        <rect x={638} y={618} width={304} height={384} fill="#cdeaff" opacity={0.35 * frost} />
        {/* батарея */}
        <g transform="translate(300 1000)">
          <rect x={-120} y={-150} width={240} height={150} rx={14} fill={f < 14 ? "#e66a3a" : "#6f8fb8"} stroke={INK} strokeWidth={7} />
          {[-80, -30, 20, 70].map((x) => <path key={x} d={`M ${x} -135 V -15`} stroke={INK} strokeWidth={6} />)}
        </g>
        <g transform={`translate(540 ${290}) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 ${400}) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#7fd1ff" stroke={INK} strokeWidth={20} paintOrder="stroke">ОТКЛЮЧИЛИ</text>
          <text y={110} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#7fd1ff" stroke={INK} strokeWidth={20} paintOrder="stroke">ОТОПЛЕНИЕ</text>
        </g>
        <G xc={540} s={0.75} emotion="sad" action="hug" />
      </Svg>
    </Cam>
  );
};

// ---------- 7. перешли + подпишись ----------
export const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(3);
  const b = pop(at(T("подпишись")) - 4);
  const sh = Math.sin(f / 6) * 6;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={700}>
      <Svg>
        <defs>
          <linearGradient id="g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10192a" /><stop offset="1" stopColor="#2a2150" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g7)" />
        {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={(i * 337) % W} cy={((i * 211) % 900) + 100} r={2 + (i % 3)} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 12 + i))} />)}
        <g transform={`translate(540 400) scale(${0.6 + a * 0.4})`}>
          <rect x={-440} y={-120} width={880} height={260} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-24} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>ПЕРЕШЛИ ТОМУ,</text>
          <text y={70} textAnchor="middle" fontFamily={FONT} fontSize={64} fill={INK}>КТО ЖИВЁТ ОДИН</text>
        </g>
        <g transform={`translate(540 ${640 + sh}) scale(${b})`} opacity={b > 0 ? 1 : 0}>
          <rect x={-330} y={-80} width={660} height={160} rx={34} fill="#ff4d4d" stroke={INK} strokeWidth={8} />
          <text y={26} textAnchor="middle" fontFamily={FONT} fontSize={84} fill="#fff">ПОДПИШИСЬ</text>
        </g>
        <G xc={540} s={0.75} ground={1330} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [S1, S2, S3, S4, S5, S6, S7];


type Ev = { f: string; t: number; vol: number };
export const makeEvents = (TT: (i: number) => number): Ev[] => [
  { f: "braamdark", t: 0, vol: 0.5 },
  { f: "knock", t: 0.9, vol: 0.5 },
  { f: "knock", t: 1.25, vol: 0.5 },
  { f: "deny", t: T("отвечай"), vol: 0.5 },
  { f: "deny", t: T("открывай"), vol: 0.5 },
  { f: "ding", t: TT(1) + 0.3, vol: 0.4 },
  { f: "deny", t: T("подходи"), vol: 0.5 },
  { f: "pop", t: T("молчи"), vol: 0.5 },
  { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
  { f: "pop", t: T("глазок"), vol: 0.5 },
  { f: "click", t: T("камеру"), vol: 0.5 },
  { f: "deny", t: T("включай"), vol: 0.5 },
  { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
  { f: "pop", t: T("соседям"), vol: 0.5 },
  { f: "notify", t: T("двенадцать") - 0.3, vol: 0.5 },
  { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
  { f: "type", t: T("запиши"), vol: 0.5 },
  { f: "tick", t: T("время"), vol: 0.5 },
  { f: "impact", t: TT(5) + 0.3, vol: 0.5 },
  { f: "buzz", t: TT(5) + 0.5, vol: 0.3 },
  { f: "whoosh", t: TT(6), vol: 0.5 },
  { f: "ding", t: T("подпишись"), vol: 0.5 },
];
