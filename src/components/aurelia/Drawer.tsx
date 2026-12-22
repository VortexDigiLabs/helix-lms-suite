"use client";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useBodyScrollLock, useDialogFocus } from "@/lib/aurelia-hooks";

type DrawerProps = {
  labelledBy: string;
  onClose: () => void;
  widthClassName?: string;
  children: ReactNode;
};

/**
 * Right-hand drawer shell: locks the page behind it, traps focus,
 * closes on Escape or backdrop click, and restores focus on close.
 * It is mounted only while open, so its animation plays on every open.
 */
export function Drawer({ labelledBy, onClose, widthClassName = "sm:max-w-[560px]", children }: DrawerProps) {
  useBodyScrollLock(true);
  const panelRef = useDialogFocus(true, onClose);

  return (
    <div className="fixed inset-0 z-[80]">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fade-in absolute inset-0 cursor-default bg-ink/60 backdrop-blur-[2px]"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={cn(
          "drawer-panel absolute inset-y-0 right-0 flex w-full flex-col bg-cream text-ink shadow-drawer outline-none",
          widthClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function DrawerHeader({
  id,
  eyebrow,
  title,
  onClose,
}: {
  id: string;
  eyebrow: string;
  title: string;
  onClose: () => void;
}) {
  return (
    <div className="flex shrink-0 items-start justify-between gap-4 border-b border-ink/10 px-5 py-5 sm:px-7">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase leading-none tracking-[0.24em] text-ink/70">
          {eyebrow}
        </p>
        <h2
          id={id}
          className="mt-2.5 font-serif text-[30px] font-medium leading-[1.05] tracking-[-0.01em]"
        >
          {title}
        </h2>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="-mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink/70 transition duration-300 hover:bg-ink/[0.06] hover:text-ink"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function DrawerFooter({ children }: { children: ReactNode }) {
  return (
    <div className="shrink-0 border-t border-ink/10 bg-cream px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-7">
      {children}
    </div>
  );
}

