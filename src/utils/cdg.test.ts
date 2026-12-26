import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeStageLifts,
  filterByQueryAndTag,
  isValidTheme,
  normalizeRoute,
  pad2,
  parseInternalHref,
  ramp,
} from './cdg.ts';

test('normalizeRoute resolves known hubs and falls back to root', () => {
  assert.equal(normalizeRoute('/'), '/');
  assert.equal(normalizeRoute('/books'), '/books');
  assert.equal(normalizeRoute('/books/'), '/books');
  assert.equal(normalizeRoute('/resources'), '/resources');
  assert.equal(normalizeRoute('/campus-highlights/'), '/campus-highlights');
  assert.equal(normalizeRoute('/unknown-page'), '/');
  assert.equal(normalizeRoute(''), '/');
});

test('parseInternalHref handles anchors, root routes, and external links', () => {
  assert.deepEqual(parseInternalHref('#domains'), { path: '/', hash: 'domains' });
  assert.deepEqual(parseInternalHref('/#plan'), { path: '/', hash: 'plan' });
  assert.deepEqual(parseInternalHref('/books'), { path: '/books', hash: '' });
  assert.deepEqual(parseInternalHref('/resources#guides'), {
    path: '/resources',
    hash: 'guides',
  });
  assert.equal(parseInternalHref('https://ctrldatagrow.in'), null);
  assert.equal(parseInternalHref('mailto:team@example.com'), null);
  assert.equal(parseInternalHref('tel:+910000000000'), null);
});

test('isValidTheme accepts the five supported theme keys', () => {
  assert.equal(isValidTheme('mint'), true);
  assert.equal(isValidTheme('dark'), true);
  assert.equal(isValidTheme('ocean'), true);
  assert.equal(isValidTheme('blossom'), true);
  assert.equal(isValidTheme('sand'), true);
  assert.equal(isValidTheme('purple'), false);
  assert.equal(isValidTheme(null), false);
});

test('computeStageLifts peaks at the active stage index', () => {
  const atStart = computeStageLifts(100, 8).map(Number);
  assert.equal(atStart[0], 1);
  assert.ok(atStart[0] > atStart[7]);

  const atEnd = computeStageLifts(0, 8).map(Number);
  assert.equal(atEnd[7], 1);
  assert.ok(atEnd[7] > atEnd[0]);
});

test('filterByQueryAndTag filters by category/city and text query', () => {
  const items = [
    {
      title: 'Distributed Systems Primer',
      summary: 'Scalability and architecture patterns',
      category: 'Systems',
      city: 'Hyderabad',
      tags: ['Backend'],
    },
    {
      title: 'Applied Analytics Guide',
      summary: 'Query optimization and BI workflows',
      category: 'Data',
      city: 'Visakhapatnam',
      tags: ['SQL'],
    },
  ];
  assert.equal(filterByQueryAndTag(items, '', 'All').length, 2);
  assert.equal(filterByQueryAndTag(items, '', 'Systems').length, 1);
  assert.equal(filterByQueryAndTag(items, 'query', 'All').length, 1);
  assert.equal(filterByQueryAndTag(items, '', 'Visakhapatnam', 'city').length, 1);
  assert.equal(filterByQueryAndTag(items, 'missing', 'All').length, 0);
});

test('ramp and pad2 clamp and format correctly', () => {
  assert.equal(ramp(-1, 0, 1), 0);
  assert.equal(ramp(0.5, 0, 1), 0.5);
  assert.equal(ramp(2, 0, 1), 1);
  assert.equal(pad2(3), '03');
  assert.equal(pad2(12), '12');
});
