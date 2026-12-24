// Festival calendar and helpers shared by the renderer and tests.
// Fixed national / seasonal festivals repeat every year; lunar festivals use dated windows
// verified against the Indian holiday calendar for 2026-2028. The first matching festival wins.

/**
 * @typedef {Object} Festival
 * @property {string} id
 * @property {string} name
 * @property {string} emoji
 * @property {string} banner - Text painted on the festive banner in the office.
 * @property {string} blurb
 * @property {string} accent
 * @property {string} accent2
 * @property {string} [note]
 * @property {Array<{ from: string, to: string }>} [annual] - MM-DD windows, inclusive; may wrap the year.
 * @property {Record<number, Array<[string, string]>>} [occurrences] - ISO date windows per year.
 */

const ANNUAL = (from, to = from) => [{ from, to }];

/** @type {Festival[]} */
export const FESTIVALS = [
  {
    id: 'newyear',
    name: 'New Year',
    emoji: '🎆',
    banner: 'Happy New Year',
    blurb: 'Sky fireworks, balloons, confetti and a canopy of gold lights.',
    accent: '#f6c453',
    accent2: '#7dd3fc',
    annual: ANNUAL('12-30', '01-02'),
    note: 'Dec 30 – Jan 2 every year',
  },
  {
    id: 'pongal',
    name: 'Pongal & Makar Sankranti',
    emoji: '🪁',
    banner: 'Happy Pongal & Sankranti',
    blurb: 'Overflowing pongal pot, sugarcane, banana leaves, rangoli and kites in the air.',
    accent: '#f59e0b',
    accent2: '#22c55e',
    annual: ANNUAL('01-13', '01-16'),
    note: 'Jan 13 – 16 every year (Lohri, Makar Sankranti, Pongal)',
  },
  {
    id: 'republic',
    name: 'Republic Day',
    emoji: '🇮🇳',
    banner: 'Happy Republic Day',
    blurb: 'Tricolour flag, bunting, Ashoka Chakra medallion and marigold garlands.',
    accent: '#ff9933',
    accent2: '#138808',
    annual: ANNUAL('01-25', '01-26'),
    note: 'Jan 25 – 26 every year',
  },
  {
    id: 'shivratri',
    name: 'Maha Shivratri',
    emoji: '🔱',
    banner: 'Har Har Mahadev',
    blurb: 'Silver trishul, bel leaves, crescent moon and cool blue-white lights.',
    accent: '#93c5fd',
    accent2: '#e2e8f0',
    occurrences: {
      2026: [['2026-02-15', '2026-02-15']],
      2027: [['2027-03-06', '2027-03-06']],
      2028: [['2028-02-23', '2028-02-23']],
    },
  },
  {
    id: 'holi',
    name: 'Holi',
    emoji: '🎨',
    banner: 'Happy Holi',
    blurb: 'Clouds of gulal, colour splashes, pichkari and buckets of bright colour.',
    accent: '#f472b6',
    accent2: '#facc15',
    occurrences: {
      2026: [['2026-03-03', '2026-03-04']],
      2027: [['2027-03-21', '2027-03-22']],
      2028: [['2028-03-10', '2028-03-11']],
    },
  },
  {
    id: 'ugadi',
    name: 'Gudi Padwa & Ugadi',
    emoji: '🌿',
    banner: 'Happy Gudi Padwa & Ugadi',
    blurb: 'Raising the Gudi, a mango-leaf toran, kalash, rangoli and fresh green-gold lights.',
    accent: '#f6c453',
    accent2: '#16a34a',
    occurrences: {
      2026: [['2026-03-19', '2026-03-19']],
      2027: [['2027-04-07', '2027-04-07']],
      2028: [['2028-03-27', '2028-03-27']],
    },
  },
  {
    id: 'eid',
    name: 'Eid',
    emoji: '🌙',
    banner: 'Eid Mubarak',
    blurb: 'Glowing crescent and star, fanous lanterns, golden lights and an ornate festive mat.',
    accent: '#f6c453',
    accent2: '#0d9488',
    occurrences: {
      // Eid-ul-Fitr and Eid-ul-Adha (Bakrid). Moon-sighting dates may shift by a day.
      2026: [['2026-03-21', '2026-03-21'], ['2026-05-28', '2026-05-28']],
      2027: [['2027-03-10', '2027-03-10'], ['2027-05-17', '2027-05-17']],
      2028: [['2028-02-27', '2028-02-27'], ['2028-05-06', '2028-05-06']],
    },
  },
  {
    id: 'ramnavami',
    name: 'Ram Navami',
    emoji: '🏹',
    banner: 'Jai Shri Ram',
    blurb: 'Golden bow and arrow, saffron flag, marigold toran and sunlit rangoli.',
    accent: '#fb923c',
    accent2: '#fde047',
    occurrences: {
      2026: [['2026-03-26', '2026-03-26']],
      2027: [['2027-04-15', '2027-04-15']],
      2028: [['2028-04-03', '2028-04-03']],
    },
  },
  {
    id: 'baisakhi',
    name: 'Baisakhi & Harvest New Year',
    emoji: '🌾',
    banner: 'Happy Baisakhi',
    blurb: 'Golden wheat sheaves, dhol drum, harvest bunting and marigold garlands.',
    accent: '#f59e0b',
    accent2: '#84cc16',
    annual: ANNUAL('04-13', '04-15'),
    note: 'Apr 13 – 15 every year (Baisakhi, Vishu, Bihu)',
  },
  {
    id: 'buddha',
    name: 'Buddha Purnima',
    emoji: '🪷',
    banner: 'Happy Buddha Purnima',
    blurb: 'Blooming lotus, prayer flags, paper lanterns and a calm cream-gold glow.',
    accent: '#fcd34d',
    accent2: '#fb923c',
    occurrences: {
      2026: [['2026-05-01', '2026-05-01']],
      2027: [['2027-05-20', '2027-05-20']],
      2028: [['2028-05-08', '2028-05-08']],
    },
  },
  {
    id: 'independence',
    name: 'Independence Day',
    emoji: '🇮🇳',
    banner: 'Happy Independence Day',
    blurb: 'Waving tricolour, kites in the sky, tricolour bunting, marigold and rangoli.',
    accent: '#ff9933',
    accent2: '#138808',
    annual: ANNUAL('08-14', '08-15'),
    note: 'Aug 14 – 15 every year',
  },
  {
    id: 'raksha',
    name: 'Raksha Bandhan',
    emoji: '🪢',
    banner: 'Happy Raksha Bandhan',
    blurb: 'Rakhi thali, hanging rakhis, soft pink-gold lights and falling petals.',
    accent: '#fb7185',
    accent2: '#f6c453',
    occurrences: {
      2026: [['2026-08-28', '2026-08-28']],
      2027: [['2027-08-17', '2027-08-17']],
      2028: [['2028-08-05', '2028-08-05']],
    },
  },
  {
    id: 'janmashtami',
    name: 'Janmashtami',
    emoji: '🦚',
    banner: 'Happy Janmashtami',
    blurb: 'Peacock-feather jhula, a hanging matki, butter pot and midnight-blue lights.',
    accent: '#60a5fa',
    accent2: '#f6c453',
    occurrences: {
      2026: [['2026-09-04', '2026-09-04']],
      2027: [['2027-08-25', '2027-08-25']],
      2028: [['2028-08-13', '2028-08-13']],
    },
  },
  {
    id: 'onam',
    name: 'Onam',
    emoji: '🌼',
    banner: 'Happy Onam',
    blurb: 'A grand pookkalam, brass nilavilakku, banana leaves and rain of flower petals.',
    accent: '#fbbf24',
    accent2: '#16a34a',
    occurrences: {
      2026: [['2026-08-26', '2026-08-26']],
      2027: [['2027-09-12', '2027-09-12']],
      2028: [['2028-09-01', '2028-09-01']],
    },
  },
  {
    id: 'ganesh',
    name: 'Ganesh Chaturthi',
    emoji: '🐘',
    banner: 'Ganpati Bappa Morya',
    blurb: 'A marigold mandap with a stylised Ganesha idol, modak prasad and diyas.',
    accent: '#fb923c',
    accent2: '#ef4444',
    occurrences: {
      2026: [['2026-09-14', '2026-09-14']],
      2027: [['2027-09-04', '2027-09-04']],
      2028: [['2028-08-23', '2028-08-23']],
    },
  },
  {
    // Before navratri: on 2 Oct 2027 both overlap and the national day takes precedence.
    id: 'gandhi',
    name: 'Gandhi Jayanti',
    emoji: '🕊️',
    banner: 'Happy Gandhi Jayanti',
    blurb: 'A wooden charkha, white flowers, khadi drapes and a peaceful cream-green glow.',
    accent: '#f8fafc',
    accent2: '#4d7c0f',
    annual: ANNUAL('10-02'),
    note: 'Oct 2 every year',
  },
  {
    id: 'navratri',
    name: 'Navratri & Durga Puja',
    emoji: '🥁',
    banner: 'Happy Navratri',
    blurb: 'A glowing garbo, dandiya sticks, marigold garlands, diyas and garba colours.',
    accent: '#fb7185',
    accent2: '#f59e0b',
    occurrences: {
      2026: [['2026-10-11', '2026-10-20']],
      2027: [['2027-09-30', '2027-10-09']],
      2028: [['2028-09-19', '2028-09-27']],
    },
  },
  {
    id: 'diwali',
    name: 'Diwali',
    emoji: '🪔',
    banner: 'Happy Diwali',
    blurb: 'Rows of flickering diyas, marigold toran, rangoli, akash kandil lanterns, fairy lights and fireworks.',
    accent: '#f59e0b',
    accent2: '#fb7185',
    occurrences: {
      2026: [['2026-11-07', '2026-11-09']],
      2027: [['2027-10-28', '2027-10-30']],
      2028: [['2028-10-16', '2028-10-18']],
    },
  },
  {
    id: 'gurunanak',
    name: 'Guru Nanak Jayanti',
    emoji: '🪯',
    banner: 'Happy Guru Nanak Jayanti',
    blurb: 'A golden-canopied palki, Nishan Sahib, marigold garlands and warm gold-blue lights.',
    accent: '#f6c453',
    accent2: '#2563eb',
    occurrences: {
      2026: [['2026-11-24', '2026-11-24']],
      2027: [['2027-11-14', '2027-11-14']],
      2028: [['2028-11-02', '2028-11-02']],
    },
  },
  {
    id: 'christmas',
    name: 'Christmas',
    emoji: '🎄',
    banner: 'Merry Christmas',
    blurb: 'A decorated Christmas tree, wreaths, garlands, gifts, fairy lights and gentle snowfall.',
    accent: '#ef4444',
    accent2: '#22c55e',
    annual: ANNUAL('12-23', '12-26'),
    note: 'Dec 23 – 26 every year',
  },
];

