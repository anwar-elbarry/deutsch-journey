"use client";

import { useT } from "./LangProvider";

const DAYS = ["1", "2", "3", "4", "5", "6", "7"];
// 30 Nov 2026 is a Monday: used only to get localized weekday names.
const MONDAY = Date.UTC(2026, 10, 30);

export function weekdayNames(lang: "de" | "en"): string[] {
  return DAYS.map((_, i) =>
    new Date(MONDAY + i * 86400000).toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", { weekday: "short", timeZone: "UTC" }),
  );
}

/** Weekday checkboxes (day1 … day7) and an optional period (active_from, active_until) for a plan block. */
export default function ScheduleFields({
  days = "1234567",
  from,
  until,
}: {
  days?: string;
  from?: string | null;
  until?: string | null;
}) {
  const { t, lang } = useT();
  const names = weekdayNames(lang);
  return (
    <>
      <fieldset className="day-picker" style={{ gridColumn: "1 / -1" }}>
        <legend>{t("today.days")}</legend>
        {DAYS.map((d, i) => (
          <label key={d} className="day-toggle">
            <input type="checkbox" name={`day${d}`} defaultChecked={days.includes(d)} />
            <span>{names[i]}</span>
          </label>
        ))}
      </fieldset>
      <label>
        {t("today.activeFrom")}
        <input type="date" name="active_from" defaultValue={from ?? ""} />
      </label>
      <label>
        {t("today.activeUntil")}
        <input type="date" name="active_until" defaultValue={until ?? ""} />
      </label>
    </>
  );
}
