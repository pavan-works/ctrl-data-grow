import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Calendar,
  CalendarRange,
  CalendarSearch,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  Edit3,
  FileUp,
  Globe,
  HelpCircle,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_PREVIEW_SESSIONS,
  SESSION_CITIES,
  SESSION_DOMAIN_LIST,
  SESSION_DOMAINS,
  SESSION_FORMATS,
  type CampusSession,
  type SessionDomainKey,
  type SessionStatus,
} from '../data/planner';
import { DOMAIN_IMAGES } from '../data/plannerImages';
import {
  addDaysToKey,
  buildMonthGrid,
  cellJoinsNext,
  dayRelative,
  diffDaysInclusive,
  formatShortDateRange,
  getMonthSessions,
  getMonthStats,
  getMonthSummary,
  getSessionsInRange,
  getVacantRangesInMonth,
  getVacantWindowContext,
  getWeekSegments,
  inferDomainKey,
  isDateInRange,
  MONTH_NAMES,
  normalizeDateRange,
  parseDateKey,
  rangeJoinsNext,
  relativeTiming,
  sessionOverlapsDate,
  tapeClip,
  validateSessionDraft,
  WEEKDAY_NAMES,
  type DateRange,
} from '../utils/planner';
import type { RoutePath } from '../utils/cdg';
import { CampusPlanner3D } from './CampusPlanner3D';
import { DocAnalyzerPanel, type DocAnalysisResult } from './DocAnalyzerPanel';
import { LiveResearchPanel } from './LiveResearchPanel';
import { MonthYearPicker } from './MonthYearPicker';

const STORAGE_KEY = 'cdg-planner-sessions-v1';
const ANCHOR_TODAY = '2026-12-26';
const LONG_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

interface SessionPlannerPageProps {
  onNavigate: (path: RoutePath, hash?: string) => void;
  initialMode?: 'month' | 'schedule' | '3d';
}

type StatusFilter = 'all' | 'open' | 'in-talks' | 'confirmed';

function loadSessions(): CampusSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PREVIEW_SESSIONS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as CampusSession[];
    }
    return INITIAL_PREVIEW_SESSIONS;
  } catch {
    return INITIAL_PREVIEW_SESSIONS;
  }
}

