// Pure TypeScript decoupled data layer for the three Phase 5 destination hubs:
// /books (Student Knowledge & Book Hub), /resources (Resources & Articles),
// and /campus-highlights (College Visit Highlights).
// Note: No fabricated college names, fake visit counts, or binary image imports here.

export type HubImageKey =
  | 'ai'
  | 'analytics'
  | 'campus'
  | 'hackathon'
  | 'hero'
  | 'workshop';

export type BookCategory = 'Systems' | 'Data' | 'AI' | 'BI' | 'Platform';
export type BookLevel = 'Foundational' | 'Intermediate' | 'Advanced';

export interface BookItem {
  id: string;
  title: string;
  author: string;
  summary: string;
  category: BookCategory;
  level: BookLevel;
  year: string;
  tags: string[];
  accentHex: string;
  coverImage: HubImageKey;
  whoFor: string;
  takeaways: string[];
  recommendedFormat: string;
  verifiedUrl: string;
  verifiedLabel: string;
  status: 'Verified reference';
}

export type ResourceAudience = 'Students' | 'Colleges' | 'Faculty' | 'Hackathons';

export interface ResourceItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  audience: ResourceAudience;
  readTime: string;
  publishedDate: string;
  featured?: boolean;
  coverImage: HubImageKey;
  tags: string[];
  keyTakeaways: string[];
  sections: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }>;
  body: string[];
}

export type HubCity = 'Visakhapatnam' | 'Hyderabad' | 'Bengaluru';

export interface CampusVisitItem {
  id: string;
  title: string;
  summary: string;
  city: HubCity;
  format: string;
  institution: string;
  timelineLabel: string;
  coverImage: HubImageKey;
  gallery: Array<{
    image: HubImageKey;
    caption: string;
    track: string;
  }>;
  highlights: string[];
  tags: string[];
  status: 'Format showcase' | 'Archive slot';
}

