// Reusable SVG and markup pieces. HTML mockups insert them as {{name arguments}}.

const stroke = (d, width = 2.25) =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" />`;

const icons = {
  down: stroke('m6 9 6 6 6-6'),
  up: stroke('m6 15 6-6 6 6'),
  right: stroke('m9 6 6 6-6 6'),
  left: stroke('m15 6-6 6 6 6'),
  plus: stroke('M12 5v14M5 12h14'),
  minus: stroke('M5 12h14'),
  grip: stroke('M5 9h14M5 15h14'),
  search: stroke('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l4.5 4.5'),
  pencil: stroke('m5 19 .8-4L16 4.800a1.6 1.6 0 0 1 2.3 0l.9.9a1.6 1.6 0 0 1 0 2.300L9 18.200Z', 2),
  trash: stroke('M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7', 2),
  gear: `${stroke('M4 7h9M17 7h3M4 17h3M11 17h9', 2.25)}<circle cx="15" cy="7" r="2.25" fill="none" stroke="currentColor" stroke-width="2.25"/><circle cx="9" cy="17" r="2.25" fill="none" stroke="currentColor" stroke-width="2.25"/>`,
  home: stroke('M4 11.5 12 5l8 6.500V19a1 1 0 0 1-1 1h-4.500v-5h-5v5H5a1 1 0 0 1-1-1Z', 2),
  program: stroke('M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01', 2.25),
  dumbbell: stroke('M8.5 12h7M6.5 7v10M3.5 9.500v5M17.5 7v10M20.5 9.500v5', 2.25),
  calendar: stroke(
    'M5 6.500h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7.500a1 1 0 0 1 1-1ZM4 11h16M8.5 4v4M15.5 4v4',
    2,
  ),
  clock: stroke('M12 20.5a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 8v4.5l3 2M10 2h4', 2),
  swap: stroke('M4 8.5h14l-3.5-3.5M20 15.5H6l3.5 3.5', 2),
  skip: stroke('m6 6 8 6-8 6ZM18 6v12', 2),
  close: stroke('m6 6 12 12M18 6 6 18'),
  chart: stroke('M5 20v-6M12 20V5M19 20v-9', 2.5),
};

const icon = (name, size = 24) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;

