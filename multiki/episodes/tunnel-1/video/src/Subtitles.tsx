import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import timings from "./timings.json";

type W = { w: string; s: number; e: number };
const words = timings.words as W[];
const PREP = ["в", "на", "и", "не", "а", "к", "с", "по", "за", "что", "во", "об", "кто"];
const clean = (s: string) => s.toLowerCase().replace(/[.,!?—…:;«»]/g, "");
const RED = ["солдаты","сапоги","шаги","никогда","люку","замер","ушли","блядь","шаги","остановились","обернулся","побежал","человек","тишина", "погас", "ёб", "мать", "паника", "темноты", "ледяные", "скорую", "блядь", "блять", "опасно", "плохо", "дрожь", "холодно", "холодная", "газовой", "печками", "двери", "задохнуться", "тронуться", "тишина", "нет", "правило", "погас"];
const YEL = ["фонарь","фонарь,","туннеле","потолка","пыль","дышать","носом","раз","два","три","час","стену","выход","пригодится","перешли","светло","телефон","подруге","громко","такси","магазин","кассы","кивнул","домой","целый","два","подъезда","кнопку", "вызова", "динамик", "слушаю", "фонарик", "сорок", "живой", "лифт", "тропа", "телефон", "сел", "час", "первый", "второй", "третий", "ручей", "вода", "людям", "огни", "живой", "трассе", "минуту", "плюс", "девять", "перерасчёта", "потеплели", "утру", "ночь", "отопление", "температуру", "термометр", "аварийную", "три", "минус", "двадцать", "батарея", "кнопку", "вызова", "держи", "диспетчер", "звони", "сто", "двенадцать", "свет", "связи", "части", "лифте", "воздуха", "надолго", "делать", "первое", "второе", "третье"];

type Chunk = { words: W[]; s: number; e: number };

const build = (): Chunk[] => {
  const chunks: W[][] = [];
  let cur: W[] = [];
  const flush = () => {
    if (cur.length) chunks.push(cur);
    cur = [];
  };
  for (const w of words) {
    cur.push(w);
    const end = /[.?!,…]$/.test(w.w);
    if (end || cur.length >= 3) {
      // не заканчиваем кусок предлогом
      if (!end && cur.length > 1 && PREP.includes(clean(cur[cur.length - 1].w))) {
        const last = cur.pop() as W;
        flush();
        cur = [last];
      } else flush();
    }
  }
  flush();
  return chunks.map((c, i) => ({
    words: c,
    s: c[0].s,
    e: i + 1 < chunks.length ? chunks[i + 1][0].s : c[c.length - 1].e + 0.3,
  }));
};
const CHUNKS = build();

export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const ch = CHUNKS.find((c) => t >= c.s - 0.02 && t < c.e);
  if (!ch) return null;
  const local = Math.max(0, f - Math.round(ch.s * fps));
  const pop = spring({ frame: local, fps, config: { damping: 11, mass: 0.5 } });
  const sc = interpolate(pop, [0, 1], [0.8, 1]);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 160,
        top: 1260,
        height: 220,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignContent: "center",
        gap: "0 24px",
        transform: `scale(${sc})`,
        opacity: Math.min(1, pop * 1.5),
      }}
    >
      {ch.words.map((w, i) => {
        const k = clean(w.w);
        const color = RED.includes(k) ? "#ff6b8b" : YEL.includes(k) ? "#5ee7ff" : "#fff";
        return (
          <span
            key={i}
            style={{
              fontFamily: "'Inter Black', 'Inter', 'DejaVu Sans', sans-serif",
              fontSize: 84,
              lineHeight: 1.08,
              color,
              textTransform: "uppercase", fontWeight: 900,
              WebkitTextStroke: "9px #120c1a",
              paintOrder: "stroke fill",
              textShadow: "0 8px 0 #120c1a",
            }}
          >
            {w.w.replace(/[.,—…]+$/g, "")}
          </span>
        );
      })}
    </div>
  );
};
