/* ---------------------------------------------------------------------------
 * PhD abroad reference data (biology / biotech focus).
 * Compiled December 2026. Rules, stipends and deadlines change every year:
 * the app always shows "check the official site" with a link.
 * `site` is the university's main domain; `find` builds a search for the exact
 * program page, so links keep working even if the program URL moves.
 * ------------------------------------------------------------------------- */

export const AREAS = [
  { id: 'mol', label: 'Molecular & cell biology' },
  { id: 'gen', label: 'Genetics & genomics' },
  { id: 'imm', label: 'Immunology' },
  { id: 'micro', label: 'Microbiology' },
  { id: 'neuro', label: 'Neuroscience' },
  { id: 'bioinf', label: 'Bioinformatics' },
  { id: 'bioeng', label: 'Bioengineering & bioprocess' },
  { id: 'cancer', label: 'Cancer biology' },
  { id: 'plant', label: 'Plant & food science' },
  { id: 'struct', label: 'Biochemistry & structural' }
];

export const COUNTRIES = [
  { id: 'us', label: 'USA', flag: 'US' },
  { id: 'uk', label: 'UK', flag: 'UK' },
  { id: 'de', label: 'Germany', flag: 'DE' },
  { id: 'ch', label: 'Switzerland', flag: 'CH' },
  { id: 'eu', label: 'Rest of Europe', flag: 'EU' },
  { id: 'ca', label: 'Canada', flag: 'CA' },
  { id: 'sg', label: 'Singapore', flag: 'SG' },
  { id: 'au', label: 'Australia', flag: 'AU' }
];

const u = (name, country, city, program, areas, site, extra = {}) => ({ name, country, city, program, areas, site, ...extra });

