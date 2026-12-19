# BOOST site

Website of BOOST, an architecture studio in Lisbon. European Portuguese (pt-PT). Astro, static output, deployed as a Cloudflare Worker with static assets (`wrangler.jsonc`); `worker/index.ts` runs only for `/api/*` (the contact form: Turnstile check, Resend e-mail; `/api/auth` and `/api/callback`: GitHub sign-in for the content editor at `/admin`, `worker/cms-auth.ts`). The editor is Sveltia CMS, configured in `src/admin/config.ts`, which must stay in step with `src/content.config.ts`. It starts as the temporary site and will grow into the definitive one: build for the long term.

## Design

The site is the source of truth. The design is the client's: do not change it without asking.

`.reference/` is a local clone of the prototype (github.com/onenotzero/website, private) that João made only as the brief for building this site. It was never public, so there are no old links or behaviours to keep supporting. Consult it only for the original intent of a detail (`.reference/dist`, and the texts and photo inventory in `.reference/_trabalho/site-v2/conteudo/`). Never modify, commit or push it (it is gitignored).

## Rules

- Static output only; server code stays in `worker/` and serves no pages. No UI framework unless truly needed. No SPA router: real pages, small component scripts.
- Content lives in content collections (markdown + zod schemas in `src/content.config.ts`), never hard-coded in components.
- One folder per entry, one file per language: `index.pt.md` holds every field, `index.en.md` only translated fields (strict schemas in the `*En` collections; lists align with pt by position). `lib/content.ts` lays the translation over pt. The folder name is the id and the URL slug.
- Components read the page language with `langOf(Astro.currentLocale)`; addresses and section anchors per language live in `src/i18n/routes.ts`. Pages are thin wrappers around `src/views/`.
- Interface strings live in `src/i18n/ui.ts` only, one dictionary per language.
- Images go through `astro:assets` (AVIF/WebP, responsive sizes, lazy loading). Every image has alt text.
- Fonts are self-hosted in `public/fonts/`. Lenis comes from npm.
- CSS is split per component and keeps the prototype's class prefixes: `bst-` site-wide, `hm-` home, `pj-` project (`v2-` marks the prototype's second-round additions).
- `CF_ANALYTICS_TOKEN` (production only) turns on Cloudflare Web Analytics (`components/layout/Analytics.astro`); unset, no beacon.
- `ROBOTS_NOINDEX` (default true) controls `<meta name="robots" content="noindex">`; `SITE_URL` sets canonical and OG URLs.

## Client scripts

- `scripts/core.ts` is the shared runtime (Lenis and the frame loop, scroll/layout subscribers, overlays). Component scripts import from it; never start a second Lenis or rAF loop.
- Pages change with real navigations. `scripts/transitions.ts` plays the curtain (or the showcase "flight"), stores how the next page is reached in sessionStorage, and the inline head script in `Base.astro` starts that page covered.
- Speculation rules prerender internal links. Anything timed (reveals, slideshows, delays) must start inside `whenActive()`, not at module load.
- Elements that wait for a script have a `html:not(.js)` fallback so the page reads without scripts.
- Respect `reducedMotion` from `core.ts` in anything that moves on its own (autoplay, scroll effects, transitions, the cursor); `base.css` already ends CSS transitions at once under `prefers-reduced-motion`.

## Conventions

- Before changing anything, `git fetch` and check `git status -sb`: the client may have committed content edits on GitHub. If behind, `git pull --ff-only` first; never work on a stale copy.
- Commit as the repo's local git identity, short messages in English. No Co-Authored-By lines or any AI attribution.
- No emojis in files.
- Docs are in Portuguese: README is the overview (what it is, how to run, structure); details live in `docs/` (editor.md for the client, content.md, deploy.md, photo-names.md, prototype-differences.md). Keep them current.
- Record every deliberate difference from the prototype in `docs/prototype-differences.md` (written for the client, in pt-PT).
- Run `npm run build` (type check + build) with no errors before pushing.

## Structure

```
astro.config.mjs        site URL, env schema
worker/                 Cloudflare Worker for /api/* (contact form, editor sign-in)
.github/workflows/      cms-preview.yml: copies each editor pull request's preview URL into a commit status
public/                 fonts (Mona Sans, Inter), icons, _headers
docs/                   editor guide (client), content files, deploy, photo names, prototype differences (pt-PT)
src/
  content.config.ts     collections and schemas
  content/              <collection>/<entry>/index.pt.md + index.en.md (site/index.pt.yaml + index.en.yaml); a project folder keeps its images in images/
  assets/images/        images not yet tied to a project page, one folder per project
  admin/                config.ts (Sveltia CMS fields, mirrors content.config.ts)
  i18n/                 ui.ts (interface strings per language), routes.ts (addresses, anchors)
  lib/                  content access, navigation anchors, search normalisation, vocabularies
  layouts/Base.astro    head and page shell
  components/           layout/, ui/, sections/, home/, project/
  scripts/              shared client scripts (scroll, theme, transitions, reveal)
  styles/               global CSS (tokens, fonts, reset, type, grid) and components/
  views/                HomeView, ProjectView (shared by both languages)
  pages/                index.astro, projectos/[slug].astro, en/index.astro, en/projects/[slug].astro, 404.astro
```
