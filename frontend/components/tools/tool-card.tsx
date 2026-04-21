"use client";

import { Clock3, Link2, Link2Off } from "lucide-react";

import { GlowCard } from "@/components/ui/spotlight-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ToolConnection } from "@/lib/api/client";

interface ToolCardProps {
  tool: ToolConnection;
  onToggle: (toolId: string) => void;
}

export function ToolCard({ tool, onToggle }: ToolCardProps) {
  const statusText = tool.status === "connecting" ? "connecting" : tool.status;
  const isBusy = tool.status === "connecting";

  return (
    <GlowCard
      glowColor={tool.connected ? "green" : "pink"}
      customSize
      className="min-h-[230px] rounded-[2.5rem] border border-pink-100 bg-white/70 p-6 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-black/40"
    >
      <div className="flex h-full flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-lg font-semibold text-foreground dark:text-white">{tool.label}</p>
            <Badge
              variant={tool.connected ? "default" : "outline"}
              className={tool.connected ? "bg-rose-500 text-white rounded-full font-black uppercase text-[9px] tracking-widest" : "rounded-full border-pink-100 text-primary-foreground/60 font-black uppercase text-[9px] tracking-widest"}
            >
              {statusText}
            </Badge>
          </div>

          <p className="text-sm text-muted-foreground dark:text-white/65">
            {tool.connected
              ? "Connected and available for orchestration"
              : tool.status === "pending"
                ? "Authorization started. Finish OAuth to complete connection"
                : "Authorize this tool to let Omni perform actions"}
          </p>

          {tool.persona && (
            <p className="text-xs text-muted-foreground/90 dark:text-white/55">Persona: {tool.persona}</p>
          )}

          {tool.error && <p className="text-xs text-rose-600 dark:text-rose-300">{tool.error}</p>}

          {tool.lastUsed && (
            <p className="inline-flex items-center gap-1 text-xs text-muted-foreground dark:text-white/50">
              <Clock3 className="h-3.5 w-3.5" />
              Last used {new Date(tool.lastUsed).toLocaleString()}
            </p>
          )}
        </div>

        <Button
          onClick={() => onToggle(tool.id)}
          disabled={isBusy}
          variant={tool.connected ? "secondary" : "default"}
          className={tool.connected 
            ? "rounded-full bg-pink-100/50 text-rose-500 hover:bg-pink-100 font-black uppercase tracking-widest text-[10px] transition-all" 
            : "rounded-full bg-gradient-to-br from-rose-500 to-pink-400 text-white shadow-[0_5px_15px_-3px_rgba(244,63,94,0.4)] hover:scale-105 transition-all font-black uppercase tracking-widest text-[10px]"}
        >
          {isBusy ? (
            <span className="inline-flex items-center gap-2">Connecting...</span>
          ) : tool.connected ? (
            <span className="inline-flex items-center gap-2">
              <Link2Off className="h-4 w-4" />
              Disconnect
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <Link2 className="h-4 w-4" />
              Connect
            </span>
          )}
        </Button>
      </div>
    </GlowCard>
  );
}