export const UNIVERSITIES = [
  // USA: apply to an umbrella program, rotate through labs in year 1, then pick a lab.
  u('Harvard University', 'us', 'Boston, MA', 'Biological & Biomedical Sciences (BBS)', ['mol', 'gen', 'imm', 'cancer'], 'harvard.edu', { note: 'Huge Boston biotech ecosystem around it.' }),
  u('MIT', 'us', 'Cambridge, MA', 'PhD in Biology', ['mol', 'gen', 'struct', 'neuro'], 'mit.edu'),
  u('Stanford University', 'us', 'Stanford, CA', 'Stanford Biosciences PhD', ['mol', 'bioeng', 'imm', 'gen'], 'stanford.edu'),
  u('UC San Francisco', 'us', 'San Francisco, CA', 'Biomedical Sciences / Tetrad', ['mol', 'imm', 'cancer', 'gen'], 'ucsf.edu', { note: 'Graduate-only health sciences campus.' }),
  u('UC Berkeley', 'us', 'Berkeley, CA', 'Molecular & Cell Biology PhD', ['mol', 'struct', 'micro', 'neuro'], 'berkeley.edu'),
  u('UC San Diego', 'us', 'San Diego, CA', 'Biological Sciences PhD', ['mol', 'gen', 'bioinf', 'neuro'], 'ucsd.edu', { note: 'Close to the San Diego biotech cluster.' }),
  u('Caltech', 'us', 'Pasadena, CA', 'Biology & Biological Engineering', ['bioeng', 'neuro', 'mol'], 'caltech.edu'),
  u('Johns Hopkins University', 'us', 'Baltimore, MD', 'BCMB / Biomedical PhD programs', ['struct', 'mol', 'cancer', 'imm'], 'jhu.edu'),
  u('Rockefeller University', 'us', 'New York, NY', 'PhD in Biomedical Sciences', ['mol', 'neuro', 'imm'], 'rockefeller.edu', { note: 'Small, no lab rotations requirement, very research-heavy.' }),
  u('Yale University', 'us', 'New Haven, CT', 'Biological & Biomedical Sciences (BBS)', ['mol', 'imm', 'micro', 'neuro'], 'yale.edu'),
  u('University of Pennsylvania', 'us', 'Philadelphia, PA', 'Biomedical Graduate Studies', ['imm', 'cancer', 'gen'], 'upenn.edu'),
  u('Washington University in St. Louis', 'us', 'St. Louis, MO', 'Division of Biology & Biomedical Sciences', ['mol', 'gen', 'micro', 'imm'], 'wustl.edu'),
  u('UW–Madison', 'us', 'Madison, WI', 'Cellular & Molecular Biology', ['mol', 'micro', 'plant', 'bioeng'], 'wisc.edu'),
  u('Duke University', 'us', 'Durham, NC', 'Biomedical PhD programs', ['mol', 'cancer', 'gen'], 'duke.edu'),
  u('Cornell University', 'us', 'Ithaca, NY', 'Biochemistry, Molecular & Cell Biology', ['struct', 'mol', 'plant'], 'cornell.edu'),
  // UK: 3–4 years, often funded studentships through doctoral training partnerships (DTPs).
  u('University of Cambridge', 'uk', 'Cambridge', 'PhD in Biological Science (MRC LMB, Sanger, departments)', ['mol', 'gen', 'struct'], 'cam.ac.uk', { note: 'Gates Cambridge funding is applied for in the same form.' }),
  u('University of Oxford', 'uk', 'Oxford', 'DPhil Biosciences / Interdisciplinary Bioscience DTP', ['mol', 'imm', 'struct', 'plant'], 'ox.ac.uk', { note: 'Clarendon funding: automatic consideration by the January deadline.' }),
  u('Imperial College London', 'uk', 'London', 'PhD, Life Sciences', ['micro', 'bioeng', 'mol'], 'imperial.ac.uk'),
  u('University College London', 'uk', 'London', 'PhD, Life Sciences / LIDo DTP', ['neuro', 'mol', 'gen'], 'ucl.ac.uk'),
  u('University of Edinburgh', 'uk', 'Edinburgh', 'PhD, Biological Sciences', ['gen', 'plant', 'mol'], 'ed.ac.uk'),
  // Germany: apply to a lab position or a graduate school. Paid contract or stipend, no tuition.
  u('EMBL', 'de', 'Heidelberg', 'EMBL International PhD Programme', ['mol', 'struct', 'bioinf', 'gen'], 'embl.org', { note: 'Sites in Heidelberg, Hamburg, Grenoble, Rome, Barcelona and Hinxton.' }),
  u('Max Planck Institutes', 'de', 'Across Germany', 'International Max Planck Research Schools (IMPRS)', ['mol', 'neuro', 'imm', 'plant'], 'mpg.de'),
  u('Heidelberg University', 'de', 'Heidelberg', 'HBIGS Graduate School', ['mol', 'cancer', 'gen'], 'uni-heidelberg.de', { note: 'Next to the German Cancer Research Center (DKFZ).' }),
  u('LMU Munich', 'de', 'Munich', 'Graduate School of Life Sciences', ['mol', 'struct', 'gen'], 'lmu.de'),
  // Switzerland: PhD is an employment contract with a salary.
  u('ETH Zurich', 'ch', 'Zurich', 'Doctorate, Biology / Life Science Zurich Graduate School', ['mol', 'bioeng', 'micro', 'struct'], 'ethz.ch'),
  u('University of Zurich', 'ch', 'Zurich', 'Life Science Zurich Graduate School', ['mol', 'imm', 'neuro'], 'uzh.ch'),
  u('EPFL', 'ch', 'Lausanne', 'Doctoral program in Biotechnology & Bioengineering (EDBB)', ['bioeng', 'mol', 'neuro'], 'epfl.ch'),
  // Rest of Europe
  u('Karolinska Institutet', 'eu', 'Stockholm, Sweden', 'Doctoral education (salaried positions)', ['imm', 'neuro', 'cancer'], 'ki.se'),
  u('Wageningen University', 'eu', 'Wageningen, Netherlands', 'PhD positions in life sciences', ['plant', 'micro', 'bioeng'], 'wur.nl', { note: 'One of the strongest places for food and agri-biotech.' }),
  u('Utrecht University', 'eu', 'Utrecht, Netherlands', 'Graduate School of Life Sciences', ['mol', 'cancer', 'imm'], 'uu.nl'),
  u('University of Copenhagen', 'eu', 'Copenhagen, Denmark', 'PhD, Health & Medical Sciences / Novo Nordisk Foundation centres', ['bioeng', 'struct', 'mol'], 'ku.dk'),
  // Canada
  u('University of Toronto', 'ca', 'Toronto', 'Molecular Genetics / Biochemistry PhD', ['gen', 'mol', 'struct'], 'utoronto.ca'),
  u('McGill University', 'ca', 'Montreal', 'PhD, Biology / Biochemistry', ['mol', 'neuro', 'gen'], 'mcgill.ca'),
  u('University of British Columbia', 'ca', 'Vancouver', 'PhD, Biochemistry & Molecular Biology', ['struct', 'micro', 'bioinf'], 'ubc.ca'),
  // Singapore
  u('National University of Singapore', 'sg', 'Singapore', 'PhD, Biological Sciences / NGS', ['mol', 'micro', 'bioeng'], 'nus.edu.sg', { note: 'SINGA covers NUS, NTU, SUTD and A*STAR labs.' }),
  u('Nanyang Technological University', 'sg', 'Singapore', 'PhD, Biological Sciences', ['bioeng', 'struct', 'micro'], 'ntu.edu.sg'),
  // Australia
  u('University of Melbourne', 'au', 'Melbourne', 'PhD, Biomedical Sciences (WEHI, Doherty Institute)', ['imm', 'cancer', 'micro'], 'unimelb.edu.au'),
  u('University of Queensland', 'au', 'Brisbane', 'PhD, Biosciences / Bioengineering (AIBN)', ['bioeng', 'plant', 'mol'], 'uq.edu.au')
];

