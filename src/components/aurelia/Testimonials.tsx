"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { testimonials } from "@/lib/aurelia-content";
import { usePrefersReducedMotion } from "@/lib/aurelia-hooks";
import { Eyebrow, Reveal } from "./ui";

function CarouselControls({ onPrev, onNext }: { onPrev: () => void; onNext: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous testimonial"
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/25 text-ink transition duration-300 hover:border-ink hover:bg-ink hover:text-cream"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label="Next testimonial"
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/25 text-ink transition duration-300 hover:border-ink hover:bg-ink hover:text-cream"
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function Testimonials() {
  const total = testimonials.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const reduceMotion = usePrefersReducedMotion();

  const goTo = (next: number, announce: boolean) => {
    const target = ((next % total) + total) % total;
    setIndex(target);
    if (announce) {
      setAnnouncement(`Testimonial ${target + 1} of ${total}: ${testimonials[target].name}`);
    }
  };

  /* Advance gently, but never while the guest is reading (hover or focus). */
  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setInterval(() => {
      setIndex((previous) => (previous + 1) % total);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion, total]);

  const current = testimonials[index];

  return (
    <section id="guestbook" aria-labelledby="guestbook-title" className="bg-sand py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Reveal>
              <Eyebrow>The Guestbook</Eyebrow>
            </Reveal>
            <Reveal delay={70}>
              <h2
                id="guestbook-title"
                className="mt-4 font-serif text-[clamp(2.3rem,4.6vw,3.9rem)] font-medium leading-[1] tracking-[-0.02em]"
              >
                Kind words, <span className="font-light italic">kept close.</span>
              </h2>
            </Reveal>
          </div>

          <Reveal delay={140} className="hidden sm:block">
            <CarouselControls
              onPrev={() => goTo(index - 1, true)}
              onNext={() => goTo(index + 1, true)}
            />
          </Reveal>
        </div>

        <div
          role="group"
          aria-roledescription="carousel"
          aria-label="Guest testimonials"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className="mt-10 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-12"
        >
          <div aria-hidden="true" className="hidden lg:col-span-2 lg:block">
            <Quote className="h-16 w-16 text-terracotta" strokeWidth={0.9} />
          </div>

          <div className="lg:col-span-10">
            <figure key={index} className="quote-enter">
              <blockquote className="max-w-[58rem] font-serif text-[clamp(1.7rem,3.3vw,2.6rem)] font-medium leading-[1.24] tracking-[-0.01em] text-ink">
                &ldquo;{current.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span aria-hidden="true" className="h-px w-8 bg-terracotta" />
                <span className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">
                  {current.name}
                </span>
                <span className="text-[12px] uppercase tracking-[0.14em] text-ink/70">
                  {current.origin}
                </span>
                <span className="text-[13px] text-ink/70">{current.stay}</span>
              </figcaption>
            </figure>

            <div className="mt-8 flex items-center justify-between gap-4 border-t border-ink/15 pt-5">
              <p aria-hidden="true" className="flex items-baseline gap-1.5 font-serif text-[22px] leading-none">
                <span className="text-ink">{String(index + 1).padStart(2, "0")}</span>
                <span className="text-[13px] text-ink/70">/ {String(total).padStart(2, "0")}</span>
              </p>

              <div className="sm:hidden">
                <CarouselControls
                  onPrev={() => goTo(index - 1, true)}
                  onNext={() => goTo(index + 1, true)}
                />
              </div>

              <p className="hidden text-[11px] font-medium uppercase tracking-[0.2em] text-ink/70 sm:block">
                Words from our guestbook
              </p>
            </div>
          </div>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {announcement}
        </p>
      </div>
    </section>
  );
}

