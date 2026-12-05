// Date formatting for things that happen in Dehradun (events).
//
// Pages render on the server, and the server may run in UTC — formatting
// without an explicit timeZone would show a 6:00 pm event as 12:30 pm.
// Always format event dates in IST.

export const IST = "Asia/Kolkata";

type DateInput = Date | string;
const toDate = (d: DateInput) => (d instanceof Date ? d : new Date(d));

// Building a formatter is slow on cheap phones (the first one with a time
// zone loads ICU's zone data), and many pages import this file only for IST
// or one helper. So each formatter is made on first use, not at import.
function istFormat(options: Intl.DateTimeFormatOptions) {
  let formatter: Intl.DateTimeFormat | undefined;
  return (d: DateInput) => {
    formatter ??= new Intl.DateTimeFormat("en-IN", { timeZone: IST, ...options });
    return formatter.format(toDate(d));
  };
}

/** "07" */
export const eventDay = istFormat({ day: "2-digit" });
/** "Oct" */
export const eventMonth = istFormat({ month: "short" });
/** "Sat" */
export const eventWeekday = istFormat({ weekday: "short" });
/** "Sat, 12 Oct" */
export const eventShortDate = istFormat({ weekday: "short", day: "numeric", month: "short" });
/** "Saturday, 12 October 2026" */
export const eventLongDate = istFormat({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
/** "6:00 pm" */
export const eventTime = istFormat({ hour: "numeric", minute: "2-digit" });

/** Google Maps search link for a venue in Dehradun (no API key needed). */
export function mapsSearchUrl(...parts: (string | null | undefined)[]): string {
  const query = [...parts.filter(Boolean), "Dehradun"].join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
