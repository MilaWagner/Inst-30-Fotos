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

export const HUD_LABEL = "ОКНО НАПРОТИВ";
export const HUD_COLOR = "#ffd166";
export const VIG = (p: number) => `rgba(8,8,16,${p})`;
export const ANCHORS = ["Увидел", "Первое", "Второе", "Третье", "Четвёртое", "В", "Перешли"];

const FPS = 30;
const GROUND = 1120;

const MAN: Look = { skin: "#e9bd96", skinShade: "#c8946c", hair: "#c9ccd4", top: "#3b6fb5", topDark: "#27497a", pants: "#2b2f3a" };

// кадр сцены, в котором звучит секунда sec озвучки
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

// ---------- прогресс «4 дела» ----------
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
const Room: React.FC<{ id: string; dim?: number }> = ({ id, dim = 0 }) => (
  <Svg>
    <defs>
      <linearGradient id={id + "w"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b2438" /><stop offset="1" stopColor="#17131f" /></linearGradient>
      <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2c24" /><stop offset="1" stopColor="#1a1410" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id}w)`} />
    <rect y={GROUND} width={W} height={H - GROUND} fill={`url(#${id}f)`} />
    <rect y={GROUND - 14} width={W} height={20} fill="#00000055" />
    {[1, 2, 3].map((i) => <path key={i} d={`M 0 ${GROUND + i * 120} H ${W}`} stroke="#00000044" strokeWidth={3} />)}
    {dim > 0 && <rect width={W} height={H} fill="#02030c" opacity={dim} />}
  </Svg>
);

// ---------- окно с видом на дом напротив ----------
const WinView: React.FC<{ x: number; y: number; w: number; h: number; f: number; scene?: boolean }> = ({ x, y, w, h, f, scene = true }) => {
  const cols = 4, rows = 6;
  const cw = (w - 60) / cols, rh = (h - 100) / rows;
  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1530" /><stop offset="1" stopColor="#273a66" /></linearGradient>
      </defs>
      <rect x={x - 18} y={y - 18} width={w + 36} height={h + 36} rx={10} fill="#d9d3c6" stroke={INK} strokeWidth={6} />
      <rect x={x} y={y} width={w} height={h} fill="url(#sky)" />
      <rect x={x + 20} y={y + 60} width={w - 40} height={h - 60} fill="#1a2036" stroke={INK} strokeWidth={5} />
      {Array.from({ length: rows }).map((_, r) => Array.from({ length: cols }).map((__, c) => {
        const lit = (r * 7 + c * 3) % 5 < 2;
        const key = r === 2 && c === 2;
        return (
          <rect key={r + "_" + c} x={x + 32 + c * cw + 6} y={y + 74 + r * rh + 6} width={cw - 18} height={rh - 22} fill={key ? "#ffcf6a" : lit ? "#7a6a46" : "#10142a"} stroke={INK} strokeWidth={3} />
        );
      }))}
      {scene && (
        <g transform={`translate(${x + 32 + 2 * cw + 6 + (cw - 18) / 2} ${y + 74 + 2 * rh + 6 + (rh - 22)})`}>
          <path d={`M -34 0 V -26 a 14 14 0 0 1 28 0 V 0 Z`} fill="#1b1424" />
          <circle cx={-20} cy={-52} r={9} fill="#1b1424" />
          <path d={`M 12 0 V -34 a 14 14 0 0 1 28 0 V 0 Z`} fill="#1b1424" transform={`rotate(${Math.sin(f / 4) * 6} 26 0)`} />
          <circle cx={26} cy={-62} r={9} fill="#1b1424" />
        </g>
      )}
      <path d={`M ${x + w / 2} ${y} V ${y + h}`} stroke="#d9d3c6" strokeWidth={8} />
      <path d={`M ${x} ${y + h / 2} H ${x + w}`} stroke="#d9d3c6" strokeWidth={8} />
    </g>
  );
};

// ---------- знак «нельзя» ----------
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

