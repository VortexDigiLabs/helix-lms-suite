"use client";
import { Clock, Coffee, Wine } from "lucide-react";
import { cn } from "@/lib/cn";
import { hotel, images } from "@/lib/aurelia-content";
import { btn, Eyebrow, Reveal } from "./ui";

const morningDetails = [
  "Single-origin espresso, flat whites and a proper pot of Cape tea",
  "Still-warm sourdough with cultured butter and fig preserve",
  "Orchard fruit, labneh, honeycomb and toasted seeds",
  "Eggs any way you like them, cooked properly",
];

const eveningDetails = [
  "Five plates, written each Tuesday around what the Highveld is giving us",
  "One seating at 19:00, Tuesday to Sunday, the table is yours for the evening",
  "Small bites and cocktails at the bar until late",
];

const reserveHref = `mailto:${hotel.reservationsEmail}?subject=${encodeURIComponent("Table reservation, The Cedar")}`;

export function Dining() {
  return (
    <section id="dining" aria-labelledby="dining-title" className="bg-cream py-20 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Reveal>
              <Eyebrow>Dining &amp; Lounge</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h2
                id="dining-title"
                className="mt-5 font-serif text-[clamp(2.4rem,5.2vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.02em]"
              >
                From first coffee
                <br />
                <span className="font-light italic">to the last glass.</span>
              </h2>
            </Reveal>
          </div>

          <Reveal delay={140} className="lg:col-span-5 lg:justify-self-end">
            <p className="max-w-md text-[15.5px] leading-[1.8] text-ink/70">
              One courtyard, one bar, and a kitchen that changes its mind with the market. Breakfast
              is for guests; dinner is for anyone who finds us. The menu is written each Tuesday, and
              it never overstays its welcome.
            </p>
          </Reveal>
        </div>

        {/* Morning coffee, image left, words right */}
        <div className="mt-12 grid items-center gap-8 lg:mt-20 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7">
            <figure className="relative overflow-hidden rounded-xl bg-sand">
              <img
                src={images.diningMorning}
                alt="A slow courtyard breakfast: coffee, croissants and fresh figs on a table framed by crimson leaves."
                width={1300}
                height={975}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
              <figcaption className="absolute bottom-4 left-4 rounded-full bg-cream/95 px-3.5 py-1.5 text-[10px] font-semibold uppercase leading-none tracking-[0.2em] text-ink shadow-sm backdrop-blur-sm">
                The Courtyard · 07:00
              </figcaption>
            </figure>
          </Reveal>

          <div className="lg:col-span-5">
            <Reveal>
              <p className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-ink/75">
                <Coffee className="h-4 w-4 text-plum" strokeWidth={1.6} aria-hidden="true" />
                Morning Coffee
              </p>
            </Reveal>
            <Reveal delay={70}>
              <h3 className="mt-4 font-serif text-[clamp(2.2rem,4vw,3.3rem)] font-medium leading-[0.98] tracking-[-0.02em]">
                Coffee first,
                <br />
                <span className="font-light italic">then the day.</span>
              </h3>
            </Reveal>
            <Reveal delay={130}>
              <p className="mt-5 text-[15.5px] leading-[1.8] text-ink/70">
                Breakfast is served at the long oak table under the olive tree, or on your balcony, if
                the morning feels shy. The coffee is ground to order by a small Stellenbosch roaster,
                the sourdough is still warm, and the fig preserve comes from the tree at the back gate.
              </p>
            </Reveal>

            <Reveal delay={180}>
              <ul className="mt-6 space-y-3 text-[14px] leading-relaxed text-ink/80">
                {morningDetails.map((detail) => (
                  <li key={detail} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-plum"
                    />
                    {detail}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={230}>
              <p className="mt-7 flex items-start gap-2.5 border-t border-ink/10 pt-5 text-[11.5px] font-semibold uppercase leading-relaxed tracking-[0.16em] text-ink/70">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>
                  Served daily, 07:00–10:30
                  <span className="ml-2 font-medium normal-case tracking-normal text-ink/70">
                    · Included with every stay
                  </span>
                </span>
              </p>
            </Reveal>
          </div>
        </div>

        {/* Evening, a dusty plum room, words left, picture right */}
        <Reveal className="mt-14 lg:mt-20">
          <div className="plum-panel on-dark relative isolate grid overflow-hidden rounded-xl text-cream lg:grid-cols-12">
            <figure className="order-1 lg:order-2 lg:col-span-7">
              <img
                src={images.diningEvening}
                alt="The Cedar bar in the evening: a vase of roses, shelves of bottles and low golden light."
                width={1300}
                height={975}
                loading="lazy"
                decoding="async"
                className="h-60 w-full object-cover object-center sm:h-80 lg:h-full lg:min-h-[36rem]"
              />
            </figure>

            <div className="order-2 flex flex-col justify-center p-7 sm:p-10 lg:order-1 lg:col-span-5 lg:p-12 xl:p-14">
              <p className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-cream">
                <Wine className="h-4 w-4 text-amber" strokeWidth={1.6} aria-hidden="true" />
                Evening Cocktails
              </p>

              <h3 className="mt-4 font-serif text-[clamp(2.2rem,3.8vw,3.3rem)] font-medium leading-[0.98] tracking-[-0.02em]">
                A short menu,
                <br />
                <span className="font-light italic">a long evening.</span>
              </h3>

              <p className="mt-5 text-[15.5px] leading-[1.8] text-cream">
                Dinner is five plates built around what the Cape is doing that week: line fish,
                fire-roasted vegetables, Karoo lamb, and a pudding worth saving room for. Then the
                lights drop and the bar takes over, a herbal iced tea old fashioned, a very cold martini, or
                whatever our barman thinks you deserve.
              </p>

              <ul className="mt-6 space-y-3 text-[14px] leading-relaxed text-cream">
                {eveningDetails.map((detail) => (
                  <li key={detail} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber"
                    />
                    {detail}
                  </li>
                ))}
              </ul>

              <p className="mt-7 flex items-start gap-2.5 border-t border-cream/25 pt-5 text-[11.5px] font-semibold uppercase leading-relaxed tracking-[0.16em] text-cream">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>
                  Dinner Tuesday to Sunday, from 18:30
                  <br />
                  The bar stays open until late
                </span>
              </p>

              <div className="mt-7">
                <a href={reserveHref} className={cn(btn.onPlum, "w-full sm:w-auto")}>
                  Reserve a Table
                </a>
                <p className="mt-3 text-[12.5px] leading-relaxed text-cream">
                  Or ask at reception, we keep a few tables for guests each evening.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