export const HUB_BOOKS: BookItem[] = [
  {
    id: 'bk-01',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    summary:
      'The foundational blueprint for reliability, scalability, replication, partitioning, and distributed consensus in modern software systems.',
    category: 'Systems',
    level: 'Intermediate',
    year: '2017',
    tags: ['Distributed Systems', 'Storage', 'Consensus', 'Architecture'],
    accentHex: '#8f3241',
    coverImage: 'campus',
    whoFor: '3rd & 4th year students preparing for system design interviews and architecture labs.',
    takeaways: [
      'Compare storage engines (B-Trees vs. LSM-Trees) and why write/read workloads shape database design.',
      'Understand replication lag, linearizability, and trade-offs between strong and eventual consistency.',
      'Reason clearly about batch vs. stream processing pipelines and fault-tolerant data flow.',
    ],
    recommendedFormat: 'Interactive System Architecture Labs',
    verifiedUrl: 'https://dataintensive.net/',
    verifiedLabel: 'Official Book Site',
    status: 'Verified reference',
  },
  {
    id: 'bk-02',
    title: 'Fundamentals of Data Engineering',
    author: 'Joe Reis & Matt Housley',
    summary:
      'End-to-end lifecycle framing across ingestion, storage, transformation, orchestration, and serving without getting trapped in tool hype.',
    category: 'Data',
    level: 'Foundational',
    year: '2022',
    tags: ['Pipelines', 'Warehousing', 'Lakehouse', 'Data Ops'],
    accentHex: '#b76b15',
    coverImage: 'analytics',
    whoFor: 'Engineering learners transitioning from SQL exercises to production analytics pipelines.',
    takeaways: [
      'Map every data architecture using the six undercurrents: security, data management, DataOps, architecture, orchestration, and engineering.',
      'Choose sensibly between ETL, ELT, batch windows, and streaming ingestion for business constraints.',
      'Evaluate cloud warehouses, lakehouses, and semantic layers by total cost and team maturity.',
    ],
    recommendedFormat: 'Data & BI Case Clinics',
    verifiedUrl: 'https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/',
    verifiedLabel: 'O’Reilly Reference',
    status: 'Verified reference',
  },
  {
    id: 'bk-03',
    title: 'AI Engineering',
    author: 'Chip Huyen',
    summary:
      'Practical guide to building reliable applications on top of foundation models—covering evaluation harnesses, RAG, agents, latency, and safety.',
    category: 'AI',
    level: 'Intermediate',
    year: '2025',
    tags: ['Agentic AI', 'RAG', 'Evaluation', 'LLM Systems'],
    accentHex: '#0e6d68',
    coverImage: 'ai',
    whoFor: 'Students and student chapters building real AI demos and hackathon products beyond prompts.',
    takeaways: [
      'Design repeatable evaluation loops before tweaking prompts, models, or retrieval pipelines.',
      'Combine retrieval-augmented generation (RAG) with structured tool calls for grounded outputs.',
      'Balance accuracy, token cost, streaming latency, and user-facing guardrails in production.',
    ],
    recommendedFormat: 'Agentic AI Build Sprints',
    verifiedUrl: 'https://www.oreilly.com/library/view/ai-engineering/9781098166298/',
    verifiedLabel: 'O’Reilly Reference',
    status: 'Verified reference',
  },
  {
    id: 'bk-04',
    title: 'SQL Performance Explained',
    author: 'Markus Winand',
    summary:
      'Clear, vendor-neutral explanation of B-Tree indexes, execution plans, joins, and pagination pitfalls that slow down production databases.',
    category: 'Data',
    level: 'Intermediate',
    year: '2012',
    tags: ['SQL', 'Indexing', 'Query Tuning', 'PostgreSQL'],
    accentHex: '#b76b15',
    coverImage: 'analytics',
    whoFor: 'Developers who know basic SQL syntax and want to diagnose slow queries with confidence.',
    takeaways: [
      'Read index leaf-node traversal and understand why column order determines index selectivity.',
      'Eliminate accidental full table scans caused by functions on indexed columns or leading wildcards.',
      'Replace expensive OFFSET pagination with keyset pagination for large, growing datasets.',
    ],
    recommendedFormat: 'High-Scale Query Optimization',
    verifiedUrl: 'https://sql-performance-explained.com/',
    verifiedLabel: 'Official Book Site',
    status: 'Verified reference',
  },
  {
    id: 'bk-05',
    title: 'Database Internals',
    author: 'Alex Petrov',
    summary:
      'Deep technical tour of how databases store pages on disk and coordinate distributed nodes using quorum, failure detectors, and consensus logs.',
    category: 'Systems',
    level: 'Advanced',
    year: '2019',
    tags: ['Internals', 'B-Trees', 'Raft', 'Distributed Storage'],
    accentHex: '#8f3241',
    coverImage: 'hero',
    whoFor: 'Final-year students and systems enthusiasts curious about what happens inside storage engines.',
    takeaways: [
      'Trace on-disk page layouts, write-ahead logs (WAL), and compaction strategies under crash recovery.',
      'Demystify leader election, quorum reads/writes, and anti-entropy repair across cluster nodes.',
      'Bridge textbook theory with real architectures used in Postgres, Cassandra, and CockroachDB.',
    ],
    recommendedFormat: 'Interactive System Architecture Labs',
    verifiedUrl: 'https://www.databass.dev/',
    verifiedLabel: 'Official Book Site',
    status: 'Verified reference',
  },
  {
    id: 'bk-06',
    title: 'Storytelling with Data',
    author: 'Cole Nussbaumer Knaflic',
    summary:
      'Actionable framework for turning cluttered spreadsheets and BI charts into crisp visual narratives that drive executive decisions.',
    category: 'BI',
    level: 'Foundational',
    year: '2015',
    tags: ['BI', 'Visualization', 'Dashboards', 'Communication'],
    accentHex: '#2c5b8c',
    coverImage: 'workshop',
    whoFor: 'Analytics clubs, MBA/B.Tech teams, and hackathon finalists presenting insights to judges.',
    takeaways: [
      'Eliminate visual clutter so readers spot the core insight in under five seconds.',
      'Use deliberate color contrast and pre-attentive attributes to guide attention to the takeaway.',
      'Structure data decks around context, conflict, evidence, and a concrete recommendation.',
    ],
    recommendedFormat: 'Data & BI Case Clinics',
    verifiedUrl: 'https://www.storytellingwithdata.com/books',
    verifiedLabel: 'Official Book Site',
    status: 'Verified reference',
  },
  {
    id: 'bk-07',
    title: 'Building Microservices',
    author: 'Sam Newman',
    summary:
      'Pragmatic handbook on service boundaries, API contracts, observability, deployment pipelines, and knowing when to keep a modular monolith.',
    category: 'Platform',
    level: 'Intermediate',
    year: '2021',
    tags: ['Microservices', 'APIs', 'Cloud', 'Reliability'],
    accentHex: '#4e4b8e',
    coverImage: 'hackathon',
    whoFor: 'Full-stack and platform engineering students shipping multi-service cloud projects.',
    takeaways: [
      'Define domain boundaries around business capabilities instead of splitting arbitrarily by database tables.',
      'Handle partial failures cleanly with timeouts, idempotency keys, circuit breakers, and tracing.',
      'Start with a well-structured monolith and extract services only when scaling or team ownership demands it.',
    ],
    recommendedFormat: 'Live Interactive Workshops',
    verifiedUrl: 'https://samnewman.io/books/building_microservices_2nd_edition/',
    verifiedLabel: 'Author Site',
    status: 'Verified reference',
  },
  {
    id: 'bk-08',
    title: 'Designing Machine Learning Systems',
    author: 'Chip Huyen',
    summary:
      'Iterative blueprint covering feature pipelines, training workflows, monitoring data drift, and maintaining ML systems in production.',
    category: 'AI',
    level: 'Advanced',
    year: '2022',
    tags: ['MLOps', 'Feature Stores', 'Drift', 'Production AI'],
    accentHex: '#0e6d68',
    coverImage: 'ai',
    whoFor: 'Upper-year learners moving beyond classroom notebooks to deployable ML pipelines.',
    takeaways: [
      'Frame business metrics alongside offline model metrics before writing training code.',
      'Detect silent failures caused by label leakage, covariate shift, and stale training snapshots.',
      'Automate reproducible model promotion, shadow testing, and rollback paths.',
    ],
    recommendedFormat: 'Agentic AI Build Sprints',
    verifiedUrl: 'https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/',
    verifiedLabel: 'O’Reilly Reference',
    status: 'Verified reference',
  },
  {
    id: 'bk-09',
    title: 'The Phoenix Project',
    author: 'Gene Kim, Kevin Behr & George Spafford',
    summary:
      'Fast-paced engineering novel illustrating DevOps workflows, bottleneck visibility, deployment reliability, and cross-team ownership.',
    category: 'Platform',
    level: 'Foundational',
    year: '2013',
    tags: ['DevOps', 'CI/CD', 'Workflow', 'Collaboration'],
    accentHex: '#4e4b8e',
    coverImage: 'workshop',
    whoFor: 'First-time hackathon organizers, student chapter leads, and anyone curious about real IT teams.',
    takeaways: [
      'Make work-in-progress visible so teams fix bottlenecks instead of juggling urgent fire drills.',
      'Shorten feedback loops with automated builds, tests, and small reversible deployments.',
      'Connect engineering decisions directly to business outcomes and user trust.',
    ],
    recommendedFormat: 'Guest Lectures & Tech Talks',
    verifiedUrl: 'https://itrevolution.com/product/the-phoenix-project/',
    verifiedLabel: 'IT Revolution',
    status: 'Verified reference',
  },
];

