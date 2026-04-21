"use client";

import { motion } from "framer-motion";
import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AuroraBackgroundProps extends React.HTMLProps<HTMLDivElement> {
  children?: ReactNode;
  showContent?: boolean;
}

export const AuroraBackground = ({
  className,
  children,
  showContent = true,
  ...props
}: AuroraBackgroundProps) => {
  return (
    <div
      className={cn(
        "relative flex flex-col h-[100vh] items-center justify-center bg-zinc-50 dark:bg-zinc-950 text-slate-950 transition-bg",
        className
      )}
      {...props}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-heart-pattern text-rose-500 opacity-[0.05]" />
        <div
          className={cn(
            "filter blur-[100px]",
            "absolute -inset-[10px] opacity-60 dark:opacity-40",
            "bg-[linear-gradient(120deg,rgba(255,209,220,0.6)_0%,rgba(255,240,245,0.4)_30%,rgba(255,255,255,0.8)_50%,rgba(0,0,0,0)_80%)]",
            "bg-[length:250%_250%]",
            "animate-aurora"
          )}
        ></div>
        <div
          className={cn(
            "filter blur-[120px]",
            "absolute -inset-[10px] opacity-40 dark:opacity-20",
            "bg-[linear-gradient(240deg,rgba(255,182,193,0.5)_0%,rgba(255,255,255,0.6)_40%,rgba(255,105,180,0.2)_70%,rgba(0,0,0,0)_100%)]",
            "bg-[length:300%_300%]",
            "animate-aurora-slow"
          )}
        ></div>
      </div>
      {showContent && <div className="relative z-10 w-full">{children}</div>}
    </div>
  );
};
