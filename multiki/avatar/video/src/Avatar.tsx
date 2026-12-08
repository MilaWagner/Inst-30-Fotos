import React from "react";
import { Hero, Look, Emotion } from "./Hero3";
import { INK } from "./Common";

const A_LOOK: Look = { skin: "#f0c3a0", skinShade: "#d19b75", hair: "#b5532a", top: "#e8742c", topDark: "#a9501a", pants: "#3a3f55", beard: "#9a4421" };
const B_LOOK: Look = { skin: "#efc09a", skinShade: "#d29a72", hair: "#2b2b33", top: "#2f9e8f", topDark: "#1f6d63", pants: "#3a3f55", glasses: true };

const Avatar: React.FC<{ look: Look; emotion: Emotion; c1: string; c2: string; rays: string }> = ({ look, emotion, c1, c2, rays }) => (
  <svg width={1024} height={1024} viewBox="0 0 1024 1024">
    <defs>
      <radialGradient id="bg" cx="50%" cy="42%" r="75%">
        <stop offset="0" stopColor={c1} />
        <stop offset="1" stopColor={c2} />
      </radialGradient>
    </defs>
    <rect width={1024} height={1024} fill="url(#bg)" />
    {Array.from({ length: 18 }).map((_, i) => (
      <polygon key={i} points={`512,430 ${512 + Math.cos((i / 18) * Math.PI * 2) * 900},${430 + Math.sin((i / 18) * Math.PI * 2) * 900} ${512 + Math.cos(((i + 0.5) / 18) * Math.PI * 2) * 900},${430 + Math.sin(((i + 0.5) / 18) * Math.PI * 2) * 900}`} fill={rays} opacity={0.16} />
    ))}
    <g transform="translate(-76 70)">
      <Hero emotion={emotion} action="idle" look={look} scale={2.9} />
    </g>
    <rect x={6} y={6} width={1012} height={1012} fill="none" stroke={INK} strokeWidth={10} />
  </svg>
);

export const AvatarA: React.FC = () => <Avatar look={A_LOOK} emotion="shock" c1="#ff7a3c" c2="#3a0d1c" rays="#ffd166" />;
export const AvatarB: React.FC = () => <Avatar look={B_LOOK} emotion="determined" c1="#3fc6d4" c2="#0b1830" rays="#a8f0ff" />;
