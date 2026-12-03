"use client";

import { ArrowUpIcon, AtSignIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { LogoMark } from "@/components/brand/logo";
import { useWorkbench } from "@/features/workbench/store";
import { cn } from "@/lib/utils";
import type { Project } from "@/stores/projects";

type Message = { role: "user" | "agent"; text: string };

const suggestions = ["Explain this project", "Add tests for the active file", "Find bugs in my code"];

export function AgentPanel({ project }: { project: Project }) {
  const { toggle, active } = useWorkbench();
  const [messages, setMessages] = useState<Message[]>([]);
  const [value, setValue] = useState("");
  const [thinking, setThinking] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;
    setMessages((m) => [...m, { role: "user", text: trimmed }]);
    setValue("");
    setThinking(true);
    window.setTimeout(() => {
      setThinking(false);
      setMessages((m) => [
        ...m,
        {
          role: "agent",
          text: `I'm not connected to a model yet — the agent arrives with the backend. When it does, I'll read ${active ?? "your files"}, propose a plan for “${trimmed}”, and show every change as a diff for you to review.`,
        },
      ]);
    }, 900);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(value);
  };

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-3 text-[12.5px]">
        <LogoMark className="size-4" />
        <span className="font-medium text-foreground">Agent</span>
        <span className="rounded-full border border-border px-1.5 text-[10px] text-subtle">preview</span>
        <button type="button" onClick={() => toggle("agentOpen")} aria-label="Close agent" className="ml-auto flex size-6 items-center justify-center rounded-md text-subtle hover:bg-surface-3 hover:text-foreground">
          <XIcon className="size-3.5" />
        </button>
      </div>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto p-3" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-2 text-center">
            <LogoMark className="size-10" />
            <div>
              <p className="text-[14px] font-medium text-foreground">Ask, or describe a task</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-subtle">
                The agent plans first and shows every change as a diff. It connects to a model in the next phase —{" "}
                <Link href="/roadmap" className="text-muted underline underline-offset-2 hover:text-foreground">roadmap</Link>.
              </p>
            </div>
            <div className="flex w-full flex-col gap-1.5">
              {suggestions.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} className="rounded-xl border border-border px-3 py-2 text-left text-[12.5px] text-muted transition-colors hover:border-accent-line hover:text-foreground">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[92%] rounded-2xl px-3 py-2 text-[12.5px] leading-relaxed",
                  m.role === "user" ? "self-end rounded-br-md bg-surface-3 text-foreground" : "self-start rounded-bl-md border border-border bg-surface-2/60 text-muted",
                )}
              >
                {m.text}
              </div>
            ))}
            {thinking && <div className="shimmer-text self-start text-[12.5px]">Thinking…</div>}
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="border-t border-border p-2.5">
        <div className="rounded-xl border border-border-strong bg-surface-2/60 focus-within:border-accent-line">
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(value);
              }
            }}
            rows={2}
            placeholder={`Ask about ${project.name}…`}
            aria-label="Message the agent"
            className="w-full resize-none bg-transparent px-3 pt-2.5 text-[12.5px] text-foreground outline-none placeholder:text-faint"
          />
          <div className="flex items-center justify-between px-2 pb-2">
            {active ? (
              <span className="inline-flex max-w-[70%] items-center gap-1 truncate rounded-md bg-accent-soft px-1.5 py-0.5 font-mono text-[10.5px] text-accent-text">
                <AtSignIcon className="size-2.5 shrink-0" />
                <span className="truncate">{active}</span>
              </span>
            ) : (
              <span />
            )}
            <button type="submit" disabled={!value.trim() || thinking} aria-label="Send" className="flex size-7 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-opacity disabled:opacity-40">
              <ArrowUpIcon className="size-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
