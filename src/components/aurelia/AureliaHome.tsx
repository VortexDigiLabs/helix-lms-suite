"use client";
import { useCallback, useState } from "react";
import { BookingDrawer } from "./BookingDrawer";
import { Dining } from "./Dining";
import { Experience } from "./Experience";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { SuiteDrawer } from "./SuiteDrawer";
import { Suites } from "./Suites";
import { Testimonials } from "./Testimonials";
import { suites } from "@/lib/aurelia-content";

type Panel =
  | { type: "suite"; suiteId: string }
  | { type: "booking"; suiteId?: string }
  | null;

export default function AureliaHome() {
  const [panel, setPanel] = useState<Panel>(null);
  const [bookingKey, setBookingKey] = useState(0);

  const closePanel = useCallback(() => setPanel(null), []);

  const openSuite = useCallback((suiteId: string) => {
    setPanel({ type: "suite", suiteId });
  }, []);

  const openBooking = useCallback((suiteId?: string) => {
    setBookingKey((previous) => previous + 1);
    setPanel({ type: "booking", suiteId });
  }, []);

  const activeSuite =
    panel?.type === "suite" ? (suites.find((suite) => suite.id === panel.suiteId) ?? null) : null;

  return (
    <div className="aurelia-site min-h-screen bg-cream text-ink">
      <div inert={panel !== null}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-lg focus:bg-terracotta focus:px-5 focus:text-[12px] focus:font-semibold focus:uppercase focus:tracking-[0.16em] focus:text-cream focus:shadow-card"
        >
          Skip to content
        </a>

        <Header onBook={openBooking} />

        <main id="main" tabIndex={-1} className="outline-none">
          <Hero onBook={openBooking} />
          <Experience />
          <Suites onViewSuite={openSuite} />
          <Dining />
          <Testimonials />
        </main>

        <Footer />
      </div>

      {activeSuite ? (
        <SuiteDrawer
          key={activeSuite.id}
          suite={activeSuite}
          onClose={closePanel}
          onCheckAvailability={(suite) => openBooking(suite.id)}
        />
      ) : null}

      {panel?.type === "booking" ? (
        <BookingDrawer
          key={`booking-${bookingKey}`}
          preferredSuiteId={panel.suiteId}
          onClose={closePanel}
        />
      ) : null}
    </div>
  );
}
