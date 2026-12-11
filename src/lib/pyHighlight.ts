/**
 * A small, dependency-free Python highlighter. Server-safe: used for every code block
 * on the site and by the typing trainer. Tokens keep exact source text, so joining all
 * token texts of a line gives back the original line.
 */
export type Tok =
  | "kw"
  | "builtin"
  | "const"
  | "self"
  | "str"
  | "num"
  | "comment"
  | "fn"
  | "cls"
  | "call"
  | "deco"
  | "op"
  | "plain"
  | "indent";

export interface Token {
  t: Tok;
  v: string;
}

const KW = new Set("and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case".split(" "));
const CONST = new Set(["True", "False", "None"]);
const BUILTIN = new Set(
  "print len range list dict set tuple str int float bool sum min max abs round sorted reversed enumerate zip map filter open input type isinstance any all iter next super object repr format getattr setattr hasattr divmod pow ValueError KeyError IndexError TypeError FileNotFoundError Exception RecursionError".split(" "),
);

const STR_START = /^([rRbBfFuU]{0,2})("""|'''|"|')/;
const NUM = /^(0[xX][0-9a-fA-F_]+|\d[\d_]*(\.\d*)?([eE][+-]?\d+)?|\.\d+([eE][+-]?\d+)?)/;
const ID = /^[A-Za-z_][A-Za-z0-9_]*/;
const OP = /^(\*\*=?|\/\/=?|->|:=|==|!=|<=|>=|[-+*/%@&|^~<>]=?|[=()[\]{}.,:;])/;

/** Highlight source into lines of tokens. Leading spaces become "indent" tokens (one per level). */
export function highlightPython(src: string): Token[][] {
  const lines = src.replace(/\r/g, "").split("\n");
  const out: Token[][] = [];
  let triple: string | null = null; // inside a multi-line string
  for (const line of lines) {
    const toks: Token[] = [];
    let i = 0;
    const push = (t: Tok, v: string) => {
      if (!v) return;
      const last = toks[toks.length - 1];
      if (last && last.t === t && t !== "indent") last.v += v;
      else toks.push({ t, v });
    };
    if (triple) {
      const end = line.indexOf(triple);
      if (end < 0) {
        push("str", line);
        out.push(toks);
        continue;
      }
      push("str", line.slice(0, end + 3));
      i = end + 3;
      triple = null;
    } else {
      const lead = line.match(/^ */)![0].length;
      for (let k = 0; k + 4 <= lead; k += 4) toks.push({ t: "indent", v: "    " });
      if (lead % 4) push("plain", " ".repeat(lead % 4));
      i = lead;
    }
    let prevWord = "";
    while (i < line.length) {
      const rest = line.slice(i);
      const ch = rest[0];
      if (ch === "#") {
        push("comment", rest);
        break;
      }
      if (ch === " " || ch === "\t") {
        const ws = rest.match(/^[ \t]+/)![0];
        push("plain", ws);
        i += ws.length;
        continue;
      }
      const sm = rest.match(STR_START);
      if (sm && (sm[1] === "" || /[rRbBfFuU]/.test(sm[1]))) {
        const q = sm[2];
        const startLen = sm[0].length;
        if (q.length === 3) {
          const end = rest.indexOf(q, startLen);
          if (end < 0) {
            push("str", rest);
            triple = q;
            break;
          }
          push("str", rest.slice(0, end + 3));
          i += end + 3;
        } else {
          let j = startLen;
          while (j < rest.length && rest[j] !== q) j += rest[j] === "\\" ? 2 : 1;
          push("str", rest.slice(0, j + 1));
          i += j + 1;
        }
        prevWord = "";
        continue;
      }
      if (ch === "@" && /^@[A-Za-z_]/.test(rest)) {
        const d = rest.match(/^@[A-Za-z_][\w.]*/)![0];
        push("deco", d);
        i += d.length;
        continue;
      }
      const nm = rest.match(NUM);
      if (nm && !/[A-Za-z_]/.test(line[i - 1] ?? "")) {
        push("num", nm[0]);
        i += nm[0].length;
        continue;
      }
      const id = rest.match(ID);
      if (id) {
        const w = id[0];
        const after = rest.slice(w.length);
        let t: Tok = "plain";
        if (prevWord === "def") t = "fn";
        else if (prevWord === "class") t = "cls";
        else if (KW.has(w)) t = "kw";
        else if (CONST.has(w)) t = "const";
        else if (w === "self") t = "self";
        else if (BUILTIN.has(w)) t = "builtin";
        else if (/^\s*\(/.test(after)) t = "call";
        push(t, w);
        prevWord = w;
        i += w.length;
        continue;
      }
      const op = rest.match(OP);
      if (op) {
        push("op", op[0]);
        i += op[0].length;
        prevWord = "";
        continue;
      }
      push("plain", ch);
      i += 1;
    }
    out.push(toks);
  }
  return out;
}

/** Flat list of characters with their token type, for the typing trainer. */
export function charTypes(src: string): { ch: string; t: Tok }[] {
  const lines = highlightPython(src);
  const res: { ch: string; t: Tok }[] = [];
  lines.forEach((toks, li) => {
    for (const tk of toks) for (const ch of tk.v) res.push({ ch, t: tk.t });
    if (li < lines.length - 1) res.push({ ch: "\n", t: "plain" });
  });
  return res;
}
