"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Files, Plus, UploadCloud, ChevronDown, ChevronUp, Activity, Heart } from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import { AI_Prompt } from "@/components/ui/animated-ai-input";
import { FileUploadCard, type UploadedFile } from "@/components/ui/file-upload-card";
import { DriveUploadToast, type UploadItem } from "@/components/ui/google-drive-uploader-toast";
import { MessageList } from "@/components/chat/message-list";
import { TypingIndicator } from "@/components/chat/typing-indicator";
import { AgentTimeline } from "@/components/agent/agent-timeline";
import { useChat } from "@/lib/hooks/use-chat";
import { useAgentStream } from "@/lib/hooks/use-agent-stream";
import { useAppStore } from "@/lib/store/app-store";
import { createId, createNewChatHref } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ChatWorkspaceProps {
  chatId: string;
  initialPrompt?: string;
}

function normalizeFileType(file: File) {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName) {
    return fromName;
  }

  if (file.type.includes("pdf")) return "pdf";
  if (file.type.includes("image")) return "jpg";
  if (file.type.includes("video")) return "mp4";
  if (file.type.includes("audio")) return "mp3";
  return "file";
}

export function ChatWorkspace({ chatId, initialPrompt = "" }: ChatWorkspaceProps) {
  const router = useRouter();
  const [showDropzone, setShowDropzone] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [uploads, setUploads] = useState<UploadedFile[]>([]);
  const [toastItems, setToastItems] = useState<UploadItem[]>([]);
  const hasAutoPromptSentRef = useRef(false);

  const setActiveChat = useAppStore((s) => s.setActiveChat);
  const { messages, isStreaming, error, sendMessage } = useChat(chatId);
  const { steps } = useAgentStream();

  useEffect(() => {
    setActiveChat(chatId);
  }, [chatId, setActiveChat]);

  useEffect(() => {
    hasAutoPromptSentRef.current = false;
  }, [chatId]);

  useEffect(() => {
    const promptText = initialPrompt.trim();
    if (!promptText || hasAutoPromptSentRef.current || isStreaming || messages.length > 0) {
      return;
    }

    hasAutoPromptSentRef.current = true;
    void sendMessage({ chatId, message: promptText });
  }, [chatId, initialPrompt, isStreaming, messages.length, sendMessage]);

  const startUploadSimulation = (id: string) => {
    let progress = 0;

    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 18) + 10;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
      }

      setUploads((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                progress,
                status: progress === 100 ? "completed" : "uploading"
              }
            : item
        )
      );

      setToastItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                progress,
                status: progress === 100 ? "SUCCESS" : "UPLOADING"
              }
            : item
        )
      );
    }, 260);
  };

  const onFilesChange = (files: File[]) => {
    files.forEach((file) => {
      const id = createId("upload");

      setUploads((prev) => [
        ...prev,
        {
          id,
          file,
          progress: 0,
          status: "uploading"
        }
      ]);

      setToastItems((prev) => [
        ...prev,
        {
          id,
          fileName: file.name,
          fileType: normalizeFileType(file),
          status: "UPLOADING",
          progress: 0
        }
      ]);

      startUploadSimulation(id);
    });
  };

  const onRemoveUpload = (id: string) => {
    setUploads((prev) => prev.filter((item) => item.id !== id));
    setToastItems((prev) => prev.filter((item) => item.id !== id));
  };

  const sortedMessages = useMemo(() => messages, [messages]);

  return (
    <div className="mx-auto w-full max-w-4xl flex flex-col items-center">
      <section className="w-full space-y-6">
        <div className="relative rounded-[2.5rem] border border-black/5 bg-white/60 p-5 shadow-2xl backdrop-blur-3xl dark:border-white/10 dark:bg-black/40 sm:p-8">
          <div className="mb-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-rose-500 to-pink-400 flex items-center justify-center text-white shadow-[0_6px_15px_-4px_rgba(244,63,94,0.4)]">
                <Heart className="h-5 w-5 fill-current" />
              </div>
              <div>
                <p className="text-[9px] uppercase font-bold tracking-[0.2em] text-primary-foreground/60">Candy Session</p>
                <h1 className="text-xl font-black text-foreground dark:text-white tracking-tight">{chatId}</h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowTimeline(!showTimeline)}
                className={`rounded-full transition-colors ${showTimeline ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-black/5'}`}
                title="Agent Activity"
              >
                <Activity className="h-5 w-5" />
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-full border-pink-100 bg-white dark:border-white/10 dark:bg-white/5 hover:bg-primary/10 hover:text-primary transition-all hover:scale-105"
                onClick={() => router.push(createNewChatHref() as Route)}
              >
                <span className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline text-xs font-black uppercase tracking-widest">New Chat</span>
                </span>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowDropzone(!showDropzone)}
                className="rounded-full text-muted-foreground hover:bg-black/5"
              >
                {showDropzone ? <Files className="h-5 w-5" /> : <UploadCloud className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          <AnimatePresence>
            {showTimeline && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-6"
              >
                <div className="rounded-2xl border border-black/5 bg-black/5 p-4 dark:border-white/5 dark:bg-white/5 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Agent Activity Feed</p>
                    <button onClick={() => setShowTimeline(false)} className="text-muted-foreground hover:text-foreground">
                      <ChevronUp className="h-4 w-4" />
                    </button>
                  </div>
                  <AgentTimeline steps={steps.slice(-5)} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {showDropzone && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-6"
            >
              <FileUploadCard
                files={uploads}
                onFilesChange={onFilesChange}
                onFileRemove={onRemoveUpload}
                onClose={() => setShowDropzone(false)}
                className="max-w-full rounded-2xl border-black/5 bg-black/5 dark:border-white/5 dark:bg-white/5"
              />
            </motion.div>
          )}

          <div className="min-h-[20vh] max-h-[50vh] space-y-5 overflow-y-auto pr-2 custom-scrollbar transition-all">
            <MessageList
              messages={sortedMessages}
              planActionsDisabled={isStreaming}
              onPlanAccept={() => {
                void sendMessage({ chatId, message: "yes" });
              }}
              onPlanDecline={() => {
                void sendMessage({ chatId, message: "cancel" });
              }}
              onPlanEdit={(instruction) => {
                void sendMessage({ chatId, message: `change: ${instruction}` });
              }}
            />
            {isStreaming && <TypingIndicator />}
            {error && <p className="text-sm text-rose-500 font-medium">{error}</p>}
          </div>
        </div>

        <div className="w-full px-4 sm:px-0">
          <div className="rounded-3xl border border-black/5 bg-white/60 p-2 backdrop-blur-3xl dark:border-white/10 dark:bg-black/40 shadow-xl focus-within:ring-2 ring-rose-500/20 transition-all">
            <AI_Prompt
              disabled={isStreaming}
              placeholder="Ask Omni to orchestrate your workspace..."
              onSubmit={(message, options) =>
                sendMessage({
                  chatId,
                  message,
                  voiceMode: Boolean(options?.voiceMode)
                })
              }
            />
          </div>
        </div>
      </section>

      <DriveUploadToast
        items={toastItems}
        onRemoveItem={onRemoveUpload}
        onClearAll={() => {
          setToastItems([]);
          setUploads([]);
        }}
      />
    </div>
  );
}

