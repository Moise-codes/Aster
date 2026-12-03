"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import {
  FileCode2Icon,
  HomeIcon,
  PaletteIcon,
  PanelBottomIcon,
  PanelLeftIcon,
  SearchIcon,
  Settings2Icon,
  XSquareIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { LogoMark } from "@/components/brand/logo";
import { Kbd } from "@/components/ui/badge";
import { editorThemes, type EditorThemeId } from "@/lib/editor-themes";
import { useWorkbench } from "@/features/workbench/store";
import { usePreferences } from "@/stores/preferences";
import type { OpenProject as Project } from "@/stores/projects";

const item =
  "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-muted aria-selected:bg-surface-3 aria-selected:text-foreground [&_svg]:size-4 [&_svg]:shrink-0";

export const mod = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";

function Shortcut({ keys }: { keys: string }) {
  return <Kbd className="ml-auto">{keys}</Kbd>;
}

export function CommandPalette({ project }: { project: Project }) {
  const router = useRouter();
  const wb = useWorkbench();
  const setPref = usePreferences((s) => s.set);
  const close = () => wb.setPalette(false);
  const runAndClose = (fn: () => void) => () => {
    fn();
    close();
  };
  const files = Object.keys(project.files).filter((f) => !f.endsWith(".gitkeep"));

  const commands: { group: string; items: { label: string; icon: ReactNode; keys?: string; run: () => void }[] }[] = [
    {
      group: "View",
      items: [
        { label: "Toggle sidebar", icon: <PanelLeftIcon />, keys: `${mod} B`, run: () => wb.toggle("sidebarOpen") },
        { label: "Toggle terminal", icon: <PanelBottomIcon />, keys: `${mod} J`, run: () => wb.toggle("panelOpen") },
        { label: "Toggle agent", icon: <LogoMark />, keys: `${mod} I`, run: () => wb.toggle("agentOpen") },
        { label: "Search in files", icon: <SearchIcon />, keys: `${mod} ⇧ F`, run: () => wb.setSideView("search") },
        { label: "Close all editors", icon: <XSquareIcon />, run: wb.closeAll },
      ],
    },
    {
      group: "Theme",
      items: (Object.entries(editorThemes) as [EditorThemeId, (typeof editorThemes)[EditorThemeId]][]).map(([id, t]) => ({
        label: `Theme: ${t.name}`,
        icon: <PaletteIcon />,
        run: () => setPref("editorTheme", id),
      })),
    },
    {
      group: "Go to",
      items: [
        { label: "Dashboard", icon: <HomeIcon />, run: () => router.push("/dashboard") },
        { label: "Settings", icon: <Settings2Icon />, run: () => router.push("/settings") },
      ],
    },
  ];

  return (
    <Dialog.Root open={wb.paletteOpen} onOpenChange={(open) => wb.setPalette(open)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/50 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-[14vh] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-elevated">
          <Dialog.Title className="sr-only">Command palette</Dialog.Title>
          <Dialog.Description className="sr-only">Search files and run commands</Dialog.Description>
          <Command loop label="Command palette">
            <div className="flex items-center gap-2 border-b border-border px-4">
              <SearchIcon className="size-4 text-subtle" />
              <Command.Input
                autoFocus
                placeholder={wb.paletteMode === "files" ? "Go to file…" : "Type a command or file name…"}
                className="h-12 flex-1 bg-transparent text-[14px] text-foreground outline-none placeholder:text-faint"
              />
            </div>
            <Command.List className="max-h-[50vh] overflow-y-auto p-2">
              <Command.Empty className="px-3 py-8 text-center text-sm text-subtle">No matches.</Command.Empty>
              <Command.Group heading="Files" className="[&_[cmdk-group-heading]]:text-eyebrow [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:text-faint">
                {files.map((f) => (
                  <Command.Item key={f} value={`file ${f}`} onSelect={runAndClose(() => wb.open(f))} className={item}>
                    <FileCode2Icon className="text-accent-text/80" />
                    <span className="font-mono text-[12.5px]">{f}</span>
                  </Command.Item>
                ))}
              </Command.Group>
              {wb.paletteMode === "commands" &&
                commands.map((g) => (
                  <Command.Group key={g.group} heading={g.group} className="[&_[cmdk-group-heading]]:text-eyebrow [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:text-faint">
                    {g.items.map((c) => (
                      <Command.Item key={c.label} value={c.label} onSelect={runAndClose(c.run)} className={item}>
                        {c.icon}
                        {c.label}
                        {c.keys && <Shortcut keys={c.keys} />}
                      </Command.Item>
                    ))}
                  </Command.Group>
                ))}
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
