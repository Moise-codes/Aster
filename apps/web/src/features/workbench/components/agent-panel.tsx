"use client";

import { ArrowUpIcon, AtSignIcon, CheckIcon, ChevronDownIcon, FileCode2Icon, SquareIcon, SquarePenIcon, TextSelectIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

import { LogoMark } from "@/components/brand/logo";
import { countChanges, diffLines, withContext } from "@/features/workbench/lib/diff";
import { useWorkbench } from "@/features/workbench/store";
import { agentApi, ApiError, type Proposal } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useProjects, type OpenProject as Project } from "@/stores/projects";

type ProposalItem = Proposal & { state: "pending" | "kept" | "discarded" };
type Message =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "agent"; text: string; reading: string[]; proposals: ProposalItem[]; status: "streaming" | "done" | "error" };

const suggestions = ["Explain how this project is organised", "Add tests for the open file", "Look for bugs in the open file"];

/** `@path` tokens that name real files in the project. */
function mentionsIn(text: string, files: Record<string, string>) {
  const found = new Set<string>();
  for (const match of text.matchAll(/(?:^|\s)@([\w./-]+)/g)) if (match[1] in files) found.add(match[1]);
  return [...found];
}

function ProposalCard({ item, onKeep, onDiscard }: { item: ProposalItem; onKeep: () => void; onDiscard: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const lines = useMemo(() => diffLines(item.before ?? "", item.after), [item.before, item.after]);
  const { added, removed } = lines ? countChanges(lines) : { added: item.after.split("\n").length, removed: 0 };
  const rows = useMemo(() => (lines && expanded ? withContext(lines) : []), [lines, expanded]);

  return (
    <div className="overflow-hidden rounded-xl border border-border-strong bg-surface">
      <button type="button" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded} className="flex w-full items-center gap-2 px-3 py-2 text-left">
        <FileCode2Icon className="size-3.5 shrink-0 text-accent-text" />
        <span className="truncate font-mono text-[11.5px] text-foreground">{item.path}</span>
        {item.before === null && <span className="rounded bg-accent-soft px-1 text-[9.5px] text-accent-text">new</span>}
        <span className="ml-auto shrink-0 font-mono text-[10.5px]">
          <span className="text-success">+{added}</span> <span className="text-danger">−{removed}</span>
        </span>
        <ChevronDownIcon className={cn("size-3.5 shrink-0 text-subtle transition-transform", expanded && "rotate-180")} />
      </button>
      <p className="px-3 pb-2 text-[12px] leading-relaxed text-muted">{item.summary}</p>
      {expanded && (
        <div className="max-h-72 overflow-auto border-t border-border bg-background/60 py-1 font-mono text-[11px] leading-5">
          {lines ? (
            rows.map((row, i) =>
              row.kind === "gap" ? (
                <div key={i} className="px-3 text-faint">⋯ {row.hidden} unchanged {row.hidden === 1 ? "line" : "lines"}</div>
              ) : (
                <div
                  key={i}
                  className={cn(
                    "flex min-w-max whitespace-pre pr-3",
                    row.kind === "add" && "bg-success/[0.09] text-foreground",
                    row.kind === "del" && "bg-danger/[0.09] text-muted",
                    row.kind === "same" && "text-code-plain",
                  )}
                >
                  <span className="w-9 shrink-0 select-none pr-2 text-right text-faint">{row.kind === "del" ? row.oldNo : row.newNo}</span>
                  <span className={cn("w-4 shrink-0 select-none", row.kind === "add" ? "text-success" : row.kind === "del" ? "text-danger" : "text-faint")}>
                    {row.kind === "add" ? "+" : row.kind === "del" ? "−" : " "}
                  </span>
                  {row.text}
                </div>
              ),
            )
          ) : (
            <pre className="px-3 text-code-plain">{item.after}</pre>
          )}
        </div>
      )}
      <div className="flex items-center gap-1.5 border-t border-border px-2.5 py-2">
        {item.state === "pending" ? (
          <>
            <button type="button" onClick={onKeep} className="flex items-center gap-1 rounded-md bg-accent px-2.5 py-1 text-[11.5px] font-medium text-accent-foreground">
              <CheckIcon className="size-3" /> Keep
            </button>
            <button type="button" onClick={onDiscard} className="rounded-md border border-border-strong px-2.5 py-1 text-[11.5px] text-muted hover:text-foreground">
              Discard
            </button>
          </>
        ) : (
          <span className={cn("text-[11.5px]", item.state === "kept" ? "text-success" : "text-subtle")}>
            {item.state === "kept" ? "Kept and saved" : "Discarded"}
          </span>
        )}
      </div>
    </div>
  );
}

