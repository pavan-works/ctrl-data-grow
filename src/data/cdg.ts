// Decoupled Ctrl+Data+Grow homepage content data.
// Only verified public facts from ctrldatagrow.in are stated as fact.
// Unverified metrics, bios, quotes, prices, and contact endpoints are marked as pending.

export const CDG_IMAGES = {
  heroCampus: '/src/assets/images/cdg_hero_campus_1798289778102.jpg',
  workshopCollab: '/src/assets/images/cdg_workshop_collab_1798289777705.jpg',
  analyticsLab: '/src/assets/images/cdg_analytics_lab_1798289778007.jpg',
  aiSystems: '/src/assets/images/cdg_ai_systems_1798289779352.jpg',
  hackathonTeam: '/src/assets/images/cdg_hackathon_team_1798289780365.jpg',
  campusTalk: '/src/assets/images/cdg_campus_talk_1798289781785.jpg',
};

export const TRUST_ITEMS = [
  'Guest lectures & tech talks',
  'Live interactive workshops',
  'Campus hackathons',
  'System architecture labs',
  'Curated micro-resources',
  'Visakhapatnam · Hyderabad · Bengaluru',
];

export const HERO_SIDES = [
  {
    cls: 'side side--l2',
    chip: '-1.1',
    depth: '.022',
    src: CDG_IMAGES.campusTalk,
    alt: 'Contemporary campus seminar hall ready for a tech talk',
    width: 250,
    height: 330,
  },
  {
    cls: 'side side--l1',
    chip: '-.6',
    depth: '.012',
    src: CDG_IMAGES.workshopCollab,
    alt: 'Mentor guiding university students through system diagrams and laptops',
    width: 300,
    height: 420,
    tag: 'Hands-on architecture labs',
  },
  {
    cls: 'side side--r1',
    chip: '.6',
    depth: '.012',
    src: CDG_IMAGES.hackathonTeam,
    alt: 'Students collaborating with laptops and notes at a campus hackathon table',
    width: 300,
    height: 420,
    tag: 'Built with practitioners',
  },
  {
    cls: 'side side--r2',
    chip: '1.1',
    depth: '.022',
    src: CDG_IMAGES.analyticsLab,
    alt: 'Clean data analytics laptop workspace with charts and notebook',
    width: 250,
    height: 330,
  },
];

export const DOMAINS = [
  {
    no: '01',
    tag: 'Applied track',
    tone: 'var(--mint)',
    img: CDG_IMAGES.aiSystems,
    alt: 'Glass whiteboard with connected node and agent workflow diagrams',
    title: 'Artificial Intelligence & Agentic AI',
    text: 'Practical sessions exploring modern AI workflows, agentic systems, and real engineering trade-offs.',
    metaSmall: 'Format',
    meta: 'Lab / Talk',
    cta: 'Plan session',
    aria: 'Plan an AI and Agentic AI session',
    href: '/planner',
  },
  {
    no: '02',
    tag: 'Hands-on data',
    tone: 'var(--butter)',
    img: CDG_IMAGES.analyticsLab,
    alt: 'Data analytics dashboard displayed on a laptop at a clean desk',
    title: 'Data Analytics',
    text: 'Query optimization for high-scale environments, structured analysis, and practical problem solving.',
    metaSmall: 'Format',
    meta: 'Workshop',
    cta: 'See outcomes',
    aria: 'See learning outcomes preview',
    href: '#outcomes',
  },
  {
    no: '03',
    tag: 'Decision systems',
    tone: 'var(--sky)',
    img: CDG_IMAGES.workshopCollab,
    alt: 'Students reviewing analytical notebooks and dashboards together',
    title: 'Business Intelligence',
    text: 'Turning raw operational datasets into clear reporting models and stakeholder-ready insights.',
    metaSmall: 'Format',
    meta: 'Guided lab',
    cta: 'Plan session',
    aria: 'Plan a Business Intelligence session',
    href: '/planner',
  },
  {
    no: '04',
    tag: 'Architecture',
    tone: 'var(--blush)',
    img: CDG_IMAGES.heroCampus,
    alt: 'University auditorium session covering distributed system architecture',
    title: 'Distributed Systems',
    text: 'Interactive system architecture labs, live whiteboarding, and scaling patterns from real production teams.',
    metaSmall: 'Format',
    meta: 'Deep dive',
    cta: 'Plan session',
    aria: 'Plan a Distributed Systems session',
    href: '/planner',
  },
  {
    no: '05',
    tag: 'Engineering',
    tone: 'var(--mint-2)',
    img: CDG_IMAGES.hackathonTeam,
    alt: 'Engineering students building collaborative platform projects',
    title: 'Platform Engineering',
    text: 'Developer workflows, reliability habits, and modern infrastructure concepts beyond classroom slides.',
    metaSmall: 'Format',
    meta: 'Tech talk',
    cta: 'Plan session',
    aria: 'Plan a Platform Engineering session',
    href: '/planner',
  },
  {
    no: '06',
    tag: 'Full curriculum',
    tone: 'var(--mint)',
    img: CDG_IMAGES.campusTalk,
    alt: 'Modern seminar room prepared for technical sessions',
    title: 'Modern Tech Stacks',
    text: 'Bridging academic fundamentals with contemporary engineering tools and corporate development cycles.',
    metaSmall: 'Format',
    meta: 'Custom cohort',
    cta: 'Plan session',
    aria: 'Plan a Modern Tech Stacks session',
    href: '/planner',
  },
];