// ---------- иконки ----------
const Lamp: React.FC<{ on?: boolean }> = ({ on }) => (
  <g>
    {on && <circle cy={-40} r={150} fill="#ffe08a" opacity={0.3} />}
    <path d="M -60 -90 L 60 -90 L 90 -10 L -90 -10 Z" fill="#ffd166" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-8} y={-10} width={16} height={110} fill="#8a8f9c" stroke={INK} strokeWidth={5} />
    <rect x={-60} y={96} width={120} height={22} rx={8} fill="#8a8f9c" stroke={INK} strokeWidth={5} />
  </g>
);
const Phone: React.FC = () => (
  <g>
    <rect x={-52} y={-95} width={104} height={190} rx={18} fill="#101018" stroke="#e8e2d6" strokeWidth={6} />
    <rect x={-42} y={-80} width={84} height={150} rx={8} fill="#cfe6ff" />
    <circle cx={0} cy={82} r={5} fill="#e8e2d6" />
  </g>
);
const Flash: React.FC = () => (
  <g>
    <path d="M 22 -100 L -50 14 H -4 L -26 100 L 54 -20 H 6 Z" fill="#ffe14d" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
);

// ---------- 1. ХУК ----------
export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const sign = pop(at(T("свет")));
  const hx = interpolate(f, [0, 22], [-200, 230], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.08} oy={820}>
      <Room id="b1" />
      <Svg>
        <WinView x={520} y={420} w={430} h={560} f={f} />
        <g transform="translate(735 1030) scale(0.8)"><Lamp /></g>
        <No x={735} y={1020} r={150} sc={sign} />
        <G xc={hx} s={0.92} emotion={f < 26 ? "calm" : "shock"} action={f < 24 ? "march" : "idle"} prev="march" switchAt={24} flip={false} />
      </Svg>
      <Progress step={0} />
    </Cam>
  );
};

// ---------- 2. отойди от окна, без света ----------
export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const hx = interpolate(f, [0, 30], [430, 170], { ...clamp, easing: out });
  const a = pop(at(T("лампы"))), b = pop(at(T("телефона"))), c = pop(at(T("вспышки")));
  return (
    <Cam dur={dur} z0={1.04} z1={1} px={-8} oy={800}>
      <Room id="b2" />
      <Svg>
        <WinView x={560} y={300} w={400} h={460} f={f} scene={false} />
        {[[a, 470, <Lamp key="l" />, 0.7], [b, 690, <Phone key="p" />, 0.8], [c, 900, <Flash key="f" />, 0.8]].map(([p, x, el, s]: any, i) => (
          <g key={i} transform={`translate(${x} 1010) scale(${s * (0.4 + p * 0.6)})`} opacity={Math.min(1, p * 1.6)}>
            {el}
            <No x={0} y={0} r={125} sc={1} />
          </g>
        ))}
        <G xc={hx} s={0.9} ground={GROUND} emotion="determined" action={f < 30 ? "march" : "idle"} prev="march" switchAt={30} flip />
      </Svg>
      <Progress step={1} />
    </Cam>
  );
};

