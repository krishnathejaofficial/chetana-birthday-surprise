/*
 * Content for "Your little corner" tools. Edit freely.
 * Facts about admissions/visas are general guidance; she should always confirm on official sites.
 */

export const US_ROADMAP = [
  {
    phase: 'Explore', when: '12 to 18 months before', items: [
      { id: 'r1', text: 'Pick target countries (US first? UK, Germany, Switzerland, Canada, Singapore…)' },
      { id: 'r2', text: 'Pick focus areas: e.g. genetic engineering, bioinformatics, immunology, bioprocess' },
      { id: 'r3', text: 'Shortlist 8 to 12 PhD programs or labs across dream, target and safe' },
      { id: 'r4', text: 'Read recent papers from labs you would love to join' },
      { id: 'r5', text: 'Email professors whose research matches yours (essential in Europe, where PhDs are often lab positions)' }
    ]
  },
  {
    phase: 'Tests', when: '9 to 12 months before', items: [
      { id: 't1', text: 'Check GRE rules: many biology PhD programs now waive it' },
      { id: 't2', text: 'Book and take the GRE (if required)' },
      { id: 't3', text: 'Book and take TOEFL iBT or IELTS Academic' },
      { id: 't4', text: 'Send official scores to each university' }
    ]
  },
  {
    phase: 'Documents', when: '4 to 8 months before', items: [
      { id: 'd1', text: 'Statement of Purpose: your research story (VIT + the CSIR project) and goals' },
      { id: 'd2', text: 'Academic CV: projects, lab techniques, posters and publications' },
      { id: 'd3', text: 'Request 3 recommendation letters (your CSIR supervisor is a strong one, ask early!)' },
      { id: 'd4', text: 'Official transcripts and degree certificates' },
      { id: 'd5', text: 'Credential evaluation (e.g. WES) if a program asks for it' }
    ]
  },
  {
    phase: 'Apply', when: 'US: Sep to Dec · Europe: often year-round', items: [
      { id: 'a1', text: 'Submit applications before each deadline' },
      { id: 'a2', text: 'Pay fees or request fee waivers' },
      { id: 'a3', text: 'Prepare for interviews and research talks (most PhD programs interview)' },
      { id: 'a4', text: 'Target funded positions and fellowships (TA / RA, DAAD, Marie Skłodowska-Curie networks)' }
    ]
  },
  {
    phase: 'Admit and visa', when: 'After admission', items: [
      { id: 'v1', text: 'Compare offers: stipend, lab fit, mentor and location, then accept one' },
      { id: 'v2', text: 'Get the visa document from the university (I-20 for the US, CAS for the UK, etc.)' },
      { id: 'v3', text: 'Pay visa-related fees (e.g. SEVIS I-901 for the US)' },
      { id: 'v4', text: 'Fill the visa application (DS-160 for the US)' },
      { id: 'v5', text: 'Attend the visa interview or biometrics appointment' },
      { id: 'v6', text: 'Keep funding proof ready (stipend letter or savings)' }
    ]
  },
  {
    phase: 'Fly', when: '1 to 2 months before', items: [
      { id: 'f1', text: 'Book flights and airport pickup' },
      { id: 'f2', text: 'Health insurance, vaccinations and medical records' },
      { id: 'f3', text: 'Find housing near campus' },
      { id: 'f4', text: 'Forex card, some local cash and an international SIM' },
      { id: 'f5', text: 'Celebrate. You did it!' }
    ]
  }
];

// Ideas to explore; she should verify details on official university websites.
export const UNI_IDEAS = [
  { name: 'Johns Hopkins University (US)', program: 'PhD, Biochemistry, Cellular & Molecular Biology' },
  { name: 'UC San Diego (US)', program: 'PhD, Biological Sciences' },
  { name: 'University of Wisconsin–Madison (US)', program: 'PhD, Cellular & Molecular Biology' },
  { name: 'EMBL (Europe)', program: 'EMBL International PhD Programme' },
  { name: 'Max Planck Institutes (Germany)', program: 'IMPRS PhD programmes' },
  { name: 'ETH Zurich (Switzerland)', program: 'Doctorate, Biology' },
  { name: 'University of Toronto (Canada)', program: 'PhD, Molecular Genetics' }
];

export const UNI_STATUSES = [
  { id: 'research', label: 'Researching', color: '#9fd6ff' },
  { id: 'prep', label: 'Preparing', color: '#f2c48d' },
  { id: 'applied', label: 'Applied', color: '#d3b4ff' },
  { id: 'admit', label: 'Admitted', color: '#7fdcae' },
  { id: 'reject', label: 'Not this time', color: '#ff7b8f' }
];

