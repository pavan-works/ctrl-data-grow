// Decoupled schema & starter structure for the 3 dedicated destination hubs
// (/books, /resources, /campus-highlights). Ready to expand in Phase 5 with verified entries.

export interface BookItem {
  id: string;
  title: string;
  author: string;
  summary: string;
  category: string;
  level: string;
  tags: string[];
  status: 'Verified track' | 'Content pending';
}

export interface ResourceItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  audience: string;
  readTime: string;
  tags: string[];
  body: string[];
}

export interface CampusVisitItem {
  id: string;
  title: string;
  summary: string;
  city: 'Visakhapatnam' | 'Hyderabad' | 'Bengaluru';
  format: string;
  institution: string;
  tags: string[];
}

export const HUB_BOOKS: BookItem[] = [
  {
    id: 'bk-01',
    title: 'Curated Distributed Systems Reading List',
    author: 'Ctrl+Data+Grow Curriculum Slot',
    summary:
      'Placeholder entry ready for verified book titles, edition notes, and chapter-by-chapter study guidance.',
    category: 'Systems',
    level: 'Core track',
    tags: ['Architecture', 'Scalability'],
    status: 'Content pending',
  },
  {
    id: 'bk-02',
    title: 'Data Analytics & Query Optimization Shelf',
    author: 'Ctrl+Data+Grow Curriculum Slot',
    summary:
      'Placeholder entry ready for approved SQL, analytics modeling, and high-scale query references.',
    category: 'Data',
    level: 'Practical track',
    tags: ['SQL', 'Analytics', 'BI'],
    status: 'Content pending',
  },
  {
    id: 'bk-03',
    title: 'Applied AI & Agentic Systems References',
    author: 'Ctrl+Data+Grow Curriculum Slot',
    summary:
      'Placeholder entry ready for verified practitioner reading recommendations on AI workflows.',
    category: 'AI',
    level: 'Applied track',
    tags: ['Agentic AI', 'Modern stacks'],
    status: 'Content pending',
  },
];

export const HUB_RESOURCES: ResourceItem[] = [
  {
    id: 'res-01',
    title: 'How to Plan an Industry-Led Campus Workshop',
    summary:
      'Checklist for faculty leads and student chapters defining domain scope, prerequisites, and batch readiness.',
    category: 'Colleges',
    audience: 'Faculty & Chapters',
    readTime: 'Guide · Pending full draft',
    tags: ['Campus', 'Planning', 'Workshops'],
    body: [
      'Start by defining the student cohort level and the single technical outcome expected at the end of the session.',
      'Share preferred dates, approximate batch size, and available lab or projector setup so speaker alignment stays smooth.',
      'Full verified playbook copy from Ctrl+Data+Grow will be populated during Phase 5.',
    ],
  },
  {
    id: 'res-02',
    title: 'Preparing for System Architecture Labs',
    summary:
      'Overview of what students can review before attending a live architecture whiteboarding session.',
    category: 'Students',
    audience: 'Engineering learners',
    readTime: 'Micro-resource · Pending full draft',
    tags: ['Distributed Systems', 'Whiteboarding'],
    body: [
      'Interactive System Architecture Labs emphasize trade-off reasoning over memorizing buzzwords.',
      'Bring questions about reliability, data flow, and scaling constraints encountered in semester projects.',
      'Additional verified notes and links will be added during Phase 5.',
    ],
  },
  {
    id: 'res-03',
    title: 'Running Practical Campus Hackathons',
    summary:
      'Structuring problem statements, mentor checkpoints, and realistic corporate demo cycles.',
    category: 'Hackathons',
    audience: 'Organizers',
    readTime: 'Playbook · Pending full draft',
    tags: ['Hackathons', 'Mentoring', 'Sponsors'],
    body: [
      'Effective hackathons mirror real product iteration: clear problem brief, mid-point mentor critique, and crisp live demos.',
      'Full organizer checklist and downloadable templates will be wired in Phase 5.',
    ],
  },
];

export const HUB_CAMPUS_VISITS: CampusVisitItem[] = [
  {
    id: 'cv-01',
    title: 'Visakhapatnam Hub — Milestone Archive Slot',
    summary:
      'Dedicated archive card ready for verified college visit photographs, session dates, and student chapter outcomes.',
    city: 'Visakhapatnam',
    format: 'Guest talks & labs',
    institution: '[Verified institution details pending]',
    tags: ['Visakhapatnam', 'Chapter events'],
  },
  {
    id: 'cv-02',
    title: 'Hyderabad Hub — Milestone Archive Slot',
    summary:
      'Dedicated archive card ready for verified workshop highlights, architecture labs, and hackathon recaps.',
    city: 'Hyderabad',
    format: 'Workshops & hackathons',
    institution: '[Verified institution details pending]',
    tags: ['Hyderabad', 'Workshops'],
  },
  {
    id: 'cv-03',
    title: 'Bengaluru Hub — Milestone Archive Slot',
    summary:
      'Dedicated archive card ready for verified practitioner talks, engineering sessions, and institutional milestones.',
    city: 'Bengaluru',
    format: 'Industry sessions',
    institution: '[Verified institution details pending]',
    tags: ['Bengaluru', 'Tech talks'],
  },
];
