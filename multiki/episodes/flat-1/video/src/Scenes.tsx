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

export const HUD_LABEL = "ЗАПЕРЛИ ДОМА";
export const HUD_COLOR = "#ffd166";
export const VIG = (p: number) => `rgba(12,8,20,${p})`;
export const ANCHORS = ["Заперли", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];

const FPS = 30;
const GROUND = 1120;

// новый герой: лысый, борода, фиолетовая толстовка
const MAN: Look = { skin: "#e9b98f", skinShade: "#c48f66", hair: "#c48f66", top: "#7b5cc4", topDark: "#573f94", pants: "#3a3a46", bald: true, beard: "#4a3426" };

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
      {[1, 2, 3, 4].map((n) => {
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

// ---------- комната ----------
const Room: React.FC<{ id: string; wall?: [string, string]; light?: number }> = ({ id, wall = ["#6a5a78", "#46385a"], light = 1 }) => (
  <Svg>
    <defs>
      <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={wall[0]} /><stop offset="1" stopColor={wall[1]} /></linearGradient>
      <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b2f36" /><stop offset="1" stopColor="#1e171d" /></linearGradient>
      <radialGradient id={id + "l"} cx="0.5" cy="0.1" r="0.9"><stop offset="0" stopColor="#ffe9b8" stopOpacity={0.4 * light} /><stop offset="1" stopColor="#ffe9b8" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}w)`} />
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={i * 120} y={0} width={4} height={GROUND} fill="#ffffff10" />)}
    <rect y={GROUND} width={W} height={H - GROUND} fill={`url(#${id}f)`} />
    <rect y={GROUND - 16} width={W} height={22} fill="#00000055" />
    {[1, 2, 3].map((i) => <path key={i} d={`M 0 ${GROUND + i * 130} H ${W}`} stroke="#00000055" strokeWidth={3} />)}
    <rect width={W} height={H} fill={`url(#${id}l)`} />
  </Svg>
);

const Bathtub: React.FC<{ x: number; y: number; w: number; h: number; level: number; id: string }> = ({ x, y, w, h, level, id }) => {
  const inner = h - 50;
  const wy = y + 22 + inner * (1 - level);
  return (
    <g>
      <defs><clipPath id={id}><rect x={x + 18} y={y + 22} width={w - 36} height={inner} rx={30} /></clipPath></defs>
      <rect x={x} y={y} width={w} height={h} rx={46} fill="#e8ecf2" stroke={INK} strokeWidth={7} />
      <rect x={x + 18} y={y + 22} width={w - 36} height={inner} rx={30} fill="#c9d2de" />
      <g clipPath={`url(#${id})`}>
        <rect x={x + 18} y={wy} width={w - 36} height={inner * level + 4} fill="#58b8ff" />
        {level > 0.03 && <path d={`M ${x + 18} ${wy} q ${(w - 36) / 8} -10 ${(w - 36) / 4} 0 t ${(w - 36) / 4} 0 t ${(w - 36) / 4} 0 t ${(w - 36) / 4} 0`} fill="none" stroke="#bfe6ff" strokeWidth={6} />}
      </g>
      <rect x={x + 30} y={y + h - 4} width={26} height={30} rx={8} fill="#8b93a1" stroke={INK} strokeWidth={5} />
      <rect x={x + w - 56} y={y + h - 4} width={26} height={30} rx={8} fill="#8b93a1" stroke={INK} strokeWidth={5} />
    </g>
  );
};

const Faucet: React.FC<{ x: number; y: number; run: boolean; f: number }> = ({ x, y, run, f }) => (
  <g>
    <path d={`M ${x} ${y} v -60 h 70 v 28`} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M ${x} ${y} v -60 h 70 v 28`} fill="none" stroke="#c9ced6" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
    {run && <rect x={x + 62} y={y - 30} width={16} height={Math.min(230, (f % 12) * 40 + 60)} rx={8} fill="#58b8ff" opacity={0.9} />}
  </g>
);

const Bottle: React.FC<{ x: number; y: number; fill: number }> = ({ x, y, fill }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={20} y={-26} width={30} height={28} rx={6} fill="#4a8fe0" stroke={INK} strokeWidth={5} />
    <path d="M 8 14 q 27 -22 54 0 v 150 q 0 14 -14 14 h -26 q -14 0 -14 -14 z" fill="#e8f4ff" fillOpacity={0.5} stroke={INK} strokeWidth={6} />
    <path d={`M 12 ${170 - 150 * fill} h 46 v ${150 * fill - 6} q 0 10 -10 10 h -26 q -10 0 -10 -10 z`} fill="#58b8ff" />
  </g>
);

const Can: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={76} height={100} rx={10} fill="#d9dde3" stroke={INK} strokeWidth={6} />
    <rect y={26} width={76} height={48} fill={c} stroke={INK} strokeWidth={5} />
    <circle cx={38} cy={50} r={13} fill="#fff" fillOpacity={0.85} />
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

const Tag: React.FC<{ x: number; y: number; t: string; sc: number; bg?: string; fg?: string; size?: number }> = ({ x, y, t, sc, bg = "#ffd166", fg = INK, size = 58 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <rect x={-(t.length * size * 0.33 + 30)} y={-size * 0.95} width={t.length * size * 0.66 + 60} height={size * 1.5} rx={26} fill={bg} stroke={INK} strokeWidth={7} />
    <text y={size * 0.22} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={fg}>{t}</text>
  </g>
);

// ---------- 1. ХУК ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const lock = pop(at(T("Заперли")) + 6);
  const cal = pop(at(T("неделю")));
  const tub = pop(at(T("ванны")) - 10);
  const sign = pop(at(T("ванны")));
  const hx = interpolate(f, [0, 22], [-220, 520], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.08} oy={820}>
      <Room id="b1" wall={["#5f4f70", "#3e3150"]} />
      <Svg>
        {/* дверь с замком */}
        <rect x={700} y={330} width={300} height={790} rx={12} fill="#8a5a3a" stroke={INK} strokeWidth={7} />
        <rect x={730} y={370} width={110} height={300} rx={8} fill="none" stroke="#00000055" strokeWidth={6} />
        <rect x={860} y={370} width={110} height={300} rx={8} fill="none" stroke="#00000055" strokeWidth={6} />
        <circle cx={730} cy={760} r={20} fill="#ffd166" stroke={INK} strokeWidth={5} />
        <g transform={`translate(848 760) scale(${lock})`}>
          <path d="M -34 -20 v -34 a 34 34 0 0 1 68 0 v 34" fill="none" stroke={INK} strokeWidth={22} />
          <path d="M -34 -20 v -34 a 34 34 0 0 1 68 0 v 34" fill="none" stroke="#c9ced6" strokeWidth={12} />
          <rect x={-58} y={-24} width={116} height={92} rx={16} fill="#ffd166" stroke={INK} strokeWidth={7} />
          <circle cy={18} r={11} fill={INK} />
        </g>
        {/* календарь */}
        <g transform={`translate(850 250) scale(${cal})`} opacity={Math.min(1, cal * 1.6)}>
          <rect x={-110} y={-90} width={220} height={190} rx={18} fill="#fff" stroke={INK} strokeWidth={7} />
          <rect x={-110} y={-90} width={220} height={52} rx={18} fill="#ff4d4d" stroke={INK} strokeWidth={7} />
          <text y={58} textAnchor="middle" fontFamily={FONT} fontSize={100} fill={INK}>7</text>
          <text y={-52} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="#fff">ДНЕЙ</text>
        </g>
        {/* ванна + знак «нельзя» */}
        <g opacity={Math.min(1, tub * 1.5)}>
          <Bathtub x={30} y={850} w={420} h={270} level={0.85} id="c1" />
        </g>
        <No x={240} y={760} r={150} sc={sign} />
        <G xc={hx} s={0.92} emotion={f < 26 ? "calm" : "scared"} action={f < 24 ? "march" : "idle"} prev="march" switchAt={24} />
      </Svg>
    </Cam>
  );
};

// ---------- 2. набери ванну ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const t0 = at(T("Набери")), t1 = at(T("заранее")) + 20;
  const level = interpolate(f, [t0, t1], [0.1, 0.92], clamp);
  const run = f >= t0 && f <= t1 + 8;
  const tag = pop(at(T("смыва")) - 4);
  const hx = interpolate(f, [0, 20], [-120, 760], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.04} z1={1} px={-8} oy={820}>
      <Room id="b2" wall={["#4d6a7a", "#2f4656"]} />
      <Svg>
        <Faucet x={250} y={780} run={run} f={f} />
        <Bathtub x={40} y={850} w={560} h={270} level={level} id="c2" />
        <Tag x={320} y={730} t="ДЛЯ СМЫВА" sc={tag} bg="#58b8ff" size={56} />
        <G xc={hx} s={0.92} emotion="determined" action={f < 22 ? "march" : "point"} prev="march" switchAt={22} />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 3. три литра ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const b1 = pop(at(T("три")));
  const b2 = pop(at(T("литра")));
  const b3 = pop(at(T("день")));
  const lim = pop(at(T("больше")));
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-8} oy={820}>
      <Room id="b3" wall={["#5b6b52", "#3a4833"]} />
      <Svg>
        <rect x={420} y={820} width={600} height={30} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={7} />
        <rect x={450} y={850} width={26} height={270} fill="#6e4528" stroke={INK} strokeWidth={5} />
        <rect x={960} y={850} width={26} height={270} fill="#6e4528" stroke={INK} strokeWidth={5} />
        {[b1, b2, b3].map((p, i) => (
          <g key={i} transform={`translate(${500 + i * 160} ${820 - 178 * p}) scale(1 ${p})`} opacity={Math.min(1, p * 1.6)} style={{ transformOrigin: "0 0" }}>
            <Bottle x={0} y={0} fill={0.9} />
          </g>
        ))}
        <Tag x={740} y={560} t="3 Л В ДЕНЬ" sc={b1} bg="#58b8ff" size={72} />
        <Tag x={740} y={700} t="НЕ БОЛЬШЕ" sc={lim} bg="#ff6b6b" fg="#fff" size={64} />
        <G xc={230} s={0.92} emotion="determined" action="point" />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 4. холодильник ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const sign = pop(at(T("зря")) - 8);
  const items = pop(at(T("скоропортящееся")) - 12);
  const first = pop(at(T("сначала")));
  const open = f > at(T("сначала"));
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-8} oy={820}>
      <Room id="b4" wall={["#6a5a5a", "#483838"]} />
      <Svg>
        <rect x={560} y={330} width={380} height={790} rx={26} fill="#dfe6ee" stroke={INK} strokeWidth={8} />
        {open ? (
          <g>
            <rect x={584} y={354} width={332} height={742} rx={16} fill="#fff6d8" stroke={INK} strokeWidth={5} />
            {[0, 1, 2].map((r) => <rect key={r} x={584} y={540 + r * 200} width={332} height={12} fill="#9aa4b1" />)}
            <g opacity={items}>
              <rect x={620} y={440} width={70} height={100} rx={8} fill="#fff" stroke={INK} strokeWidth={6} />
              <rect x={620} y={440} width={70} height={36} rx={8} fill="#58b8ff" stroke={INK} strokeWidth={5} />
              <ellipse cx={780} cy={500} rx={70} ry={40} fill="#e0605a" stroke={INK} strokeWidth={6} />
              <path d="M 640 700 l 120 -50 v 100 h -120 z" fill="#ffd166" stroke={INK} strokeWidth={6} />
              <circle cx={850} cy={720} r={34} fill="#ffb347" stroke={INK} strokeWidth={6} />
            </g>
          </g>
        ) : (
          <g>
            <path d="M 560 620 H 940" stroke={INK} strokeWidth={8} />
            <rect x={600} y={460} width={18} height={110} rx={9} fill="#9aa4b1" stroke={INK} strokeWidth={5} />
            <rect x={600} y={660} width={18} height={150} rx={9} fill="#9aa4b1" stroke={INK} strokeWidth={5} />
          </g>
        )}
        <No x={750} y={720} r={130} sc={open ? 0 : sign} />
        <Tag x={750} y={260} t="СНАЧАЛА ЭТО" sc={first} bg="#ffd166" size={62} />
        <G xc={250} s={0.92} emotion="determined" action="point" />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 5. консервы потом ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const cans = pop(at(T("Консервы")));
  const later = pop(at(T("потом")));
  const cols = ["#d1473f", "#4cb36a", "#e8a33a", "#4a8fe0"];
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-8} oy={800}>
      <Room id="b5" wall={["#625a74", "#42395a"]} light={0.8} />
      <Svg>
        {[0, 1].map((r) => <rect key={r} x={420} y={600 + r * 240} width={620} height={26} rx={8} fill="#8a5a3a" stroke={INK} strokeWidth={7} />)}
        {[0, 1].map((r) => cols.map((c, i) => (
          <g key={r + "-" + i} transform={`translate(${440 + i * 150} ${(600 + r * 240) - 100 * cans}) scale(1 ${cans})`} style={{ transformOrigin: "0 100px" }} opacity={Math.min(1, cans * 1.6)}>
            <Can x={0} y={0} c={c} />
          </g>
        )))}
        <g transform={`translate(740 400) scale(${later})`} opacity={Math.min(1, later * 1.6)}>
          <circle r={100} fill="#fff" stroke={INK} strokeWidth={10} />
          <path d={`M 0 0 L ${Math.sin(f / 5) * 66} ${-Math.cos(f / 5) * 66}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <path d="M 0 0 L 0 -46" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <circle r={9} fill={INK} />
        </g>
        <Tag x={740} y={250} t="ПОТОМ" sc={later} bg="#ffd166" size={86} />
        <G xc={230} s={0.92} emotion="calm" action="idle" />
      </Svg>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 6. следующее видео: за тобой идут ночью ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  const hx = interpolate(f, [0, dur], [-100, 760], clamp);
  const sx = interpolate(f, [0, dur], [-420, 380], clamp);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Svg>
        <defs>
          <linearGradient id="g6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1030" /><stop offset="1" stopColor="#1d2548" /></linearGradient>
          <radialGradient id="lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe9a8" stopOpacity={0.55} /><stop offset="1" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g6)" />
        {Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={(i * 211) % W} cy={((i * 137) % 480) + 40} r={2 + (i % 3)} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 10 + i))} />)}
        <rect y={GROUND} width={W} height={H - GROUND} fill="#14182c" />
        <rect y={GROUND - 12} width={W} height={18} fill="#00000055" />
        <circle cx={820} cy={760} r={260} fill="url(#lamp)" />
        <rect x={808} y={560} width={24} height={560} fill="#3a3f55" stroke={INK} strokeWidth={6} />
        <rect x={760} y={528} width={120} height={46} rx={14} fill="#ffe9a8" stroke={INK} strokeWidth={6} />
        {/* тень-преследователь */}
        <g transform={`translate(${sx} ${GROUND - 560})`} opacity={0.9}>
          <ellipse cx={0} cy={60} rx={60} ry={70} fill="#05060d" />
          <path d="M -70 120 q 0 -20 70 -20 q 70 0 70 20 v 380 h -140 z" fill="#05060d" />
          <circle cx={-18} cy={50} r={8} fill="#ff4d4d" /><circle cx={22} cy={50} r={8} fill="#ff4d4d" />
        </g>
        <g transform={`translate(540 ${290}) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 ${400}) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">ЗА ТОБОЙ</text>
          <text y={110} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#ff6b6b" stroke={INK} strokeWidth={22} paintOrder="stroke">ИДУТ НОЧЬЮ</text>
        </g>
        <G xc={hx} s={0.8} emotion="scared" action="march" />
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
          <linearGradient id="g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1430" /><stop offset="1" stopColor="#3a2a5c" /></linearGradient>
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
  { f: "metal", t: T("Заперли") + 0.3, vol: 0.5 },
  { f: "pop", t: T("неделю"), vol: 0.4 },
  { f: "deny", t: T("ванны"), vol: 0.5 },
  { f: "ding", t: TT(1) + 0.3, vol: 0.4 },
  { f: "sweep", t: T("Набери"), vol: 0.35 },
  { f: "chime", t: T("смыва"), vol: 0.4 },
  { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
  { f: "pop", t: T("три"), vol: 0.4 },
  { f: "pop", t: T("литра"), vol: 0.4 },
  { f: "pop", t: T("день"), vol: 0.4 },
  { f: "deny", t: T("больше"), vol: 0.5 },
  { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
  { f: "deny", t: T("зря"), vol: 0.5 },
  { f: "chime", t: T("скоропортящееся"), vol: 0.4 },
  { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
  { f: "thud", t: T("Консервы"), vol: 0.5 },
  { f: "tick", t: T("потом"), vol: 0.5 },
  { f: "impact", t: TT(5) + 0.3, vol: 0.5 },
  { f: "whoosh", t: TT(6), vol: 0.5 },
  { f: "ding", t: T("подпишись"), vol: 0.5 },
];