function PenCircle() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 54 46"
      fill="none"
      className="cdg-pen-circle"
    >
      <path
        d="M9 24 C 6 10, 24 3, 38 6 C 51 9, 53 28, 40 36 C 28 43, 8 40, 6 27 C 5 19, 13 13, 21 12"
        stroke="var(--teal)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconKeyGrid({ compact = false }: { compact?: boolean }) {
  return (
    <section
      aria-label="Icon key"
      className={`cdg-iconkey${compact ? ' is-compact' : ''}`}
    >
      <h3>What the images mean</h3>
      <p>Every campus session gets its visual banner and badge from its domain track.</p>
      <ul className="cdg-iconkey__grid">
        {SESSION_DOMAIN_LIST.map((d) => (
          <li key={d.key} className="cdg-iconkey__card">
            <span className="cdg-iconkey__imgwrap">
              <img src={DOMAIN_IMAGES[d.key]} alt="" loading="lazy" />
            </span>
            <span className="cdg-iconkey__meta">
              <strong>{d.short}</strong>
              <span>{d.hint}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface DraftState {
  id?: string;
  title: string;
  institution: string;
  coordinator: string;
  contact: string;
  city: (typeof SESSION_CITIES)[number];
  venueNote: string;
  domain: SessionDomainKey;
  format: string;
  startDate: string;
  endDate: string;
  attendees: string;
  status: SessionStatus;
  notes: string;
}

function emptyDraft(startDate = ANCHOR_TODAY, endDate?: string): DraftState {
  const resolvedEnd = endDate && endDate >= startDate ? endDate : startDate;
  return {
    title: '',
    institution: '',
    coordinator: '',
    contact: '',
    city: 'Visakhapatnam',
    venueNote: '',
    domain: 'ai',
    format: SESSION_FORMATS[4],
    startDate,
    endDate: resolvedEnd,
    attendees: '120',
    status: 'in-talks',
    notes: '',
  };
}

export function SessionPlannerPage({
  onNavigate,
  initialMode = 'month',
}: SessionPlannerPageProps) {
  const [sessions, setSessions] = useState<CampusSession[]>(loadSessions);
  const [viewMode, setViewMode] = useState<'month' | 'schedule' | '3d'>(initialMode);
  const [cursorYear, setCursorYear] = useState(2026);
  const [cursorMonth, setCursorMonth] = useState(11); // December 2026
  const [pickerOpen, setPickerOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [showLegend, setShowLegend] = useState(false);
  const [showAnalyzer, setShowAnalyzer] = useState(false);
  const [showResearch, setShowResearch] = useState(false);

  // Single-day selection + optional consecutive multi-day range selection
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [selectedRange, setSelectedRange] = useState<DateRange | null>(null);
  const [rangeMode, setRangeMode] = useState(false);
  const [rangeAnchor, setRangeAnchor] = useState<string | null>(null);
  const [isDraggingRange, setIsDraggingRange] = useState(false);
  const dragAnchorRef = useRef<string | null>(null);
  const didDragRangeRef = useRef(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [intakeOpen, setIntakeOpen] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [openSchedMonths, setOpenSchedMonths] = useState<Record<string, boolean>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState<DraftState>(() => emptyDraft(ANCHOR_TODAY));
  const [draftErrors, setDraftErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [sessions]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // End pointer drag cleanly even if released outside the grid
  useEffect(() => {
    const endDrag = () => {
      if (!dragAnchorRef.current) return;
      dragAnchorRef.current = null;
      setIsDraggingRange(false);
      if (didDragRangeRef.current) {
        window.setTimeout(() => {
          didDragRangeRef.current = false;
        }, 0);
      }
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    return () => {
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, []);

  // Escape closes side ticket drawer / clears active range (when modal/picker aren't open)
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      if (drawerOpen || showAnalyzer || showResearch || pickerOpen) return;
      const target = ev.target as HTMLElement | null;
      if (target?.matches('input, textarea, select')) return;
      if (rangeMode || selectedRange || selectedDate || selectedSessionId) {
        setRangeMode(false);
        setRangeAnchor(null);
        setSelectedRange(null);
        setSelectedDate(null);
        setSelectedSessionId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, showAnalyzer, showResearch, pickerOpen, rangeMode, selectedRange, selectedDate, selectedSessionId]);

  const monthStats = useMemo(
    () => getMonthStats(sessions, cursorYear, cursorMonth),
    [sessions, cursorYear, cursorMonth],
  );

  const trimmedQuery = query.trim().toLowerCase();

  const searchMatches = useMemo(() => {
    if (!trimmedQuery) return [];
    return sessions
      .filter((s) =>
        [
          s.title,
          s.institution,
          s.coordinator,
          s.city,
          s.format,
          s.code,
          SESSION_DOMAINS[s.domain].label,
        ]
          .join(' ')
          .toLowerCase()
          .includes(trimmedQuery),
      )
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [sessions, trimmedQuery]);

  const matchIds = useMemo(
    () => new Set(searchMatches.map((s) => s.id)),
    [searchMatches],
  );

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (statusFilter === 'in-talks' && s.status !== 'in-talks') return false;
      if (statusFilter === 'confirmed' && s.status !== 'confirmed') return false;
      if (statusFilter === 'open') return false;
      return true;
    });
  }, [sessions, statusFilter]);

  const monthWeeks = useMemo(
    () => buildMonthGrid(cursorYear, cursorMonth, ANCHOR_TODAY),
    [cursorYear, cursorMonth],
  );

  const vacantRanges = useMemo(
    () => getVacantRangesInMonth(sessions, cursorYear, cursorMonth),
    [sessions, cursorYear, cursorMonth],
  );

  // Schedule view grouped by month (all matching sessions sorted chronologically)
  const scheduleGroups = useMemo(() => {
    const base = trimmedQuery ? searchMatches : sessions;
    const scoped = base.filter((s) => {
      if (statusFilter === 'in-talks' && s.status !== 'in-talks') return false;
      if (statusFilter === 'confirmed' && s.status !== 'confirmed') return false;
      if (statusFilter === 'open') return false;
      return true;
    });
    const sorted = [...scoped].sort((a, b) => a.startDate.localeCompare(b.startDate));
    const groups: Array<{ key: string; label: string; items: CampusSession[] }> = [];
    for (const s of sorted) {
      const d = parseDateKey(s.startDate);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      let g = groups.find((x) => x.key === key);
      if (!g) {
        g = { key, label: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`, items: [] };
        groups.push(g);
      }
      g.items.push(s);
    }
    return groups;
  }, [sessions, searchMatches, trimmedQuery, statusFilter]);

  const upcomingSessions = useMemo(
    () =>
      sessions
        .filter((s) => s.endDate >= ANCHOR_TODAY)
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .slice(0, 4),
    [sessions],
  );

  const nextSession = upcomingSessions[0] || null;

  const selectedSession = useMemo(
    () =>
      (selectedSessionId && sessions.find((s) => s.id === selectedSessionId)) ||
      (selectedDate && sessions.find((s) => sessionOverlapsDate(s, selectedDate))) ||
      null,
    [sessions, selectedSessionId, selectedDate],
  );

  const isMultiDaySelected = Boolean(
    selectedRange && selectedRange.end > selectedRange.start,
  );
  const rangeDaysCount = selectedRange
    ? diffDaysInclusive(selectedRange.start, selectedRange.end)
    : 0;
  const rangeConflicts = useMemo(
    () => (selectedRange ? getSessionsInRange(sessions, selectedRange) : []),
    [sessions, selectedRange],
  );

  const panelOpen =
    viewMode === 'month' &&
    !isDraggingRange &&
    Boolean(isMultiDaySelected || selectedDate || selectedSessionId);

  const clearRange = () => {
    setSelectedRange(null);
    setRangeMode(false);
    setRangeAnchor(null);
  };

  const closePanel = () => {
    setSelectedDate(null);
    setSelectedSessionId(null);
    setHighlightId(null);
    clearRange();
  };

  const startRangeSelection = (anchorDate?: string | null, useSelectedFallback = true) => {
    const start = anchorDate !== undefined ? anchorDate : useSelectedFallback ? selectedDate : null;
    setSelectedSessionId(null);
    setHighlightId(null);
    setRangeMode(true);
    setRangeAnchor(start || null);
    if (start) {
      setSelectedDate(start);
      setSelectedRange({ start, end: start });
    } else {
      setSelectedDate(null);
      setSelectedRange(null);
    }
  };

  const handleCellPointerDown = (
    ev: React.PointerEvent<HTMLButtonElement>,
    dateKey: string,
    inMonth: boolean,
  ) => {
    if (!inMonth || ev.button !== 0 || ev.shiftKey || rangeMode) return;
    dragAnchorRef.current = dateKey;
    didDragRangeRef.current = false;
  };

  const handleCellPointerEnter = (
    ev: React.PointerEvent<HTMLButtonElement>,
    dateKey: string,
    inMonth: boolean,
  ) => {
    const anchor = dragAnchorRef.current;
    if (!inMonth || !anchor || (ev.buttons & 1) === 0) return;
    if (dateKey === anchor && !didDragRangeRef.current) return;
    if (!didDragRangeRef.current) {
      didDragRangeRef.current = true;
      setIsDraggingRange(true);
    }
    const nextRange = normalizeDateRange(anchor, dateKey);
    setSelectedRange(nextRange);
    setSelectedDate(nextRange.start);
    setSelectedSessionId(null);
    setHighlightId(null);
  };

  // Supports click-drag range, Shift+click range, touch-friendly range mode, and plain single-day click
  const handleSelectSingleDay = (
    dateKey: string,
    preferSessionId?: string | null,
    shiftKey = false,
  ) => {
    if (didDragRangeRef.current) {
      didDragRangeRef.current = false;
      return;
    }

    // Two-tap range selection mode (mobile & accessible fallback)
    if (rangeMode) {
      if (!rangeAnchor) {
        setRangeAnchor(dateKey);
        setSelectedDate(dateKey);
        setSelectedRange({ start: dateKey, end: dateKey });
        setSelectedSessionId(null);
        setHighlightId(null);
      } else {
        const nextRange = normalizeDateRange(rangeAnchor, dateKey);
        setSelectedRange(nextRange);
        setSelectedDate(nextRange.start);
        setSelectedSessionId(null);
        setHighlightId(null);
        setRangeMode(false);
        setRangeAnchor(null);
      }
      return;
    }

    // Shift + Click extends from active start date into a consecutive range
    if (shiftKey && (selectedDate || selectedRange?.start)) {
      const anchor = selectedRange?.start || selectedDate!;
      const nextRange = normalizeDateRange(anchor, dateKey);
      setSelectedRange(nextRange);
      setSelectedDate(nextRange.start);
      setSelectedSessionId(null);
      setHighlightId(null);
      return;
    }

    // Normal single-day tap: clear any previous multi-day selection
    if (selectedRange) {
      setSelectedRange(null);
    }

    if (
      selectedDate === dateKey &&
      !selectedRange &&
      (preferSessionId === undefined || selectedSessionId === preferSessionId)
    ) {
      closePanel();
      return;
    }
    const hit =
      (preferSessionId && sessions.find((s) => s.id === preferSessionId)) ||
      filteredSessions.find((s) => sessionOverlapsDate(s, dateKey)) ||
      sessions.find((s) => sessionOverlapsDate(s, dateKey)) ||
      null;
    setSelectedDate(dateKey);
    setSelectedSessionId(hit ? hit.id : null);
    setHighlightId(hit ? hit.id : null);
    setIntakeOpen(true);
  };

  const showOnCalendar = (session: CampusSession) => {
    const d = parseDateKey(session.startDate);
    clearRange();
    setViewMode('month');
    setCursorYear(d.getFullYear());
    setCursorMonth(d.getMonth());
    setSelectedDate(session.startDate);
    setSelectedSessionId(session.id);
    setHighlightId(session.id);
    setIntakeOpen(true);
  };

  const goPrevMonth = () => {
    clearRange();
    if (cursorMonth === 0) {
      setCursorYear((y) => y - 1);
      setCursorMonth(11);
    } else {
      setCursorMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    clearRange();
    if (cursorMonth === 11) {
      setCursorYear((y) => y + 1);
      setCursorMonth(0);
    } else {
      setCursorMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    clearRange();
    setCursorYear(2026);
    setCursorMonth(11);
    handleSelectSingleDay(ANCHOR_TODAY);
  };

  const pickMonth = (y: number, m: number) => {
    clearRange();
    setCursorYear(y);
    setCursorMonth(m);
    setPickerOpen(false);
  };

  const openCreateDrawer = (startKey?: string, endKey?: string) => {
    setDraftErrors({});
    const s = startKey || selectedRange?.start || selectedDate || ANCHOR_TODAY;
    const e = endKey || (startKey ? startKey : selectedRange?.end) || s;
    setDraft(emptyDraft(s, e));
    setDrawerOpen(true);
  };

  const openEditDrawer = (session: CampusSession) => {
    setDraftErrors({});
    setDraft({
      id: session.id,
      title: session.title,
      institution: session.institution,
      coordinator: session.coordinator,
      contact: session.contact,
      city: session.city,
      venueNote: session.venueNote,
      domain: session.domain,
      format: session.format,
      startDate: session.startDate,
      endDate: session.endDate,
      attendees: String(session.attendees),
      status: session.status,
      notes: session.notes,
    });
    setDrawerOpen(true);
  };

  const handleSaveDraft = (ev: React.FormEvent) => {
    ev.preventDefault();
    const attendeeNum = Number(draft.attendees);
    const errors = validateSessionDraft({
      title: draft.title,
      institution: draft.institution,
      coordinator: draft.coordinator,
      contact: draft.contact,
      city: draft.city,
      domain: draft.domain,
      format: draft.format,
      startDate: draft.startDate,
      endDate: draft.endDate,
      attendees: attendeeNum,
    });
    if (Object.keys(errors).length > 0) {
      setDraftErrors(errors);
      return;
    }

    if (draft.id) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === draft.id
            ? {
                ...s,
                title: draft.title.trim(),
                institution: draft.institution.trim(),
                coordinator: draft.coordinator.trim(),
                contact: draft.contact.trim(),
                city: draft.city,
                venueNote: draft.venueNote.trim() || `${draft.city} campus venue`,
                domain: draft.domain,
                format: draft.format,
                startDate: draft.startDate,
                endDate: draft.endDate,
                attendees: attendeeNum,
                status: draft.status,
                notes: draft.notes.trim(),
                isPreviewSample: false,
              }
            : s,
        ),
      );
      setSelectedSessionId(draft.id);
      setSelectedDate(draft.startDate);
      setToast('Session updated in your local planner.');
    } else {
      const nextNum = sessions.length + 1;
      const newSession: CampusSession = {
        id: `cdg-${Date.now()}`,
        code: `CDG-${String(nextNum).padStart(3, '0')}`,
        title: draft.title.trim(),
        institution: draft.institution.trim(),
        coordinator: draft.coordinator.trim(),
        contact: draft.contact.trim(),
        city: draft.city,
        venueNote: draft.venueNote.trim() || `${draft.city} campus venue`,
        domain: draft.domain,
        format: draft.format,
        startDate: draft.startDate,
        endDate: draft.endDate,
        attendees: attendeeNum,
        status: draft.status,
        notes: draft.notes.trim(),
        isPreviewSample: false,
      };
      setSessions((prev) => [...prev, newSession]);
      setSelectedSessionId(newSession.id);
      setSelectedDate(newSession.startDate);
      setSelectedRange(null);
      setRangeMode(false);
      setRangeAnchor(null);
      setHighlightId(newSession.id);
      const sd = parseDateKey(newSession.startDate);
      setCursorYear(sd.getFullYear());
      setCursorMonth(sd.getMonth());
      setToast(`Scheduled ${newSession.code} in your planner.`);
    }
    setDrawerOpen(false);
  };

  const handleDelete = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (selectedSessionId === id) {
      setSelectedSessionId(null);
      setHighlightId(null);
    }
    setToast('Session removed from local planner.');
  };

  const handleToggleStatus = (session: CampusSession) => {
    const next: SessionStatus = session.status === 'confirmed' ? 'in-talks' : 'confirmed';
    setSessions((prev) =>
      prev.map((s) =>
        s.id === session.id ? { ...s, status: next, isPreviewSample: false } : s,
      ),
    );
    setToast(`Marked ${session.code} as ${next === 'confirmed' ? 'Confirmed' : 'In talks'}.`);
  };

  const handleCopySummary = async (session: CampusSession) => {
    const text = [
      `${session.title} (${session.code})`,
      `College: ${session.institution}`,
      `Dates: ${formatShortDateRange(session.startDate, session.endDate)}`,
      `Format: ${session.format} · ${session.attendees} learners`,
      `Venue: ${session.venueNote} (${session.city})`,
      `Coordinator: ${session.coordinator} (${session.contact})`,
      `Status: ${session.status === 'confirmed' ? 'Confirmed' : 'In talks'}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(session.id);
      setToast(`Copied brief for ${session.code}.`);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setToast('Copy unavailable in this browser context.');
    }
  };

  const handleApplyDocResult = (data: DocAnalysisResult) => {
    setShowAnalyzer(false);
    setDraftErrors({});
    setDraft({
      ...emptyDraft(selectedDate || ANCHOR_TODAY),
      title: data.suggestedTitle || '',
      domain: inferDomainKey(data.suggestedDomain),
      format:
        SESSION_FORMATS.find((f) =>
          f.toLowerCase().includes((data.suggestedFormat || '').toLowerCase().slice(0, 12)),
        ) || SESSION_FORMATS[4],
      notes: [data.summary, ...(data.keyPoints || []).slice(0, 3)].join('\n• '),
    });
    setDrawerOpen(true);
    setToast('Pre-filled session draft from your uploaded document.');
  };

  const handleApplyResearchResult = (data: { title: string; notes: string }) => {
    setShowResearch(false);
    setDraftErrors({});
    setDraft({
      ...emptyDraft(selectedDate || ANCHOR_TODAY),
      title: data.title,
      domain: inferDomainKey(data.title),
      notes: data.notes,
    });
    setDrawerOpen(true);
    setToast('Pre-filled session draft from live web research.');
  };

  const handleResetSamples = () => {
    setSessions(INITIAL_PREVIEW_SESSIONS);
    setCursorYear(2026);
    setCursorMonth(11);
    setSelectedDate(null);
    setSelectedSessionId(null);
    setSelectedRange(null);
    setRangeMode(false);
    setRangeAnchor(null);
    setHighlightId(null);
    setToast('Restored December 2026 sample preview slots.');
  };

  const activeDateKey = selectedDate || selectedSession?.startDate || ANCHOR_TODAY;
  const activeDateObj = parseDateKey(activeDateKey);
  const activeWeekday = LONG_WEEKDAYS[activeDateObj.getDay()];
  const activeLongMonth = MONTH_NAMES[activeDateObj.getMonth()];
  const activeTimingLabel = selectedSession
    ? relativeTiming(selectedSession.startDate, selectedSession.endDate, ANCHOR_TODAY).toLowerCase()
    : dayRelative(activeDateKey, ANCHOR_TODAY).toLowerCase();

  // Schedule month collapse default: first upcoming month open
  const defaultOpenMonthKey = scheduleGroups[0]?.key || '';
  const isSchedMonthOpen = (key: string) =>
    Boolean(trimmedQuery) || (openSchedMonths[key] ?? key === defaultOpenMonthKey);

  if (viewMode === '3d') {
    return (
      <main id="top" className="cdg-planner-3d-page">
        <CampusPlanner3D
          year={cursorYear}
          month={cursorMonth}
          sessions={sessions}
          selectedDate={selectedDate || '2026-12-15'}
          onSelectDate={(key) => {
            setSelectedDate(key);
            const hit = sessions.find((s) => sessionOverlapsDate(s, key));
            setSelectedSessionId(hit ? hit.id : null);
          }}
          onPrevMonth={goPrevMonth}
          onNextMonth={goNextMonth}
          onNewSession={openCreateDrawer}
          onSwitchView={(mode) => setViewMode(mode)}
        />
        <div className="cdg-3d-top-actions">
          <button type="button" className="cdg-3d-btn" onClick={() => setViewMode('month')}>
            <Calendar size={14} />
            <span>Month</span>
          </button>
          <button type="button" className="cdg-3d-btn" onClick={() => setViewMode('schedule')}>
            <List size={14} />
            <span>Schedule</span>
          </button>
          <button type="button" className="cdg-3d-btn" onClick={() => onNavigate('/')}>
            <span>Home</span>
          </button>
        </div>

        {drawerOpen && (
          <div className="cdg-drawer-backdrop" role="dialog" aria-modal="true" aria-label="Session form">
            <div className="cdg-drawer">
              <div className="cdg-drawer__head">
                <div>
                  <p className="eyebrow">Campus Session Planner</p>
                  <h2>{draft.id ? 'Edit session' : 'Plan a new session'}</h2>
                </div>
                <button
                  type="button"
                  className="cdg-icon-btn"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close drawer"
                >
                  <X size={18} />
                </button>
              </div>
              <SessionForm
                draft={draft}
                errors={draftErrors}
                onChange={setDraft}
                onSubmit={handleSaveDraft}
                onCancel={() => setDrawerOpen(false)}
              />
            </div>
          </div>
        )}
      </main>
    );
  }

  const renderTicketPanel = () => {
    if (isMultiDaySelected && selectedRange) {
      return (
        <div className="cdg-ticket cdg-ticket--range">
          <div className="cdg-ticket__head">
            <div className="cdg-ticket__daynum">{rangeDaysCount}</div>
            <div className="cdg-ticket__dateinfo">
              <span className="cdg-ticket__kicker">Consecutive days</span>
              <strong>{formatShortDateRange(selectedRange.start, selectedRange.end)}</strong>
              <small>
                {rangeConflicts.length === 0
                  ? 'All selected dates are open'
                  : `Overlaps ${rangeConflicts.length} scheduled session${
                      rangeConflicts.length === 1 ? '' : 's'
                    }`}
              </small>
            </div>
            <button
              type="button"
              className="cdg-ticket__close"
              onClick={closePanel}
              aria-label="Clear selected range"
            >
              <X size={18} />
            </button>
          </div>

          <div className="cdg-ticket__body">
            <div className="cdg-ticket__empty">
              <p className="cdg-ticket__open-title">
                Ready to book {rangeDaysCount} consecutive days.
              </p>
              <p className="cdg-ticket__open-copy">
                Create one merged session spanning{' '}
                <strong>{formatShortDateRange(selectedRange.start, selectedRange.end)}</strong>.
                You can adjust the end date, track, or batch size inside the form.
              </p>

              {rangeConflicts.length > 0 && (
                <div className="cdg-range-conflict" role="status">
                  <strong>Heads up: overlaps existing slot{rangeConflicts.length === 1 ? '' : 's'}</strong>
                  <ul>
                    {rangeConflicts.map((c) => (
                      <li key={c.id}>
                        <span>{c.title}</span>
                        <small>{formatShortDateRange(c.startDate, c.endDate)}</small>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                className="cdg-tbtn cdg-tbtn--primary"
                onClick={() => openCreateDrawer(selectedRange.start, selectedRange.end)}
              >
                <Plus size={16} />
                <span>Book {rangeDaysCount}-day session</span>
              </button>

              <div className="cdg-ticket__primary-row">
                <button
                  type="button"
                  className="cdg-tbtn cdg-tbtn--outline"
                  onClick={() => startRangeSelection(selectedRange.start)}
                >
                  <CalendarRange size={15} />
                  <span>Change range</span>
                </button>
                <button
                  type="button"
                  className="cdg-tbtn cdg-tbtn--outline"
                  onClick={clearRange}
                >
                  <X size={15} />
                  <span>Clear</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="cdg-ticket">
        <div className="cdg-ticket__head">
          <div className="cdg-ticket__daynum">{activeDateObj.getDate()}</div>
          <div className="cdg-ticket__dateinfo">
            <span className="cdg-ticket__kicker">
              {selectedSession
                ? SESSION_DOMAINS[selectedSession.domain].short
                : activeDateKey < ANCHOR_TODAY
                  ? 'Past date'
                  : 'Open date'}
            </span>
            <strong>
              {activeWeekday}, {activeLongMonth}
            </strong>
            <small>
              {activeDateObj.getFullYear()}, {activeTimingLabel}
            </small>
          </div>
          <button
            type="button"
            className="cdg-ticket__close"
            onClick={closePanel}
            aria-label="Close details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="cdg-ticket__body">
          {selectedSession ? (
          <>
            <div className="cdg-ticket__hero">
              <img
                src={DOMAIN_IMAGES[selectedSession.domain]}
                alt={SESSION_DOMAINS[selectedSession.domain].label}
              />
              {selectedSession.isPreviewSample && (
                <span className="cdg-sample-tag cdg-ticket__sample">Preview Sample</span>
              )}
            </div>

            <div className="cdg-ticket__status-row">
              <span
                className={`cdg-stamp${selectedSession.status === 'confirmed' ? ' is-confirmed' : ' is-talks'}`}
              >
                {selectedSession.status === 'confirmed' ? 'CONFIRMED' : 'IN TALKS'}
              </span>
              <span className="mono">Session #{selectedSession.code}</span>
            </div>

            <h2 className="cdg-ticket__title">{selectedSession.title}</h2>
            <p className="cdg-ticket__sub">
              {selectedSession.format},{' '}
              {formatShortDateRange(selectedSession.startDate, selectedSession.endDate)}
              {diffDaysInclusive(selectedSession.startDate, selectedSession.endDate) > 1
                ? `, ${diffDaysInclusive(selectedSession.startDate, selectedSession.endDate)} days`
                : ''}
            </p>

            <ul className="cdg-ticket__facts">
              <li>
                <Users size={15} />
                <span>
                  <strong>{selectedSession.attendees}</strong> learners
                </span>
              </li>
              <li>
                <MapPin size={15} />
                <span>
                  <strong>{selectedSession.institution}</strong>
                  <br />
                  <small>
                    {selectedSession.venueNote} · {selectedSession.city}
                  </small>
                </span>
              </li>
            </ul>

            <div className="cdg-ticket__dashed" />

            <div className="cdg-ticket__primary-row">
              <button
                type="button"
                className="cdg-tbtn cdg-tbtn--primary"
                onClick={() => openEditDrawer(selectedSession)}
              >
                <Edit3 size={16} />
                <span>Edit session</span>
              </button>
              <button
                type="button"
                className="cdg-tbtn cdg-tbtn--outline"
                aria-expanded={intakeOpen}
                onClick={() => setIntakeOpen((v) => !v)}
              >
                <ClipboardList size={16} />
                <span>Intake</span>
                <ChevronDown
                  size={15}
                  className={intakeOpen ? 'cdg-rot-180' : ''}
                />
              </button>
            </div>

            {intakeOpen && (
              <div className="cdg-ticket__intake">
                <h3>Intake details</h3>
                <dl>
                  <dt>College</dt>
                  <dd>{selectedSession.institution}</dd>
                  <dt>Coordinator</dt>
                  <dd>{selectedSession.coordinator}</dd>
                  <dt>Contact</dt>
                  <dd className="mono">{selectedSession.contact}</dd>
                  <dt>City</dt>
                  <dd>{selectedSession.city}</dd>
                  <dt>Format</dt>
                  <dd>{selectedSession.format}</dd>
                </dl>
                {selectedSession.notes && (
                  <p className="cdg-ticket__intake-notes">{selectedSession.notes}</p>
                )}
              </div>
            )}

            <div className="cdg-ticket__soft-grid">
              <button
                type="button"
                className="cdg-tsoft cdg-tsoft--teal"
                onClick={() => handleToggleStatus(selectedSession)}
              >
                <Check size={16} />
                <span>
                  {selectedSession.status === 'confirmed' ? 'Mark In talks' : 'Mark Confirmed'}
                </span>
              </button>
              <button
                type="button"
                className="cdg-tsoft cdg-tsoft--mint"
                onClick={() => handleCopySummary(selectedSession)}
              >
                <Copy size={16} />
                <span>{copiedId === selectedSession.id ? 'Copied!' : 'Copy brief'}</span>
              </button>
              <button
                type="button"
                className="cdg-tsoft cdg-tsoft--amber"
                onClick={() => setShowAnalyzer(true)}
              >
                <FileUp size={16} />
                <span>Syllabus AI</span>
              </button>
              <button
                type="button"
                className="cdg-tsoft cdg-tsoft--rose"
                onClick={() => handleDelete(selectedSession.id)}
              >
                <Trash2 size={16} />
                <span>Remove</span>
              </button>
            </div>
          </>
        ) : (
          <div className="cdg-ticket__empty">
            <p className="cdg-ticket__open-title">
              {activeDateObj.getDate()} {activeLongMonth} {activeDateObj.getFullYear()} is open.
            </p>
            <p className="cdg-ticket__open-copy">
              {getVacantWindowContext(sessions, activeDateKey)}
            </p>
            <button
              type="button"
              className="cdg-tbtn cdg-tbtn--primary"
              onClick={() => openCreateDrawer(activeDateKey)}
            >
              <span>Plan session on this date</span>
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="cdg-tbtn cdg-tbtn--outline"
              onClick={() => startRangeSelection(activeDateKey)}
            >
              <CalendarRange size={16} />
              <span>Select multiple days</span>
            </button>
            <button
              type="button"
              className="cdg-tbtn cdg-tbtn--outline"
              onClick={() => setViewMode('3d')}
            >
              <Box size={16} />
              <span>Open 3D Studio</span>
            </button>
          </div>
        )}
      </div>
    </div>
    );
  };

  return (
    <main id="top" className="cdg-cal-page">
      <div className={`cdg-cal-shell${panelOpen || viewMode === 'schedule' ? ' has-side' : ''}`}>
        <div className="cdg-cal-main">
          {/* Return navigation bar on redirected planner page */}
          <nav className="cdg-back-bar" aria-label="Page navigation">
            <button
              type="button"
              className="cdg-back-btn"
              onClick={() => onNavigate('/')}
            >
              <ArrowLeft size={15} />
              <span>Back to home</span>
            </button>
            <div className="cdg-back-links">
              <button type="button" onClick={() => onNavigate('/books')}>
                Book Hub
              </button>
              <button type="button" onClick={() => onNavigate('/resources')}>
                Resources
              </button>
              <button type="button" onClick={() => onNavigate('/campus-highlights')}>
                Campus Highlights
              </button>
            </div>
          </nav>

          {/* Header with Month/Year Jump Picker Popover */}
          <header className="cdg-cal-header">
            <div className="cdg-cal-title-block">
              <h1 className="sr-only">
                Campus Session Planner — {MONTH_NAMES[cursorMonth]} {cursorYear}
              </h1>
              <div className="cdg-cal-month-row">
                <div className="cdg-myp-anchor">
                  <button
                    type="button"
                    data-picker-trigger
                    aria-haspopup="dialog"
                    aria-expanded={pickerOpen}
                    className={`cdg-cal-picker-trigger${pickerOpen ? ' is-open' : ''}`}
                    onClick={() => setPickerOpen((v) => !v)}
                  >
                    <span className="sr-only">Choose month and year. Showing </span>
                    <span className="cdg-cal-heading">
                      {MONTH_NAMES[cursorMonth]} <em>{cursorYear}</em>
                    </span>
                    <span className="cdg-cal-picker-chev" aria-hidden="true">
                      <ChevronDown size={16} />
                    </span>
                  </button>

                  {pickerOpen && (
                    <MonthYearPicker
                      year={cursorYear}
                      month={cursorMonth}
                      anchorToday={{ year: 2026, month: 11 }}
                      summarize={(y, m) => getMonthSummary(sessions, y, m)}
                      onSelect={pickMonth}
                      onClose={() => setPickerOpen(false)}
                    />
                  )}
                </div>

                <div className="cdg-cal-nav-btns">
                  <div className="cdg-cal-arrow-pair">
                    <button
                      type="button"
                      className="cdg-cal-nav-btn"
                      onClick={goPrevMonth}
                      aria-label="Previous month"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      className="cdg-cal-nav-btn"
                      onClick={goNextMonth}
                      aria-label="Next month"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                  <button type="button" className="cdg-cal-today-btn" onClick={goToday}>
                    Today
                  </button>
                </div>
              </div>

              <p className="cdg-cal-summary">
                <span>
                  <strong>{monthStats.openDays} days open</strong>, {monthStats.total} session
                  {monthStats.total === 1 ? '' : 's'} in {MONTH_NAMES[cursorMonth]}.
                  {nextSession && (
                    <>
                      {' '}Next up:{' '}
                      <button
                        type="button"
                        className="cdg-cal-next-link"
                        onClick={() => showOnCalendar(nextSession)}
                      >
                        {nextSession.title}
                      </button>
                      .
                    </>
                  )}
                </span>
                <span className="cdg-cal-local-tag">Local preview · Sample slots editable</span>
              </p>
            </div>

            <div className="cdg-cal-actions">
              <div className="cdg-cal-view-switch" role="tablist" aria-label="Calendar view">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'month'}
                  className={viewMode === 'month' ? 'is-active' : ''}
                  onClick={() => setViewMode('month')}
                >
                  <LayoutGrid size={15} />
                  <span>Month</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'schedule'}
                  className={viewMode === 'schedule' ? 'is-active' : ''}
                  onClick={() => setViewMode('schedule')}
                >
                  <List size={15} />
                  <span>Schedule</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={false}
                  onClick={() => setViewMode('3d')}
                >
                  <Box size={15} />
                  <span>3D Studio</span>
                </button>
              </div>

              <button
                type="button"
                className="cdg-cal-ai-btn"
                onClick={() => setShowResearch(true)}
                title="Search live Google sources for current engineering & campus trends"
              >
                <Globe size={15} />
                <span>Live Research</span>
              </button>

              <button
                type="button"
                className="cdg-cal-ai-btn"
                onClick={() => setShowAnalyzer(true)}
                title="Analyze syllabus PDF/DOCX/XLSX/PPTX to pre-fill a session"
              >
                <FileUp size={15} />
                <span>Syllabus AI</span>
              </button>

              <button
                type="button"
                className="cdg-cal-new-btn"
                onClick={() =>
                  openCreateDrawer(
                    selectedRange?.start || selectedDate || ANCHOR_TODAY,
                    selectedRange?.end,
                  )
                }
              >
                <Plus size={16} />
                <span>{isMultiDaySelected ? `Book ${rangeDaysCount} days` : 'New session'}</span>
              </button>
            </div>
          </header>

          {/* Status filter pills + Search + Icon key + tap-a-day hint */}
          <div className="cdg-cal-toolbar">
            <div className="cdg-cal-filters" role="group" aria-label="Filter sessions by status">
              <button
                type="button"
                className={`cdg-cal-pill${statusFilter === 'all' ? ' is-active' : ''}`}
                onClick={() => setStatusFilter('all')}
              >
                <span>All</span>
                <b>{monthStats.total}</b>
              </button>
              <button
                type="button"
                className={`cdg-cal-pill${statusFilter === 'open' ? ' is-active' : ''}`}
                onClick={() => setStatusFilter('open')}
              >
                <i className="cdg-dot cdg-dot--open" aria-hidden="true" />
                <span>Open</span>
                <b>{monthStats.openDays}</b>
              </button>
              <button
                type="button"
                className={`cdg-cal-pill${statusFilter === 'in-talks' ? ' is-active' : ''}`}
                onClick={() => setStatusFilter('in-talks')}
              >
                <i className="cdg-dot cdg-dot--talks" aria-hidden="true" />
                <span>In talks</span>
                <b>{monthStats.inTalks}</b>
              </button>
              <button
                type="button"
                className={`cdg-cal-pill${statusFilter === 'confirmed' ? ' is-active' : ''}`}
                onClick={() => setStatusFilter('confirmed')}
              >
                <i className="cdg-dot cdg-dot--confirmed" aria-hidden="true" />
                <span>Confirmed</span>
                <b>{monthStats.confirmed}</b>
              </button>
            </div>

            <div className="cdg-cal-search">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchMatches.length > 0) {
                    e.preventDefault();
                    const first =
                      searchMatches.find((m) => m.endDate >= ANCHOR_TODAY) ||
                      searchMatches[0];
                    showOnCalendar(first);
                  }
                }}
                placeholder="Search by session, college, or city"
                aria-label="Search sessions by title or college"
              />
            </div>

            <button
              type="button"
              className="cdg-cal-key-btn"
              aria-expanded={showLegend}
              onClick={() => setShowLegend((v) => !v)}
            >
              <HelpCircle size={15} />
              <span>Icon key</span>
            </button>

            {viewMode === 'month' && (
              <button
                type="button"
                className={`cdg-cal-key-btn cdg-cal-range-btn${rangeMode ? ' is-active' : ''}`}
                aria-pressed={rangeMode}
                onClick={() => {
                  if (rangeMode) {
                    clearRange();
                  } else {
                    startRangeSelection(null, false);
                  }
                }}
              >
                <CalendarRange size={15} />
                <span>{rangeMode ? 'Cancel range' : 'Select days'}</span>
              </button>
            )}

            <button
              type="button"
              className="cdg-cal-key-btn"
              onClick={handleResetSamples}
              title="Restore initial December 2026 sample preview slots"
            >
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>

            {viewMode === 'month' && !panelOpen && !rangeMode && (
              <span className="cdg-cal-tap-hint" aria-hidden="true">
                drag or tap days to book ↓
              </span>
            )}
          </div>

          {/* Search jump chips */}
          {trimmedQuery && (
            <div className="cdg-search-chips" role="status">
              <span>
                {searchMatches.length === 0
                  ? `No session matches "${query.trim()}".`
                  : `${searchMatches.length} match${searchMatches.length === 1 ? '' : 'es'}:`}
              </span>
              {searchMatches.slice(0, 5).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="cdg-search-chip"
                  onClick={() => showOnCalendar(m)}
                >
                  <img src={DOMAIN_IMAGES[m.domain]} alt="" />
                  <span>{m.title}</span>
                  <small>{formatShortDateRange(m.startDate, m.endDate)}</small>
                </button>
              ))}
            </div>
          )}

          {showLegend && <IconKeyGrid />}

          {toast && (
            <div className="cdg-cal-toast" role="status" aria-live="polite">
              <Sparkles size={14} />
              <span>{toast}</span>
            </div>
          )}

          {/* Active Multi-Day Range Bar (deferred during active pointer drag so the grid never shifts mid-drag) */}
          {viewMode === 'month' && !isDraggingRange && (rangeMode || isMultiDaySelected) && (
            <div
              className={`cdg-range-bar${rangeMode ? ' is-picking' : ''}`}
              role="status"
              aria-live="polite"
            >
              <div className="cdg-range-bar__info">
                <CalendarRange size={16} aria-hidden="true" />
                {rangeMode ? (
                  <span>
                    {rangeAnchor ? (
                      <>
                        Start: <strong>{formatShortDateRange(rangeAnchor, rangeAnchor)}</strong> — tap
                        the end date to select consecutive days.
                      </>
                    ) : (
                      <>Tap a start date, then tap an end date to book consecutive days.</>
                    )}
                  </span>
                ) : (
                  selectedRange && (
                    <span>
                      <strong>{formatShortDateRange(selectedRange.start, selectedRange.end)}</strong>{' '}
                      · {rangeDaysCount} consecutive days
                      {rangeConflicts.length > 0 && (
                        <em className="cdg-range-bar__warn">
                          {' '}
                          ({rangeConflicts.length} overlap{rangeConflicts.length === 1 ? '' : 's'})
                        </em>
                      )}
                    </span>
                  )
                )}
              </div>
              <div className="cdg-range-bar__actions">
                {!rangeMode && selectedRange && (
                  <button
                    type="button"
                    className="cdg-range-bar__book"
                    onClick={() => openCreateDrawer(selectedRange.start, selectedRange.end)}
                  >
                    Book {rangeDaysCount} days
                  </button>
                )}
                <button
                  type="button"
                  className="cdg-range-bar__clear"
                  onClick={clearRange}
                >
                  {rangeMode ? 'Cancel' : 'Clear'}
                </button>
              </div>
            </div>
          )}

          {/* MONTH VIEW — Chef Calendar Authentic Merged Events */}
          {viewMode === 'month' && (
            <div
              className={`cdg-cal-board${isDraggingRange ? ' is-dragging' : ''}${
                rangeMode ? ' is-range-mode' : ''
              }`}
            >
              <div className="cdg-cal-weekdays" aria-hidden="true">
                {WEEKDAY_NAMES.map((day) => (
                  <div key={day} className="cdg-cal-weekday">
                    {day}
                  </div>
                ))}
              </div>
              <div className="cdg-cal-scallop" aria-hidden="true" />

              <div className="cdg-cal-weeks">
                {monthWeeks.map((week, wIdx) => {
                  const segments = getWeekSegments(week, filteredSessions);
                  return (
                    <div key={`week-${wIdx}`} className="cdg-chef-week">
                      {/* Layer 1: Day cells spanning full height; inner border erased when same event continues */}
                      {week.map((cell, ci) => {
                        const covering = filteredSessions.filter(
                          (s) => cell.inMonth && sessionOverlapsDate(s, cell.dateKey),
                        );
                        const strongest =
                          covering.find((s) => s.status === 'confirmed') || covering[0] || null;
                        const startingHere =
                          covering.find((s) => s.startDate === cell.dateKey) || null;
                        const joinsNext = cellJoinsNext(week, ci, filteredSessions);
                        const inRange = cell.inMonth && isDateInRange(cell.dateKey, selectedRange);
                        const isRangeStart = Boolean(inRange && selectedRange?.start === cell.dateKey);
                        const isRangeEnd = Boolean(inRange && selectedRange?.end === cell.dateKey);
                        const joinsRange = rangeJoinsNext(week, ci, selectedRange);
                        const isSelected =
                          cell.inMonth && (isMultiDaySelected ? inRange : selectedDate === cell.dateKey);
                        const showOpenHl =
                          statusFilter === 'open' &&
                          cell.inMonth &&
                          !sessions.some((s) => sessionOverlapsDate(s, cell.dateKey));
                        const isPast = cell.inMonth && cell.dateKey < ANCHOR_TODAY && covering.length === 0;
                        const isDim =
                          Boolean(trimmedQuery) &&
                          cell.inMonth &&
                          !covering.some((s) => matchIds.has(s.id));

                        return (
                          <button
                            key={cell.dateKey}
                            type="button"
                            data-ds={cell.dateKey}
                            disabled={!cell.inMonth}
                            aria-pressed={isSelected}
                            aria-current={cell.isToday ? 'date' : undefined}
                            aria-label={`${cell.dateKey}${cell.isToday ? ', today' : ''}${
                              inRange && isMultiDaySelected ? ', selected range' : ''
                            }${
                              covering.length
                                ? `, ${covering.map((s) => `${s.status}: ${s.title}`).join('; ')}`
                                : ', open date'
                            }`}
                            onPointerDown={(ev) =>
                              handleCellPointerDown(ev, cell.dateKey, cell.inMonth)
                            }
                            onPointerEnter={(ev) =>
                              handleCellPointerEnter(ev, cell.dateKey, cell.inMonth)
                            }
                            onClick={(ev) =>
                              handleSelectSingleDay(cell.dateKey, strongest?.id, ev.shiftKey)
                            }
                            style={{ gridColumn: ci + 1, gridRow: '1 / -1' }}
                            className={[
                              'cdg-chef-cell',
                              !cell.inMonth && 'is-out',
                              ci < 6 && (joinsNext || joinsRange) && 'joins-next',
                              ci === 6 && 'is-last-col',
                              strongest &&
                                (strongest.status === 'confirmed'
                                  ? 'is-confirmed-tint'
                                  : 'is-talks-tint'),
                              inRange && isMultiDaySelected && 'is-in-range',
                              isRangeStart && isMultiDaySelected && 'is-range-start',
                              isRangeEnd && isMultiDaySelected && 'is-range-end',
                              joinsRange && isMultiDaySelected && 'joins-range-next',
                              isSelected && !isMultiDaySelected && 'is-selected',
                              rangeMode && rangeAnchor === cell.dateKey && 'is-range-anchor',
                              showOpenHl && 'is-open-hl',
                              isPast && 'is-past',
                              isDim && 'is-dim',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            <span className="cdg-chef-dayrow">
                              <span className="cdg-chef-daybadge">
                                {isSelected && !isMultiDaySelected && <PenCircle />}
                                <span
                                  className={`cdg-chef-daynum${cell.isToday ? ' is-today' : ''}${
                                    isSelected ? ' is-sel' : ''
                                  }`}
                                >
                                  {cell.day}
                                </span>
                              </span>
                              {cell.isToday && (
                                <span className="cdg-chef-today-note" aria-hidden="true">
                                  today
                                </span>
                              )}
                            </span>

                            {/* Small circular tilted sticker on starting day of merged event */}
                            {startingHere && (
                              <span className="cdg-chef-sticker" aria-hidden="true">
                                <img src={DOMAIN_IMAGES[startingHere.domain]} alt="" />
                              </span>
                            )}

                            {showOpenHl && (
                              <span className="cdg-chef-vacant-lbl">
                                <i className="cdg-dot cdg-dot--open" aria-hidden="true" />
                                Open
                              </span>
                            )}

                            {cell.inMonth && covering.length === 0 && !isSelected && (
                              <span className="cdg-chef-add-hint" aria-hidden="true">
                                <Plus size={14} />
                              </span>
                            )}
                          </button>
                        );
                      })}

                      {/* Layer 2: Right-aligned background event image spanning merged consecutive dates */}
                      {segments.map((seg) => {
                        const isLit =
                          highlightId === seg.session.id ||
                          (Boolean(trimmedQuery) && matchIds.has(seg.session.id));
                        return (
                          <span
                            key={`bg-${seg.session.id}-${wIdx}`}
                            aria-hidden="true"
                            className={`cdg-chef-evbg${isLit ? ' is-lit' : ''}`}
                            style={{
                              gridColumn: `${seg.startCol + 1} / span ${seg.span}`,
                              gridRow: '1 / -1',
                            }}
                          >
                            <img
                              src={DOMAIN_IMAGES[seg.session.domain]}
                              alt=""
                              className="cdg-chef-evbg__img"
                            />
                          </span>
                        );
                      })}

                      {/* Layer 3: Interactive merged title bar + College name + learner count + thin hatched bottom strip */}
                      {segments.map((seg) => {
                        const isConfirmed = seg.session.status === 'confirmed';
                        const isDim =
                          Boolean(trimmedQuery) &&
                          !matchIds.has(seg.session.id) &&
                          highlightId !== seg.session.id;
                        return (
                          <button
                            key={`ev-${seg.session.id}-${wIdx}`}
                            type="button"
                            tabIndex={-1}
                            aria-hidden="true"
                            onPointerDown={(ev) => {
                              const rect = ev.currentTarget.getBoundingClientRect();
                              const ratio = rect.width > 0 ? Math.max(0, Math.min(0.999, (ev.clientX - rect.left) / rect.width)) : 0;
                              const colOffset = Math.floor(ratio * seg.span);
                              handleCellPointerDown(ev, week[seg.startCol + colOffset].dateKey, true);
                            }}
                            onPointerEnter={(ev) => {
                              const rect = ev.currentTarget.getBoundingClientRect();
                              const ratio = rect.width > 0 ? Math.max(0, Math.min(0.999, (ev.clientX - rect.left) / rect.width)) : 0;
                              const colOffset = Math.floor(ratio * seg.span);
                              handleCellPointerEnter(ev, week[seg.startCol + colOffset].dateKey, true);
                            }}
                            onClick={(ev) => {
                              const rect = ev.currentTarget.getBoundingClientRect();
                              const ratio = rect.width > 0 ? Math.max(0, Math.min(0.999, (ev.clientX - rect.left) / rect.width)) : 0;
                              const colOffset = Math.floor(ratio * seg.span);
                              handleSelectSingleDay(
                                week[seg.startCol + colOffset].dateKey,
                                seg.session.id,
                                ev.shiftKey,
                              );
                            }}
                            style={{
                              gridColumn: `${seg.startCol + 1} / span ${seg.span}`,
                              gridRow: seg.lane + 2,
                              marginLeft: seg.continuesLeft ? 0 : 6,
                              marginRight: seg.continuesRight ? 0 : 6,
                              opacity: isDim ? 0.3 : 1,
                            }}
                            className={`cdg-chef-evcard${isConfirmed ? ' is-confirmed' : ' is-talks'}`}
                          >
                            <span className="cdg-chef-evcard__title-row">
                              <span
                                className={`cdg-chef-evcard__pill${seg.span >= 3 ? ' is-lg' : seg.span === 2 ? ' is-md' : ' is-sm'}`}
                              >
                                {seg.session.title}
                              </span>
                            </span>

                            <span className="cdg-chef-evcard__subrow">
                              <span className="cdg-chef-evcard__college">
                                {seg.session.institution}
                              </span>
                              <span className="cdg-chef-evcard__pax">
                                {seg.session.attendees} learners
                              </span>
                            </span>

                            {/* Thin diagonal hatched strip at the bottom signifying merged event continuation */}
                            <span
                              className="cdg-chef-evcard__strip"
                              style={{
                                clipPath: tapeClip(
                                  !seg.continuesLeft,
                                  !seg.continuesRight,
                                ),
                              }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SCHEDULE VIEW */}
          {viewMode === 'schedule' && (
            <div className="cdg-sched-wrap">
              {statusFilter === 'open' ? (
                <section className="cdg-sched-group">
                  <h3>Open windows in {MONTH_NAMES[cursorMonth]}</h3>
                  {vacantRanges.length === 0 ? (
                    <div className="cdg-empty">
                      <p>No open days remaining in {MONTH_NAMES[cursorMonth]}.</p>
                    </div>
                  ) : (
                    <div className="cdg-sched-vacant-list">
                      {vacantRanges.map((r) => (
                        <button
                          key={r.start}
                          type="button"
                          className="cdg-sched-vacant"
                          onClick={() => openCreateDrawer(r.start)}
                        >
                          <i className="cdg-dot cdg-dot--open" aria-hidden="true" />
                          <strong>{formatShortDateRange(r.start, r.end)}</strong>
                          <span>
                            {diffDaysInclusive(r.start, r.end)} open day
                            {diffDaysInclusive(r.start, r.end) === 1 ? '' : 's'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              ) : scheduleGroups.length === 0 ? (
                <div className="cdg-empty">
                  <p>No sessions match this filter or search query.</p>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => openCreateDrawer(ANCHOR_TODAY)}
                  >
                    Schedule a session
                  </button>
                </div>
              ) : (
                scheduleGroups.map((group) => {
                  const open = isSchedMonthOpen(group.key);
                  return (
                    <section key={group.key} className="cdg-sched-group">
                      <button
                        type="button"
                        className="cdg-sched-group__head"
                        aria-expanded={open}
                        onClick={() =>
                          setOpenSchedMonths((prev) => ({
                            ...prev,
                            [group.key]: !open,
                          }))
                        }
                      >
                        <h3>{group.label}</h3>
                        <span className="cdg-sched-count">{group.items.length}</span>
                        <ChevronDown
                          size={18}
                          className={open ? 'cdg-rot-180' : ''}
                        />
                      </button>

                      {open && (
                        <div className="cdg-sched-list">
                          {group.items.map((session) => (
                            <article
                              key={session.id}
                              className={`cdg-sched-card${session.status === 'confirmed' ? ' is-confirmed' : ' is-talks'}`}
                            >
                              <div className="cdg-sched-card__stripe" aria-hidden="true" />
                              <div className="cdg-sched-card__thumb">
                                <img src={DOMAIN_IMAGES[session.domain]} alt="" />
                              </div>
                              <div className="cdg-sched-card__body">
                                <div className="cdg-sched-card__top">
                                  <span
                                    className={`cdg-stamp cdg-stamp--sm${session.status === 'confirmed' ? ' is-confirmed' : ' is-talks'}`}
                                  >
                                    {session.status === 'confirmed' ? 'CONFIRMED' : 'IN TALKS'}
                                  </span>
                                  <span className="mono">{session.code}</span>
                                  <span>{formatShortDateRange(session.startDate, session.endDate)}</span>
                                  {session.isPreviewSample && (
                                    <span className="cdg-sample-tag">Sample</span>
                                  )}
                                </div>
                                <h4>{session.title}</h4>
                                <p>
                                  <strong>{session.institution}</strong> · {session.city} ·{' '}
                                  {session.attendees} learners
                                </p>
                              </div>
                              <div className="cdg-sched-card__actions">
                                <button
                                  type="button"
                                  className="cdg-cal-key-btn"
                                  onClick={() => showOnCalendar(session)}
                                >
                                  <CalendarSearch size={15} />
                                  <span>Show on calendar</span>
                                </button>
                              </div>
                            </article>
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Desktop sticky Ticket Drawer OR Schedule Side Column */}
        {panelOpen && viewMode === 'month' && (
          <aside className="cdg-cal-side" aria-label="Selected day details">
            {renderTicketPanel()}
          </aside>
        )}

        {viewMode === 'schedule' && (
          <aside className="cdg-cal-side" aria-label="Upcoming sessions and status guide">
            <div className="cdg-sched-side">
              <section className="cdg-side-card">
                <h3>Coming up</h3>
                {upcomingSessions.length === 0 ? (
                  <p className="cdg-side-muted">No upcoming sessions scheduled.</p>
                ) : (
                  <ul className="cdg-side-upcoming">
                    {upcomingSessions.map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          className={`cdg-side-up-btn${s.status === 'confirmed' ? ' is-confirmed' : ' is-talks'}`}
                          onClick={() => showOnCalendar(s)}
                        >
                          <img src={DOMAIN_IMAGES[s.domain]} alt="" />
                          <span>
                            <strong>{s.title}</strong>
                            <small>
                              {formatShortDateRange(s.startDate, s.endDate)} · {s.institution}
                            </small>
                          </span>
                          <ArrowRight size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="cdg-side-card">
                <h3>Status colours</h3>
                <ul className="cdg-side-statuses">
                  <li className="is-confirmed">
                    <i className="cdg-dot cdg-dot--confirmed" aria-hidden="true" />
                    Confirmed · {sessions.filter((s) => s.status === 'confirmed').length}
                  </li>
                  <li className="is-talks">
                    <i className="cdg-dot cdg-dot--talks" aria-hidden="true" />
                    In talks · {sessions.filter((s) => s.status === 'in-talks').length}
                  </li>
                </ul>
              </section>

              <IconKeyGrid compact />
            </div>
          </aside>
        )}
      </div>

      {/* Mobile / Tablet Bottom Sheet for Ticket Details */}
      {panelOpen && viewMode === 'month' && (
        <div
          className="cdg-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Day details"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePanel();
          }}
        >
          <div className="cdg-sheet">
            <div className="cdg-sheet__grip" aria-hidden="true" />
            {renderTicketPanel()}
          </div>
        </div>
      )}

      {/* Create / Edit Session Slide-Over Drawer */}
      {drawerOpen && (
        <div
          className="cdg-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Session form"
        >
          <div className="cdg-drawer">
            <div className="cdg-drawer__head">
              <div>
                <p className="eyebrow">Campus Session Planner</p>
                <h2>{draft.id ? 'Edit session' : 'Plan a new session'}</h2>
              </div>
              <button
                type="button"
                className="cdg-icon-btn"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close session form"
              >
                <X size={18} />
              </button>
            </div>
            <SessionForm
              draft={draft}
              errors={draftErrors}
              onChange={setDraft}
              onSubmit={handleSaveDraft}
              onCancel={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* AI Syllabus Analyzer Modal */}
      {showAnalyzer && (
        <div
          className="cdg-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Syllabus analyzer"
        >
          <div className="cdg-drawer cdg-drawer--wide">
            <DocAnalyzerPanel
              onApplyToSession={handleApplyDocResult}
              onClose={() => setShowAnalyzer(false)}
            />
          </div>
        </div>
      )}

      {/* Live Google Search Grounding Research Drawer */}
      {showResearch && (
        <div
          className="cdg-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Live industry research"
        >
          <div className="cdg-drawer cdg-drawer--wide">
            <LiveResearchPanel
              onApplyToSession={handleApplyResearchResult}
              onClose={() => setShowResearch(false)}
            />
          </div>
        </div>
      )}
    </main>
  );
}

function SessionForm({
  draft,
  errors,
  onChange,
  onSubmit,
  onCancel,
}: {
  draft: DraftState;
  errors: Record<string, string>;
  onChange: (next: DraftState) => void;
  onSubmit: (ev: React.FormEvent) => void;
  onCancel: () => void;
}) {
  const applyDuration = (extraDays: number) => {
    const start = draft.startDate || ANCHOR_TODAY;
    onChange({
      ...draft,
      startDate: start,
      endDate: addDaysToKey(start, extraDays),
    });
  };

  return (
    <form className="cdg-sform" onSubmit={onSubmit} noValidate>
      <div className="cdg-sform__field">
        <label htmlFor="s-title">Session title *</label>
        <input
          id="s-title"
          type="text"
          value={draft.title}
          onChange={(e) => onChange({ ...draft, title: e.target.value })}
          placeholder="e.g., Agentic AI & Real-World Architecture Lab"
        />
        {errors.title && <span className="cdg-field-err">{errors.title}</span>}
      </div>

      <div className="cdg-sform__row">
        <div className="cdg-sform__field">
          <label htmlFor="s-start">Start date *</label>
          <input
            id="s-start"
            type="date"
            value={draft.startDate}
            onChange={(e) => {
              const s = e.target.value;
              onChange({
                ...draft,
                startDate: s,
                endDate: draft.endDate < s ? s : draft.endDate,
              });
            }}
          />
          {errors.startDate && <span className="cdg-field-err">{errors.startDate}</span>}
        </div>
        <div className="cdg-sform__field">
          <label htmlFor="s-end">End date *</label>
          <input
            id="s-end"
            type="date"
            value={draft.endDate}
            min={draft.startDate}
            onChange={(e) => onChange({ ...draft, endDate: e.target.value })}
          />
          {errors.endDate && <span className="cdg-field-err">{errors.endDate}</span>}
        </div>
      </div>

      <div className="cdg-sform__presets" role="group" aria-label="Quick duration presets">
        <button type="button" onClick={() => applyDuration(0)}>
          1 day
        </button>
        <button type="button" onClick={() => applyDuration(1)}>
          2-day workshop
        </button>
        <button type="button" onClick={() => applyDuration(2)}>
          3-day hackathon
        </button>
        {draft.startDate && draft.endDate >= draft.startDate && (
          <span className="cdg-sform__span-badge">
            {diffDaysInclusive(draft.startDate, draft.endDate)} day
            {diffDaysInclusive(draft.startDate, draft.endDate) === 1 ? '' : 's'}
          </span>
        )}
      </div>

      <div className="cdg-sform__field">
        <label>Domain track *</label>
        <div className="cdg-sform__domains">
          {SESSION_DOMAIN_LIST.map((d) => (
            <button
              key={d.key}
              type="button"
              className={`cdg-dom-pick${draft.domain === d.key ? ' is-active' : ''}`}
              onClick={() => onChange({ ...draft, domain: d.key })}
              style={{ ['--dom-c' as string]: d.color, ['--dom-s' as string]: d.soft }}
            >
              {d.short}
            </button>
          ))}
        </div>
      </div>

      <div className="cdg-sform__row">
        <div className="cdg-sform__field">
          <label htmlFor="s-format">Engagement format</label>
          <select
            id="s-format"
            value={draft.format}
            onChange={(e) => onChange({ ...draft, format: e.target.value })}
          >
            {SESSION_FORMATS.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt}
              </option>
            ))}
          </select>
        </div>
        <div className="cdg-sform__field">
          <label htmlFor="s-city">Hub city</label>
          <select
            id="s-city"
            value={draft.city}
            onChange={(e) => onChange({ ...draft, city: e.target.value as DraftState['city'] })}
          >
            {SESSION_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="cdg-sform__row">
        <div className="cdg-sform__field">
          <label htmlFor="s-inst">College / Institution *</label>
          <input
            id="s-inst"
            type="text"
            value={draft.institution}
            onChange={(e) => onChange({ ...draft, institution: e.target.value })}
            placeholder="College or IEEE chapter name"
          />
          {errors.institution && <span className="cdg-field-err">{errors.institution}</span>}
        </div>
        <div className="cdg-sform__field">
          <label htmlFor="s-pax">Expected learners *</label>
          <input
            id="s-pax"
            type="number"
            min={10}
            max={5000}
            value={draft.attendees}
            onChange={(e) => onChange({ ...draft, attendees: e.target.value })}
          />
          {errors.attendees && <span className="cdg-field-err">{errors.attendees}</span>}
        </div>
      </div>

      <div className="cdg-sform__row">
        <div className="cdg-sform__field">
          <label htmlFor="s-coord">Coordinator name *</label>
          <input
            id="s-coord"
            type="text"
            value={draft.coordinator}
            onChange={(e) => onChange({ ...draft, coordinator: e.target.value })}
            placeholder="Faculty or student lead"
          />
          {errors.coordinator && <span className="cdg-field-err">{errors.coordinator}</span>}
        </div>
        <div className="cdg-sform__field">
          <label htmlFor="s-contact">Email or phone *</label>
          <input
            id="s-contact"
            type="text"
            value={draft.contact}
            onChange={(e) => onChange({ ...draft, contact: e.target.value })}
            placeholder="name@college.edu"
          />
          {errors.contact && <span className="cdg-field-err">{errors.contact}</span>}
        </div>
      </div>

      <div className="cdg-sform__row">
        <div className="cdg-sform__field">
          <label htmlFor="s-venue">Venue / lab note</label>
          <input
            id="s-venue"
            type="text"
            value={draft.venueNote}
            onChange={(e) => onChange({ ...draft, venueNote: e.target.value })}
            placeholder="Auditorium, CS Lab, or Online"
          />
        </div>
        <div className="cdg-sform__field">
          <label htmlFor="s-status">Status</label>
          <select
            id="s-status"
            value={draft.status}
            onChange={(e) => onChange({ ...draft, status: e.target.value as SessionStatus })}
          >
            <option value="in-talks">In talks</option>
            <option value="confirmed">Confirmed</option>
          </select>
        </div>
      </div>

      <div className="cdg-sform__field">
        <label htmlFor="s-notes">Syllabus / prerequisites note</label>
        <textarea
          id="s-notes"
          rows={3}
          value={draft.notes}
          onChange={(e) => onChange({ ...draft, notes: e.target.value })}
          placeholder="Semester level, key tools, or follow-up micro-resource goals"
        />
      </div>

      <p className="cdg-sform__note">
        Saved locally in your browser preview. Connect a persistent backend later per{' '}
        <code>Contact_Backend_Plan_CDG.md</code> to share live bookings across devices.
      </p>

      <div className="cdg-sform__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn">
          {draft.id ? 'Save changes' : 'Add to calendar'}
        </button>
      </div>
    </form>
  );
}
