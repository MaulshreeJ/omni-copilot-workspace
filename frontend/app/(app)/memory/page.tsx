"use client";

import { useMemo, useState } from "react";
import { Brain, CalendarClock, Mail, NotebookPen, Save, Heart } from "lucide-react";

import { GlowCard } from "@/components/ui/spotlight-card";
import RadialOrbitalTimeline from "@/components/ui/radial-orbital-timeline";
import { Button } from "@/components/ui/button";

interface MemoryItem {
  id: string;
  label: string;
  value: string;
}

const initialMemory: MemoryItem[] = [
  { id: "tone", label: "Preferred writing tone", value: "Concise and professional" },
  { id: "timezone", label: "Timezone", value: "Asia/Kolkata" },
  { id: "focus", label: "Current focus", value: "Omni Copilot launch sprint" },
  { id: "channels", label: "Daily channels", value: "Gmail, Slack, GitHub" }
];

export default function MemoryPage() {
  const [memory, setMemory] = useState<MemoryItem[]>(initialMemory);
  const [showOrbit, setShowOrbit] = useState(false);

  const orbitData = useMemo(
    () => [
      {
        id: 1,
        title: "Inbox",
        date: "Today",
        content: "3 priority emails summarized and tagged for follow-up.",
        category: "mail",
        icon: Mail,
        relatedIds: [2, 3],
        status: "completed" as const,
        energy: 86
      },
      {
        id: 2,
        title: "Calendar",
        date: "Today",
        content: "Prepared meeting context from recent project activity.",
        category: "calendar",
        icon: CalendarClock,
        relatedIds: [1, 4],
        status: "in-progress" as const,
        energy: 62
      },
      {
        id: 3,
        title: "Notes",
        date: "Yesterday",
        content: "Extracted action items from shared docs and notes.",
        category: "docs",
        icon: NotebookPen,
        relatedIds: [1],
        status: "completed" as const,
        energy: 71
      },
      {
        id: 4,
        title: "Memory",
        date: "Now",
        content: "Updated persistent profile with tool preferences and intent patterns.",
        category: "memory",
        icon: Brain,
        relatedIds: [2],
        status: "pending" as const,
        energy: 45
      }
    ],
    []
  );

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[10px] items-center gap-2 flex uppercase tracking-[0.2em] text-primary-foreground/60 font-bold">
          <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
          Sugar Memory
        </p>
        <h1 className="text-2xl font-semibold text-foreground dark:text-white">Personal memory graph</h1>
        <p className="text-sm text-muted-foreground dark:text-white/65">Review and edit the context Omni stores for better long-term assistance.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {memory.map((item) => (
          <GlowCard
            key={item.id}
            glowColor="purple"
            customSize
            className="rounded-2xl border border-border/70 bg-background/70 p-5 backdrop-blur-xl dark:border-white/15 dark:bg-black/35"
          >
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground dark:text-white/55">{item.label}</p>
              <textarea
                value={item.value}
                onChange={(event) => {
                  const value = event.target.value;
                  setMemory((prev) => prev.map((entry) => (entry.id === item.id ? { ...entry, value } : entry)));
                }}
                className="min-h-[88px] w-full resize-none rounded-xl border border-pink-100 bg-white/60 p-3 text-sm text-foreground outline-none focus:border-rose-300/60 transition-all dark:border-white/15 dark:bg-white/5 dark:text-white/90 dark:focus:border-rose-300/60"
              />
            </div>
          </GlowCard>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <Button className="h-11 rounded-full bg-rose-500 text-white hover:bg-rose-600 shadow-sm font-black uppercase tracking-widest text-[11px] px-6">
          <Heart className="mr-2 h-4 w-4 fill-current" />
          Save Sweets
        </Button>

        <Button
          variant="secondary"
          className="bg-secondary/80 text-secondary-foreground hover:bg-secondary"
          onClick={() => setShowOrbit((prev) => !prev)}
        >
          {showOrbit ? "Hide" : "Show"} orbital memory map
        </Button>
      </div>

      {showOrbit && (
        <div className="overflow-hidden rounded-3xl border border-border/70 dark:border-white/15">
          <RadialOrbitalTimeline timelineData={orbitData} />
        </div>
      )}
    </div>
  );
}
