"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";

import { AuroraBackground } from "@/components/ui/aurora-background";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async () => {
    setIsLoading(true);
    await signIn("google", { callbackUrl: "/chat/new" });
    setIsLoading(false);
  };

  return (
    <AuroraBackground showContent={true} className="min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-20 w-full relative z-10">
        <GlassCard
          width="min(440px, 100%)"
          className="p-10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.7)]"
        >
          <div className="space-y-8">
            <div className="space-y-3 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[16px] bg-blue-500 text-2xl font-bold text-white shadow-md">
                O
              </div>
              <p className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">Pro Workspace</p>
              <h1 className="text-3xl font-bold tracking-tight text-foreground dark:text-white">Sign In to Omni</h1>
              <p className="text-sm font-medium text-muted-foreground dark:text-white/70 px-4">
                Connect your workspace and let Omni Copilot handle the heavy lifting.
              </p>
            </div>

            <Button
              onClick={handleSignIn}
              disabled={isLoading}
              className="mt-6 h-14 w-full rounded-full bg-foreground text-background font-semibold hover:bg-foreground/90 dark:bg-white dark:text-black dark:hover:bg-white/90 shadow-sm"
            >
              {isLoading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Authenticating...
                </span>
              ) : (
                "Continue with Google"
              )}
            </Button>

            <p className="text-center text-xs font-medium text-muted-foreground dark:text-white/50 px-2">
              By continuing, you allow Omni Copilot to securely access connected tools.
            </p>
          </div>
        </GlassCard>
      </div>
    </AuroraBackground>
  );
}
