import React from "react";
import { useCurrentFrame } from "remotion";

export type Emotion = "calm" | "scared" | "shock" | "determined" | "relieved";

const INK = "#1b1424";
const SKIN = "#f1c196";
const SKIN_SHADE = "#d99f74";
const HAIR = "#2a1d2e";
const HOODIE = "#e0553d";
const HOODIE_DARK = "#b53f2d";
const PANTS = "#34405e";

// Герой Макс. Локальная система координат 400 x 720, голова вверху.
export const Hero: React.FC<{
  emotion?: Emotion;
  x?: number;
  y?: number;
  scale?: number;
  body?: boolean;
  tint?: string; // подкраска цветом места
  sweat?: boolean;
}> = ({ emotion = "calm", x = 0, y = 0, scale = 1, body = true, tint, sweat }) => {
  const f = useCurrentFrame();
  const breathe = 1 + Math.sin(f / 9) * 0.014;
  const blinkPhase = f % 96;
  const blink = blinkPhase > 90 && emotion !== "relieved";
  const eyeOpen = blink ? 0.08 : 1;
  const shake = emotion === "scared" || emotion === "shock" ? Math.sin(f * 1.7) * 2.2 : 0;

  const bigEyes = emotion === "scared" || emotion === "shock";
  const eyeR = bigEyes ? 30 : 24;
  const pupilR = emotion === "shock" ? 6 : emotion === "scared" ? 9 : 11;
  const lookX = emotion === "calm" ? Math.sin(f / 40) * 4 : Math.sin(f / 7) * 3;

  const brow = (side: -1 | 1) => {
    const bx = 200 + side * 62;
    if (emotion === "scared" || emotion === "shock")
      return `M ${bx - 26 * side} ${88 + 10} L ${bx + 26 * side} ${88 - 8}`; // внутренние концы вверх
    if (emotion === "determined")
      return `M ${bx - 26 * side} ${88 - 8} L ${bx + 26 * side} ${88 + 12}`;
    if (emotion === "relieved") return `M ${bx - 26} ${92} Q ${bx} ${82} ${bx + 26} ${92}`;
    return `M ${bx - 26} ${92} L ${bx + 26} ${92}`;
  };

  const mouth = () => {
    switch (emotion) {
      case "scared":
        return <ellipse cx={200} cy={218} rx={20} ry={14} fill="#5b1d2b" stroke={INK} strokeWidth={4} />;
      case "shock":
        return <ellipse cx={200} cy={222} rx={26} ry={34} fill="#5b1d2b" stroke={INK} strokeWidth={4} />;
      case "determined":
        return <path d="M 168 218 L 232 218" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      case "relieved":
        return <path d="M 160 206 Q 200 244 240 206" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      default:
        return <path d="M 170 218 Q 200 226 230 218" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    }
  };

  const eye = (cx: number) => (
    <g>
      <ellipse cx={cx} cy={140} rx={eyeR} ry={eyeR * eyeOpen} fill="#fff" stroke={INK} strokeWidth={4} />
      {emotion === "relieved" ? (
        <path d={`M ${cx - 22} 142 Q ${cx} 124 ${cx + 22} 142`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      ) : (
        eyeOpen > 0.5 && <circle cx={cx + lookX} cy={142} r={pupilR} fill={INK} />
      )}
    </g>
  );

  return (
    <g transform={`translate(${x + shake} ${y}) scale(${scale})`}>
      {body && (
        <g transform={`translate(0 ${breathe * 0}) scale(${breathe})`} style={{ transformOrigin: "200px 300px" }}>
          {/* ноги */}
          <rect x={128} y={520} width={64} height={190} rx={22} fill={PANTS} stroke={INK} strokeWidth={5} />
          <rect x={208} y={520} width={64} height={190} rx={22} fill={PANTS} stroke={INK} strokeWidth={5} />
          <rect x={116} y={686} width={86} height={32} rx={16} fill="#eee" stroke={INK} strokeWidth={5} />
          <rect x={198} y={686} width={86} height={32} rx={16} fill="#eee" stroke={INK} strokeWidth={5} />
          {/* руки */}
          <rect x={64} y={285} width={58} height={210} rx={28} fill={HOODIE_DARK} stroke={INK} strokeWidth={5} />
          <rect x={278} y={285} width={58} height={210} rx={28} fill={HOODIE_DARK} stroke={INK} strokeWidth={5} />
          <circle cx={93} cy={505} r={27} fill={SKIN} stroke={INK} strokeWidth={5} />
          <circle cx={307} cy={505} r={27} fill={SKIN} stroke={INK} strokeWidth={5} />
          {/* торс */}
          <rect x={100} y={262} width={200} height={282} rx={50} fill={HOODIE} stroke={INK} strokeWidth={5} />
          <path d="M 150 262 Q 200 330 250 262" fill={HOODIE_DARK} stroke={INK} strokeWidth={5} />
          <rect x={150} y={440} width={100} height={60} rx={18} fill={HOODIE_DARK} opacity={0.55} />
        </g>
      )}
      {/* шея */}
      <rect x={168} y={236} width={64} height={46} fill={SKIN_SHADE} stroke={INK} strokeWidth={5} />
      {/* уши */}
      <circle cx={84} cy={150} r={26} fill={SKIN} stroke={INK} strokeWidth={5} />
      <circle cx={316} cy={150} r={26} fill={SKIN} stroke={INK} strokeWidth={5} />
      {/* голова */}
      <ellipse cx={200} cy={140} rx={122} ry={128} fill={SKIN} stroke={INK} strokeWidth={6} />
      {/* волосы */}
      <path
        d="M 80 120 Q 70 12 200 8 Q 330 12 320 120 Q 300 56 200 52 Q 100 56 80 120 Z"
        fill={HAIR}
        stroke={INK}
        strokeWidth={5}
      />
      <path d="M 120 52 Q 150 20 190 40 Q 150 40 130 78 Z" fill={HAIR} stroke={INK} strokeWidth={4} />
      {eye(140)}
      {eye(260)}
      <path d={brow(-1)} stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
      <path d={brow(1)} stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
      {/* нос и румянец */}
      <path d="M 196 160 Q 188 188 204 190" fill="none" stroke={SKIN_SHADE} strokeWidth={6} strokeLinecap="round" />
      {(emotion === "scared" || emotion === "relieved") && (
        <>
          <ellipse cx={110} cy={190} rx={20} ry={11} fill="#ef8f86" opacity={0.6} />
          <ellipse cx={290} cy={190} rx={20} ry={11} fill="#ef8f86" opacity={0.6} />
        </>
      )}
      {mouth()}
      {(sweat || emotion === "scared" || emotion === "shock") && (
        <path
          d={`M 318 ${70 + ((f * 2) % 40)} q 14 24 0 36 q -14 -12 0 -36 Z`}
          fill="#8fd4ff"
          stroke={INK}
          strokeWidth={3}
        />
      )}
      {tint && <ellipse cx={200} cy={140} rx={122} ry={128} fill={tint} opacity={0.22} />}
    </g>
  );
};
