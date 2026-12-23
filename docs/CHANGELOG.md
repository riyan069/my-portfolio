# Change log

## 2026-12-23: portfolio v2

### New

- **Case-study pages** at `/work/<slug>` for all eight projects: screenshots with zoom, count-up metrics, an interactive architecture walk-through, and the decisions behind the work. `/work` lists them all. Each page has its own social card and structured data.
- **Portfolio API and console**: `/api/v1` serves the site's content as JSON, and visitors can call it from the home page.
- **Work filters**: live products, backend, AI and automation, distributed and desktop.
- **Headline figures** under About.
- **Projects added**: FixScope, CRM MCP Server, Mini Shop Microservices, Trend Engine.

### Updated facts, and where they came from

| Change | Source |
| --- | --- |
| DIU Notes: 6,400+ students, 119 notes | Counters on diunotes.com on 2026-12-23 (6,491 and 119). The GitHub profile says 7,000+; the site uses the lower, public figure. |
| DIU Folio is now Folio, live at folio.gmriyan.me | The live site and the GitHub profile |
| Proyojon uses H2 and FlatLaf, was rebuilt as v2, and had a team of five | Its repository README and the GitHub profile |
| FixScope: 800+ automated tests | Its work log: 424 frontend, 124 backend unit, 259 PostgreSQL integration |
| 220+ Codeforces solutions | 227 C++ files in the CF-Problems repository |
| Open to full-time, internship and freelance work | The GitHub profile |
| Hosting: Cloudflare Workers, not Vercel | Response headers of gmriyan.me |

The CV (`public/cv.pdf`) was regenerated with the same facts and is still two pages.

### Fixed

- **Phones:** the CV placeholder made the page 457px wide on a 390px screen, which pushed the theme button and the bottom menu off-screen. The live site had this bug too.
- **Small laptops:** the top navigation no longer wraps or runs off the edge at 1024px. Approach and CV are hidden from the bar at that size, but stay on the page and in the command palette.
- **Windows:** `npm run build`, `npm run dev` and `npm run portrait` failed because of a file-path bug in two scripts.
- **Status badge:** a Cloudflare bot check no longer shows as "HTTP 403".

### Released

Merged into `main` as `187c12e` on 2026-12-23 and deployed to https://gmriyan.me by Cloudflare Workers Builds. The API routes, work filters, console, case-study navigation, social image, CV file and 1024px navigation were checked again on the live site.

### Checked before release

ESLint (no errors), TypeScript, production build, all API routes including error cases, and a browser run at 1440, 1024 and 390px in dark and light themes. Lighthouse was not re-run.
