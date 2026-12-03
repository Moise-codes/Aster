"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { CheckIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { templates, type TemplateId } from "@/features/projects/templates";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useProjects } from "@/stores/projects";

const slug = (value: string) =>
  value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);

export function NewProjectDialog({ children }: { children: ReactNode }) {
  const router = useRouter();
  const create = useProjects((s) => s.create);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [template, setTemplate] = useState<TemplateId>("nextjs");
  const [error, setError] = useState("");

  const [pending, setPending] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const clean = slug(name);
    if (!clean) {
      setError("Give your project a name (letters, numbers and dashes).");
      return;
    }
    setPending(true);
    try {
      const project = await create(clean, template);
      setOpen(false);
      router.push(`/projects/${project.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't create the project. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setName("");
          setError("");
          setTemplate("nextjs");
        }
      }}
    >
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-border-strong bg-surface p-6 shadow-elevated">
          <div className="flex items-start justify-between">
            <div>
              <Dialog.Title className="text-xl font-medium tracking-tight text-foreground">New project</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted">Pick a starting point. You can change everything later.</Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close"><XIcon /></Button>
            </Dialog.Close>
          </div>
          <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-5">
            <Field label="Project name" htmlFor="project-name" error={error} hint={name ? `Will be created as “${slug(name) || "…"}”` : undefined}>
              <Input id="project-name" autoFocus placeholder="my-next-idea" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? "project-name-error" : undefined} />
            </Field>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-[13px] font-medium text-foreground">Template</legend>
              <div className="grid grid-cols-2 gap-2">
                {templates.map((t) => (
                  <label
                    key={t.id}
                    className={cn(
                      "relative flex cursor-pointer flex-col gap-1 rounded-2xl border p-3.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                      template === t.id ? "border-accent-line bg-accent-soft" : "border-border hover:border-border-strong",
                    )}
                  >
                    <input type="radio" name="template" value={t.id} checked={template === t.id} onChange={() => setTemplate(t.id)} className="sr-only" />
                    <span className="text-[14px] font-medium text-foreground">{t.name}</span>
                    <span className="text-[12px] leading-snug text-subtle">{t.description}</span>
                    {template === t.id && <CheckIcon className="absolute right-3 top-3 size-4 text-accent-text" />}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex justify-end gap-2">
              <Dialog.Close asChild>
                <Button type="button" variant="ghost">Cancel</Button>
              </Dialog.Close>
              <Button type="submit" disabled={pending}>{pending ? "Creating…" : "Create project"}</Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
