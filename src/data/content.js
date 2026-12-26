/*
 * All personal content lives here. Edit text, photos, dates and passwords
 * in this one file; the design picks everything up automatically.
 */

export const PERSON = {
  friendsSince: new Date(2023, 5, 1), // friends since about mid-2023 (3.5 years as of Dec 2026)
  fullName: 'Chetana Aashrita',
  nickname: 'Aashu',
  from: 'Krishna Teja',
  fromFull: 'G. KRISHNA TEJA REDDY',
  monogram: ['C', 'K'],
  birthDate: new Date(2004, 0, 1), // 1 January 2004 (month is 0-based)
  // Only used inside the private Memories section. Change these if the dates are off.
  togetherSince: new Date(2025, 8, 24), // 24 September 2025 (taken from the letter password)
  togetherUntil: new Date(2026, 5, 30) // end of June 2026
};

export const MUSIC = { src: '/music/sahiba.mp3', title: 'Sahiba' };

export const PHOTOS = [
  { src: '/images/memory-01.jpg', caption: 'Rangoli queen' },
  { src: '/images/memory-02.jpg', caption: 'Diyas and smiles' },
  { src: '/images/memory-03.jpg', caption: 'Traditional grace' },
  { src: '/images/memory-04.jpg', caption: 'Lighting up the room' },
  { src: '/images/memory-05.jpg', caption: 'Sparkler magic' },
  { src: '/images/memory-06.jpg', caption: 'Elegance in blue' },
  { src: '/images/memory-07.jpg', caption: 'Festival vibes' },
  { src: '/images/memory-08.jpg', caption: 'Pure festive joy' },
  { src: '/images/memory-09.jpg', caption: 'Sparkles everywhere' }
];

export const HERO_PHOTO = '/images/her-01.jpg';

/** Her solo portraits, shown on the opening screen and the hero slideshow. `pos` = focal point. */
export const HER_PHOTOS = [
  { src: '/images/her-02.jpg', caption: 'That smile', tag: 'smile', pos: '50% 40%' },
  { src: '/images/her-01.jpg', caption: 'Grace in blue', tag: 'elegant', pos: '50% 22%' },
  { src: '/images/her-04.jpg', caption: 'Moonlit & magical', tag: 'night', pos: '46% 42%' },
  { src: '/images/her-05.jpg', caption: 'Boss lady energy', tag: 'pro', pos: '48% 42%' },
  { src: '/images/her-03.jpg', caption: 'Future scientist', tag: 'science', pos: '50% 58%' },
  { src: '/images/her-06.jpg', caption: 'Fearless & fun', tag: 'fun', pos: '42% 50%' }
];

/* ---------------------------------------------------------------------------
 * PRIVATE MEMORIES: shown only inside the Memories tab, after the disclaimer.
 * ------------------------------------------------------------------------- */

/** Photos of the two of us, played as a story. `pos` = focal point for the 4:5 frame. */
export const US_STORY = [
  { src: '/images/us-01.jpg', pos: '58% 38%', title: 'That look', line: 'Some glances said more than a thousand words ever could.' },
  { src: '/images/us-02.jpg', pos: '50% 42%', title: 'A calm afternoon', line: 'A quiet, happy moment, kept safe here.' },
  { src: '/images/us-03.jpg', pos: '50% 40%', title: 'Side by side', line: 'Events, fests and big days, side by side.' },
  { src: '/images/us-04.jpg', pos: '48% 55%', title: 'Running that race', line: 'Every mile felt a little shorter together.' },
  { src: '/images/us-05.jpg', pos: '42% 62%', title: 'Even the boring lectures', line: 'Somehow those rooms always felt lighter.' },
  { src: '/images/us-06.jpg', pos: '55% 50%', title: 'The photographer', line: 'You always captured the best angles.' },
  { src: '/images/us-07.jpg', pos: '42% 50%', title: 'That shy little smile', line: 'Hiding your face, but your eyes gave it away.' },
  { src: '/images/us-08.jpg', pos: '50% 50%', title: 'Hand in hand', line: 'Grateful for every step we walked together.' }
];

export const FLOATING_NOTES = [
  'Another year of growth, clarity, and strength',
  'Celebrating the person you are becoming',
  'A birthday that marks progress, not just age',
  'Growth is the best gift you carry forward',
  'This year reflects discipline, learning, and purpose',
  'Celebrating your journey, not just the date',
  'Another year shaped by effort and intelligence',
  'Today recognizes who you are and where you’re headed',
  'A milestone in a well-planned journey',
  'This birthday honors consistency and ambition'
];

