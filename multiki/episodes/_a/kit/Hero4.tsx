import React, { useId } from "react";

// Фигура «Hero4»: нормальные пропорции, плоские заливки без обводки (суставы не «ломаются»),
// конические конечности, плавные позы. Рот НЕ шевелится (героиня не говорит — голос за кадром).

export type Look = {
  skin: string;
  skinD: string;
  hair: string;
  top: string;
  topD: string;
  pants: string;
  shoes?: string;
  style?: "short" | "bun" | "long" | "bald" | "cap" | "curly" | "hood" | "beanie" | "tuft";
  freckles?: boolean;
  beard?: boolean;
  bigEars?: boolean;
  brow?: number;
  mustache?: boolean;
  glasses?: boolean;
  vest?: string;
};

export type Emotion = "calm" | "scared" | "shock" | "determined" | "relieved" | "sad" | "happy";

export type Pose = {
  bob: number; // вертикальное покачивание корпуса, px
  lean: number; // наклон корпуса, градусы
  head: number; // поворот головы, градусы
  lookX: number; // зрачки по X (−1..1)
  lookY: number;
  aL: number; // плечо левой руки (экранной), 0 = вниз, + = наружу
  eL: number; // локоть
  aR: number;
  eR: number;
  lL: number; // бедро
  kL: number; // колено
  lR: number;
  kR: number;
};

const sm = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
export const smooth = sm;

export const blend = (a: Pose, b: Pose, k: number): Pose => {
  const m = (x: number, y: number) => x + (y - x) * sm(k);
  return {
    bob: m(a.bob, b.bob), lean: m(a.lean, b.lean), head: m(a.head, b.head), lookX: m(a.lookX, b.lookX), lookY: m(a.lookY, b.lookY),
    aL: m(a.aL, b.aL), eL: m(a.eL, b.eL), aR: m(a.aR, b.aR), eR: m(a.eR, b.eR),
    lL: m(a.lL, b.lL), kL: m(a.kL, b.kL), lR: m(a.lR, b.lR), kR: m(a.kR, b.kR),
  };
};

const S = Math.sin;

const base = (f: number, ph = 0): Pose => ({
  bob: S((f + ph) / 22) * 2.2, lean: S((f + ph) / 41) * 0.8, head: S((f + ph) / 37) * 1.5, lookX: 0, lookY: 0,
  aL: 6 + S((f + ph) / 27) * 1.6, eL: 7 + S((f + ph) / 31) * 2, aR: 6 + S((f + ph + 9) / 29) * 1.6, eR: 7 + S((f + ph + 4) / 33) * 2,
  lL: 0, kL: 0, lR: 0, kR: 0,
});

export const P = {
  idle: (f: number, ph = 0): Pose => base(f, ph),
  // осматривается: голова плавно влево-вправо, рука козырьком
  search: (f: number, ph = 0): Pose => {
    const w = S((f + ph) / 13);
    return { ...base(f, ph), head: w * 20, lookX: w * 0.9, lookY: -0.1, lean: w * 2.4, aR: 128 + S(f / 9) * 3, eR: 118, bob: S(f / 7) * 1.4 };
  },
  // растерянность: руки к груди, голова мечется быстро, дрожь
  panic: (f: number, ph = 0): Pose => {
    const w = S((f + ph) / 8);
    return { ...base(f, ph), head: w * 24, lookX: w, lean: S(f / 6) * 2.2, aL: 36 + S(f / 5) * 3, eL: 118, aR: 36 + S(f / 5 + 1) * 3, eR: 118, bob: S(f / 5) * 2.5 };
  },
  // прикрыла рот / «ой»
  shock: (f: number): Pose => ({ ...base(f), head: -3, aL: 44, eL: 125, aR: 44, eR: 125, lean: -2 }),
  call: (f: number): Pose => ({ ...base(f), aR: 44 + S(f / 18) * 1.4, eR: 132, head: -4, lean: -1, aL: 10, eL: 18 }),
  wait: (f: number, ph = 0): Pose => ({ ...base(f, ph), aL: 22, eL: 112, aR: 22, eR: 112, head: S((f + ph) / 53) * 6, lookX: S((f + ph) / 53) * 0.7 }),
  point: (f: number): Pose => ({ ...base(f), aR: 64 + S(f / 14) * 1.5, eR: 8, lean: -2, head: -6, lookX: -0.6 }),
  handsUp: (f: number): Pose => ({ ...base(f), aL: 150, eL: 30, aR: 150, eR: 30 }),
  hold: (f: number): Pose => ({ ...base(f), aR: 8, eR: 10, aL: 12, eL: 22 }),
  // ходьба вбок (d = +1 вправо, −1 влево), spd — скорость шага
  walk: (f: number, d = 1, spd = 0.3, ph = 0): Pose => {
    const p = (f + ph) * spd;
    const A = 26;
    return {
      bob: -Math.abs(S(p)) * 9, lean: d * 2, head: S(p - 0.6) * 1.8, lookX: d * 0.5, lookY: 0,
      aL: 8 + S(p) * 18, eL: 14 + Math.max(0, S(p)) * 14, aR: 8 - S(p) * 18, eR: 14 + Math.max(0, -S(p)) * 14,
      lL: S(p) * A * d, kL: Math.max(0, -S(p)) * 40,
      lR: S(p) * A * d, kR: Math.max(0, S(p)) * 40,
    };
  },
  run: (f: number, d = 1, ph = 0): Pose => {
    const p = (f + ph) * 0.52;
    return {
      bob: -Math.abs(S(p)) * 18, lean: d * 9, head: 0, lookX: d * 0.6, lookY: 0,
      aL: 40 + S(p) * 38, eL: 80, aR: 40 - S(p) * 38, eR: 80,
      lL: S(p) * 44 * d, kL: Math.max(0, -S(p)) * 75, lR: S(p) * 44 * d, kR: Math.max(0, S(p)) * 75,
    };
  },
};

