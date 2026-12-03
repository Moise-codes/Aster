"use client";

import { CheckIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import {
  ConnectedAccounts,
  DeleteAccount,
  EmailVerification,
  ModelKeySettings,
  PasswordSettings,
  SessionSettings,
} from "@/features/app/components/settings-account";
import { editorThemes, type EditorThemeId } from "@/lib/editor-themes";
import { updateName } from "@/lib/api";
import { cn } from "@/lib/utils";
import { usePreferences } from "@/stores/preferences";
import { useSession } from "@/stores/session";

const sections = [
  { id: "appearance", label: "Appearance" },
  { id: "editor", label: "Editor" },
  { id: "layout", label: "Layout" },
  { id: "keymap", label: "Keymap" },
  { id: "models", label: "AI models" },
  { id: "account", label: "Account" },
  { id: "security", label: "Security" },
];

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8 border-t border-border py-10 first:border-t-0 first:pt-0">
      <h2 className="text-lg font-medium tracking-tight text-foreground">{title}</h2>
      <p className="mt-1 text-sm text-muted">{description}</p>
      <div className="mt-6 flex flex-col gap-1">{children}</div>
    </section>
  );
}

function Row({ label, hint, control }: { label: string; hint?: string; control: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 rounded-xl px-1 py-3">
      <div>
        <p className="text-[14px] text-foreground">{label}</p>
        {hint && <p className="mt-0.5 text-[12.5px] text-subtle">{hint}</p>}
      </div>
      {control}
    </div>
  );
}