/** Main page: "Things I admire about you". */
export const REASONS = [
  'Your intelligence and clarity of thought stand out consistently.',
  'You understand situations deeply before responding.',
  'Your ability to observe details others miss is remarkable.',
  'You approach problems with logic rather than emotion.',
  'You handle difficult situations calmly and politely.',
  'Your emotional maturity reflects strong self-awareness.',
  'You communicate concerns with respect and balance.',
  'You resolve misunderstandings thoughtfully, without escalation.',
  'Your confidence is quiet, grounded, and genuine.',
  'You focus on one goal at a time and execute it with discipline.',
  'Your smart work complements long-term consistency.',
  'You value understanding over assumptions.',
  'Your composure under pressure is admirable.',
  'You maintain dignity even during disagreements.',
  'Your fairness in judgment shows strong character.',
  'You listen carefully before forming conclusions.',
  'Your academic excellence reflects genuine effort.',
  'You are naturally graceful in both behavior and thought.',
  'Your presence brings stability rather than chaos.',
  'You respect boundaries and expect the same maturity in return.',
  'You make good decisions, calmly and quickly, even when it is hard.',
  'You are not just brilliant. You are genuinely admirable as a person.'
];

// Memories only. Icon names map to lucide icons in Journey.jsx
export const TIMELINE = [
  { icon: 'sparkles', title: 'Initial Interaction', desc: 'Mutual respect and curiosity marked the beginning.' },
  { icon: 'chat', title: 'Understanding Phase', desc: 'Conversations revealed shared values and complementary strengths.' },
  { icon: 'shield', title: 'Trust Formation', desc: 'Consistency and honesty built a stable foundation.' },
  { icon: 'infinity', title: 'Commitment Moment', desc: 'Intentional choice replaced uncertainty.' },
  { icon: 'sprout', title: 'Present', desc: 'Focused on growth, balance, and responsibility.' },
  { icon: 'home', title: 'Future', desc: 'Long-term vision built on clarity, effort, and partnership.' }
];

/** Memories only: the love-notes jar. */
export const QUOTES = [
  'Your discipline and dedication inspire me every single day.',
  'I admire the way you carry responsibility with confidence and grace.',
  'Your intelligence is powerful, but your character is even stronger.',
  'Watching you work toward your goals makes me believe in our future.',
  'You don’t just aim high. You build the path with patience and effort.',
  'Your success feels personal to me, because I know how hard you work.',
  'You balance ambition and kindness in a way very few people can.',
  'I trust your decisions, your vision, and the future you’re creating.',
  'Your growth mindset motivates me to become better every day.',
  'I see you not just as my love, but as my lifelong partner in progress.',
  'Your passion for Biotechnology reflects your commitment to impact lives.',
  'You turn challenges into learning, and learning into excellence.',
  'I respect your independence as much as I cherish your presence.',
  'Your confidence comes from preparation, and that makes it admirable.',
  'We don’t just dream together. We plan, work, and grow together.',
  'Your achievements are built on consistency, not shortcuts.',
  'I’m proud of the woman you are becoming, step by step.',
  'You lead with calm strength, even under pressure.',
  'Loving you means believing in long-term growth, not momentary emotion.',
  'With you, the future feels structured, meaningful, and strong.'
];

export const TIPS = [
  'Consistent sleep timing improves cognitive performance and memory consolidation.',
  'Adequate hydration supports cellular metabolism and enzymatic reactions.',
  'Regular physical activity enhances mitochondrial efficiency and stress resilience.',
  'Short focused study sessions outperform long distracted hours (the Pomodoro principle).',
  'Balanced nutrition stabilizes blood glucose, improving concentration and mood.',
  'Chronic stress elevates cortisol. Conscious relaxation protects long-term health.',
  'Reading scientific literature daily strengthens analytical and critical thinking skills.',
  'Planning tasks the night before reduces decision fatigue and improves productivity.',
  'Deep breathing activates the parasympathetic nervous system, improving clarity.',
  'Sustainable success is built on consistency, not bursts of overwork.',
  'Quality sleep directly influences immune regulation and hormonal balance.',
  'Periodic digital detox improves attention span and neural recovery.',
  'Learning is biologically reinforced through repetition and application.',
  'Physical movement increases cerebral blood flow and problem-solving ability.',
  'Emotional regulation is a skill that strengthens with awareness and practice.',
  'Well-managed routines reduce cognitive load and increase decision accuracy.',
  'Growth occurs when challenges are approached systematically, not emotionally.',
  'Scientific thinking thrives on curiosity, patience, and disciplined observation.',
  'Mental clarity improves when nutrition, sleep, and movement are aligned.',
  'Long-term excellence is a product of habit design, not motivation.'
];

