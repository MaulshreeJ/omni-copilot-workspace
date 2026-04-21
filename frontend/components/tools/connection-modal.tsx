"use client";

import { Loader2, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";

interface ConnectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  toolLabel: string;
  isLoading?: boolean;
  onConfirm: () => Promise<void>;
}

export function ConnectionModal({
  open,
  onOpenChange,
  toolLabel,
  isLoading = false,
  onConfirm
}: ConnectionModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[2.5rem] border border-pink-100 bg-white/90 p-8 shadow-3xl backdrop-blur-3xl dark:border-white/10 dark:bg-black/60">
        <DialogHeader className="space-y-4">
          <DialogTitle className="flex items-center gap-3 text-xl font-black text-foreground dark:text-white tracking-tight">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/20 text-rose-500">
              <ShieldCheck className="h-6 w-6" />
            </div>
            Connect {toolLabel}
          </DialogTitle>
          <DialogDescription className="text-sm font-medium text-muted-foreground dark:text-white/70 leading-relaxed">
            We will redirect you to the magic provider login! After you give permission, you'll return here automatically to start orchestrating. ✨
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-3 sm:gap-0 mt-6">
          <Button 
            variant="ghost" 
            onClick={() => onOpenChange(false)} 
            disabled={isLoading}
            className="rounded-full font-black uppercase tracking-widest text-[10px] text-muted-foreground hover:bg-black/5"
          >
            Cancel
          </Button>
          <Button
            className="rounded-full bg-rose-500 text-white shadow-[0_8px_20px_-4px_rgba(244,63,94,0.4)] hover:bg-rose-600 hover:scale-105 transition-all font-black uppercase tracking-widest text-[10px] px-8 py-6 h-auto"
            onClick={async () => {
              await onConfirm();
            }}
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Sparkling...
              </span>
            ) : (
              "Continue to Magic OAuth"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