const plates = {
  empty: [
    'Не выполнено',
    '<circle cx="18" cy="18" r="16.75" fill="none" stroke="var(--outline)" stroke-width="2.5"/><circle cx="18" cy="18" r="4" fill="none" stroke="var(--outline)" stroke-width="2"/>',
  ],
  done: [
    'Выполнено',
    '<circle cx="18" cy="18" r="18" fill="var(--day)"/><circle cx="18" cy="18" r="13.5" fill="none" stroke="var(--on-day)" stroke-opacity=".3" stroke-width="1.5"/><path d="m12 18.5 4.2 4.2 8-8.6" fill="none" stroke="var(--on-day)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  ],
  skipped: [
    'Пропущено',
    '<circle cx="18" cy="18" r="16.75" fill="none" stroke="var(--outline)" stroke-width="2.5" stroke-dasharray="5 4.56"/><path d="M12 18h12" fill="none" stroke="var(--muted)" stroke-width="3" stroke-linecap="round"/>',
  ],
};

const plate = (state) =>
  `<svg class="plate" viewBox="0 0 36 36" role="img" aria-label="${plates[state][0]}">${plates[state][1]}</svg>`;

const tabs = [
  ['home', 'home', 'Главная'],
  ['program', 'program', 'Программа'],
  ['library', 'dumbbell', 'Упражнения'],
  ['calendar', 'calendar', 'Календарь'],
  ['stats', 'chart', 'Статистика'],
];

const nav = (active) =>
  `<nav class="nav">${tabs
    .map(
      ([id, glyph, label]) =>
        `<a class="nav__item${id === active ? ' nav__item--active' : ''}" href="${id}.html">${icon(glyph, 26)}<span>${label}</span></a>`,
    )
    .join('')}</nav>`;

// Body halves are drawn for x >= 50 and mirrored, so both sides always match.
const silhouette =
  'M50 5C57 5 59.5 10 59.5 16 59.5 21 57 25 55.5 27 55.5 32 58 35 64 37 72 38.5 79 42 80 50 81 58 82 66 84 74 86.5 84 89 94 91 104 93 108 93 114 90.5 118 88.5 120 86.5 118 86 114L84 106C81 96 77 88 75 80 73 74 71 66 70 59 69 66 67.5 76 66 84 66 92 69.5 98 70.5 106 71.5 122 69.5 138 67 150 69 160 69.5 170 67 182L64 200C66 204 67.5 207 66.5 209.500H57C56 205 57 203 57 199 56 184 54 172 55 160 54 148 52 130 51 114H50Z';

const front = {
  traps: 'M55.5 31C57 35 60 36.5 64 38L57 40C54.5 38 54 34 55.5 31Z',
  'side-delts': 'M76 42.500C79.5 45 80 52 81 59 78 58 76 54 76 50 76 47 76 45 76 42.500Z',
  'front-delts':
    'M65 39.500C69 39 73 40 75 42 75.5 46 75 49 73.5 52 71.5 52 70.5 53 69.5 54 69 48 67 43 63.5 41Z',
  chest: 'M51 42.500C56 40.5 61 41 64.5 43.5 68 47 69 52 68 56.5 63 61.5 55 61.5 51 58Z',
  biceps: 'M71.5 56C75.5 55 79 60 80.5 67 81 71 79 75 76.5 74.5 73.5 70 71.5 62 71.5 56Z',
  forearms:
    'M77 78C81 76 84.5 82 86.5 90 87.5 96 88.5 100 89 103.500L86 104.500C82.5 97 78 88 77 78Z',
  abs: 'M51 62 58.5 63C59.5 73 59.5 84 57.5 94 55.5 100 53 105 51 108Z',
  obliques:
    'M60.5 63C64 62 66.5 60.5 68 59 68 67 66 76 64.5 84 64.5 88 65 92 66 96L60 98C61.5 86 61.5 74 60.5 63Z',
  abductors: 'M67 98C69 101 69.5 108 69.5 115L67.5 119C65.5 111 64.5 105 64.5 101Z',
  adductors: 'M51.5 114 55 110C54.5 120 54.5 128 54.5 137 52.5 130 51.5 121 51.5 114Z',
  quads:
    'M56.5 112C60 104.5 64 104.5 66.5 113 69 122 68.5 136 65.5 147 62.5 150 58 150 56.5 146 55 134 54.5 122 56.5 112Z',
  calves: 'M57 159C60 155 65 155 67 161 68 170 66.5 180 64 190H59C57.5 178 56.5 168 57 159Z',
};

const back = {
  traps: 'M50.8 28 55 31C56.5 35 60 37.5 64.5 39 60 44 55 55 50.8 69Z',
  'side-delts': front['side-delts'],
  'rear-delts':
    'M65 40.500C70 39.5 74 41 75 43 75.5 47 75 50 73 53 70 54 66.5 52 64.5 49 63.5 46 63.5 43 65 40.500Z',
  triceps: 'M71.5 56C76 54.5 80 60 81.5 68 81.5 73 78.5 76 76.5 75 73 70 71 62 71.5 56Z',
  forearms: front.forearms,
  lats: 'M62.5 49C65 53 68 55.5 70 58 69 68 66.5 77 65 84.5 60 84.5 55.5 80 52 73.5 56 66 60 57 62.5 49Z',
  'lower-back': 'M50.8 74C54 81 58 85 64.5 87L65 96 50.8 98Z',
  glutes: 'M50.8 100C57 95.5 66 96 69 103 71 111 69 118.5 64 120 58 121.5 52.5 119 50.8 115Z',
  hamstrings:
    'M53 121.500C58 124 64 123.5 68.5 119.5 69 131 68 141 65 148.5 61 150.5 57.5 149.5 56 146 54.5 138 53 129 53 121.500Z',
  calves:
    'M56.5 159C58.5 153 65 153 67 161 68.5 171 67 179 64 185 60 183 57.5 180 57 174 56 168 55.5 163 56.5 159Z',
};

const body = (muscles, offset, primary, secondary) => {
  const half = `<path d="${silhouette}" class="map__body"/>${Object.entries(muscles)
    .map(([name, d]) => {
      const level = primary.includes(name)
        ? ' map__primary'
        : secondary.includes(name)
          ? ' map__secondary'
          : '';
      return `<path d="${d}" class="map__muscle${level}"/>`;
    })
    .join('')}`;
  return `<g transform="translate(${offset} 0)"><g>${half}</g><g transform="matrix(-1 0 0 1 100 0)">${half}</g></g>`;
};

const muscleMap = (primary = '', secondary = '') => {
  const p = primary.split(',');
  const s = secondary.split(',');
  return `<svg class="map" viewBox="5 2 190 211" role="img" aria-label="Схема мышц: вид спереди и сзади">${body(front, 0, p, s)}${body(back, 100, p, s)}</svg>`;
};

// Exercise figures: white body, working muscles and weights in the day colour.
const limb = (d, width) =>
  `<path d="${d}" fill="none" stroke="var(--figure)" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const muscle = (d, width = 11) =>
  `<path d="${d}" fill="none" stroke="var(--figure-accent, var(--day))" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const gear = (d, width = 5) =>
  `<path d="${d}" fill="none" stroke="var(--figure)" stroke-opacity=".4" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const head = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="var(--figure)"/>`;
const disc = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--figure-accent, var(--day))" stroke="var(--figure-bg)" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3" fill="var(--figure-bg)"/>`;

const figures = {
  'lateral-raise': `${limb('M67 72 61 92v18M77 72l6 20v18', 11)}${limb('M72 46v24', 22)}${limb('M60 41 40 43 22 39M84 41l20 2 18-4', 9.5)}${muscle('M62 40.5 51 42M82 40.5 93 42', 12)}${head(72, 20)}${disc(20, 39, 11)}${disc(124, 39, 11)}`,
  'shoulder-press': `${gear('M52 94h40M72 96v16M58 112h28', 6)}${limb('M66 86 48 92v20M78 86l18 6v20', 11)}${limb('M72 54v28', 22)}${limb('M60 50 40 54l3-26M84 50l20 4-3-26', 9.5)}${muscle('M62 49 50 51.5M82 49l12 2.5', 12)}${head(72, 30)}${gear('M30 20h26M88 20h26', 5)}${disc(32, 20, 9)}${disc(54, 20, 9)}${disc(90, 20, 9)}${disc(112, 20, 9)}`,
  'bench-press': `${gear('M32 86h72M44 88v22M92 88v22', 7)}${limb('M90 72l24 4v32', 11)}${limb('M50 70h38', 20)}${limb('M56 66 60 34', 9.5)}${muscle('M54 64h18', 10)}${head(28, 68)}${disc(60, 28, 19)}`,
  squat: `${gear('M14 38h116', 6)}${limb('M64 78 42 80l4 30M80 78l22 2-4 30', 11)}${limb('M72 50v22', 22)}${limb('M60 46 46 54l2-14M84 46l14 8-2-14', 8.5)}${muscle('M60 79 46 80M84 79l14 1', 11)}${head(72, 24)}<g fill="var(--figure-accent, var(--day))"><rect x="12" y="16" width="9" height="44" rx="3"/><rect x="123" y="16" width="9" height="44" rx="3"/></g>`,
  pulldown: `${gear('M72 0v14M26 20l12-6h68l12 6', 5)}${gear('M50 92h44M72 94v18', 7)}${limb('M66 84 50 90v22M78 84l16 6v22', 11)}${limb('M72 52v26', 22)}${limb('M60 48 42 42 34 18M84 48l18-6 8-24', 9.5)}${muscle('M62 56 65 72M82 56l-3 16', 8)}${head(72, 30)}`,
  row: `${gear('M128 14v96M128 58H88', 5)}${gear('M30 96h38M50 98v14M112 78v26', 7)}${limb('M52 86 82 76l24 12', 11)}${limb('M50 52v26', 20)}${limb('M52 48 66 64l20-6', 9.5)}${muscle('M45 54v18', 9)}${head(54, 26)}`,
};

const figure = (name) =>
  `<svg class="figure" viewBox="0 0 144 120" role="img" aria-label="Иллюстрация упражнения"><rect width="144" height="120" rx="14" fill="var(--figure-bg)"/>${figures[name]}</svg>`;

// Day covers: ink shapes on the day colour, drawn for a wide banner.
const soft = (d, width) =>
  `<path d="${d}" fill="none" stroke="var(--ink)" stroke-opacity=".22" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ink = (d, width) =>
  `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rects = (list, radius = 5) =>
  list
    .map(
      ([x, y, w, h]) =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="var(--ink)"/>`,
    )
    .join('');

