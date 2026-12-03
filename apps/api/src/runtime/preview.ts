/**
 * The preview server runs on its own origin (PREVIEW_ORIGIN), separate from the
 * app, so code in a previewed project can never read the app's pages or tokens.
 *
 * Opening a preview goes through /__umuhanga/open?ticket=..., which stores the
 * signed ticket in a cookie and redirects to "/". Every later request (including
 * WebSocket upgrades for hot reload) is proxied to the dev server named in that
 * ticket, or, when the ticket names no port, served straight from the
 * project's files, which is enough for static sites.
 */
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import net from "node:net";
import path from "node:path";
import type { Duplex } from "node:stream";

import { env } from "../env";
import { verifyTicket } from "../lib/crypto";
import { log } from "../lib/logger";
import { containerAddress } from "./sandbox";
import { getWorkspace } from "./workspace";

export type PreviewTicket = { k: "preview"; p: string; u: string; port: number };

const COOKIE = "umuhanga_preview";
const OPEN_PATH = "/__umuhanga/open";
/** Ports that belong to Umuhanga itself; previews may not reach them. */
const reserved = new Set([env.API_PORT, env.PREVIEW_PORT, 5432, 6379]);

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".webp": "image/webp", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8",
  ".woff2": "font/woff2", ".woff": "font/woff", ".wasm": "application/wasm", ".xml": "application/xml",
};

function readCookie(header: string | undefined, name: string) {
  for (const part of header?.split(";") ?? []) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

/** Drops Umuhanga's own cookies so a previewed app never receives someone's session. */
function strippedCookies(header: string | undefined) {
  const kept = (header ?? "")
    .split(";")
    .map((p) => p.trim())
    .filter((p) => p && !p.startsWith("umuhanga") && !p.startsWith("__Secure-umuhanga"));
  return kept.length ? kept.join("; ") : undefined;
}

function deny(res: ServerResponse, status: number, message: string) {
  res.writeHead(status, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  res.end(`<!doctype html><meta charset="utf-8"><title>Preview</title>
<body style="font-family:system-ui,sans-serif;background:#141210;color:#d9d4c7;display:grid;place-items:center;height:100vh;margin:0">
<div style="max-width:420px;text-align:center"><p style="font-size:15px">${message}</p></div></body>`);
}

async function targetHost(projectId: string) {
  if (env.RUNTIME_MODE === "docker") return containerAddress(projectId);
  return "127.0.0.1";
}

async function serveStatic(ticket: PreviewTicket, req: IncomingMessage, res: ServerResponse) {
  const workspace = await getWorkspace(ticket.p);
  const release = workspace.retain();
  res.on("close", release);
  const urlPath = decodeURIComponent(new URL(req.url ?? "/", "http://preview").pathname);
  let file = path.resolve(workspace.dir, "." + urlPath);
  if (file !== workspace.dir && !file.startsWith(workspace.dir + path.sep)) return deny(res, 403, "That path is outside the project.");
  let info = await stat(file).catch(() => null);
  if (info?.isDirectory()) {
    file = path.join(file, "index.html");
    info = await stat(file).catch(() => null);
  }
  if (!info?.isFile()) return deny(res, 404, `Nothing at ${urlPath}. Add an index.html, or start a dev server and preview its port.`);
  res.writeHead(200, {
    "content-type": types[path.extname(file).toLowerCase()] ?? "application/octet-stream",
    "content-length": info.size,
    "cache-control": "no-store",
  });
  createReadStream(file).pipe(res);
}

function proxy(host: string, port: number, req: IncomingMessage, res: ServerResponse) {
  const headers = { ...req.headers, host: `localhost:${port}`, cookie: strippedCookies(req.headers.cookie) };
  if (!headers.cookie) delete headers.cookie;
  const upstream = http.request({ host, port, method: req.method, path: req.url, headers }, (up) => {
    res.writeHead(up.statusCode ?? 502, up.headers);
    up.pipe(res);
  });
  upstream.on("error", () => {
    if (!res.headersSent) deny(res, 502, `Nothing is answering on port ${port} yet. Start your dev server in the terminal, then reload.`);
    else res.destroy();
  });
  req.pipe(upstream);
}

function ticketFrom(req: IncomingMessage) {
  return verifyTicket<PreviewTicket>(readCookie(req.headers.cookie, COOKIE));
}

async function handle(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? "/", env.PREVIEW_ORIGIN);

  if (url.pathname === OPEN_PATH) {
    const raw = url.searchParams.get("ticket");
    const ticket = verifyTicket<PreviewTicket>(raw);
    if (!ticket || ticket.k !== "preview") return deny(res, 401, "This preview link has expired. Open the preview again from the editor.");
    const secure = env.PREVIEW_ORIGIN.startsWith("https:");
    // Only same-origin paths, so the link can't bounce visitors elsewhere.
    const next = url.searchParams.get("path") ?? "/";
    const location = next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
    res.writeHead(302, {
      location,
      "set-cookie": `${COOKIE}=${encodeURIComponent(raw!)}; Path=/; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}; Max-Age=43200`,
      "cache-control": "no-store",
    });
    return res.end();
  }

  const ticket = ticketFrom(req);
  if (!ticket || ticket.k !== "preview") return deny(res, 401, "Open this preview from the editor to see it.");
  if (!ticket.port) return serveStatic(ticket, req, res);
  if (reserved.has(ticket.port)) return deny(res, 403, "That port can't be previewed.");
  const host = await targetHost(ticket.p);
  if (!host) return deny(res, 502, "The project's runtime isn't running. Open a terminal to start it.");
  proxy(host, ticket.port, req, res);
}

/** Hot reload in Vite, Next.js and others uses WebSockets; pass them through too. */
async function handleUpgrade(req: IncomingMessage, socket: Duplex, head: Buffer) {
  const ticket = ticketFrom(req);
  if (!ticket || !ticket.port || reserved.has(ticket.port)) return socket.destroy();
  const host = await targetHost(ticket.p);
  if (!host) return socket.destroy();
  const upstream = net.connect(ticket.port, host, () => {
    const headers = { ...req.headers, host: `localhost:${ticket.port}`, cookie: strippedCookies(req.headers.cookie) };
    const lines = [`${req.method} ${req.url} HTTP/1.1`];
    for (const [key, value] of Object.entries(headers)) {
      if (value === undefined) continue;
      for (const v of Array.isArray(value) ? value : [value]) lines.push(`${key}: ${v}`);
    }
    upstream.write(lines.join("\r\n") + "\r\n\r\n");
    if (head.length) upstream.write(head);
    upstream.pipe(socket).pipe(upstream);
  });
  upstream.on("error", () => socket.destroy());
  socket.on("error", () => upstream.destroy());
}

export function startPreviewServer() {
  const server = http.createServer((req, res) => {
    handle(req, res).catch((error) => {
      log.error("preview failed", { error: String(error) });
      if (!res.headersSent) deny(res, 500, "The preview ran into a problem.");
      else res.destroy();
    });
  });
  server.on("upgrade", (req, socket, head) => void handleUpgrade(req, socket, head).catch(() => socket.destroy()));
  server.listen(env.PREVIEW_PORT, () => log.info(`Preview server listening on ${env.PREVIEW_ORIGIN}`));
  return server;
}
