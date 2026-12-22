"use client";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, LoaderCircle, Mail } from "lucide-react";
import { cn } from "@/lib/cn";
import { hotel, suites, type Suite } from "@/lib/aurelia-content";
import {
  addNights,
  formatGuests,
  formatNights,
  formatStayDate,
  formatZAR,
  isValidISO,
  nightsBetween,
  suggestedStay,
  todayISO,
} from "@/lib/aurelia-dates";
import { btn } from "./ui";
import { Drawer, DrawerFooter, DrawerHeader } from "./Drawer";

type BookingDrawerProps = {
  preferredSuiteId?: string;
  onClose: () => void;
};

type Step = "dates" | "results" | "details" | "review";

type FieldErrors = Partial<
  Record<"checkIn" | "checkOut" | "guests" | "firstName" | "lastName" | "email" | "phone", string>
>;

type FormState = {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  preference: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  notes: string;
};

const STEP_ORDER: Step[] = ["dates", "results", "details", "review"];

const STEP_LABELS: Record<Step, string> = {
  dates: "Dates",
  results: "Suites",
  details: "Details",
  review: "Send",
};

const STEP_INDEX: Record<Step, number> = { dates: 0, results: 1, details: 2, review: 3 };

const inputClass =
        "h-12 w-full rounded-lg border border-ink/15 bg-cream px-3.5 text-[15px] text-ink transition duration-300 placeholder:text-ink/65 focus:border-terracotta";

const textareaClass =
  "min-h-[104px] w-full resize-y rounded-lg border border-ink/15 bg-cream px-3.5 py-3 text-[15px] leading-relaxed text-ink transition duration-300 placeholder:text-ink/60 focus:border-terracotta";