const covers = {
  bench: `${soft('M124 46v92M226 46v92M112 138h26M212 138h26', 9)}${soft('M152 104h46', 20)}${soft('M175 112v26M158 138h34', 8)}${ink('M28 56h294', 7)}${rects(
    [
      [50, 10, 17, 92],
      [72, 20, 14, 72],
      [91, 34, 10, 44],
      [283, 10, 17, 92],
      [264, 20, 14, 72],
      [249, 34, 10, 44],
    ],
  )}`,
  rack: `${soft('M112 8v132M238 8v132M112 12h126M112 110h126M98 140h30M222 140h30', 9)}${ink('M22 52h306', 7)}${rects(
    [
      [44, 4, 18, 96],
      [67, 4, 18, 96],
      [90, 26, 10, 52],
      [288, 4, 18, 96],
      [265, 4, 18, 96],
      [250, 26, 10, 52],
    ],
  )}`,
  cable: `${soft('M60 10h230M60 10v130M290 10v130M44 140h32M274 140h32', 9)}${ink('M175 14v46M128 72l14-12h66l14 12', 7)}${rects(
    [
      [84, 62, 34, 13],
      [84, 79, 34, 13],
      [84, 96, 34, 13],
      [84, 113, 34, 13],
      [232, 62, 34, 13],
      [232, 79, 34, 13],
      [232, 96, 34, 13],
      [232, 113, 34, 13],
    ],
  )}${soft('M101 14v44M249 14v44', 5)}${soft('M152 116h46', 18)}${soft('M175 124v16', 8)}`,
};

