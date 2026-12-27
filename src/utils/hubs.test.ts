import assert from 'node:assert/strict';
import test from 'node:test';
import { HUB_BOOKS, HUB_CAMPUS_VISITS, HUB_RESOURCES } from '../data/hubs.ts';
import { filterBooks, filterResources, filterVisits, toggleSavedId, wrapIndex } from './hubs.ts';

test('toggleSavedId adds and removes IDs cleanly without mutation', () => {
  const initial = ['bk-01'];
  const added = toggleSavedId(initial, 'bk-02');
  assert.deepEqual(initial, ['bk-01']);
  assert.deepEqual(added, ['bk-01', 'bk-02']);
  assert.deepEqual(toggleSavedId(added, 'bk-01'), ['bk-02']);
});

test('filterBooks filters by category, level, savedOnly, and search query', () => {
  assert.equal(
    filterBooks(HUB_BOOKS, { query: '', category: 'All', level: 'All' }).length,
    HUB_BOOKS.length,
  );
  const systems = filterBooks(HUB_BOOKS, { query: '', category: 'Systems', level: 'All' });
  assert.ok(systems.length >= 2);
  assert.ok(systems.every((b) => b.category === 'Systems'));

  const advancedAi = filterBooks(HUB_BOOKS, { query: '', category: 'AI', level: 'Advanced' });
  assert.equal(advancedAi.length, 1);
  assert.equal(advancedAi[0].author, 'Chip Huyen');

  const queryHit = filterBooks(HUB_BOOKS, { query: 'keyset', category: 'All', level: 'All' });
  assert.equal(queryHit.length, 0);
  const sqlHit = filterBooks(HUB_BOOKS, { query: 'sql', category: 'All', level: 'All' });
  assert.equal(sqlHit.length, 1);
  assert.equal(sqlHit[0].id, 'bk-04');

  const savedOnly = filterBooks(HUB_BOOKS, {
    query: '',
    category: 'All',
    level: 'All',
    savedOnly: true,
    savedIds: ['bk-01', 'bk-03'],
  });
  assert.deepEqual(
    savedOnly.map((b) => b.id),
    ['bk-01', 'bk-03'],
  );
});

test('filterResources filters by audience, savedOnly, and search query', () => {
  const students = filterResources(HUB_RESOURCES, { query: '', audience: 'Students' });
  assert.ok(students.length >= 2);
  assert.ok(students.every((r) => r.audience === 'Students'));

  const faculty = filterResources(HUB_RESOURCES, { query: '', audience: 'Faculty' });
  assert.equal(faculty.length, 1);
  assert.equal(faculty[0].id, 'res-05');

  const hackathon = filterResources(HUB_RESOURCES, {
    query: 'rubrics',
    audience: 'Hackathons',
  });
  assert.equal(hackathon.length, 1);
  assert.equal(hackathon[0].id, 'res-03');
});

test('filterVisits filters by city, format, and search text', () => {
  const vizag = filterVisits(HUB_CAMPUS_VISITS, { query: '', city: 'Visakhapatnam', format: 'All' });
  assert.ok(vizag.length >= 2);
  assert.ok(vizag.every((v) => v.city === 'Visakhapatnam'));

  const hydHack = filterVisits(HUB_CAMPUS_VISITS, {
    query: '',
    city: 'Hyderabad',
    format: 'Workshops & hackathons',
  });
  assert.equal(hydHack.length, 1);
  assert.equal(hydHack[0].id, 'cv-02');
});

test('wrapIndex cycles forward and backward safely across gallery lengths', () => {
  assert.equal(wrapIndex(0, -1, 3), 2);
  assert.equal(wrapIndex(2, 1, 3), 0);
  assert.equal(wrapIndex(1, 1, 3), 2);
  assert.equal(wrapIndex(0, 1, 0), 0);
});
