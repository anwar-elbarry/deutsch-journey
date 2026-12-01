import type { T } from "./i18n";
import { nicosLevelEnds } from "./seed";

/** Explains when an automatic milestone ticks itself, e.g. "… reaches lesson 76 …". */
export function autoHint(t: T, auto: string | null, nicosTotal: number): string | undefined {
  if (!auto) return undefined;
  const ends = nicosLevelEnds(nicosTotal);
  const when =
    auto === "routine"
      ? t("tasks.autoRoutine")
      : auto === "first_mock"
        ? t("tasks.autoMock")
        : auto in ends
          ? t("tasks.autoNicos", { n: ends[auto as keyof typeof ends] })
          : undefined;
  return when ? `${when} ${t("tasks.autoManual")}` : undefined;
}