const cover = (name) =>
  `<svg class="cover" viewBox="0 0 350 146" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="-200" y="-200" width="750" height="550" fill="var(--day)"/>${covers[name]}</svg>`;

// Square versions of the covers for lists.
const thumbs = {
  bench: `${soft('M20 38h16', 7)}${soft('M28 41v9M22 50h12', 4)}${ink('M5 23h46', 3)}${rects(
    [
      [8, 10, 5, 26],
      [15, 14, 4, 18],
      [43, 10, 5, 26],
      [37, 14, 4, 18],
    ],
    1.5,
  )}`,
  rack: `${soft('M17 10v40M39 10v40M17 10h22M17 38h22', 4)}${ink('M4 24h48', 3)}${rects(
    [
      [7, 11, 6, 26],
      [43, 11, 6, 26],
    ],
    1.5,
  )}`,
  cable: `${soft('M10 50V8h36v42', 4)}${ink('M28 9v9M15 25l5-7h16l5 7', 3)}${rects(
    [
      [20, 31, 16, 5],
      [20, 38, 16, 5],
      [20, 45, 16, 5],
    ],
    1.5,
  )}`,
};

const thumb = (name) =>
  `<svg class="thumb" viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" fill="var(--day)"/>${thumbs[name]}</svg>`;

const partials = { icon, plate, nav, map: muscleMap, figure, cover, thumb };

export const expand = (html) =>
  html.replace(/\{\{(\w+)([^}]*)\}\}/g, (_, name, args) => {
    if (!partials[name]) throw new Error(`Unknown partial: ${name}`);
    return partials[name](...args.trim().split(/\s+/).filter(Boolean));
  });
