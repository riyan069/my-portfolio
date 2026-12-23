/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SITE CONTENT — single source of truth.
 *  Every word on the site comes from this file. Edit freely; types keep you safe.
 *
 *  Anything marked `PLACEHOLDER` is waiting for real material from you
 *  (screenshots, metrics, etc.). Search this file for "PLACEHOLDER".
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ── Types ─────────────────────────────────────────────────────────────── */

export type Link = { label: string; href: string };

export type StackLayer = {
  /** Short layer name shown in the hero diagram. */
  name: string;
  /** Technologies at this layer. */
  tech: string;
  /** Mono annotation revealed when the request passes through. Illustrative. */
  trace: string;
};

export type QuickFact = { key: string; value: string };

export type SkillGroup = {
  id: string;
  name: string;
  /** One-line description of the layer. */
  summary: string;
  skills: string[];
};

export type ProjectStatus = "live" | "open-source" | "desktop" | "prototype";

/** Filters above the work grid. A project can belong to several. */
export type WorkArea = "production" | "backend" | "ai" | "systems";

export const workAreas: { id: WorkArea; label: string }[] = [
  { id: "production", label: "Live products" },
  { id: "backend", label: "Backend" },
  { id: "ai", label: "AI & automation" },
  { id: "systems", label: "Distributed & desktop" },
];

export type Project = {
  slug: string;
  name: string;
  /** Optional shorter label for tight spaces (graph on phones). */
  shortName?: string;
  tagline: string;
  role: string;
  status: ProjectStatus;
  statusLabel: string;
  areas: WorkArea[];
  /** Include in the printable CV (the CV stays at two pages). */
  onCv?: boolean;
  stack: string[];
  problem: string;
  approach: string;
  highlights: string[];
  links: Link[];
  /**
   * Device frame for screenshots. Screenshots are discovered automatically
   * from /public/images/projects/<slug>/ (first file alphabetically is the
   * cover). With none there, a designed illustration is shown. PLACEHOLDER
   */
  frame: "browser" | "window" | "terminal";
  /** Text in the frame's address/title bar. */
  frameLabel: string;
  /** Measurable outcomes. Leave empty until you have real numbers. PLACEHOLDER */
  metrics: { label: string; value: string }[];
};

export type TimelineEntry = {
  kind: "work" | "education";
  title: string;
  org: string;
  place?: string;
  period: string;
  points: string[];
};

export type Signatory = { name: string; role: string };

export type Certification = {
  /** URL segment: /certifications/<slug>. Must match the asset names from scripts/certificates.py. */
  slug: string;
  /** Short display title. */
  title: string;
  /** The event, exactly as printed on the certificate. */
  event: string;
  /** What the certificate itself is: printed title (+ seal). */
  certificate: string;
  /** The award line printed on the certificate (verbatim recognition). */
  recognition: string;
  /** Your own result in the event, beyond what the certificate states (optional). */
  result?: string;
  /** The sentence printed on the certificate. */
  statement: string;
  issuer: string;
  organizers: string[];
  /** Date as printed (an exact date only when the certificate gives one). */
  date: string;
  /** ISO date or month, for structured data. */
  dateISO: string;
  kind: "Programming contest" | "Datathon";
  summary: string;
  details: string[];
  skills: string[];
  signatories: Signatory[];
};

export type Principle = {
  id: string;
  title: string;
  /** Mono "config-style" line shown on the card. */
  signature: string;
  body: string;
  tags: string[];
  link?: Link;
};

/* ── Identity ──────────────────────────────────────────────────────────── */

export const person = {
  name: "G.M. Shahariyar Riyan",
  shortName: "Riyan",
  handle: "riyan",
  title: "Software Engineer",
  subtitle: "Java Backend & Full-Stack Developer",
  location: "Dhaka, Bangladesh",
  email: "gmshahariyarriyan69@gmail.com",
  languages: ["Bangla", "English"],
  /** Your CV lives at /public/cv.pdf. */
  resume: "/cv.pdf",
  valueProp:
    "I design, build and run full-stack products, from the security filter chain to the server underneath, and connect them safely to AI.",
  social: {
    linkedin: "https://www.linkedin.com/in/shahariyar-riyan-3891bb452",
    github: "https://github.com/riyan069",
  },
} as const;

