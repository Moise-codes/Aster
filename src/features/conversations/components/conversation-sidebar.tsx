import ky from "ky";
import { toast } from "sonner";
import { useState } from "react";
import {
  CopyIcon,
  CornerDownLeftIcon,
  HistoryIcon,
  LoaderIcon,
  PlusIcon,
} from "lucide-react";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
  MessageActions,
  MessageAction,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { Button } from "@/components/ui/button";
import { AsterMark } from "@/components/brand";

import {
  useConversation,
  useConversations,
  useCreateConversation,
  useMessages,
} from "../hooks/use-conversations";

import { Id } from "../../../../convex/_generated/dataModel";
import { DEFAULT_CONVERSATION_TITLE } from "../constants";
import { PastConversationsDialog } from "./past-conversations-dialog";

interface ConversationSidebarProps {
  projectId: Id<"projects">;
}

const suggestions = [
  "Explain this codebase",
  "Add a settings page",
  "Fix the build errors",
  "Write tests for auth",
];

export const ConversationSidebar = ({ projectId }: ConversationSidebarProps) => {
  const [input, setInput] = useState("");
  const [selectedConversationId, setSelectedConversationId] =
    useState<Id<"conversations"> | null>(null);
  const [pastConversationsOpen, setPastConversationsOpen] = useState(false);

  const createConversation = useCreateConversation();
  const conversations = useConversations(projectId);

  const activeConversationId =
    selectedConversationId ?? conversations?.[0]?._id ?? null;

  const activeConversation = useConversation(activeConversationId);
  const conversationMessages = useMessages(activeConversationId);

  const isProcessing = conversationMessages?.some(
    (message) => message.status === "processing",
  );

  const handleCancel = async () => {
    try {
      await ky.post("/api/messages/cancel", {
        json: { projectId },
      });
    } catch {
      toast.error("Unable to cancel request");
    }
  };

  const handleCreateConversation = async () => {
    try {
      const newConversationId = await createConversation({
        projectId,
        title: DEFAULT_CONVERSATION_TITLE,
      });
      setSelectedConversationId(newConversationId);
      return newConversationId;
    } catch {
      toast.error("Unable to create new conversation");
      return null;
    }
  };

  const handleSubmit = async (message: PromptInputMessage) => {
    if (isProcessing && !message.text) {
      await handleCancel();
      setInput("");
      return;
    }

    let conversationId = activeConversationId;

    if (!conversationId) {
      conversationId = await handleCreateConversation();
      if (!conversationId) {
        return;
      }
    }

    try {
      await ky.post("/api/messages", {
        json: {
          conversationId,
          message: message.text,
        },
      });
    } catch {
      toast.error("Message failed to send");
    }

    setInput("");
  };

  const hasMessages = (conversationMessages?.length ?? 0) > 0;

  return (
    <>
      <PastConversationsDialog
        projectId={projectId}
        open={pastConversationsOpen}
        onOpenChange={setPastConversationsOpen}
        onSelect={setSelectedConversationId}
      />
      <div className="flex h-full flex-col bg-[#0b0d0c]">
        <div className="flex h-9 shrink-0 items-center gap-2 border-b border-white/[0.06] px-3">
          <AsterMark className="size-4" />
          <span className="text-[12px] font-medium">Aster AI</span>
          <span className="rounded bg-mint/10 px-1.5 py-0.5 text-[8px] font-medium uppercase tracking-[0.12em] text-mint/80">
            Agent
          </span>
          <div className="ml-auto flex items-center gap-0.5">
            <Button
              size="icon-xs"
              variant="highlight"
              title="Conversation history"
              onClick={() => setPastConversationsOpen(true)}
            >
              <HistoryIcon className="size-3.5" />
            </Button>
            <Button
              size="icon-xs"
              variant="highlight"
              title="New conversation"
              onClick={handleCreateConversation}
            >
              <PlusIcon className="size-3.5" />
            </Button>
          </div>
        </div>

        <div className="flex h-8 shrink-0 items-center gap-2 border-b border-white/[0.05] px-3 text-[9px] text-white/35">
          <span className="truncate">
            {activeConversation?.title ?? "New conversation"}
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-1 rounded bg-white/[0.04] px-1.5 py-0.5">
            <span className="size-1 rounded-full bg-mint" />
            project context
          </span>
        </div>

        <Conversation className="min-h-0 flex-1">
          <ConversationContent>
            {!hasMessages && (
              <div className="flex min-h-[280px] flex-col items-center justify-center px-2 text-center">
                <span className="flex size-11 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03]">
                  <AsterMark className="size-6" />
                </span>
                <p className="mt-4 text-[13px] font-medium">
                  What should we build?
                </p>
                <p className="mt-1.5 max-w-[240px] text-[11px] leading-relaxed text-muted-foreground">
                  Aster can read your files, write code, run the preview and
                  explain what went wrong.
                </p>
                <div className="mt-5 grid w-full max-w-[260px] gap-1.5">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setInput(suggestion)}
                      className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-2.5 py-2 text-left text-[11px] text-white/55 transition-colors hover:border-white/[0.14] hover:bg-white/[0.04] hover:text-white/85"
                    >
                      <AsterMark className="size-3 shrink-0 text-mint/60" />
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {conversationMessages?.map((message, messageIndex) => (
              <Message key={message._id} from={message.role}>
                <MessageContent>
                  {message.status === "processing" ? (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <LoaderIcon className="size-4 animate-spin text-mint" />
                      <span>Working on it…</span>
                    </div>
                  ) : message.status === "cancelled" ? (
                    <span className="italic text-muted-foreground">
                      Request cancelled
                    </span>
                  ) : (
                    <MessageResponse>{message.content}</MessageResponse>
                  )}
                </MessageContent>
                {message.role === "assistant" &&
                  message.status === "completed" &&
                  messageIndex === (conversationMessages?.length ?? 0) - 1 && (
                    <MessageActions>
                      <MessageAction
                        onClick={() => {
                          navigator.clipboard.writeText(message.content);
                        }}
                        label="Copy"
                      >
                        <CopyIcon className="size-3" />
                      </MessageAction>
                    </MessageActions>
                  )}
              </Message>
            ))}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        <div className="shrink-0 border-t border-white/[0.06] p-2.5">
          <PromptInput onSubmit={handleSubmit}>
            <PromptInputBody>
              <PromptInputTextarea
                placeholder="Ask Aster to build, fix or explain…"
                onChange={(event) => setInput(event.target.value)}
                value={input}
                disabled={isProcessing}
                className="min-h-16"
              />
            </PromptInputBody>
            <PromptInputFooter>
              <PromptInputTools>
                <span className="hidden items-center gap-1 text-[9px] text-white/25 sm:flex">
                  <CornerDownLeftIcon className="size-2.5" />
                  to send
                </span>
              </PromptInputTools>
              <PromptInputSubmit
                disabled={isProcessing ? false : !input}
                status={isProcessing ? "streaming" : undefined}
              />
            </PromptInputFooter>
          </PromptInput>
          <p className="mt-1.5 px-1 text-center text-[9px] text-white/20">
            Aster can make mistakes. Review diffs before shipping.
          </p>
        </div>
      </div>
    </>
  );
};