export const OUTCOME_STAGES = [
  { color: '#d7e3ea', tag: 'Theory · start' },
  { color: '#c4dce8' },
  { color: '#b0d4e6' },
  { color: '#99cae3' },
  { color: '#79b8d9' },
  { color: '#4d9bc4' },
  { color: '#21759f', tag: 'Production · goal' },
  { color: '#11587c' },
];

export interface EngagementFormat {
  id: string;
  group: 'Talks & Labs' | 'Hands-On Builds' | 'Career & Campus';
  tone: string;
  img: string;
  alt: string;
  label: string;
  meta: string;
  name: string;
  text: string;
  points: string[];
}

export const ENGAGEMENT_GROUPS: Array<EngagementFormat['group']> = [
  'Talks & Labs',
  'Hands-On Builds',
  'Career & Campus',
];

// Structured to support all 12 ways to bring industry to campus cleanly
// without crowding the expanding strip showcase. Final official titles/copy can be updated in place.
export const ENGAGEMENT_CATALOG: EngagementFormat[] = [
  {
    id: '01',
    group: 'Talks & Labs',
    tone: 'var(--butter)',
    img: CDG_IMAGES.heroCampus,
    alt: 'Speaker presenting a technical talk in an engineering auditorium',
    label: 'Guest Talks',
    meta: 'Format 01',
    name: 'Guest Lectures & Tech Talks',
    text: 'Verified senior industry leaders share real-world lessons directly inside your auditorium.',
    points: ['Industry perspective', 'Open Q&A', 'Verified speakers'],
  },
  {
    id: '02',
    group: 'Talks & Labs',
    tone: 'var(--mint)',
    img: CDG_IMAGES.aiSystems,
    alt: 'Glass whiteboard with system architecture sketches',
    label: 'Arch Labs',
    meta: 'Format 02',
    name: 'Interactive System Architecture Labs',
    text: 'Live architecture whiteboarding focused on how modern distributed systems actually behave.',
    points: ['Live whiteboarding', 'Design trade-offs', 'High-scale patterns'],
  },
  {
    id: '03',
    group: 'Talks & Labs',
    tone: 'var(--blush)',
    img: CDG_IMAGES.analyticsLab,
    alt: 'Analytics workspace showing clean visual dashboards',
    label: 'Query Labs',
    meta: 'Format 03',
    name: 'High-Scale Query Optimization',
    text: 'Practical walkthroughs examining real performance bottlenecks and data reasoning habits.',
    points: ['Hands-on datasets', 'Bottleneck audits', 'Guided exercises'],
  },
  {
    id: '04',
    group: 'Talks & Labs',
    tone: 'var(--sky)',
    img: CDG_IMAGES.campusTalk,
    alt: 'Bright campus seminar hall ready for chapter events',
    label: 'Chapter Sessions',
    meta: 'Format 04',
    name: 'Student Chapter Sessions',
    text: 'Tailored technical meetups co-hosted with IEEE and campus engineering chapters.',
    points: ['IEEE & clubs', 'Custom topics', 'Coordinator support'],
  },
  {
    id: '05',
    group: 'Hands-On Builds',
    tone: 'var(--mint)',
    img: CDG_IMAGES.workshopCollab,
    alt: 'Students working with a mentor during a live workshop',
    label: 'Workshops',
    meta: 'Format 05',
    name: 'Live Interactive Workshops',
    text: 'Structured hands-on sessions where learners build, test, and discuss working artifacts.',
    points: ['Build-along pace', 'Mentor feedback', 'Micro-resources'],
  },
  {
    id: '06',
    group: 'Hands-On Builds',
    tone: 'var(--butter)',
    img: CDG_IMAGES.hackathonTeam,
    alt: 'Student teams building prototypes at a campus hackathon',
    label: 'Hackathons',
    meta: 'Format 06',
    name: 'Campus Hackathons',
    text: 'Problem-solving marathons designed around realistic corporate engineering workflows.',
    points: ['Problem statements', 'Live mentoring', 'Demo reviews'],
  },
  {
    id: '07',
    group: 'Hands-On Builds',
    tone: 'var(--sky)',
    img: CDG_IMAGES.aiSystems,
    alt: 'Engineering studio showing connected workflow diagrams',
    label: 'AI Sprints',
    meta: 'Format 07',
    name: 'Agentic AI Build Sprints',
    text: 'Focused cohort sessions prototyping practical AI-powered workflows and evaluations.',
    points: ['Applied workflows', 'Scope TBD', 'Team showcases'],
  },
  {
    id: '08',
    group: 'Hands-On Builds',
    tone: 'var(--blush)',
    img: CDG_IMAGES.analyticsLab,
    alt: 'Laptop displaying clean data charts and metrics',
    label: 'BI Clinics',
    meta: 'Format 08',
    name: 'Data & BI Case Clinics',
    text: 'Translating raw tables and business questions into clear dashboards and decision briefs.',
    points: ['Dataset modeling', 'Clear storytelling', 'Peer critique'],
  },
  {
    id: '09',
    group: 'Career & Campus',
    tone: 'var(--mint-2)',
    img: CDG_IMAGES.campusTalk,
    alt: 'Minimalist seminar room for career panels',
    label: 'Career Talks',
    meta: 'Format 09',
    name: 'Industry Expectation Panels',
    text: 'Candid guidance helping students connect semester coursework with hiring expectations.',
    points: ['Role clarity', 'Real expectations', 'Open discussion'],
  },
  {
    id: '10',
    group: 'Career & Campus',
    tone: 'var(--butter)',
    img: CDG_IMAGES.workshopCollab,
    alt: 'Mentor reviewing student project sketches at a table',
    label: 'Micro-Resources',
    meta: 'Format 10',
    name: 'Curated Micro-Resources',
    text: 'Concise follow-up reading lists, guides, and practice references built around industry standards.',
    points: ['Post-session guides', 'Book hub links', 'Self-paced'],
  },
  {
    id: '11',
    group: 'Career & Campus',
    tone: 'var(--blush)',
    img: CDG_IMAGES.heroCampus,
    alt: 'Large auditorium prepared for institutional collaboration events',
    label: 'Faculty Sync',
    meta: 'Format 11',
    name: 'Curriculum Alignment Briefings',
    text: 'Focused alignment conversations connecting faculty coordinators with practitioner insights. [Final copy pending]',
    points: ['Faculty partnership', 'Domain mapping', 'Schedule fit'],
  },
  {
    id: '12',
    group: 'Career & Campus',
    tone: 'var(--sky)',
    img: CDG_IMAGES.hackathonTeam,
    alt: 'Students presenting prototypes in a modern atrium',
    label: 'Partner Days',
    meta: 'Format 12',
    name: 'Corporate & Sponsor Showcases',
    text: 'Structured campus showcase days connecting engineering teams, sponsors, and student builders. [Final copy pending]',
    points: ['Sponsor tracks', 'Student demos', 'Hiring visibility'],
  },
];

