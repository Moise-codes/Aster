/**
 * Starts interactive shells for a project.
 *
 * - local:  the shell runs on this machine as the API's user. Fine for development
 *           and single-user self-hosting; refused in production unless explicitly allowed.
 * - docker: each project gets its own container with CPU, memory and process limits,
 *           and shells are `docker exec` sessions inside it.
 */
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";

import { env } from "../env";
import { log } from "../lib/logger";
import { onWorkspaceClose, workspaceDir } from "./workspace";

const exec = promisify(execFile);

export type Shell = {
  write: (data: string) => void;
  resize: (cols: number, rows: number) => void;
  kill: () => void;
  onData: (fn: (data: string) => void) => void;
  onExit: (fn: (code: number) => void) => void;
};

/** The part of node-pty we use. node-pty is optional: it needs a C++ toolchain to install. */
type PtyProcess = {
  write: (data: string) => void;
  resize: (cols: number, rows: number) => void;
  kill: () => void;
  onData: (fn: (data: string) => void) => unknown;
  onExit: (fn: (e: { exitCode: number }) => void) => unknown;
};
type PtyModule = {
  spawn: (file: string, args: string[], options: { name: string; cols: number; rows: number; cwd: string; env: Record<string, string> }) => PtyProcess;
};
let ptyModule: PtyModule | null | undefined;
async function loadPty() {
  if (ptyModule !== undefined) return ptyModule;
  try {
    // A variable specifier keeps bundlers and the type checker from requiring the package.
    const name = "node-pty";
    const mod = (await import(name)) as PtyModule & { default?: PtyModule };
    // node-pty is CommonJS; depending on the loader, its exports arrive directly or under `default`.
    ptyModule = typeof mod.spawn === "function" ? mod : (mod.default ?? null);
  } catch (error) {
    log.warn("node-pty unavailable, terminals fall back to `script` (no resize)", { error: String(error) });
    ptyModule = null;
  }
  return ptyModule;
}

/** Only harmless variables reach user processes; the API's secrets never do. */
function cleanEnv(): Record<string, string> {
  const pass = ["PATH", "HOME", "USER", "LOGNAME", "LANG", "LC_ALL", "TZ", "SHELL", "NVM_DIR", "PYENV_ROOT"];
  const out: Record<string, string> = { TERM: "xterm-256color", COLORTERM: "truecolor", FORCE_COLOR: "1" };
  for (const key of pass) if (process.env[key]) out[key] = process.env[key]!;
  return out;
}

async function spawnShell(command: string, args: string[], cwd: string, cols: number, rows: number): Promise<Shell> {
  const pty = await loadPty();
  if (pty) {
    const proc = pty.spawn(command, args, { name: "xterm-256color", cols, rows, cwd, env: cleanEnv() });
    return {
      write: (data) => proc.write(data),
      resize: (c, r) => {
        try {
          proc.resize(Math.max(2, c), Math.max(2, r));
        } catch {
          /* the process may already be gone */
        }
      },
      kill: () => {
        try {
          proc.kill();
        } catch {
          /* already exited */
        }
      },
      onData: (fn) => void proc.onData(fn),
      onExit: (fn) => void proc.onExit(({ exitCode }) => fn(exitCode)),
    };
  }

  // Fallback: util-linux `script` allocates a pseudo-terminal without a native module.
  const line = [command, ...args].map((a) => `'${a.replace(/'/g, `'\\''`)}'`).join(" ");
  const proc = spawn("script", ["-qfc", line, "/dev/null"], { cwd, env: { ...cleanEnv(), COLUMNS: String(cols), LINES: String(rows) } });
  return {
    write: (data) => proc.stdin.write(data),
    resize: () => undefined,
    kill: () => proc.kill("SIGHUP"),
    onData: (fn) => {
      proc.stdout.on("data", (b: Buffer) => fn(b.toString("utf8")));
      proc.stderr.on("data", (b: Buffer) => fn(b.toString("utf8")));
    },
    onExit: (fn) => void proc.on("exit", (code) => fn(code ?? 0)),
  };
}

/* ---------- Docker ---------- */

const containerName = (projectId: string) => `umuhanga-${projectId}`;
const starting = new Map<string, Promise<void>>();

async function ensureContainer(projectId: string) {
  const name = containerName(projectId);
  const running = await exec("docker", ["inspect", "-f", "{{.State.Running}}", name]).then((r) => r.stdout.trim() === "true").catch(() => false);
  if (running) return;
  let pending = starting.get(projectId);
  if (!pending) {
    pending = (async () => {
      await exec("docker", ["rm", "-f", name]).catch(() => undefined);
      await exec("docker", [
        "run", "-d", "--init", "--name", name,
        "--label", "umuhanga.project=" + projectId,
        "--memory", "2g", "--cpus", "2", "--pids-limit", "512",
        "--security-opt", "no-new-privileges",
        // Same user as the API, so files created in the container stay writable by the sync.
        "--user", `${process.getuid?.() ?? 1000}:${process.getgid?.() ?? 1000}`, "-e", "HOME=/tmp",
        "-v", `${workspaceDir(projectId)}:/workspace`, "-w", "/workspace",
        env.RUNTIME_IMAGE, "sleep", "infinity",
      ]);
    })().finally(() => starting.delete(projectId));
    starting.set(projectId, pending);
  }
  await pending;
}

/** The container's address on the Docker network, used by the preview proxy. */
export async function containerAddress(projectId: string) {
  const { stdout } = await exec("docker", ["inspect", "-f", "{{range .NetworkSettings.Networks}}{{.IPAddress}} {{end}}", containerName(projectId)]);
  return stdout.trim().split(/\s+/)[0] || null;
}

if (env.RUNTIME_MODE === "docker") {
  // Containers stop with their workspace, so idle projects don't hold resources.
  onWorkspaceClose(async (projectId) => {
    await exec("docker", ["rm", "-f", containerName(projectId)]).catch(() => undefined);
  });
}

/* ---------- Public ---------- */

export async function startShell(projectId: string, size: { cols: number; rows: number }): Promise<Shell> {
  const cols = Math.min(Math.max(size.cols, 20), 500);
  const rows = Math.min(Math.max(size.rows, 5), 200);
  if (env.RUNTIME_MODE === "docker") {
    await ensureContainer(projectId);
    return spawnShell("docker", ["exec", "-it", "-e", "TERM=xterm-256color", "-w", "/workspace", containerName(projectId), env.RUNTIME_SHELL, "-l"], workspaceDir(projectId), cols, rows);
  }
  return spawnShell(env.RUNTIME_SHELL, ["-l"], workspaceDir(projectId), cols, rows);
}

/** Dev servers print their address when they start; the preview uses it to suggest a port. */
export function detectPort(output: string): number | null {
  // Strip ANSI colour codes first: many dev servers colour the URL.
  // eslint-disable-next-line no-control-regex
  const plain = output.replace(/\x1b\[[0-9;]*m/g, "");
  const match = /(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::\]):(\d{2,5})/.exec(plain);
  const port = match ? Number(match[1]) : NaN;
  return port >= 1024 && port <= 65535 ? port : null;
}
