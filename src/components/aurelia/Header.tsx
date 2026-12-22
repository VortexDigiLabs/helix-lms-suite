"use client";
import Link from "next/link";
import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { ArrowUpRight, CalendarDays, Mail, Menu, Phone, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { hotel, navLinks, HELIX_URL } from "@/lib/aurelia-content";
import { useActiveSection, useBodyScrollLock, useDialogFocus } from "@/lib/aurelia-hooks";
import { btn } from "./ui";
import { Logo } from "./Logo";

const SECTION_IDS = ["experiences", "suites", "dining"];

type HeaderProps = {
  onBook: () => void;
};

export function Header({ onBook }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pendingTarget, setPendingTarget] = useState<string | null>(null);
  const activeSection = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useBodyScrollLock(menuOpen);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const menuRef = useDialogFocus(menuOpen, closeMenu);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (query.matches) setMenuOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (menuOpen || !pendingTarget) return;
    const target = pendingTarget;
    setPendingTarget(null);
    const frame = window.requestAnimationFrame(() => {
      if (target === "top") {
        window.scrollTo({ top: 0 });
        return;
      }
      document.getElementById(target)?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [menuOpen, pendingTarget]);

  const handleMenuLink = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) {
      closeMenu();
      return;
    }
    event.preventDefault();
    setPendingTarget(href.slice(1));
    closeMenu();
  };

  const openBookingFromMenu = () => {
    closeMenu();
    onBook();
  };

  const headerIsLight = !scrolled;

  return (
    <>
      <header
        inert={menuOpen}
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-[background-color,color,box-shadow] duration-500 ease-out",
          scrolled
            ? "bg-cream/95 text-ink shadow-[0_1px_0_0_rgba(35,31,32,0.08)] backdrop-blur-md"
            : cn("bg-transparent text-cream", headerIsLight && "on-dark"),
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-2 px-3.5 sm:gap-4 sm:px-8 lg:h-[86px] lg:px-12">
          <a href="#top" className="shrink-0 rounded-sm">
            <Logo />
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex xl:gap-9">
            {navLinks.map((link) => {
              const id = link.href.replace("#", "");
              const isActive = activeSection === id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative py-1 text-[12px] font-medium uppercase tracking-[0.18em] transition-colors duration-300",
                    "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100",
                    isActive
                      ? cn("after:scale-x-100", scrolled && "text-terracotta")
                      : "opacity-85 after:scale-x-0 hover:opacity-100",
                  )}
                >
                  {link.label}
                </a>
              );
            })}

            <Link
              href={HELIX_URL}
              className={cn(
                "group inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition duration-300",
                scrolled
                  ? "border-eucalyptus/45 bg-eucalyptus/12 text-ink hover:bg-eucalyptus hover:text-cream"
                  : "border-cream/40 bg-cream/10 text-cream hover:bg-cream hover:text-ink",
              )}
            >
              STAFF PORTAL
              <ArrowUpRight
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <Link
              href={HELIX_URL}
              className={cn(
                "inline-flex min-h-[36px] items-center gap-1 rounded-full border px-2.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] whitespace-nowrap transition lg:hidden",
                scrolled
                  ? "border-eucalyptus/45 bg-eucalyptus/15 text-ink"
                  : "border-cream/40 bg-cream/12 text-cream",
              )}
            >
              STAFF PORTAL
            </Link>

            <button
              type="button"
              onClick={onBook}
              aria-label="Book a stay"
              aria-haspopup="dialog"
              className={cn(btn.primary, "h-9 min-h-0 w-9 px-0 py-0 sm:hidden")}
            >
              <CalendarDays className="h-[16px] w-[16px]" aria-hidden="true" />
            </button>

            <span className="hidden sm:inline-flex">
              <button
                type="button"
                onClick={onBook}
                aria-haspopup="dialog"
                className={cn(
                  btn.primary,
                  "min-h-[44px] px-5 py-3 text-[11px] lg:min-h-[48px] lg:px-6 lg:text-[12px]",
                )}
              >
                Book a Stay
              </button>
            </span>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-current/25 transition duration-300 hover:bg-current/10 sm:h-11 sm:w-11 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div
          ref={menuRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="menu-enter fixed inset-0 z-[70] flex flex-col bg-cream text-ink lg:hidden"
        >
          <div className="mx-auto flex h-[72px] w-full max-w-[1320px] shrink-0 items-center justify-between gap-4 px-5 sm:px-8">
            <a href="#top" onClick={(event) => handleMenuLink(event, "#top")} className="shrink-0">
              <Logo />
            </a>
            <button
              type="button"
              onClick={closeMenu}
              data-autofocus
              aria-label="Close menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-ink/15 text-ink transition duration-300 hover:border-ink/40 hover:bg-ink/5"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="nice-scroll flex-1 overflow-y-auto overscroll-contain">
            <nav aria-label="Mobile" className="mx-auto flex w-full max-w-[1320px] flex-col px-5 pb-10 pt-3 sm:px-8 sm:pt-5">
              {navLinks.map((link, index) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(event) => handleMenuLink(event, link.href)}
                  className="group flex items-center justify-between gap-4 border-b border-ink/10 py-5"
                >
                  <span className="flex items-baseline gap-4 sm:gap-6">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-ink/75">
                      0{index + 1}
                    </span>
                    <span className="font-serif text-[34px] font-medium leading-none tracking-[-0.01em] transition-colors duration-300 group-hover:text-terracotta sm:text-[40px]">
                      {link.label}
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-ink/50 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-terracotta"
                  />
                </a>
              ))}

              <Link
                href={HELIX_URL}
                onClick={() => closeMenu()}
                className="group flex items-center justify-between gap-4 border-b border-ink/10 py-5"
              >
                <span className="flex items-baseline gap-4 sm:gap-6">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-ink/75">04</span>
                  <span className="flex flex-col gap-1.5">
                    <span className="font-serif text-[34px] font-medium leading-none tracking-[-0.01em] transition-colors duration-300 group-hover:text-terracotta sm:text-[40px]">
                      STAFF PORTAL
                    </span>
                    <span className="text-[12px] leading-snug text-ink/75">
                      Helix LMS Suite: training for The Cedar team
                    </span>
                  </span>
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-ink/50 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-terracotta"
                />
              </Link>

              <div className="mt-8 grid gap-3">
                <button
                  type="button"
                  onClick={openBookingFromMenu}
                  aria-haspopup="dialog"
                  className={cn(btn.primary, "w-full")}
                >
                  Book a Stay
                </button>
                <p className="text-center text-[11px] uppercase tracking-[0.2em] text-ink/75">
                  Best rates when you book direct
                </p>
              </div>

              <div className="mt-10 grid gap-2.5 text-[14px] text-ink/75">
                <a
                  href={hotel.phoneHref}
                  className="inline-flex w-fit items-center gap-2.5 underline decoration-ink/20 underline-offset-4 transition hover:text-terracotta hover:decoration-terracotta"
                >
                  <Phone className="h-4 w-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  {hotel.phoneDisplay}
                </a>
                <a
                  href={`mailto:${hotel.reservationsEmail}`}
                  className="inline-flex w-fit items-center gap-2.5 break-all underline decoration-ink/20 underline-offset-4 transition hover:text-terracotta hover:decoration-terracotta"
                >
                  <Mail className="h-4 w-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  {hotel.reservationsEmail}
                </a>
              </div>
            </nav>
          </div>
        </div>
      ) : null}
    </>
  );
}