export const findLink = uni => `https://www.google.com/search?q=${encodeURIComponent(`${uni.name} ${uni.program} PhD admissions international applicants`)}`;

/** How admission works in each country. */
export const COUNTRY_GUIDES = {
  us: {
    model: 'Apply to a program (often an umbrella program). In year 1 you rotate through 2–3 labs, then choose your lab.',
    funding: 'Most biology PhDs are fully funded: tuition waiver + yearly stipend + health insurance, for about 5–6 years.',
    timeline: [['Jul–Oct', 'Shortlist programs, contact a few professors, ask recommenders'], ['Sep–Nov', 'Write SOP & personal statement, take TOEFL/IELTS'], ['Dec 1–15', 'Most deadlines (some in Nov or early Jan)'], ['Jan–Mar', 'Interview weekends (often in person, travel paid)'], ['Apr 15', 'Common decision date for accepting offers'], ['Aug–Sep', 'Start']],
    tests: 'GRE is optional or not accepted at many biology programs now. TOEFL iBT (often 90–100+) or IELTS (often 7.0).',
    tips: ['Your research experience (VIT projects + CSIR year) matters more than anything else.', 'Name 2–4 faculty you would like to work with in your SOP.', 'Ask about application fee waivers; many programs offer them.', 'Interview weekends are as much about you checking the labs as them checking you.'],
    visa: { name: 'F-1 student visa', steps: ['Accept the offer and receive the I-20 from the university', 'Pay the SEVIS I-901 fee', 'Fill the DS-160 form online', 'Book and attend the visa interview at a US consulate (Hyderabad has one)', 'Carry I-20, funding letter, transcripts, passport to the interview'] }
  },
  uk: {
    model: 'Either apply for an advertised, funded project, or apply to a Doctoral Training Partnership (DTP) with rotations. Usually 3.5–4 years.',
    funding: 'Funded studentships pay fees + a tax-free stipend. Many studentships are limited for international students, so look for ones marked "open to international" or use Gates/Clarendon/Commonwealth funding.',
    timeline: [['Sep–Nov', 'Find projects and supervisors, check funding eligibility'], ['Dec–Jan', 'Main deadlines for Oxford, Cambridge, DTPs'], ['Jan–Mar', 'Interviews'], ['Mar–May', 'Offers and funding decisions'], ['Oct', 'Start']],
    tests: 'IELTS Academic (often 7.0–7.5 overall) or equivalent. No GRE.',
    tips: ['Cambridge funding deadlines for 2027–28 are 8 Dec 2026 or 6 Jan 2027 depending on the course.', 'Email the supervisor of a project before applying; it really helps.', 'A strong CSIR research report can become your writing sample.'],
    visa: { name: 'UK Student visa', steps: ['Get an unconditional offer and the CAS number from the university', 'Get an ATAS certificate if your subject needs one (many biology PhDs do)', 'Pay the Immigration Health Surcharge', 'Apply online and give biometrics at a VFS centre', 'Show funding (scholarship letter or bank statement)'] }
  },
  de: {
    model: 'Mostly "apply to a position": a professor or graduate school advertises a funded PhD post. Some structured graduate schools recruit in yearly rounds.',
    funding: 'Paid employment contract (often TV-L E13, 65–100%) or a stipend such as DAAD. No tuition at public universities, only a small semester fee.',
    timeline: [['All year', 'Positions are advertised all year: check EURAXESS, university job pages, IMPRS calls'], ['Oct', 'Typical DAAD doctoral grant deadline (check the year)'], ['Nov–Jan / May–Jul', 'Typical EMBL and IMPRS recruitment rounds'], ['Start', 'Flexible, often 1–3 months after the offer']],
    tests: 'English proficiency (IELTS/TOEFL) is usually enough. German is not required for most labs.',
    tips: ['Indian applicants usually need the APS certificate for the visa; start it early.', 'Email professors directly with your CV and a short research interest note.', 'An Integrated M.Sc counts as a Master\'s degree for most German PhD positions.'],
    visa: { name: 'German national visa (research/doctoral)', steps: ['Get the contract or admission letter and the APS certificate', 'Proof of funding (contract, DAAD letter or blocked account)', 'Health insurance', 'Book a VFS appointment for the national visa', 'Register your address (Anmeldung) after arriving'] }
  },
  ch: {
    model: 'Apply to a PhD position in a lab or to a graduate school call (ETH, UZH, EPFL run yearly calls).',
    funding: 'Very well paid employment contracts. Swiss Government Excellence Scholarships are an option with a host professor.',
    timeline: [['All year', 'Lab positions'], ['Aug–Nov', 'Swiss Government Excellence Scholarship (India deadline was 10 Nov 2026 for 2027–28)'], ['Nov–Jan', 'Graduate school calls (check each school)']],
    tests: 'English proficiency; no GRE for most programs.',
    tips: ['You need a professor who agrees to host you before applying for the Swiss Government scholarship.', 'Living costs are high, but so are PhD salaries.'],
    visa: { name: 'Swiss national D visa + residence permit', steps: ['Contract or admission letter', 'Apply at the Swiss embassy/VFS', 'Register with the local commune within 14 days of arrival'] }
  },
  eu: {
    model: 'Mostly salaried positions advertised by labs (Sweden, Netherlands, Denmark). Marie Skłodowska-Curie Doctoral Networks recruit across Europe.',
    funding: 'Employment contracts with salary, pension and holidays. No tuition.',
    timeline: [['All year', 'Positions on EURAXESS, university job pages, MSCA network sites'], ['Rolling', 'Each position has its own deadline, often 4–6 weeks after posting']],
    tests: 'English proficiency; sometimes waived after a degree taught in English.',
    tips: ['MSCA positions have a mobility rule: you must not have lived in the host country for more than 12 months in the 3 years before.', 'Tailor your cover letter to each lab; they read them carefully.'],
    visa: { name: 'Residence permit for research / studies', steps: ['Contract or admission letter', 'Apply for the residence permit (the employer often helps)', 'Health insurance and address registration after arrival'] }
  },
  ca: {
    model: 'Find a supervisor first (very important), then apply to the department. Some programs have rotations.',
    funding: 'Most PhD offers include a funding package (stipend + tuition support). Ask the supervisor about the package.',
    timeline: [['Sep–Nov', 'Contact supervisors'], ['Dec–Feb', 'Most deadlines'], ['Mar–May', 'Offers'], ['Sep', 'Start (some January starts)']],
    tests: 'IELTS (often 7.0) or TOEFL (often 93–100). GRE rarely needed.',
    tips: ['A professor saying "yes, apply, I can fund you" is often the real admission.', 'Check whether the funding package covers international tuition.'],
    visa: { name: 'Canadian study permit', steps: ['Letter of acceptance', 'Provincial attestation letter (PAL) if required for your program', 'Proof of funds', 'Apply online, give biometrics', 'Quebec (McGill) also needs a CAQ'] }
  },
  sg: {
    model: 'Apply to the university program, or for the SINGA award which places you in an A*STAR, NUS, NTU or SUTD lab.',
    funding: 'SINGA and university research scholarships cover tuition + monthly stipend for up to 4 years.',
    timeline: [['1 Jun', 'Typical SINGA deadline for January intake'], ['1 Dec', 'Typical SINGA deadline for August intake'], ['Varies', 'NUS/NTU program deadlines (usually two intakes a year)']],
    tests: 'IELTS/TOEFL; GRE sometimes recommended for NUS/NTU.',
    tips: ['Closest to home, and a big biotech research hub.', 'SINGA lets you list preferred supervisors, so read their papers first.'],
    visa: { name: 'Student Pass (ICA)', steps: ['Offer letter', 'The university registers you in SOLAR', 'Apply for the Student Pass online', 'Complete medical check and formalities after arrival'] }
  },
  au: {
    model: 'Find a supervisor, then apply. PhD is 3–4 years of pure research, no coursework.',
    funding: 'Research Training Program (RTP) and university scholarships cover tuition + stipend; rounds are usually once or twice a year.',
    timeline: [['Jun–Oct', 'Scholarship rounds for next year (check each university)'], ['Rolling', 'Applications open most of the year']],
    tests: 'IELTS (often 6.5–7.0).',
    tips: ['Ask the supervisor which scholarship round to aim for.', 'Melbourne\'s WEHI and Doherty Institute are world-class for immunology.'],
    visa: { name: 'Student visa (subclass 500)', steps: ['Confirmation of Enrolment (CoE)', 'Health insurance (OSHC)', 'Genuine Student statement', 'Apply online and give biometrics'] }
  }
};

