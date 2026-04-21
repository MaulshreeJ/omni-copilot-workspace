"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Globe,
  Calendar,
  Github,
  Mail,
  NotepadText,
  Heart,
  Slack
} from "lucide-react";

import { AuroraBackground } from "@/components/ui/aurora-background";
import { GlassCard } from "@/components/ui/glass-card";
import { AI_Prompt } from "@/components/ui/animated-ai-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const featureCards = [
  {
    title: "Email + Calendar",
    description: "Summarize threads, draft replies, and schedule follow-ups seamlessly.",
    icon: Mail,
  },
  {
    title: "Code + GitHub",
    description: "Review pull requests, track diffs, and manage releases from chat.",
    icon: Github,
  },
  {
    title: "Notion + Slack",
    description: "Pull knowledge from docs and push immediate team updates.",
    icon: NotepadText,
  }
];

const quickActions = [
  {
    label: "Inbox sweep",
    icon: Mail,
    text: "Find critical unread emails"
  },
  {
    label: "Today plan",
    icon: Calendar,
    text: "Build focus schedule from calendar"
  },
  {
    label: "PR digest",
    icon: Github,
    text: "Summarize assigned pull requests"
  },
  {
    label: "Workspace pulse",
    icon: Slack,
    text: "Create channel update from Slack"
  }
];

export function HomeHero() {
  return (
    <AuroraBackground showContent={true} className="min-h-[100dvh]">
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col px-4 py-8 sm:px-6 lg:px-8 pt-4 sm:pt-10">
        <header className="flex items-center justify-between rounded-full border border-black/5 bg-white/60 px-5 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-black/40 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-rose-500 to-pink-400 text-center text-sm font-bold leading-9 text-white shadow-[0_5px_15px_-3px_rgba(244,63,94,0.4)]">
              ♥
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-[0.2em] text-primary-foreground/60 font-bold">Candy Workspace</p>
              <p className="text-sm font-black text-foreground dark:text-white">Omni Copilot</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="ghost"
              className="hidden rounded-full text-foreground hover:bg-black/5 sm:inline-flex dark:text-white dark:hover:bg-white/10 font-medium"
            >
              <Link href="/dark">Dark Format</Link>
            </Button>

            <Button
              asChild
              variant="ghost"
              className="hidden rounded-full text-foreground hover:bg-black/5 sm:inline-flex dark:text-white dark:hover:bg-white/10 font-medium"
            >
              <Link href="/light">Light Format</Link>
            </Button>

            <Button
              asChild
              className="rounded-full bg-foreground text-background hover:bg-foreground/90 dark:bg-white dark:text-black dark:hover:bg-white/90 font-medium px-5"
            >
              <Link href="/login">Log In</Link>
            </Button>
          </div>
        </header>

        <section className="my-16 grid flex-1 items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="space-y-8"
          >
            <Badge className="w-fit rounded-full border-pink-100 bg-white/90 px-4 py-1.5 text-[10px] uppercase tracking-widest text-primary-foreground backdrop-blur-md dark:border-white/10 dark:bg-black/60 dark:text-white shadow-sm font-black hover:bg-white transition-all">
              <Heart className="mr-2 h-3.5 w-3.5 fill-rose-500 text-rose-500" />
              Sugar-Coated Intelligence
            </Badge>

            <h1 className="text-balance text-5xl font-black leading-[1.05] text-foreground dark:text-white lg:text-7xl tracking-tighter">
              The copilot for your daily tools.
            </h1>

            <p className="max-w-xl text-pretty text-lg text-muted-foreground dark:text-white/70 leading-relaxed font-medium">
              Seamlessly orchestrate your Gmail, GitHub, Notion, and Slack in one unified command center. Real-time reasoning meets beautiful design.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button
                asChild
                className="h-14 rounded-full bg-rose-500 px-8 text-base font-black uppercase tracking-widest text-white shadow-[0_10px_30px_-5px_rgba(244,63,94,0.4)] hover:bg-rose-600 hover:scale-105 transition-all"
              >
                <Link href="/chat/new" className="inline-flex items-center gap-2">
                  Launch Playground
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-14 rounded-full border-black/10 bg-white/50 px-8 text-base font-semibold text-foreground backdrop-blur-md hover:bg-white/80 dark:border-white/10 dark:bg-black/30 dark:text-white dark:hover:bg-black/50 shadow-sm"
              >
                <Link href="/integrations">View Integrations</Link>
              </Button>
            </div>
            
            <div className="grid gap-3 sm:grid-cols-2 pt-4">
              {quickActions.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + index * 0.08, duration: 0.35 }}
                    className="rounded-2xl border border-black/5 bg-white/60 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-black/40 shadow-sm hover:bg-white/80 dark:hover:bg-black/50 transition-colors cursor-default"
                  >
                    <div className="mb-2 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-foreground dark:text-white">
                      <Icon className="h-4 w-4 text-rose-500" />
                      {item.label}
                    </div>
                    <p className="text-[11px] text-muted-foreground/80 font-bold">{item.text}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.55, ease: "easeOut" }}
            className="mx-auto w-full max-w-[520px]"
          >
            <GlassCard className="w-full">
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 rounded-full border border-black/5 bg-black/5 px-3 py-1 text-[11px] font-bold tracking-wide text-foreground uppercase dark:border-white/10 dark:bg-white/10 dark:text-white">
                    <Globe className="h-3.5 w-3.5" />
                    Agent Preview
                  </div>
                  <h2 className="text-2xl font-bold text-foreground dark:text-white tracking-tight">Intelligence at your fingertips</h2>
                  <p className="text-sm font-medium text-muted-foreground dark:text-white/70">
                    Try prompting the agent to cross-reference your latest unread reports with calendar slots.
                  </p>
                </div>

                <div className="rounded-2xl border border-black/5 bg-white/80 p-2 shadow-inner dark:border-white/10 dark:bg-black/60">
                  <AI_Prompt disabled placeholder="Review open PRs and draft an email to the team..." />
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </section>

        <section className="grid gap-6 pb-12 md:grid-cols-3">
          {featureCards.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 + index * 0.08, duration: 0.4 }}
              >
                <GlassCard className="h-full flex flex-col items-start min-h-[180px]">
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <h3 className="text-lg font-bold text-foreground dark:text-white">{feature.title}</h3>
                    <p className="text-sm font-medium text-muted-foreground dark:text-white/70 leading-relaxed">{feature.description}</p>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </section>
      </div>
    </AuroraBackground>
  );
}
