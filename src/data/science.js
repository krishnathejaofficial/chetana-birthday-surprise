/* ---------------------------------------------------------------------------
 * Science-themed birthday content. Everything here is plain data: edit freely.
 * Facts about her: 5th year, Integrated M.Sc Biotechnology at VIT Vellore;
 * one-year research project at CSIR, Hyderabad; PhD abroad next (US first).
 * ------------------------------------------------------------------------- */

/** C · He · Ta · Na  →  "CHeTaNa" */
export const ELEMENTS = [
  { sym: 'C', word: 'Life', num: 6, name: 'Carbon', mass: 12.011, color: '#ff8fab',
    fact: 'The backbone of every living thing, DNA included. Basically the foundation of biotech, just like you.' },
  { sym: 'He', word: 'Lift', num: 2, name: 'Helium', mass: 4.0026, color: '#f2c48d',
    fact: 'Lighter than air. It lifts everything around it, which is what you do to every room you walk into.' },
  { sym: 'Ta', word: 'Strength', num: 73, name: 'Tantalum', mass: 180.95, color: '#9ad7ff',
    fact: 'One of the most corrosion-resistant metals, even used in surgical implants. Tough and quietly strong.' },
  { sym: 'Na', word: 'Spark', num: 11, name: 'Sodium', mass: 22.99, color: '#b9f5c8',
    fact: 'It powers every nerve signal in the body. Reactive, full of energy, never boring.' }
];

/**
 * 22 → 23 Wrapped. Only facts I know are used here. Fill in `big` with real
 * numbers if you have them (papers read, experiments run, etc.).
 */
export const WRAPPED = [
  { kicker: 'Your year, wrapped', big: '{prev} → {age}', text: 'A look back at the year you just levelled up through.', photo: '/images/her-01.jpg', hue: 340 },
  { kicker: 'Chapter of the year', big: 'Year 5', text: 'Integrated M.Sc Biotechnology at VIT Vellore. The final stretch of a five-year journey.', photo: '/images/her-03.jpg', hue: 300 },
  { kicker: 'Biggest move', big: 'CSIR', text: 'A one-year research project at CSIR, Hyderabad. Real lab, real research, real scientist.', photo: '/images/her-05.jpg', hue: 200 },
  { kicker: 'Top skill unlocked', big: 'Patience', text: 'Experiments that fail, protocols that change, results that take weeks. You kept going.', photo: '/images/her-02.jpg', hue: 30 },
  { kicker: 'Coming next', big: 'PhD', text: 'Abroad. The US is top of the list, and the rest of the world is on the shortlist.', photo: '/images/her-04.jpg', hue: 260 },
  { kicker: 'Level unlocked', big: '{age}', text: 'New year, new lab coat energy. Happy birthday, Chetana!', photo: '/images/her-06.jpg', hue: 350 }
];

/** Origin: Hyderabad (RGIA). Coordinates are the airports. */
export const ORIGIN = { code: 'HYD', city: 'Hyderabad', lat: 17.2403, lon: 78.4294, tz: 'Asia/Kolkata' };
export const DESTINATIONS = [
  { code: 'BOS', city: 'Boston', country: 'USA', lat: 42.3656, lon: -71.0096, tz: 'America/New_York', note: 'Harvard, MIT and a whole biotech cluster' },
  { code: 'SFO', city: 'San Francisco', country: 'USA', lat: 37.6213, lon: -122.379, tz: 'America/Los_Angeles', note: 'Bay Area biotech and UC campuses' },
  { code: 'JFK', city: 'New York', country: 'USA', lat: 40.6413, lon: -73.7781, tz: 'America/New_York', note: 'Rockefeller, Columbia and the city that never sleeps' },
  { code: 'LHR', city: 'London', country: 'UK', lat: 51.47, lon: -0.4543, tz: 'Europe/London', note: 'Crick Institute, Imperial and UCL' },
  { code: 'FRA', city: 'Heidelberg', country: 'Germany', lat: 50.0379, lon: 8.5622, tz: 'Europe/Berlin', note: 'EMBL and Max Planck, via Frankfurt' },
  { code: 'ZRH', city: 'Zurich', country: 'Switzerland', lat: 47.4582, lon: 8.5555, tz: 'Europe/Zurich', note: 'ETH Zurich and the Alps' },
  { code: 'YYZ', city: 'Toronto', country: 'Canada', lat: 43.6777, lon: -79.6248, tz: 'America/Toronto', note: 'U of T and a huge research hospital network' },
  { code: 'SIN', city: 'Singapore', country: 'Singapore', lat: 1.3644, lon: 103.9915, tz: 'Asia/Singapore', note: 'A*STAR and NUS, closest to home' }
];

/** Hidden words on the microscope slide. x / y are percentages of the slide. */
export const SPECIMENS = [
  { word: 'Brilliant', x: 22, y: 26 },
  { word: 'Sharp', x: 74, y: 20 },
  { word: 'Fearless', x: 64, y: 58 },
  { word: 'Curious', x: 24, y: 70 },
  { word: 'Dr. Chetana', x: 48, y: 42 },
  { word: 'Unstoppable', x: 78, y: 84 }
];

/** Petri dish colonies: one wish each. */
export const PETRI_WISHES = [
  'May every experiment this year work on the first try. Okay, the second.',
  'May your PCR bands always be clean and exactly where you expect them.',
  'May your supervisor read your draft and only say "Looks good".',
  'May your PhD applications land on the desks of people who instantly get how good you are.',
  'May you find a lab that feels like home, wherever in the world it is.',
  'May the coffee be strong and the centrifuge always balanced.',
  'May your first paper come sooner than you expect.',
  'May the visa process be boring and quick.',
  'May you never lose the curiosity that got you here.',
  'May Hyderabad give you great research, great food and great people.',
  'May you take breaks without feeling guilty about them.',
  'May {age} be the year everything you have been working for starts to click.'
];

/** Lab notebook entry. */
export const NOTEBOOK = {
  title: 'Experiment: Year {age}',
  date: '01 / 01 / {year}',
  researcher: 'Chetana Aashrita',
  location: 'VIT Vellore × CSIR Hyderabad',
  rows: [
    ['Aim', 'To observe what happens when a brilliant biotech student turns {age}.'],
    ['Hypothesis', 'This will be her best year yet.'],
    ['Materials', 'Curiosity (unlimited), coffee (a lot), late nights, 1 dream of a PhD abroad, friends who believe in her.'],
    ['Procedure', '1. Finish the M.Sc strong.  2. Rock the CSIR project.  3. Apply for that PhD.  4. Repeat step 3 until the admit arrives.'],
    ['Observations', 'Subject is talented, confident and sharp, with a memory that never misses a detail. Lights up every lab she walks into.'],
    ['Conclusion', 'Hypothesis confirmed. Results are reproducible every single year.']
  ],
  stamp: ['Experiment: Year {age}', 'Result: Success']
};

export const CERTIFICATE = {
  heading: 'Certificate of Future Greatness',
  presented: 'This certificate is proudly presented to',
  name: 'Dr. Chetana Aashrita',
  title: 'Future scientist',
  body: [
    'for outstanding talent, sharp thinking, confident decisions and a memory that never forgets,',
    'and in recognition of a PhD that is not a question of if, but when.'
  ],
  issued: 'Issued on her {ageth} birthday · 1 January {year}',
  signed: 'Krishna Teja',
  signedRole: 'Friend & lifelong cheerleader'
};
