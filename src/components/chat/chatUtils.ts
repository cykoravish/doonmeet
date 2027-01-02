// Shared helpers for the public room and DM windows.

export interface ChatMessageLike {
  _id: string;
  createdAt: string;
  sender: { _id: string; name: string; avatar: string | null };
}

export interface ChatRow<T extends ChatMessageLike> {
  msg: T;
  /** Position in the full message list. */
  index: number;
  /** Day label ("Today", "Yesterday", "12 March") — shown when it changes. */
  dayLabel: string;
  showDivider: boolean;
  firstInGroup: boolean;
  lastInGroup: boolean;
  time: string;
}

// Building an Intl formatter is slow (worst on cheap phones), and
// toLocaleTimeString() / toLocaleDateString() build a new one on every call.
// So each formatter is made once, on first use. Times stay in the viewer's
// own time zone.
let timeFormat: Intl.DateTimeFormat | undefined;
let dayMonthFormat: Intl.DateTimeFormat | undefined;
let dayMonthYearFormat: Intl.DateTimeFormat | undefined;

/** "6:05 pm" */
function formatTime(date: Date): string {
  timeFormat ??= new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });
  return timeFormat.format(date);
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function getDayLabel(date: Date, today = new Date()): string {
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (isSameDay(date, today)) return "Today";
  if (isSameDay(date, yesterday)) return "Yesterday";
  if (date.getFullYear() !== today.getFullYear()) {
    dayMonthYearFormat ??= new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" });
    return dayMonthYearFormat.format(date);
  }
  dayMonthFormat ??= new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long" });
  return dayMonthFormat.format(date);
}

/**
 * Pre-computes everything the message list needs (dividers, grouping, time
 * strings) in one pass. Call inside useMemo so a new incoming message doesn't
 * re-format every date in a long history — that matters on low-end phones.
 */
export function buildChatRows<T extends ChatMessageLike>(messages: T[]): ChatRow<T>[] {
  const today = new Date();
  const dates = messages.map((m) => new Date(m.createdAt));
  const labels = dates.map((d) => getDayLabel(d, today));

  return messages.map((msg, i) => {
    const prev = messages[i - 1];
    const next = messages[i + 1];
    const showDivider = i === 0 || labels[i] !== labels[i - 1];
    return {
      msg,
      index: i,
      dayLabel: labels[i],
      showDivider,
      firstInGroup: showDivider || prev?.sender._id !== msg.sender._id,
      lastInGroup: !next || next.sender._id !== msg.sender._id || labels[i + 1] !== labels[i],
      time: formatTime(dates[i]),
    };
  });
}

export interface ChatDay<T extends ChatMessageLike> {
  /** "Today", "Yesterday", "12 March" — unique per day, so it doubles as the React key. */
  label: string;
  rows: ChatRow<T>[];
}

/**
 * Splits rows into one group per day. Each day is rendered as its own block
 * so its date pill can be `position: sticky` — it stays on top while you
 * scroll through that day and the next day's pill pushes it out (WhatsApp-style).
 */
export function groupRowsByDay<T extends ChatMessageLike>(rows: ChatRow<T>[]): ChatDay<T>[] {
  const days: ChatDay<T>[] = [];
  for (const row of rows) {
    const last = days[days.length - 1];
    if (!last || row.showDivider) days.push({ label: row.dayLabel, rows: [row] });
    else last.rows.push(row);
  }
  return days;
}

/** Appends a message unless one with the same id is already in the list (reconnect/REST-fallback safety). */
export function appendUnique<T extends { _id: string }>(list: T[], message: T): T[] {
  return list.some((m) => m._id === message._id) ? list : [...list, message];
}

/**
 * After a reconnect: is there a hole between the last message on screen and
 * the newest page from the server? (More arrived meanwhile than fit in it.)
 * `lastKnownId` must be from the moment of reconnecting, before live messages
 * start coming in again.
 */
export function hasCatchUpGap(page: { _id: string }[], hasMore: boolean, lastKnownId: string | null): boolean {
  return hasMore && page.length > 0 && (lastKnownId === null || page[0]._id > lastKnownId);
}

/**
 * Adds the newest page to the list after a reconnect, in order (ids sort by
 * time, and a live message can land before the ones that were missed).
 * With a hole, the old history is dropped: "Load earlier messages" then
 * continues from the page's own cursor, so nothing is skipped.
 */
export function mergeCatchUp<T extends { _id: string }>(list: T[], page: T[], gap: boolean): T[] {
  const newest = page[page.length - 1]?._id ?? "";
  const keep = gap ? list.filter((m) => m._id > newest) : list;
  const existing = new Set(keep.map((m) => m._id));
  const fresh = page.filter((m) => !existing.has(m._id));
  if (!gap && fresh.length === 0) return list;
  return [...keep, ...fresh].sort((a, b) => (a._id < b._id ? -1 : a._id > b._id ? 1 : 0));
}

/** Prepends an older page, dropping anything already present. */
export function prependUnique<T extends { _id: string }>(list: T[], older: T[]): T[] {
  const existing = new Set(list.map((m) => m._id));
  return [...older.filter((m) => !existing.has(m._id)), ...list];
}