/** Memories only: the secret letter. */
export const LETTER = {
  passwords: ['24september2025', 'baby', 'chetana', 'aasritha', 'aashrita', 'bangaram', 'aashu', 'birthday'],
  hint: 'Hint: How I call you?',
  greeting: 'My dear Chetana Aashrita,',
  paragraphs: [
    'This letter is not written to impress, but to be honest. I respect the way you think, the discipline you carry, and the responsibility you take for your own growth.',
    'You approach life with clarity and purpose. You don’t rely on chance. You prepare, you learn, and you move forward with quiet confidence. That strength is something I deeply admire.',
    'Watching you work toward your goals reminds me that meaningful success is built through consistency, patience, and integrity, values you live by every day.',
    'I don’t see you only as someone I love, but as someone I trust: an equal, a partner, and a person I believe in. With you, the idea of the future feels structured, stable, and real.',
    'Whatever challenges we face ahead, academically, professionally, or personally, I believe in choosing understanding over ego, growth over comfort, and commitment over noise.',
    'I am proud of who you are today, and confident in the person you are becoming.'
  ],
  signOff: 'With respect and intention,'
};

/* ---------------------------------------------------------------------------
 * MAIN PAGE: a birthday wish from a friend.
 * ------------------------------------------------------------------------- */

/** Notes jar on the main page. */
export const FRIEND_NOTES = [
  'Your curiosity is going to take you places most people only dream about.',
  'The way you stay calm under pressure is a genuine superpower.',
  'Somewhere out there is a lab that does not know how lucky it is about to get.',
  'Proud of every late night, every failed gel, and every ‘one more try’.',
  'You do not just study science. You think like a scientist.',
  'Your discipline quietly outworks everyone’s talent.',
  'Dr. Chetana Aashrita is not a maybe. It is a matter of time.',
  'You make hard things look calm. That takes real strength.',
  'Rest is part of the research. Take it without guilt.',
  'One day a student will read your paper and get inspired. Remember that.',
  'You handle setbacks with more grace than most people handle success.',
  'Keep asking questions. That is where every discovery starts.',
  'Your future self is already thanking you for today’s effort.',
  'Some people chase goals. You build roads to them.',
  'Never let anyone make you feel small. You are going somewhere big.',
  'Happy birthday to the future Dr. Aashu. Keep going.'
];

export const GIFT = {
  lines: [
    'This little gift is a celebration of you: your hard work, your curiosity, and the big dreams you are chasing.',
    'May this year bring breakthroughs in the lab, good news from universities, and peace in every quiet moment.'
  ],
  finalLine: 'Keep shining, future scientist.'
};

export const SCRATCH = {
  title: 'Whenever you need me',
  message: 'You do not have to carry everything alone, Aashu. Big or small, at 3 pm or at 3 am, I am one message away. Here is my promise:',
  // [when..., I will...]. Each promise quietly uses one thing I am good at.
  promises: [
    ['When the day feels too heavy', 'Call me. I will just listen. No advice unless you ask for it.'],
    ['When your science stops making sense', 'We will talk it through, biotech to biotech, until it clicks again.'],
    ['When the tech fights back', 'Laptop, code, a website, a tool. Send it to me and breathe. I will fix it.'],
    ['When you need the world to see you', 'Your posters, slides and profile, made beautiful, so everyone sees what I see.'],
    ['When you have to pitch your dream', 'Interviews, professor emails, scholarships. We will rehearse until you are unshakable.'],
    ['When the big days arrive', 'Convocation, conferences, the move abroad. I will plan it so you only have to show up and shine.'],
    ['When you doubt yourself', 'I will remind you who you are. Talented, confident, sharp. Always.']
  ],
  footer: 'No appointments. No expiry. No questions asked.',
  sign: 'Always in your corner, Krishna'
};

// icon names map to lucide icons in OpenWhen.jsx
export const OPEN_WHEN = [
  {
    icon: 'flask', label: 'an experiment fails', color: '#9de8c9',
    body: 'Failed experiments are just data you did not order. Every great scientist has a drawer full of gels that did not work. Take a break, eat something, re-check your controls, and try again tomorrow. You have got this.'
  },
  {
    icon: 'book', label: 'exam stress hits', color: '#f2c48d',
    body: 'Breathe. You have prepared more than you think. Write a short list of what is left, do the next small thing, and sleep on time tonight. A rested brain scores better than a panicked one.'
  },
  {
    icon: 'plane', label: 'your PhD admit arrives', color: '#9fd6ff',
    body: 'Scream, dance, call your family! You earned every bit of this. Take a screenshot of this moment and remember the late nights that made it happen. Truly proud of you.'
  },
  {
    icon: 'home', label: 'you feel homesick', color: '#ffbf9d',
    body: 'Missing home only shows how loved you are there. Call your family, cook something that tastes like Hyderabad, and remember why you started. Home will always be there, cheering for you.'
  },
  {
    icon: 'rocket', label: 'you doubt yourself', color: '#ff8fab',
    body: 'Look at how far you have come: the projects, the lab hours, the courage to chase a dream across the world. Doubt usually means you are doing something big. Keep going.'
  },
  {
    icon: 'moon', label: 'you can’t sleep', color: '#d3b4ff',
    body: 'Put the phone down after this, okay? Breathe in for four, hold for four, out for six. Today is done and tomorrow can wait. You worked hard. Rest well.'
  }
];