/** Local-time ISO date, YYYY-MM-DD. */
export function localISO(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isoFromYMD(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function annualWindow(year, { from, to }) {
  const [fm, fd] = from.split('-').map(Number);
  const [tm, td] = to.split('-').map(Number);
  const wraps = fm > tm || (fm === tm && fd > td);
  return {
    start: isoFromYMD(year, fm, fd),
    end: isoFromYMD(wraps ? year + 1 : year, tm, td),
  };
}

/** All concrete date windows a festival covers around a given year. */
export function windowsFor(festival, year) {
  const out = [];
  if (festival.annual) {
    for (const w of festival.annual) {
      out.push(annualWindow(year - 1, w), annualWindow(year, w), annualWindow(year + 1, w));
    }
  }
  if (festival.occurrences) {
    for (const y of [year - 1, year, year + 1]) {
      for (const [start, end] of festival.occurrences[y] || []) out.push({ start, end });
    }
  }
  out.sort((a, b) => a.start.localeCompare(b.start));
  return out;
}

/** True when `date` falls inside one of the festival's windows. */
export function isFestivalOn(festival, date = new Date()) {
  const today = localISO(date);
  return windowsFor(festival, date.getFullYear()).some((w) => today >= w.start && today <= w.end);
}

/** The festival being celebrated today (first match in priority order), or null. */
export function detectFestival(date = new Date()) {
  return FESTIVALS.find((f) => isFestivalOn(f, date)) || null;
}

export function festivalById(id) {
  return FESTIVALS.find((f) => f.id === id) || null;
}

/** Next active (or ongoing) window for a festival, used by the picker. */
export function nextWindow(festival, date = new Date()) {
  const today = localISO(date);
  const list = windowsFor(festival, date.getFullYear()).sort((a, b) => a.start.localeCompare(b.start));
  return list.find((w) => w.end >= today) || list[list.length - 1] || null;
}

/** "Nov 7–9, 2026" / "Oct 2, 2027" / "Dec 30, 2026 – Jan 2, 2027". */
export function formatWindow(window) {
  if (!window) return '';
  const [sy, sm, sd] = window.start.split('-').map(Number);
  const [ey, em, ed] = window.end.split('-').map(Number);
  const month = (m) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
  if (sy === ey && sm === em && sd === ed) return `${month(sm)} ${sd}, ${sy}`;
  if (sy === ey && sm === em) return `${month(sm)} ${sd}–${ed}, ${sy}`;
  if (sy === ey) return `${month(sm)} ${sd} – ${month(em)} ${ed}, ${sy}`;
  return `${month(sm)} ${sd}, ${sy} – ${month(em)} ${ed}, ${ey}`;
}

/** Human schedule line for the picker: fixed festivals say "every year". */
export function scheduleLabel(festival, date = new Date()) {
  if (festival.note) return festival.note;
  const w = nextWindow(festival, date);
  return w ? formatWindow(w) : '';
}

/**
 * Days (0 = today) until the next window of a festival. Wrapping annual windows are handled.
 * Returns 0 while the festival is active.
 */
export function daysUntil(festival, date = new Date()) {
  const today = localISO(date);
  const w = nextWindow(festival, date);
  if (!w) return Infinity;
  if (today >= w.start && today <= w.end) return 0;
  const [y, m, d] = w.start.split('-').map(Number);
  const start = new Date(y, m - 1, d);
  const base = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.max(0, Math.round((start.getTime() - base.getTime()) / 86400000));
}

/** Festivals sorted for the picker: ongoing first, then soonest upcoming, then the rest. */
export function festivalsByUpcoming(date = new Date()) {
  return [...FESTIVALS].sort((a, b) => {
    const da = daysUntil(a, date);
    const db = daysUntil(b, date);
    if (da !== db) return da - db;
    return a.name.localeCompare(b.name);
  });
}
