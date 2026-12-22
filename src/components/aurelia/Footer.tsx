"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { cn } from "@/lib/cn";
import { HELIX_URL, PUBLIC_CREDIT, hotel, mapsUrl } from "@/lib/aurelia-content";
import { Logo } from "./Logo";

const exploreLinks = [
  { label: "Suites", href: "#suites" },
  { label: "Dining & lounge", href: "#dining" },
  { label: "The Experience", href: "#experiences" },
  { label: "Guestbook", href: "#guestbook" },
];

const footerLink =
  "inline-flex w-fit items-center gap-1.5 text-[14px] leading-relaxed text-cream underline decoration-transparent underline-offset-4 transition duration-300 hover:decoration-cream";

const footerHeading =
  "text-[11px] font-semibold uppercase tracking-[0.24em] leading-none text-cream";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const [message, setMessage] = useState("");

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setStatus("error");
      setMessage("That email address does not look quite right. Would you check it for us?");
      return;
    }

    setStatus("success");
    setMessage(`Thank you, ${value} is on the list. The next letter from the courtyard will find you.`);
    setEmail("");
  };

  return (
    <footer
      aria-labelledby="footer-title"
      className="footer-surface on-dark relative isolate overflow-hidden text-cream"
    >
      <div aria-hidden="true" className="footer-scrim absolute inset-0 -z-10" />

      <div className="mx-auto max-w-[1320px] px-5 pb-8 pt-16 sm:px-8 sm:pt-20 lg:px-12 lg:pt-24">
        <h2 id="footer-title" className="sr-only">
          The Aurelia Boutique Hotel: contact, newsletter and staff links
        </h2>

        <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-x-10">
          <div className="md:col-span-2 lg:col-span-4">
            <a href="#top" className="inline-flex rounded-sm">
              <Logo />
            </a>

            <p className="mt-6 max-w-sm text-[15px] leading-[1.8] text-cream">
              A fourteen-room boutique house on a quiet tree-lined avenue in Fourways, Johannesburg, keeping good company, good coffee and unhurried hospitality since 2019.
            </p>

            <address className="mt-8 not-italic">
              <h3 className={footerHeading}>Find us</h3>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-fit max-w-xs items-start gap-2.5 text-[14.5px] leading-[1.7] text-cream underline decoration-transparent underline-offset-4 transition duration-300 hover:decoration-cream"
              >
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-amber" strokeWidth={1.6} aria-hidden="true" />
                <span>
                  {hotel.address.street}
                  <br />
                  {hotel.address.suburb}, {hotel.address.city} {hotel.address.postal}
                  <br />
                  {hotel.address.country}
                </span>
              </a>
            </address>
          </div>

          <nav aria-label="Explore" className="lg:col-span-2">
            <h3 className={footerHeading}>Explore</h3>
            <ul className="mt-4 space-y-3">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={footerLink}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h3 className={footerHeading}>Good to know</h3>
            <ul className="mt-4 space-y-3.5 text-[14px] leading-relaxed text-cream">
              <li>
                Check-in from 14:00
                <br />
                Check-out by 11:00
              </li>
              <li>
                <a href={hotel.phoneHref} className={footerLink}>
                  {hotel.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${hotel.reservationsEmail}`} className={cn(footerLink, "break-all")}>
                  {hotel.reservationsEmail}
                </a>
              </li>
              <li className="text-[13px]">
                Reception is staffed around the clock. Reservations answer from 08:00 to 20:00 SAST.
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <h3 className={footerHeading}>Letters from the courtyard</h3>
            <p className="mt-4 max-w-sm text-[14.5px] leading-[1.8] text-cream">
              A letter every other month: what is good in Fourways, what is cooking in the kitchen, and the occasional room offer for those who read to the end.
            </p>

            <form onSubmit={handleSubscribe} noValidate className="mt-5">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address for the newsletter
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col">
                <input
                  id="newsletter-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status !== "idle") {
                      setStatus("idle");
                      setMessage("");
                    }
                  }}
                  aria-invalid={status === "error"}
                  aria-describedby="newsletter-status"
                  className={cn(
                    "h-12 w-full rounded-lg border bg-transparent px-4 text-[15px] text-cream placeholder:text-cream/55 transition duration-300 focus:border-cream",
                    status === "error" ? "border-cream" : "border-cream/35",
                  )}
                />
                <button
                  type="submit"
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-cream px-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink transition duration-300 hover:bg-amber hover:text-ink"
                >
                  Subscribe
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <p
                id="newsletter-status"
                role={status === "error" ? "alert" : "status"}
                aria-live="polite"
                className={cn(
                  "mt-3 min-h-[1.4rem] text-[13px] leading-relaxed text-cream",
                  status === "error" && "font-medium",
                )}
              >
                {message || "No noise. Unsubscribe whenever you like."}
              </p>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-cream/25 pt-6 text-[12px] leading-relaxed text-cream md:flex-row md:items-center md:justify-between md:gap-8">
          <p>© 2026 The Aurelia Boutique Hotel · Fourways, Johannesburg</p>
          <p className="text-cream/90">{PUBLIC_CREDIT}</p>
          <Link
            href={HELIX_URL}
            className="group inline-flex w-fit items-center gap-1.5 font-semibold uppercase tracking-[0.14em] text-cream underline decoration-cream/45 underline-offset-4 transition duration-300 hover:decoration-cream"
          >
            STAFF PORTAL
            <ArrowUpRight
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </footer>
  );
}
