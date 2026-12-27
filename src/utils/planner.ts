import type { CampusSession, SessionDomainKey } from '../data/planner';

export interface CalendarCell {
  dateKey: string;
  year: number;
  month: number; // 0-indexed
  day: number;
  inMonth: boolean;
  isToday: boolean;
  weekday: number; // 0=Sun..6=Sat
}

export interface WeekSegment {
  session: CampusSession;
  startCol: number; // 0..6
  span: number;     // 1..7
  lane: number;     // vertical lane row index
  continuesLeft: boolean;
  continuesRight: boolean;
}

export interface SessionDraftInput {
  title: string;
  institution: string;
  coordinator: string;
  contact: string;
  city: string;
  domain: SessionDomainKey;
  format: string;
  startDate: string;
  endDate: string;
  attendees: number;
}

export interface ContactDraftInput {
  firstName: string;
  lastName: string;
  contact: string;
  message: string;
  consent: boolean;
  companyWebsite?: string;
}

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function formatDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

export function addDaysToKey(key: string, delta: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + delta);
  return formatDateKey(d);
}

export function diffDaysInclusive(startKey: string, endKey: string): number {
  const s = parseDateKey(startKey);
  const e = parseDateKey(endKey);
  const ms = e.getTime() - s.getTime();
  return Math.max(1, Math.round(ms / 86400000) + 1);
}

export function formatShortDateRange(startKey: string, endKey: string): string {
  const s = parseDateKey(startKey);
  const e = parseDateKey(endKey);
  const sm = MONTH_NAMES[s.getMonth()].slice(0, 3);
  const em = MONTH_NAMES[e.getMonth()].slice(0, 3);
  if (startKey === endKey) {
    return `${s.getDate()} ${sm} ${s.getFullYear()}`;
  }
  if (s.getFullYear() === e.getFullYear() && s.getMonth() === e.getMonth()) {
    return `${s.getDate()}–${e.getDate()} ${sm} ${s.getFullYear()}`;
  }
  if (s.getFullYear() === e.getFullYear()) {
    return `${s.getDate()} ${sm} – ${e.getDate()} ${em} ${s.getFullYear()}`;
  }
  return `${s.getDate()} ${sm} ${s.getFullYear()} – ${e.getDate()} ${em} ${e.getFullYear()}`;
}

export function buildMonthGrid(
  year: number,
  month: number,
  todayKey = formatDateKey(new Date()),
): CalendarCell[][] {
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const weeks: CalendarCell[][] = [];
  let currentWeek: CalendarCell[] = [];

  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, month, 1 - startOffset + i);
    const key = formatDateKey(cellDate);
    currentWeek.push({
      dateKey: key,
      year: cellDate.getFullYear(),
      month: cellDate.getMonth(),
      day: cellDate.getDate(),
      inMonth: cellDate.getMonth() === month && cellDate.getFullYear() === year,
      isToday: key === todayKey,
      weekday: cellDate.getDay(),
    });
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  return weeks;
}

export function sessionOverlapsDate(session: CampusSession, dateKey: string): boolean {
  return session.startDate <= dateKey && session.endDate >= dateKey;
}

export function getMonthSessions(
  sessions: CampusSession[],
  year: number,
  month: number,
): CampusSession[] {
  const monthStart = formatDateKey(new Date(year, month, 1));
  const monthEnd = formatDateKey(new Date(year, month + 1, 0));
  return sessions
    .filter((s) => s.endDate >= monthStart && s.startDate <= monthEnd)
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.code.localeCompare(b.code));
}

export function getMonthStats(
  sessions: CampusSession[],
  year: number,
  month: number,
): { total: number; inTalks: number; confirmed: number; openDays: number; bookedDays: number } {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthSessions = getMonthSessions(sessions, year, month);
  let bookedDays = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const key = formatDateKey(new Date(year, month, d));
    if (monthSessions.some((s) => sessionOverlapsDate(s, key))) {
      bookedDays++;
    }
  }
  return {
    total: monthSessions.length,
    inTalks: monthSessions.filter((s) => s.status === 'in-talks').length,
    confirmed: monthSessions.filter((s) => s.status === 'confirmed').length,
    bookedDays,
    openDays: Math.max(0, daysInMonth - bookedDays),
  };
}

