import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
// начало слова в озвучке (сек)
export const T = (w: string): number => {
  const k = WS.findIndex((x) => nm(x.w) === nm(w));
  if (k < 0) throw new Error("word not found: " + w);
  return WS[k].s;
};

export const HUD_LABEL = "БЕЗ СВЯЗИ";
export const HUD_COLOR = "#ffb347";
export const VIG = (p: number) => `rgba(20,8,0,${p})`;
export const ANCHORS = ["Не", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];

const FPS = 30;
const GROUND = 1120;

const MAN: Look = { skin: "#c98f6a", skinShade: "#a56f4e", hair: "#3a2a1e", top: "#d6402f", topDark: "#9c2b1e", pants: "#2b3350", cap: "#2d6cdf" };
const NEI: Look = { skin: "#d9a07a", skinShade: "#b27a58", hair: "#8a8a92", top: "#c0603a", topDark: "#8f3f22", pants: "#4a4034", mustache: true };

const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
};

// кадр сцены, в котором звучит секунда sec озвучки
const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground?: number; look?: Look; emotion?: any; action?: any; flip?: boolean; speak?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.9, ground = GROUND, look = MAN, emotion = "calm", action = "idle", flip, speak = look === MAN, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={look} x={xc - 200 * s} y={ground - 728 * s + 8} scale={s} flip={flip} speak={speak} prev={prev} switchAt={switchAt} />
);

