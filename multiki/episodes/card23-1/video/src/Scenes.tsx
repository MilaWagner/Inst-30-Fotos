import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Look, SceneStart } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";
import timings from "./timings.json";

const WS = (timings as any).words as { w: string; s: number; e: number }[];
const nm = (x: string) => x.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
export const T = (w: string, n = 0): number => {
  const k = WS.map((x, i) => (nm(x.w) === nm(w) ? i : -1)).filter((i) => i >= 0)[n] ?? -1;
  if (k < 0) throw new Error("word not found: " + w);
  return WS[k].s;
};

export const HUD_LABEL = "КАРТА ЗА ГРАНИЦЕЙ";
export const HUD_COLOR = "#ffd166";
export const VIG = (p: number) => `rgba(8,20,40,${p})`;
export const ANCHORS = ["Заблокировали", "Банк", "Первое", "Второе", "Третье", "Четвёртое", "следующем"];

const FPS = 30;
const GROUND = 1120;

// новый герой: бородач в оранжевой толстовке (турист)
const GUY: Look = { skin: "#e9b88f", skinShade: "#c98d63", hair: "#2e2420", top: "#e8873a", topDark: "#b3601f", pants: "#2f4a6b", beard: "#2e2420" };

const useAt = () => {
  const start = React.useContext(SceneStart);
  return (sec: number) => Math.round(sec * FPS) - start;
};
const usePop = () => {
  const f = useCurrentFrame();
  return (f0: number) => (f < f0 ? 0 : spring({ frame: f - f0, fps: FPS, config: { damping: 12, mass: 0.5 } }));
};

const G: React.FC<{ xc: number; s?: number; ground?: number; emotion?: any; action?: any; flip?: boolean; prev?: any; switchAt?: number }> = ({ xc, s = 0.9, ground = GROUND, emotion = "calm", action = "idle", flip, prev, switchAt }) => (
  <Hero emotion={emotion} action={action} look={GUY} x={xc - 200 * s} y={ground - 728 * s + 8} scale={s} flip={flip} speak prev={prev} switchAt={switchAt} />
);