export function getWeekSegments(week: CalendarCell[], sessions: CampusSession[]): WeekSegment[] {
  if (week.length !== 7) return [];
  const weekStart = week[0].dateKey;
  const weekEnd = week[6].dateKey;

  const overlapping = sessions
    .filter((s) => s.endDate >= weekStart && s.startDate <= weekEnd)
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.code.localeCompare(b.code));

  const laneEndCol: number[] = [];
  const segments: WeekSegment[] = [];

  for (const session of overlapping) {
    const clampedStart = session.startDate < weekStart ? weekStart : session.startDate;
    const clampedEnd = session.endDate > weekEnd ? weekEnd : session.endDate;
    const startCol = week.findIndex((c) => c.dateKey === clampedStart);
    const endCol = week.findIndex((c) => c.dateKey === clampedEnd);
    if (startCol === -1 || endCol === -1) continue;

    let lane = laneEndCol.findIndex((lastCol) => startCol > lastCol);
    if (lane === -1) {
      lane = laneEndCol.length;
      laneEndCol.push(endCol);
    } else {
      laneEndCol[lane] = endCol;
    }

    segments.push({
      session,
      startCol,
      span: endCol - startCol + 1,
      lane,
      continuesLeft: session.startDate < weekStart,
      continuesRight: session.endDate > weekEnd,
    });
  }

  return segments;
}

export function relativeTiming(
  startKey: string,
  endKey: string,
  todayKey: string,
): string {
  if (todayKey > endKey) return 'Finished';
  if (todayKey >= startKey) return 'Happening now';
  const s = parseDateKey(startKey);
  const t = parseDateKey(todayKey);
  const days = Math.round((s.getTime() - t.getTime()) / 86400000);
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
}

export function dayRelative(dateKey: string, todayKey: string): string {
  if (dateKey === todayKey) return 'Today';
  if (dateKey < todayKey) return 'Past';
  const d = parseDateKey(dateKey);
  const t = parseDateKey(todayKey);
  const days = Math.round((d.getTime() - t.getTime()) / 86400000);
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
}

export function getMonthSummary(
  sessions: CampusSession[],
  year: number,
  month: number,
): { count: number; strongestStatus: 'confirmed' | 'in-talks' | null } {
  const list = getMonthSessions(sessions, year, month);
  if (list.length === 0) return { count: 0, strongestStatus: null };
  return {
    count: list.length,
    strongestStatus: list.some((s) => s.status === 'confirmed') ? 'confirmed' : 'in-talks',
  };
}

/** True when the same event covers both colIdx and colIdx + 1 in the week row (erases divider line). */
export function cellJoinsNext(
  week: CalendarCell[],
  colIdx: number,
  sessions: CampusSession[],
): boolean {
  if (colIdx < 0 || colIdx >= 6 || week.length !== 7) return false;
  const cur = week[colIdx];
  const next = week[colIdx + 1];
  if (!cur.inMonth || !next.inMonth) return false;
  return sessions.some(
    (s) => sessionOverlapsDate(s, cur.dateKey) && sessionOverlapsDate(s, next.dateKey),
  );
}

export interface DateRange {
  start: string;
  end: string;
}

/** Normalizes any two YYYY-MM-DD keys so start <= end. */
export function normalizeDateRange(a: string, b: string): DateRange {
  return a <= b ? { start: a, end: b } : { start: b, end: a };
}

/** True when dateKey falls inclusively within range. */
export function isDateInRange(dateKey: string, range: DateRange | null): boolean {
  if (!range) return false;
  return dateKey >= range.start && dateKey <= range.end;
}

/** True when both colIdx and colIdx + 1 are in-month and inside the selected range. */
export function rangeJoinsNext(
  week: CalendarCell[],
  colIdx: number,
  range: DateRange | null,
): boolean {
  if (!range || colIdx < 0 || colIdx >= 6 || week.length !== 7) return false;
  const cur = week[colIdx];
  const next = week[colIdx + 1];
  if (!cur.inMonth || !next.inMonth) return false;
  return isDateInRange(cur.dateKey, range) && isDateInRange(next.dateKey, range);
}

/** Returns sessions overlapping any date inside the inclusive range. */
export function getSessionsInRange(
  sessions: CampusSession[],
  range: DateRange,
): CampusSession[] {
  return sessions
    .filter((s) => s.endDate >= range.start && s.startDate <= range.end)
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.code.localeCompare(b.code));
}

export function getVacantWindowContext(
  sessions: CampusSession[],
  dateKey: string,
): string {
  const before = sessions
    .filter((s) => s.endDate < dateKey)
    .sort((a, b) => b.endDate.localeCompare(a.endDate))[0];
  const after = sessions
    .filter((s) => s.startDate > dateKey)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  const freeFrom = before ? addDaysToKey(before.endDate, 1) : null;
  const freeTo = after ? addDaysToKey(after.startDate, -1) : null;
  if (freeFrom && freeTo) {
    const days = diffDaysInclusive(freeFrom, freeTo);
    return `Free ${formatShortDateRange(freeFrom, freeTo)} (${days} day${days === 1 ? '' : 's'}) between ${before.title} and ${after.title}.`;
  }
  if (freeTo) {
    return `Open through ${formatShortDateRange(freeTo, freeTo)} before ${after.title} begins.`;
  }
  if (freeFrom) {
    return `Open since ${formatShortDateRange(freeFrom, freeFrom)}. No sessions scheduled after this date yet.`;
  }
  return 'Nothing else is scheduled around this date yet.';
}

