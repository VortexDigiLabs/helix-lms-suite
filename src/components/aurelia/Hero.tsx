"use client";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { images } from "@/lib/aurelia-content";
import { btn } from "./ui";

type HeroProps = {
  onBook: () => void;
};

export function Hero({ onBook }: HeroProps) {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="on-dark relative isolate flex min-h-screen min-h-[100svh] flex-col overflow-hidden bg-ink text-cream"
    >
      <img
        src={images.hero}
        alt="The garden courtyard of The Aurelia at dusk: a curved stone path through lawn and bamboo beside the hotel's softly lit façade."
        width={1800}
        height={1050}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[66%_50%] sm:object-center"
      />
      <div aria-hidden="true" className="hero-scrim absolute inset-0 -z-10" />

      <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-1 flex-col px-5 pb-6 pt-28 sm:px-8 sm:pb-8 sm:pt-32 lg:px-12">
        <div className="flex flex-1 flex-col justify-center pb-10 pt-8 sm:pb-16 sm:pt-16 lg:pb-24">
          <div className="max-w-[56rem]">
            <p
              className="hero-rise flex flex-wrap items-center gap-x-3 gap-y-2 text-[10.5px] font-semibold uppercase tracking-[0.3em] text-cream/90"
              style={{ animationDelay: "80ms" }}
            >
              <span aria-hidden="true" className="h-px w-8 bg-cream/60" />
              Fourways, Johannesburg
              <span className="hidden text-cream/70 sm:inline"> · a boutique house, not a hotel</span>
            </p>

            <h1
              id="hero-title"
              className="hero-rise mt-6 font-serif text-[clamp(2.85rem,8.6vw,6.6rem)] font-medium leading-[0.93] tracking-[-0.02em] text-cream"
              style={{ animationDelay: "160ms" }}
            >
              Quiet Luxury,
              <br />
              <em className="font-light">Thoughtfully</em> Kept.
            </h1>

            <p
              className="hero-rise mt-6 max-w-[35rem] text-[15.5px] leading-[1.75] text-cream/90 sm:text-[17px]"
              style={{ animationDelay: "260ms" }}
            >
              Fourteen rooms and suites on a quiet Fourways, Johannesburg avenue, where the linen is cool, the coffee
              is ground to order, and calm courtyard gardens welcome you home.
            </p>

            <div
              className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
              style={{ animationDelay: "360ms" }}
            >
              <a href="#suites" className={cn(btn.outlineLight, "group w-full sm:w-auto")}>
                Explore Suites
                <ArrowDown
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5"
                />
              </a>
              <button
                type="button"
                onClick={onBook}
                aria-haspopup="dialog"
                className={cn(btn.primary, "group w-full sm:w-auto")}
              >
                Book Now
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </button>
            </div>

            <p
              className="hero-rise mt-5 flex items-start gap-2 text-[12.5px] leading-relaxed text-cream/90"
              style={{ animationDelay: "440ms" }}
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              Breakfast included · Best rate when you book direct
            </p>
          </div>
        </div>

        <div
          className="hero-rise flex flex-col gap-5 border-t border-cream/25 pt-6 sm:flex-row sm:items-center sm:justify-between"
          style={{ animationDelay: "520ms" }}
        >
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium uppercase tracking-[0.2em] text-cream/90">
            <li>Fourteen rooms &amp; suites</li>
            <li aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-cream/50 sm:block" />
            <li>Breakfast in the courtyard</li>
            <li aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-cream/50 sm:block" />
            <li>Five minutes&rsquo; walk to Cedar Avenue</li>
          </ul>

          <a
            href="#experiences"
            className="group hidden shrink-0 items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-cream/90 transition-colors duration-300 hover:text-cream sm:inline-flex"
          >
            Scroll to wander
            <span
              aria-hidden="true"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-cream/40 transition-colors duration-300 group-hover:border-amber"
            >
              <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