// ---------- прогресс «5 дел» ----------
const Progress: React.FC<{ step: number }> = ({ step }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 70, top: 326, display: "flex", gap: 14 }}>
      {[1, 2, 3, 4].map((n) => {
        const done = n < step, act = n === step;
        const sc = act ? 1 + Math.sin(f / 5) * 0.06 : 1;
        return (
          <div key={n} style={{ width: 54, height: 54, borderRadius: 27, transform: `scale(${sc})`, background: done ? "#4cd37b" : act ? "#ffb347" : "rgba(255,255,255,0.18)", border: `3px solid ${INK}`, color: INK, fontFamily: FONT, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>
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

// ---------- окно с городом ----------
const Win: React.FC<{ x: number; y: number; w: number; h: number; tone: number; id: string }> = ({ x, y, w, h, tone, id }) => {
  const top = mix("#f08a4b", "#0a1226", tone), bot = mix("#ffd08a", "#1d2c4d", tone);
  const bl = [[0, 0.5, 0.22], [0.2, 0.62, 0.2], [0.42, 0.42, 0.24], [0.66, 0.58, 0.18], [0.82, 0.48, 0.22]];
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient>
        <clipPath id={id + "c"}><rect x={x} y={y} width={w} height={h} /></clipPath>
      </defs>
      <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={8} fill="#e8e2d6" stroke={INK} strokeWidth={5} />
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
      <g clipPath={`url(#${id}c)`}>
        {bl.map(([bx, bh, bw], i) => (
          <g key={i}>
            <rect x={x + bx * w} y={y + h * (1 - bh)} width={bw * w} height={h * bh} fill={mix("#2a2236", "#05070f", tone)} />
            {[0, 1, 2].map((r) => (i + r) % 3 === 0 && tone < 0.8 ? <rect key={r} x={x + bx * w + 10} y={y + h * (1 - bh) + 18 + r * 36} width={14} height={18} fill="#ffd166" opacity={0.15 + tone * 0.2} /> : null)}
          </g>
        ))}
      </g>
      <path d={`M ${x + w / 2} ${y} V ${y + h} M ${x} ${y + h * 0.55} H ${x + w}`} stroke="#e8e2d6" strokeWidth={9} />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
};

const Wall: React.FC<{ a: string; b: string; floorA?: string; floorB?: string; id: string }> = ({ a, b, floorA = "#6b4a36", floorB = "#3a2618", id }) => (
  <Svg>
    <defs>
      <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
      <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={floorA} /><stop offset="1" stopColor={floorB} /></linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}w)`} />
    <rect y={GROUND} width={W} height={H - GROUND} fill={`url(#${id}f)`} />
    <rect y={GROUND - 22} width={W} height={26} fill="#00000033" />
    {[1, 2, 3, 4].map((i) => <path key={i} d={`M 0 ${GROUND + i * 130} H ${W}`} stroke="#00000033" strokeWidth={3} />)}
  </Svg>
);

const Bubble: React.FC<{ x: number; y: number; t: string; sc: number; col?: string }> = ({ x, y, t, sc, col = "#fff" }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <text textAnchor="middle" fontFamily={FONT} fontSize={64} fill={col} stroke={INK} strokeWidth={14} paintOrder="stroke" style={{ textTransform: "uppercase" }}>{t}</text>
  </g>
);

// ---------- 1. ХУК: нет связи ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const p = pop(8);
  const blink = Math.floor(f / 10) % 2;
  const dk = interpolate(f, [Math.round(T("Стемнеет") * FPS), Math.round(T("Стемнеет") * FPS) + 40], [0.15, 0.95], clamp);
  const mx = interpolate(f, [0, 24], [-260, 340], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.1} oy={820}>
      <Wall a="#3b2a3d" b="#1f1626" id="a1" />
      <Svg>
        <Win x={90} y={470} w={300} h={400} tone={dk} id="w1" />
        <ellipse cx={540} cy={820} rx={520} ry={420} fill="#ffb347" opacity={0.07} />
        <rect x={150} y={900} width={240} height={220} rx={16} fill="#5a3a52" stroke={INK} strokeWidth={5} />
        <g transform={`translate(745 ${760 - p * 40}) rotate(${(1 - p) * 20} 0 0) scale(${0.6 + p * 0.4})`}>
          <rect x={-150} y={-260} width={300} height={520} rx={42} fill="#101018" stroke="#e8e2d6" strokeWidth={8} />
          <rect x={-130} y={-236} width={260} height={472} rx={24} fill="#1b1f33" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={-92 + i * 40} y={-120 - i * 22} width={26} height={30 + i * 22} fill={blink && i > 0 ? "#444a66" : "#667"} />)}
          <path d="M -108 -150 L 108 -10" stroke="#ff4d4d" strokeWidth={14} strokeLinecap="round" />
          <text y={70} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#fff">НЕТ СЕТИ</text>
          <rect x={-60} y={150} width={120} height={36} rx={8} fill="none" stroke="#fff" strokeWidth={5} />
          <rect x={-54} y={156} width={28} height={24} fill="#ff4d4d" />
        </g>
        <G xc={mx} s={0.95} emotion={f < 26 ? "calm" : "scared"} action={f < 26 ? "march" : "phone"} prev="march" switchAt={26} />
        <rect width={W} height={H} fill="#02030c" opacity={Math.max(0, dk - 0.15) * 0.55} />
      </Svg>
      <Progress step={0} />
    </Cam>
  );
};

// ---------- 2. вода ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const lvl = interpolate(f, [10, 120], [1040, 850], { ...clamp, easing: out });
  const wob = Math.sin(f / 4) * 4;
  const drip = (f * 7) % 70;
  const potX = [470, 610, 750];
  const bot = [0, 1, 2];
  return (
    <Cam dur={dur} z0={1.08} z1={1} px={-10} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="b2w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe4ea" /><stop offset="1" stopColor="#8cc3cf" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#b2w)" />
        {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M 0 ${i * 130 + 380} H ${W}`} stroke="#ffffff66" strokeWidth={4} />)}
        {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M ${i * 110} 380 V ${GROUND}`} stroke="#ffffff55" strokeWidth={4} />)}
        <rect y={GROUND} width={W} height={H - GROUND} fill="#25525c" />
        <rect y={GROUND} width={W} height={18} fill="#1a3a42" />
        {/* кран и струя */}
        <rect x={690} y={560} width={28} height={110} fill="#c9ced6" stroke={INK} strokeWidth={5} />
        <path d="M 704 650 h 70 v 40 h -26 v -14 h -44 z" fill="#c9ced6" stroke={INK} strokeWidth={5} />
        <rect x={754} y={690} width={10} height={Math.max(0, lvl - 690)} fill="#8fd4ff" opacity={f < 125 ? 0.9 : 0} />
        {/* ванна */}
        <rect x={400} y={780} width={610} height={290} rx={40} fill="#f4f6fa" stroke={INK} strokeWidth={6} />
        <clipPath id="tubc"><rect x={420} y={800} width={570} height={250} rx={30} /></clipPath>
        <g clipPath="url(#tubc)">
          <path d={`M 400 ${lvl} q 40 ${-14 + wob} 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 V 1060 H 400 Z`} fill="#4fb3e8" />
        </g>
        <rect x={430} y={1068} width={40} height={40} fill="#c9ced6" stroke={INK} strokeWidth={4} />
        <rect x={940} y={1068} width={40} height={40} fill="#c9ced6" stroke={INK} strokeWidth={4} />
        {/* кастрюли */}
        {potX.map((x, i) => {
          const p = pop(at(T("кастрюли")) + i * 4);
          return (
            <g key={i} transform={`translate(${x} ${GROUND + 20}) scale(${p})`}>
              <ellipse cx={0} cy={4} rx={70} ry={14} fill="#0006" />
              <rect x={-60} y={-86} width={120} height={86} rx={10} fill="#b9bfca" stroke={INK} strokeWidth={5} />
              <rect x={-84} y={-66} width={26} height={12} rx={6} fill="#8a909c" stroke={INK} strokeWidth={4} />
              <rect x={58} y={-66} width={26} height={12} rx={6} fill="#8a909c" stroke={INK} strokeWidth={4} />
              <rect x={-54} y={-80} width={108} height={16} rx={8} fill="#4fb3e8" />
            </g>
          );
        })}
        {/* бутылки */}
        {bot.map((i) => {
          const p = pop(at(T("бутылки")) + i * 5);
          return (
            <g key={i} transform={`translate(${870 + i * 52} ${GROUND + 20}) scale(${p})`}>
              <ellipse cx={0} cy={4} rx={26} ry={8} fill="#0006" />
              <rect x={-20} y={-132} width={40} height={130} rx={14} fill="#bfe8ff" stroke={INK} strokeWidth={5} opacity={0.95} />
              <rect x={-16} y={-84} width={32} height={78} rx={10} fill="#4fb3e8" />
              <rect x={-10} y={-150} width={20} height={20} rx={4} fill="#ff6b6b" stroke={INK} strokeWidth={4} />
            </g>
          );
        })}
        <ellipse cx={754} cy={730 + drip * 0.2} rx={0} ry={0} fill="#8fd4ff" />
        <G xc={interpolate(f, [0, 22], [-200, 215], { ...clamp, easing: out })} s={0.85} emotion="determined" action={f < 24 ? "march" : "point"} prev="march" switchAt={24} />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 3. тёплая комната (разрез квартиры) ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const layer = pop(at(T("слоями")));
  const hi = interpolate(f, [at(T("комнату")), at(T("комнату")) + 14], [0, 1], clamp);
  const flick = 0.9 + Math.sin(f / 3) * 0.08;
  return (
    <Cam dur={dur} z0={1} z1={1.1} px={-20} oy={820}>
      <Svg>
        <rect width={W} height={H} fill="#15121c" />
        {/* холодная комната */}
        <rect x={40} y={480} width={300} height={640} fill="#2a4766" stroke={INK} strokeWidth={6} />
        <rect x={340} y={480} width={660} height={640} fill="#6b3f2a" stroke={INK} strokeWidth={6} />
        <ellipse cx={680} cy={860} rx={330} ry={290} fill="#ffb347" opacity={0.35 * flick} />
        <rect x={40} y={1090} width={960} height={30} fill="#00000040" />
        {/* иней на холодном окне */}
        <rect x={90} y={560} width={200} height={260} rx={8} fill="#7fb2dd" stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${190} ${690} l ${Math.cos(i * 1.26) * 80} ${Math.sin(i * 1.26) * 80}`} stroke="#e8f6ff" strokeWidth={5} strokeLinecap="round" />)}
        {/* одеяло в проёме */}
        <g>
          <rect x={318} y={470} width={44} height={640} fill="#c0392b" stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <rect key={i} x={318} y={480 + i * 70} width={44} height={34} fill="#e6b34a" opacity={0.85} />)}
          <rect x={300} y={462} width={80} height={14} rx={7} fill="#c9ced6" stroke={INK} strokeWidth={4} />
        </g>
        {/* термометры */}
        <g transform="translate(200 930)">
          <rect x={-12} y={-90} width={24} height={150} rx={12} fill="#fff" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={66} r={20} fill="#4fb3e8" stroke={INK} strokeWidth={4} />
          <rect x={-5} y={10} width={10} height={56} fill="#4fb3e8" />
        </g>
        <g transform="translate(900 700)">
          <rect x={-12} y={-90} width={24} height={150} rx={12} fill="#fff" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={66} r={20} fill="#ff6b3d" stroke={INK} strokeWidth={4} />
          <rect x={-5} y={-60} width={10} height={126} fill="#ff6b3d" />
        </g>
        {/* подсветка выбранной комнаты */}
        <rect x={350} y={490} width={640} height={620} fill="none" stroke="#ffd166" strokeWidth={10} strokeDasharray="30 18" opacity={hi * (0.6 + 0.4 * Math.sin(f / 4))} />
        {/* кресло/ковёр */}
        <ellipse cx={680} cy={1100} rx={260} ry={26} fill="#a63d3d" opacity={0.7} />
        <G xc={690} s={0.88} ground={1096} emotion="relieved" action="hug" />
        {/* шарф и шапка */}
        <g transform={`translate(${690 - 200 * 0.88} ${1096 - 728 * 0.88 + 8}) scale(${0.88 * layer})`} opacity={layer > 0 ? 1 : 0} style={{ transformOrigin: "200px 200px" }}>
          <path d="M 118 84 Q 114 -14 200 -18 Q 286 -14 282 84 Z" fill="#e6564a" stroke={INK} strokeWidth={6} />
          <rect x={112} y={70} width={176} height={30} rx={14} fill="#f4d35e" stroke={INK} strokeWidth={5} />
          <circle cx={200} cy={-22} r={20} fill="#f4d35e" stroke={INK} strokeWidth={5} />
          <rect x={136} y={248} width={128} height={46} rx={22} fill="#e6564a" stroke={INK} strokeWidth={5} />
          <rect x={222} y={270} width={40} height={90} rx={16} fill="#e6564a" stroke={INK} strokeWidth={5} />
        </g>
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 4. радио ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const on = f > at(T("Радио"));
  const hand = interpolate(f, [at(T("час")), at(T("час")) + 12], [0, 30], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.1} z1={1} py={-10} oy={800}>
      <Wall a="#2b3a2e" b="#17211a" id="a4" floorA="#5a4636" floorB="#2c2018" />
      <Svg>
        {/* часы «раз в час» */}
        <g transform="translate(850 500)">
          <circle r={96} fill="#f4f1e8" stroke={INK} strokeWidth={7} />
          {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M 0 -80 V -66`} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
          <path d="M 0 0 V -60" stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${hand})`} />
          <path d="M 0 0 V -40" stroke="#ff6b6b" strokeWidth={8} strokeLinecap="round" transform="rotate(-60)" />
          <circle r={8} fill={INK} />
        </g>
        {/* стол */}
        <rect x={400} y={960} width={640} height={36} rx={10} fill="#8a6244" stroke={INK} strokeWidth={5} />
        <rect x={430} y={996} width={30} height={124} fill="#6a4a30" stroke={INK} strokeWidth={4} />
        <rect x={980} y={996} width={30} height={124} fill="#6a4a30" stroke={INK} strokeWidth={4} />
        {/* радио */}
        <g transform="translate(700 800)">
          <path d="M 120 -150 L 230 -300" stroke="#c9ced6" strokeWidth={9} strokeLinecap="round" />
          <circle cx={230} cy={-304} r={11} fill="#c9ced6" stroke={INK} strokeWidth={4} />
          <rect x={-190} y={-150} width={380} height={310} rx={36} fill="#d97a2b" stroke={INK} strokeWidth={7} />
          <rect x={-160} y={-120} width={190} height={250} rx={18} fill="#2a2018" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M -146 ${-96 + i * 32} H 16`} stroke="#5a4636" strokeWidth={8} strokeLinecap="round" />)}
          <rect x={50} y={-118} width={120} height={60} rx={10} fill={on ? "#ffe9a3" : "#444"} stroke={INK} strokeWidth={5} />
          <path d="M 64 -88 H 156" stroke={on ? "#c0392b" : "#222"} strokeWidth={4} />
          <circle cx={90} cy={50} r={32} fill="#3a3a44" stroke={INK} strokeWidth={5} />
          <path d="M 90 50 V 26" stroke="#fff" strokeWidth={5} strokeLinecap="round" transform={`rotate(${on ? 40 : -30} 90 50)`} />
          {on && [0, 1, 2].map((i) => {
            const t = ((f * 1.6 + i * 22) % 66) / 66;
            return <path key={i} d={`M ${-190 - 30 - t * 90} -40 q -20 40 0 80`} stroke="#ffd166" strokeWidth={8} fill="none" strokeLinecap="round" opacity={1 - t} />;
          })}
        </g>
        {/* телефон выключен */}
        <g transform="translate(470 960)">
          <rect x={-46} y={-170} width={92} height={170} rx={14} fill="#0b0b10" stroke="#e8e2d6" strokeWidth={5} transform="rotate(-8)" />
          <g transform="rotate(-8) translate(0 -88)">
            <circle r={14} fill="none" stroke="#666" strokeWidth={4} />
            <path d="M 0 -18 V -4" stroke="#666" strokeWidth={4} strokeLinecap="round" />
          </g>
        </g>
        <G xc={interpolate(f, [0, 20], [-180, 215], { ...clamp, easing: out })} s={0.85} emotion="calm" action={f < 22 ? "march" : "point"} prev="march" switchAt={22} />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 5. соседи ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const open = interpolate(f, [at(T("соседям") + 0.5), at(T("соседям") + 0.5) + 14], [0, 1], { ...clamp, easing: out });
  const knocks = [0.2, 0.55, 0.9].map((d) => at(T("Постучись") + d));
  const kn = knocks.map((k, i) => pop(k));
  const neigh = pop(at(T("соседям") + 0.7));
  const joy = f > at(T("соседям") + 1.4);
  return (
    <Cam dur={dur} z0={1} z1={1.1} px={-30} oy={800}>
      <Wall a="#43395a" b="#292238" id="a5" floorA="#3b3347" floorB="#1e1a28" />
      <Svg>
        {/* дверь героя (слева, затемнена) */}
        <g>
          <rect x={60} y={500} width={220} height={620} rx={10} fill="#2c2438" stroke={INK} strokeWidth={6} />
          <circle cx={250} cy={820} r={12} fill="#c9ced6" />
        </g>
        {/* дверь соседа */}
        <g transform="translate(600 500)">
          <rect x={-14} y={-14} width={268} height={634} rx={8} fill="#1b1424" stroke={INK} strokeWidth={5} />
          <rect x={0} y={0} width={240} height={620} fill={mix("#2a2030", "#ffcf7a", open)} />
          <ellipse cx={120} cy={620} rx={200 * open} ry={30 * open} fill="#ffd166" opacity={0.5} />
          <g transform={`scale(${1 - open * 0.85} 1)`}>
            <rect x={0} y={0} width={240} height={620} fill="#8a5a3a" stroke={INK} strokeWidth={6} />
            <rect x={36} y={50} width={168} height={210} rx={10} fill="#a06a44" stroke={INK} strokeWidth={4} />
            <circle cx={120} cy={300} r={12} fill="#1b1424" />
            <circle cx={206} cy={330} r={12} fill="#e6b34a" stroke={INK} strokeWidth={3} />
          </g>
          <rect x={80} y={-90} width={80} height={52} rx={8} fill="#e8e2d6" stroke={INK} strokeWidth={4} />
          <text x={120} y={-52} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={INK}>12</text>
        </g>
        {kn.map((p, i) => p > 0.05 && f < knocks[i] + 20 ? <Bubble key={i} x={520 + i * 14} y={470 - i * 46} t="ТУК" sc={p} col="#ffd166" /> : null)}
        <G xc={400} s={0.9} emotion={joy ? "relieved" : "calm"} action={f < at(T("соседям") + 0.4) ? "knock" : "idle"} prev="knock" switchAt={at(T("соседям") + 0.4)} />
        {neigh > 0.02 && (
          <g opacity={Math.min(1, neigh * 1.4)}>
            <G xc={720 + (1 - neigh) * 60} s={0.9} look={NEI} emotion={joy ? "relieved" : "calm"} action={joy ? "wave" : "idle"} flip />
          </g>
        )}
      </Svg>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 6. следующее видео: медведь ----------
const Bear: React.FC<{ x: number; y: number; sc: number; f: number }> = ({ x, y, sc, f }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <ellipse cx={0} cy={6} rx={170} ry={22} fill="#0007" />
    <rect x={-150} y={-230} width={300} height={230} rx={110} fill="#6b4630" stroke={INK} strokeWidth={7} />
    <circle cx={-90} cy={-246} r={42} fill="#6b4630" stroke={INK} strokeWidth={7} />
    <circle cx={90} cy={-246} r={42} fill="#6b4630" stroke={INK} strokeWidth={7} />
    <rect x={-110} y={-330} width={220} height={190} rx={90} fill="#7a5238" stroke={INK} strokeWidth={7} />
    <ellipse cx={0} cy={-210} rx={64} ry={46} fill="#c9a37a" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-226} rx={20} ry={13} fill={INK} />
    <circle cx={-48} cy={-276} r={11} fill={INK} />
    <circle cx={48} cy={-276} r={11} fill={INK} />
    <path d="M -26 -188 q 26 22 52 0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    <rect x={-160 + Math.sin(f / 9) * 6} y={-150} width={64} height={150} rx={30} fill="#6b4630" stroke={INK} strokeWidth={7} />
    <rect x={96 - Math.sin(f / 9) * 6} y={-150} width={64} height={150} rx={30} fill="#6b4630" stroke={INK} strokeWidth={7} />
  </g>
);