export function getVacantRangesInMonth(
  sessions: CampusSession[],
  year: number,
  month: number,
): Array<{ start: string; end: string }> {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const ranges: Array<{ start: string; end: string }> = [];
  let curStart: string | null = null;
  let prevKey = '';
  for (let d = 1; d <= daysInMonth; d++) {
    const key = formatDateKey(new Date(year, month, d));
    const busy = sessions.some((s) => sessionOverlapsDate(s, key));
    if (!busy) {
      if (!curStart) curStart = key;
      prevKey = key;
    } else if (curStart) {
      ranges.push({ start: curStart, end: prevKey });
      curStart = null;
    }
  }
  if (curStart) ranges.push({ start: curStart, end: prevKey });
  return ranges;
}

/** Zigzag torn tape clip-path for the thin hatched strip at the bottom of merged events. */
export function tapeClip(startsHere: boolean, endsHere: boolean): string | undefined {
  if (!startsHere && !endsHere) return undefined;
  const right = endsHere
    ? ['100% 0', 'calc(100% - 4px) 25%', '100% 50%', 'calc(100% - 4px) 75%', '100% 100%']
    : ['100% 0', '100% 100%'];
  const left = startsHere
    ? ['0 100%', '4px 75%', '0 50%', '4px 25%', '0 0']
    : ['0 100%', '0 0'];
  return `polygon(${[...right, ...left].join(', ')})`;
}


export function isValidEmailOrPhone(value: string): boolean {
  const v = value.trim();
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phone = /^\+?[\d\s\-()]{8,18}$/;
  return email.test(v) || phone.test(v);
}

export function validateSessionDraft(draft: SessionDraftInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!draft.title.trim() || draft.title.trim().length < 4) {
    errors.title = 'Enter a session title (at least 4 characters).';
  }
  if (!draft.institution.trim()) {
    errors.institution = 'Enter your college, university, or chapter name.';
  }
  if (!draft.coordinator.trim()) {
    errors.coordinator = 'Enter the faculty or student coordinator name.';
  }
  if (!isValidEmailOrPhone(draft.contact)) {
    errors.contact = 'Enter a valid email address or phone number.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.startDate)) {
    errors.startDate = 'Choose a valid start date.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.endDate)) {
    errors.endDate = 'Choose a valid end date.';
  } else if (draft.startDate && draft.endDate < draft.startDate) {
    errors.endDate = 'End date must be on or after the start date.';
  }
  if (!Number.isFinite(draft.attendees) || draft.attendees < 10 || draft.attendees > 5000) {
    errors.attendees = 'Expected batch size must be between 10 and 5,000.';
  }
  return errors;
}

export function validateContactDraft(draft: ContactDraftInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (draft.companyWebsite && draft.companyWebsite.trim().length > 0) {
    errors.form = 'Submission rejected.';
    return errors;
  }
  if (!draft.firstName.trim()) {
    errors.firstName = 'First name is required.';
  }
  if (!draft.lastName.trim()) {
    errors.lastName = 'Last name is required.';
  }
  if (!isValidEmailOrPhone(draft.contact)) {
    errors.contact = 'Enter a valid email address or phone number.';
  }
  const msgLen = draft.message.trim().length;
  if (msgLen < 10) {
    errors.message = 'Please share at least 10 characters about your enquiry.';
  } else if (msgLen > 280) {
    errors.message = 'Keep your message within 280 characters.';
  }
  if (!draft.consent) {
    errors.consent = 'Confirm permission so Ctrl+Data+Grow can reply.';
  }
  return errors;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export function inferDomainKey(label: string): SessionDomainKey {
  const lower = (label || '').toLowerCase();
  if (lower.includes('agent') || lower.includes('ai') || lower.includes('artificial')) return 'ai';
  if (lower.includes('business') || lower.includes('bi') || lower.includes('dashboard')) return 'bi';
  if (lower.includes('analytic') || lower.includes('query') || lower.includes('sql') || lower.includes('data')) return 'analytics';
  if (lower.includes('distributed') || lower.includes('arch') || lower.includes('system')) return 'systems';
  if (lower.includes('platform') || lower.includes('infra') || lower.includes('hackathon') || lower.includes('devops')) return 'platform';
  return 'stacks';
}