/**
 * Canonical URL: the live domain (https://gmriyan.me). NEXT_PUBLIC_SITE_URL
 * overrides it; on Vercel the production URL is detected automatically.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://gmriyan.me")
).replace(/\/$/, "");

export const seo = {
  title: `${person.name} — Software Engineer, Java Backend & Full-Stack`,
  description:
    "Software Engineer Intern and CSE student at Daffodil International University. Java, Spring Boot, React, PostgreSQL and MCP integrations. Founder of DIU Notes and creator of FixScope and Folio.",
  keywords: [
    "G.M. Shahariyar Riyan",
    "Software Engineer",
    "Java Backend Developer",
    "Spring Boot",
    "Full-Stack Developer",
    "React",
    "Dhaka",
    "Daffodil International University",
    "DIU Notes",
    "FixScope",
    "Folio",
    "Model Context Protocol",
    "MCP server",
  ],
};

/**
 * Availability, matching the public GitHub profile. It shows on the hero card
 * and in Contact. Set `open: false` when you stop looking.
 */
export const availability = {
  open: true,
  label: "Open to opportunities",
};

/* ── Hero: the "200 OK · profile" response card ────────────────────────── */

export const profileCard = {
  status: "200 OK",
  type: "profile",
  /** Factual, non-redundant caption (the current role lives in About + Journey). */
  caption: "Dhaka, BD · DIU CSE '28",
  tags: ["Java", "Spring Boot", "React", "PostgreSQL", "MCP"],
  alt: "Portrait of G.M. Shahariyar Riyan",
};

/* ── Hero band: the request lifecycle, given room to breathe ───────────── */

export const heroBand = {
  eyebrow: "The request",
  heading: "Seven layers. One request.",
  body: "Follow a request through the stack I design, secure and operate — the same path a page on DIU Notes takes, from the browser to the database and back.",
};

/* ── Navigation (order = scroll order = request "hops") ────────────────── */

