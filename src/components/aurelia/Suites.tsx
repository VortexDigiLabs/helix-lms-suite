"use client";
import { ArrowUpRight, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { suites } from "@/lib/aurelia-content";
import { formatZAR } from "@/lib/aurelia-dates";
import { Eyebrow, Reveal, tagBase, tagTone } from "./ui";

type SuitesProps = {
  onViewSuite: (suiteId: string) => void;
};

export function Suites({ onViewSuite }: SuitesProps) {
  return (
    <section
      id="suites"
      aria-labelledby="suites-title"
      className="border-y border-ink/[0.06] bg-sand/45 py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Reveal>
              <Eyebrow>Stay</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h2
                id="suites-title"
                className="mt-5 font-serif text-[clamp(2.4rem,5.2vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.02em]"
              >
                Choose your kind <span className="font-light italic">of quiet.</span>
              </h2>
            </Reveal>
          </div>

          <Reveal delay={140} className="lg:col-span-5 lg:justify-self-end">
            <p className="max-w-md text-[15.5px] leading-[1.8] text-ink/75">
              Three rooms we are often asked for by name. Each has its own outlook, its own bathroom,
              and its own reason to stay another night. Rates include breakfast for two.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {suites.map((suite, index) => (
            <Reveal key={suite.id} delay={index * 90} className="h-full">
              <article className="group flex h-full flex-col overflow-hidden rounded-xl bg-cream ring-1 ring-ink/10 transition duration-500 ease-out hover:-translate-y-1 hover:shadow-card motion-reduce:hover:translate-y-0">
                <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                  <img
                    src={suite.image}
                    alt={suite.imageAlt}
                    width={800}
                    height={1000}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
                  />
                  <span className={cn(tagBase, tagTone[suite.tag.tone], "absolute left-4 top-4")}>
                    {suite.tag.label}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/75">
                    {suite.size} · {suite.sleeps}
                  </p>
                  <h3 className="mt-2 font-serif text-[28px] font-medium leading-[1.05] tracking-[-0.01em] sm:text-[30px]">
                    {suite.name}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.7] text-ink/70">{suite.blurb}</p>

                  <ul className="mt-5 space-y-2.5">
                    {suite.amenities.slice(0, 3).map((amenity) => (
                      <li
                        key={amenity}
                        className="flex gap-2.5 text-[13.5px] leading-snug text-ink/75"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                        {amenity}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-6">
                    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-t border-ink/10 pt-5">
                      <p className="flex items-baseline gap-1.5">
                        <span className="font-serif text-[32px] font-medium leading-none tracking-[-0.01em]">
                          {formatZAR(suite.rate)}
                        </span>
                        <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink/75">
                          / night
                        </span>
                      </p>

                      <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={() => onViewSuite(suite.id)}
                        className="group/btn inline-flex items-center gap-1.5 rounded-sm border-b border-terracotta/50 pb-1 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-terracotta transition duration-300 hover:border-terracotta"
                      >
                        View Suite
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-4 w-4 transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="mt-9 flex flex-col gap-2 text-[12.5px] leading-relaxed text-ink/70 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <p>
              All stays include breakfast in the courtyard, fibre Wi-Fi and a slow, proper welcome.
            </p>
            <p className="shrink-0">Rates in ZAR, per suite per night, for two guests.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

