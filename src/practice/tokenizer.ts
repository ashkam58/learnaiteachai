/**
 * The Token Chopper's toy tokenizer. It is deliberately simple and honest about it:
 * 1. Text splits into words, numbers and single punctuation marks (spaces are dropped).
 * 2. A word found in the vocabulary is one token.
 * 3. Otherwise it is cut greedily into the longest known pieces from the left
 *    (like WordPiece); single letters are always allowed, so any word can be spelled.
 * Real tokenizers (BPE, SentencePiece) learn their pieces from data, but the idea is the same.
 */

export const WORDS = [
  "the", "a", "an", "and", "or", "but", "if", "is", "are", "was", "were", "be", "to", "of", "in", "on", "at",
  "for", "with", "from", "by", "up", "out", "not", "no", "yes", "i", "you", "he", "she", "it", "we", "they",
  "me", "my", "your", "our", "this", "that", "what", "who", "how", "why", "when", "where", "can", "will",
  "do", "does", "did", "have", "has", "had", "go", "goes", "make", "see", "say", "get", "like", "love",
  "want", "know", "think", "learn", "play", "game", "games", "fun", "good", "big", "small", "new", "old",
  "happy", "sad", "fast", "slow", "cat", "dog", "robot", "robots", "ai", "data", "model", "word", "words",
  "computer", "school", "math", "music", "pizza", "apple", "mango", "sun", "moon", "star", "space", "day",
  "time", "people", "world", "hello", "hi", "very", "so", "all", "some", "one", "two", "three", "today",
  "kind", "help", "read", "paint", "jump", "load", "teach", "believe", "sing", "dance", "friend",
];

export const PIECES = [
  // prefixes
  "un", "re", "pre", "dis", "over", "under", "mis", "anti",
  // stems
  "happi", "believ", "chat", "token", "learn", "gram", "bot", "pro", "comp", "ute", "light", "night",
  // suffixes
  "ing", "ed", "er", "ers", "est", "ly", "able", "ness", "ful", "less", "tion", "s", "es", "y",
];

const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
const DIGITS = "0123456789".split("");
const PUNCT = [".", ",", "!", "?", ";", ":", "'", '"', "-", "(", ")", "&", "@", "#", "%", "+", "=", "/", "*"];

/** Fixed vocabulary: ID = position in this list (0 is reserved for "unknown symbol"). */
export const VOCAB: string[] = ["<?>", ...WORDS, ...PIECES, ...LETTERS, ...DIGITS, ...PUNCT];
const ID = new Map(VOCAB.map((t, i) => [t, i]));
const KNOWN = new Set(VOCAB);

export interface Token {
  text: string; // as shown (original case)
  id: number;
  start: number; // offset in the source string
  piece: boolean; // true when this token is part of a longer word
}

/** Greedy longest-match-first split of one lowercase word against a vocabulary set. */
export function greedyChop(word: string, vocab: Set<string>): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < word.length) {
    let j = word.length;
    while (j > i + 1 && !vocab.has(word.slice(i, j))) j--;
    out.push(word.slice(i, j));
    i = j;
  }
  return out;
}

export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const re = /[A-Za-z]+|[0-9]|[^\sA-Za-z0-9]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const raw = m[0];
    const lower = raw.toLowerCase();
    if (/^[a-z]+$/.test(lower)) {
      if (KNOWN.has(lower)) {
        tokens.push({ text: raw, id: ID.get(lower)!, start: m.index, piece: false });
      } else {
        const parts = greedyChop(lower, KNOWN);
        let offset = 0;
        for (const p of parts) {
          tokens.push({ text: raw.slice(offset, offset + p.length), id: ID.get(p) ?? 0, start: m.index + offset, piece: parts.length > 1 });
          offset += p.length;
        }
      }
    } else {
      tokens.push({ text: raw, id: ID.get(raw) ?? 0, start: m.index, piece: false });
    }
  }
  return tokens;
}

/** Words and punctuation as separate tokens: the simple counting rule used in easy questions. */
export function simpleCount(text: string): number {
  return (text.match(/[A-Za-z]+|[0-9]+|[^\sA-Za-z0-9]/g) ?? []).length;
}
