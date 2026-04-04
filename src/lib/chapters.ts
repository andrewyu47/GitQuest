import type { ChapterDefinition } from "./types";
import { chapter00 } from "./chapters/ch-00";
import { chapter01 } from "./chapters/ch-01";
import { chapter02 } from "./chapters/ch-02";
import { chapter03 } from "./chapters/ch-03";
import { chapter04 } from "./chapters/ch-04";
import { chapter05 } from "./chapters/ch-05";
import { chapter06 } from "./chapters/ch-06";
import { chapter07 } from "./chapters/ch-07";
import { chapter08 } from "./chapters/ch-08";
import { chapter09 } from "./chapters/ch-09";
import { chapter10 } from "./chapters/ch-10";
import { chapter11 } from "./chapters/ch-11";
import { chapter12 } from "./chapters/ch-12";
import { chapter13 } from "./chapters/ch-13";
import { chapter14 } from "./chapters/ch-14";
import { chapter15 } from "./chapters/ch-15";

export const chapters: ChapterDefinition[] = [
  chapter00,
  chapter01,
  chapter02,
  chapter03,
  chapter04,
  chapter05,
  chapter06,
  chapter07,
  chapter08,
  chapter09,
  chapter10,
  chapter11,
  chapter12,
  chapter13,
  chapter14,
  chapter15,
];

export function getChapter(id: number): ChapterDefinition | undefined {
  return chapters.find((ch) => ch.id === id);
}
