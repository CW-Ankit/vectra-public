import React from "react";
import { cn } from "@/lib/utils";

export const Logo = ({ className }: { className?: string }) => {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-6 h-6"
        >
          <path d="M17.5 19c.6 0 1.1-.4 1.4-.9.9-1.5.8-3.4-.3-4.8C18.1 12.6 17 12 15.8 12c-.2 0-.4 0-.6.1-.7-2.6-3-4.1-5.6-3.4-2.1.6-3.5 2.5-3.5 4.6 0 .3 0 .6.1.8-2.2.3-3.7 2.3-3.4 4.5.2 1.6 1.4 2.8 3 3.1" />
          <path d="M12 12v6" />
          <path d="m9 15 3 3 3-3" />
        </svg>
      </div>
      <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
        Vectra
      </span>
    </div>
  );
};
