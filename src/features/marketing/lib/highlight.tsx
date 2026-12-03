import type { ReactNode } from "react";

/**
 * A tiny TypeScript-ish highlighter for marketing visuals.
 * The real editor will use a proper grammar; this keeps the landing page
 * free of a 1MB dependency while staying on-palette.
 */
const KEYWORDS = new Set([
  "import", "from", "export", "const", "let", "return", "async", "await", "function",
  "if", "else", "new", "type", "interface", "throw", "for", "of", "in", "while", "default", "extends",
]);

const pattern =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:_\d+)*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|([{}()[\];,.:<>=+\-*/!?&|]+)/gm;

export function highlight(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  pattern.lastIndex = 0;

  while ((match = pattern.exec(line))) {
    if (match.index > last) out.push(line.slice(last, match.index));
    const [text, comment, str, num, word, punct] = match;
    const key = match.index;

    if (comment) out.push(<span key={key} className="italic text-code-comment">{text}</span>);
    else if (str) out.push(<span key={key} className="text-code-string">{text}</span>);
    else if (num) out.push(<span key={key} className="text-code-type">{text}</span>);
    else if (word) {
      const next = line.slice(match.index + text.length).trimStart()[0];
      if (KEYWORDS.has(word)) out.push(<span key={key} className="text-code-keyword">{text}</span>);
      else if (next === "(") out.push(<span key={key} className="text-code-fn">{text}</span>);
      else if (/^[A-Z]/.test(word)) out.push(<span key={key} className="text-code-type">{text}</span>);
      else out.push(<span key={key} className="text-code-plain">{text}</span>);
    } else if (punct) out.push(<span key={key} className="text-code-punct">{text}</span>);

    last = match.index + text.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}