function Segmented<T extends string | number>({ value, options, onChange, label }: { value: T; options: { value: T; label: string; disabled?: boolean }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex shrink-0 rounded-xl border border-border bg-surface p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          role="radio"
          aria-checked={value === o.value}
          disabled={o.disabled}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-50",
            value === o.value ? "bg-surface-3 text-foreground" : "text-muted hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SettingsView() {
  const prefs = usePreferences();
  const { user, setUser } = useSession();
  const [name, setName] = useState(user?.name ?? "");
  const [saved, setSaved] = useState(false);

  return (
    <div className="mx-auto grid w-full max-w-[1000px] gap-10 px-4 py-8 sm:px-8 sm:py-12 lg:grid-cols-[180px_1fr]">
      <div>
        <h1 className="text-title text-3xl text-foreground">Settings</h1>
        <nav aria-label="Settings sections" className="mt-6 hidden flex-col gap-0.5 lg:flex">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="rounded-lg px-2.5 py-1.5 text-[13.5px] text-muted hover:bg-surface-2 hover:text-foreground">
              {s.label}
            </a>
          ))}
        </nav>
      </div>

      <div>
        <Section id="appearance" title="Appearance" description="How Umuhanga looks across the app and the editor.">
          <Row label="Interface theme" hint="Applies to the whole app." control={<ThemeToggle />} />
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(Object.entries(editorThemes) as [EditorThemeId, (typeof editorThemes)[EditorThemeId]][]).map(([id, theme]) => {
              const v = { ...editorThemes.dark.vars, ...theme.vars } as Record<string, string>;
              const active = prefs.editorTheme === id;
              return (
                <button
                  key={id}
                  onClick={() => prefs.set("editorTheme", id)}
                  aria-pressed={active}
                  className={cn("relative flex flex-col gap-2 rounded-2xl border p-2.5 text-left transition-colors", active ? "border-accent-line bg-accent-soft" : "border-border hover:border-border-strong")}
                >
                  <span className="flex h-14 flex-col justify-center gap-1.5 rounded-lg p-2.5" style={{ background: v["--background"] ?? "var(--background)" }}>
                    {[["--code-keyword", "40%"], ["--code-string", "70%"], ["--code-fn", "55%"]].map(([c, w]) => (
                      <span key={c} className="h-1.5 rounded-full" style={{ width: w, background: v[c] ?? `var(${c})` }} />
                    ))}
                  </span>
                  <span className="text-[13px] text-foreground">{theme.name}</span>
                  <span className="-mt-1.5 text-[11.5px] text-subtle">{theme.note}</span>
                  {active && <CheckIcon className="absolute right-3 top-3 size-4 text-accent-text" />}
                </button>
              );
            })}
          </div>
        </Section>

        <Section id="editor" title="Editor" description="Typing and reading code.">
          <Row
            label="Font size"
            hint={`${prefs.fontSize}px`}
            control={<input type="range" min={11} max={20} value={prefs.fontSize} onChange={(e) => prefs.set("fontSize", Number(e.target.value))} className="w-40 accent-[var(--accent)]" aria-label="Font size" />}
          />
          <Row label="Tab size" control={<Segmented label="Tab size" value={prefs.tabSize} onChange={(v) => prefs.set("tabSize", v)} options={[{ value: 2, label: "2" }, { value: 4, label: "4" }]} />} />
          <Row label="Word wrap" hint="Wrap long lines to the editor width." control={<Switch checked={prefs.wordWrap} onCheckedChange={(v) => prefs.set("wordWrap", v)} aria-label="Word wrap" />} />
          <Row label="Line numbers" control={<Switch checked={prefs.lineNumbers} onCheckedChange={(v) => prefs.set("lineNumbers", v)} aria-label="Line numbers" />} />
        </Section>

        <Section id="layout" title="Layout" description="Where panels live in the workbench.">
          <Row label="Sidebar position" control={<Segmented label="Sidebar position" value={prefs.sidebarSide} onChange={(v) => prefs.set("sidebarSide", v)} options={[{ value: "left", label: "Left" }, { value: "right", label: "Right" }]} />} />
          <Row label="Agent panel" hint="Show the agent beside the editor." control={<Switch checked={prefs.agentDocked} onCheckedChange={(v) => prefs.set("agentDocked", v)} aria-label="Agent panel" />} />
        </Section>

        <Section id="keymap" title="Keymap" description="Keyboard shortcuts you already know.">
          <Row
            label="Shortcuts"
            hint="Vim adds normal, insert and visual modes to the editor."
            control={<Segmented label="Keymap" value={prefs.keymap} onChange={(v) => prefs.set("keymap", v)} options={[{ value: "vscode", label: "VS Code" }, { value: "vim", label: "Vim" }]} />}
          />
        </Section>

        <Section id="models" title="AI models" description="The model behind the agent, and whose key pays for it.">
          <ModelKeySettings />
        </Section>

        <Section id="account" title="Account" description="Your profile and the accounts you sign in with.">
          <EmailVerification />
          <form
            className="flex flex-col gap-4 sm:flex-row sm:items-end"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!user || !name.trim()) return;
              await updateName(name.trim());
              setUser({ ...user, name: name.trim() });
              setSaved(true);
              setTimeout(() => setSaved(false), 1800);
            }}
          >
            <Field label="Display name" htmlFor="display-name" className="flex-1">
              <Input id="display-name" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Email" htmlFor="account-email" className="flex-1">
              <Input id="account-email" value={user?.email ?? ""} disabled />
            </Field>
            <Button type="submit" variant="secondary" className="h-11">
              {saved ? <><CheckIcon /> Saved</> : "Save"}
            </Button>
          </form>
          <div className="mt-6">
            <ConnectedAccounts />
          </div>
        </Section>

        <Section id="security" title="Security" description="Your password, where you're signed in, and your data.">
          <PasswordSettings />
          <div className="mt-6">
            <SessionSettings />
          </div>
          <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-border p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-[14px] text-foreground">Reset preferences</p>
              <p className="text-[12.5px] text-subtle">Restore editor and layout defaults on this device.</p>
            </div>
            <Button variant="secondary" onClick={prefs.reset}>Reset</Button>
          </div>
          <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-border p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-[14px] text-foreground">Export your data</p>
              <p className="text-[12.5px] text-subtle">Your profile, projects, files and agent conversations as one JSON file.</p>
            </div>
            <Button asChild variant="secondary">
              <a href="/api/v1/account/export" download>Download export</a>
            </Button>
          </div>
          <div className="mt-4">
            <DeleteAccount />
          </div>
        </Section>
      </div>
    </div>
  );
}
