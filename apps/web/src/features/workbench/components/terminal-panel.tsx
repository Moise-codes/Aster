"use client";

import { TerminalIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { useWorkbench } from "@/features/workbench/store";
import { cn } from "@/lib/utils";
import type { OpenProject as Project } from "@/stores/projects";

type Line = { kind: "in" | "out" | "err" | "muted"; text: string };

/**
 * A small built-in shell over the project's files. Real processes (npm, git,
 * dev servers) need the runtime from the roadmap; this shell says so plainly.
 */
function run(input: string, project: Project): Line[] | "clear" {
  const [cmd, ...args] = input.trim().split(/\s+/);
  const files = Object.keys(project.files).filter((f) => !f.endsWith(".gitkeep"));
  switch (cmd) {
    case "":
      return [];
    case "help":
      return [
        { kind: "out", text: "Built-in commands: help, ls, cat <file>, pwd, echo, date, whoami, clear" },
        { kind: "muted", text: "Running npm, git and dev servers arrives with the project runtime (see /roadmap)." },
      ];
    case "ls":
      return files.length ? files.map((f) => ({ kind: "out" as const, text: f })) : [{ kind: "muted", text: "(empty)" }];
    case "cat": {
      const file = args[0];
      if (!file) return [{ kind: "err", text: "cat: missing file operand" }];
      const content = project.files[file];
      if (content === undefined) return [{ kind: "err", text: `cat: ${file}: No such file` }];
      return content.split("\n").map((text) => ({ kind: "out" as const, text }));
    }
    case "pwd":
      return [{ kind: "out", text: `/workspace/${project.name}` }];
    case "echo":
      return [{ kind: "out", text: args.join(" ") }];
    case "date":
      return [{ kind: "out", text: new Date().toString() }];
    case "whoami":
      return [{ kind: "out", text: "umuhanga" }];
    case "clear":
      return "clear";
    default:
      return [
        { kind: "err", text: `${cmd}: not available yet` },
        { kind: "muted", text: "Real processes run once the project runtime ships. Type `help` for built-in commands." },
      ];
  }
}

export function TerminalPanel({ project }: { project: Project }) {
  const toggle = useWorkbench((s) => s.toggle);
  const [lines, setLines] = useState<Line[]>([
    { kind: "muted", text: `Umuhanga shell · ${project.name}` },
    { kind: "muted", text: "Type `help` to see what this preview shell can do." },
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [lines]);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      const result = run(value, project);
      if (result === "clear") setLines([]);
      else setLines((l) => [...l, { kind: "in", text: value }, ...result]);
      if (value.trim()) setHistory((h) => [value, ...h].slice(0, 50));
      setValue("");
      setCursor(-1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = Math.min(cursor + 1, history.length - 1);
      if (history[next] !== undefined) {
        setCursor(next);
        setValue(history[next]);
      }
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = cursor - 1;
      setCursor(Math.max(next, -1));
      setValue(next >= 0 ? history[next] : "");
    } else if (event.key === "l" && event.ctrlKey) {
      event.preventDefault();
      setLines([]);
    }
  };

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-border px-3 text-[12px]">
        <span className="flex items-center gap-1.5 border-b-2 border-accent py-2 text-foreground">
          <TerminalIcon className="size-3.5" /> Terminal
        </span>
        <span className="text-subtle">Problems</span>
        <span className="text-subtle">Output</span>
        <button type="button" onClick={() => toggle("panelOpen")} aria-label="Close panel" className="ml-auto flex size-6 items-center justify-center rounded-md text-subtle hover:bg-surface-3 hover:text-foreground">
          <XIcon className="size-3.5" />
        </button>
      </div>
      <div ref={scroller} onClick={() => input.current?.focus()} className="min-h-0 flex-1 overflow-y-auto px-3 py-2 font-mono text-[12px] leading-5">
        {lines.map((line, i) => (
          <div key={i} className={cn("whitespace-pre-wrap break-words", line.kind === "err" && "text-danger", line.kind === "muted" && "text-subtle", line.kind === "out" && "text-muted")}>
            {line.kind === "in" ? (
              <>
                <span className="text-accent-text">❯</span> <span className="text-foreground">{line.text}</span>
              </>
            ) : (
              line.text
            )}
          </div>
        ))}
        <div className="flex items-center gap-2">
          <span className="text-accent-text">❯</span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoComplete="off"
            aria-label="Terminal input"
            className="flex-1 bg-transparent text-foreground caret-[var(--accent)] outline-none"
          />
        </div>
      </div>
    </div>
  );
}
