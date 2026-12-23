# G.M. Shahariyar Riyan — Portfolio

Personal portfolio of G.M. Shahariyar Riyan, a Java backend and full-stack engineer.

**Concept: "The Request".** The site plays out as a single HTTP request travelling through the stack I build. The hero diagram shows the lifecycle (Client → Cloudflare → Spring Security → Controller → Service → JPA → Database). The scroll-progress rail traces the same request through each section ("hop"). The page ends at Contact with a `200 OK`.

- **Stack:** Next.js 16 (App Router, Cache Components) · TypeScript (strict) · Tailwind CSS v4 · Motion (LazyMotion) · GSAP ScrollTrigger · Lenis · d3-force · raw WebGL2
- **Fonts:** Instrument Serif (display) · Geist (body) · Geist Mono (technical labels)
- **Lighthouse (mobile, measured before the December 2026 update):** Performance 94–95 · Accessibility 100 · Best Practices 100 · SEO 100

Signature pieces:

- the request-lifecycle diagram
- the "200 OK · profile" portrait card
- the skill ↔ project connection graph
- a generative "atmosphere" background per section

---

What changed and why: [docs/CHANGELOG.md](docs/CHANGELOG.md).

## Quick start

```bash
npm install
cp .env.example .env.local   # add RESEND_API_KEY to enable the contact form
npm run dev                  # http://localhost:3000
```

| Script              | What it does                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `npm run dev`       | Dev server                                                                                 |
| `npm run build`     | Production build                                                                           |
| `npm start`         | Serve the production build                                                                 |
| `npm run lint`      | ESLint                                                                                     |
| `npm run typecheck` | TypeScript, no emit                                                                        |
| `npm run format`    | Prettier (with Tailwind class order)                                                       |
| `npm run check`     | lint + typecheck + build                                                                   |
| `npm run portrait`  | Regenerate portrait, avatar, favicon/app icons and OG photo from `public/images/riyan.jpg` |

---

## Editing content

**All copy lives in [`src/content/site.ts`](src/content/site.ts).** It is typed, so a mistake shows up as a type error instead of a broken page. You should never need to touch a component to change text.

| You want to change…                                | Edit in `site.ts`                            |
| -------------------------------------------------- | -------------------------------------------- |
| Name, title, value proposition, email, socials     | `person`                                     |
| "Open to opportunities" (hero card + contact copy) | `availability.open` (on; set `false` to hide) |
| Hero portrait card text                            | `profileCard`                                |
| Hero "request" band copy                           | `heroBand`                                   |
| SEO title / description / keywords                 | `seo`                                        |
| Hero diagram layers and their trace lines          | `stackLayers`, `requestLine`, `responseLine` |
| About text and the quick-facts panel               | `about`                                      |
| DIU Notes "in production" section                  | `proof`                                      |
| Skill layers                                       | `skillGroups`                                |
| Projects (order = display order)                   | `projects`                                   |
| Work filters                                       | `workAreas`, and `areas` on each project     |
| Headline figures under About                       | `impact` (real numbers only)                 |
| Experience and education timeline                  | `timeline`                                   |
| Engineering-approach cards                         | `principles`                                 |
| Section headings                                   | `sectionCopy`                                |
| Contact closing                                    | `contact`                                    |
| CV page summary / additional                       | `resume`                                     |

### Swapping your photo

Originals stay untouched in `assets/photo/`, so the pipeline can always be re-run.

1. **Base matte (only when the photo changes):** put the full-resolution photo at `assets/photo/riyan-original.jpg`, then generate the MODNet base matte:

   ```bash
   python3 -m venv .venv && .venv/bin/pip install numpy pillow onnxruntime
   # MODNet portrait-matting model, about 25 MB
   curl -L -o modnet.onnx https://huggingface.co/Xenova/modnet/resolve/main/onnx/model.onnx
   .venv/bin/python scripts/make-portrait.py --modnet modnet.onnx
   ```

   This caches `assets/photo/riyan-modnet-alpha.png`. Later re-runs only need `numpy` and `pillow`: `.venv/bin/python scripts/make-portrait.py`.

2. **Strand-level cut-out:** [`scripts/make-portrait.py`](scripts/make-portrait.py) does the following:
   - builds a trimap with a widened hair band
   - solves closed-form matting inside it (Levin's matting Laplacian with He's fast operator and conjugate gradient, so individual hair strands get soft alpha)
   - recovers the true colour of every semi-transparent pixel: F = (C − (1−α)·B) / α, using the sampled backdrop. This is what removes the white fringe.
   - chokes the edge slightly in the hair and shoulder zone only (never the face), and removes stray islands and holes
   - bleeds colour into fully transparent pixels, so resizing and lossy encoders can't pull white in

   It writes `assets/photo/riyan-portrait-master.png` and the proof in `docs/portrait-check/`:
   - composites over the hero backdrop, black, white and grey
   - 400% crops
   - before/after comparisons
   - `halo-score.json`, which must pass (≤ 0.03)