// ---------- 3. запомни время и детали ----------
export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const cl = pop(at(T("время")));
  const nt = pop(at(T("детали")));
  const hand = (f / 7) % (Math.PI * 2);
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={820}>
      <Room id="b3" />
      <Svg>
        <g transform={`translate(700 560) scale(${cl})`} opacity={Math.min(1, cl * 1.6)}>
          <circle r={130} fill="#fff" stroke={INK} strokeWidth={10} />
          <path d={`M 0 0 L ${Math.sin(hand) * 90} ${-Math.cos(hand) * 90}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <path d="M 0 0 L 0 -62" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <circle r={11} fill={INK} />
        </g>
        <g transform={`translate(720 960) rotate(-4) scale(${nt})`} opacity={Math.min(1, nt * 1.6)}>
          <rect x={-190} y={-150} width={380} height={300} rx={18} fill="#fff6d8" stroke={INK} strokeWidth={7} />
          {[-80, -20, 40, 100].map((y, i) => <path key={i} d={`M -150 ${y} H ${i === 3 ? 20 : 150}`} stroke="#8a7f66" strokeWidth={7} strokeLinecap="round" />)}
          <text x={-150} y={-100} fontFamily={FONT} fontSize={44} fill="#ff4d4d">23:40</text>
        </g>
        <G xc={260} s={0.92} emotion="determined" action="point" />
      </Svg>
      <Progress step={2} />
    </Cam>
  );
};

// ---------- 4. тихо позвони из другой комнаты ----------
export const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const pl = pop(at(T("полицию")));
  const sh = pop(at(T("тихо")));
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={820}>
      <Room id="b4" dim={0.15} />
      <Svg>
        <rect x={560} y={420} width={330} height={700} rx={10} fill="#4a3b52" stroke={INK} strokeWidth={7} />
        <rect x={590} y={450} width={270} height={640} fill="#5b4a66" stroke={INK} strokeWidth={5} />
        <circle cx={840} cy={800} r={14} fill="#ffd166" stroke={INK} strokeWidth={4} />
        <path d="M 560 420 Q 725 350 890 420" fill="none" stroke="#00000033" strokeWidth={6} />
        <g transform={`translate(760 330) scale(${pl})`} opacity={Math.min(1, pl * 1.6)}>
          <rect x={-200} y={-60} width={400} height={110} rx={30} fill="#3b6fb5" stroke={INK} strokeWidth={7} />
          <text y={20} textAnchor="middle" fontFamily={FONT} fontSize={62} fill="#fff">ПОЛИЦИЯ</text>
        </g>
        <Bubble x={420} y={450} t="ТИХО" sc={sh} col="#ffd166" size={80} />
        <G xc={290} s={0.92} emotion="calm" action="phone" />
      </Svg>
      <Progress step={3} />
    </Cam>
  );
};

// ---------- 5. не выходи, чат не трогай ----------
export const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const at = useAt();
  const pop = usePop();
  const d = pop(at(T("выходи")));
  const c = pop(at(T("чат")));
  return (
    <Cam dur={dur} z0={1} z1={1.08} px={-10} oy={800}>
      <Room id="b5" />
      <Svg>
        <rect x={560} y={300} width={360} height={820} rx={10} fill="#6b4a32" stroke={INK} strokeWidth={7} />
        <rect x={590} y={330} width={300} height={360} fill="#7b5a40" stroke={INK} strokeWidth={5} />
        <circle cx={870} cy={760} r={16} fill="#ffd166" stroke={INK} strokeWidth={4} />
        <No x={740} y={520} r={150} sc={d} />
        <g transform={`translate(740 900) scale(${c * 0.8})`} opacity={Math.min(1, c * 1.6)}>
          <path d="M -120 -80 H 120 a 30 30 0 0 1 30 30 V 40 a 30 30 0 0 1 -30 30 H -40 L -100 120 V 70 H -120 a 30 30 0 0 1 -30 -30 V -50 a 30 30 0 0 1 30 -30 Z" fill="#4cd37b" stroke={INK} strokeWidth={7} />
          <text y={22} textAnchor="middle" fontFamily={FONT} fontSize={60} fill={INK}>ЧАТ</text>
          <No x={0} y={0} r={140} sc={1} />
        </g>
        <G xc={250} s={0.9} ground={GROUND} emotion="determined" action="idle" />
      </Svg>
      <Progress step={4} />
    </Cam>
  );
};

// ---------- 6. следующее видео: тоннель метро ----------
export const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pop = usePop();
  const a = pop(4);
  const b = pop(16);
  const glow = 0.5 + Math.sin(f / 6) * 0.2;
  return (
    <Cam dur={dur} z0={1} z1={1.06} oy={800}>
      <Svg>
        <defs>
          <radialGradient id="g6" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#3a3f55" /><stop offset="1" stopColor="#05060c" /></radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g6)" />
        <path d={`M 140 ${GROUND} Q 140 560 540 520 Q 940 560 940 ${GROUND} Z`} fill="#0b0d16" stroke={INK} strokeWidth={8} />
        <rect y={GROUND} width={W} height={H - GROUND} fill="#14161f" />
        <path d={`M 440 ${GROUND} L 520 640 M 640 ${GROUND} L 560 640`} stroke="#7b8494" strokeWidth={8} />
        <circle cx={540} cy={700} r={26} fill="#ff4d4d" opacity={glow} />
        <G xc={540} s={0.75} emotion="scared" action="panic" />
        <g transform={`translate(540 ${290}) scale(${0.6 + a * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={74} fill="#fff" stroke={INK} strokeWidth={16} paintOrder="stroke">В СЛЕДУЮЩЕМ ВИДЕО</text>
        </g>
        <g transform={`translate(540 ${400}) scale(${0.6 + b * 0.4})`}>
          <text textAnchor="middle" fontFamily={FONT} fontSize={100} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">ЗАСТРЯЛ В</text>
          <text y={120} textAnchor="middle" fontFamily={FONT} fontSize={100} fill="#ffd166" stroke={INK} strokeWidth={22} paintOrder="stroke">ТОННЕЛЕ МЕТРО</text>
        </g>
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
          <linearGradient id="g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10192a" /><stop offset="1" stopColor="#223a5c" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g7)" />
        {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={(i * 337) % W} cy={((i * 211) % 900) + 100} r={2 + (i % 3)} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(f / 12 + i))} />)}
        <g transform={`translate(540 400) scale(${0.6 + a * 0.4})`}>
          <rect x={-440} y={-120} width={880} height={260} rx={40} fill="#4cd37b" stroke={INK} strokeWidth={8} />
          <text y={-24} textAnchor="middle" fontFamily={FONT} fontSize={72} fill={INK}>ПЕРЕШЛИ ТОМУ,</text>
          <text y={70} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={INK}>КТО ЛЮБИТ СМОТРЕТЬ В ОКНО</text>
        </g>
        <g transform={`translate(540 ${640 + sh}) scale(${b})`} opacity={b > 0 ? 1 : 0}>
          <rect x={-330} y={-80} width={660} height={160} rx={34} fill="#ff4d4d" stroke={INK} strokeWidth={8} />
          <text y={26} textAnchor="middle" fontFamily={FONT} fontSize={84} fill="#fff">ПОДПИШИСЬ</text>
        </g>
        <G xc={540} s={0.65} ground={1230} emotion="relieved" action="wave" />
      </Svg>
    </Cam>
  );
};