export const HUB_RESOURCES: ResourceItem[] = [
  {
    id: 'res-01',
    title: 'How to Plan a High-Impact Industry-Led Campus Workshop',
    summary:
      'A step-by-step readiness checklist for faculty coordinators and student chapters—covering cohort scope, lab setup, live Q&A flow, and post-session micro-resources.',
    category: 'Planning Playbook',
    audience: 'Colleges',
    readTime: '6 min read',
    publishedDate: 'Updated Dec 2026',
    featured: true,
    coverImage: 'hero',
    tags: ['Campus', 'Workshops', 'Coordination', 'Labs'],
    keyTakeaways: [
      'Anchor every workshop around one concrete engineering outcome rather than broad slide decks.',
      'Share cohort semester, tooling access, and lab network constraints at least 10 days before the session.',
      'Reserve the final 20% of time for live debugging, trade-off Q&A, and micro-resource handoffs.',
    ],
    sections: [
      {
        heading: '1. Define a single measurable outcome',
        paragraphs: [
          'The strongest campus sessions avoid cramming an entire semester into three hours. Instead, pick one practical artifact students should leave with—a tuned SQL query plan, a whiteboarded system architecture, or a working agentic workflow prototype.',
          'When faculty leads share whether the batch is 2nd-year foundational or final-year placement-ready, industry practitioners can tune examples, vocabulary, and live debugging speed appropriately.',
        ],
      },
      {
        heading: '2. Prep the room and tooling before day one',
        paragraphs: [
          'Nothing stalls momentum faster than 90 laptops downloading packages on congested auditorium Wi-Fi. Confirm projector resolution, mic setup, power strips, and fallback cloud sandboxes ahead of time.',
        ],
        bullets: [
          'Circulate a 1-page prerequisites note 72 hours in advance.',
          'Verify lab firewall permissions for GitHub, package registries, or API endpoints.',
          'Assign 2–3 student chapter volunteers as roving setup helpers during the first 15 minutes.',
        ],
      },
      {
        heading: '3. Close with follow-up micro-resources',
        paragraphs: [
          'True retention happens in the week after the speaker leaves campus. Pairing the live lab with a compact reading list, sample repo, and self-check exercise turns a single visit into lasting momentum.',
        ],
      },
    ],
    body: [
      'Anchor every workshop around one concrete engineering outcome rather than broad slide decks.',
      'Share cohort semester, tooling access, and lab network constraints at least 10 days before the session.',
      'Reserve the final 20% of time for live debugging, trade-off Q&A, and micro-resource handoffs.',
    ],
  },
  {
    id: 'res-02',
    title: 'Preparing for Interactive System Architecture Labs',
    summary:
      'What engineering students should review before stepping into a live whiteboarding session on scalability, data flow, and fault tolerance.',
    category: 'Study Guide',
    audience: 'Students',
    readTime: '5 min read',
    publishedDate: 'Updated Dec 2026',
    coverImage: 'campus',
    tags: ['Distributed Systems', 'Whiteboarding', 'Interviews'],
    keyTakeaways: [
      'Start every diagram with constraints—expected traffic, read/write ratio, and failure tolerance—before naming databases.',
      'Articulate trade-offs explicitly rather than hunting for one "perfect" architecture.',
      'Bring one messy bottleneck from your semester project to test live with mentors.',
    ],
    sections: [
      {
        heading: 'Constraints before components',
        paragraphs: [
          'Live architecture labs mirror real engineering reviews: there are no memorized textbook diagrams that survive changing constraints. Begin by asking who uses the system, how often data changes, and what breaks when a single node restarts.',
        ],
      },
      {
        heading: 'Three questions to practice beforehand',
        paragraphs: ['Use these prompts on any app you have already built in college:'],
        bullets: [
          'Where does a request slow down first if 10× more students log in simultaneously?',
          'Which data can tolerate a few seconds of staleness behind a cache, and which must stay strictly consistent?',
          'If a downstream API times out, what does the user actually see on screen?',
        ],
      },
    ],
    body: [
      'Interactive System Architecture Labs emphasize trade-off reasoning over memorizing buzzwords.',
      'Bring questions about reliability, data flow, and scaling constraints encountered in semester projects.',
    ],
  },
  {
    id: 'res-03',
    title: 'Running Practical Campus Hackathons That Feel Real',
    summary:
      'Structuring problem briefs, mentor checkpoint clinics, judging rubrics, and demo cycles so student teams build working software under realistic constraints.',
    category: 'Event Playbook',
    audience: 'Hackathons',
    readTime: '7 min read',
    publishedDate: 'Updated Dec 2026',
    coverImage: 'hackathon',
    tags: ['Hackathons', 'Mentoring', 'Sponsors', 'Rubrics'],
    keyTakeaways: [
      'Write problem statements with clear user pain, sample inputs, and measurable demo criteria.',
      'Schedule structured 10-minute mentor clinics halfway through rather than waiting for final judging.',
      'Reward working reliability and clear reasoning—not just flashy slide animations.',
    ],
    sections: [
      {
        heading: 'Briefs that unlock real engineering',
        paragraphs: [
          'Vague themes lead to identical wrapper apps. Strong hackathon briefs narrow the domain, include realistic sample data, and spell out what a credible working slice looks like inside 24–48 hours.',
        ],
      },
      {
        heading: 'A balanced judging scorecard',
        paragraphs: ['Give students the rubric on hour zero so every team builds with intention:'],
        bullets: [
          'Problem clarity & real-world relevance (25%)',
          'Working architecture & live reliability under edge cases (35%)',
          'Data integrity, evaluation, or measurable impact (20%)',
          'Crisp live demo & honest trade-off explanation (20%)',
        ],
      },
    ],
    body: [
      'Effective hackathons mirror real product iteration: clear problem brief, mid-point mentor critique, and crisp live demos.',
      'Share the judging rubric upfront so teams focus on reliability and clear technical reasoning.',
    ],
  },
  {
    id: 'res-04',
    title: 'High-Scale Query Optimization Lab Prep Sheet',
    summary:
      'Key SQL indexing patterns, EXPLAIN ANALYZE clues, and schema habits students can test locally before a database performance clinic.',
    category: 'Micro-Resource',
    audience: 'Students',
    readTime: '4 min read',
    publishedDate: 'Updated Dec 2026',
    coverImage: 'analytics',
    tags: ['SQL', 'Performance', 'Databases', 'Analytics'],
    keyTakeaways: [
      'Always benchmark queries on realistic row counts (100k+ rows), never on a 12-row test table.',
      'Learn to spot sequential scans, high buffer reads, and sort spills inside EXPLAIN ANALYZE output.',
      'Composite index order matters: equality filters first, range filters second.',
    ],
    sections: [
      {
        heading: 'Why small datasets hide slow queries',
        paragraphs: [
          'A query that finishes in 2 milliseconds on a classroom table can lock up a live product once it reaches millions of rows. Before joining a clinic, generate synthetic seed rows and practice measuring actual execution plans.',
        ],
      },
      {
        heading: 'Quick diagnostic checklist',
        paragraphs: ['Run through these four checks whenever a report or endpoint drags:'],
        bullets: [
          'Are you returning only the columns you actually render or aggregate?',
          'Is there a function or implicit cast blocking index usage in your WHERE clause?',
          'Does your pagination use stable keyset cursors instead of large OFFSET jumps?',
          'Can heavy aggregates move into materialized views or scheduled rollups?',
        ],
      },
    ],
    body: [
      'Always benchmark queries on realistic row counts rather than tiny classroom tables.',
      'Spot sequential scans, composite index ordering issues, and expensive OFFSET pagination.',
    ],
  },
  {
    id: 'res-05',
    title: 'Curriculum Alignment Briefing Guide for Departments',
    summary:
      'How Heads of Department and faculty teams map core syllabus units to live industry labs without disrupting academic exam calendars.',
    category: 'Faculty Guide',
    audience: 'Faculty',
    readTime: '5 min read',
    publishedDate: 'Updated Dec 2026',
    coverImage: 'workshop',
    tags: ['Curriculum', 'Faculty', 'Industry Alignment'],
    keyTakeaways: [
      'Pair guest labs directly with existing DBMS, OS, Cloud, or AI/ML lab periods for higher attendance.',
      'Use compact 2-day sprint slots during mid-semester windows instead of exam-prep weeks.',
      'Capture anonymized student Q&A themes to inform next semester’s mini-projects.',
    ],
    sections: [
      {
        heading: 'Complement the syllabus—don’t compete with it',
        paragraphs: [
          'Departments gain the most value when practitioners reinforce concepts students are already studying that week. A query-tuning clinic right after indexing lectures immediately turns abstract B-Tree diagrams into hands-on confidence.',
        ],
      },
      {
        heading: 'Simple calendar cadence for the semester',
        paragraphs: ['Three lightweight touchpoints keep cohorts engaged without overloading timetables:'],
        bullets: [
          'Early semester: 90-minute industry orientation talk connecting theory to real engineering roles.',
          'Mid-semester: 1–2 day hands-on architecture or Agentic AI lab aligned with lab courses.',
          'Late semester: Project critique panel or mini-hackathon showcasing working student builds.',
        ],
      },
    ],
    body: [
      'Pair guest labs directly with existing DBMS, OS, Cloud, or AI/ML units for maximum retention.',
      'Use short mid-semester sprint slots to avoid colliding with internal exams.',
    ],
  },
  {
    id: 'res-06',
    title: 'Agentic AI Build Sprint: Scoping Safe & Useful Projects',
    summary:
      'Framework for moving student AI builds past simple chat wrappers into structured tool-calling workflows with clear evaluations.',
    category: 'Technical Guide',
    audience: 'Colleges',
    readTime: '6 min read',
    publishedDate: 'Updated Dec 2026',
    coverImage: 'ai',
    tags: ['Agentic AI', 'Evaluations', 'Tools', 'Safety'],
    keyTakeaways: [
      'Scope agents tightly around 2–3 verifiable tools and a clear human-in-the-loop fallback.',
      'Build a tiny 15-case evaluation set first so teams measure accuracy instead of guessing from one lucky demo.',
      'Log inputs, tool calls, and failure modes transparently during sprint reviews.',
    ],
    sections: [
      {
        heading: 'Move from chat demos to grounded workflows',
        paragraphs: [
          'Strong agentic prototypes solve a repeatable step—parsing syllabus documents, validating structured records, or ranking learning resources with traceable evidence—rather than generating generic paragraphs.',
        ],
      },
      {
        heading: 'Sprint readiness checklist',
        paragraphs: ['Have each team answer three questions at kickoff:'],
        bullets: [
          'What deterministic tool or data source grounds the model’s response?',
          'How will the app behave cleanly when the external API times out or returns ambiguous output?',
          'What test cases prove the workflow actually works across normal and edge inputs?',
        ],
      },
    ],
    body: [
      'Scope agents tightly around verifiable tools and clear fallback states.',
      'Measure reliability using a repeatable evaluation set rather than one lucky live demo.',
    ],
  },
];