/**
 * Scholarships. `check(profile)` returns [status, message] where status is
 * 'ok' | 'maybe' | 'no'. Profile: { age, cgpa, masters, admission, supervisor, english, india }
 */
export const SCHOLARSHIPS = [
  {
    id: 'gates', name: 'Gates Cambridge Scholarship', country: 'uk', where: 'University of Cambridge',
    amount: 'Full cost: university fees, living allowance, travel and visa costs',
    deadline: '8 Dec 2026 or 6 Jan 2027 (2027–28), depending on your course',
    verified: true,
    eligibility: ['Not a UK citizen', 'Applying for a full-time PhD (or other postgraduate degree) at Cambridge', 'Outstanding academics, leadership potential and commitment to improving others\' lives'],
    how: ['Pick your Cambridge course and check its funding deadline', 'In the Cambridge postgraduate application, tick the Gates Cambridge box', 'Write the Gates statement and get references in by the deadline', 'Shortlisted candidates are interviewed'],
    link: 'https://www.gatescambridge.org/apply/',
    check: p => p.cgpa && p.cgpa < 8 ? ['maybe', 'Very competitive: a high CGPA and strong research help'] : ['ok', 'You can apply with your Cambridge application']
  },
  {
    id: 'clarendon', name: 'Clarendon Fund Scholarships', country: 'uk', where: 'University of Oxford',
    amount: 'Full course fees + generous living grant',
    deadline: 'Apply for your Oxford course by its December or January deadline',
    eligibility: ['All nationalities', 'Excellent academic record', 'No separate application: you are considered automatically'],
    how: ['Apply to your Oxford DPhil by the December/January deadline for your course', 'Make sure your references arrive on time', 'Selection is based on academic merit and potential'],
    link: 'https://www.ox.ac.uk/clarendon',
    check: () => ['ok', 'Automatic, as long as you apply to Oxford by the funding deadline']
  },
  {
    id: 'csc', name: 'Commonwealth PhD Scholarships', country: 'uk', where: 'UK universities',
    amount: 'Fees, monthly stipend, flights, thesis and warm-clothing allowances',
    deadline: 'CSC deadline about 20 Oct 2026 for 2027–28 (India nomination via the Ministry of Education may be earlier)',
    verified: true,
    eligibility: ['Indian citizen, living in India', 'At least an upper second-class (2:1) degree, or a relevant Master\'s', 'Unable to afford UK study without the scholarship', 'Nominated by the Indian Ministry of Education'],
    how: ['Watch the Ministry of Education notice for the nomination round', 'Apply through the nominating agency and the CSC online system', 'Prepare a research proposal and references', 'Shortlisted candidates are interviewed'],
    link: 'https://cscuk.fcdo.gov.uk/scholarships/commonwealth-phd-scholarships/',
    check: p => p.india ? ['ok', 'You fit the basic criteria; watch the next nomination round'] : ['no', 'Only for citizens of eligible Commonwealth countries']
  },
  {
    id: 'daad', name: 'DAAD Research Grants: Doctoral Programmes in Germany', country: 'de', where: 'German universities and institutes',
    amount: '€1,400/month (from 2026) + research allowance, insurance and travel; up to 3–4 years',
    deadline: 'Usually October each year: check the DAAD India portal',
    eligibility: ['Master\'s degree completed (usually not more than 6 years ago)', 'Confirmed supervisor or admission at a German institution', 'A clear research project', 'Not living in Germany for more than 15 months at the deadline'],
    how: ['Find a supervisor in Germany and get their confirmation letter', 'Write a research proposal and timeline with them', 'Apply through the DAAD portal by the India deadline', 'Get the APS certificate for the visa'],
    link: 'https://www.daad.in/en/',
    check: p => !p.masters ? ['maybe', 'Apply once your Integrated M.Sc is complete (or nearly)'] : !p.supervisor ? ['maybe', 'You need a German supervisor\'s confirmation first'] : ['ok', 'You meet the main criteria']
  },
  {
    id: 'msca', name: 'Marie Skłodowska-Curie Doctoral Networks', country: 'eu', where: 'Labs across Europe',
    amount: 'Full salary as an employee (one of the best-paid PhD routes in Europe), plus mobility allowance',
    deadline: 'Each position has its own deadline; new positions all year',
    eligibility: ['Any nationality', 'Must not already have a PhD', 'Mobility rule: not lived in the host country for more than 12 months in the last 3 years'],
    how: ['Search EURAXESS for "MSCA Doctoral Network" + your field', 'Read the project; write a tailored cover letter', 'Apply to each position separately (CV, letter, references)', 'Interviews are often online'],
    link: 'https://euraxess.ec.europa.eu/jobs/search',
    check: () => ['ok', 'Open to you: apply position by position']
  },
  {
    id: 'embl', name: 'EMBL International PhD Programme', country: 'de', where: 'EMBL Heidelberg and other EMBL sites',
    amount: 'Fully funded contract',
    deadline: 'Usually two recruitment rounds a year: check the EMBL PhD page',
    eligibility: ['Any nationality', 'Degree that would qualify you for a PhD (a Master\'s, or a Bachelor\'s in some countries)', 'Strong motivation for research'],
    how: ['Pick the EMBL groups you like', 'Apply online during the round', 'Shortlisted candidates attend an interview week'],
    link: 'https://www.embl.org/about/info/embl-international-phd-programme/',
    check: p => p.masters ? ['ok', 'You can apply in the next round'] : ['maybe', 'Apply in the round after your M.Sc is (nearly) done']
  },
  {
    id: 'imprs', name: 'Max Planck IMPRS positions', country: 'de', where: 'Max Planck Institutes',
    amount: 'Funded contract or stipend',
    deadline: 'Each IMPRS school has its own call, usually once or twice a year',
    eligibility: ['Any nationality', 'Master\'s degree (or near completion)', 'Good English'],
    how: ['Search for IMPRS schools in your area (e.g. molecular biology, immunology)', 'Apply online during the call', 'Interview days on site or online'],
    link: 'https://www.mpg.de/en/imprs',
    check: () => ['ok', 'Open to you']
  },
  {
    id: 'eskas', name: 'Swiss Government Excellence Scholarships', country: 'ch', where: 'Swiss universities and ETH domain',
    amount: 'CHF 2,450/month (PhD/research), insurance, fee exemption, housing help',
    deadline: 'India: 10 Nov 2026 for 2027–28 (opens around August each year)',
    verified: true,
    eligibility: ['Master\'s degree (or equivalent) by the start', 'A Swiss professor who agrees to host you', 'A research proposal', 'Age limit applies (check the year\'s rule)'],
    how: ['Find a host professor in Switzerland', 'Write a research proposal with them', 'Apply through the Swiss Embassy in India by the deadline', 'Shortlisted candidates are interviewed'],
    link: 'https://www.sbfi.admin.ch/scholarships_eng',
    check: p => !p.supervisor ? ['maybe', 'You need a Swiss host professor first'] : ['ok', 'You meet the main criteria']
  },
  {
    id: 'singa', name: 'Singapore International Graduate Award (SINGA)', country: 'sg', where: 'A*STAR, NUS, NTU, SUTD',
    amount: 'Full tuition + monthly stipend (check the current amount) + airfare and settling-in grant, up to 4 years',
    deadline: '1 Jun (January intake) and 1 Dec (August intake), typically',
    eligibility: ['Excellent bachelor\'s or master\'s in a science or engineering field', 'Good English', 'Two referees', 'Passion for research'],
    how: ['Read the SINGA supervisor list and pick up to 3–4 supervisors', 'Apply online with transcripts, CV, research statement', 'Referees submit their reports online', 'Shortlisted candidates are contacted within ~12 weeks'],
    link: 'https://www.a-star.edu.sg/Scholarships/for-graduate-studies/singapore-international-graduate-award-singa',
    check: () => ['ok', 'Open to you: aim for the 1 June 2027 round (January 2028 intake)']
  },
  {
    id: 'inlaks', name: 'Inlaks Shivdasani Scholarship', country: 'in', where: 'Top universities in the US, UK and Europe',
    amount: 'Up to about US$100,000–120,000 (tuition, living, travel)',
    deadline: 'Next round: opens mid-Feb 2027, closes 31 Mar 2027 (per listings)',
    verified: true,
    eligibility: ['Indian passport holder living in India', 'Maximum 30 years old', 'Admission to a top institution abroad (mandatory)', 'Not already studying abroad'],
    how: ['Get your admission offer first', 'Apply on the Inlaks site during the window', 'Shortlisted candidates are interviewed'],
    link: 'https://www.inlaksfoundation.org/scholarships/',
    check: p => p.age > 30 ? ['no', 'Age limit is 30'] : !p.admission ? ['maybe', 'You need an admission offer first'] : ['ok', 'You meet the main criteria']
  },
  {
    id: 'kcm', name: 'K.C. Mahindra Scholarships for Postgraduate Studies Abroad', country: 'in', where: 'Any reputed university abroad',
    amount: 'Interest-free loan scholarship (top scholars receive higher amounts)',
    deadline: 'Usually around March each year',
    eligibility: ['Indian citizen', 'First-class degree from a recognised Indian university', 'Admission secured or applied for, for courses starting that year'],
    how: ['Apply online on the K.C. Mahindra Education Trust site', 'Shortlisted candidates are interviewed'],
    link: 'https://www.kcmet.org/',
    check: p => p.cgpa && p.cgpa < 6.5 ? ['maybe', 'A first-class degree is required'] : ['ok', 'You fit the basic criteria']
  },
  {
    id: 'jntata', name: 'J.N. Tata Endowment Loan Scholarship', country: 'in', where: 'Any university abroad',
    amount: 'Loan scholarship (partial) + possible travel grant and gift scholarship',
    deadline: 'Usually opens around January–March each year',
    eligibility: ['Indian national', 'Graduate with a strong academic record', 'Pursuing postgraduate/PhD study abroad'],
    how: ['Apply online on the JN Tata Endowment site', 'Online test and interview for shortlisted candidates'],
    link: 'https://www.jntataendowment.org/',
    check: () => ['ok', 'You fit the basic criteria']
  },
  {
    id: 'rtp', name: 'Australia: Research Training Program (RTP) scholarships', country: 'au', where: 'Australian universities',
    amount: 'Tuition offset + living stipend + health cover',
    deadline: 'Set by each university (rounds often between June and October)',
    eligibility: ['Strong research background (honours/master\'s with research)', 'Supervisor support', 'English proficiency'],
    how: ['Find a supervisor and get their support', 'Apply for the PhD and scholarship together in the university round'],
    link: 'https://www.education.gov.au/research-block-grants/research-training-program',
    check: p => !p.supervisor ? ['maybe', 'Get a supervisor\'s support first'] : ['ok', 'You meet the main criteria']
  },
  {
    id: 'usfund', name: 'US PhD program funding (TA / RA / fellowships)', country: 'us', where: 'US universities',
    amount: 'Usually full: tuition waiver + stipend + health insurance',
    deadline: 'Same as the program deadline (mostly early December)',
    eligibility: ['Admission to the PhD program', 'Note: NSF GRFP and some federal fellowships are for US citizens/permanent residents only'],
    how: ['Just apply to the program: funding is part of the offer', 'Compare stipends with local living costs', 'Ask current students about the real cost of living'],
    link: 'https://www.google.com/search?q=biology+PhD+stipend+international+students',
    check: () => ['ok', 'Funding comes with most biology PhD offers']
  }
];