const Progress: React.FC<{ step: number }> = ({ step }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 70, top: 352, display: "flex", gap: 14 }}>
      {[1, 2, 3, 4].map((n) => {
        const done = n < step, act = n === step;
        const sc = act ? 1 + Math.sin(f / 5) * 0.06 : 1;
        return (
          <div key={n} style={{ width: 54, height: 54, borderRadius: 27, transform: `scale(${sc})`, background: done ? "#4cd37b" : act ? "#ffd166" : "rgba(255,255,255,0.3)", border: `3px solid ${INK}`, color: INK, fontFamily: FONT, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>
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

// ---------- южная улица ----------
const Street: React.FC<{ id: string; f: number; dusk?: number }> = ({ id, f, dusk = 0 }) => {
  const bl = [
    { x: -40, w: 380, h: 520, c: "#f2c9a0", a: "#e0527a" },
    { x: 340, w: 360, h: 430, c: "#f7e3b5", a: "#2f9d9a" },
    { x: 700, w: 420, h: 560, c: "#e9b9a1", a: "#e0a43a" },
  ];
  return (
    <Svg>
      <defs>
        <linearGradient id={id + "k"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc8ff" /><stop offset="1" stopColor="#d6f0ff" /></linearGradient>
        <linearGradient id={id + "p"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cdbfa8" /><stop offset="1" stopColor="#9d8f7b" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}k)`} />
      <circle cx={900} cy={250} r={90} fill="#fff6c8" opacity={0.9} />
      {bl.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={GROUND - b.h} width={b.w} height={b.h} fill={b.c} stroke={INK} strokeWidth={6} />
          {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={r * 2 + c} x={b.x + 50 + c * 150} y={GROUND - b.h + 50 + r * 120} width={90} height={80} rx={8} fill="#6fa3c7" stroke={INK} strokeWidth={5} />))}
          <path d={`M ${b.x} ${GROUND - 230} h ${b.w} l -20 70 h ${-b.w + 40} Z`} fill={b.a} stroke={INK} strokeWidth={6} />
        </g>
      ))}
      {/* пальма */}
      <g transform="translate(990 560)">
        <path d="M 0 560 Q 20 300 0 100" stroke="#8a5a3a" strokeWidth={28} fill="none" strokeLinecap="round" />
        {[-70, -35, 0, 35, 70].map((a) => <path key={a} d={`M 0 100 Q ${a * 2.2} ${20 + Math.abs(a)} ${a * 3.2} ${110 + Math.abs(a) * 1.5 + Math.sin(f / 18 + a) * 6}`} stroke="#2f8f4e" strokeWidth={26} fill="none" strokeLinecap="round" />)}
      </g>
      <rect y={GROUND} width={W} height={H - GROUND} fill={`url(#${id}p)`} />
      <path d={`M 0 ${GROUND} H ${W}`} stroke={INK} strokeWidth={6} />
      {[1, 2, 3].map((i) => <path key={i} d={`M 0 ${GROUND + i * 150} H ${W}`} stroke="#00000018" strokeWidth={3} />)}
      {dusk > 0 && <rect width={W} height={H} fill="#0b1b3a" opacity={dusk} />}
    </Svg>
  );
};

const No: React.FC<{ x: number; y: number; r: number; sc: number }> = ({ x, y, r, sc }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
    <circle r={r} fill="#ff4d4d" fillOpacity={0.18} stroke={INK} strokeWidth={r * 0.2} />
    <circle r={r} fill="none" stroke="#ff4d4d" strokeWidth={r * 0.12} />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" />
    <path d={`M ${-r * 0.7} ${-r * 0.7} L ${r * 0.7} ${r * 0.7}`} stroke="#ff4d4d" strokeWidth={r * 0.12} strokeLinecap="round" />
  </g>
);

const Phone: React.FC<{ x: number; y: number; rot?: number; sc?: number; children?: React.ReactNode }> = ({ x, y, rot = 0, sc = 1, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
    <rect x={-150} y={-260} width={300} height={520} rx={44} fill="#101018" stroke="#e8e2d6" strokeWidth={8} />
    <rect x={-130} y={-236} width={260} height={472} rx={26} fill="#1b2a3d" />
    {children}
  </g>
);

const Card: React.FC<{ x: number; y: number; rot?: number; sc?: number; c1: string; c2: string; back?: boolean; label?: string }> = ({ x, y, rot = 0, sc = 1, c1, c2, back, label }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
    <rect x={-170} y={-108} width={340} height={216} rx={26} fill={c1} stroke={INK} strokeWidth={7} />
    <rect x={-170} y={-108} width={340} height={216} rx={26} fill={c2} opacity={0.35} />
    {back ? (
      <>
        <rect x={-170} y={-70} width={340} height={46} fill="#1b1424" />
        <rect x={-150} y={0} width={210} height={40} rx={6} fill="#fff" />
        <text x={50} y={32} textAnchor="end" fontFamily={FONT} fontSize={30} fill={INK}>***</text>
        <text x={150} y={85} textAnchor="end" fontFamily={FONT} fontSize={24} fill="#fff">☎ 8 800 …</text>
      </>
    ) : (
      <>
        <rect x={-136} y={-62} width={64} height={48} rx={9} fill="#ffd166" stroke={INK} strokeWidth={4} />
        <text x={-136} y={50} fontFamily={FONT} fontSize={30} fill="#fff">•••• •••• ••••</text>
        {label && <text x={-136} y={88} fontFamily={FONT} fontSize={22} fill="#fff">{label}</text>}
      </>
    )}
  </g>
);

// ---------- 1. ХУК ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const hx = interpolate(f, [0, 22], [-160, 290], { ...clamp, easing: out });
  const arrived = f > 22;
  const no = pop(at(T("никому")));
  const dec = pop(8);
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={820}>
      <Street id="s1" f={f} />
      <Svg>
        {/* прилавок и терминал */}
        <rect x={600} y={960} width={440} height={170} rx={14} fill="#8a5a3a" stroke={INK} strokeWidth={7} />
        <g transform={`translate(820 ${880}) scale(${dec})`}>
          <rect x={-110} y={-70} width={220} height={140} rx={20} fill="#2c313c" stroke={INK} strokeWidth={6} />
          <rect x={-90} y={-52} width={180} height={64} rx={8} fill="#ff4d4d" />
          <text y={-7} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#fff">DECLINED</text>
        </g>
        <Phone x={820} y={560} rot={4} sc={0.78}>
          <text y={-150} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="#fff">SMS</text>
          <text y={0} textAnchor="middle" fontFamily={FONT} fontSize={92} fill="#ffd166">4 8 2 1</text>
        </Phone>
        <No x={820} y={560} r={190} sc={no} />
        <G xc={hx} s={0.9} emotion={arrived ? "scared" : "calm"} action={arrived ? "idle" : "march"} prev="march" switchAt={22} />
      </Svg>
    </Cam>
  );
};

// ---------- 2. причина: антифрод ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const p = interpolate(f, [at(T("необычных")) - 12, at(T("стране")) + 6], [0, 1], clamp);
  const sh = pop(at(T("блокирует")));
  const ban = pop(at(T("необычных")));
  const cx = 160 + p * 640;
  const cy = 700 - Math.sin(p * Math.PI) * 220;
  return (
    <Cam dur={dur} z0={1} z1={1.06} px={-6} oy={820}>
      <Street id="s2" f={f} dusk={0.15} />
      <Svg>
        {/* карта летит по дуге в другую страну */}
        <path d="M 160 700 Q 480 260 800 700" stroke="#fff" strokeWidth={8} strokeDasharray="22 18" fill="none" opacity={0.8} />
        <circle cx={160} cy={700} r={24} fill="#4cd37b" stroke={INK} strokeWidth={6} />
        <circle cx={800} cy={700} r={24} fill="#ff5a4d" stroke={INK} strokeWidth={6} />
        <Card x={cx} y={cy} rot={-12 + p * 24} sc={0.55} c1="#2b6fd6" c2="#1b2a6d" />
        <g transform={`translate(800 520) scale(${sh})`} opacity={Math.min(1, sh * 1.6)}>
          <path d="M 0 -90 L 80 -60 V 10 Q 80 70 0 100 Q -80 70 -80 10 V -60 Z" fill="#ff5a4d" stroke={INK} strokeWidth={8} />
          <text y={34} textAnchor="middle" fontFamily={FONT} fontSize={90} fill="#fff">!</text>
        </g>
        <g transform={`translate(540 450) scale(${ban})`} opacity={Math.min(1, ban * 1.6)}>
          <rect x={-330} y={-60} width={660} height={120} rx={32} fill="#ffd166" stroke={INK} strokeWidth={8} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={56} fill={INK}>НЕОБЫЧНАЯ СТРАНА</text>
        </g>
        <G xc={300} s={0.85} emotion="sad" action="idle" />
      </Svg>
    </Cam>
  );
};

// ---------- 3. позвони по номеру на обороте ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const c = pop(at(T("обратной")) - 8);
    return (
    <Cam dur={dur} z0={1} z1={1.07} px={-8} oy={800}>
      <Street id="s3" f={f} />
      <Svg>
        <g transform={`translate(790 640) scale(${c})`} opacity={Math.min(1, c * 1.6)}>
          <Card x={0} y={0} rot={-6} sc={1.45} c1="#2b6fd6" c2="#1b2a6d" back />
        </g>
        <G xc={290} s={0.9} emotion="determined" action="phone" />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 4. код из СМС и 3 цифры — не называй ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const n1 = pop(at(T("СМС", 1)) );
  const n2 = pop(at(T("цифры")));
  return (
    <Cam dur={dur} z0={1} z1={1.07} px={-6} oy={820}>
      <Street id="s4" f={f} />
      <Svg>
        <Phone x={650} y={560} rot={-5} sc={0.62}>
          <text y={-140} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="#fff">SMS</text>
          <text y={10} textAnchor="middle" fontFamily={FONT} fontSize={96} fill="#ffd166">4 8 2 1</text>
        </Phone>
        <No x={650} y={560} r={160} sc={n1} />
        <Card x={900} y={760} rot={8} sc={0.78} c1="#2b6fd6" c2="#1b2a6d" back />
        <No x={900} y={760} r={150} sc={n2} />
        <G xc={300} s={0.88} emotion="scared" action="point" />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 5. предупреди банк о поездке ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(at(T("поездкой")) - 6);
  const ok = pop(at(T("предупреди")) + 6);
  return (
    <Cam dur={dur} z0={1} z1={1.07} oy={820}>
      <Street id="s5" f={f} />
      <Svg>
        <g transform={`translate(780 ${600 - Math.sin(f / 14) * 6}) scale(${a})`} opacity={Math.min(1, a * 1.6)}>
          <Phone x={0} y={0} sc={0.95}>
            <text y={-150} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="#fff">БАНК</text>
            <text y={-60} textAnchor="middle" fontFamily={FONT} fontSize={70}>✈</text>
            <text y={20} textAnchor="middle" fontFamily={FONT} fontSize={38} fill="#ffd166">Я В ПОЕЗДКЕ</text>
            <rect x={-90} y={80} width={180} height={64} rx={20} fill="#4cd37b" stroke={INK} strokeWidth={5} />
            <text y={126} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={INK}>ОК</text>
          </Phone>
        </g>
        <g transform={`translate(950 380) scale(${ok})`}>
          <circle r={56} fill="#4cd37b" stroke={INK} strokeWidth={7} />
          <path d="M -26 0 L -8 20 L 28 -22" stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <G xc={280} s={0.9} emotion="determined" action="phone" />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 6. вторая карта другого банка ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(at(T("бери")));
  const b = pop(at(T("вторую")) + 4);
  const lab = pop(at(T("другого")));
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={820}>
      <Street id="s6" f={f} />
      <Svg>
        <g transform={`translate(0 ${-Math.sin(f / 15) * 5})`}>
          <g opacity={Math.min(1, a * 1.6)}><Card x={800} y={520} rot={-8} sc={a * 0.78} c1="#2b6fd6" c2="#1b2a6d" label="БАНК 1" /></g>
          <g opacity={Math.min(1, b * 1.6)}><Card x={840} y={800} rot={6} sc={b * 0.78} c1="#e8873a" c2="#a8431b" label="БАНК 2" /></g>
        </g>
        <g transform={`translate(780 330) scale(${lab})`} opacity={Math.min(1, lab * 1.6)}>
          <rect x={-290} y={-52} width={580} height={104} rx={30} fill="#ffd166" stroke={INK} strokeWidth={8} />
          <text y={20} textAnchor="middle" fontFamily={FONT} fontSize={50} fill={INK}>ДРУГОЙ БАНК</text>
        </g>
        <G xc={270} s={0.9} emotion="relieved" action="idle" />
      </Svg>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 7. концовка ----------
export const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const a = pop(at(T("связи")) - 8);
  const b = pop(at(T("перешли")));
  const c = pop(at(T("подпишись")) - 4);
  return (
    <Cam dur={dur} z0={1} z1={1.05} oy={820}>
      <Street id="s7" f={f} dusk={0.35} />
      <Svg>
        <g transform={`translate(540 400) scale(${Math.max(0.01, pop(4))})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={44} fill="#ffd166" stroke={INK} strokeWidth={12} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 520) scale(${a})`} opacity={Math.min(1, a * 1.6)}>
          <rect x={-440} y={-70} width={880} height={150} rx={34} fill="#ffd166" stroke={INK} strokeWidth={8} />
          <text y={-6} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={INK}>БЕЗ СВЯЗИ</text>
          <text y={50} textAnchor="middle" fontFamily={FONT} fontSize={52} fill={INK}>В ЧУЖОЙ СТРАНЕ</text>
        </g>
        <g transform={`translate(270 690) scale(${b * 0.8})`} opacity={Math.min(1, b * 1.6)}>
          <rect x={-220} y={-44} width={440} height={88} rx={30} fill="#4cd37b" stroke={INK} strokeWidth={7} />
          <text y={18} textAnchor="middle" fontFamily={FONT} fontSize={46} fill={INK}>ПЕРЕШЛИ</text>
        </g>
        <g transform={`translate(810 690) scale(${c * 0.8})`} opacity={Math.min(1, c * 1.6)}>
          <rect x={-220} y={-44} width={440} height={88} rx={30} fill="#ff5a4d" stroke={INK} strokeWidth={7} />
          <text y={18} textAnchor="middle" fontFamily={FONT} fontSize={46} fill="#fff">ПОДПИШИСЬ</text>
        </g>
        <G xc={540} s={0.7} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

export const ORDER = [S1, S2, S3, S4, S5, S6, S7];

export const makeEvents = (_sceneT: (i: number) => number) => {
  const ev: { t: number; f: string; vol: number }[] = [
    { t: 0.1, f: "error.ogg", vol: 0.9 },
    { t: T("никому") - 0.05, f: "warn.ogg", vol: 0.8 },
    { t: T("блокирует") - 0.05, f: "buzz.ogg", vol: 0.6 },
    { t: T("мошенникам") - 0.2, f: "thud.ogg", vol: 0.7 },
    { t: T("позвони") - 0.05, f: "notify.ogg", vol: 0.8 },
    { t: T("спросит") - 0.05, f: "error.ogg", vol: 0.8 },
    { t: T("предупреди") + 0.1, f: "confirm.ogg", vol: 0.9 },
    { t: T("бери"), f: "pop.ogg", vol: 0.8 },
    { t: T("вторую") + 0.1, f: "pop.ogg", vol: 0.8 },
    { t: T("связи") - 0.1, f: "ding.ogg", vol: 0.7 },
    { t: T("подпишись"), f: "click.ogg", vol: 0.8 },
  ];
  return ev;
};