function Field({
  label,
  htmlFor,
  error,
  optional = false,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="flex items-baseline justify-between gap-3 text-[10.5px] font-semibold uppercase leading-none tracking-[0.18em] text-ink/70"
      >
        <span>{label}</span>
        {optional ? (
          <span className="text-[10px] font-medium normal-case tracking-normal text-ink/75">
            Optional
          </span>
        ) : null}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={`${htmlFor}-error`} className="mt-1.5 text-[12.5px] font-medium leading-snug text-terracotta">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function StepRail({ step }: { step: Step }) {
  const current = STEP_INDEX[step];

  return (
    <ol aria-label="Booking request progress" className="flex flex-wrap items-center gap-x-2 gap-y-2">
      {STEP_ORDER.map((key, index) => {
        const done = index < current;
        const active = index === current;

        return (
          <li
            key={key}
            aria-current={active ? "step" : undefined}
            className="flex items-center gap-2"
          >
            <span
              aria-hidden="true"
              className={cn(
                "inline-flex h-5 w-5 items-center justify-center rounded-full border text-[9.5px] font-semibold leading-none",
                done
                  ? "border-terracotta bg-terracotta text-cream"
                  : active
                    ? "border-terracotta text-ink"
                    : "border-ink/30 text-ink/70",
              )}
            >
              {done ? <Check className="h-3 w-3" strokeWidth={2.4} /> : index + 1}
            </span>
            <span
              className={cn(
                "text-[10px] font-semibold uppercase tracking-[0.16em]",
                active ? "text-ink" : done ? "text-ink/80" : "text-ink/70",
              )}
            >
              {STEP_LABELS[key]}
            </span>
            {index < STEP_ORDER.length - 1 ? (
              <span aria-hidden="true" className="ml-1 h-px w-3 bg-ink/20 sm:w-5" />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Check Availability drawer.
 *
 * Dates → suite shortlist → guest details → a reviewed request that the
 * guest sends from their own email app. Nothing is charged or held here,
 * and the copy says so plainly.
 */
export function BookingDrawer({ preferredSuiteId, onClose }: BookingDrawerProps) {
  const stay = useMemo(() => suggestedStay(), []);
  const today = useMemo(() => todayISO(), []);
  const initialPreference = prefsSuiteExists(preferredSuiteId) ? (preferredSuiteId as string) : "any";

  const [form, setForm] = useState<FormState>({
    checkIn: stay.checkIn,
    checkOut: stay.checkOut,
    adults: 2,
    children: 0,
    preference: initialPreference,
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [step, setStep] = useState<Step>("dates");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [checking, setChecking] = useState(false);
  const [selectedSuiteId, setSelectedSuiteId] = useState<string | null>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const timerRef = useRef<number | null>(null);

  /* Clear the short "checking" pause if the drawer closes mid-flight. */
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  /* Move focus to the new step's heading so the change is announced. */
  useEffect(() => {
    if (step === "dates") return;
    const timer = window.setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 80);
    return () => window.clearTimeout(timer);
  }, [step]);

  const nights =
    isValidISO(form.checkIn) && isValidISO(form.checkOut)
      ? Math.max(0, nightsBetween(form.checkIn, form.checkOut))
      : 0;
  const guests = form.adults + form.children;

  const matchingSuites = useMemo(
    () =>
      suites.filter(
        (suite) =>
          suite.maxGuests >= guests && (form.preference === "any" || suite.id === form.preference),
      ),
    [guests, form.preference],
  );

  const preferredSuite =
    form.preference === "any" ? null : (suites.find((suite) => suite.id === form.preference) ?? null);
  const selectedSuite = selectedSuiteId
    ? (suites.find((suite) => suite.id === selectedSuiteId) ?? null)
    : null;

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function clearErrors(...keys: (keyof FieldErrors)[]) {
    if (keys.length === 0) return;
    setErrors((previous) => {
      const next = { ...previous };
      let changed = false;
      for (const key of keys) {
        if (next[key]) {
          delete next[key];
          changed = true;
        }
      }
      return changed ? next : previous;
    });
  }

  function handleCheckInChange(value: string) {
    setForm((previous) => {
      const arrivalOk = isValidISO(value);
      const departureOk = isValidISO(previous.checkOut);
      const leavesTooEarly =
        arrivalOk && departureOk ? nightsBetween(value, previous.checkOut) < 1 : false;
      return {
        ...previous,
        checkIn: value,
        checkOut: leavesTooEarly && arrivalOk ? addNights(value, 3) : previous.checkOut,
      };
    });
    clearErrors("checkIn", "checkOut");
  }

  function validateDates(): FieldErrors {
    const found: FieldErrors = {};

    if (!form.checkIn || !isValidISO(form.checkIn)) {
      found.checkIn = "Please choose your arrival date.";
    } else if (form.checkIn < today) {
      found.checkIn = "Arrival cannot be in the past, please choose today or later.";
    }

    if (!form.checkOut || !isValidISO(form.checkOut)) {
      found.checkOut = "Please choose your departure date.";
    } else if (isValidISO(form.checkIn) && nightsBetween(form.checkIn, form.checkOut) < 1) {
      found.checkOut = "Departure needs to be at least one night after arrival.";
    } else if (!found.checkIn && nights > 21) {
      found.checkOut =
        "For stays longer than 21 nights, please email reservations@theaurelia.co.za and we'll look after you personally.";
    }

    if (form.adults < 1 || form.adults > 4 || form.children < 0 || form.children > 2) {
      found.guests = "We can host one to four adults and up to two children in a single request.";
    }

    return found;
  }

  function handleCheckAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const found = validateDates();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setChecking(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setChecking(false);
      setStep("results");
    }, 700);
  }

  function chooseSuite(suite: Suite) {
    setSelectedSuiteId(suite.id);
    clearErrors();
    setStep("details");
  }

  function validateDetails(): FieldErrors {
    const found: FieldErrors = {};

    if (!form.firstName.trim()) found.firstName = "Please tell us your first name.";
    if (!form.lastName.trim()) found.lastName = "Please add your surname.";

    const email = form.email.trim();
    if (!email) {
      found.email = "We need an email address to reply to you.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      found.email = "That email address doesn't look right. Please check it.";
    }

    const phone = form.phone.trim();
    if (phone && !/^[+()\-\s\d]{7,20}$/.test(phone)) {
      found.phone = "Please use digits, spaces and + ( ) - only.";
    }

    return found;
  }

  function handleReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSuite) {
      setStep("results");
      return;
    }

    const found = validateDetails();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setStep("review");
  }

  function resetRequest() {
    setForm({
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      adults: 2,
      children: 0,
      preference: initialPreference,
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      notes: "",
    });
    setSelectedSuiteId(null);
    setErrors({});
    setChecking(false);
    setStep("dates");
  }

  const reviewRows = selectedSuite
    ? [
        { label: "Suite", value: selectedSuite.name },
        { label: "Arrival", value: formatStayDate(form.checkIn) },
        { label: "Departure", value: formatStayDate(form.checkOut) },
        { label: "Stay", value: `${formatNights(nights)} · ${formatGuests(form.adults, form.children)}` },
        { label: "Name", value: `${form.firstName.trim()} ${form.lastName.trim()}`.trim() },
        { label: "Email", value: form.email.trim() },
        ...(form.phone.trim() ? [{ label: "Phone", value: form.phone.trim() }] : []),
        ...(form.notes.trim() ? [{ label: "Notes", value: form.notes.trim() }] : []),
        { label: "Estimated total", value: formatZAR(selectedSuite.rate * nights) },
      ]
    : [];

  const mailtoHref = useMemo(() => {
    if (!selectedSuite) return null;

    const subject = `Booking request, ${selectedSuite.name}, ${formatStayDate(form.checkIn)} to ${formatStayDate(form.checkOut)}`;
    const body = [
      "Hello Aurelia team,",
      "",
      "I would like to request the following stay:",
      "",
      `Suite: ${selectedSuite.name}`,
      `Arrival: ${formatStayDate(form.checkIn)}`,
      `Departure: ${formatStayDate(form.checkOut)}`,
      `Nights: ${nights}`,
      `Guests: ${formatGuests(form.adults, form.children)}`,
      `Indicative total: ${formatZAR(selectedSuite.rate * nights)} (breakfast and taxes included)`,
      "",
      `Name: ${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
      `Email: ${form.email.trim()}`,
      form.phone.trim() ? `Phone: ${form.phone.trim()}` : null,
      form.notes.trim() ? `Anything else: ${form.notes.trim()}` : null,
      "",
      "Please confirm availability and the next steps. Thank you.",
    ].filter((line): line is string => line !== null);

    return `mailto:${hotel.reservationsEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.join("\n"))}`;
  }, [selectedSuite, form, nights]);

  const backLinkClass =
    "group inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/70 underline decoration-ink/25 underline-offset-4 transition duration-300 hover:text-terracotta hover:decoration-terracotta";

  const quietNoteClass =
    "text-[11.5px] font-semibold uppercase tracking-[0.16em] text-ink/70 underline decoration-ink/25 underline-offset-4 transition duration-300 hover:text-terracotta hover:decoration-terracotta";

  return (
    <Drawer labelledBy="booking-title" onClose={onClose}>
      <DrawerHeader id="booking-title" eyebrow="Reservations" title="Check availability" onClose={onClose} />

      <div className="nice-scroll flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-5 sm:px-7">
        {step === "dates" ? null : <StepRail step={step} />}

        {/* ------------------------------------------------ 1 · Dates */}
        {step === "dates" ? (
          <form id="booking-dates-form" noValidate onSubmit={handleCheckAvailability} aria-busy={checking} className="space-y-6">
            <div>
              <h3
                ref={headingRef}
                tabIndex={-1}
                className="font-serif text-[25px] font-medium leading-[1.1] tracking-[-0.01em] outline-none"
              >
                When would you like to stay?
              </h3>
              <p className="mt-2 text-[14px] leading-[1.75] text-ink/70">
                Choose your dates and we&rsquo;ll show you which suites can take you in. Rates include
                breakfast and taxes.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Arrival" htmlFor="booking-checkin" error={errors.checkIn}>
                <input
                  id="booking-checkin"
                  data-autofocus
                  type="date"
                  required
                  min={today}
                  value={form.checkIn}
                  onChange={(event) => handleCheckInChange(event.target.value)}
                  aria-invalid={Boolean(errors.checkIn)}
                  aria-describedby={errors.checkIn ? "booking-checkin-error" : undefined}
                  className={cn(inputClass, errors.checkIn && "border-terracotta")}
                />
              </Field>

              <Field label="Departure" htmlFor="booking-checkout" error={errors.checkOut}>
                <input
                  id="booking-checkout"
                  type="date"
                  required
                  min={isValidISO(form.checkIn) ? addNights(form.checkIn, 1) : today}
                  value={form.checkOut}
                  onChange={(event) => {
                    updateField("checkOut", event.target.value);
                    clearErrors("checkOut");
                  }}
                  aria-invalid={Boolean(errors.checkOut)}
                  aria-describedby={errors.checkOut ? "booking-checkout-error" : undefined}
                  className={cn(inputClass, errors.checkOut && "border-terracotta")}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Adults" htmlFor="booking-adults">
                <select
                  id="booking-adults"
                  value={form.adults}
                  onChange={(event) => {
                    updateField("adults", Number(event.target.value));
                    clearErrors("guests");
                  }}
                  className={inputClass}
                >
                  {[1, 2, 3, 4].map((count) => (
                    <option key={count} value={count}>
                      {count} {count === 1 ? "adult" : "adults"}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Children" htmlFor="booking-children">
                <select
                  id="booking-children"
                  value={form.children}
                  onChange={(event) => {
                    updateField("children", Number(event.target.value));
                    clearErrors("guests");
                  }}
                  className={inputClass}
                >
                  {[0, 1, 2].map((count) => (
                    <option key={count} value={count}>
                      {count} {count === 1 ? "child" : "children"}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Suite preference" htmlFor="booking-preference" optional>
              <select
                id="booking-preference"
                value={form.preference}
                onChange={(event) => updateField("preference", event.target.value)}
                className={inputClass}
              >
                <option value="any">No preference, show me what fits</option>
                {suites.map((suite) => (
                  <option key={suite.id} value={suite.id}>
                    {suite.name} · {suite.sleeps}
                  </option>
                ))}
              </select>
            </Field>

            <p
              aria-live="polite"
              className="rounded-xl bg-sand/55 px-4 py-3.5 text-[13.5px] leading-relaxed text-ink/80"
            >
              {nights > 0 ? (
                <>
                  <span className="font-semibold text-ink">{formatNights(nights)}</span> ·{" "}
                  {formatGuests(form.adults, form.children)} · arriving {formatStayDate(form.checkIn)}
                </>
              ) : (
                "Choose your dates to see the length of your stay."
              )}
            </p>

            {errors.guests ? (
              <p className="text-[12.5px] font-medium leading-snug text-terracotta">{errors.guests}</p>
            ) : null}
          </form>
        ) : null}

        {/* ---------------------------------------------- 2 · Suites */}
        {step === "results" ? (
          <div>
            <button
              type="button"
              onClick={() => {
                clearErrors();
                setStep("dates");
              }}
              className={backLinkClass}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Change dates
            </button>

            <h3
              ref={headingRef}
              tabIndex={-1}
              className="mt-4 font-serif text-[27px] font-medium leading-[1.08] tracking-[-0.01em] outline-none"
            >
              {matchingSuites.length > 0 ? "These suites can take you in." : "Let's find you the right fit."}
            </h3>

            <p className="mt-2 text-[14px] leading-[1.7] text-ink/70">
              {formatStayDate(form.checkIn)} → {formatStayDate(form.checkOut)} ·{" "}
              {formatNights(nights)} · {formatGuests(form.adults, form.children)}
            </p>

            {matchingSuites.length > 0 ? (
              <>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink/70">
                  Indicative availability. We confirm your suite and rate personally, normally within two
                  hours during reception hours.
                </p>

                <ul className="mt-5 space-y-3">
                  {matchingSuites.map((suite) => {
                    const total = suite.rate * nights;

                    return (
                      <li key={suite.id} className="rounded-xl border border-ink/10 bg-cream p-3.5">
                        <div className="flex gap-3.5">
                          <img
                            src={suite.image}
                            alt=""
                            width={800}
                            height={1000}
                            loading="lazy"
                            className="h-[96px] w-[76px] shrink-0 rounded-lg object-cover"
                          />

                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold uppercase leading-none tracking-[0.18em] text-ink/70">
                              {suite.size} · {suite.sleeps}
                            </p>
                            <h4 className="mt-1.5 font-serif text-[22px] font-medium leading-[1.05]">
                              {suite.name}
                            </h4>
                            <p className="mt-1 text-[12.5px] leading-snug text-ink/70">
                              {suite.bed} · {suite.outlook}
                            </p>

                            <div className="mt-3 flex flex-wrap items-end justify-between gap-2.5">
                              <p className="text-[12.5px] leading-snug text-ink/70">
                                <span className="text-[15px] font-semibold text-ink">
                                  {formatZAR(total)}
                                </span>{" "}
                                total
                                <span className="block">
                                  {formatZAR(suite.rate)} × {formatNights(nights)}
                                </span>
                              </p>

                              <button
                                type="button"
                                onClick={() => chooseSuite(suite)}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-terracotta px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-cream transition duration-300 hover:bg-amber hover:text-ink"
                              >
                                Request this suite
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <div className="mt-5 rounded-xl bg-sand/55 px-5 py-5">
                <p className="text-[14.5px] leading-[1.75] text-ink/80">
                  {preferredSuite
                    ? `${preferredSuite.name} sleeps ${preferredSuite.maxGuests}, so it isn't quite right for a party of ${guests}. `
                    : `We don't have a single suite that comfortably sleeps a party of ${guests}. `}
                  {form.preference !== "any"
                    ? "See the other suites, or write to us, we look after larger parties by pairing rooms."
                    : "Write to us and we'll pair two rooms or suggest the best alternative. We arrange it often."}
                </p>

                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  {form.preference !== "any" ? (
                    <button
                      type="button"
                      onClick={() => updateField("preference", "any")}
                      className={cn(btn.outlineDark, "w-full sm:w-auto")}
                    >
                      See all suites
                    </button>
                  ) : null}

                  <a
                    href={`mailto:${hotel.reservationsEmail}?subject=${encodeURIComponent("Booking enquiry, The Aurelia")}`}
                    className={cn(btn.primary, "w-full sm:w-auto")}
                  >
                    Email reservations
                  </a>
                </div>
              </div>
            )}
          </div>
        ) : null}

        {/* --------------------------------------------- 3 · Details */}
        {step === "details" ? (
          <div>
            <button type="button" onClick={() => setStep("results")} className={backLinkClass}>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to suites
            </button>

            <h3
              ref={headingRef}
              tabIndex={-1}
              className="mt-4 font-serif text-[27px] font-medium leading-[1.08] tracking-[-0.01em] outline-none"
            >
              Almost there, who shall we expect?
            </h3>
            <p className="mt-2 text-[14px] leading-[1.7] text-ink/70">
              We&rsquo;ll only use these details to answer this request. No deposit is taken now.
            </p>

            <div className="mt-5 rounded-xl bg-sand/55 px-4 py-4 text-[13.5px] leading-relaxed text-ink/80">
              <p className="font-semibold text-ink">{selectedSuite?.name ?? "Your suite"}</p>
              <p className="mt-1">
                {formatStayDate(form.checkIn)} → {formatStayDate(form.checkOut)} ·{" "}
                {formatNights(nights)} · {formatGuests(form.adults, form.children)}
              </p>
              <p className="mt-1">
                Estimated total{" "}
                <span className="font-semibold text-ink">
                  {selectedSuite ? formatZAR(selectedSuite.rate * nights) : " - "}
                </span>{" "}
                · breakfast &amp; taxes included
              </p>
            </div>

            <form id="booking-details-form" noValidate onSubmit={handleReview} className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="First name" htmlFor="booking-first" error={errors.firstName}>
                <input
                  id="booking-first"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  placeholder="Lindiwe"
                  value={form.firstName}
                  onChange={(event) => {
                    updateField("firstName", event.target.value);
                    clearErrors("firstName");
                  }}
                  aria-invalid={Boolean(errors.firstName)}
                  aria-describedby={errors.firstName ? "booking-first-error" : undefined}
                  className={cn(inputClass, errors.firstName && "border-terracotta")}
                />
              </Field>

              <Field label="Surname" htmlFor="booking-last" error={errors.lastName}>
                <input
                  id="booking-last"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Mokoena"
                  value={form.lastName}
                  onChange={(event) => {
                    updateField("lastName", event.target.value);
                    clearErrors("lastName");
                  }}
                  aria-invalid={Boolean(errors.lastName)}
                  aria-describedby={errors.lastName ? "booking-last-error" : undefined}
                  className={cn(inputClass, errors.lastName && "border-terracotta")}
                />
              </Field>

              <Field label="Email" htmlFor="booking-email" error={errors.email} className="sm:col-span-2">
                <input
                  id="booking-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(event) => {
                    updateField("email", event.target.value);
                    clearErrors("email");
                  }}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "booking-email-error" : undefined}
                  className={cn(inputClass, errors.email && "border-terracotta")}
                />
              </Field>

              <Field label="Phone" htmlFor="booking-phone" error={errors.phone} optional className="sm:col-span-2">
                <input
                  id="booking-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+27 82 555 0142"
                  value={form.phone}
                  onChange={(event) => {
                    updateField("phone", event.target.value);
                    clearErrors("phone");
                  }}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "booking-phone-error" : undefined}
                  className={cn(inputClass, errors.phone && "border-terracotta")}
                />
              </Field>

              <Field
                label="Anything we should know?"
                htmlFor="booking-notes"
                optional
                className="sm:col-span-2"
              >
                <textarea
                  id="booking-notes"
                  name="notes"
                  rows={3}
                  maxLength={500}
                  placeholder="An early arrival, a birthday, a favourite pillow, we'll do our best."
                  value={form.notes}
                  onChange={(event) => updateField("notes", event.target.value)}
                  className={textareaClass}
                />
              </Field>
            </form>

            <p className="mt-4 text-[12px] leading-relaxed text-ink/70">
              Sending a request does not confirm a booking. We&rsquo;ll reply by email to confirm your
              suite, rate and payment details.
            </p>
          </div>
        ) : null}

        {/* ---------------------------------------------- 4 · Review */}
        {step === "review" ? (
          <div>
            <span
              aria-hidden="true"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-terracotta text-cream"
            >
              <Check className="h-5 w-5" strokeWidth={2} />
            </span>

            <h3
              ref={headingRef}
              tabIndex={-1}
              className="mt-5 font-serif text-[30px] font-medium leading-[1.05] tracking-[-0.01em] outline-none"
            >
              Your request is ready{form.firstName.trim() ? `, ${form.firstName.trim()}` : ""}.
            </h3>
            <p className="mt-3 text-[15px] leading-[1.8] text-ink/75">
              Send it to our reservations team and we&rsquo;ll confirm your suite and the best available
              rate, normally within two hours, between 08:00 and 20:00 SAST.
            </p>

            <div className="mt-6 rounded-xl border border-ink/10 bg-cream px-5 py-5">
              <p className="text-[10.5px] font-semibold uppercase leading-none tracking-[0.2em] text-ink/70">
                Your request
              </p>
              <p className="mt-3 font-serif text-[27px] font-medium leading-[1.05]">
                {selectedSuite?.name ?? "Suite request"}
              </p>

              <dl className="mt-4 space-y-2.5 text-[13.5px] leading-snug">
                {reviewRows.map((row) => (
                  <div key={row.label} className="flex items-start justify-between gap-4">
                    <dt className="shrink-0 text-ink/70">{row.label}</dt>
                    <dd className="break-words text-right font-medium text-ink">{row.value}</dd>
                  </div>
                ))}
              </dl>

              <p className="mt-4 border-t border-ink/10 pt-3 text-[12px] leading-relaxed text-ink/70">
                Rates are indicative, in South African rand, and include breakfast and taxes.
              </p>
            </div>

            {mailtoHref ? (
              <a href={mailtoHref} className={cn(btn.primary, "mt-5 w-full")}>
                Send Request by Email
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}

            <a href={hotel.phoneHref} className={cn(btn.outlineDark, "mt-3 w-full")}>
              Or call {hotel.phoneDisplay}
            </a>

            <p className="mt-3.5 text-[12px] leading-relaxed text-ink/70">
              Your email app will open with everything filled in. Nothing is charged, and no booking is
              confirmed until we reply.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button type="button" onClick={() => setStep("details")} className={quietNoteClass}>
                Edit details
              </button>
              <button type="button" onClick={resetRequest} className={quietNoteClass}>
                Start a new request
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Persistent action bar for the form steps */}
      {step === "dates" ? (
        <DrawerFooter>
          <button
            type="submit"
            form="booking-dates-form"
            disabled={checking}
            className={cn(btn.primary, "w-full disabled:cursor-wait disabled:opacity-80")}
          >
            {checking ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                Checking availability…
              </>
            ) : (
              <>
                Check Availability
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
          <p className="mt-2.5 text-center text-[11.5px] leading-relaxed text-ink/70">
            No payment now. We&rsquo;ll confirm your suite and rate personally.
          </p>
        </DrawerFooter>
      ) : null}

      {step === "details" ? (
        <DrawerFooter>
          <button type="submit" form="booking-details-form" className={cn(btn.primary, "w-full")}>
            Review Request
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <p className="mt-2.5 text-center text-[11.5px] leading-relaxed text-ink/70">
            No payment now. Nothing is held until we reply.
          </p>
        </DrawerFooter>
      ) : null}
    </Drawer>
  );
}

/** Guard so a stale or unknown suite id can never become a preference. */
function prefsSuiteExists(suiteId: string | undefined): boolean {
  return Boolean(suiteId && suites.some((suite) => suite.id === suiteId));
}