export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  const bx = interpolate(f, [0, 40], [1500, 850], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="g6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d2a1e" /><stop offset="1" stopColor="#0c140d" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g6)" />
        <rect y={GROUND} width={W} height={H - GROUND} fill="#14210f" />
        {[60, 230, 940].map((x, i) => (
          <g key={i} transform={`translate(${x} ${GROUND + 10})`}>
            <rect x={-18} y={-520 - i * 40} width={36} height={520 + i * 40} fill="#3a2a1e" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={-560 - i * 40} r={120} fill="#1f3a22" stroke={INK} strokeWidth={5} />
          </g>
        ))}
        <rect x={40} y={760} width={420} height={360} fill="#5a4636" stroke={INK} strokeWidth={6} />
        <path d="M 20 770 L 250 590 L 480 770 Z" fill="#7a3a2a" stroke={INK} strokeWidth={6} />
        <rect x={110} y={880} width={110} height={110} fill="#ffd166" stroke={INK} strokeWidth={5} />
        <rect x={290} y={900} width={110} height={220} fill="#3a2a22" stroke={INK} strokeWidth={5} />
        <Bear x={bx} y={GROUND + 20} sc={0.9} f={f} />
        <g transform={`translate(540 ${360}) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 ${480}) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={112} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">МЕДВЕДЬ</text>
          <text y={120} textAnchor="middle" fontFamily={FONT} fontSize={112} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">У ДОМА</text>
        </g>
        <G xc={540} s={0.75} emotion="scared" action="panic" />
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
          <linearGradient id="g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f2418" /><stop offset="1" stopColor="#1f4a2f" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g7)" />
        {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={(i * 337) % W} cy={((i * 211) % 900) + 100} r={2 + (i % 3)} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 12 + i))} />)}
        <g transform={`translate(540 400) scale(${0.6 + a * 0.4})`}>
          <rect x={-420} y={-120} width={840} height={260} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-24} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>ПЕРЕШЛИ ТОМУ,</text>
          <text y={70} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>КТО ЖИВЁТ У ЛЕСА</text>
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
  { f: "braamdark", t: 0, vol: 0.6 },
  { f: "buzz", t: 1.0, vol: 0.3 },
  { f: "glitch", t: T("Стемнеет"), vol: 0.4 },
  { f: "ding", t: TT(1) + 0.3, vol: 0.4 },
  { f: "pop", t: T("кастрюли"), vol: 0.5 },
  { f: "pop", t: T("бутылки"), vol: 0.5 },
  { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
  { f: "sweep", t: T("слоями"), vol: 0.4 },
  { f: "chime", t: T("комнату"), vol: 0.4 },
  { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
  { f: "click", t: T("Радио"), vol: 0.6 },
  { f: "tick", t: T("час"), vol: 0.5 },
  { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
  { f: "knock", t: T("Постучись") + 0.2, vol: 0.6 },
  { f: "knock", t: T("Постучись") + 0.55, vol: 0.6 },
  { f: "knock", t: T("Постучись") + 0.9, vol: 0.6 },
  { f: "chime", t: T("соседям") + 0.7, vol: 0.5 },
  { f: "impact", t: TT(5) + 0.3, vol: 0.5 },
  { f: "whoosh", t: TT(6), vol: 0.5 },
  { f: "ding", t: T("подпишись"), vol: 0.5 },
];