export const HUB_CAMPUS_VISITS: CampusVisitItem[] = [
  {
    id: 'cv-01',
    title: 'Visakhapatnam Hub — Architecture & AI Labs',
    summary:
      'Representative showcase for Ctrl+Data+Grow’s active Visakhapatnam hub covering guest talks, Agentic AI build sprints, and student chapter workshops. Verified institutional names and event dates are added here upon approval.',
    city: 'Visakhapatnam',
    format: 'Labs & tech talks',
    institution: '[Verified college details pending approval]',
    timelineLabel: 'Active Hub · Archive Slot',
    coverImage: 'hero',
    gallery: [
      {
        image: 'hero',
        caption: 'Campus auditorium & technical session overview (representative visual).',
        track: 'Guest Lectures & Tech Talks',
      },
      {
        image: 'ai',
        caption: 'Agentic AI & workflow prototyping session setup (representative visual).',
        track: 'Agentic AI Build Sprints',
      },
      {
        image: 'workshop',
        caption: 'Collaborative student mentoring table (representative visual).',
        track: 'Live Interactive Workshops',
      },
    ],
    highlights: [
      'Hands-on sessions tailored to 2nd–4th year engineering chapters and departments.',
      'Live whiteboarding and guided Q&A replacing passive slide-only guest lectures.',
      'Structured archive slot reserved for approved campus photography and recap notes.',
    ],
    tags: ['Visakhapatnam', 'Chapter events', 'Agentic AI'],
    status: 'Archive slot',
  },
  {
    id: 'cv-02',
    title: 'Hyderabad Hub — Workshops & Hackathons',
    summary:
      'Representative showcase for Hyderabad engineering hub collaborations spanning live system architecture labs, multi-day campus hackathons, and mentor review clinics. Specific college entries are published only once verified.',
    city: 'Hyderabad',
    format: 'Workshops & hackathons',
    institution: '[Verified college details pending approval]',
    timelineLabel: 'Active Hub · Archive Slot',
    coverImage: 'hackathon',
    gallery: [
      {
        image: 'hackathon',
        caption: 'Weekend hackathon team sprint and mentoring pods (representative visual).',
        track: 'Campus Hackathons',
      },
      {
        image: 'campus',
        caption: 'Interactive system architecture whiteboarding lab (representative visual).',
        track: 'System Architecture Labs',
      },
      {
        image: 'analytics',
        caption: 'Data modeling and query tuning desk review (representative visual).',
        track: 'Data & BI Clinics',
      },
    ],
    highlights: [
      'Mid-sprint mentor checkpoints modeled after real engineering design reviews.',
      'Problem statements grounded in modern data, platform, and AI workflows.',
      'Dedicated gallery space ready for verified institutional milestone photos.',
    ],
    tags: ['Hyderabad', 'Hackathons', 'Workshops'],
    status: 'Archive slot',
  },
  {
    id: 'cv-03',
    title: 'Bengaluru Hub — Data & Platform Clinics',
    summary:
      'Representative showcase for Bengaluru hub formats focused on high-scale SQL query optimization, BI storytelling clinics, and distributed systems discussions with verified industry practitioners.',
    city: 'Bengaluru',
    format: 'Data & BI clinics',
    institution: '[Verified college details pending approval]',
    timelineLabel: 'Active Hub · Archive Slot',
    coverImage: 'analytics',
    gallery: [
      {
        image: 'analytics',
        caption: 'High-scale query optimization and analytics clinic (representative visual).',
        track: 'Query Optimization',
      },
      {
        image: 'workshop',
        caption: 'Small-group practitioner feedback roundtable (representative visual).',
        track: 'Industry Panels',
      },
      {
        image: 'ai',
        caption: 'Production AI evaluation & modern stack deep-dive (representative visual).',
        track: 'Modern Tech Stacks',
      },
    ],
    highlights: [
      'Benchmarking real execution plans and indexing trade-offs instead of toy examples.',
      'Actionable takeaways connecting BI metrics to stakeholder storytelling.',
      'Ready to populate with approved Bengaluru campus visit recaps and dates.',
    ],
    tags: ['Bengaluru', 'Data Lab', 'Query Tuning'],
    status: 'Archive slot',
  },
  {
    id: 'cv-04',
    title: 'Multi-Hub Format — System Architecture Labs',
    summary:
      'Format showcase detailing how interactive whiteboarding labs run across all three active hubs—giving cohorts structured experience reasoning through scale, caching, and fault tolerance.',
    city: 'Hyderabad',
    format: 'System architecture labs',
    institution: 'Available across partner campuses',
    timelineLabel: 'Standard Format',
    coverImage: 'campus',
    gallery: [
      {
        image: 'campus',
        caption: 'Whiteboarding trade-offs live with student teams (representative visual).',
        track: 'Distributed Systems',
      },
      {
        image: 'hero',
        caption: 'Cohort briefing and Q&A wrap-up (representative visual).',
        track: 'Guest Lectures',
      },
    ],
    highlights: [
      'Structured 1-day or 2-day interactive agenda designed for 60–180 learners.',
      'Students leave with annotated diagrams and a follow-up reading shelf from the Book Hub.',
    ],
    tags: ['Architecture', 'Whiteboarding', 'Distributed Systems'],
    status: 'Format showcase',
  },
  {
    id: 'cv-05',
    title: 'Multi-Hub Format — Agentic AI Build Sprints',
    summary:
      'Format showcase illustrating guided 2- to 3-day campus sprints where student teams build grounded tool-calling workflows with repeatable evaluation checks.',
    city: 'Visakhapatnam',
    format: 'Agentic AI sprints',
    institution: 'Available across partner campuses',
    timelineLabel: 'Standard Format',
    coverImage: 'ai',
    gallery: [
      {
        image: 'ai',
        caption: 'Hands-on AI systems engineering lab (representative visual).',
        track: 'Agentic AI',
      },
      {
        image: 'hackathon',
        caption: 'Live prototype demo & peer critique round (representative visual).',
        track: 'Demo Showcase',
      },
    ],
    highlights: [
      'Pairs practical tool-calling demos with clean evaluation and error-handling principles.',
      'Bookable as a consecutive multi-day sprint directly inside the Session Planner.',
    ],
    tags: ['Agentic AI', 'Sprints', 'Prototyping'],
    status: 'Format showcase',
  },
  {
    id: 'cv-06',
    title: 'Multi-Hub Format — Faculty & Chapter Alignment',
    summary:
      'Format showcase for curriculum briefings and student-chapter planning sessions connecting faculty leads with practitioners before scheduling a full semester calendar.',
    city: 'Bengaluru',
    format: 'Faculty briefings',
    institution: 'Available online & on-campus',
    timelineLabel: 'Standard Format',
    coverImage: 'workshop',
    gallery: [
      {
        image: 'workshop',
        caption: 'Department and student chapter planning roundtable (representative visual).',
        track: 'Curriculum Alignment',
      },
      {
        image: 'analytics',
        caption: 'Aligning hands-on lab modules with course milestones (representative visual).',
        track: 'Lab Mapping',
      },
    ],
    highlights: [
      'Aligns session depth, prerequisites, and dates with existing lab periods.',
      'Outputs a clear semester engagement outline linking talks, labs, and micro-resources.',
    ],
    tags: ['Faculty', 'Curriculum', 'Planning'],
    status: 'Format showcase',
  },
];
