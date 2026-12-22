/**
 * Date + currency helpers for the booking flow.
 * Dates are handled as plain "YYYY-MM-DD" strings and compared in UTC,
 * which keeps night counts exact regardless of the visitor's timezone.
 */

const pad = (value: number) => String(value).padStart(2, "0");

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1));
}

export function isValidISO(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const date = parseISODate(iso);
  if (Number.isNaN(date.getTime())) return false;
  return date.toISOString().slice(0, 10) === iso;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addNights(iso: string, nights: number): string {
  const date = parseISODate(iso);
  date.setUTCDate(date.getUTCDate() + nights);
  return date.toISOString().slice(0, 10);
}

export function nightsBetween(arrivalISO: string, departureISO: string): number {
  const arrival = parseISODate(arrivalISO).getTime();
  const departure = parseISODate(departureISO).getTime();
  if (Number.isNaN(arrival) || Number.isNaN(departure)) return 0;
  return Math.round((departure - arrival) / 86_400_000);
}

const stayFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatStayDate(iso: string): string {
  if (!isValidISO(iso)) return " - ";
  return stayFormatter.format(parseISODate(iso));
}

export function formatNights(nights: number): string {
  return `${nights} night${nights === 1 ? "" : "s"}`;
}

export function formatGuests(adults: number, children: number): string {
  const parts = [`${adults} adult${adults === 1 ? "" : "s"}`];
  if (children > 0) parts.push(`${children} child${children === 1 ? "" : "ren"}`);
  return parts.join(", ");
}

export function formatZAR(amount: number): string {
  return `R${Math.round(amount).toLocaleString("en-US")}`;
}

/**
 * A graceful default: the first Friday at least three weeks from today,
 * for three nights. Guests can change everything in the drawer.
 */
export function suggestedStay(reference = new Date()): { checkIn: string; checkOut: string } {
  const arrival = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate());
  arrival.setDate(arrival.getDate() + 21);
  while (arrival.getDay() !== 5) arrival.setDate(arrival.getDate() + 1);
  const checkIn = toISODate(arrival);
  return { checkIn, checkOut: addNights(checkIn, 3) };
}

