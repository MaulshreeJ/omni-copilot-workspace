import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  width?: string | number;
  height?: string | number;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  width,
  height,
}) => {
  const getInlineStyles = () => {
    const baseStyles: React.CSSProperties = {};
    if (width !== undefined) {
      baseStyles.width = typeof width === 'number' ? `${width}px` : width;
    }
    if (height !== undefined) {
      baseStyles.height = typeof height === 'number' ? `${height}px` : height;
    }
    return baseStyles;
  };

  return (
    <div
      style={getInlineStyles()}
      className={cn(
        "relative rounded-3xl p-6",
        "bg-white/60 dark:bg-black/40",
        "backdrop-blur-xl",
        "border border-black/5 dark:border-white/10",
        "shadow-[0_8px_32px_0_rgba(0,0,0,0.06)] dark:shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]",
        className
      )}
    >
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
};