/** Career coupons: things a friend can genuinely help with. */
export const COUPONS = [
  { title: 'One SOP proofread', note: 'Line by line, honest feedback.' },
  { title: 'One mock interview', note: 'For visas, admits or jobs.' },
  { title: 'One resume review', note: 'Recruiter-ready, guaranteed.' },
  { title: 'Tech help, anything', note: 'Laptop, code or website, sorted.' },
  { title: 'An honest second opinion', note: 'On any big career decision.' },
  { title: 'Deadline buddy', note: 'Reminders and a calm checklist.' }
];

/** Memories only: "Dreams for our forever". */
export const DREAMS = [
  { icon: 'plane', title: 'See the world', text: 'New cities, long drives, endless sunsets.' },
  { icon: 'home', title: 'Build a home', text: 'Warm, calm, and completely ours.' },
  { icon: 'sprout', title: 'Grow together', text: 'In careers, in character, in love.' },
  { icon: 'infinity', title: 'Grow old together', text: 'Side by side, always.' }
];

export const WISH_MESSAGE =
  'May this year bring you clarity in every decision, success in every exam, breakthroughs in your research, and that PhD offer from abroad. Happy birthday, Aashu!';

/* Memories only: Radha Krishna letter, shown under a scratch card. */
export const RADHA_KRISHNA = {
  title: 'Like Radha and Krishna',
  greeting: 'Dear Aashu,',
  paras: [
    'There is a story we both grew up with. Radha and Krishna loved each other more deeply than any story can hold. And yet, when Krishna left Vrindavan, they never married.',
    'It is said that Krishna told her: you will be everywhere, Radha. In my flute, in my breath, in every place I go. She was in his heart, just not in his fate.',
    'They never blamed each other. There was no anger and no hate, not even at the end. Only love, quietly understood. And even today, people say their names together, as one: Radha-Krishna.',
    'I think of us a little like that. We did not get our forever, and that is okay. You made your decision with a clear heart, and I respect it completely. I do not blame you, and I never will. What we had was real, and real things do not need a forever to have been beautiful.',
    'Like Krishna, I carry the good parts with me: the laughs, the long talks and three and a half years of friendship. And I wish you nothing but the brightest life, wherever it takes you.',
    'Love is not always about holding on. Sometimes it is about letting someone fly, and still smiling for them.'
  ],
  signoff: 'Always wishing you the best,',
  name: 'Krishna'
};

/**
 * Wishes from friends and family, shown on the main page as a wall.
 * The section appears once there are at least 2. Example:
 * { from: 'Priya', relation: 'Friend from VIT', text: 'Happy birthday! ...' }
 */
export const WISHES = [];

/* ---------------------------------------------------------------------------
 * EVERY DAY, EVERY YEAR: the greeting card at the top of the main page.
 * ------------------------------------------------------------------------- */

/** One line per day, picked by the date, so it changes daily and repeats each year. */
export const DAILY_LINES = [
  'Go be brilliant today. You always are.',
  'Your mind is sharp, your heart is steady. Trust both today.',
  'Small steps today, big science tomorrow.',
  'Whatever today brings, you have handled harder and won.',
  'Remember to drink water and to be proud of yourself.',
  'Confident looks good on you. Wear it all day.',
  'The world needs your curiosity. Go use it.',
  'You make good decisions. Make one for yourself today.',
  'Your memory is legendary. Remember how capable you are.',
  'One focused hour can change a whole week. You have got this.',
  'Not every experiment works. Every scientist keeps going anyway.',
  'Be gentle with yourself today. You are doing great.',
  'Someday a lab will be lucky to have you. Maybe it already is.',
  'Today is a good day to start something you will be proud of.'
];

/** Special days. Key is MM-DD. These repeat every year. */
export const SPECIAL_DAYS = {
  '01-01': 'Happy birthday and happy new year! The best day of the year belongs to you.',
  '01-14': 'Happy Sankranti! Kites, sweets and sunshine for you today.',
  '02-11': 'Happy International Day of Women and Girls in Science. That is you, Dr. Aashu!',
  '03-08': 'Happy Women’s Day to one of the strongest women I know.',
  '04-25': 'Happy DNA Day! Fitting for someone with brilliance in her genes.',
  '09-05': 'Happy Teachers’ Day. You have taught me more than you know.',
  '10-16': 'Happy World Food Day. Eat something delicious, you deserve it.',
  '12-25': 'Merry Christmas! Hope your day is warm and full of cake.',
  '12-31': 'Last day of the year, and tomorrow is your birthday. The best is coming!'
};
