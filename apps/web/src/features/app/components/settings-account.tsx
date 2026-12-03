"use client";

import { CheckIcon, KeyRoundIcon, LoaderIcon, MonitorIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/features/auth/components/password-input";
import { accountApi, ApiError, linkProvider, type ActiveSession, type LinkedAccount, type SocialProvider } from "@/lib/api";
import { timeAgo } from "@/lib/time";
import { cn } from "@/lib/utils";
import { useServerConfig } from "@/stores/config";
import { useSession } from "@/stores/session";

const message = (error: unknown, fallback: string) => (error instanceof ApiError ? error.message : fallback);

function Status({ text, kind }: { text: string; kind: "ok" | "error" }) {
  return <p role={kind === "error" ? "alert" : "status"} className={cn("text-[12.5px]", kind === "ok" ? "text-success" : "text-danger")}>{text}</p>;
}

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-border bg-surface p-4", className)}>{children}</div>;
}

/* ---------- AI models ---------- */

export function ModelKeySettings() {
  const [state, setState] = useState<{ set: boolean; hint: string | null; serverKey: boolean } | null>(null);
  const [key, setKey] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<{ text: string; kind: "ok" | "error" } | null>(null);

  useEffect(() => {
    accountApi.keys().then((r) => setState({ ...r.anthropic, serverKey: r.serverKey })).catch(() => setState({ set: false, hint: null, serverKey: false }));
  }, []);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setPending(true);
    setStatus(null);
    try {
      const result = await accountApi.saveAnthropicKey(key.trim());
      setState((s) => ({ serverKey: s?.serverKey ?? false, set: true, hint: result.hint }));
      setKey("");
      setStatus({ text: "Key saved. The agent uses it from your next message.", kind: "ok" });
    } catch (error) {
      setStatus({ text: message(error, "Couldn't save the key."), kind: "error" });
    } finally {
      setPending(false);
    }
  };

  const remove = async () => {
    await accountApi.removeAnthropicKey().catch(() => undefined);
    setState((s) => ({ serverKey: s?.serverKey ?? false, set: false, hint: null }));
    setStatus({ text: "Key removed.", kind: "ok" });
  };

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex items-start gap-3">
        <KeyRoundIcon className="mt-0.5 size-4 shrink-0 text-accent-text" />
        <div className="text-sm leading-relaxed text-muted">
          <p className="text-foreground">The agent runs on Claude Opus 5.5.</p>
          {state?.set
            ? `It uses your Anthropic key (${state.hint}).`
            : state?.serverKey
              ? "It uses this server's key. Add your own to have usage billed to your Anthropic account."
              : "This server has no shared key, so add your own Anthropic key to use the agent."}{" "}
          Keys are encrypted before they are stored and are never sent back to your browser.
        </div>
      </Card>
      <form onSubmit={save} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field label={state?.set ? "Replace key" : "Anthropic API key"} htmlFor="anthropic-key" className="flex-1">
          <Input id="anthropic-key" type="password" autoComplete="off" placeholder="sk-ant-…" value={key} onChange={(e) => setKey(e.target.value)} />
        </Field>
        <Button type="submit" variant="secondary" className="h-11" disabled={pending || !key.trim()}>
          {pending ? <LoaderIcon className="animate-spin" /> : "Save key"}
        </Button>
        {state?.set && (
          <Button type="button" variant="ghost" className="h-11" onClick={() => void remove()}>
            Remove
          </Button>
        )}
      </form>
      {status && <Status {...status} />}
    </div>
  );
}

/* ---------- Connected accounts ---------- */

const providerNames: Record<SocialProvider, string> = { github: "GitHub", google: "Google" };

