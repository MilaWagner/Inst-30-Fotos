import React, { useId } from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { Hero, Action, Emotion, Look } from "./Hero3";
import { Cam, Svg, W, H, INK, FONT, out, clamp } from "./Common";

const WALKER: Look = {
  skin: "#e8b690",
  skinShade: "#c99468",
  hair: "#5a3a22",
  top: "#e0a030",
  topDark: "#a86f10",
  pants: "#4a6a3a",
  mustache: true,
};
const PAPER = "#f1e6c0";
const SHEEP = "#b9803c";

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- комикс-панель ----------
const Panel: React.FC<{ x: number; y: number; w: number; h: number; sky?: string; children: React.ReactNode; zoom?: number; shake?: number }> = ({
  x,
  y,
  w,
  h,
  sky = "#d3e3a4",
  children,
  zoom = 1,
  shake = 0,
}) => {
  const id = useId().replace(/:/g, "");
  const f = useCurrentFrame();
  const sx = Math.sin(f * 3.3) * shake;
  const sy = Math.cos(f * 4.1) * shake;
  return (
    <g>
      <defs>
        <clipPath id={`pc${id}`}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
        <pattern id={`ht${id}`} width={26} height={26} patternUnits="userSpaceOnUse">
          <circle cx={13} cy={13} r={3.5} fill="#000" opacity={0.08} />
        </pattern>
      </defs>
      <g clipPath={`url(#pc${id})`}>
        <g transform={`translate(${sx} ${sy}) translate(${x + w / 2} ${y + h / 2}) scale(${zoom}) translate(${-(x + w / 2)} ${-(y + h / 2)})`}>
          <rect x={x - 40} y={y - 40} width={w + 80} height={h + 80} fill={sky} />
          <rect x={x - 40} y={y - 40} width={w + 80} height={h + 80} fill={`url(#ht${id})`} />
          {children}
        </g>
      </g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={9} />
    </g>
  );
};

// парковая дорожка внутри панели (земля на gy)
const Path: React.FC<{ x: number; w: number; gy: number; scroll?: number }> = ({ x, w, gy, scroll = 0 }) => (
  <g>
    <rect x={x - 40} y={gy - 360} width={w + 80} height={20} fill="#7fae52" />
    {[0, 1, 2, 3, 4].map((i) => {
      const tx = ((x + i * 330 - scroll * 0.5) % (w + 400)) + (i * 0);
      return (
        <g key={i} transform={`translate(${x + ((i * 330 - scroll * 0.5) % (w + 400) + w + 400) % (w + 400) - 120} ${gy - 340})`}>
          <rect x={-12} y={-30} width={24} height={110} fill="#8a5a32" />
          <circle cx={0} cy={-80} r={92} fill="#6f9f4a" stroke={INK} strokeWidth={5} />
          <circle cx={-44} cy={-50} r={52} fill="#82b45a" />
        </g>
      );
    })}
    <rect x={x - 40} y={gy - 340} width={w + 80} height={340} fill="#86b659" />
    <path d={`M ${x - 40} ${gy - 120} Q ${x + w / 2} ${gy - 190} ${x + w + 40} ${gy - 120} L ${x + w + 40} ${gy + 200} L ${x - 40} ${gy + 200} Z`} fill="#dcbb6c" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <ellipse key={i} cx={x + ((i * 170 - scroll) % (w + 200) + w + 200) % (w + 200) - 100} cy={gy + 60 + (i % 3) * 30} rx={34} ry={10} fill="#c3a050" opacity={0.7} />
    ))}
  </g>
);

const G: React.FC<{ xc: number; gy: number; s?: number; emotion?: Emotion; action?: Action; flip?: boolean; sq?: number }> = ({ xc, gy, s = 0.7, emotion = "calm", action = "idle", flip, sq = 1 }) => (
  <g transform={`translate(${xc} 0) scale(${sq} 1) translate(${-xc} 0)`}>
    <Hero emotion={emotion} action={action} look={WALKER} x={xc - 200 * s} y={gy + 8 - 728 * s} scale={s} flip={flip} />
  </g>
);