export function AgentPanel({ project }: { project: Project }) {
  const { toggle, active, open, agentSelection, clearAgentSelection, agentFocus } = useWorkbench();
  const writeFile = useProjects((s) => s.writeFile);
  const [messages, setMessages] = useState<Message[]>([]);
  const [value, setValue] = useState("");
  const [running, setRunning] = useState(false);
  const [needsKey, setNeedsKey] = useState(false);
  const [mention, setMention] = useState<{ query: string; start: number; index: number } | null>(null);
  const abort = useRef<AbortController | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  // Restore the project's conversation.
  useEffect(() => {
    let alive = true;
    agentApi
      .history(project.id)
      .then((history) => {
        if (!alive) return;
        setMessages(
          history.map((m) =>
            m.role === "user"
              ? { id: m.id, role: "user", text: m.parts.map((p) => (p.type === "text" ? p.text : "")).join("") }
              : {
                  id: m.id,
                  role: "agent",
                  text: m.parts.map((p) => (p.type === "text" ? p.text : "")).join(""),
                  reading: [],
                  // Past proposals were either applied or not; we don't know, so they show as settled.
                  proposals: m.parts.flatMap((p) => (p.type === "proposal" ? [{ ...p, state: "discarded" as const }] : [])),
                  status: m.status === "failed" ? "error" : "done",
                },
          ),
        );
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [project.id]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (agentFocus) input.current?.focus();
  }, [agentFocus]);

  const fileList = useMemo(() => Object.keys(project.files).filter((f) => !f.endsWith(".gitkeep")).sort(), [project.files]);
  const matches = useMemo(() => {
    if (!mention) return [];
    const q = mention.query.toLowerCase();
    return fileList.filter((f) => f.toLowerCase().includes(q)).slice(0, 8);
  }, [mention, fileList]);

  const updateAgent = (id: string, fn: (m: Extract<Message, { role: "agent" }>) => Extract<Message, { role: "agent" }>) =>
    setMessages((list) => list.map((m) => (m.id === id && m.role === "agent" ? fn(m) : m)));

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || running) return;
    const agentId = crypto.randomUUID();
    const selection = agentSelection;
    const shown = selection ? `${trimmed}\n\n(${selection.path}:${selection.startLine}-${selection.endLine})` : trimmed;
    setMessages((m) => [
      ...m,
      { id: crypto.randomUUID(), role: "user", text: shown },
      { id: agentId, role: "agent", text: "", reading: [], proposals: [], status: "streaming" },
    ]);
    setValue("");
    setMention(null);
    clearAgentSelection();
    setRunning(true);
    setNeedsKey(false);
    abort.current = new AbortController();
    try {
      await agentApi.run(
        project.id,
        {
          message: trimmed,
          activeFile: active ?? undefined,
          mentions: mentionsIn(trimmed, project.files),
          ...(selection ? { selection } : {}),
        },
        (event) => {
          if (event.type === "text") updateAgent(agentId, (m) => ({ ...m, text: m.text + event.delta }));
          else if (event.type === "tool") updateAgent(agentId, (m) => ({ ...m, reading: [...m.reading, event.path] }));
          else if (event.type === "proposal") updateAgent(agentId, (m) => ({ ...m, proposals: [...m.proposals, { ...event.proposal, state: "pending" }] }));
          else if (event.type === "error") updateAgent(agentId, (m) => ({ ...m, text: m.text + (m.text ? "\n\n" : "") + event.message, status: "error" }));
        },
        abort.current.signal,
      );
      updateAgent(agentId, (m) => ({ ...m, status: m.status === "error" ? "error" : "done" }));
    } catch (error) {
      const aborted = error instanceof DOMException && error.name === "AbortError";
      if (error instanceof ApiError && error.code === "agent_unavailable") setNeedsKey(true);
      updateAgent(agentId, (m) => ({
        ...m,
        status: aborted ? "done" : "error",
        text: aborted ? m.text || "Stopped." : error instanceof ApiError ? error.message : "The agent couldn't respond. Please try again.",
      }));
    } finally {
      setRunning(false);
      abort.current = null;
    }
  };

  const decide = (agentId: string, index: number, keep: boolean) => {
    updateAgent(agentId, (m) => {
      const item = m.proposals[index];
      if (keep && item.state === "pending") {
        writeFile(project.id, item.path, item.after);
        open(item.path);
      }
      return { ...m, proposals: m.proposals.map((p, i) => (i === index ? { ...p, state: keep ? "kept" : "discarded" } : p)) };
    });
  };

  const newConversation = async () => {
    if (running || !messages.length) return;
    if (!window.confirm("Start a new conversation? The current one will be removed.")) return;
    await agentApi.clear(project.id).catch(() => undefined);
    setMessages([]);
  };

  /** Tracks an `@query` being typed at the caret. */
  const onType = (text: string, caret: number) => {
    setValue(text);
    const before = text.slice(0, caret);
    const match = /(?:^|\s)@([\w./-]*)$/.exec(before);
    setMention(match ? { query: match[1], start: caret - match[1].length - 1, index: 0 } : null);
  };

  const pickMention = (path: string) => {
    if (!mention) return;
    const caret = mention.start + 1 + mention.query.length;
    const next = `${value.slice(0, mention.start)}@${path} ${value.slice(caret)}`;
    const position = mention.start + path.length + 2;
    setValue(next);
    setMention(null);
    requestAnimationFrame(() => {
      input.current?.setSelectionRange(position, position);
      input.current?.focus();
    });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (mention && matches.length) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        setMention({ ...mention, index: (mention.index + step + matches.length) % matches.length });
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        pickMention(matches[mention.index]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setMention(null);
        return;
      }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send(value);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void send(value);
  };

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-3 text-[12.5px]">
        <LogoMark className="size-4" />
        <span className="font-medium text-foreground">Agent</span>
        <button
          type="button"
          onClick={() => void newConversation()}
          disabled={running || !messages.length}
          aria-label="New conversation"
          title="New conversation"
          className="ml-auto flex size-6 items-center justify-center rounded-md text-subtle hover:bg-surface-3 hover:text-foreground disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <SquarePenIcon className="size-3.5" />
        </button>
        <button type="button" onClick={() => toggle("agentOpen")} aria-label="Close agent" className="flex size-6 items-center justify-center rounded-md text-subtle hover:bg-surface-3 hover:text-foreground">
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
                The agent reads your files and proposes changes. Nothing is saved until you keep it. Type @ to point it at a file.
              </p>
            </div>
            <div className="flex w-full flex-col gap-1.5">
              {suggestions.map((s) => (
                <button key={s} type="button" onClick={() => void send(s)} className="rounded-xl border border-border px-3 py-2 text-left text-[12.5px] text-muted transition-colors hover:border-accent-line hover:text-foreground">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="max-w-[92%] self-end whitespace-pre-wrap rounded-2xl rounded-br-md bg-surface-3 px-3 py-2 text-[12.5px] leading-relaxed text-foreground">
                  {m.text}
                </div>
              ) : (
                <div key={m.id} className="flex flex-col gap-2">
                  {m.reading.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {m.reading.map((path, i) => (
                        <span key={`${path}-${i}`} className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[10.5px] text-subtle">
                          read {path}
                        </span>
                      ))}
                    </div>
                  )}
                  {(m.text || m.status === "streaming") && (
                    <div className={cn("whitespace-pre-wrap text-[12.5px] leading-relaxed", m.status === "error" ? "text-danger" : "text-muted")}>
                      {m.text || <span className="shimmer-text">Thinking…</span>}
                    </div>
                  )}
                  {m.proposals.map((p, i) => (
                    <ProposalCard key={`${p.path}-${i}`} item={p} onKeep={() => decide(m.id, i, true)} onDiscard={() => decide(m.id, i, false)} />
                  ))}
                </div>
              ),
            )}
            {needsKey && (
              <Link href="/settings#models" className="self-start text-[12px] text-accent-text hover:underline">
                Add an Anthropic key in Settings
              </Link>
            )}
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="relative border-t border-border p-2.5">
        {mention && matches.length > 0 && (
          <ul role="listbox" aria-label="Files" className="absolute inset-x-2.5 bottom-full mb-1 overflow-hidden rounded-xl border border-border-strong bg-surface-2 py-1 shadow-elevated">
            {matches.map((path, i) => (
              <li key={path} role="option" aria-selected={i === mention.index}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pickMention(path);
                  }}
                  className={cn("flex w-full items-center gap-2 px-3 py-1.5 text-left font-mono text-[11.5px]", i === mention.index ? "bg-accent-soft text-foreground" : "text-muted")}
                >
                  <FileCode2Icon className="size-3 shrink-0" />
                  <span className="truncate">{path}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="rounded-xl border border-border-strong bg-surface-2/60 focus-within:border-accent-line">
          {agentSelection && (
            <div className="flex items-center gap-1.5 px-2.5 pt-2">
              <span className="inline-flex min-w-0 items-center gap-1 rounded-md bg-accent-soft px-1.5 py-0.5 font-mono text-[10.5px] text-accent-text">
                <TextSelectIcon className="size-2.5 shrink-0" />
                <span className="truncate">
                  {agentSelection.path}:{agentSelection.startLine}
                  {agentSelection.endLine !== agentSelection.startLine && `-${agentSelection.endLine}`}
                </span>
              </span>
              <button type="button" onClick={clearAgentSelection} aria-label="Remove selection" className="text-subtle hover:text-foreground">
                <XIcon className="size-3" />
              </button>
            </div>
          )}
          <textarea
            ref={input}
            value={value}
            onChange={(e) => onType(e.target.value, e.target.selectionStart)}
            onKeyDown={onKeyDown}
            onBlur={() => setMention(null)}
            rows={2}
            placeholder={agentSelection ? "What should change in this code?" : `Ask about ${project.name}…`}
            aria-label="Message the agent"
            className="w-full resize-none bg-transparent px-3 pt-2.5 text-[12.5px] text-foreground outline-none placeholder:text-faint"
          />
          <div className="flex items-center justify-between px-2 pb-2">
            {active ? (
              <span className="inline-flex max-w-[70%] items-center gap-1 truncate rounded-md bg-surface-3 px-1.5 py-0.5 font-mono text-[10.5px] text-muted">
                <AtSignIcon className="size-2.5 shrink-0" />
                <span className="truncate">{active}</span>
              </span>
            ) : (
              <span />
            )}
            {running ? (
              <button type="button" onClick={() => abort.current?.abort()} aria-label="Stop" className="flex size-7 items-center justify-center rounded-lg border border-border-strong text-muted hover:text-foreground">
                <SquareIcon className="size-3" />
              </button>
            ) : (
              <button type="submit" disabled={!value.trim()} aria-label="Send" className="flex size-7 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-opacity disabled:opacity-40">
                <ArrowUpIcon className="size-4" />
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
