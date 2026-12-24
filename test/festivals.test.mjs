import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FESTIVALS,
  daysUntil,
  detectFestival,
  festivalById,
  festivalsByUpcoming,
  formatWindow,
  isFestivalOn,
  localISO,
  nextWindow,
  scheduleLabel,
  windowsFor,
} from '../shared/festivals.js';

const atNoon = (iso) => new Date(`${iso}T12:00:00`);
const detectOn = (iso) => detectFestival(atNoon(iso))?.id || null;

test('catalogue covers all major festivals with complete metadata and unique ids', () => {
  assert.equal(FESTIVALS.length, 20);
  const ids = FESTIVALS.map((f) => f.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const f of FESTIVALS) {
    assert.ok(f.name && f.emoji && f.banner && f.blurb, `${f.id} metadata`);
    assert.match(f.accent, /^#[0-9a-f]{6}$/i, `${f.id} accent`);
    assert.match(f.accent2, /^#[0-9a-f]{6}$/i, `${f.id} accent2`);
    assert.ok(f.annual || f.occurrences, `${f.id} needs annual or dated windows`);
  }
  for (const id of ['diwali', 'christmas', 'holi', 'eid', 'navratri', 'ganesh', 'onam', 'janmashtami', 'raksha', 'gurunanak', 'pongal', 'ugadi', 'baisakhi', 'buddha', 'ramnavami', 'shivratri', 'gandhi', 'independence', 'republic', 'newyear']) {
    assert.ok(festivalById(id), `missing ${id}`);
  }
});

test('dated windows for lunar festivals are valid and sorted', () => {
  for (const f of FESTIVALS) {
    if (!f.occurrences) continue;
    for (const [year, ranges] of Object.entries(f.occurrences)) {
      assert.ok(Number(year) >= 2026 && Number(year) <= 2028, `${f.id} year ${year}`);
      for (const [start, end] of ranges) {
        assert.match(start, /^\d{4}-\d{2}-\d{2}$/);
        assert.match(end, /^\d{4}-\d{2}-\d{2}$/);
        assert.ok(start <= end, `${f.id} window ${start}..${end}`);
      }
    }
  }
});

test('detects Diwali, Christmas, Holi, Eid and other key dates', () => {
  assert.equal(detectOn('2026-12-25'), 'christmas');
  assert.equal(detectOn('2026-12-24'), 'christmas');
  assert.equal(detectOn('2026-11-08'), 'diwali');
  assert.equal(detectOn('2026-11-07'), 'diwali');
  assert.equal(detectOn('2026-11-09'), 'diwali');
  assert.equal(detectOn('2026-03-04'), 'holi');
  assert.equal(detectOn('2026-03-03'), 'holi');
  assert.equal(detectOn('2026-03-21'), 'eid');
  assert.equal(detectOn('2026-05-28'), 'eid');
  assert.equal(detectOn('2026-08-15'), 'independence');
  assert.equal(detectOn('2026-01-26'), 'republic');
  assert.equal(detectOn('2026-09-14'), 'ganesh');
  assert.equal(detectOn('2026-08-26'), 'onam');
  assert.equal(detectOn('2026-09-04'), 'janmashtami');
  assert.equal(detectOn('2026-08-28'), 'raksha');
  assert.equal(detectOn('2026-11-24'), 'gurunanak');
  assert.equal(detectOn('2026-05-01'), 'buddha');
  assert.equal(detectOn('2026-04-14'), 'baisakhi');
  assert.equal(detectOn('2026-01-14'), 'pongal');
  assert.equal(detectOn('2026-03-19'), 'ugadi');
  assert.equal(detectOn('2026-03-26'), 'ramnavami');
  assert.equal(detectOn('2026-02-15'), 'shivratri');
  assert.equal(detectOn('2026-10-02'), 'gandhi');
  assert.equal(detectOn('2026-10-19'), 'navratri');
  assert.equal(detectOn('2026-01-01'), 'newyear');
  assert.equal(detectOn('2027-01-02'), 'newyear');
  assert.equal(detectOn('2027-10-29'), 'diwali');
  assert.equal(detectOn('2028-10-17'), 'diwali');
  assert.equal(detectOn('2028-08-13'), 'janmashtami');
  assert.equal(detectOn('2028-08-15'), 'independence');
});

test('no festival on ordinary days, and Gandhi Jayanti wins over an overlapping Navratri window', () => {
  assert.equal(detectOn('2026-06-15'), null);
  assert.equal(detectOn('2027-01-20'), null);
  assert.equal(detectOn('2028-07-04'), null);
  // 2 Oct 2027 falls inside the 2027 Navratri window (30 Sep - 9 Oct); the national day takes precedence.
  assert.equal(detectOn('2027-10-02'), 'gandhi');
  assert.equal(detectOn('2027-10-03'), 'navratri');
  assert.equal(isFestivalOn(festivalById('navratri'), atNoon('2027-10-02')), true);
});

test('every festival is actually detected at least once across 2026-2028', () => {
  const seen = new Set();
  const d = new Date(2026, 0, 1);
  const end = new Date(2028, 11, 31);
  let prev = '';
  while (d <= end) {
    const iso = localISO(d);
    const active = detectFestival(new Date(d.getTime() + 12 * 3600 * 1000));
    if (active) seen.add(active.id);
    // detectFestival uses the local date; the +12h guard avoids any DST edge at midnight.
    d.setDate(d.getDate() + 1);
    prev = iso;
  }
  assert.ok(prev.length === 10);
  for (const f of FESTIVALS) assert.ok(seen.has(f.id), `${f.id} never detected`);
  assert.equal(seen.size, FESTIVALS.length);
});

test('windowsFor handles year wrapping for New Year and annual repeats', () => {
  const ny = festivalById('newyear');
  assert.equal(isFestivalOn(ny, atNoon('2026-01-01')), true);
  assert.equal(isFestivalOn(ny, atNoon('2025-12-31')), true);
  assert.equal(isFestivalOn(ny, atNoon('2026-12-31')), true);
  assert.equal(isFestivalOn(ny, atNoon('2027-01-02')), true);
  assert.equal(isFestivalOn(ny, atNoon('2027-01-03')), false);
  const windows = windowsFor(ny, 2026);
  assert.ok(windows.some((w) => w.start === '2026-12-30' && w.end === '2027-01-02'));
  assert.ok(windows.some((w) => w.start === '2025-12-30' && w.end === '2026-01-02'));
});

test('nextWindow, formatWindow, scheduleLabel and daysUntil describe upcoming dates', () => {
  const today = atNoon('2026-12-25');
  const christmas = festivalById('christmas');
  assert.equal(daysUntil(christmas, today), 0);
  assert.match(scheduleLabel(christmas, today), /Dec 23 – 26 every year/);

  const diwali = festivalById('diwali');
  const next = nextWindow(diwali, today);
  assert.deepEqual(next, { start: '2027-10-28', end: '2027-10-30' });
  assert.equal(formatWindow(next), 'Oct 28–30, 2027');
  assert.equal(formatWindow({ start: '2027-10-02', end: '2027-10-02' }), 'Oct 2, 2027');
  assert.equal(formatWindow({ start: '2026-12-30', end: '2027-01-02' }), 'Dec 30, 2026 – Jan 2, 2027');
  assert.equal(daysUntil(diwali, today) > 300, true);

  const newyear = festivalById('newyear');
  assert.equal(daysUntil(newyear, today), 5);
  const ordered = festivalsByUpcoming(today);
  assert.equal(ordered[0].id, 'christmas');
  assert.equal(ordered[1].id, 'newyear');
});

test('the whole calendar is deterministic and local-date safe at midnight boundaries', () => {
  const late = new Date(2026, 11, 25, 23, 59, 59);
  const early = new Date(2026, 11, 26, 0, 0, 1);
  assert.equal(detectFestival(late)?.id, 'christmas');
  assert.equal(detectFestival(early)?.id, 'christmas');
  const nextDay = new Date(2026, 11, 27, 0, 0, 1);
  assert.equal(detectFestival(nextDay), null);
});