export const ORDER: React.FC<{ dur: number }>[] = [S1, S2, S3, S4, S5, S6, S7];

type Ev = { f: string; t: number; vol: number };
export const makeEvents = (TT: (i: number) => number): Ev[] => [
  { f: "braamdark", t: 0, vol: 0.6 },
  { f: "deny", t: T("свет"), vol: 0.5 },
  { f: "ding", t: TT(1) + 0.3, vol: 0.4 },
  { f: "deny", t: T("лампы"), vol: 0.4 },
  { f: "deny", t: T("телефона"), vol: 0.4 },
  { f: "deny", t: T("вспышки"), vol: 0.4 },
  { f: "ding", t: TT(2) + 0.3, vol: 0.4 },
  { f: "tick", t: T("время"), vol: 0.5 },
  { f: "ding", t: TT(3) + 0.3, vol: 0.4 },
  { f: "click", t: T("полицию"), vol: 0.5 },
  { f: "ding", t: TT(4) + 0.3, vol: 0.4 },
  { f: "deny", t: T("выходи"), vol: 0.5 },
  { f: "impact", t: TT(5) + 0.3, vol: 0.5 },
  { f: "whoosh", t: TT(6), vol: 0.5 },
  { f: "ding", t: T("подпишись"), vol: 0.5 },
];