export const RESEARCH_LINKS = [
  { name: 'PubMed', desc: 'Biomedical literature', url: 'https://pubmed.ncbi.nlm.nih.gov/', search: 'https://pubmed.ncbi.nlm.nih.gov/?term=' },
  { name: 'Google Scholar', desc: 'Papers and citations', url: 'https://scholar.google.com/', search: 'https://scholar.google.com/scholar?q=' },
  { name: 'bioRxiv', desc: 'Latest preprints', url: 'https://www.biorxiv.org/', search: 'https://www.biorxiv.org/search/' },
  { name: 'NCBI BLAST', desc: 'Sequence alignment', url: 'https://blast.ncbi.nlm.nih.gov/Blast.cgi' },
  { name: 'UniProt', desc: 'Protein database', url: 'https://www.uniprot.org/', search: 'https://www.uniprot.org/uniprotkb?query=' },
  { name: 'RCSB PDB', desc: 'Protein structures', url: 'https://www.rcsb.org/' },
  { name: 'NCBI Gene', desc: 'Gene information', url: 'https://www.ncbi.nlm.nih.gov/gene/', search: 'https://www.ncbi.nlm.nih.gov/gene/?term=' },
  { name: 'protocols.io', desc: 'Lab protocols', url: 'https://www.protocols.io/' },
  { name: 'Addgene', desc: 'Plasmids and guides', url: 'https://www.addgene.org/' },
  { name: 'Connected Papers', desc: 'Visual literature maps', url: 'https://www.connectedpapers.com/' }
];

export const DEFAULT_HABITS = [
  { id: 'study', name: 'Study 2 focused hours' },
  { id: 'paper', name: 'Read one research paper' },
  { id: 'water', name: 'Drink 8 glasses of water' },
  { id: 'move', name: 'Walk or exercise 30 min' },
  { id: 'english', name: 'GRE / TOEFL practice' },
  { id: 'sleep', name: 'Sleep before 11 pm' }
];

export const TIP_CATEGORIES = [
  { id: 'study', label: 'Study' },
  { id: 'research', label: 'Research' },
  { id: 'us', label: 'US prep' },
  { id: 'health', label: 'Health' }
];

export const EXTRA_TIPS = {
  research: [
    'Read a paper in three passes: abstract and figures first, then results, then methods.',
    'Keep a lab notebook entry for every experiment, even the failed ones. Failures are data.',
    'Write down one question after every paper you read. Good research starts with good questions.',
    'Always run proper positive and negative controls; they make your results believable.',
    'Learn basic Python or R for data analysis. It is a superpower in modern biotech.',
    'Follow 3 to 5 labs you admire and read their newest work every month.',
    'Present your work to others often. Explaining it simply shows you what you truly understand.',
    'Back up your raw data in two places. Future you will be grateful.'
  ],
  us: [
    'Start your SOP with a real moment that sparked your love for research, not a quote.',
    'Email professors with a short, specific note about their recent paper and how your skills fit.',
    'Ask recommenders at least 6 weeks before the deadline, and share your CV and SOP with them.',
    'Funded PhD positions often come through TA or RA roles. Ask programs about funding early.',
    'Keep a spreadsheet of deadlines, fees, requirements and login details for every university.',
    'Practice TOEFL speaking out loud every day for even 10 minutes. Consistency wins.',
    'Research experience matters more than marks alone. Summer internships and projects count.',
    'Prepare your visa interview answers simply and honestly: why this program, why this university, your plans.'
  ]
};

export const STUDY_TIPS_IDX = [0, 3, 6, 7, 9, 12, 15, 16, 17, 19]; // indices into TIPS for "study"
export const HEALTH_TIPS_IDX = [1, 2, 4, 5, 8, 10, 11, 13, 14, 18];

export const AFFIRMATIONS = [
  'I am capable of learning anything I set my mind to.',
  'My dreams are valid, and I am working towards them every day.',
  'I deserve rest as much as I deserve success.',
  'One step at a time is still moving forward.',
  'I am becoming the scientist I dream of being.',
  'I am loved, I am safe, and I am enough.'
];

export const DIARY_PROMPTS = [
  'What is one thing you learned today?',
  'What made you smile today?',
  'Which experiment or topic excited you recently, and why?',
  'What are three things you are grateful for?',
  'What would future-you in the US thank you for doing today?',
  'What is worrying you, and what is one small step to handle it?',
  'Describe your perfect weekend.'
];

export const EVENT_CATEGORIES = [
  { id: 'exam', label: 'Exam', color: '#ff8fab' },
  { id: 'lab', label: 'Lab', color: '#9de8c9' },
  { id: 'deadline', label: 'Deadline', color: '#f2c48d' },
  { id: 'date', label: 'Hangout', color: '#ff4d7d' },
  { id: 'birthday', label: 'Birthday', color: '#d3b4ff' },
  { id: 'other', label: 'Other', color: '#9fd6ff' }
];

export const EXPENSE_CATEGORIES = [
  { id: 'food', label: 'Food', color: '#ffbf9d' },
  { id: 'travel', label: 'Travel', color: '#9fd6ff' },
  { id: 'study', label: 'Study', color: '#d3b4ff' },
  { id: 'shopping', label: 'Shopping', color: '#ff8fab' },
  { id: 'health', label: 'Health', color: '#9de8c9' },
  { id: 'other', label: 'Other', color: '#f2c48d' }
];

export const US_CLOCKS = [
  { city: 'New York / Boston', tz: 'America/New_York' },
  { city: 'Chicago / Houston', tz: 'America/Chicago' },
  { city: 'San Francisco / LA', tz: 'America/Los_Angeles' }
];
