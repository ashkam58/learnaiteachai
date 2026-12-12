import type { Exercise } from "./types";
import { M1 } from "./m1";
import { M2 } from "./m2";
import { M3 } from "./m3";
import { M4 } from "./m4";
import { M5 } from "./m5";
import { M6 } from "./m6";
import { M7 } from "./m7";

export type { Exercise };

/** One real coding exercise per lesson, verified by tests/exercises.test.ts. */
export const EXERCISES: Exercise[] = [...M1, ...M2, ...M3, ...M4, ...M5, ...M6, ...M7];

const BY_LESSON = new Map(EXERCISES.map((e) => [e.lesson, e]));
export const exerciseFor = (lessonSlug: string) => BY_LESSON.get(lessonSlug);
