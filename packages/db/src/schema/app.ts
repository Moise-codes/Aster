import { relations } from "drizzle-orm";
import { index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

import { user } from "./auth";

const createdAt = timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = timestamp("updated_at", { withTimezone: true })
  .notNull()
  .defaultNow()
  .$onUpdate(() => new Date());

export const templateEnum = pgEnum("project_template", ["blank", "nextjs", "python", "static"]);

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    template: templateEnum("template").notNull().default("blank"),
    /** Linked GitHub repository as "owner/name", with the branch and commit it was last synced with. */
    githubRepo: text("github_repo"),
    githubBranch: text("github_branch"),
    githubCommit: text("github_commit"),
    /** Git blob ids of every file at the last sync, keyed by path; the base for "changes" in source control. */
    githubSnapshot: jsonb("github_snapshot").$type<Record<string, string>>(),
    createdAt,
    updatedAt,
  },
  (t) => [index("projects_owner_updated_idx").on(t.ownerId, t.updatedAt), uniqueIndex("projects_owner_name_key").on(t.ownerId, t.name)],
);

/** Text files only for now; binary assets move to object storage in a later phase. */
export const files = pgTable(
  "files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    path: text("path").notNull(),
    content: text("content").notNull().default(""),
    size: integer("size").notNull().default(0),
    createdAt,
    updatedAt,
  },
  (t) => [uniqueIndex("files_project_path_key").on(t.projectId, t.path)],
);

export const messageRole = pgEnum("message_role", ["user", "assistant"]);
export const messageStatus = pgEnum("message_status", ["streaming", "complete", "cancelled", "failed"]);

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    title: text("title").notNull().default("New conversation"),
    createdAt,
    updatedAt,
  },
  (t) => [index("conversations_project_idx").on(t.projectId, t.updatedAt)],
);

/** `parts` holds text, tool calls, tool results and proposed diffs as typed JSON blocks. */
export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    role: messageRole("role").notNull(),
    parts: jsonb("parts").$type<unknown[]>().notNull().default([]),
    status: messageStatus("status").notNull().default("complete"),
    createdAt,
  },
  (t) => [index("messages_conversation_idx").on(t.conversationId, t.createdAt)],
);

export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  topic: text("topic").notNull(),
  message: text("message").notNull(),
  handledAt: timestamp("handled_at", { withTimezone: true }),
  createdAt,
});

export const releaseSignups = pgTable(
  "release_signups",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    platform: text("platform").notNull(),
    notifiedAt: timestamp("notified_at", { withTimezone: true }),
    createdAt,
  },
  (t) => [uniqueIndex("release_signups_email_platform_key").on(t.email, t.platform)],
);

/** Secrets people store in settings, encrypted with AES-256-GCM before they reach the database. */
export const userSecrets = pgTable("user_secrets", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  anthropicKey: text("anthropic_key"),
  createdAt,
  updatedAt,
});

export const projectsRelations = relations(projects, ({ many, one }) => ({
  owner: one(user, { fields: [projects.ownerId], references: [user.id] }),
  files: many(files),
  conversations: many(conversations),
}));

export const filesRelations = relations(files, ({ one }) => ({
  project: one(projects, { fields: [files.projectId], references: [projects.id] }),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  project: one(projects, { fields: [conversations.projectId], references: [projects.id] }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, { fields: [messages.conversationId], references: [conversations.id] }),
}));
