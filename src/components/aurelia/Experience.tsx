"use client";
import { ArrowRight, BedDouble, Sparkles, UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/cn";
import { experiences, type Experience as ExperienceItem } from "@/lib/aurelia-content";
import { Eyebrow, Reveal } from "./ui";

const iconMap = {
  bed: BedDouble,
  table: UtensilsCrossed,
  concierge: Sparkles,
} as const;

const surfaceMap: Record<ExperienceItem["surface"], string> = {
  sand: "bg-sand",
  sage: "bg-sage",
  "sand-soft": "bg-sand/60",
};

export function Experience() {
  return (
    <section id="experiences" aria-labelledby="experiences-title" className="bg-cream py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Reveal>
              <Eyebrow>The Experience</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h2
                id="experiences-title"
                className="mt-5 font-serif text-[clamp(2.4rem,5.2vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.02em]"
              >
                A house, not a hotel.
                <br />
                <span className="font-light italic text-ink/80">Fewer rooms, more thought.</span>
              </h2>
            </Reveal>
          </div>

          <Reveal delay={140} className="lg:col-span-5">
            <p className="max-w-md text-[15.5px] leading-[1.8] text-ink/70 lg:justify-self-end">
              We keep only fourteen rooms, so we can know your name, remember how you take your coffee,
              and tell you honestly where to spend a morning. Everything else is left unhurried, and
              mostly up to you.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {experiences.map((experience, index) => {
            const Icon = iconMap[experience.icon];

            return (
              <Reveal
                key={experience.id}
                delay={index * 90}
                className={cn("h-full", index === experiences.length - 1 && "sm:col-span-2 lg:col-span-1")}
              >
                <article
                  className={cn(
                    "group flex h-full flex-col rounded-xl p-7 ring-1 ring-ink/[0.06] transition duration-500 ease-out hover:-translate-y-1 hover:shadow-card motion-reduce:hover:translate-y-0 sm:p-8 lg:p-9",
                    surfaceMap[experience.surface],
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-cream/70 text-ink ring-1 ring-ink/5">
                      <Icon className="h-[22px] w-[22px]" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-serif text-[28px] leading-none text-ink/70"
                    >
                      {experience.number}
                    </span>
                  </div>

                  <h3 className="mt-8 font-serif text-[30px] font-medium leading-[1.05] tracking-[-0.01em] sm:text-[32px]">
                    {experience.title}
                  </h3>

                  <p className="mt-4 max-w-[44rem] text-[15px] leading-[1.75] text-ink/75">
                    {experience.body}
                  </p>

                  <p className="mt-6 max-w-[44rem] text-[10.5px] font-semibold uppercase leading-relaxed tracking-[0.16em] text-ink/80">
                    {experience.detail}
                  </p>

                  <a
                    href={experience.link.href}
                    className="mt-auto inline-flex w-fit items-center gap-2 border-b border-terracotta/70 pb-1 pt-8 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink transition duration-300 hover:border-ink"
                  >
                    {experience.link.label}
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 text-terracotta transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </a>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

