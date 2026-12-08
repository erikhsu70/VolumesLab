// Standalone preview page (client, 06/12/2026: "Create a separate Landing
// Page: volumeslab.com/360test (don't index on the website), I want to see
// what the calendar looks like"). Unlinked, noindexed and disallowed in
// robots.txt. Shows the booking calendar for the 360 health check-up:
// 1-hour slots, Mondays 9:00-14:00 and Tuesdays 15:00-20:00. Availability
// is generated from those rules in the browser; the booked/held states and
// the Revolut payment step connect once the backend ships.

import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SiteChrome } from "@/components/site/SiteChrome";
import { canonical } from "@/lib/seo";
import { LINKS } from "@/lib/momence";

export const Route = createFileRoute("/360test")({
  component: BookingTestPage,
  head: () => ({
    meta: [
      { title: "Book your 360 health check-up, Volumes Lab Madrid" },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [canonical("/360test")],
  }),
});

const SLOT_HOURS: Record<number, number[]> = {
  1: [9, 10, 11, 12, 13], // Monday 9:00-14:00
  2: [15, 16, 17, 18, 19], // Tuesday 15:00-20:00
};

const DAY_LABEL = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTH_LABEL = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

interface Slot {
  day: Date;
  hour: number;
}

function mondayOfWeek(offsetWeeks: number): Date {
  const now = new Date();
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = (day.getDay() + 6) % 7; // days since Monday
  day.setDate(day.getDate() - diff + offsetWeeks * 7);
  return day;
}

function firstBookableWeek(): number {
  // Open on the first week that still has a slot in the future.
  const now = Date.now();
  for (let week = 0; week <= 3; week++) {
    for (const day of bookableDays(week)) {
      for (const hour of SLOT_HOURS[day.getDay()] ?? []) {
        if (slotDate(day, hour).getTime() > now) return week;
      }
    }
  }
  return 0;
}

function bookableDays(weekOffset: number): Date[] {
  const monday = mondayOfWeek(weekOffset);
  const tuesday = new Date(monday);
  tuesday.setDate(monday.getDate() + 1);
  return [monday, tuesday];
}

function slotDate(day: Date, hour: number): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour);
}

function formatDay(day: Date): string {
  return `${DAY_LABEL[day.getDay()]} ${day.getDate()} ${MONTH_LABEL[day.getMonth()]}`;
}

function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

function BookingTestPage() {
  const [weekOffset, setWeekOffset] = useState(firstBookableWeek);
  const [selected, setSelected] = useState<Slot | null>(null);
  // Payment destination for the 360 health check, edited in the CMS
  // (assessments → health-check → momenceUrl). Read at render time so the CMS
  // content applied by the root loader is in place. Empty only if the CMS is down.
  const PAYMENT_URL = LINKS["health-check"] ?? "";
  const days = useMemo(() => bookableDays(weekOffset), [weekOffset]);
  const now = new Date();

  return (
    <SiteChrome>
      <section className="flex flex-1 flex-col border-b border-border px-4 py-6 md:px-12 md:py-10">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
          <div className="flex flex-col gap-2 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Volumes Lab, Churruca 5, Madrid
            </p>
            <h1 className="font-display text-xl font-bold uppercase leading-tight">
              360 health check-up
            </h1>
            <p className="text-sm text-muted-foreground">
              60 minutes, results on the spot. Pick your slot.
            </p>
          </div>

          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest">
            <button
              type="button"
              onClick={() => setWeekOffset((w) => Math.max(0, w - 1))}
              disabled={weekOffset === 0}
              className="border border-border px-3 py-2 disabled:opacity-30"
            >
              ← Prev week
            </button>
            <button
              type="button"
              onClick={() => setWeekOffset((w) => Math.min(3, w + 1))}
              disabled={weekOffset === 3}
              className="border border-border px-3 py-2 disabled:opacity-30"
            >
              Next week →
            </button>
          </div>

          {days.map((day) => (
            <div key={day.toDateString()} className="flex flex-col gap-3">
              <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {formatDay(day)}
              </h2>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {(SLOT_HOURS[day.getDay()] ?? []).map((hour) => {
                  const start = slotDate(day, hour);
                  const past = start.getTime() <= now.getTime();
                  const isSelected =
                    selected &&
                    selected.day.toDateString() === day.toDateString() &&
                    selected.hour === hour;
                  return (
                    <button
                      key={hour}
                      type="button"
                      disabled={past}
                      onClick={() => setSelected({ day, hour })}
                      className={`border px-2 py-3 font-mono text-sm ${
                        isSelected
                          ? "border-foreground bg-foreground text-background"
                          : "border-border hover:border-foreground"
                      } disabled:opacity-25 disabled:hover:border-border`}
                    >
                      {formatHour(hour)}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="flex flex-col gap-3 border border-border bg-card px-6 py-5 text-center">
            {selected ? (
              <p className="font-mono text-xs uppercase tracking-widest">
                {formatDay(selected.day)}, {formatHour(selected.hour)}-
                {formatHour(selected.hour + 1)}
              </p>
            ) : (
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                No slot selected
              </p>
            )}
            <a
              href={selected && PAYMENT_URL ? PAYMENT_URL : undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={!selected || !PAYMENT_URL}
              onClick={(event) => {
                if (!selected || !PAYMENT_URL) event.preventDefault();
              }}
              className={`block w-full border border-border bg-foreground px-6 py-3 font-mono text-xs uppercase tracking-widest text-background ${
                selected && PAYMENT_URL
                  ? "hover:opacity-90"
                  : "pointer-events-none opacity-40"
              }`}
            >
              Continue to secure payment
            </a>
            <p className="text-xs text-muted-foreground">
              {selected
                ? "Opens Revolut's secure checkout in a new tab."
                : "Pick a slot to continue to payment."}
            </p>
          </div>
        </div>
      </section>
    </SiteChrome>
  );
}