export const sections = [
  { id: "top", label: "Request", path: "/" },
  { id: "about", label: "About", path: "/about" },
  { id: "proof", label: "In production", path: "/proof" },
  { id: "skills", label: "Stack", path: "/stack" },
  { id: "projects", label: "Work", path: "/work" },
  { id: "api", label: "API", path: "/api" },
  { id: "journey", label: "Journey", path: "/journey" },
  { id: "certifications", label: "Certifications", path: "/certifications" },
  { id: "approach", label: "Approach", path: "/approach" },
  { id: "cv", label: "CV", path: "/cv" },
  { id: "contact", label: "Contact", path: "/contact" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

/* ── Hero: the request lifecycle (signature diagram) ───────────────────── */

export const requestLine = "GET /api/notes?course=CSE&page=2";

export const stackLayers: StackLayer[] = [
  { name: "Client", tech: "React · Vite", trace: "fetch(request) → Authorization: Bearer ···" },
  { name: "Edge", tech: "Cloudflare · DNS · HTTPS", trace: "TLS terminated · proxied to origin" },
  { name: "Security", tech: "Spring Security", trace: "JwtAuthFilter → ROLE_USER ✓" },
  { name: "Controller", tech: "Spring MVC · REST", trace: "@GetMapping → validated params" },
  { name: "Service", tech: "Business logic", trace: "@Transactional(readOnly = true)" },
  { name: "Persistence", tech: "Spring Data JPA · Hibernate", trace: "Page<Note> findByCourse(…)" },
  { name: "Database", tech: "MySQL · PostgreSQL", trace: "SELECT … LIMIT 20 OFFSET 20" },
];

export const responseLine = "200 OK · application/json";

/* ── About ─────────────────────────────────────────────────────────────── */

export const about = {
  heading: "I like systems that hold up when real people use them.",
  paragraphs: [
    "I'm a Software Engineer Intern and CSE student at Daffodil International University, focused on Java backend engineering and full-stack development.",
    "I founded DIU Notes, which has reached more than 6,400 students. I designed it, I ship its releases, and I keep its server running.",
    "Since then I've built FixScope, a multi-tenant platform for repair businesses, and Folio, a portfolio builder for students. Lately I've been working on MCP servers: giving AI assistants real tools, with real permission checks.",
  ],
  facts: [
    { key: "location", value: "Dhaka, Bangladesh" },
    { key: "education", value: "B.Sc. CSE · DIU · class of '28" },
    { key: "now", value: "Software Engineer Intern at CSE-Tech, since Aug 2026" },
    { key: "languages", value: "Bangla, English" },
    { key: "founder", value: "DIU Notes (diunotes.com)" },
    { key: "focus", value: "Java backend · full-stack · MCP" },
    { key: "open_to", value: "Full-time, internships, freelance" },
  ] satisfies QuickFact[],
};

/** Headline figures. Real numbers only; each has a source. */
export const impact: { value: string; label: string }[] = [
  { value: "6,400+", label: "students reached by DIU Notes" }, // counter on diunotes.com, 2026-12-23
  { value: "4", label: "products running in public today" }, // DIU Notes, FixScope, Folio, Trend Engine
  { value: "800+", label: "automated tests in FixScope" }, // work log: 424 + 124 + 259
  { value: "220+", label: "Codeforces solutions in my public repo" }, // riyan069/CF-Problems
];

/* ── Proof: DIU Notes in production ────────────────────────────────────── */

export const proof = {
  eyebrow: "In production",
  heading: "DIU Notes is live, and I run it.",
  intro:
    "A notes-sharing platform for Daffodil International University that I designed, built and deployed on my own — and keep running in production.",
  url: "https://diunotes.com",
  host: "diunotes.com",
  stagedHeading: "Built end to end.",
  stagedHeadingMuted: "Operated in production.",
  stagedNote: "Not a demo: a public product on a server I run, and the unglamorous work of keeping it healthy.",
  labels: { does: "What it does", built: "What I built", operate: "What I operate" },
  whatItDoes: [
    "Course-organized notes with search, filtering and pagination",
    "Student profiles and saved resources",
    "Content moderation and admin operations",
    "Secure PDF upload, delivery, compression and watermarking",
  ],
  whatIBuilt: [
    "Spring Boot REST APIs with DTOs, JWT auth and role-based authorization",
    "Email verification, password recovery and access control",
    "PDF compression and watermarking that preserve contributor attribution",
    "Partner-platform content exchange with API credentials, inbound/outbound sync, remote preview and download",
  ],
  whatIOperate: [
    { label: "Ubuntu VPS", detail: "provisioned and maintained" },
    { label: "systemd", detail: "service lifecycle" },
    { label: "MySQL", detail: "production database" },
    { label: "Cloudflare · DNS", detail: "edge and domains" },
    { label: "HTTPS", detail: "TLS end to end" },
    { label: "Debugging", detail: "API testing in production" },
  ],
  stack: [
    "Java",
    "Spring Boot",
    "Spring Security",
    "Spring Data JPA",
    "Hibernate",
    "MySQL",
    "React",
    "Vite",
    "Maven",
    "Ubuntu VPS",
    "Cloudflare",
  ],
};

/* ── Skills ────────────────────────────────────────────────────────────── */

export const skillGroups: SkillGroup[] = [
  {
    id: "languages",
    name: "Languages",
    summary: "What I think in.",
    skills: ["Java (17, 21)", "JavaScript (ES6+)", "Python", "C++", "Bash"],
  },
  {
    id: "backend",
    name: "Backend",
    summary: "Where most of my work lives.",
    skills: [
      "Spring Boot",
      "Spring MVC",
      "Spring Security",
      "Spring Data JPA",
      "Hibernate",
      "RESTful APIs",
      "JDBC",
      "Maven",
      "Lombok",
      "Spring Cloud Gateway",
      "RabbitMQ",
      "Laravel",
    ],
  },
  {
    id: "frontend",
    name: "Frontend",
    summary: "The surface people actually touch.",
    skills: ["React.js", "Vite", "JSX", "HTML5", "CSS3", "Bootstrap", "Responsive UI"],
  },
  {
    id: "data",
    name: "Databases",
    summary: "Schemas designed to last.",
    skills: ["PostgreSQL", "MySQL", "H2", "Relational DB Design", "Flyway Migrations", "HikariCP"],
  },
  {
    id: "security",
    name: "Auth & Security",
    summary: "Who can do what — enforced, not hoped.",
    skills: [
      "JWT",
      "Server-Side Sessions",
      "BCrypt",
      "HttpOnly Cookies",
      "CSRF Protection",
      "RBAC",
      "Granular Permissions",
      "Multi-Tenant Security",
      "API-Key Authentication",
    ],
  },
  {
    id: "testing",
    name: "Testing & CI/CD",
    summary: "Proof that it works, every time.",
    skills: [
      "JUnit 5",
      "Mockito",
      "Unit Testing",
      "Integration Testing",
      "API Testing",
      "Frontend Testing",
      "Regression Testing",
      "GitHub Actions",
    ],
  },
  {
    id: "practice",
    name: "Engineering",
    summary: "How the pieces fit together.",
    skills: [
      "OOP",
      "Data Structures & Algorithms",
      "MVC",
      "DAO",
      "Clean Code",
      "System Design",
      "Workflow Design",
      "Audit Logging",
    ],
  },
  {
    id: "deploy",
    name: "Deployment",
    summary: "Shipping it, and keeping it up.",
    skills: ["Ubuntu VPS", "systemd", "Docker", "Nginx", "Cloudflare", "DNS", "HTTPS"],
  },
  {
    id: "ai",
    name: "AI & Integrations",
    summary: "Giving models tools, and limits.",
    skills: ["Model Context Protocol", "Gemini API", "Pydantic", "PyTorch"],
  },
];

/* ── Projects (order matters) ──────────────────────────────────────────── */

export const projects: Project[] = [
  {
    slug: "diu-notes",
    name: "DIU Notes",
    tagline: "University notes-sharing platform, live in production.",
    role: "Founder & Developer",
    status: "live",
    statusLabel: "Live",
    areas: ["production", "backend"],
    onCv: true,
    frame: "browser",
    frameLabel: "diunotes.com",
    stack: [
      "Java",
      "Spring Boot",
      "Spring Security",
      "Spring Data JPA",
      "Hibernate",
      "MySQL",
      "React",
      "Vite",
      "Maven",
      "Ubuntu VPS",
      "Cloudflare",
    ],
    problem:
      "Students at Daffodil International University needed one dependable place to share and find course notes — organized by course, searchable, and safe for contributors.",
    approach:
      "I independently designed, built and deployed the whole platform: a Spring Boot REST backend secured with JWT and role-based authorization, a React + Vite frontend, and a production setup on an Ubuntu VPS behind Cloudflare.",
    highlights: [
      "Course-organized notes with search, filtering, pagination, profiles, saved resources and content moderation",
      "Spring Boot REST APIs with DTOs, JWT authentication and role-based authorization for user, content and admin operations",
      "Email verification, password recovery, access control, and secure PDF upload and delivery",
      "PDF compression and watermarking to optimize storage and preserve contributor attribution",
      "Partner-platform content exchange with API credentials, inbound/outbound sync, remote PDF preview and download",
      "Deployed and maintained on an Ubuntu VPS (systemd, MySQL, Cloudflare, DNS, HTTPS) with API testing and production debugging",
    ],
    links: [{ label: "Visit diunotes.com", href: "https://diunotes.com" }],
    // read from the counters on diunotes.com on 2026-12-23
    metrics: [
      { label: "students reached", value: "6,400+" },
      { label: "notes available", value: "119" },
      { label: "paid promotion", value: "0" },
    ],
  },
  {
    slug: "fixscope",
    name: "FixScope",
    tagline: "Multi-tenant workspace for device-repair businesses.",
    role: "Creator & Developer",
    status: "live",
    statusLabel: "Live demo",
    areas: ["production", "backend", "ai"],
    onCv: true,
    frame: "browser",
    frameLabel: "fixscope.pages.dev",
    stack: [
      "Java",
      "Spring Boot",
      "Spring Security",
      "Spring Data JPA",
      "PostgreSQL",
      "Flyway Migrations",
      "React",
      "Vite",
      "Model Context Protocol",
      "Gemini API",
      "Docker",
      "GitHub Actions",
      "Cloudflare",
    ],
    problem:
      "A repair shop juggles customers, devices, technicians, parts and payments, often on paper. Records get lost between the counter and the workbench, and the customer never knows what is happening.",
    approach:
      "One repair record that travels from intake to handover, inside a multi-tenant system design: organizations own shops, shops own staff, and every query is scoped to its tenant. Spring Boot and PostgreSQL enforce the rules; React gives each role its own workspace.",
    highlights: [
      "Full repair workflow: intake, diagnosis, customer approval, parts and stock, quality check, invoice, payment and handover",
      "Custom roles with granular permissions and multi-tenant isolation, checked on the server for every request",
      "JWT access tokens with rotating refresh families, CSRF protection and privileged audit logging",
      "An in-app assistant built on MCP tools: it sees only what the signed-in user may do, and every change needs a confirm click",
      "Fully bilingual interface in Bangla and English, down to digits and device names",
      "Unit testing plus integration testing on a real PostgreSQL database, run by GitHub Actions on every push",
      "Versioned Docker images with scripted deploy and rollback",
    ],
    links: [{ label: "Open the live demo", href: "https://fixscope.pages.dev" }],
    // test counts from the repo's work log (424 frontend, 124 unit, 259 PostgreSQL integration)
    metrics: [
      { label: "automated tests", value: "800+" },
      { label: "roles, each with its own workspace", value: "6" },
      { label: "languages", value: "2" },
    ],
  },
  {
    slug: "folio",
    name: "Folio",
    tagline: "One shareable link for a student's best work, live and free.",
    role: "Creator & Developer",
    status: "live",
    statusLabel: "Live",
    areas: ["production", "backend"],
    onCv: true,
    frame: "browser",
    frameLabel: "folio.gmriyan.me",
    stack: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "Hibernate", "MySQL", "React", "JWT", "Maven"],
    problem:
      "A student's projects, skills and campus work rarely fit on a CV, and a page anyone can generate proves nothing. Students needed one link that shows the work and gives readers a reason to trust it.",
    approach:
      "A Spring Boot backend with JWT authentication, BCrypt password hashing and endpoint-level authorization, plus a React client where students build, theme and publish a portfolio. Trust is part of the product: verified email badges and endorsements from other verified students.",
    highlights: [
      "Portfolios stay private until published, and the owner chooses every detail that is public",
      "22 switchable looks in eight colours, previewed live on a real portfolio before choosing",
      "Verified-student badge, granted only after the owner proves they hold the email address",
      "Skill endorsements from verified accounts only: once per person per skill, never for yourself",
      "Privacy-friendly view statistics with no cookies and no visitor identification",
      "REST APIs with JWT authentication, BCrypt hashing and endpoint-level authorization",
      "Image upload and retrieval with multipart handling and UUID-based filenames",
    ],
    links: [{ label: "Visit Folio", href: "https://folio.gmriyan.me" }],
    metrics: [
      { label: "portfolio looks", value: "22" },
      { label: "colour themes", value: "8" },
      { label: "cookies used for stats", value: "0" },
    ],
  },
  {
    slug: "crm-mcp-server",
    name: "CRM MCP Server",
    shortName: "CRM MCP",
    tagline: "Lets an AI assistant run a small CRM through typed, safe tools.",
    role: "Open source",
    status: "open-source",
    statusLabel: "Open source",
    areas: ["backend", "ai"],
    onCv: true,
    frame: "terminal",
    frameLabel: "claude mcp add crm --transport http",
    stack: ["Python", "Model Context Protocol", "Pydantic", "SQLite", "pytest", "Docker", "Render"],
    problem:
      "AI assistants are only useful to a business when they can reach its data, and only safe when that reach is narrow, validated and authenticated.",
    approach:
      "A compact Model Context Protocol server that exposes contacts, deals, notes and tasks as typed tools. It runs locally over stdio or remotely over Streamable HTTP, and refuses to start over HTTP without a token.",
    highlights: [
      "Eight tools, one resource and one prompt covering contacts, deals, notes and follow-ups",
      "Strict Pydantic validation, parameterized SQL, capped results and clear error messages",
      "Bearer-token authentication on the HTTP transport, with an open health check",
      "Tests for the database, the tools and HTTP authentication",
      "Non-root Docker image with a health check, and a one-click Render blueprint",
    ],
    links: [{ label: "Source on GitHub", href: "https://github.com/riyan069/crm-mcp-server" }],
    metrics: [
      { label: "typed tools", value: "8" },
      { label: "transports: stdio and HTTP", value: "2" },
    ],
  },
  {
    slug: "mini-shop",
    name: "Mini Shop Microservices",
    shortName: "Mini Shop",
    tagline: "Event-driven ordering across four Spring Boot services.",
    role: "Open source",
    status: "open-source",
    statusLabel: "Open source",
    areas: ["backend", "systems"],
    onCv: true,
    frame: "terminal",
    frameLabel: "docker compose up",
    stack: ["Java", "Spring Boot", "Spring Cloud Gateway", "RabbitMQ", "PostgreSQL", "Nginx", "Docker"],
    problem:
      "Placing an order touches products, payments and notifications. Chain them together synchronously and one slow service takes down the checkout.",
    approach:
      "Four small services behind Nginx and an API gateway. The order service checks the product over REST, then publishes an event; payment and notification react through RabbitMQ in their own time.",
    highlights: [
      "Product, order, payment and notification services behind Spring Cloud Gateway and Nginx",
      "Event flow on a RabbitMQ topic exchange: order.created, then payment.completed",
      "A database per service, so no service reads another's tables",
      "Clear failures: an unknown product returns 404, an unreachable product service returns 503",
      "One docker compose file starts everything in health-checked order",
    ],
    links: [{ label: "Source on GitHub", href: "https://github.com/riyan069/mini-shop_with_microservices" }],
    metrics: [
      { label: "independent services", value: "4" },
      { label: "command to start it all", value: "1" },
    ],
  },
  {
    slug: "trend-engine",
    name: "Trend Engine",
    tagline: "An autonomous pipeline that researches, makes and publishes Bangla videos.",
    role: "Open source",
    status: "live",
    statusLabel: "Running",
    areas: ["ai", "production"],
    frame: "terminal",
    frameLabel: "engine/main.py — cycle",
    stack: ["Python", "Gemini API", "GitHub Actions", "FFmpeg", "YouTube Data API", "Cloudflare Workers AI"],
    problem:
      "Running a video channel means finding a topic, checking facts, writing, narrating, editing and publishing, every day. I wanted to see how much of that one free cloud pipeline could do.",
    approach:
      "A Python engine on GitHub Actions runs in cycles: it ranks trends, writes a script from recent news, narrates and renders the video, publishes it, then learns from how it performed. A web dashboard controls it.",
    highlights: [
      "Ranks topics from Google Trends, YouTube trending and real search suggestions",
      "Writes and narrates original Bangla scripts, with fallbacks when a provider fails",
      "Renders captions, fact cards and thumbnails with FFmpeg",
      "Schedules around API quotas and checks each video before upload",
      "Feeds views, watch time and comments back into the next choice of topic",
    ],
    links: [{ label: "Source on GitHub", href: "https://github.com/riyan069/trend-engine" }],
    metrics: [
      { label: "monthly infrastructure cost", value: "$0" },
      { label: "servers to maintain", value: "0" },
    ],
  },
  {
    slug: "proyojon",
    name: "Proyojon",
    tagline: "Desktop retail suite: storefront and admin console.",
    role: "Team lead · backend owner",
    status: "desktop",
    statusLabel: "Desktop",
    areas: ["systems"],
    onCv: true,
    frame: "window",
    frameLabel: "Proyojon - Super Shop",
    stack: ["Java", "Java Swing", "FlatLaf", "H2", "JDBC", "Maven"],
    problem:
      "A super shop needs separate, reliable workflows for customers and administrators — from signing in to managing products and checking out.",
    approach:
      "It began as a five-person Software Engineering course project that I led, owning the backend. Version 2 is a ground-up rebuild: layered OOP code where views never touch JDBC, one repository class that owns every query, and an embedded H2 database that sets itself up on first launch.",
    highlights: [
      "Atomic checkout: stock is decremented, the order written and the cart emptied in one transaction, or everything rolls back",
      "Salted PBKDF2-HMAC-SHA256 password hashing, role-based access and fully parameterized SQL",
      "Analytics dashboard with animated counters and charts, hand-drawn in Java2D with no chart library",
      "Storefront with live search, category filters, a slide-in cart, coupons and order tracking",
      "Admin console for products, orders and customers, with validation and CSV export",
      "A small animation engine and a runtime dark / light theme switch",
    ],
    links: [
      {
        label: "Source on GitHub",
        href: "https://github.com/riyan069/Project--SuperShop-Management",
      },
    ],
    metrics: [
      { label: "person team, led by me", value: "5" },
      { label: "installs needed for the database", value: "0" },
    ],
  },
  {
    slug: "distributed-computing",
    name: "Distributed Computing Prototype",
    shortName: "Distributed Computing",
    tagline: "Master–worker computation across two machines.",
    role: "Prototype",
    status: "prototype",
    statusLabel: "Prototype",
    areas: ["systems"],
    frame: "terminal",
    frameLabel: "master@node-1: ~/compute",
    stack: ["Python", "TCP Sockets", "Dask", "Virtualized environments"],
    problem:
      "Explore how a large numeric workload can be split across machines, computed in parallel and combined correctly.",
    approach:
      "A two-computer master–worker prototype: the master distributes numeric work over TCP sockets, workers return partial results, and the master combines the output.",
    highlights: [
      "Master–worker architecture across two computers over TCP sockets",
      "Distributes numeric computation, processes partial results and combines output",
      "Tested over an integer range of 1 to 1,000,000,000",
      "Run in virtualized environments; explored Dask for distributed execution",
    ],
    links: [],
    metrics: [],
  },
];

/* ── Experience & education ────────────────────────────────────────────── */

export const timeline: TimelineEntry[] = [
  {
    kind: "work",
    title: "Software Engineer Intern",
    org: "CSE-Tech",
    period: "Aug 2026 — Present",
    points: [
      "Contribute to the design and development of full-stack applications, turning business requirements into technical specs and working components",
      "Work across frontend, backend services, REST APIs and relational database integrations",
      "Assist with system architecture, database modeling, workflows and technical design documents",
      "Take part in debugging, testing, deployment configuration and quality improvements across the full lifecycle",
    ],
  },
  {
    kind: "education",
    title: "B.Sc. in Computer Science and Engineering",
    org: "Daffodil International University",
    place: "Dhaka",
    period: "Expected 2028",
    points: [
      "Coursework: Data Structures & Algorithms, OOP, Database Management Systems, Operating Systems, Computer Networks, Software Engineering, Compiler Design, Theory of Computation, Machine Learning",
    ],
  },
  {
    kind: "education",
    title: "HSC (Science)",
    org: "Ispahani Public School and College",
    place: "Cumilla",
    period: "2023",
    points: ["GPA 5.00 / 5.00"],
  },
  {
    kind: "education",
    title: "SSC (Science)",
    org: "Government Laboratory High School",
    place: "Cumilla",
    period: "2021",
    points: ["GPA 5.00 / 5.00"],
  },
];

/* ── Certifications (newest first; details match each certificate PDF) ── */

const NOORI: Signatory = { name: "Prof. Dr. Sheak Rashed Haider Noori", role: "Professor & Head, Dept. of CSE, DIU" };
const MOJUMDAR: Signatory = {
  name: "Mayen Uddin Mojumdar",
  role: "Assistant Professor, Dept. of CSE, DIU · Convenor, DIU CPC",
};
const HASAN: Signatory = { name: "Mehadi Hasan", role: "Lecturer, Dept. of CSE, DIU · Convenor, DIU ACM" };
const DIU_ORGANIZERS = [
  "Daffodil International University",
  "Department of CSE, DIU",
  "DIU Computer & Programming Club (DIU CPC)",
];

export const certifications: Certification[] = [
  {
    slug: "datathon-ai-dev-fest-2026",
    title: "Datathon — AI Dev Fest 2026",
    event: "Datathon at AI Dev Fest 2026",
    certificate: "Certificate of Appreciation · Certificate of Achievement seal",
    recognition: "Awarded for participation",
    statement:
      "Awarded for participation in the Datathon at AI Dev Fest 2026, organized by DIU CPC under the Department of CSE, Daffodil International University, held on October 6, 2026.",
    issuer: "DIU CPC · Department of CSE, Daffodil International University",
    organizers: DIU_ORGANIZERS,
    date: "October 6, 2026",
    dateISO: "2026-10-06",
    kind: "Datathon",
    summary:
      "A machine-learning competition at DIU AI Dev Fest 2026. I built a brain CT scan classification model with PyTorch and EfficientNet.",
    details: [
      "Built a brain CT scan image-classification model using PyTorch and an EfficientNet backbone.",
      "Worked through the full loop under contest time: data preparation, training and model evaluation.",
      "Strengthened practical deep-learning skills in transfer learning and model evaluation.",
    ],
    skills: ["PyTorch", "EfficientNet", "Machine Learning", "Image Classification", "Python"],
    signatories: [
      NOORI,
      MOJUMDAR,
      { name: "Mr. Md. Sadekur Rahman", role: "Assistant Professor, Dept. of CSE, DIU · Judging Director, Datathon" },
    ],
  },
  {
    slug: "unlock-the-algorithm-summer-2025",
    title: "Unlock the Algorithm — Summer 2025",
    event: "Unlock the Algorithm Programming Contest, Summer 2025",
    certificate: "Certificate of Appreciation",
    recognition: "2025 Participation Award",
    result: "Finalist",
    statement: "Has successfully participated in Unlock the Algorithm Programming Contest, Summer 2025.",
    issuer: "DIU CPC · Department of CSE, Daffodil International University",
    organizers: DIU_ORGANIZERS,
    date: "Summer 2025",
    dateISO: "2025-06",
    kind: "Programming contest",
    summary: "An algorithmic problem-solving contest by DIU CPC. I qualified for the final round as a finalist.",
    details: [
      "Competed in an algorithmic programming contest organized by DIU CPC under the Department of CSE.",
      "Qualified for the final round as a finalist.",
      "Sharpened algorithms, data structures and solving problems under time pressure.",
    ],
    skills: ["Algorithms", "Data Structures", "Competitive Programming", "Problem Solving"],
    signatories: [NOORI, MOJUMDAR, HASAN],
  },
  {
    slug: "take-off-fall-2024",
    title: "Take-Off Programming Contest — Fall 2024",
    event: "Take-Off Programming Contest Fall 2024",
    certificate: "Certificate of Appreciation",
    recognition: "2024 Participation Award",
    result: "Finalist · among the highest solvers in the preliminary round",
    statement: "Has successfully participated in the Take-Off Programming Contest Fall 2024.",
    issuer: "DIU CPC · Department of CSE, Daffodil International University",
    organizers: DIU_ORGANIZERS,
    date: "Fall 2024",
    dateISO: "2024-10",
    kind: "Programming contest",
    summary:
      "An algorithmic problem-solving contest by DIU CPC. I was among the highest solvers in the preliminary round and advanced to the finals.",
    details: [
      "Competed in an algorithmic programming contest organized by DIU CPC under the Department of CSE.",
      "Ranked among the highest solvers in the preliminary round and advanced to the final round.",
      "Strengthened data structures, algorithms and solving problems under time pressure.",
    ],
    skills: ["Algorithms", "Data Structures", "Competitive Programming", "Problem Solving"],
    signatories: [
      { name: "Prof. Dr. Syed Akhter Hossain", role: "Dean, FSIT · Professor, Dept. of CSE, DIU" },
      NOORI,
      { name: "Mohammad Jehangir Alam", role: "Assistant Professor, Dept. of CSE, DIU · Convenor, DIU CPC" },
      HASAN,
    ],
  },
];

export const certificationsSection = {
  heading: "Certified, on the record.",
  intro:
    "Contests and competitions I've taken part in, each backed by the original certificate. Open one for the full details and a link you can share.",
  privacyNote: "Student ID blurred for privacy.",
};

/* ── Engineering approach ──────────────────────────────────────────────── */

export const principles: Principle[] = [
  {
    id: "testing",
    title: "Tested, not hoped",
    signature: "mvn verify  →  unit · integration · API · regression",
    body: "I write tests at the level the risk lives: JUnit 5 and Mockito for units, integration and API tests for contracts, frontend and regression checks before shipping. FixScope runs more than 800 of them, including against a real PostgreSQL database, on GitHub Actions.",
    tags: ["JUnit 5", "Mockito", "GitHub Actions"],
  },
  {
    id: "security",
    title: "Secure by default",
    signature: "authenticated() && hasRole(…) && ownsTenant(…)",
    body: "Authorization is designed in, not bolted on: JWT or server-side sessions, BCrypt, HttpOnly cookies, CSRF protection, RBAC with granular permissions, multi-tenant isolation and API-key authentication.",
    tags: ["JWT", "RBAC", "Multi-tenant", "CSRF"],
  },
  {
    id: "deployment",
    title: "I ship and operate",
    signature: "systemctl status diunotes  ●  active (running)",
    body: "I deploy what I build. DIU Notes runs on an Ubuntu VPS I maintain — systemd services, MySQL, Cloudflare, DNS and HTTPS — so I debug real production issues, not just local ones.",
    tags: ["Ubuntu", "systemd", "Cloudflare", "HTTPS"],
  },
  {
    id: "ai",
    title: "AI-assisted, human-verified",
    signature: "generate → review → test → verify",
    body: "I use AI for development, code review, debugging, test generation and refactoring — and treat every AI-generated solution as a draft I validate before it ships.",
    tags: ["Code review", "Test generation", "Validation"],
  },
  {
    id: "problem-solving",
    title: "Problem solving as practice",
    signature: "while (true) { solve(); learn(); }",
    body: "Competitive programming and regular algorithm practice keep my fundamentals sharp — data structures, complexity and clean reasoning under constraints.",
    tags: ["Competitive programming", "DSA"],
    link: { label: "CF-Problems on GitHub", href: "https://github.com/riyan069/CF-Problems" },
  },
];

/* ── Contact ───────────────────────────────────────────────────────────── */

export const contact = {
  status: "200 OK",
  heading: "Let's build something that holds up.",
  body: "Have a role, a project or a question? The fastest way to reach me is email — I read everything.",
  /** Shown instead of `body` when availability.open is true. */
  bodyOpen:
    "I'm open to full-time roles and internships in backend or full-stack engineering, and I take on freelance work: web platforms, REST APIs and MCP integrations. Email is the fastest way to reach me.",
  formIntro: "Or send a message from here.",
};

/* ── Section headings & small copy ─────────────────────────────────────── */

export const sectionCopy = {
  skills: {
    heading: "A stack I can reason about, layer by layer.",
    intro: "Pick a layer to see what I use there — and where it shows up in my work.",
    usedIn: "Shows up in",
    notInProjects: "Used across coursework, practice and internship work.",
  },
  projects: {
    heading: "Selected work, from shipped to explored.",
    intro:
      "Live products first, then open source and experiments. Open one for a quick look, or read the full case study.",
    open: "Quick look",
    all: "All work",
    full: "Read the full case study",
  },
  api: {
    heading: "This portfolio really answers.",
    intro:
      "I build APIs, so my portfolio has one. These are live requests to this site. Pick one, or type your own path.",
  },
  journey: {
    heading: "Where I've been learning and building.",
  },
  approach: {
    heading: "How I engineer.",
    intro: "The habits behind the work — the parts that don't show up in a screenshot.",
  },
  footer: {
    note: "Designed and built by me. Next.js, TypeScript and GSAP, running on Cloudflare Workers.",
  },
} as const;

/* ── CV (/cv/print — printable, brand-matching; also exported to /public/cv.pdf) ── */

export const resume = {
  summary:
    "Software Engineer Intern and CSE student at Daffodil International University, focused on Java backend engineering and full-stack development. Builds database-driven applications with Java, Spring Boot, React, PostgreSQL and MySQL, with hands-on experience in REST APIs, authentication and authorization, multi-tenant architecture, automated testing, Linux deployment and MCP integrations for AI assistants. Founder of DIU Notes, a live platform that has reached more than 6,400 students.",
  additional: [
    {
      label: "Problem solving",
      text: "Competitive programming and algorithm practice",
      href: "https://github.com/riyan069/CF-Problems",
    },
    {
      label: "AI-assisted engineering",
      text: "AI-assisted development, code review, debugging, test generation, refactoring, and validation of AI-generated solutions",
    },
  ],
};

/* ── CV section (the PDF viewer) ───────────────────────────────────── */

export const resumeSection = {
  heading: "My CV, in full.",
  intro: "Rendered right here: scroll through every page, zoom in, follow the links, or download the PDF.",
};
