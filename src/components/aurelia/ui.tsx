"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { SuiteTagTone } from "@/lib/aurelia-content";

/* ------------------------------------------------------------------ */
/*  Buttons                                                            */
/* ------------------------------------------------------------------ */

export const buttonBase =
  "inline-flex min-h-[48px] select-none items-center justify-center gap-2 rounded-lg px-6 text-center text-[12px] font-semibold uppercase leading-[1.2] tracking-[0.16em] transition duration-300 ease-out";

export const btn = {
  /** Solid terracotta, warms to amber on hover. */
  primary: cn(
    buttonBase,
    "bg-terracotta text-cream shadow-[0_16px_34px_-22px_rgba(165,51,39,0.95)] hover:bg-amber hover:text-ink active:bg-terracotta active:text-cream",
  ),
  /** Cream outline for use over the hero. */
  outlineLight: cn(
    buttonBase,
    "border border-cream/60 text-cream hover:border-cream hover:bg-cream hover:text-ink",
  ),
  /** Cream fill for use on the dusty plum panel. */
  onPlum: cn(buttonBase, "bg-cream text-ink hover:bg-amber"),
  /** Quiet outline for light surfaces. */
  outlineDark: cn(buttonBase, "border border-ink/25 text-ink hover:border-terracotta hover:text-terracotta"),
};

/* ------------------------------------------------------------------ */
/*  Tags                                                               */
/* ------------------------------------------------------------------ */

export const tagBase =
  "inline-flex items-center rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase leading-none tracking-[0.18em] shadow-sm";

export const tagTone: Record<SuiteTagTone, string> = {
  plum: "bg-plum-deep text-cream",
  sage: "bg-sage text-ink",
  cream: "bg-cream/95 text-ink backdrop-blur-sm",
};

/* ------------------------------------------------------------------ */
/*  Small typographic helper                                           */
/* ------------------------------------------------------------------ */

export function Eyebrow({
  children,
  tone = "default",
  icon,
  className,
}: {
  children: ReactNode;
  tone?: "default" | "light";
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]",
        tone === "light" ? "text-cream" : "text-ink/75",
        className,
      )}
    >
      {icon ? (
        <span aria-hidden="true" className="inline-flex shrink-0">
          {icon}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={cn("h-px w-8 shrink-0", tone === "light" ? "bg-cream/55" : "bg-ink/30")}
        />
      )}
      <span>{children}</span>
    </p>
  );
}

/* ------------------------------------------------------------------ */
/*  Reveal on scroll                                                   */
/* ------------------------------------------------------------------ */

/**
 * Fades and lifts its children the first time they enter the viewport.
 * Falls back to fully visible content if IntersectionObserver is missing
 * or the visitor prefers reduced motion (see index.css).
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      element.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            element.classList.add("is-visible");
            observer.unobserve(element);
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-reveal
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={className}
    >
      {children}
    </div>
  );
}

