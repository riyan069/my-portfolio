# G.M. Shahariyar Riyan — Portfolio

Personal portfolio of G.M. Shahariyar Riyan, a Java backend and full-stack engineer.

**Concept: "The Request".** The site plays out as a single HTTP request travelling through the stack I build. The hero diagram shows the lifecycle (Client → Cloudflare → Spring Security → Controller → Service → JPA → Database). The scroll-progress rail traces the same request through each section ("hop"). The page ends at Contact with a `200 OK`.

- **Stack:** Next.js 16 (App Router, Cache Components) · TypeScript (strict) · Tailwind CSS v4 · Motion (Framer Motion) · GSAP ScrollTrigger · Lenis
- **Fonts:** Instrument Serif (display) · Geist (body) · Geist Mono (technical labels)
- **Lighthouse (mobile, local production build):** Performance 95 · Accessibility 100 · Best Practices 100 · SEO 100

---

## Quick start

```bash
npm install
cp .env.example .env.local   # add RESEND_API_KEY to enable the contact form
npm run dev                  # http://localhost:3000
```

| Script              | What it does                         |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Dev server                           |
| `npm run build`     | Production build                     |
| `npm start`         | Serve the production build           |
| `npm run lint`      | ESLint                               |
| `npm run typecheck` | TypeScript, no emit                  |
| `npm run format`    | Prettier (with Tailwind class order) |
| `npm run check`     | lint + typecheck + build             |

---

## Editing content

**All copy lives in [`src/content/site.ts`](src/content/site.ts).** It is typed, so a mistake shows up as a type error instead of a broken page. You should never need to touch a component to change text.

| You want to change…                                          | Edit in `site.ts`                          |
| ------------------------------------------------------------ | ------------------------------------------ |
| Name, title, value proposition, email, socials               | `person`                                   |
| SEO title / description / keywords                           | `seo`                                      |
| Hero diagram layers and their trace lines                    | `stackLayers`, `requestLine`, `responseLine` |
| About text and the quick-facts panel                         | `about`                                    |
| DIU Notes "in production" section                            | `proof`                                    |
| Skill layers                                                 | `skillGroups`                              |
| Projects (order = display order)                             | `projects`                                 |
| Experience and education timeline                            | `timeline`                                 |
| Engineering-approach cards                                   | `principles`                               |
| Section headings                                             | `sectionCopy`                              |
| Contact closing                                              | `contact`                                  |
| Resume page summary / additional                             | `resume`                                   |

### Adding project screenshots

1. Export a screenshot at roughly **1600×1000** (16:10). WebP or AVIF is best.
2. Save it as `public/projects/<slug>.webp` (e.g. `public/projects/diu-notes.webp`).
3. In `site.ts`, set `image: "/projects/diu-notes.webp"` on the project. For DIU Notes, also set it on `proof.image`.

Until then, each project shows a designed illustration of its system instead of a screenshot.

### Adding metrics

Fill `metrics: [{ label: "Registered students", value: "…" }]` on a project, using **real numbers only**. Metrics appear in the case-study view only when the array is non-empty.

### The "Shows up in" links in Skills

These links are computed, not hand-written: a skill links to a project only when that project's stack, highlights or approach actually mention it. Aliases (e.g. `React.js` → `React`) live at the top of `src/components/sections/SkillsExplorer.tsx`.

### Resume

- `/resume` is a printable, brand-matching resume rendered from `site.ts`, so it always stays in sync.
- `public/resume.pdf` is what "Download resume" serves. It was exported from `/resume`.

You can replace it with your own CV, or regenerate it after editing content:

```bash
npm run build && npm start   # in one terminal
google-chrome --headless=new --no-pdf-header-footer --virtual-time-budget=5000 \
  --print-to-pdf=public/resume.pdf http://localhost:3000/resume
```

You can also open `/resume` and use **Print → Save as PDF**.

---

## Contact form

- `POST /api/contact` sends mail through Resend's HTTP API (no SDK).
- Validation is shared with the client ([`src/lib/contact.ts`](src/lib/contact.ts)).

Spam protection:
- a honeypot field
- a 3-second minimum fill time
- per-IP rate limiting (5 per 10 minutes, best-effort per server instance)
- size caps
- HTML escaping

