/**
 * Long-form material for /work/<slug>. The short version (problem, approach,
 * highlights, metrics) stays in site.ts; this adds the architecture walk-through
 * and the decisions behind it. Keys must match project slugs.
 */

export type FlowStep = {
  name: string;
  tech: string;
  /** What happens here, in one or two sentences. */
  note: string;
};

export type Decision = { title: string; body: string };

export type CaseStudy = {
  flowTitle: string;
  flow: FlowStep[];
  decisions: Decision[];
};

export const caseStudies: Record<string, CaseStudy> = {
  "diu-notes": {
    flowTitle: "How a note reaches a student",
    flow: [
      {
        name: "Browser",
        tech: "React · Vite",
        note: "A student searches by course or topic. Filters and pages are part of the request, so the server only sends what is shown.",
      },
      {
        name: "Edge",
        tech: "Cloudflare",
        note: "DNS, HTTPS and bot protection sit in front of the server.",
      },
      {
        name: "Security",
        tech: "Spring Security · JWT",
        note: "The token is checked, and the role decides which user, content and admin operations are allowed.",
      },
      {
        name: "Service",
        tech: "Spring Boot",
        note: "Search, moderation and PDF rules live here. New uploads are compressed and watermarked, so the contributor keeps the credit.",
      },
      {
        name: "Database",
        tech: "MySQL · JPA",
        note: "Notes, courses, profiles and saved items, queried one page at a time.",
      },
    ],
    decisions: [
      {
        title: "Credit travels with the file",
        body: "Contributors share notes when they get credit. The watermark is written into the PDF itself, so attribution survives after the file leaves the site.",
      },
      {
        title: "Compress on upload, not on download",
        body: "A PDF is uploaded once and read many times. Doing the work at upload keeps storage small on a modest server and downloads quick on mobile data.",
      },
      {
        title: "One server I fully understand",
        body: "An Ubuntu VPS with systemd and MySQL is cheap and easy to reason about. When something breaks, I can follow the request from the edge to the query.",
      },
    ],
  },
  fixscope: {
    flowTitle: "How a repair update travels",
    flow: [
      {
        name: "Workspace",
        tech: "React · Vite",
        note: "Front desk, technician, owner and customer each get their own workspace, in Bangla or English.",
      },
      {
        name: "Session",
        tech: "JWT · CSRF",
        note: "Short-lived access tokens, rotating refresh families, and a CSRF token on every change.",
      },
      {
        name: "Tenant & role",
        tech: "RBAC",
        note: "Which organization, which shop, which permissions. This is checked on the server for every request, never assumed from the screen.",
      },
      {
        name: "Workflow",
        tech: "Spring Boot",
        note: "The repair moves through allowed stages only. Customer approval comes before work, and a quality check before handover.",
      },
      {
        name: "Record",
        tech: "PostgreSQL · Flyway",
        note: "Parts, payments and an audit trail are stored against the same repair. Every schema change is a versioned migration.",
      },
    ],
    decisions: [
      {
        title: "The assistant has no special powers",
        body: "The chatbot calls MCP tools that run as the signed-in user, so the normal permission checks apply. It can prepare a change, but nothing happens until the person presses Confirm.",
      },
      {
        title: "Test against the real database",
        body: "Constraints, migrations and tenant isolation behave differently in a stand-in database. The integration suite runs on PostgreSQL, the same engine as production.",
      },
      {
        title: "Permissions are data, not code",
        body: "Organizations create their own roles from a fixed catalog of permissions. A shop can match its real team without waiting for a release.",
      },
    ],
  },
  folio: {
    flowTitle: "From sign-up to a shared link",
    flow: [
      {
        name: "Editor",
        tech: "React",
        note: "Students add projects, skills and achievements, then try looks and colours on their own portfolio.",
      },
      {
        name: "Security",
        tech: "JWT · BCrypt",
        note: "Passwords are hashed, and each endpoint checks who owns what is being edited.",
      },
      {
        name: "API",
        tech: "Spring Boot",
        note: "Portfolio content, image uploads with UUID filenames, verification and endorsements.",
      },
      {
        name: "Storage",
        tech: "MySQL · JPA",
        note: "Everything is private until the student publishes, field by field.",
      },
      {
        name: "Public page",
        tech: "One link",
        note: "Recruiters and teachers open a fast page with verified badges and endorsements.",
      },
    ],
    decisions: [
      {
        title: "Proof over polish",
        body: "Anyone can generate a good-looking page. Verified emails and endorsements from other verified students are what a shared platform can add.",
      },
      {
        title: "Private by default",
        body: "A half-finished portfolio should never be public by accident. Publishing is a deliberate step, and each detail can stay hidden.",
      },
      {
        title: "Statistics without tracking",
        body: "Students want to know if anyone looked. Daily counts and referrers answer that without cookies and without identifying a visitor.",
      },
    ],
  },
  "crm-mcp-server": {
    flowTitle: "What happens when an assistant calls a tool",
    flow: [
      {
        name: "Assistant",
        tech: "Any MCP client",
        note: "“Move the Acme deal to Proposal.” The model picks a tool and fills in its typed arguments.",
      },
      {
        name: "Transport",
        tech: "stdio · HTTP",
        note: "A local process over stdio, or a remote server over Streamable HTTP. The tools are identical.",
      },
      {
        name: "Auth",
        tech: "Bearer token",
        note: "Over HTTP, a missing or wrong token gets a 401 before any tool code runs.",
      },
      {
        name: "Validation",
        tech: "Pydantic",
        note: "Deal stages, emails and dates are checked. Errors say what to fix, so the model can correct itself.",
      },
      {
        name: "Data",
        tech: "SQLite",
        note: "Parameterized SQL with capped result sizes.",
      },
    ],
    decisions: [
      {
        title: "Small tools with clear names",
        body: "A model chooses well when each tool does one thing. Eight narrow tools beat one flexible tool that has to be explained.",
      },
      {
        title: "Refuse to start unprotected",
        body: "The HTTP server exits if no token is configured. A crash at startup is safer than an open endpoint nobody noticed.",
      },
      {
        title: "Built with AI, reviewed by me",
        body: "I used Claude Code to build it, then reviewed and tested the result. The repository says so openly.",
      },
    ],
  },
  "mini-shop": {
    flowTitle: "One order, start to finish",
    flow: [
      {
        name: "Gateway",
        tech: "Nginx · Spring Cloud",
        note: "One public door. Nginx proxies to the API gateway, which routes to the right service.",
      },
      {
        name: "Order",
        tech: "Spring Boot",
        note: "Checks the product over REST, saves the order as PENDING, and publishes order.created.",
      },
      {
        name: "Broker",
        tech: "RabbitMQ",
        note: "A topic exchange delivers each event to the queues that asked for it.",
      },
      {
        name: "Payment",
        tech: "Spring Boot",
        note: "Processes the payment in its own database, then publishes payment.completed.",
      },
      {
        name: "Notification",
        tech: "Spring Boot",
        note: "Hears the same event and prepares the customer's message, while the order becomes PAID or PAYMENT_FAILED.",
      },
    ],
    decisions: [
      {
        title: "Synchronous where the answer is needed now",
        body: "An order for a product that doesn't exist should fail immediately, so that check is a REST call. Everything after it can wait, so it is an event.",
      },
      {
        title: "A database per service",
        body: "Services share events, not tables. Each can change its schema without breaking the others.",
      },
      {
        title: "Say which thing failed",
        body: "“Not found” and “unavailable” are different problems. The API returns 404 for one and 503 for the other, so a client knows whether to retry.",
      },
    ],
  },
  "trend-engine": {
    flowTitle: "One cycle of the engine",
    flow: [
      {
        name: "Listen",
        tech: "Trends · YouTube",
        note: "Collects rising searches, trending videos and what people type into search.",
      },
      {
        name: "Choose",
        tech: "Gemini",
        note: "Ranks topics by expected interest, using what earlier videos taught it, and filters out political ones.",
      },
      {
        name: "Write",
        tech: "News · Gemini",
        note: "Gathers recent reporting and writes an original Bangla script, title and description.",
      },
      {
        name: "Render",
        tech: "TTS · FFmpeg",
        note: "Narration, licensed or generated pictures, captions and fact cards become a finished video.",
      },
      {
        name: "Publish",
        tech: "YouTube API",
        note: "Checks the file, uploads within the daily quota, then reads the results back for the next cycle.",
      },
    ],
    decisions: [
      {
        title: "Expect every provider to fail",
        body: "Free tiers run out. Voice, pictures and models each have a fallback, so a cycle gets worse gracefully instead of stopping.",
      },
      {
        title: "Budget the quota like money",
        body: "The YouTube API allows a fixed number of units a day. Uploads come first; playlists and comments only use what is left.",
      },
      {
        title: "The repository is the backend",
        body: "Settings, logs and results are JSON files that the workflow reads and commits. There is no server to run, and every change has a history.",
      },
    ],
  },
  proyojon: {
    flowTitle: "What the checkout button does",
    flow: [
      {
        name: "Screen",
        tech: "Swing · FlatLaf",
        note: "The cart drawer totals items, coupon and delivery. No screen touches the database directly.",
      },
      {
        name: "Repository",
        tech: "JDBC",
        note: "One class owns every query, and every query is parameterized.",
      },
      {
        name: "Transaction",
        tech: "All or nothing",
        note: "Decrease stock, write the order, empty the cart. If any step fails, all of them roll back.",
      },
      {
        name: "Database",
        tech: "H2 embedded",
        note: "Creates its own schema and demo data on first launch, so there is nothing to install.",
      },
    ],
    decisions: [
      {
        title: "Rebuild instead of patching",
        body: "The first version was a learning exercise with plain-text passwords and SQL inside the screens. Those problems were structural, so version 2 started from a clean layered design.",
      },
      {
        title: "Embedded database",
        body: "Asking a shop to install MySQL is asking it to give up. H2 ships inside the app.",
      },
      {
        title: "Charts from scratch",
        body: "Drawing with Java2D avoided a heavy dependency and gave full control over animation and theming.",
      },
    ],
  },
  "distributed-computing": {
    flowTitle: "Splitting one big computation",
    flow: [
      {
        name: "Master",
        tech: "Python",
        note: "Takes the full range, 1 to 1,000,000,000, and cuts it into chunks.",
      },
      {
        name: "Network",
        tech: "TCP sockets",
        note: "Sends each chunk to a machine over a plain socket.",
      },
      {
        name: "Workers",
        tech: "Two computers",
        note: "Each machine computes its own part at the same time as the other.",
      },
      {
        name: "Combine",
        tech: "Python",
        note: "The master collects partial results and merges them into one answer.",
      },
    ],
    decisions: [
      {
        title: "Sockets before frameworks",
        body: "Plain TCP messaging shows what a framework hides. I explored Dask as well, to compare.",
      },
      {
        title: "A workload that splits cleanly",
        body: "A numeric range can be cut into independent parts, which keeps the focus on distribution instead of synchronization.",
      },
    ],
  },
};
