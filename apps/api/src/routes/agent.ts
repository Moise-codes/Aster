import Anthropic from "@anthropic-ai/sdk";
import { and, asc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { z } from "zod";

import { conversations, messages } from "@umuhanga/db";
import { filePath, MAX_FILE_BYTES } from "@umuhanga/shared";

import { db } from "../db";
import { env } from "../env";
import { HttpError } from "../lib/errors";
import { log } from "../lib/logger";
import { ownedProject, projectFiles } from "../lib/projects";
import { parseBody } from "../lib/validate";
import { rateLimit } from "../middleware/rate-limit";
import { requireUser } from "../middleware/request";
import type { AppEnv } from "../types";
import { userAnthropicKey } from "./account";

const MODEL = "claude-opus-5-5";
const MAX_TURNS = 12;

const serverClient = env.ANTHROPIC_API_KEY ? new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }) : null;

/** A key the person stored in settings takes precedence over the server's. */
async function clientFor(userId: string) {
  const own = await userAnthropicKey(userId);
  return own ? new Anthropic({ apiKey: own }) : serverClient;
}

const SYSTEM = `You are the coding agent inside Umuhanga, a code editor. You work on one project whose files you can list and read with tools.

How you work:
- Read the files that matter before proposing anything. Don't guess at code you haven't read.
- Messages may include <file> blocks (files the user mentioned) and a <selection> block (code they highlighted). These are current; you don't need to read them again. When there is a selection, focus your change on it.
- Change code only through propose_edit, giving the complete new contents of each file you change. The user reviews every proposal and decides whether to keep it, so explain briefly what each change does and why.
- Keep changes focused on what was asked, in the style the project already uses.
- If the request is unclear or can't be done with these tools, say so plainly instead of guessing.
- Finish with a short summary of what you proposed. Write in plain, friendly prose.`;

/** Tool inputs are validated before running: with eager input streaming the server no longer does it. */
const ReadFileInput = z.object({ path: filePath });
const ProposeEditInput = z.object({
  path: filePath,
  content: z.string().max(MAX_FILE_BYTES),
  summary: z.string().max(500),
});

const tools: Anthropic.Beta.BetaTool[] = [
  {
    name: "list_files",
    description: "List every file path in the project.",
    input_schema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "read_file",
    description: "Read the full text of one file in the project.",
    input_schema: {
      type: "object",
      properties: { path: { type: "string", description: "Path relative to the project root, e.g. app/page.tsx" } },
      required: ["path"],
      additionalProperties: false,
    },
  },
  {
    name: "propose_edit",
    description:
      "Propose new contents for one file (new or existing). Nothing is written until the user accepts. Send the complete file, not a diff.",
    eager_input_streaming: true,
    input_schema: {
      type: "object",
      properties: {
        path: { type: "string", description: "Path relative to the project root" },
        content: { type: "string", description: "The complete new file contents" },
        summary: { type: "string", description: "One sentence describing the change" },
      },
      required: ["path", "content", "summary"],
      additionalProperties: false,
    },
  },
];

const AgentRequest = z.object({
  message: z.string().trim().min(1).max(8000),
  activeFile: filePath.optional(),
  /** Files the person pointed at with @; their contents go straight into the message. */
  mentions: z.array(filePath).max(10).default([]),
  /** Code sent from the editor with the selection shortcut. */
  selection: z
    .object({ path: filePath, startLine: z.number().int().min(1), endLine: z.number().int().min(1), text: z.string().max(40_000) })
    .optional(),
});

/** Mentioned files are inlined up to this size, so a request can't balloon. */
const MAX_MENTION_BYTES = 200_000;

type Proposal = { path: string; before: string | null; after: string; summary: string };