const Limb: React.FC<{ l1: number; l2: number; w1: number; w2: number; w3: number; a: number; b: number; fill: string; fill2: string; shade: string; hand?: string; foot?: string; side: 1 | -1; dir?: number; hold?: React.ReactNode; ks?: number }> = ({ l1, l2, w1, w2, w3, a, b, fill, fill2, shade, hand, foot, side, dir = 1, hold, ks }) => {
  const seg = (L: number, wa: number, wb: number, col: string) => (
    <>
      <path d={`M ${-wa / 2} 0 L ${-wb / 2} ${L} L ${wb / 2} ${L} L ${wa / 2} 0 Z`} fill={col} />
      <circle cy={0} r={wa / 2} fill={col} />
      <circle cy={L} r={wb / 2} fill={col} />
      <path d={`M ${wa / 2 - wa * 0.28} 0 L ${wb / 2 - wb * 0.28} ${L} L ${wb / 2} ${L} L ${wa / 2} 0 Z`} fill={shade} opacity={0.22} />
    </>
  );
  return (
    <g transform={`rotate(${a * side})`}>
      {seg(l1, w1, w2, fill)}
      <g transform={`translate(0 ${l1}) rotate(${ks !== undefined ? b * ks : -b * side * dir})`}>
        {seg(l2, w2, w3, fill2)}
        {hand && <circle cy={l2 + w3 * 0.55} r={w3 * 0.62} fill={hand} />}
        {foot && <ellipse cx={dir * w3 * 0.55} cy={l2 + w3 * 0.5} rx={w3 * 1.15} ry={w3 * 0.58} fill={foot} />}
        {hold && <g transform={`translate(0 ${l2 + w3 * 0.5}) rotate(${(a - b * dir) * side * -1})`}>{hold}</g>}
      </g>
    </g>
  );
};

export type FigureProps = {
  look: Look;
  x: number; // центр по X
  y: number; // линия пола (ступни)
  s: number; // масштаб
  pose: Pose;
  emotion?: Emotion;
  kid?: boolean;
  dir?: number; // 1 вправо / −1 влево (для ходьбы; влияет на ступни)
  detail?: boolean;
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  shadow?: boolean;
  f?: number;
  lid?: number; // 0 открыты, 1 закрыты
  fat?: number; // ширина корпуса
};

const H = 880; // высота взрослой фигуры при s = 1

