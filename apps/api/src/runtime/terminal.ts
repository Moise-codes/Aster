import type { UpgradeWebSocket, WSContext } from "hono/ws";

import { verifyTicket } from "../lib/crypto";
import { log } from "../lib/logger";
import { detectPort, startShell, type Shell } from "./sandbox";
import { getWorkspace } from "./workspace";

export type TerminalTicket = { k: "term"; p: string; u: string };

/** Messages from the browser. */
type ClientMessage = { type: "input"; data: string } | { type: "resize"; cols: number; rows: number };

const MAX_PER_PROJECT = 8;
const perProject = new Map<string, number>();

/**
 * One socket is one shell. The ticket, signed by the API a moment earlier for a
 * signed-in owner of the project, is the only credential the socket accepts.
 */
export function terminalHandler(upgradeWebSocket: UpgradeWebSocket) {
  return upgradeWebSocket((c) => {
    const ticket = verifyTicket<TerminalTicket>(c.req.query("ticket"));
    const size = { cols: Number(c.req.query("cols")) || 100, rows: Number(c.req.query("rows")) || 30 };
    let shell: Shell | null = null;
    let release: (() => void) | null = null;
    let unsubscribe: (() => void) | null = null;
    let closed = false;
    let counted = false;
    const queued: string[] = [];

    const send = (ws: WSContext, message: unknown) => {
      if (!closed) ws.send(JSON.stringify(message));
    };

    return {
      async onOpen(_event, ws) {
        if (!ticket || ticket.k !== "term") {
          send(ws, { type: "error", message: "This terminal link has expired. Reopen the terminal." });
          ws.close(4401, "unauthorized");
          return;
        }
        const count = perProject.get(ticket.p) ?? 0;
        if (count >= MAX_PER_PROJECT) {
          send(ws, { type: "error", message: `A project can have up to ${MAX_PER_PROJECT} terminals open.` });
          ws.close(4429, "too many terminals");
          return;
        }
        perProject.set(ticket.p, count + 1);
        counted = true;
        try {
          const workspace = await getWorkspace(ticket.p);
          // The socket may have closed while the workspace was being written.
          if (closed) return;
          release = workspace.retain();
          unsubscribe = workspace.subscribe((changes) => send(ws, { type: "files", changes }));
          shell = await startShell(ticket.p, size);
          if (closed) return shell.kill();
          let reported: number | null = null;
          shell.onData((data) => {
            send(ws, { type: "output", data });
            const port = detectPort(data);
            if (port && port !== reported) {
              reported = port;
              send(ws, { type: "port", port });
            }
          });
          shell.onExit((code) => {
            send(ws, { type: "exit", code });
            ws.close(1000, "shell exited");
          });
          for (const data of queued.splice(0)) shell.write(data);
          send(ws, { type: "ready" });
        } catch (error) {
          log.error("terminal failed to start", { projectId: ticket.p, error: String(error) });
          send(ws, { type: "error", message: "The terminal couldn't start on the server." });
          ws.close(1011, "start failed");
        }
      },

      onMessage(event) {
        let message: ClientMessage;
        try {
          message = JSON.parse(String(event.data));
        } catch {
          return;
        }
        if (message.type === "input" && typeof message.data === "string") {
          if (shell) shell.write(message.data);
          else queued.push(message.data);
        } else if (message.type === "resize") {
          shell?.resize(Math.floor(message.cols), Math.floor(message.rows));
        }
      },

      onClose() {
        if (closed) return;
        closed = true;
        shell?.kill();
        unsubscribe?.();
        release?.();
        if (ticket && counted) perProject.set(ticket.p, Math.max(0, (perProject.get(ticket.p) ?? 1) - 1));
      },
    };
  });
}
