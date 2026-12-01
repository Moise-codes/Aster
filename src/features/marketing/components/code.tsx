import { cn } from "@/lib/utils";

/**
 * A tiny tokenizer for the static code surfaces on the marketing site. It only
 * has to look right on a handful of curated snippets, so a regex is a better
 * trade than shipping a highlighter to the landing page.
 */
const TOKEN_PATTERN =
  /(\/\/[^\n]*|`[^`]*`|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:use client|const|let|var|function|return|import|from|export|default|await|async|if|else|new|type|interface|as|for|of|in|null|true|false|void)\b|\b[A-Z][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?\b)/g;

const KEYWORDS = new Set([
  "use client",
  "const",
  "let",
  "var",
  "function",
  "return",
  "import",
  "from",
  "export",
  "default",
  "await",
  "async",
  "if",
  "else",
  "new",
  "type",
  "interface",
  "as",
  "for",
  "of",
  "in",
  "null",
  "true",
  "false",
  "void",
]);

const tokenClass = (token: string) => {
  if (token.startsWith("//")) return "text-white/25 italic";
  if (/^["'`]/.test(token)) return "text-amber/90";
  if (KEYWORDS.has(token)) return "text-sky";
  if (/^\d/.test(token)) return "text-sky/70";
  if (/^[A-Z]/.test(token)) return "text-mint/85";
  return "";
};

const Line = ({ line }: { line: string }) => {
  const parts = line.split(TOKEN_PATTERN).filter((part) => part !== "");

  return (
    <>
      {parts.map((part, index) => (
        <span key={index} className={tokenClass(part)}>
          {part}
        </span>
      ))}
    </>
  );
};

export const CodeBlock = ({
  code,
  className,
  startLine = 1,
  lineNumbers = true,
  highlight = [],
  dimPending = false,
}: {
  code: string;
  className?: string;
  startLine?: number;
  lineNumbers?: boolean;
  highlight?: number[];
  dimPending?: boolean;
}) => {
  const lines = code.replace(/\n$/, "").split("\n");

  return (
    <pre
      className={cn(
        "overflow-hidden font-code text-[10.5px] leading-[20px] sm:text-[11px]",
        className,
      )}
    >
      <code>
        {lines.map((line, index) => {
          const number = index + startLine;
          const isHighlighted = highlight.includes(number);

          return (
            <div
              key={number}
              className={cn(
                "flex min-h-[20px] items-start gap-3 px-3 sm:gap-4 sm:px-4",
                isHighlighted && "bg-mint/[0.07]",
              )}
            >
              {lineNumbers && (
                <span className="w-4 shrink-0 select-none pt-px text-right text-white/20 tabular sm:w-5">
                  {number}
                </span>
              )}
              <span
                className={cn(
                  "whitespace-pre-wrap break-words text-white/70",
                  dimPending && "opacity-60",
                )}
              >
                <Line line={line} />
              </span>
            </div>
          );
        })}
      </code>
    </pre>
  );
};