// ---------- собака ----------
const Dog: React.FC<{ x: number; gy: number; s?: number; flip?: boolean; run?: number; bark?: boolean; tilt?: number; sniff?: boolean }> = ({
  x,
  gy,
  s = 1,
  flip,
  run = 0,
  bark,
  tilt = 0,
  sniff,
}) => {
  const f = useCurrentFrame();
  const g = Math.sin(f * 0.7 * run) * 26 * (run > 0 ? 1 : 0);
  const tail = Math.sin(f / 3) * 22;
  return (
    <g transform={`translate(${x} ${gy}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={150} ry={14} fill="#000" opacity={0.2} />
      <g transform={`rotate(${g} -80 -70)`}>
        <rect x={-110} y={-70} width={30} height={70} rx={14} fill={SHEEP} stroke={INK} strokeWidth={5} />
      </g>
      <g transform={`rotate(${-g} -40 -70)`}>
        <rect x={-62} y={-70} width={30} height={70} rx={14} fill="#9a6a30" stroke={INK} strokeWidth={5} />
      </g>
      <g transform={`rotate(${-g} 60 -70)`}>
        <rect x={50} y={-70} width={30} height={70} rx={14} fill={SHEEP} stroke={INK} strokeWidth={5} />
      </g>
      <g transform={`rotate(${g} 100 -70)`}>
        <rect x={88} y={-70} width={30} height={70} rx={14} fill="#9a6a30" stroke={INK} strokeWidth={5} />
      </g>
      <g transform={`rotate(${-30 + tail} -128 -128)`}>
        <rect x={-190} y={-142} width={80} height={24} rx={12} fill={SHEEP} stroke={INK} strokeWidth={5} />
      </g>
      <ellipse cx={0} cy={-110} rx={140} ry={64} fill={SHEEP} stroke={INK} strokeWidth={6} />
      <ellipse cx={20} cy={-90} rx={90} ry={34} fill="#d9a766" opacity={0.7} />
      <g transform={`translate(130 ${-170 + (sniff ? 40 : 0)}) rotate(${tilt})`}>
        <circle r={58} fill={SHEEP} stroke={INK} strokeWidth={6} />
        <ellipse cx={46} cy={14} rx={46} ry={32} fill="#d9a766" stroke={INK} strokeWidth={6} />
        <circle cx={78} cy={0} r={13} fill={INK} />
        <polygon points="-30,-44 -62,-110 8,-62" fill="#8a5a28" stroke={INK} strokeWidth={5} />
        <circle cx={12} cy={-14} r={10} fill="#fff" stroke={INK} strokeWidth={3} />
        <circle cx={15} cy={-14} r={5} fill={INK} />
        {bark && <path d="M 66 28 Q 100 60 130 28 Q 100 44 66 28 Z" fill="#7a1d2b" stroke={INK} strokeWidth={4} />}
      </g>
    </g>
  );
};

const Burst: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; k?: number; rot?: number }> = ({ x, y, text, color = "#ffd23f", size = 80, k = 1, rot = -6 }) => {
  const pts = Array.from({ length: 16 })
    .map((_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const r = i % 2 ? 150 : 210;
      return `${Math.cos(a) * r},${Math.sin(a) * r * 0.62}`;
    })
    .join(" ");
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <polygon points={pts} fill={color} stroke={INK} strokeWidth={7} />
      <text x={0} y={size * 0.34} textAnchor="middle" fontFamily={FONT} fontSize={size} fill={INK}>
        {text}
      </text>
    </g>
  );
};

const Cap: React.FC<{ x: number; y: number; w: number; text: string }> = ({ x, y, w, text }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={0} width={w} height={64} fill="#fff7d6" stroke={INK} strokeWidth={5} />
    <text x={w / 2} y={44} textAnchor="middle" fontFamily={FONT} fontSize={36} fill={INK}>
      {text}
    </text>
  </g>
);

const Bubble: React.FC<{ x: number; y: number; w: number; text: string; k?: number }> = ({ x, y, w, text, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <ellipse cx={0} cy={0} rx={w / 2} ry={64} fill="#fff" stroke={INK} strokeWidth={6} />
    <polygon points="-20,56 10,56 -10,104" fill="#fff" stroke={INK} strokeWidth={6} />
    <polygon points="-18,52 8,52 -9,86" fill="#fff" />
    <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={INK}>
      {text}
    </text>
  </g>
);

const Page: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Svg>
    <rect width={W} height={H} fill={PAPER} />
    {Array.from({ length: 60 }).map((_, r) =>
      Array.from({ length: 22 }).map((__, c) => (
        <circle key={`${r}${c}`} cx={c * 52 + (r % 2) * 26} cy={r * 34} r={2.4} fill="#c6a85a" opacity={0.25} />
      ))
    )}
    {children}
  </Svg>
);

const XMark: React.FC<{ cx: number; cy: number; r: number; t: number }> = ({ cx, cy, r, t }) => {
  const k = spring({ frame: t, fps: 30, config: { damping: 12 } });
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      <circle r={r} fill="#fff" fillOpacity={0.9} stroke="#e0432c" strokeWidth={12} />
      <line x1={-r * 0.7} y1={r * 0.7} x2={r * 0.7} y2={-r * 0.7} stroke="#e0432c" strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};

type P = { dur: number };
const GY = 1120;

// 1. Стой, блядь — навстречу бежит собака
export const K1: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const dx = interpolate(f, [0, dur], [1000, 640], clamp);
  const k = spring({ frame: Math.max(0, f - 20), fps: 30, config: { damping: 8 } });
  return (
    <Cam dur={dur} z0={1} z1={1.04} ox={540} oy={800}>
      <Page>
        <Panel x={50} y={340} w={980} h={900} zoom={1 + f * 0.0012} shake={f < 12 ? 6 : 1}>
          <Path x={50} w={980} gy={GY} scroll={0} />
          <Dog x={dx} gy={GY} s={0.8} flip run={1.2} bark />
          <G xc={260} gy={GY} s={0.7} emotion="shock" action="panic" />
          <Burst x={560} y={600} text="ГАВ!" k={k} size={96} />
        </Panel>
      </Page>
    </Cam>
  );
};

// 2. Я не побежал — побежишь, догонит
export const K2: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.04} ox={540} oy={800}>
      <Page>
        <Panel x={50} y={340} w={470} h={900}>
          <Path x={50} w={470} gy={GY} scroll={f * 8} />
          <G xc={290} gy={GY} s={0.66} emotion="scared" action="march" />
          <XMark cx={290} cy={450} r={100} t={Math.max(0, f - 8)} />
        </Panel>
        <Panel x={560} y={340} w={470} h={900} shake={2}>
          <Path x={560} w={470} gy={GY} scroll={f * 22} />
          <Dog x={780} gy={GY} s={0.82} flip run={1.4} bark />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={((i * 150 - f * 60) % 620 + 620) % 620 + 540} y={700 + i * 60} width={150} height={8} rx={4} fill="#fff" opacity={0.7} />
          ))}
          <Cap x={560} y={1176} w={470} text="догонит" />
        </Panel>
      </Page>
    </Cam>
  );
};

// 3. В глаза не смотрел
export const K3: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={800}>
      <Page>
        <Panel x={50} y={340} w={980} h={900}>
          <Path x={50} w={980} gy={GY} />
          <Dog x={800} gy={GY} s={0.8} flip run={0} />
          <G xc={270} gy={GY} s={0.7} emotion="scared" action="idle" />
          <line x1={330} y1={640} x2={740} y2={720} stroke="#e0432c" strokeWidth={9} strokeDasharray="16 14" />
          <XMark cx={540} cy={680} r={92} t={Math.max(0, f - 6)} />
        </Panel>
      </Page>
    </Cam>
  );
};

// 4. Встал боком и опустил руки — стоп-кадр
export const K4: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const sq = interpolate(f, [0, 22], [1, 0.72], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1.04} z1={1.12} ox={400} oy={900}>
      <Page>
        <Panel x={50} y={340} w={980} h={900} sky="#f4d98a">
          <Path x={50} w={980} gy={GY} />
          <Dog x={820} gy={GY} s={0.75} flip />
          <G xc={330} gy={GY} s={0.74} emotion="determined" action="idle" sq={sq} />
          {Array.from({ length: 24 }).map((_, i) => (
            <line key={i} x1={540} y1={790} x2={540 + Math.cos((i / 24) * 6.283) * 900} y2={790 + Math.sin((i / 24) * 6.283) * 900} stroke="#fff" strokeWidth={4} opacity={0.15} />
          ))}
          <Burst x={560} y={520} text="БОКОМ" k={spring({ frame: Math.max(0, f - 14), fps: 30, config: { damping: 9 } })} size={70} color="#fff7d6" rot={4} />
        </Panel>
      </Page>
    </Cam>
  );
};

// 5. Тихо сказал: «Свои, свои»
export const K5: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const b = spring({ frame: Math.max(0, f - 8), fps: 30, config: { damping: 12 } });
  const q = spring({ frame: Math.max(0, f - 54), fps: 30, config: { damping: 8 } });
  return (
    <Cam dur={dur} z0={1} z1={1.04} ox={540} oy={800}>
      <Page>
        <Panel x={50} y={340} w={980} h={430}>
          <Path x={50} w={980} gy={720} />
          <G xc={300} gy={720} s={0.42} emotion="calm" action="idle" />
          <Bubble x={620} y={470} w={420} text="Свои, свои" k={b} />
        </Panel>
        <Panel x={50} y={810} w={980} h={430} sky="#f4d98a" zoom={1 + Math.min(1, f / 60) * 0.1}>
          <Path x={50} w={980} gy={1180} />
          <Dog x={560} gy={1180} s={0.68} flip tilt={interpolate(f, [40, 60], [0, -16], clamp)} />
          <g transform={`translate(760 960) scale(${q})`}>
            <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#e0432c" stroke={INK} strokeWidth={10} paintOrder="stroke">
              ?
            </text>
          </g>
        </Panel>
      </Page>
    </Cam>
  );
};

// 6. Собака понюхала воздух рядом
export const K6: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1.04} z1={1.12} ox={640} oy={900}>
      <Page>
        <Panel x={50} y={340} w={980} h={900} sky="#e8dcab">
          <Path x={50} w={980} gy={GY} />
          <G xc={280} gy={GY} s={0.72} emotion="scared" action="idle" />
          <Dog x={700} gy={GY} s={0.9} flip sniff />
          {[0, 1, 2].map((i) => {
            const k = ((f + i * 18) % 54) / 54;
            return <path key={i} d={`M ${520 - k * 120} ${900 - i * 40} q -30 -20 -60 0 q -30 20 -60 0`} fill="none" stroke="#6b5a2a" strokeWidth={8} strokeLinecap="round" opacity={1 - k} />;
          })}
          <text x={520} y={640} textAnchor="middle" fontFamily={FONT} fontSize={70} fill={INK} opacity={0.8}>
            ф-ф-ф
          </text>
        </Panel>
      </Page>
    </Cam>
  );
};

// 7. Постояла — стоп-кадр с многоточием
export const K7: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.03} ox={540} oy={800}>
      <Page>
        <Panel x={50} y={340} w={980} h={900} sky="#fff1bf">
          <Path x={50} w={980} gy={GY} />
          <Dog x={780} gy={GY} s={0.78} flip tilt={4} />
          <G xc={300} gy={GY} s={0.7} emotion="scared" action="idle" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={520 + i * 70} cy={640} r={24} fill={INK} opacity={Math.floor(f / 8) % 4 > i ? 1 : 0.15} />
          ))}
        </Panel>
      </Page>
    </Cam>
  );
};

// 8. И потеряла интерес — ушла к урне
export const K8: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [8, dur - 6], [0, 1], { ...clamp, easing: out });
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={800}>
      <Page>
        <Panel x={50} y={340} w={980} h={900}>
          <Path x={50} w={980} gy={GY} />
          {/* урна */}
          <g transform={`translate(900 ${GY - 10})`}>
            <rect x={-46} y={-150} width={92} height={150} rx={10} fill="#4a6a5a" stroke={INK} strokeWidth={6} />
            <rect x={-56} y={-168} width={112} height={28} rx={10} fill="#3a5a4a" stroke={INK} strokeWidth={6} />
          </g>
          <Dog x={560 + t * 240} gy={GY} s={0.7} flip={false} run={t < 0.95 ? 0.8 : 0} />
          <G xc={260} gy={GY} s={0.72} emotion={t > 0.5 ? "relieved" : "scared"} action="idle" />
          <Burst x={520} y={560} text="ПФФ" k={spring({ frame: Math.max(0, f - 30), fps: 30, config: { damping: 9 } })} size={72} color="#d4f05a" rot={5} />
        </Panel>
      </Page>
    </Cam>
  );
};

// 9. Я дошёл до дома, не ускоряясь
export const K9: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} z0={1} z1={1.05} ox={540} oy={800}>
      <Page>
        <Panel x={50} y={340} w={980} h={900} sky="#e2e8a8">
          <Path x={50} w={980} gy={GY} scroll={f * 5} />
          <G xc={470} gy={GY} s={0.76} emotion="calm" action="march" />
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={((i * 260 - f * 5) % 1040 + 1040) % 1040 + 40} cy={GY + 120} rx={28} ry={10} fill="#a98a3a" opacity={0.7} />
          ))}
          <g transform="translate(830 470)">
            <circle r={90} fill="#fff" stroke={INK} strokeWidth={7} />
            <line x1={0} y1={0} x2={Math.sin(f / 6) * 50} y2={-Math.cos(f / 6) * 50 * 0.9} stroke={INK} strokeWidth={8} strokeLinecap="round" />
            <circle r={9} fill={INK} />
          </g>
        </Panel>
      </Page>
    </Cam>
  );
};

// 10. Я пережил эту прогулку
export const K10: React.FC<P> = ({ dur }) => {
  const f = useCurrentFrame();
  const word = spring({ frame: Math.max(0, f - 36), fps: 30, config: { damping: 9 } });
  return (
    <Cam dur={dur + 60} z0={1} z1={1.06} ox={540} oy={800}>
      <Page>
        <Panel x={50} y={340} w={980} h={900} sky="#ffd9a0">
          <Path x={50} w={980} gy={GY} />
          <Dog x={900} gy={GY} s={0.45} flip bark />
          <G xc={400} gy={GY} s={0.76} emotion="relieved" action="wave" />
          <text x={850} y={790} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={INK} opacity={Math.floor(f / 14) % 2}>
            гав
          </text>
          <g transform={`translate(540 440) scale(${word}) rotate(-4)`}>
            <rect x={-260} y={-80} width={520} height={130} fill="#fff7d6" stroke={INK} strokeWidth={8} />
            <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontSize={96} fill={INK}>
              КОНЕЦ.
            </text>
          </g>
        </Panel>
      </Page>
    </Cam>
  );
};
