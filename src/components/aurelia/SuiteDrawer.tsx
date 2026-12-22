"use client";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Suite } from "@/lib/aurelia-content";
import { formatZAR } from "@/lib/aurelia-dates";
import { btn, tagBase, tagTone } from "./ui";
import { Drawer, DrawerFooter } from "./Drawer";

type SuiteDrawerProps = {
  suite: Suite;
  onClose: () => void;
  onCheckAvailability: (suite: Suite) => void;
};

export function SuiteDrawer({ suite, onClose, onCheckAvailability }: SuiteDrawerProps) {
  const titleId = "suite-drawer-title";

  const facts = [
    { label: "Size", value: suite.size },
    { label: "Bed", value: suite.bed },
    { label: "Sleeps", value: suite.sleeps },
    { label: "Outlook", value: suite.outlook },
  ];

  return (
    <Drawer labelledBy={titleId} onClose={onClose}>
      {/* Image plate with badge and close control */}
      <div className="relative shrink-0 bg-sand">
        <img
          src={suite.image}
          alt={suite.imageAlt}
          width={800}
          height={1000}
          className="h-[38svh] min-h-[220px] w-full object-cover object-center sm:h-[310px]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-ink/45 via-transparent to-transparent"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 sm:p-5">
          <span className={cn(tagBase, tagTone[suite.tag.tone])}>{suite.tag.label}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close suite details"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream/95 text-ink shadow-sm transition duration-300 hover:bg-amber"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label={`${suite.name} details`}
        className="nice-scroll flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-6 sm:px-7"
      >
        <p className="text-[10.5px] font-semibold uppercase leading-relaxed tracking-[0.22em] text-ink/70">
          {suite.size} · {suite.bed} · {suite.outlook}
        </p>
        <h2
          id={titleId}
          className="mt-2.5 font-serif text-[34px] font-medium leading-[1.02] tracking-[-0.015em] sm:text-[40px]"
        >
          {suite.name}
        </h2>
        <p className="mt-3 text-[15.5px] leading-[1.7] text-ink/80">{suite.blurb}</p>
        <p className="mt-4 text-[15px] leading-[1.8] text-ink/70">{suite.description}</p>

        <dl className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-ink/10 ring-1 ring-ink/10">
          {facts.map((fact) => (
            <div key={fact.label} className="bg-cream px-4 py-4">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/70">
                {fact.label}
              </dt>
              <dd className="mt-1.5 text-[14px] font-medium leading-snug text-ink">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-8 font-serif text-[26px] font-medium leading-none">In the suite</h3>
        <ul className="mt-5 space-y-3">
          {suite.amenities.map((amenity) => (
            <li key={amenity} className="flex gap-2.5 text-[14px] leading-snug text-ink/80">
              <Check
                className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                strokeWidth={2}
                aria-hidden="true"
              />
              {amenity}
            </li>
          ))}
        </ul>

        <p className="mt-7 rounded-xl bg-sand/60 px-5 py-4 text-[13.5px] leading-relaxed text-ink/80">
          Every stay includes breakfast in the courtyard, fibre Wi-Fi and a welcome glass of Cape
          sparkling wine. Rates are in South African rand and include taxes.
        </p>
      </div>

      <DrawerFooter>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-baseline gap-1.5">
            <span className="font-serif text-[32px] font-medium leading-none tracking-[-0.01em]">
              {formatZAR(suite.rate)}
            </span>
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink/70">
              / night
            </span>
          </p>

          <button
            type="button"
            onClick={() => onCheckAvailability(suite)}
            className={cn(btn.primary, "w-full sm:w-auto")}
          >
            Check Availability
          </button>
        </div>
        <p className="mt-3 text-[11.5px] leading-relaxed text-ink/70">
          Indicative rate for two guests. We confirm the best available rate for your dates.
        </p>
      </DrawerFooter>
    </Drawer>
  );
}

