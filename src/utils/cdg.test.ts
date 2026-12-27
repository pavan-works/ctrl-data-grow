import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeStageLifts,
  filterByQueryAndTag,
  isValidTheme,
  normalizeRoute,
  parseInternalHref,
  ROUTE_LIST,
  ROUTE_META,
} from './cdg.ts';
import {
  buildMonthGrid,
  cellJoinsNext,
  cosineSimilarity,
  dayRelative,
  diffDaysInclusive,
  formatShortDateRange,
  getMonthStats,
  getMonthSummary,
  getSessionsInRange,
  getVacantRangesInMonth,
  getWeekSegments,
  isDateInRange,
  normalizeDateRange,
  rangeJoinsNext,
  relativeTiming,
  validateContactDraft,
  validateSessionDraft,
} from './planner.ts';
import { INITIAL_PREVIEW_SESSIONS } from '../data/planner.ts';

test('isValidTheme validates supported theme keys', () => {
  assert.equal(isValidTheme('mint'), true);
  assert.equal(isValidTheme('dark'), true);
  assert.equal(isValidTheme('sand'), true);
  assert.equal(isValidTheme('purple'), false);
  assert.equal(isValidTheme(null), false);
});

test('normalizeRoute maps valid hubs including /planner and falls back to /', () => {
  assert.equal(normalizeRoute('/'), '/');
  assert.equal(normalizeRoute('/planner'), '/planner');
  assert.equal(normalizeRoute('/planner/'), '/planner');
  assert.equal(normalizeRoute('/books'), '/books');
  assert.equal(normalizeRoute('/books/'), '/books');
  assert.equal(normalizeRoute('/resources'), '/resources');
  assert.equal(normalizeRoute('/campus-highlights'), '/campus-highlights');
  assert.equal(normalizeRoute('/unknown-page'), '/');
});

test('ROUTE_META provides unique titles, descriptions, and canonical URLs per route', () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const canonicals = new Set<string>();

  for (const route of ROUTE_LIST) {
    const meta = ROUTE_META[route];
    assert.ok(meta.title.includes('Ctrl+Data+Grow'));
    assert.ok(meta.title.length >= 30 && meta.title.length <= 60, `Title length out of range: ${route} (${meta.title.length})`);
    assert.ok(meta.description.length >= 120 && meta.description.length <= 160, `Description length out of range: ${route} (${meta.description.length})`);
    assert.ok(meta.canonical.startsWith('https://ctrldatagrow.in/'));
    titles.add(meta.title);
    descriptions.add(meta.description);
    canonicals.add(meta.canonical);
  }

  assert.equal(titles.size, ROUTE_LIST.length);
  assert.equal(descriptions.size, ROUTE_LIST.length);
  assert.equal(canonicals.size, ROUTE_LIST.length);
});

test('parseInternalHref handles hash anchors, hub routes, and ignores external links', () => {
  assert.deepEqual(parseInternalHref('#domains'), { path: '/', hash: 'domains' });
  assert.deepEqual(parseInternalHref('/#plan'), { path: '/', hash: 'plan' });
  assert.deepEqual(parseInternalHref('/planner'), { path: '/planner', hash: '' });
  assert.deepEqual(parseInternalHref('/books'), { path: '/books', hash: '' });
  assert.equal(parseInternalHref('https://ctrldatagrow.in'), null);
  assert.equal(parseInternalHref('mailto:partnerships@ctrl-data-grow.com'), null);
});

test('computeStageLifts returns bounded Gaussian values with peak at target', () => {
  const lifts = computeStageLifts(0, 8);
  assert.equal(lifts.length, 8);
  assert.equal(lifts[7], '1.000');
  assert.ok(Number(lifts[0]) < Number(lifts[7]));
});

