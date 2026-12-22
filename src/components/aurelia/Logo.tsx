"use client";
import { cn } from "@/lib/cn";

export function KeyMark({ className }: { className?: string }) {
  return (
    <img
      src="/aurelia-key-icon.svg"
      alt=""
      aria-hidden="true"
      className={cn("h-6 w-auto sm:h-9", className)}
    />
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2 sm:gap-3", className)}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-cream text-terracotta ring-1 ring-ink/10 sm:h-12 sm:w-12">
        <KeyMark />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[18px] font-semibold leading-none tracking-[0.14em] sm:text-[24px] sm:tracking-[0.16em]">
          CEDAR
        </span>
        <span className="mt-1.5 hidden text-[9px] font-medium uppercase leading-none tracking-[0.26em] opacity-80 sm:block">
          Boutique Hotel · Fourways
        </span>
      </span>
    </span>
  );
}
