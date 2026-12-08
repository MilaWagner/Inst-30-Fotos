import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
export const T = (w: string): number => {
  const k = WS.findIndex((x) => nm(x.w) === nm(w));
  if (k < 0) throw new Error("word not found: " + w);
  return WS[k].s;
};

export const HUD_LABEL = "НОЧЬ • ОПОВЕЩЕНИЕ";
export const HUD_COLOR = "#ffd166";
export const VIG = (p: number) => `rgba(6,6,18,${p})`;
export const ANCHORS = ["Ночью", "Первое", "Второе", "Третье", "последнее", "В", "Перешли"];

const FPS = 30;
const GROUND = 1120;

const MAN: Look = { skin: "#c68e63", skinShade: "#a06c45", hair: "#1d1b24", top: "#7a5cc9", topDark: "#523d92", pants: "#2d3548", mustache: true };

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

// ---------- 1. ХУК: оповещение «не выходите» ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const card = pop(at(T("оповещение")));
  const sign = pop(at(T("выходи")));
  const hx = interpolate(f, [0, 20], [-200, 230], { ...clamp, easing: out });
  const blink = 0.55 + Math.abs(Math.sin(f / 7)) * 0.4;
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={820}>
      <Room id="s1" />
      <Svg>
        <NightWindow x={60} y={560} w={330} h={420} />
        <Door x={720} y={690} w={250} h={430} />
        {/* часы 03:00 */}
        <g transform="translate(850 610)">
          <rect x={-110} y={-52} width={220} height={104} rx={16} fill="#10121a" stroke={INK} strokeWidth={6} />
          <text y={30} textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#ff4d4d">03:00</text>
        </g>
        <g transform={`translate(775 ${410}) scale(${card})`} opacity={Math.min(1, card * 1.6)}>
          <rect x={-265} y={-120} width={530} height={240} rx={34} fill="#b3261e" opacity={blink} stroke={INK} strokeWidth={8} />
          <path d="M -225 -40 L -185 -100 L -145 -40 Z" fill="#ffd166" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <text x={-100} y={-50} fontFamily={FONT} fontSize={36} fill="#fff">ОПОВЕЩЕНИЕ</text>
          <text y={50} textAnchor="middle" fontFamily={FONT} fontSize={64} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">НЕ ВЫХОДИТЕ</text>
        </g>
        <No x={845} y={900} r={150} sc={sign} />
        <G xc={hx} s={0.92} emotion={f < 24 ? "calm" : "scared"} action={f < 22 ? "march" : "phone"} prev="march" switchAt={22} />
      </Svg>
    </Cam>
  );
};