/** Typical document checklist for an application. */
export const APP_DOCS = ['Statement of purpose', 'Personal / diversity statement', 'Academic CV', 'Transcripts', 'Degree certificate', '3 recommendation letters', 'English test score', 'GRE (only if required)', 'Research proposal (Europe/UK)', 'Writing sample / research report', 'Passport copy', 'Application fee or waiver'];

/** Approximate PhD pay and living costs per month, in local currency. Rough guides only. */
export const CITY_COSTS = [
  { city: 'Boston', cur: 'USD', pay: 4000, rent: 2000, other: 1100 },
  { city: 'San Francisco Bay Area', cur: 'USD', pay: 4200, rent: 2200, other: 1200 },
  { city: 'San Diego', cur: 'USD', pay: 3700, rent: 1900, other: 1000 },
  { city: 'New York', cur: 'USD', pay: 4000, rent: 2100, other: 1200 },
  { city: 'Baltimore', cur: 'USD', pay: 3400, rent: 1400, other: 900 },
  { city: 'Madison', cur: 'USD', pay: 2900, rent: 1200, other: 800 },
  { city: 'St. Louis', cur: 'USD', pay: 3100, rent: 1100, other: 800 },
  { city: 'London', cur: 'GBP', pay: 2000, rent: 1100, other: 600 },
  { city: 'Cambridge / Oxford', cur: 'GBP', pay: 1800, rent: 850, other: 500 },
  { city: 'Heidelberg / Munich', cur: 'EUR', pay: 2300, rent: 750, other: 600 },
  { city: 'Zurich / Lausanne', cur: 'CHF', pay: 4200, rent: 1300, other: 1100 },
  { city: 'Stockholm / Copenhagen', cur: 'EUR', pay: 2600, rent: 900, other: 700 },
  { city: 'Toronto / Vancouver', cur: 'CAD', pay: 2800, rent: 1600, other: 800 },
  { city: 'Singapore', cur: 'SGD', pay: 2700, rent: 1100, other: 700 },
  { city: 'Melbourne / Brisbane', cur: 'AUD', pay: 3000, rent: 1400, other: 800 }
];
/** Rough INR rates for the calculator; editable in the tool. */
export const INR_RATES = { USD: 88, GBP: 117, EUR: 102, CHF: 110, CAD: 63, SGD: 68, AUD: 58 };

