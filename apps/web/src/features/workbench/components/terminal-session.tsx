"use client";

import "@xterm/xterm/css/xterm.css";

import type { FitAddon } from "@xterm/addon-fit";
import type { Terminal } from "@xterm/xterm";
import { RotateCcwIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { runtimeApi } from "@/lib/api";
import { usePreferences } from "@/stores/preferences";

type ServerMessage =
  | { type: "ready" }
  | { type: "output"; data: string }
  | { type: "exit"; code: number }
  | { type: "error"; message: string }
  | { type: "port"; port: number }
  | { type: "files"; changes: Record<string, string | null> };

/** Turns a CSS variable (oklch in our tokens) into an rgb() string xterm can use. */
function cssColor(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!value) return fallback;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d");
  if (!ctx) return fallback;
  ctx.fillStyle = fallback;
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

function themeFromTokens() {
  return {
    background: cssColor("--surface", "#16140f"),
    foreground: cssColor("--code-plain", "#d9d4c7"),
    cursor: cssColor("--accent", "#e8b931"),
    cursorAccent: cssColor("--surface", "#16140f"),
    selectionBackground: cssColor("--accent-soft", "#3a3120"),
  };
}

export function TerminalSession({
  projectId,
  visible,
  onPort,
  onFiles,
  onExit,
}: {
  projectId: string;
  visible: boolean;
  onPort: (port: number) => void;
  onFiles: (changes: Record<string, string | null>) => void;
  onExit: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const term = useRef<Terminal | null>(null);
  const fit = useRef<FitAddon | null>(null);
  const socket = useRef<WebSocket | null>(null);
  const callbacks = useRef({ onPort, onFiles, onExit });
  const [state, setState] = useState<"connecting" | "open" | "closed">("connecting");
  const [attempt, setAttempt] = useState(0);
  const fontSize = usePreferences((s) => s.fontSize);

  useEffect(() => {
    callbacks.current = { onPort, onFiles, onExit };
  });

  // Create the terminal once, then (re)connect it whenever `attempt` changes.
  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const [{ Terminal }, { FitAddon }, { WebLinksAddon }] = await Promise.all([
        import("@xterm/xterm"),
        import("@xterm/addon-fit"),
        import("@xterm/addon-web-links"),
      ]);
      if (disposed || !host.current) return;

      if (!term.current) {
        const t = new Terminal({
          fontFamily: getComputedStyle(document.documentElement).getPropertyValue("--font-mono") || "monospace",
          fontSize: Math.max(11, fontSize - 1),
          lineHeight: 1.25,
          cursorBlink: true,
          scrollback: 5000,
          allowProposedApi: false,
          theme: themeFromTokens(),
        });
        const f = new FitAddon();
        t.loadAddon(f);
        t.loadAddon(new WebLinksAddon());
        t.open(host.current);
        f.fit();
        term.current = t;
        fit.current = f;
      }
      const t = term.current;
      setState("connecting");

      let url: string;
      try {
        url = await runtimeApi.terminalUrl(projectId);
      } catch (error) {
        t.writeln(`\r\n\x1b[31m${error instanceof Error ? error.message : "Couldn't open a terminal."}\x1b[0m`);
        setState("closed");
        return;
      }
      if (disposed) return;
      const full = new URL(url);
      full.searchParams.set("cols", String(t.cols));
      full.searchParams.set("rows", String(t.rows));
      const ws = new WebSocket(full);
      socket.current = ws;

      const input = t.onData((data: string) => ws.readyState === WebSocket.OPEN && ws.send(JSON.stringify({ type: "input", data })));
      const resize = t.onResize(({ cols, rows }: { cols: number; rows: number }) => ws.readyState === WebSocket.OPEN && ws.send(JSON.stringify({ type: "resize", cols, rows })));

      ws.onmessage = (event) => {
        const message = JSON.parse(String(event.data)) as ServerMessage;
        if (message.type === "output") t.write(message.data);
        else if (message.type === "ready") {
          setState("open");
          t.focus();
        } else if (message.type === "port") callbacks.current.onPort(message.port);
        else if (message.type === "files") callbacks.current.onFiles(message.changes);
        else if (message.type === "error") t.writeln(`\r\n\x1b[31m${message.message}\x1b[0m`);
        else if (message.type === "exit") {
          t.writeln(`\r\n\x1b[2m[process exited with code ${message.code}]\x1b[0m`);
          callbacks.current.onExit();
        }
      };
      ws.onclose = () => {
        if (!disposed) setState("closed");
      };

      cleanup = () => {
        input.dispose();
        resize.dispose();
        ws.onclose = null;
        ws.close();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- font size is applied separately
  }, [projectId, attempt]);

  // Dispose the terminal itself only when the component goes away.
  useEffect(
    () => () => {
      term.current?.dispose();
      term.current = null;
    },
    [],
  );

  useEffect(() => {
    if (term.current) {
      term.current.options.fontSize = Math.max(11, fontSize - 1);
      fit.current?.fit();
    }
  }, [fontSize]);

  // Keep the grid matched to the panel size.
  useEffect(() => {
    if (!host.current) return;
    const observer = new ResizeObserver(() => {
      if (visible) fit.current?.fit();
    });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (visible) {
      requestAnimationFrame(() => {
        fit.current?.fit();
        term.current?.focus();
      });
    }
  }, [visible]);

  return (
    <div className="relative h-full" hidden={!visible}>
      <div ref={host} className="h-full px-3 py-2" />
      {state === "closed" && (
        <button
          type="button"
          onClick={() => setAttempt((n) => n + 1)}
          className="absolute bottom-3 right-4 flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface-2 px-2.5 py-1.5 text-[12px] text-muted hover:text-foreground"
        >
          <RotateCcwIcon className="size-3.5" /> Reconnect
        </button>
      )}
      {state === "connecting" && <span className="absolute right-4 top-2 text-[11px] text-subtle">Connecting…</span>}
    </div>
  );
}
