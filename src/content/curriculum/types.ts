import type { LabSlug } from "@/labs/registry";

export type BookId =
  | "elements-of-ai"
  | "shane-weirdness"
  | "downey-thinkpython"
  | "miller-pythonds"
  | "goodrich-dsa"
  | "klein-data-analysis"
  | "brownlee-data-prep"
  | "zheng-feature-eng"
  | "muller-intro-ml"
  | "klein-python-ml"
  | "raschka-llm"
  | "alammar-hollm"
  | "huyen-aie";

export interface Book {
  id: BookId;
  title: string;
  authors: string;
  publisher: string;
  /** Official page (publisher, author or free online edition). Never a PDF mirror. */
  url: string;
  freeOnline: boolean;
  covers: string;
}

export interface BookRef {
  book: BookId;
  /** Chapter or section the lesson lines up with, for deeper reading. */
  where: string;
  /** Direct link to that chapter, when the book is free online. */
  url?: string;
}

/** One quiz item. For choice questions the FIRST option is the correct one (shuffled when shown). */
export interface QuizItem {
  q: string;
  code?: string;
  options?: string[];
  answer?: number;
  tolerance?: number;
  unit?: string;
  /** Correct order, for sequencing questions. */
  order?: string[];
  why: string;
  hint?: string;
}

export interface Lesson {
  slug: string;
  title: string;
  minutes: number;
  summary: string;
  why: string;
  ideas: { h: string; p: string }[];
  code?: { title: string; src: string; output?: string };
  mistakes: string[];
  tryIt: string;
  lab?: LabSlug;
  refs: BookRef[];
  quiz: QuizItem[];
}

export interface Module {
  slug: string;
  n: number;
  title: string;
  short: string;
  description: string;
  seoTitle: string;
  ages: string;
  weeks: number;
  accent: "blue" | "pink" | "yellow" | "mint";
  books: BookId[];
  outcomes: string[];
  project: { title: string; brief: string };
  /** false for modules with no programming (no coding exercises, no typing practice). */
  coding?: false;
  lessons: Lesson[];
}