export const INTERVIEW_QUESTIONS = [
  { cat: 'Research', q: 'Walk me through your CSIR project. What question were you trying to answer?' },
  { cat: 'Research', q: 'What was the hardest experiment that failed, and what did you do next?' },
  { cat: 'Research', q: 'If you had one more year on your current project, what would you do?' },
  { cat: 'Research', q: 'Explain your project to someone who is not a biologist, in one minute.' },
  { cat: 'Research', q: 'Which technique are you most confident in, and what are its limitations?' },
  { cat: 'Fit', q: 'Why this program, and why these faculty?' },
  { cat: 'Fit', q: 'Which of our labs would you like to rotate in, and why?' },
  { cat: 'Fit', q: 'Where do you see yourself after the PhD?' },
  { cat: 'Fit', q: 'Why a PhD abroad rather than in India?' },
  { cat: 'Thinking', q: 'Tell me about a paper you read recently that excited you.' },
  { cat: 'Thinking', q: 'How would you design an experiment to test [a hypothesis from your field]?' },
  { cat: 'Thinking', q: 'What controls would you include, and why?' },
  { cat: 'Personal', q: 'Tell me about a time you worked through a conflict in a team.' },
  { cat: 'Personal', q: 'How do you handle long periods where results don\'t come?' },
  { cat: 'Personal', q: 'What do you do outside the lab to recharge?' },
  { cat: 'Your questions', q: 'Ask them: How is mentorship structured, and how often do students meet their PI?' },
  { cat: 'Your questions', q: 'Ask them: What do graduates of the program usually do next?' },
  { cat: 'Your questions', q: 'Ask them: Is the stipend enough to live comfortably here?' }
];