// ---------- 2. закрой окна, запри дверь ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const c0 = at(T("Закрой"));
  const open = 1 - interpolate(f, [c0, c0 + 24], [0, 1], { ...clamp, easing: out });
  const lock = pop(at(T("запри")));
  return (
    <Cam dur={dur} z0={1} z1={1.07} px={-8} oy={820}>
      <Room id="s2" />
      <Svg>
        <NightWindow x={380} y={470} w={380} h={440} open={open} />
        <Door x={810} y={690} w={190} h={430} locked={lock} />
        <g transform={`translate(560 ${380}) scale(${pop(c0 + 4)})`} opacity={Math.min(1, pop(c0 + 4) * 1.6)}>
          <path d="M -40 0 H 40 M 18 -22 L 42 0 L 18 22" stroke={INK} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M 40 0 H -40 M -18 -22 L -42 0 L -18 22" transform="translate(0 0)" stroke="#4cd37b" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0} />
        </g>
        <G xc={180} s={0.92} emotion="determined" action="point" />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 3. вода ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const w0 = at(T("воды"));
  const lvl = interpolate(f, [w0, w0 + 70], [0.08, 0.86], { ...clamp, easing: out });
  const drops = f >= w0 - 2 && lvl < 0.86;
  return (
    <Cam dur={dur} z0={1} z1={1.07} px={-8} oy={820}>
      <Room id="s3" />
      <Svg>
        {/* ванна */}
        <g>
          <rect x={360} y={880} width={640} height={240} rx={34} fill="#d8dfe8" stroke={INK} strokeWidth={7} />
          <rect x={382} y={900} width={596} height={200} rx={26} fill="#a9b4c4" />
          <rect x={382} y={1100 - 200 * lvl} width={596} height={200 * lvl} rx={20} fill="#3da5ff" opacity={0.9} />
          <path d={`M 382 ${1100 - 200 * lvl} h 596`} stroke="#bfe4ff" strokeWidth={5} />
          <rect x={380} y={1118} width={50} height={28} fill="#8a93a3" stroke={INK} strokeWidth={5} />
          <rect x={930} y={1118} width={50} height={28} fill="#8a93a3" stroke={INK} strokeWidth={5} />
          {/* кран */}
          <path d="M 880 640 v 130 q 0 30 -30 30 h -60 v 30" fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
          <path d="M 880 640 v 130 q 0 30 -30 30 h -60 v 30" fill="none" stroke="#c9ced6" strokeWidth={14} strokeLinecap="round" />
          {drops && <rect x={782} y={830} width={14} height={1100 - 200 * lvl - 830} fill="#3da5ff" opacity={0.85} />}
        </g>
        {/* кастрюля */}
        <g transform="translate(560 790)">
          <rect x={-60} y={-70} width={120} height={80} rx={10} fill="#b8bec8" stroke={INK} strokeWidth={6} />
          <rect x={-60} y={-70} width={120} height={80 * (1 - lvl) } rx={4} fill="#8c93a0" />
          <rect x={-72} y={-80} width={144} height={14} rx={7} fill="#cfd5dc" stroke={INK} strokeWidth={5} />
          <rect x={60} y={-48} width={34} height={14} rx={7} fill="#8a93a3" stroke={INK} strokeWidth={5} />
        </g>
        <Bubble x={690} y={560} t="ВОДА" sc={pop(w0)} col="#7fd1ff" size={110} />
        <G xc={200} s={0.92} emotion="determined" action="point" />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 4. телефон, фонарик, радио ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const ph = pop(at(T("Заряди")));
  const fl = pop(at(T("фонарик")));
  const ra = pop(at(T("радио")));
  const charge = interpolate(f, [at(T("Заряди")), at(T("Заряди")) + 60], [0.15, 1], clamp);
  const beam = 0.55 + Math.sin(f / 6) * 0.1;
  return (
    <Cam dur={dur} z0={1} z1={1.07} px={-8} oy={820}>
      <Room id="s4" dark={0.12} />
      <Svg>
        {/* стол */}
        <rect x={420} y={920} width={620} height={26} rx={8} fill="#8a5a38" stroke={INK} strokeWidth={6} />
        <rect x={450} y={946} width={26} height={174} fill="#6b4328" stroke={INK} strokeWidth={5} />
        <rect x={980} y={946} width={26} height={174} fill="#6b4328" stroke={INK} strokeWidth={5} />
        {/* телефон на зарядке */}
        <g transform={`translate(520 ${920}) scale(${ph})`} opacity={Math.min(1, ph * 1.6)}>
          <rect x={-46} y={-140} width={92} height={140} rx={14} fill="#10121a" stroke="#e8e2d6" strokeWidth={6} />
          <rect x={-34} y={-126} width={68} height={112} rx={8} fill="#1b1f33" />
          <rect x={-22} y={-60 - 50 * charge + 10} width={44} height={50 * charge} fill="#4cd37b" />
          <text y={-88} textAnchor="middle" fontFamily={FONT} fontSize={20} fill="#fff">{Math.round(charge * 100)}%</text>
          <path d="M 0 0 q 0 40 60 40" stroke={INK} strokeWidth={6} fill="none" />
        </g>
        {/* фонарик + луч */}
        <g transform={`translate(740 ${906}) scale(${fl})`} opacity={Math.min(1, fl * 1.6)}>
          <path d="M 30 -26 L 380 -120 L 380 70 Z" fill="#fff6c0" opacity={fl > 0.9 ? beam : 0} />
          <rect x={-70} y={-34} width={100} height={44} rx={12} fill="#e8b92b" stroke={INK} strokeWidth={6} />
          <rect x={26} y={-44} width={30} height={64} rx={10} fill="#cfd5dc" stroke={INK} strokeWidth={6} />
        </g>
        {/* радио */}
        <g transform={`translate(900 ${920}) scale(${ra})`} opacity={Math.min(1, ra * 1.6)}>
          <rect x={-90} y={-130} width={180} height={130} rx={16} fill="#d35a38" stroke={INK} strokeWidth={6} />
          <circle cx={-40} cy={-62} r={34} fill="#3b2a24" stroke={INK} strokeWidth={5} />
          <circle cx={-40} cy={-62} r={16} fill="#7a5f4a" />
          <rect x={14} y={-100} width={62} height={24} rx={6} fill="#ffe29a" stroke={INK} strokeWidth={4} />
          <path d="M 60 -130 L 110 -230" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
        <G xc={230} s={0.92} emotion="calm" action="phone" />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 5. свет у окна не включай ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const off = at(T("включай"));
  const on = f < off ? 1 : Math.max(0, 1 - (f - off) / 8);
  const nsign = pop(at(T("свет")));
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={820}>
      <Room id="s5" dark={0.25 + (1 - on) * 0.25} />
      <Svg>
        <NightWindow x={560} y={470} w={380} h={440} lightOn={0} />
        {/* торшер */}
        <g>
          <path d="M 420 1120 V 640" stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d="M 420 1120 V 640" stroke="#b8bec8" strokeWidth={10} strokeLinecap="round" />
          <ellipse cx={420} cy={1124} rx={70} ry={16} fill="#2a2433" stroke={INK} strokeWidth={6} />
          <path d="M 340 640 L 380 520 H 460 L 500 640 Z" fill="#ffd166" stroke={INK} strokeWidth={7} opacity={0.35 + 0.65 * on} />
          <circle cx={420} cy={650} r={170 * on} fill="#ffd166" opacity={0.18 * on} />
        </g>
        <No x={420} y={700} r={150} sc={nsign} />
        <G xc={200} s={0.92} emotion="determined" action={f < off ? "idle" : "press"} prev="idle" switchAt={off} />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 6. следующее видео: зовут голосом ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  const shake = Math.sin(f * 0.9) * (f > 20 ? 1.6 : 0);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Room id="s6" dark={0.2} />
      <Svg>
        <g transform={`translate(${shake} 0)`}>
          <Door x={650} y={640} w={280} h={480} />
        </g>
        <Bubble x={790} y={625} t="ОТКРОЙ…" sc={pop(30)} col="#ffd166" size={70} />
        <g transform={`translate(540 ${290}) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 ${400}) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#ffd166" stroke={INK} strokeWidth={20} paintOrder="stroke">ЗА ДВЕРЬЮ ЗОВУТ</text>
          <text y={110} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#ffd166" stroke={INK} strokeWidth={20} paintOrder="stroke">ТВОИМ ГОЛОСОМ</text>
        </g>
        <G xc={250} s={0.75} emotion="scared" action="panic" />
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
  { f: "notify", t: T("оповещение"), vol: 0.6 },
  { f: "deny", t: T("выходи"), vol: 0.5 },
  { f: "ding", t: TT(1) + 0.3, vol: 0.4 },
  { f: "click", t: T("Закрой") + 0.3, vol: 0.5 },
  { f: "click", t: T("запри"), vol: 0.6 },
  { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
  { f: "pop", t: T("воды"), vol: 0.5 },
  { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
  { f: "click", t: T("Заряди") + 0.2, vol: 0.5 },
  { f: "click", t: T("фонарик"), vol: 0.5 },
  { f: "tick", t: T("радио"), vol: 0.5 },
  { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
  { f: "click", t: T("включай"), vol: 0.6 },
  { f: "impact", t: TT(5) + 0.3, vol: 0.5 },
  { f: "knock", t: T("зовут"), vol: 0.5 },
  { f: "knock", t: T("зовут") + 0.35, vol: 0.5 },
  { f: "whoosh", t: TT(6), vol: 0.5 },
  { f: "ding", t: T("подпишись"), vol: 0.5 },
];