export const PROCESS_IMAGES = [
  {
    src: CDG_IMAGES.campusTalk,
    alt: 'Academic seminar space prepared for institutional planning',
  },
  {
    src: CDG_IMAGES.aiSystems,
    alt: 'Whiteboard session mapping technical domain topics',
  },
  {
    src: CDG_IMAGES.workshopCollab,
    alt: 'Practitioner leading a hands-on student workshop around laptops',
  },
  {
    src: CDG_IMAGES.analyticsLab,
    alt: 'Curated micro-resources and follow-up workspace',
  },
];

export const PROCESS_STEPS = [
  {
    time: 'Step 01',
    title: 'Share your campus goals',
    text: 'Institutions and student chapters outline preferred domains, target dates, format, and approximate batch size.',
    bullets: ['Domains matched to syllabus', 'Single event or recurring track'],
  },
  {
    time: 'Step 02',
    title: 'Match with a verified leader',
    text: 'Ctrl+Data+Grow aligns your session with senior practitioners and subject-matter experts from active tech teams.',
    bullets: ['Practitioner-led sessions', 'Scope agreed before the day'],
  },
  {
    time: 'Step 03',
    title: 'Run the hands-on session',
    text: 'Deliver an interactive lecture, architecture lab, live workshop, or hackathon centered on real engineering habits.',
    bullets: ['Interactive Q&A throughout', 'Live whiteboarding & demos'],
  },
  {
    time: 'Step 04',
    title: 'Continue with micro-resources',
    text: 'Students carry momentum forward through curated guides, recommended books, and clear next learning steps.',
    bullets: ['Book & resource hub links', 'Follow-up coordination'],
  },
];