/** Statement of purpose builder sections with guiding prompts. */
export const SOP_SECTIONS = [
  { id: 'hook', title: 'Opening: your research question', words: [60, 120], prompts: ['What scientific question keeps you curious?', 'A moment in the lab or a paper that made you want a PhD.'] },
  { id: 'past', title: 'Research experience', words: [200, 350], prompts: ['VIT projects: question, your role, techniques, results.', 'CSIR project: what you did independently, what you learned, any presentation or paper.', 'Show how you think: a problem you troubleshot.'] },
  { id: 'skills', title: 'Skills & growth', words: [60, 120], prompts: ['Techniques and tools (wet lab, analysis, coding).', 'Communication: talks, posters, teaching or mentoring.'] },
  { id: 'why', title: 'Why this program', words: [120, 200], prompts: ['2–4 faculty whose work you would love to join, and why.', 'Program features that fit you (rotations, cores, training).'] },
  { id: 'future', title: 'Goals', words: [50, 100], prompts: ['What you want to work on during the PhD.', 'Your long-term goal (academia, industry, research leadership).'] }
];

export const RESEARCH_OUTLINE = [
  'Title and one-line summary of your research interest',
  'Background: what is known and the gap',
  'Your previous work and what it showed',
  'Question(s) you want to pursue',
  'Approach: methods you would use',
  'Why this lab/program is the right place',
  'Expected impact'
];

export const LOR_TIPS = [
  'Ask 6–8 weeks before the first deadline.',
  'Send each recommender: CV, SOP draft, list of programs with deadlines and submission links.',
  'Remind them of specific things you did in their lab or class.',
  'Send a gentle reminder 1 week and 2 days before each deadline.',
  'Thank them, and tell them the result!'
];

export const OUTREACH_STATUS = [
  { id: 'todo', label: 'To email', color: '#9fd6ff' },
  { id: 'sent', label: 'Sent', color: '#f2c48d' },
  { id: 'replied', label: 'Replied', color: '#7fdcae' },
  { id: 'call', label: 'Call / meeting', color: '#d3b4ff' },
  { id: 'no', label: 'No position', color: '#ff7b8f' }
];
