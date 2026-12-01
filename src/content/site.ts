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

export type ProjectStatus = "live" | "personal" | "desktop" | "prototype";

export type Project = {
  slug: string;
  name: string;
  /** Optional shorter label for tight spaces (graph on phones). */
  shortName?: string;
  tagline: string;
  role: string;
  status: ProjectStatus;
  statusLabel: string;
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
  /** Your CV lives at /public/resume.pdf. */
  resume: "/resume.pdf",
  valueProp:
    "I design, build and operate full-stack products — from the security filter chain to the server they run on.",
  social: {
    linkedin: "https://www.linkedin.com/in/shahariyar-riyan-3891bb452",
    github: "https://github.com/riyan069",
  },
} as const;

/**
 * Canonical URL. On Vercel this is detected automatically; set
 * NEXT_PUBLIC_SITE_URL once you connect a custom domain.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const seo = {
  title: `${person.name} — Software Engineer, Java Backend & Full-Stack`,
  description:
    "Software Engineer Intern and CSE student at Daffodil International University. Java, Spring Boot, React, PostgreSQL and MySQL. Founder of DIU Notes, a live university resource platform.",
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
  ],
};

/**
 * Availability. PLACEHOLDER — set `open: true` only once you confirm you are
 * actively open to opportunities; it then shows on the hero card and contact.
 */
export const availability = {
  open: false,
  label: "Open to opportunities",
};

/* ── Hero: the "200 OK · profile" response card ────────────────────────── */

export const profileCard = {
  status: "200 OK",
  type: "profile",
  /** Factual, non-redundant caption (the current role lives in About + Journey). */
  caption: "Dhaka, BD · DIU CSE '28",
  tags: ["Java", "Spring Boot", "React", "MySQL"],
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
  { id: "journey", label: "Journey", path: "/journey" },
  { id: "approach", label: "Approach", path: "/approach" },
  { id: "resume", label: "Resume", path: "/resume" },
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
    "I build database-driven applications with Java, Spring Boot, React, PostgreSQL and MySQL — REST APIs, authentication and authorization, multi-tenant architecture, database design, automated testing and Linux deployment.",
    "I founded DIU Notes, a live university resource platform I built, deploy and operate myself.",
  ],
  facts: [
    { key: "location", value: "Dhaka, Bangladesh" },
    { key: "education", value: "B.Sc. CSE · DIU · class of '28" },
    { key: "now", value: "Software Engineer Intern at CSE-Tech, since Aug 2026" },
    { key: "languages", value: "Bangla, English" },
    { key: "founder", value: "DIU Notes (diunotes.com)" },
    { key: "focus", value: "Java backend · full-stack" },
  ] satisfies QuickFact[],
};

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
    skills: ["Ubuntu VPS", "systemd", "Cloudflare", "DNS", "HTTPS"],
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
    metrics: [], // PLACEHOLDER — e.g. registered users, notes uploaded (real numbers only)
  },
  {
    slug: "diu-folio",
    name: "DIU Folio",
    tagline: "Student portfolio management platform.",
    role: "Personal project",
    status: "personal",
    statusLabel: "Personal",
    frame: "browser",
    frameLabel: "DIU Folio",
    stack: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "Hibernate", "MySQL", "React", "JWT", "Maven"],
    problem:
      "Students need a simple way to showcase their academic projects, skills, achievements and profiles in one place.",
    approach:
      "A Spring Boot backend with JWT authentication, BCrypt password hashing and endpoint-level authorization, plus React interfaces for managing and presenting portfolio content.",
    highlights: [
      "Platform for students to showcase academic projects, skills, achievements and profiles",
      "REST APIs with JWT authentication, BCrypt hashing and endpoint-level authorization",
      "Image upload and retrieval with multipart handling and UUID-based filenames",
      "React interfaces for profile and portfolio management",
    ],
    links: [],
    metrics: [],
  },
  {
    slug: "proyojon",
    name: "Proyojon",
    tagline: "Super shop management system for the desktop.",
    role: "Desktop application",
    status: "desktop",
    statusLabel: "Desktop",
    frame: "window",
    frameLabel: "Proyojon — Super Shop Management",
    stack: ["Java", "Java Swing", "MySQL", "JDBC"],
    problem:
      "A super shop needs separate, reliable workflows for customers and administrators — from signing in to managing products and checking out.",
    approach:
      "A Java Swing desktop app built on OOP principles, with JDBC and the DAO pattern for data access and Swing CardLayout for screen flow.",
    highlights: [
      "Separate customer and administrator workflows",
      "Authentication, product management, cart and admin functions",
      "OOP design with JDBC and the DAO pattern",
      "Multi-screen navigation with Swing CardLayout",
    ],
    links: [
      {
        label: "Source on GitHub",
        href: "https://github.com/riyan069/Project--SuperShop-Management",
      },
    ],
    metrics: [],
  },
  {
    slug: "distributed-computing",
    name: "Distributed Computing Prototype",
    shortName: "Distributed Computing",
    tagline: "Master–worker computation across two machines.",
    role: "Prototype",
    status: "prototype",
    statusLabel: "Prototype",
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

/* ── Engineering approach ──────────────────────────────────────────────── */

export const principles: Principle[] = [
  {
    id: "testing",
    title: "Tested, not hoped",
    signature: "mvn verify  →  unit · integration · API · regression",
    body: "I write tests at the level the risk lives: JUnit 5 and Mockito for units, integration and API tests for contracts, frontend and regression checks before shipping — automated with GitHub Actions.",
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
    "I'm open to software engineering roles, internships and interesting collaborations. The fastest way to reach me is email — I read everything.",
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
    intro: "Each one opens into a short case study: the problem, the approach, my role and what I built.",
    open: "Read case study",
  },
  journey: {
    heading: "Where I've been learning and building.",
  },
  approach: {
    heading: "How I engineer.",
    intro: "The habits behind the work — the parts that don't show up in a screenshot.",
  },
  footer: {
    note: "Designed and built by me. Next.js, TypeScript, GSAP — deployed on Vercel.",
  },
} as const;

/* ── Resume (/resume — printable, brand-matching; also exported to /public/resume.pdf) ── */

export const resume = {
  summary:
    "Software Engineer Intern and CSE student at Daffodil International University, focused on Java backend engineering and full-stack development. Builds database-driven applications with Java, Spring Boot, React, PostgreSQL and MySQL, with hands-on experience in REST APIs, authentication and authorization, multi-tenant architecture, database design, automated testing and Linux deployment. Founder of DIU Notes, a live university resource platform.",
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

/* ── Resume section (the PDF viewer) ───────────────────────────────────── */

export const resumeSection = {
  heading: "Everything on one page.",
  intro: "My CV, rendered right here. Page through it, zoom in, follow the links, or download the PDF.",
};
