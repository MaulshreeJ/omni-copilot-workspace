"use client";

import { useMemo, useState } from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Command, Github, Mail, NotepadText, Slack, Calendar, Sparkles, Heart } from "lucide-react";

import { Sidebar } from "@/components/ui/modern-side-bar";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { OmniCommandPalette, type OmniItem, type OmniSource } from "@/components/ui/omni-command-palette";
import { OmniVoiceLauncher } from "@/components/voice";
import { createNewChatHref } from "@/lib/utils";

export function AppChrome({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [openPalette, setOpenPalette] = useState(false);

  const paletteSources = useMemo<OmniSource[]>(
    () => [
      {
        id: "navigation",
        label: "Navigation",
        fetch: async () => {
          const items: OmniItem[] = [
            {
              id: "nav-chat",
              groupId: "navigation",
              label: "Open Chat",
              subtitle: "Start a new universal agent conversation",
              href: createNewChatHref() as Route,
              shortcut: ["G", "C"],
              pinned: true
            },
            {
              id: "nav-integrations",
              groupId: "navigation",
              label: "Open Integrations",
              subtitle: "Connect Gmail, Notion, GitHub, Slack and more",
              href: "/integrations",
              shortcut: ["G", "I"],
              pinned: true
            },
            {
              id: "nav-memory",
              groupId: "navigation",
              label: "Open Memory",
              subtitle: "View and edit what Omni remembers",
              href: "/memory",
              shortcut: ["G", "M"]
            },
            {
              id: "nav-settings",
              groupId: "navigation",
              label: "Open Settings",
              subtitle: "Configure model, streaming and profile",
              href: "/settings",
              shortcut: ["G", "S"]
            }
          ];

          return items;
        }
      },
      {
        id: "tools",
        label: "Quick Tool Actions",
        fetch: async () => {
          const items: OmniItem[] = [
            {
              id: "tool-gmail",
              groupId: "tools",
              label: "Search Gmail",
              subtitle: "Find unread emails from today",
              icon: <Mail className="h-4 w-4" />,
              onAction: () => router.push(createNewChatHref("Search my unread Gmail messages") as Route)
            },
            {
              id: "tool-calendar",
              groupId: "tools",
              label: "Plan Today",
              subtitle: "Summarize my meetings and prep notes",
              icon: <Calendar className="h-4 w-4" />,
              onAction: () => router.push(createNewChatHref("Summarize my calendar for today") as Route)
            },
            {
              id: "tool-github",
              groupId: "tools",
              label: "Review GitHub PRs",
              subtitle: "Check open pull requests assigned to me",
              icon: <Github className="h-4 w-4" />,
              onAction: () => router.push(createNewChatHref("List my assigned open GitHub PRs") as Route)
            },
            {
              id: "tool-notion",
              groupId: "tools",
              label: "Summarize Notion Notes",
              subtitle: "Generate action items from meeting notes",
              icon: <NotepadText className="h-4 w-4" />,
              onAction: () => router.push(createNewChatHref("Summarize my Notion meeting notes") as Route)
            },
            {
              id: "tool-slack",
              groupId: "tools",
              label: "Digest Slack",
              subtitle: "Provide key updates from #team channel",
              icon: <Slack className="h-4 w-4" />,
              onAction: () => router.push(createNewChatHref("Create a digest from Slack team channel") as Route)
            }
          ];

          return items;
        }
      }
    ],
    [router]
  );

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-background/80">
        <AuroraBackground showContent={false} className="h-full w-full opacity-60" />
      </div>

      <Sidebar
        onSignOut={() => signOut({ callbackUrl: "/login" })}
        className="shadow-[4px_0_24px_rgba(0,0,0,0.02)] dark:shadow-[4px_0_24px_rgba(0,0,0,0.4)]"
      />

      <OmniCommandPalette
        open={openPalette}
        onOpenChange={setOpenPalette}
        sources={paletteSources}
      />

      <OmniVoiceLauncher />

      <div className="relative z-10 w-full h-full flex flex-col items-center">
        <header className="sticky top-0 z-20 w-full flex items-center justify-between border-b border-black/5 bg-white/40 px-4 py-3 backdrop-blur-3xl sm:px-6 dark:border-white/10 dark:bg-black/40">
          <div>
            <p className="text-[9px] uppercase font-black tracking-[0.2em] text-primary-foreground/60">Candy Workspace</p>
            <h2 className="text-sm font-black text-foreground dark:text-white tracking-tighter">Sweet AI Orchestrator</h2>
          </div>

          <button
            onClick={() => setOpenPalette(true)}
            className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-gradient-to-br from-rose-500 to-pink-400 px-4 py-2 text-xs font-black uppercase tracking-widest text-white shadow-[0_8px_20px_-4px_rgba(244,63,94,0.5)] transition-all hover:scale-105 hover:shadow-[0_12px_25px_-5px_rgba(244,63,94,0.6)]"
          >
            <Sparkles className="h-3.5 w-3.5 fill-current" />
            <span className="hidden sm:inline">Magic + K</span>
            <span className="sm:hidden">✨K</span>
          </button>
        </header>

        <main className="w-full max-w-6xl px-4 py-6 sm:px-6 pb-24 md:pb-28">{children}</main>
      </div>
    </div>
  );
}
