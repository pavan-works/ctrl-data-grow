export type SessionStatus = 'in-talks' | 'confirmed';

export type SessionDomainKey =
  | 'ai'
  | 'analytics'
  | 'bi'
  | 'systems'
  | 'platform'
  | 'stacks';

export interface SessionDomainMeta {
  key: SessionDomainKey;
  label: string;
  short: string;
  hint: string;
  color: string;
  soft: string;
  hex: number;
}

export const SESSION_DOMAINS: Record<SessionDomainKey, SessionDomainMeta> = {
  ai: {
    key: 'ai',
    label: 'Artificial Intelligence & Agentic AI',
    short: 'Agentic AI',
    hint: 'Agent workflows, evals & LLM systems',
    color: '#0e6d68',
    soft: '#d7f0ee',
    hex: 0x0e6d68,
  },
  analytics: {
    key: 'analytics',
    label: 'Data Analytics',
    short: 'Data Lab',
    hint: 'SQL tuning, warehousing & pipelines',
    color: '#b76b15',
    soft: '#f9ecd4',
    hex: 0xd08926,
  },
  bi: {
    key: 'bi',
    label: 'Business Intelligence',
    short: 'BI Clinic',
    hint: 'Executive metrics & dashboard clinics',
    color: '#2c5b8c',
    soft: '#dbe9f7',
    hex: 0x2c5b8c,
  },
  systems: {
    key: 'systems',
    label: 'Distributed Systems',
    short: 'Arch Lab',
    hint: 'Whiteboarding, scale & fault tolerance',
    color: '#8f3241',
    soft: '#f7dfe3',
    hex: 0xa43f50,
  },
  platform: {
    key: 'platform',
    label: 'Platform Engineering',
    short: 'Platform',
    hint: 'Hackathons, cloud & CI/CD reliability',
    color: '#4e4b8e',
    soft: '#e3e2f6',
    hex: 0x5c58a4,
  },
  stacks: {
    key: 'stacks',
    label: 'Modern Tech Stacks',
    short: 'Full Stack',
    hint: 'Architecture, APIs & campus build days',
    color: '#1b5f73',
    soft: '#d8eef4',
    hex: 0x1b5f73,
  },
};

export const SESSION_DOMAIN_LIST = Object.values(SESSION_DOMAINS);

export const SESSION_FORMATS = [
  'Guest Lectures & Tech Talks',
  'Interactive System Architecture Labs',
  'High-Scale Query Optimization',
  'Student Chapter Sessions',
  'Live Interactive Workshops',
  'Campus Hackathons',
  'Agentic AI Build Sprints',
  'Data & BI Case Clinics',
  'Industry Expectation Panels',
  'Curated Micro-Resources',
  'Curriculum Alignment Briefings',
  'Corporate & Sponsor Showcases',
] as const;

export const SESSION_CITIES = [
  'Visakhapatnam',
  'Hyderabad',
  'Bengaluru',
  'Remote / Pan-India',
] as const;

export interface CampusSession {
  id: string;
  code: string;
  title: string;
  institution: string;
  coordinator: string;
  contact: string;
  city: (typeof SESSION_CITIES)[number];
  venueNote: string;
  domain: SessionDomainKey;
  format: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  attendees: number;
  status: SessionStatus;
  notes: string;
  isPreviewSample?: boolean;
}

// Clearly labeled sample preview schedule items for December 2026 so the Month,
// Schedule, and 3D Campus Studio views demonstrate spanning ribbons, filters, and
// detail drawers immediately. Users can edit, delete, or add their own sessions
// persisted locally in localStorage.
export const INITIAL_PREVIEW_SESSIONS: CampusSession[] = [
  {
    id: 'cdg-prev-001',
    code: 'CDG-001',
    title: 'Agentic AI & Production Workflows Lab',
    institution: 'Sample Engineering Campus — Vizag',
    coordinator: 'Faculty Chapter Lead (Sample)',
    contact: 'partnerships@ctrl-data-grow.com',
    city: 'Visakhapatnam',
    venueNote: 'Auditorium & CS Lab Block (preview sample slot)',
    domain: 'ai',
    format: 'Agentic AI Build Sprints',
    startDate: '2026-12-14',
    endDate: '2026-12-16',
    attendees: 180,
    status: 'confirmed',
    notes: 'Preview sample demonstrating a 3-day campus sprint ribbon. Replace or delete anytime.',
    isPreviewSample: true,
  },
  {
    id: 'cdg-prev-002',
    code: 'CDG-002',
    title: 'Distributed Systems Whiteboarding Workshop',
    institution: 'Sample Tech Chapter — Hyderabad',
    coordinator: 'IEEE Student Lead (Sample)',
    contact: 'partnerships@ctrl-data-grow.com',
    city: 'Hyderabad',
    venueNote: 'Seminar Hall B, Innovation Wing (preview sample slot)',
    domain: 'systems',
    format: 'Interactive System Architecture Labs',
    startDate: '2026-12-21',
    endDate: '2026-12-22',
    attendees: 120,
    status: 'in-talks',
    notes: 'Preview sample showing a 2-day workshop awaiting final syllabus & speaker confirmation.',
    isPreviewSample: true,
  },
  {
    id: 'cdg-prev-003',
    code: 'CDG-003',
    title: 'High-Scale Query Optimization Clinic',
    institution: 'Sample Analytics Club — Bengaluru',
    coordinator: 'Data Club Coordinator (Sample)',
    contact: 'partnerships@ctrl-data-grow.com',
    city: 'Bengaluru',
    venueNote: 'Room 402 Data Lab (preview sample slot)',
    domain: 'analytics',
    format: 'High-Scale Query Optimization',
    startDate: '2026-12-28',
    endDate: '2026-12-28',
    attendees: 95,
    status: 'confirmed',
    notes: 'Preview sample single-day hands-on query tuning clinic.',
    isPreviewSample: true,
  },
  {
    id: 'cdg-prev-004',
    code: 'CDG-004',
    title: 'Winter Campus Hackathon Kickoff',
    institution: 'Sample University Hub — Hyderabad',
    coordinator: 'Hackathon Organizer (Sample)',
    contact: 'partnerships@ctrl-data-grow.com',
    city: 'Hyderabad',
    venueNote: 'Main Atrium & Mentoring Pods (preview sample slot)',
    domain: 'platform',
    format: 'Campus Hackathons',
    startDate: '2027-01-09',
    endDate: '2027-01-11',
    attendees: 240,
    status: 'in-talks',
    notes: 'Preview sample multi-day hackathon spanning January 2027.',
    isPreviewSample: true,
  },
];