export const agentRoutes = new Hono<AppEnv>()
  .use("*", requireUser)

  /** Past messages of the project's conversation, for reloading the panel. */
  .get("/:id/agent", async (c) => {
    const project = await ownedProject(c.req.param("id"), c.get("user")!.id);
    const [conversation] = await db.select().from(conversations).where(eq(conversations.projectId, project.id)).limit(1);
    if (!conversation) return c.json({ messages: [] });
    const rows = await db.select().from(messages).where(eq(messages.conversationId, conversation.id)).orderBy(asc(messages.createdAt));
    return c.json({ messages: rows.map((m) => ({ id: m.id, role: m.role, parts: m.parts, status: m.status })) });
  })

  /** Starts a fresh conversation; the old one is deleted. */
  .delete("/:id/agent", async (c) => {
    const project = await ownedProject(c.req.param("id"), c.get("user")!.id);
    await db.delete(conversations).where(eq(conversations.projectId, project.id));
    return c.body(null, 204);
  })

  .post("/:id/agent", rateLimit({ name: "agent", windowMs: 60_000, max: 10 }), async (c) => {
    const client = await clientFor(c.get("user")!.id);
    if (!client) throw new HttpError(503, "agent_unavailable", "The agent needs an Anthropic API key. Add yours in Settings, under AI models.");
    const project = await ownedProject(c.req.param("id"), c.get("user")!.id);
    const input = await parseBody(c, AgentRequest);

    // One running conversation per project keeps the panel simple; history is replayed each turn.
    let [conversation] = await db.select().from(conversations).where(eq(conversations.projectId, project.id)).limit(1);
    if (!conversation) [conversation] = await db.insert(conversations).values({ projectId: project.id, title: input.message.slice(0, 60) }).returning();

    const history = await db
      .select()
      .from(messages)
      .where(and(eq(messages.conversationId, conversation.id), eq(messages.status, "complete")))
      .orderBy(asc(messages.createdAt));

    await db.insert(messages).values({ conversationId: conversation.id, role: "user", parts: [{ type: "text", text: input.message }] });
    const [assistantRow] = await db
      .insert(messages)
      .values({ conversationId: conversation.id, role: "assistant", parts: [], status: "streaming" })
      .returning();

    // Earlier turns are replayed as plain text; tool traffic from past turns isn't needed to continue.
    const transcript: Anthropic.Beta.BetaMessageParam[] = history
      .map((m) => ({
        role: m.role,
        content: (m.parts as { type: string; text?: string }[]).filter((p) => p.type === "text" && p.text).map((p) => p.text).join("\n\n"),
      }))
      .filter((m) => m.content.length > 0);
    const context: string[] = [];
    if (input.selection) {
      const { path, startLine, endLine, text } = input.selection;
      context.push(`<selection path="${path}" lines="${startLine}-${endLine}">\n${text}\n</selection>`);
    }
    if (input.mentions.length) {
      const current = await projectFiles(project.id);
      let budget = MAX_MENTION_BYTES;
      for (const path of input.mentions) {
        const content = current[path];
        if (content === undefined || content.length > budget) continue;
        budget -= content.length;
        context.push(`<file path="${path}">\n${content}\n</file>`);
      }
    }
    if (input.activeFile) context.push(`(The file open in my editor is ${input.activeFile}.)`);
    const userText = context.length ? `${input.message}\n\n${context.join("\n\n")}` : input.message;
    transcript.push({ role: "user", content: userText });

    return streamSSE(c, async (stream) => {
      const files = await projectFiles(project.id);
      const proposals: Proposal[] = [];
      let answer = "";
      // Widened on purpose: onAbort changes it from a callback, which TypeScript can't see.
      let status = "complete" as "complete" | "failed" | "cancelled";
      const send = (event: string, data: unknown) => stream.writeSSE({ event, data: JSON.stringify(data) });

      const run = async (name: string, raw: unknown): Promise<{ content: string; is_error?: boolean }> => {
        if (name === "list_files") return { content: Object.keys(files).sort().join("\n") || "(the project has no files)" };
        if (name === "read_file") {
          const parsed = ReadFileInput.safeParse(raw);
          if (!parsed.success) return { content: "Invalid input: expected { path }", is_error: true };
          const text = files[parsed.data.path];
          await send("tool", { name, path: parsed.data.path });
          return text === undefined ? { content: `No file at ${parsed.data.path}`, is_error: true } : { content: text };
        }
        if (name === "propose_edit") {
          const parsed = ProposeEditInput.safeParse(raw);
          if (!parsed.success) return { content: "INVALID_JSON: expected { path, content, summary }; send the full input again", is_error: true };
          const proposal = { path: parsed.data.path, before: files[parsed.data.path] ?? null, after: parsed.data.content, summary: parsed.data.summary };
          proposals.push(proposal);
          files[proposal.path] = proposal.after; // later reads in this turn see the proposed version
          await send("proposal", proposal);
          return { content: `Proposed ${proposal.path}. The user will review it.` };
        }
        return { content: `Unknown tool ${name}`, is_error: true };
      };

      stream.onAbort(() => {
        status = "cancelled";
      });

      try {
        for (let turn = 0; turn < MAX_TURNS && status !== "cancelled"; turn++) {
          const response = client.beta.messages.stream({
            model: MODEL,
            max_tokens: 64000,
            system: SYSTEM,
            tools,
            messages: transcript,
            output_config: { effort: "high" },
            // Refusals fall back server-side to a model chosen by category.
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
          } as Anthropic.Beta.Messages.MessageStreamParams);
          response.on("text", (delta) => {
            answer += delta;
            void send("text", { delta });
          });
          const message = await response.finalMessage();

          if (message.stop_reason === "refusal") {
            await send("text", { delta: "\n\nI can't help with that request." });
            break;
          }
          const toolUses = message.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use");
          if (message.stop_reason === "end_turn" || toolUses.length === 0) break;
          if (message.stop_reason === "max_tokens") throw new Error("The reply was cut off before a tool call finished.");

          transcript.push({ role: "assistant", content: message.content });
          const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
          for (const use of toolUses) {
            const result = await run(use.name, use.input);
            results.push({ type: "tool_result", tool_use_id: use.id, ...result });
          }
          transcript.push({ role: "user", content: results });
        }
      } catch (error) {
        status = "failed";
        log.error("agent run failed", {
          projectId: project.id,
          error: error instanceof Anthropic.APIError ? `${error.status} ${error.message}` : String(error),
        });
        const httpStatus = error instanceof Anthropic.APIError ? error.status : undefined;
        const message =
          httpStatus === 401 || httpStatus === 403
            ? "The Anthropic API key was rejected. Check the key in Settings, under AI models."
            : httpStatus === 429 || httpStatus === 529
              ? "The model is busy right now. Please try again in a minute."
              : "The agent ran into a problem. Please try again.";
        await send("error", { message });
      } finally {
        const parts = [{ type: "text", text: answer }, ...proposals.map((p) => ({ type: "proposal", ...p }))];
        await db.update(messages).set({ parts, status }).where(eq(messages.id, assistantRow.id));
        await db.update(conversations).set({ updatedAt: new Date() }).where(eq(conversations.id, conversation.id));
        await send("done", { status });
      }
    });
  });
