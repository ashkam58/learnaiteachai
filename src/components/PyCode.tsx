import { highlightPython } from "@/lib/pyHighlight";
import { CopyButton } from "./CopyButton";

/**
 * Colour-coded Python with line numbers and indentation guides (each 4-space level gets a
 * coloured rail), so learners can SEE which lines belong to which block.
 */
export function PyCode({ src, label = "Python example", lineNumbers = true }: { src: string; label?: string; lineNumbers?: boolean }) {
  const lines = highlightPython(src);
  return (
    <div className="py-wrap">
      <div className="py-bar">
        <span className="py-dots" aria-hidden>
          <i /> <i /> <i />
        </span>
        <span className="py-lang">python</span>
        <CopyButton text={src} />
      </div>
      <pre className="py-code" aria-label={label}>
        <code>
          {lines.map((toks, li) => (
            <span key={li} className="py-line">
              {lineNumbers && <span className="py-ln" aria-hidden>{li + 1}</span>}
              {toks.map((t, ti) =>
                t.t === "indent" ? (
                  <span key={ti} className={`py-indent lvl${ti % 4}`}>{t.v}</span>
                ) : (
                  <span key={ti} className={`tk-${t.t}`}>{t.v}</span>
                ),
              )}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