3. **Assets:** run `npm run portrait`. It writes:
   - the hero portrait as AVIF (4:4:4) and WebP (alpha q100) at 600/1000px, plus a PNG fallback. These are served through `<picture>`, so no optimizer re-encodes the hair edge.
   - the 4:5 nav/footer badge
   - the favicon and app icons (32/48/64/180/192/512)
   - the Open Graph photo

   Every logo uses the **full, uncropped photo**.

### Case studies

Every project has a full page at `/work/<slug>`, and `/work` lists them all. The page combines two sources:

- `projects` in `site.ts`: tagline, problem, approach, highlights, metrics, links
- [`src/content/case-studies.ts`](src/content/case-studies.ts): the architecture steps and the decisions

To add a project, add an entry to **both**, using the same slug. The page, social card, sitemap entry, command-palette entry and API response follow automatically. Set `onCv: true` to include it in the CV, then check that the CV still fits on two pages.

### Adding project screenshots

Drop images into `public/images/projects/<slug>/`, e.g. `public/images/projects/folio/01-home.webp`.

- **Format:** `png`, `jpg`, `webp` or `avif`, ideally about 1600×1000 (16:10).
- **Order:** files are sorted by name, and the first one is the cover.
- **Discovery:** run `npm run media` after adding images. It writes `src/content/project-media.ts` (intrinsic sizes and blur placeholders); commit that file. The live site never reads the folder or runs `sharp` (Cloudflare Workers can't).
- **Frame:** each project's `frame` in `site.ts` picks the device frame: `browser` (web apps), `window` (Swing-style title bar for Proyojon) or `terminal` (distributed prototype). `frameLabel` is the text in its address or title bar.
- **No screenshots:** the designed illustration is shown in the same frame.

The first image is the cover; the case-study page shows all of them. DIU Notes, FixScope and Folio are captures of the public sites, and the Proyojon images come from its repository.

### Certifications

Shown as a horizontal rail on the home page, at `/certifications`, and on one shareable page per certificate at `/certifications/<slug>` (each with its own social preview card).

To add one:

1. Put the original PDF at `assets/certificates/originals/<slug>.pdf`. This folder is gitignored because originals can carry a student ID.
2. Add `<slug>` to `CERTS` in `scripts/certificates.py`. If the certificate shows an ID, add its box, as fractions of the page, under `redact`. That line is pixelated and blurred so it's visibly hidden and can't be recovered.
3. Run `python3 scripts/certificates.py` (needs poppler and Pillow). It writes the redacted PDF, WebP previews, the 1200×630 social card and `src/content/certificate-media.ts`.
4. Add an entry to `certifications` in `src/content/site.ts`. Keep `recognition` and `statement` exactly as printed on the certificate. Put your own result (for example "Finalist") in `result`.
5. Commit the generated files.

### Adding metrics

Fill `metrics: [{ label: "Registered students", value: "…" }]` on a project, using **real numbers only**. Metrics appear in the case-study view only when the array is non-empty.

### The connection graph (and every "used in" link)

Skill ↔ project connections are **derived, never hand-written**. [`src/lib/skill-usage.ts`](src/lib/skill-usage.ts) links a skill to a project only when that project's `stack`, `highlights` or `approach` text mentions it, or one of its synonyms (e.g. `React.js` ↔ `React`, `RBAC` ↔ `role-based`).

The CSE-Tech internship is a context node, linked by the same matching over its timeline points.

The same data powers:

- the Stack section's **Graph** view
- the **Layers** view (L1–L8, the keyboard- and screen-reader-friendly list)
- the "Skills used here" mini-graph in each case study
- the skill sheet that opens when any skill chip is clicked

To add a connection, describe the work in `site.ts`; to add a synonym, edit `ALIASES`.

### Resume

`public/cv.pdf` is the CV every viewer shows. Replace it with your final CV at any time. It's cached for a day and revalidated by ETag, so visitors don't re-download it on every visit.

**The viewer** ([`ResumeViewer.tsx`](src/components/resume/ResumeViewer.tsx)) is built on pdf.js:

- canvas rendering, a selectable text layer and clickable links. It works on iOS Safari, where `<iframe>`/`<embed>` don't.
- the worker is self-hosted and version-matched (copied to `public/pdfjs/` on `npm run dev`/`build`)
- pdf.js loads only when the viewer is near the viewport or opened

| Feature         | Details                                                                                                               |
| --------------- | --------------------------------------------------------------------------------------------------------------------- |
| Toolbar         | Previous/next, zoom, fit width/page, fullscreen, print, open in new tab, download (as `G.M._Shahariyar_Riyan_CV.pdf`) |
| Keyboard        | ←/→ for pages, +/− to zoom, 0 for fit width, F for fullscreen, Esc to exit or close                                   |
| Desktop         | Thumbnail rail                                                                                                        |
| Phones          | Pinch zoom, double-tap zoom, swipe between pages                                                                      |
| "Updated" label | Comes from the file's `Last-Modified` header                                                                          |

It appears in three places:

- the Resume section, just before Contact
- the hero's **View CV** button, which opens it in an accessible modal
- the full-size `/cv` page

`/cv/print` is the printable, brand-matching HTML CV generated from `site.ts`. To regenerate the PDF from it:

```bash
npm run build && npm start   # in one terminal
google-chrome --headless=new --no-pdf-header-footer --virtual-time-budget=5000 \
  --print-to-pdf=public/cv.pdf http://localhost:3000/cv/print
```

## Background ("atmosphere") and Calm mode

One fixed atmosphere sits behind every section, in three layers:

1. A CSS gradient, which renders instantly.
2. A pre-rendered still of the contour field (`public/images/atmosphere/contours-{dark,light}.webp`), drawn into a canvas after load. Canvases never become the LCP element.
3. The live WebGL2 shader ([`shader.ts`](src/components/atmosphere/shader.ts), [`AtmosphereGL.tsx`](src/components/atmosphere/AtmosphereGL.tsx)), cross-faded in when the device can afford it.

The shader draws curl-noise topographic contours with a pointer light. Each section has its own look, and they cross-fade with scroll:

| Section                           | Look                                                                                                       |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Hero                              | Flowing contours                                                                                           |
| About, In production, Stack, Work | Ember glows (Stack also has a reactive constellation overlay; In production has travelling signal packets) |
| Journey                           | Aurora                                                                                                     |
| Approach                          | Fog                                                                                                        |
| Contact                           | Horizon glow                                                                                               |

**Budget:**

- renders at 0.5–0.6× resolution, upscaled by CSS
- 30fps ambient, 60fps while the pointer moves
- paused on fast scroll, when the tab is hidden, and while off-screen

**Who sees the still instead:**

- browsers without hardware WebGL2 (including software renderers such as SwiftShader or llvmpipe)
- weak devices (4 cores or fewer, or 4 GB of memory or less)
- Save-Data and `prefers-reduced-motion`
- **Calm mode** (the wave icon in the nav, persisted)

**Regenerating the stills after changing the shader:** render one frame of the `top` look at 1600×1000 for each theme (any WebGL2 page using `VERT`/`FRAG` works), then save it as WebP.

## Performance

- **`?perf` HUD:** add `?perf` to any URL to see rolling FPS, average and worst frame time, and long tasks.
- **One shared ticker:** a single `requestAnimationFrame` loop ([`src/lib/ticker.ts`](src/lib/ticker.ts)) drives Lenis, the canvases, the request diagram, the graph and the cursor, each with its own fps cap.
- **Compositing:** no `backdrop-filter`, no animated blur filters, a static grain tile, and no permanent `will-change`.
- **Cursor:** the dot is written in the `pointermove` handler (zero added latency). The ring is a stiff spring that sleeps when settled, with no layout reads while moving.
- **If the site feels laggy in your browser:** open `chrome://gpu` and check that hardware acceleration is enabled (Settings → System → "Use graphics acceleration when available"). Without it, Chrome renders everything in software.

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

## Portfolio API and console

The API section on the home page sends real requests to this site's own read-only JSON API:

| Route                          | Returns                                                              |
| ------------------------------ | -------------------------------------------------------------------- |
| `/api/v1`                      | List of routes                                                       |
| `/api/v1/profile`              | Name, title, availability, links                                     |
| `/api/v1/projects`             | All projects; filter with `?area=production\|backend\|ai\|systems` |
| `/api/v1/projects/<slug>`      | One project with its metrics and architecture                        |
| `/api/v1/skills`               | Skills by layer                                                      |
| `/api/v1/experience`           | Work and education                                                   |
| `/api/v1/certifications`       | Certificates                                                         |

[`src/lib/public-api.ts`](src/lib/public-api.ts) answers from the same content files as the pages, so the two always match. The example buttons are in [`src/lib/api-examples.ts`](src/lib/api-examples.ts). The console only accepts paths on this site.

## System status and live badge

The footer's **System status** shows two things:

- the live diunotes.com check
- this site's build: commit SHA and build date, recorded at build time in `next.config.ts` (`VERCEL_GIT_COMMIT_SHA` on Vercel)

It shows no uptime figures.

## Live status badge

`GET /api/status` checks `https://diunotes.com` **server-side**, with a 6-second timeout. The result is cached for 60 seconds (`"use cache"` + `cacheLife`), so there are no client CORS calls.

The badge only says what the check proved:

- "operational" for a 2xx/3xx response
- "edge online · bot check active" when Cloudflare answers with a bot challenge
- "responding · HTTP n" for any other 4xx
- "unreachable" or "status unavailable" otherwise
- "checking…" until the check has run

## Deploying

The live site, https://gmriyan.me, runs on Cloudflare Workers through OpenNext. Cloudflare Workers Builds deploys every push to `main` automatically, in about 4 minutes, so merge only what is ready to be public. The steps below are for Vercel, which also works.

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
  app/                     ← routes: /, /cv, /cv/print, 404, api/{contact,status}, OG images, icons, sitemap, robots, manifest
  components/
    atmosphere/            ← per-section backgrounds (WebGL flow field, signals, constellation), shared canvas loop
    graph/                 ← ConnectionGraph (d3-force + canvas), GraphSection (Graph | Layers), MiniGraph, SkillSheet
    hero/                  ← StackDiagram, PortraitCard ("200 OK · profile"), contours, gyro parallax, CTAs
    sections/              ← About, Proof, Skills, Projects (+ detail sheet), Journey, Approach, Contact
    layout/                ← Nav, RequestTrace (progress rail), MobileDock, CommandPalette, Intro, Footer
    interaction/           ← Pressable, TiltCard, Spotlight, Reveal, SplitText, Scramble, Cursor, InteractionLayer
    providers/             ← smooth scroll (Lenis + GSAP ticker), UI state, MotionConfig
    ui/                    ← SectionHeader, Chip, SkillChip, BrandMark, ProjectMedia (device frames), ProjectCover
  lib/                     ← skill-usage derivation, project-media discovery, motion budget (Calm mode), theme store, hooks, contact validation
scripts/process-portrait.mjs ← photo → portrait, brand mark, icons, OG photo
```

### Case-study transitions

Opening a case study uses the View Transitions API: the card's media morphs into the panel's media (`case-media`, see [`src/lib/view-transition.ts`](src/lib/view-transition.ts)). Browsers without support, and reduced motion, fall back to the slide-in panel.

### Interaction system

All interactions are built on Pointer Events. Capability is detected with `(hover: hover) and (pointer: fine)`, never by sniffing the user agent.

| Desktop (fine pointer)                                                   | Phone / tablet (touch)                                                           |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Cursor drives the request through the diagram                            | Press-and-hold then drag to trace; tap a layer to inspect it                     |
| Magnetic custom cursor that morphs by context                            | Native cursorless UI                                                             |
| Magnetic buttons                                                         | Spring press + ripple + `navigator.vibrate` where supported                      |
| 3D tilt and glare on hover                                               | Tilt follows the finger while pressed                                            |
| Illustrations animate on hover                                           | The centred carousel card's illustration plays                                   |
| Case study opens as a side panel                                         | Case study opens as a bottom sheet with drag-to-dismiss                          |
| Graph: hover highlights, click pins, drag with inertia, ctrl+scroll zoom | Graph: tap selects (details in a bottom sheet), pinch zoom, opt-in drag & pan    |
| Portrait card: cursor parallax, tilt and glare                           | Portrait card: tilt follows the finger; optional gyroscope (iOS permission flow) |
| Top nav with active section, ⌘K palette                                  | Thumb-zone dock with current hop, plus a bottom-sheet menu                       |
| Lenis inertial scroll, GSAP scrubbed parallax                            | Native momentum scroll; optional gyroscope parallax (iOS permission flow)        |

Keyboard users get a skip link and visible focus everywhere. The diagram responds to ↑/↓/Home/End with a live-region announcement. The skill tabs follow the ARIA tabs pattern. Modals trap focus and close on Esc. ⌘K / Ctrl+K opens the command palette.

`prefers-reduced-motion` is honoured:

- no intro, Lenis, custom cursor or scrubbed parallax
- reveals become simple fades
- the diagram is static but still interactive

### Performance notes

- GSAP, Lenis, the custom cursor, the command palette, the case-study sheet, the skill sheet and the connection graph (d3-force, about 12 KB gzipped) load after first paint, after idle, or when their section approaches.
- Motion runs through `LazyMotion` (`m` components), so its features load asynchronously.
- The hero portrait is the LCP image: `priority`, `fetchPriority="high"`, AVIF/WebP at q70, tight `sizes`.
- Only `transform` and `opacity` are animated. Loops pause when off-screen or when the tab is hidden.
- The intro overlay (≥768px only) sits above an already-painted hero. It is skipped before paint on phones, on repeat visits and with reduced motion.
- The custom cursor and the left progress rail exist only on fine pointers at 1280px and wider.
