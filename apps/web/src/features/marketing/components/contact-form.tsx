"use client";

import { CheckCircle2Icon, LoaderIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea, isEmail } from "@/components/ui/field";
import { ApiError, sendContactMessage } from "@/lib/api";
import type { ContactInput } from "@umuhanga/shared";

const topics = [
  { value: "general", label: "General question" },
  { value: "feedback", label: "Product feedback" },
  { value: "team", label: "Team plan" },
  { value: "press", label: "Press" },
  { value: "security", label: "Security report" },
];

type Errors = Partial<Record<"name" | "email" | "message", string>>;

export function ContactForm() {
  const params = useSearchParams();
  const initialTopic = topics.some((t) => t.value === params.get("topic")) ? params.get("topic")! : "general";
  const [values, setValues] = useState({ name: "", email: "", topic: initialTopic, message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");

  const set = (key: keyof typeof values) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (!values.name.trim()) next.name = "Tell us your name.";
    if (!isEmail(values.email)) next.email = "Enter a valid email address.";
    if (values.message.trim().length < 10) next.message = "Add a little more detail (at least 10 characters).";
    setErrors(next);
    if (Object.keys(next).length) return;
    setState("sending");
    try {
      await sendContactMessage(values as ContactInput);
      setState("sent");
    } catch (error) {
      setState("idle");
      setErrors({ message: error instanceof ApiError ? error.message : "Couldn't send your message. Please try again." });
    }
  };

  if (state === "sent") {
    return (
      <div role="status" className="flex flex-col items-center gap-4 py-16 text-center">
        <CheckCircle2Icon className="size-10 text-success" />
        <h2 className="text-title text-2xl">Message received.</h2>
        <p className="max-w-sm text-muted">Thanks, {values.name.split(" ")[0]}. A person will reply to {values.email}, usually within two working days.</p>
        <Button variant="secondary" onClick={() => { setValues({ name: "", email: "", topic: "general", message: "" }); setState("idle"); }}>
          Send another
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" htmlFor="name" error={errors.name}>
          <Input id="name" autoComplete="name" value={values.name} onChange={set("name")} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email}>
          <Input id="email" type="email" autoComplete="email" value={values.email} onChange={set("email")} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
        </Field>
      </div>
      <Field label="Topic" htmlFor="topic">
        <Select id="topic" value={values.topic} onChange={set("topic")}>
          {topics.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Message" htmlFor="message" error={errors.message}>
        <Textarea id="message" rows={6} value={values.message} onChange={set("message")} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "message-error" : undefined} />
      </Field>
      <Button type="submit" size="lg" disabled={state === "sending"} className="self-start">
        {state === "sending" && <LoaderIcon className="animate-spin" />}
        Send message
      </Button>
    </form>
  );
}