export const INDUSTRY_TO_CAMPUS_FLOW = [
  {
    no: '01',
    title: 'Institutional Brief',
    text: 'Colleges, departments, or student chapters share audience level, preferred stack, and schedule window.',
  },
  {
    no: '02',
    title: 'Expert Curation',
    text: 'We shortlist verified enterprise engineers and domain mentors whose daily work matches the requested topic.',
  },
  {
    no: '03',
    title: 'Logistics & Alignment',
    text: 'Session outline, lab prerequisites, timing, and campus coordination are locked in advance with faculty leads.',
  },
  {
    no: '04',
    title: 'Post-Session Growth',
    text: 'Curated micro-resources and highlighted outcomes help students keep building long after the talk ends.',
  },
];

export const WAIT_SPARK_HEIGHTS = [
  '38%',
  '46%',
  '52%',
  '58%',
  '62%',
  '68%',
  '72%',
  '78%',
  '82%',
  '86%',
  '90%',
  '95%',
];

export interface MentorRibbon {
  value: string;
  label: string;
  href: string;
  colour: string;
}

export interface MentorCard {
  cls: string;
  tone: string;
  lan: string;
  kind: string;
  monogram: string;
  name: string;
  role: string;
  tags: string[];
  id: string;
  photo?: string;
  ribbons?: MentorRibbon[];
}

// Verified mentors include portraits and achievement ribbons; entries without `photo` show editorial monograms.
export const MENTORS: MentorCard[] = [
  {
    cls: 'badge badge--a',
    tone: 'var(--mint)',
    lan: 'var(--teal)',
    kind: 'Founder',
    monogram: 'JP',
    name: 'Jagadeesh Pondara',
    role: 'Founder & CEO',
    tags: ['Mentorship', 'Student guidance'],
    id: 'CDG-M01',
    photo: '/images/mentors/jagadeesh-pondara.webp',
    ribbons: [
      {
        value: 'Top 4',
        label: 'globally, Topmate 2026',
        href: 'https://topmate.io/pondara_jagadeesh',
        colour: '#e6bd55',
      },
      {
        value: '20,000+',
        label: 'LinkedIn followers',
        href: 'https://www.linkedin.com/in/pondara-jagadeesh/',
        colour: '#1d5f92',
      },
      {
        value: '4.6M',
        label: 'Quora views',
        href: 'https://www.quora.com/profile/Pondara-Jagadeesh',
        colour: '#a3453d',
      },
      {
        value: '6+ years',
        label: 'of experience',
        href: 'https://www.linkedin.com/in/pondara-jagadeesh/',
        colour: '#1c6a60',
      },
    ],
  },
  {
    cls: 'badge badge--b',
    tone: 'var(--sky)',
    lan: '#5a5f9e',
    kind: 'Agentic AI',
    monogram: 'SP',
    name: 'Solige Pullaiah',
    role: 'AI Engineer & Mentor',
    tags: ['AI Systems', 'Talks'],
    id: 'CDG-M02',
    photo: '/images/mentors/solige-pullaiah.webp',
  },
  {
    cls: 'badge badge--c',
    tone: 'var(--butter)',
    lan: '#8a6a1d',
    kind: 'Data & BI',
    monogram: 'BI',
    name: 'Mentor Profile 03',
    role: 'Data Analytics & BI · [Bio pending]',
    tags: ['Analytics', 'Workshops'],
    id: 'CDG-M03',
  },
  {
    cls: 'badge badge--d',
    tone: 'var(--blush)',
    lan: '#a4584a',
    kind: 'Platform',
    monogram: 'PE',
    name: 'Mentor Profile 04',
    role: 'Platform Engineering · [Bio pending]',
    tags: ['Engineering', 'Hackathons'],
    id: 'CDG-M04',
  },
];