test('filterByQueryAndTag filters by category/city and search text', () => {
  const items = [
    { title: 'Distributed Systems Lab', summary: 'Scaling trade-offs', category: 'Systems', tags: ['arch'] },
    { title: 'Agentic AI Workflows', summary: 'Hands-on agents', category: 'AI', tags: ['agents'] },
  ];
  assert.equal(filterByQueryAndTag(items, '', 'All').length, 2);
  assert.equal(filterByQueryAndTag(items, '', 'AI').length, 1);
  assert.equal(filterByQueryAndTag(items, 'scaling', 'All').length, 1);
  assert.equal(filterByQueryAndTag(items, 'missing', 'All').length, 0);
});

test('buildMonthGrid produces complete 7-day weeks and accurate December 2026 stats', () => {
  const weeks = buildMonthGrid(2026, 11, '2026-12-26');
  assert.ok(weeks.length >= 5);
  assert.ok(weeks.every((w) => w.length === 7));
  const todayCell = weeks.flat().find((c) => c.dateKey === '2026-12-26');
  assert.ok(todayCell?.isToday);

  const stats = getMonthStats(INITIAL_PREVIEW_SESSIONS, 2026, 11);
  assert.equal(stats.total, 3);
  assert.equal(stats.confirmed, 2);
  assert.equal(stats.inTalks, 1);
  assert.equal(stats.bookedDays, 6);
  assert.equal(stats.openDays, 25);
});

test('getWeekSegments computes multi-day span across week cells', () => {
  const weeks = buildMonthGrid(2026, 11, '2026-12-15');
  const dec14Week = weeks.find((w) => w.some((c) => c.dateKey === '2026-12-14'));
  assert.ok(dec14Week);
  const segs = getWeekSegments(dec14Week, INITIAL_PREVIEW_SESSIONS);
  assert.equal(segs.length, 1);
  assert.equal(segs[0].startCol, 1); // Monday Dec 14
  assert.equal(segs[0].span, 3);     // Mon-Wed Dec 14-16
  assert.equal(diffDaysInclusive('2026-12-14', '2026-12-16'), 3);
  assert.equal(formatShortDateRange('2026-12-14', '2026-12-16'), '14–16 Dec 2026');
});

test('validateSessionDraft and validateContactDraft enforce required fields and bounds', () => {
  const badSession = validateSessionDraft({
    title: 'Hi',
    institution: '',
    coordinator: '',
    contact: 'invalid',
    city: 'Visakhapatnam',
    domain: 'ai',
    format: 'Guest Lectures & Tech Talks',
    startDate: '2026-12-20',
    endDate: '2026-12-18',
    attendees: 5,
  });
  assert.ok(badSession.title && badSession.institution && badSession.endDate && badSession.attendees);

  const okSession = validateSessionDraft({
    title: 'Agentic AI Campus Lab',
    institution: 'AU College of Engineering',
    coordinator: 'Dr. Rao',
    contact: 'coord@example.edu',
    city: 'Visakhapatnam',
    domain: 'ai',
    format: 'Agentic AI Build Sprints',
    startDate: '2026-12-20',
    endDate: '2026-12-21',
    attendees: 150,
  });
  assert.equal(Object.keys(okSession).length, 0);

  const honeypotHit = validateContactDraft({
    firstName: 'A',
    lastName: 'B',
    contact: 'a@b.com',
    message: 'Hello there from campus!',
    consent: true,
    companyWebsite: 'https://spam.example',
  });
  assert.ok(honeypotHit.form);
});

test('cosineSimilarity ranks identical vectors at 1 and orthogonal vectors at 0', () => {
  assert.equal(cosineSimilarity([1, 2, 3], [1, 2, 3]), 1);
  assert.equal(cosineSimilarity([1, 0, 0], [0, 1, 0]), 0);
  assert.equal(cosineSimilarity([], []), 0);
});

