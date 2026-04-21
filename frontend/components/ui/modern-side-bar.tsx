"use client";

import React, { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Route } from "next";
import {
  BookUser,
  Brain,
  MessageSquareText,
  PlugZap,
  Settings,
  Heart,
  Star as StarIcon,
  Command,
  LogOut,
  ChevronUp,
  Sun,
  Moon
} from "lucide-react";
import { useTheme } from "next-themes";
import { usePathname, useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store/app-store";
import { createNewChatHref } from "@/lib/utils";

interface NavigationItem {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

interface SidebarProps {
  className?: string;
  onSignOut?: () => void;
}

const navigationItems: NavigationItem[] = [
  { id: "chat", name: "Chat", icon: MessageSquareText, href: "/chat/new" },
  { id: "integrations", name: "Integrations", icon: PlugZap, href: "/integrations" },
  { id: "memory", name: "Memory", icon: Brain, href: "/memory" },
  { id: "history", name: "History", icon: BookUser, href: "/settings#audit" },
  { id: "settings", name: "Settings", icon: Settings, href: "/settings" }
];

export function Sidebar({ className = "", onSignOut }: SidebarProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const messagesByChat = useAppStore((s) => s.messagesByChat);
  const [showRecent, setShowRecent] = React.useState(false);

  const activeItem = useMemo(() => {
    if (pathname.startsWith("/integrations")) return "integrations";
    if (pathname.startsWith("/memory")) return "memory";
    if (pathname.startsWith("/settings")) return "settings";
    return "chat";
  }, [pathname]);

  const recentChats = useMemo(() => {
    return Object.entries(messagesByChat)
      .map(([chatId, messages]) => {
        const lastMessage = messages[messages.length - 1];
        const firstUser = messages.find((msg) => msg.role === "user")?.content || "New chat";
        const title = firstUser.length > 38 ? `${firstUser.slice(0, 38)}...` : firstUser;
        return {
          id: chatId,
          title,
          updatedAt: lastMessage?.createdAt || ""
        };
      })
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
      .slice(0, 8);
  }, [messagesByChat]);

  return (
    <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-end gap-2 ${className}`}>
      
      {/* Omni Brand Indicator */}
      <motion.div 
        className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-[2rem] bg-gradient-to-br from-rose-500 to-pink-400 text-white shadow-[0_10px_30px_-5px_rgba(244,63,94,0.3)] backdrop-blur-xl hover:scale-110 transition-transform"
        onClick={() => router.push("/")}
        title="Home"
      >
        <Heart className="h-6 w-6 fill-current" />
      </motion.div>

      {/* Main Dock */}
      <motion.nav
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="flex h-14 items-center gap-1 rounded-full border border-pink-200/50 bg-white/80 dark:bg-black/60 p-2 shadow-[0_20px_50px_-10px_rgba(255,182,193,0.3)] backdrop-blur-2xl"
      >
        {navigationItems.map((item) => {
          const Icon = item.id === "chat" ? StarIcon : item.icon;
          const isActive = activeItem === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                const targetHref = item.id === "chat" ? createNewChatHref() : item.href;
                router.push(targetHref as Route);
              }}
              className="group relative flex h-10 w-10 sm:w-auto sm:px-4 items-center justify-center gap-2 rounded-full text-sm transition hover:bg-pink-100/50 dark:hover:bg-white/10"
              title={item.name}
            >
              {isActive && (
                <motion.div
                  layoutId="dock-indicator"
                  className="absolute inset-0 rounded-full bg-primary/40 dark:bg-primary/30 border border-primary shadow-sm"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Icon
                className={`relative z-10 h-5 w-5 ${
                  isActive ? "text-primary-foreground" : "text-muted-foreground/70 dark:text-white/70"
                }`}
              />
              <span
                className={`relative z-10 hidden font-bold uppercase tracking-widest text-[9px] sm:block ${
                  isActive ? "text-primary-foreground" : "text-muted-foreground/70 dark:text-white/70"
                }`}
              >
                {item.name}
              </span>
            </button>
          );
        })}

        <div className="mx-2 h-8 w-[1px] bg-black/10 dark:bg-white/10" />

        <div className="relative">
          <button
            onClick={() => setShowRecent(!showRecent)}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-foreground/70 transition hover:bg-black/5 dark:text-white/70 dark:hover:bg-white/10"
            title="Recent Chats"
          >
            <ChevronUp className={`h-5 w-5 transition-transform ${showRecent ? "rotate-180" : ""}`} />
          </button>

          <AnimatePresence>
            {showRecent && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute bottom-full right-0 mb-4 w-64 rounded-2xl border border-black/5 dark:border-white/10 bg-white/80 dark:bg-black/60 p-2 shadow-2xl backdrop-blur-2xl"
              >
                <div className="mb-2 px-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Recent History
                </div>
                {recentChats.length === 0 && (
                  <div className="p-2 text-sm text-muted-foreground">No recent chats</div>
                )}
                {recentChats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => {
                      router.push(`/chat/${chat.id}` as Route);
                      setShowRecent(false);
                    }}
                    className="w-full truncate rounded-lg p-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    {chat.title}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-foreground/70 transition hover:bg-pink-100/50 dark:text-white/70 dark:hover:bg-white/10"
          title="Toggle Theme"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          onClick={onSignOut}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-foreground/70 transition hover:bg-rose-500/10 hover:text-rose-500 dark:text-white/70 dark:hover:bg-rose-500/20"
          title="Sign Out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </motion.nav>
    </div>
  );
}