Bots that trip a trap get a fake success response, so they don't retry.

Setup:
1. Create an API key at [resend.com](https://resend.com) and set `RESEND_API_KEY`.
2. To deliver to any inbox, verify a domain in Resend and set `CONTACT_FROM_EMAIL` to an address on that domain.

Without a verified domain, the sandbox sender `onboarding@resend.dev` only delivers to the email on your Resend account.

Without a key, the form shows a friendly "email me directly" fallback (HTTP 503).

## Live status badge

`GET /api/status` checks `https://diunotes.com`. The result is cached server-side for 60 seconds (`"use cache"` + `cacheLife`). The Proof section shows real reachability and response time, fetched only when the badge scrolls into view.

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repo. The framework is detected automatically.
3. Under **Settings → Environment Variables**, add `RESEND_API_KEY`, and optionally `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` and `NEXT_PUBLIC_SITE_URL`.
4. Deploy.
5. Optional: add a custom domain under **Settings → Domains**, then set `NEXT_PUBLIC_SITE_URL=https://yourdomain` and redeploy. Canonical URLs, the sitemap, robots and OG URLs all use it.

Without a custom domain, Vercel's production URL is picked up automatically (`VERCEL_PROJECT_PRODUCTION_URL`).

> Cloudflare Pages also works, via OpenNext (`@opennextjs/cloudflare`). Vercel is recommended because the API routes and `"use cache"` work there with zero configuration.

---

## Architecture

```
src/
  content/site.ts          ← all content (edit this)
  app/                     ← routes: /, /resume, 404, api/{contact,status}, OG images, icons, sitemap, robots, manifest
  components/
    hero/                  ← StackDiagram (signature), gyro parallax, CTAs, scroll motion
    sections/              ← About, Proof, Skills, Projects (+ detail sheet), Journey, Approach, Contact
    layout/                ← Nav, RequestTrace (progress rail), MobileDock, CommandPalette, Intro, Footer
    interaction/           ← Pressable, TiltCard, Spotlight, Reveal, SplitText, Scramble, Cursor, InteractionLayer
    providers/             ← smooth scroll (Lenis + GSAP ticker), UI state, MotionConfig
    ui/                    ← SectionHeader, Chip, ProjectCover
  lib/                     ← media-query hooks, theme store, active-section observer, haptics, contact validation
```

### Interaction system

All interactions are built on Pointer Events. Capability is detected with `(hover: hover) and (pointer: fine)`, never by sniffing the user agent.

| Desktop (fine pointer)                          | Phone / tablet (touch)                                         |
| ----------------------------------------------- | -------------------------------------------------------------- |
| Cursor drives the request through the diagram   | Press-and-hold then drag to trace; tap a layer to inspect it   |
| Magnetic custom cursor that morphs by context   | Native cursorless UI                                           |
| Magnetic buttons                                | Spring press + ripple + `navigator.vibrate` where supported    |
| 3D tilt and glare on hover                      | Tilt follows the finger while pressed                          |
| Illustrations animate on hover                  | The centred carousel card's illustration plays                 |
| Case study opens as a side panel                | Case study opens as a bottom sheet with drag-to-dismiss        |
| Top nav with active section, ⌘K palette         | Thumb-zone dock with current hop, plus a bottom-sheet menu     |
| Lenis inertial scroll, GSAP scrubbed parallax   | Native momentum scroll; optional gyroscope parallax (iOS permission flow) |

Keyboard users get a skip link and visible focus everywhere. The diagram responds to ↑/↓/Home/End with a live-region announcement. The skill tabs follow the ARIA tabs pattern. Modals trap focus and close on Esc. ⌘K / Ctrl+K opens the command palette.

`prefers-reduced-motion` is honoured:
- no intro, Lenis, custom cursor or scrubbed parallax
- reveals become simple fades
- the diagram is static but still interactive

### Performance notes

- GSAP, Lenis, the custom cursor, the command palette and the case-study sheet load after first paint or idle.
- Only `transform` and `opacity` are animated. Loops pause when off-screen or when the tab is hidden.
- The intro overlay sits above an already-painted hero, so it doesn't delay LCP. It is skipped before paint on repeat visits.