test('cellJoinsNext, getMonthSummary, relativeTiming, and vacant ranges match Chef Calendar logic', () => {
  const weeks = buildMonthGrid(2026, 11, '2026-12-26');
  const dec14Week = weeks.find((w) => w.some((c) => c.dateKey === '2026-12-14'))!;
  assert.equal(cellJoinsNext(dec14Week, 0, INITIAL_PREVIEW_SESSIONS), false); // Sun 13 -> Mon 14
  assert.equal(cellJoinsNext(dec14Week, 1, INITIAL_PREVIEW_SESSIONS), true);  // Mon 14 -> Tue 15
  assert.equal(cellJoinsNext(dec14Week, 2, INITIAL_PREVIEW_SESSIONS), true);  // Tue 15 -> Wed 16
  assert.equal(cellJoinsNext(dec14Week, 3, INITIAL_PREVIEW_SESSIONS), false); // Wed 16 -> Thu 17

  assert.deepEqual(getMonthSummary(INITIAL_PREVIEW_SESSIONS, 2026, 11), {
    count: 3,
    strongestStatus: 'confirmed',
  });
  assert.deepEqual(getMonthSummary(INITIAL_PREVIEW_SESSIONS, 2027, 0), {
    count: 1,
    strongestStatus: 'in-talks',
  });
  assert.deepEqual(getMonthSummary(INITIAL_PREVIEW_SESSIONS, 2026, 2), {
    count: 0,
    strongestStatus: null,
  });

  assert.equal(relativeTiming('2026-12-14', '2026-12-16', '2026-12-26'), 'Finished');
  assert.equal(relativeTiming('2026-12-28', '2026-12-28', '2026-12-26'), 'In 2 days');
  assert.equal(dayRelative('2026-12-26', '2026-12-26'), 'Today');
  assert.equal(dayRelative('2026-12-25', '2026-12-26'), 'Past');

  const vacant = getVacantRangesInMonth(INITIAL_PREVIEW_SESSIONS, 2026, 11);
  assert.equal(vacant[0].start, '2026-12-01');
  assert.equal(vacant[0].end, '2026-12-13');
  assert.equal(vacant[vacant.length - 1].start, '2026-12-29');
  assert.equal(vacant[vacant.length - 1].end, '2026-12-31');
});

test('multi-day range helpers normalize, check membership, join cells, and detect overlaps', () => {
  assert.deepEqual(normalizeDateRange('2026-12-10', '2026-12-08'), {
    start: '2026-12-08',
    end: '2026-12-10',
  });
  const range = normalizeDateRange('2026-12-08', '2026-12-10');
  assert.equal(isDateInRange('2026-12-07', range), false);
  assert.equal(isDateInRange('2026-12-08', range), true);
  assert.equal(isDateInRange('2026-12-09', range), true);
  assert.equal(isDateInRange('2026-12-10', range), true);
  assert.equal(isDateInRange('2026-12-11', range), false);
  assert.equal(isDateInRange('2026-12-09', null), false);

  const weeks = buildMonthGrid(2026, 11, '2026-12-26');
  const dec8Week = weeks.find((w) => w.some((c) => c.dateKey === '2026-12-08'))!;
  assert.equal(rangeJoinsNext(dec8Week, 1, range), false); // Mon 7 -> Tue 8
  assert.equal(rangeJoinsNext(dec8Week, 2, range), true);  // Tue 8 -> Wed 9
  assert.equal(rangeJoinsNext(dec8Week, 3, range), true);  // Wed 9 -> Thu 10
  assert.equal(rangeJoinsNext(dec8Week, 4, range), false); // Thu 10 -> Fri 11

  assert.equal(getSessionsInRange(INITIAL_PREVIEW_SESSIONS, range).length, 0);
  const overlapping = getSessionsInRange(INITIAL_PREVIEW_SESSIONS, {
    start: '2026-12-13',
    end: '2026-12-15',
  });
  assert.equal(overlapping.length, 1);
  assert.equal(overlapping[0].code, 'CDG-001');
});