export const Figure: React.FC<FigureProps> = ({ look, x, y, s, pose: Pz, emotion = "calm", kid, dir = 1, detail = true, holdR, holdL, shadow = true, f = 0, lid = 0, fat = 1 }) => {
  const id = useId().replace(/:/g, "");
  const k = kid ? 0.62 : 1;
  const hs = kid ? 1.3 : 1; // голова ребёнка крупнее
  const shoes = look.shoes ?? "#262833";
  const big = emotion === "scared" || emotion === "shock";
  const blink = (f + (x | 0)) % 96 > 92;
  const eyeY = Math.max(0.06, (blink ? 0.1 : 1) * (1 - lid));
  const lx = Pz.lookX * 5, ly = Pz.lookY * 4;

  const brow = (side: -1 | 1) => {
    const bx = side * 24;
    if (big) return `M ${bx - 11 * side} -858 L ${bx + 11 * side} -867`;
    if (emotion === "determined") return `M ${bx - 11 * side} -867 L ${bx + 11 * side} -858`;
    if (emotion === "sad") return `M ${bx - 11 * side} -858 L ${bx + 11 * side} -866`;
    return `M ${bx - 11} -862 L ${bx + 11} -862`;
  };
  const mouth = () => {
    if (emotion === "shock") return <ellipse cy={-800} rx={8} ry={10} fill="#5b1d2b" />;
    if (emotion === "scared") return <path d="M -15 -797 Q 0 -810 15 -797" stroke="#5b1d2b" strokeWidth={4} fill="none" strokeLinecap="round" />;
    if (emotion === "sad") return <path d="M -13 -796 Q 0 -806 13 -796" stroke="#5b1d2b" strokeWidth={4} fill="none" strokeLinecap="round" />;
    if (emotion === "relieved" || emotion === "happy") return <path d="M -17 -806 Q 0 -787 17 -806" stroke="#5b1d2b" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    if (emotion === "determined") return <path d="M -14 -801 L 14 -801" stroke="#5b1d2b" strokeWidth={4.5} strokeLinecap="round" />;
    return <path d="M -13 -801 Q 0 -795 13 -801" stroke="#5b1d2b" strokeWidth={4} fill="none" strokeLinecap="round" />;
  };

  const eye = (cx: number) => (
    <g>
      <ellipse cx={cx} cy={-834} rx={big ? 13.5 : 11.5} ry={(big ? 15 : 12.5) * eyeY} fill="#fff" />
      {eyeY > 0.5 && <circle cx={cx + lx} cy={-834 + ly} r={big ? 4.8 : 5.8} fill="#1c1a24" />}
    </g>
  );

  const hairShape = () => {
    switch (look.style) {
      case "bald":
        return null;
      case "long":
        return (
          <>
            <path d="M -66 -840 Q -76 -930 0 -934 Q 76 -930 66 -840 Q 70 -770 56 -730 L 40 -760 L 40 -850 Q 0 -900 -40 -850 L -40 -760 L -56 -730 Q -70 -770 -66 -840 Z" fill={look.hair} />
          </>
        );
      case "curly":
        return (
          <>
            {[[-58, -880, 30], [-30, -916, 32], [4, -928, 34], [38, -916, 32], [62, -878, 30], [-66, -836, 24], [66, -834, 24], [-12, -900, 30], [22, -896, 28]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={look.hair} />)}
          </>
        );
      case "hood":
        return (
          <>
            <path d="M -86 -770 Q -112 -900 0 -956 Q 112 -900 86 -770 L 66 -800 Q 76 -890 0 -906 Q -76 -890 -66 -800 Z" fill={look.hair} />
            <path d="M -66 -800 Q -76 -890 0 -906 Q 76 -890 66 -800 Q 40 -870 0 -874 Q -40 -870 -66 -800 Z" fill={look.topD} opacity={0.55} />
          </>
        );
      case "beanie":
        return (
          <>
            <path d="M -66 -856 Q -70 -950 0 -954 Q 70 -950 66 -856 Z" fill={look.hair} />
            <rect x={-68} y={-872} width={136} height={26} rx={12} fill={look.topD} />
            <circle cy={-962} r={14} fill={look.topD} />
          </>
        );
      case "tuft":
        return (
          <>
            <path d="M -64 -836 Q -70 -922 0 -926 Q 70 -922 64 -836 Q 48 -888 0 -892 Q -48 -888 -64 -836 Z" fill={look.hair} />
            <path d="M -6 -926 Q -4 -970 24 -980 Q 8 -960 14 -924 Z" fill={look.hair} />
          </>
        );
      case "bun":
        return (
          <>
            <circle cx={0} cy={-940} r={26} fill={look.hair} />
            <path d="M -64 -836 Q -70 -922 0 -926 Q 70 -922 64 -836 Q 44 -884 0 -888 Q -44 -884 -64 -836 Z" fill={look.hair} />
          </>
        );
      case "cap":
        return (
          <>
            <path d="M -64 -852 Q -64 -928 0 -928 Q 64 -928 64 -852 Z" fill={look.hair} />
            <path d="M -64 -852 L 80 -852 L 80 -840 L -64 -840 Z" fill={look.hair} />
          </>
        );
      default:
        return <path d="M -64 -836 Q -70 -922 0 -926 Q 70 -922 64 -836 Q 48 -888 0 -892 Q -48 -888 -64 -836 Z" fill={look.hair} />;
    }
  };

  const legW = 54, armW = 44;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`}>
      <g transform={`scale(${fat} 1)`}>
      <defs>
        <linearGradient id={`t${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={look.top} />
          <stop offset="1" stopColor={look.topD} />
        </linearGradient>
      </defs>
      {shadow && <ellipse cy={6} rx={95} ry={16} fill="#000" opacity={0.22} />}
      <g transform={`translate(0 ${Pz.bob})`}>
        {/* ноги */}
        <g transform="translate(-36 -450)">
          <Limb l1={215} l2={215} w1={legW + 8} w2={legW} w3={legW - 6} a={Pz.lL} b={Pz.kL} fill={look.pants} fill2={look.pants} shade="#000" foot={shoes} side={1} dir={dir} ks={dir} />
        </g>
        <g transform="translate(36 -450)">
          <Limb l1={215} l2={215} w1={legW + 8} w2={legW} w3={legW - 6} a={Pz.lR} b={Pz.kR} fill={look.pants} fill2={look.pants} shade="#000" foot={shoes} side={-1} dir={dir} ks={dir} />
        </g>
        <g transform={`rotate(${Pz.lean} 0 -450)`}>
          {/* задняя (правая экранная) рука */}
          <g transform="translate(74 -716)">
            <Limb l1={150} l2={140} w1={armW + 4} w2={armW} w3={armW - 8} a={Pz.aR} b={Pz.eR} fill={look.topD} fill2={look.skin} shade="#000" hand={look.skin} side={-1} hold={holdR} />
          </g>
          {/* торс */}
          <path d="M -78 -724 Q -86 -724 -84 -700 L -66 -520 Q -62 -452 -68 -440 L 68 -440 Q 62 -452 66 -520 L 84 -700 Q 86 -724 78 -724 Q 40 -736 0 -736 Q -40 -736 -78 -724 Z" fill={`url(#t${id})`} />
          {look.vest && <path d="M -62 -724 L -40 -560 L 40 -560 L 62 -724 Q 30 -736 0 -736 Q -30 -736 -62 -724 Z" fill={look.vest} opacity={0.9} />}
          <path d="M -28 -736 Q 0 -700 28 -736 Z" fill={look.skinD} />
          {/* левая рука (передняя) */}
          <g transform="translate(-74 -716)">
            <Limb l1={150} l2={140} w1={armW + 4} w2={armW} w3={armW - 8} a={Pz.aL} b={Pz.eL} fill={look.top} fill2={look.skin} shade="#000" hand={look.skin} side={1} hold={holdL} />
          </g>
        </g>
        {/* голова */}
        <g transform={`rotate(${Pz.lean * 0.5} 0 -450) rotate(${Pz.head} 0 -738)`}>
          <g transform={`translate(0 -738) scale(${hs}) translate(0 738)`}>
            <rect x={-22} y={-760} width={44} height={40} rx={14} fill={look.skinD} />
            <circle cx={-62} cy={-826} r={look.bigEars ? 22 : 14} fill={look.skin} />
            <circle cx={62} cy={-826} r={look.bigEars ? 22 : 14} fill={look.skin} />
            <ellipse cx={0} cy={-828} rx={62} ry={68} fill={look.skin} />
            <ellipse cx={-14} cy={-846} rx={26} ry={34} fill="#fff" opacity={0.1} />
            {hairShape()}
            {detail && (
              <>
                {eye(-24)}
                {eye(24)}
                <path d={brow(-1)} stroke="#1c1a24" strokeWidth={5} strokeLinecap="round" fill="none" />
                <path d={brow(1)} stroke="#1c1a24" strokeWidth={5} strokeLinecap="round" fill="none" />
                {look.glasses && (
                  <g fill="none" stroke="#1c1a24" strokeWidth={3.5}>
                    <ellipse cx={-24} cy={-834} rx={19} ry={17} />
                    <ellipse cx={24} cy={-834} rx={19} ry={17} />
                    <path d="M -5 -836 Q 0 -840 5 -836" />
                  </g>
                )}
                <path d="M -2 -822 Q -8 -808 3 -807" stroke={look.skinD} strokeWidth={4} fill="none" strokeLinecap="round" />
                {look.mustache && <path d="M -26 -801 Q -12 -812 0 -803 Q 12 -812 26 -801 Q 12 -794 0 -797 Q -12 -794 -26 -801 Z" fill={look.hair} />}
                {look.freckles && [[-38, -808], [-28, -800], [-44, -798], [30, -808], [40, -800], [24, -798], [-34, -812], [36, -814]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={2.6} fill="#a8623a" opacity={0.8} />)}
                {look.beard && <path d="M -52 -800 Q -50 -742 0 -738 Q 50 -742 52 -800 Q 36 -776 0 -774 Q -36 -776 -52 -800 Z" fill={look.hair} opacity={0.9} />}
                {mouth()}
                {(emotion === "scared" || emotion === "relieved" || emotion === "happy") && (
                  <>
                    <ellipse cx={-40} cy={-804} rx={11} ry={6} fill="#ef8f86" opacity={0.5} />
                    <ellipse cx={40} cy={-804} rx={11} ry={6} fill="#ef8f86" opacity={0.5} />
                  </>
                )}
                {(emotion === "scared" || emotion === "shock") && <path d={`M 58 ${-880 + ((f * 1.6) % 30)} q 7 12 0 20 q -7 -8 0 -20 Z`} fill="#8fd4ff" />}
              </>
            )}
          </g>
        </g>
      </g>
    </g>
    </g>
  );
};

export { H as FIG_H };