export function ConnectedAccounts() {
  const config = useServerConfig();
  const [accounts, setAccounts] = useState<LinkedAccount[] | null>(null);
  const [status, setStatus] = useState<{ text: string; kind: "ok" | "error" } | null>(null);

  const load = () => accountApi.linkedAccounts().then(setAccounts).catch(() => setAccounts([]));
  useEffect(() => {
    void load();
  }, []);

  const providers = (Object.keys(providerNames) as SocialProvider[]).filter((p) => config?.providers[p]);
  if (!providers.length) return null;

  const unlink = async (provider: SocialProvider) => {
    setStatus(null);
    try {
      await accountApi.unlink(provider);
      await load();
    } catch (error) {
      setStatus({ text: message(error, "Couldn't disconnect. You need at least one way to sign in."), kind: "error" });
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[14px] text-foreground">Connected accounts</p>
      {providers.map((provider) => {
        const linked = accounts?.some((a) => a.providerId === provider);
        return (
          <Card key={provider} className="flex items-center justify-between gap-4 py-3">
            <div>
              <p className="text-[14px] text-foreground">{providerNames[provider]}</p>
              <p className="text-[12.5px] text-subtle">{linked ? "Connected. You can sign in with it." : "Not connected."}</p>
            </div>
            {accounts === null ? (
              <LoaderIcon className="size-4 animate-spin text-subtle" />
            ) : linked ? (
              <Button variant="ghost" onClick={() => void unlink(provider)}>Disconnect</Button>
            ) : (
              <Button variant="secondary" onClick={() => void linkProvider(provider, "/settings#account")}>Connect</Button>
            )}
          </Card>
        );
      })}
      {status && <Status {...status} />}
    </div>
  );
}

/* ---------- Password ---------- */

export function PasswordSettings() {
  const user = useSession((s) => s.user);
  const [accounts, setAccounts] = useState<LinkedAccount[] | null>(null);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<{ text: string; kind: "ok" | "error" } | null>(null);

  useEffect(() => {
    accountApi.linkedAccounts().then(setAccounts).catch(() => setAccounts([]));
  }, []);
  const hasPassword = accounts?.some((a) => a.providerId === "credential");

  const change = async (event: FormEvent) => {
    event.preventDefault();
    if (next.length < 8) return setStatus({ text: "Use at least 8 characters.", kind: "error" });
    setPending(true);
    setStatus(null);
    try {
      await accountApi.changePassword(current, next);
      setCurrent("");
      setNext("");
      setStatus({ text: "Password changed. Other devices were signed out.", kind: "ok" });
    } catch (error) {
      setStatus({ text: message(error, "Couldn't change the password."), kind: "error" });
    } finally {
      setPending(false);
    }
  };

  if (accounts === null) return null;

  if (!hasPassword) {
    return (
      <Card className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-[14px] text-foreground">Password</p>
          <p className="text-[12.5px] text-subtle">You sign in with a connected account. Set a password to also sign in with your email.</p>
        </div>
        <Button
          variant="secondary"
          onClick={async () => {
            if (!user) return;
            await accountApi.sendSetPasswordLink(user.email).catch(() => undefined);
            setStatus({ text: `We sent a link to ${user.email}.`, kind: "ok" });
          }}
        >
          Email me a link
        </Button>
        {status && <Status {...status} />}
      </Card>
    );
  }

  return (
    <form onSubmit={change} className="flex flex-col gap-3">
      <p className="text-[14px] text-foreground">Change password</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Current password" htmlFor="current-password">
          <PasswordInput id="current-password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        </Field>
        <Field label="New password" htmlFor="new-password" hint="At least 8 characters.">
          <PasswordInput id="new-password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        </Field>
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="secondary" disabled={pending || !current || !next}>
          {pending ? <LoaderIcon className="animate-spin" /> : "Change password"}
        </Button>
        {status && <Status {...status} />}
      </div>
    </form>
  );
}

/* ---------- Sessions ---------- */

function describeAgent(ua?: string | null) {
  if (!ua) return "Unknown device";
  if (/Electron/i.test(ua)) return "Umuhanga desktop app";
  const browser = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "macOS" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} on ${os}` : browser;
}

export function SessionSettings() {
  const [sessions, setSessions] = useState<ActiveSession[] | null>(null);
  const [status, setStatus] = useState<{ text: string; kind: "ok" | "error" } | null>(null);
  const load = () => accountApi.sessions().then(setSessions).catch(() => setSessions([]));
  useEffect(() => {
    void load();
  }, []);

  if (!sessions) return null;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-[14px] text-foreground">Signed-in devices</p>
        {sessions.length > 1 && (
          <Button
            variant="ghost"
            onClick={async () => {
              try {
                await accountApi.revokeOtherSessions();
                await load();
                setStatus({ text: "Signed out of every other device.", kind: "ok" });
              } catch (error) {
                setStatus({ text: message(error, "Couldn't sign out other devices."), kind: "error" });
              }
            }}
          >
            Sign out other devices
          </Button>
        )}
      </div>
      {sessions.map((s) => (
        <Card key={s.id} className="flex items-center gap-3 py-3">
          <MonitorIcon className="size-4 shrink-0 text-subtle" />
          <div className="min-w-0">
            <p className="truncate text-[13.5px] text-foreground">{describeAgent(s.userAgent)}</p>
            <p className="text-[12px] text-subtle">
              Signed in {timeAgo(Date.parse(s.createdAt))}
              {s.ipAddress ? ` · ${s.ipAddress}` : ""}
            </p>
          </div>
        </Card>
      ))}
      {status && <Status {...status} />}
    </div>
  );
}

/* ---------- Email verification ---------- */

export function EmailVerification() {
  const user = useSession((s) => s.user);
  const config = useServerConfig();
  const [sent, setSent] = useState(false);
  if (!user || user.emailVerified !== false || !config?.email) return null;
  return (
    <Card className="flex flex-col justify-between gap-3 border-accent-line bg-accent-soft sm:flex-row sm:items-center">
      <p className="text-[13.5px] text-foreground">Confirm {user.email} so we can reach you about your account.</p>
      <Button
        variant="secondary"
        disabled={sent}
        onClick={async () => {
          await accountApi.sendVerificationEmail(user.email).catch(() => undefined);
          setSent(true);
        }}
      >
        {sent ? <><CheckIcon /> Sent</> : "Send confirmation email"}
      </Button>
    </Card>
  );
}

/* ---------- Delete account ---------- */

export function DeleteAccount() {
  const router = useRouter();
  const setUser = useSession((s) => s.setUser);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const remove = async (event: FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      await accountApi.deleteAccount(password || undefined);
      setUser(null);
      router.push("/");
    } catch (err) {
      setError(message(err, "Couldn't delete the account."));
      setPending(false);
    }
  };

  return (
    <div className="rounded-2xl border border-danger/30 p-4">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[14px] text-foreground">Delete account</p>
          <p className="text-[12.5px] text-subtle">Permanently deletes your account, projects, files and conversations.</p>
        </div>
        {!open && (
          <Button variant="secondary" className="text-danger" onClick={() => setOpen(true)}>
            Delete account
          </Button>
        )}
      </div>
      {open && (
        <form onSubmit={remove} className="mt-4 flex flex-col gap-3">
          <Field label="Password" htmlFor="delete-password" hint="Leave empty if you only sign in with Google or GitHub.">
            <PasswordInput id="delete-password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Field label='Type "delete my account" to confirm' htmlFor="delete-confirm">
            <Input id="delete-confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
          {error && <Status text={error} kind="error" />}
          <div className="flex gap-2">
            <Button type="submit" disabled={pending || confirm.trim().toLowerCase() !== "delete my account"} className="bg-danger text-white shadow-none hover:bg-danger/90">
              {pending ? <LoaderIcon className="animate-spin" /> : "Delete permanently"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      )}
    </div>
  );
}