export const PARTNERSHIPS = [
  {
    no: 'No. 0001',
    metaRight: 'Academic Institutions',
    name: 'Colleges & Chapters',
    forText: 'For engineering colleges, universities, and student chapters bringing industry to campus.',
    single: 'Custom',
    annual: 'Custom',
    singleSub: 'per event',
    annualSub: 'per academic year',
    items: [
      ['Guest talks & tech talks', 'Available'],
      ['Live architecture labs', 'Available'],
      ['Hackathon mentoring', 'Available'],
      ['Curated micro-resources', 'Included'],
    ],
    totalLabel: 'Engagement',
    totalValue: 'Scope confirmed on call',
    cta: 'Plan a campus session',
    href: '/planner',
    hi: false,
    emo: '#e-book',
  },
  {
    no: 'No. 0002',
    metaRight: 'Brand & Ecosystem',
    name: 'Corporate Sponsors',
    badge: 'Partner track',
    forText: 'For organizations supporting hands-on technical learning, labs, and campus hackathons.',
    single: 'Custom',
    annual: 'Custom',
    singleSub: 'per initiative',
    annualSub: 'multi-campus cycle',
    items: [
      ['Co-hosted workshops', 'Available'],
      ['Hackathon challenge tracks', 'Available'],
      ['Mentor participation', 'Supported'],
      ['Campus highlights feature', 'Pending terms'],
    ],
    totalLabel: 'Format',
    totalValue: 'Tailored by city & scope',
    cta: 'Discuss sponsorship',
    href: '#contact',
    hi: true,
    emo: '#e-bulb',
  },
  {
    no: 'No. 0003',
    metaRight: 'Talent & Engineering',
    name: 'Hiring Brands',
    forText: 'For teams seeking early engagement with builders solving real-world engineering problems.',
    single: 'Custom',
    annual: 'Custom',
    singleSub: 'per showcase',
    annualSub: 'ongoing cohort',
    items: [
      ['Problem-statement reviews', 'Available'],
      ['Hackathon demo days', 'Available'],
      ['Student project visibility', 'Available'],
      ['Direct campus coordination', 'End-to-end'],
    ],
    totalLabel: 'Hubs',
    totalValue: 'Vizag · Hyd · Blr',
    cta: 'Partner with us',
    href: '#contact',
    hi: false,
    emo: '#e-cap',
  },
];

export const WHY_LEARN_ITEMS = [
  {
    title: 'Practitioner-led, not textbook-bound',
    text: 'Sessions are led by verified senior industry professionals working on modern engineering stacks.',
  },
  {
    title: 'Interactive over passive slides',
    text: 'Live architecture whiteboarding, query optimization, and collaborative hackathon cycles.',
  },
  {
    title: 'Coordinated end to end',
    text: 'Domain matching, prerequisites, scheduling, and follow-up micro-resources handled cleanly.',
  },
];

export const HUB_TEASERS = [
  {
    route: '/books',
    eyebrow: 'Knowledge Hub',
    title: 'Student Knowledge & Book Hub',
    text: 'Curated reading tracks, foundational books, and study references across systems, AI, and analytics.',
    cta: 'Open Book Hub',
    tone: 'var(--mint)',
  },
  {
    route: '/resources',
    eyebrow: 'Editorial',
    title: 'Resources & Articles',
    text: 'Practical guides, micro-resources, and collaboration insights written for students and academic leads.',
    cta: 'Browse Resources',
    tone: 'var(--sky)',
  },
  {
    route: '/campus-highlights',
    eyebrow: 'Milestones',
    title: 'College Visit Highlights',
    text: 'A structured archive of prominent institutional collaborations, workshops, and chapter events.',
    cta: 'View Highlights',
    tone: 'var(--butter)',
  },
];

export const FAQS = [
  {
    q: 'How can a college or student chapter request a session?',
    a: 'Share your preferred technical domain, target dates, engagement format, and approximate batch size through the session planner. We coordinate expert matching and scheduling end to end.',
  },
  {
    q: 'Which formats do you support on campus?',
    a: 'We coordinate guest lectures, tech talks, live interactive workshops, hackathons, specialized architecture labs, query optimization sessions, and curated micro-resources.',
  },
  {
    q: 'Which cities do you actively operate in?',
    a: 'Ctrl+Data+Grow operates out of major technology hubs including Visakhapatnam, Hyderabad, and Bengaluru. Remote or multi-city sessions can be discussed during planning.',
  },
  {
    q: 'What technical domains are covered?',
    a: 'Core focus areas include AI, Agentic AI, Data Analytics, Business Intelligence, Distributed Systems, Platform Engineering, and modern tech stacks.',
  },
  {
    q: 'How are sponsorships and fees structured?',
    a: 'Exact fee, sponsorship, and cohort terms depend on format, city, duration, and batch size. Official partnership details will be confirmed directly during enquiry. [Public fee sheet pending]',
  },
];

export const FAST_RESPONSE_ITEMS = [
  ['Student chapters & IEEE events', 'Domain & speaker matching'],
  ['Workshop & lab scheduling', 'Prerequisites & agenda aligned'],
  ['Hackathon coordination', 'Problem briefs & mentor support'],
];
