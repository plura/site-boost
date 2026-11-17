# BOOST site: changes from the prototype

The prototype (github.com/onenotzero/website) has been rebuilt with Astro as a static site, to be hosted on Cloudflare Pages. The design, layout and animations are the prototype's: element positions and sizes were measured against it on desktop and phone and match.

## What changed, and why

- **Real page addresses.** Each project has its own address (`/projectos/casa-em-west-cliffs/`) and sections are `/#estudio` instead of `#/estudio`. Shared links now show the right title and photo in WhatsApp, LinkedIn and so on, and search engines can index each page once allowed. Old `#/…` links redirect to the new ones.
- **Opening a project loads a new page.** The curtain or the growing photo still plays and covers the change. Chrome and Edge load the next page in advance, so it is instant; in Safari and Firefox the curtain may stay a moment longer.
- **Photos are optimised automatically.** The originals are kept; the site serves AVIF/WebP at the size each screen needs instead of the full 11 MB of JPEGs.
- **Every photo has a description** (for screen readers and search engines), written from the photo inventory.
- **Each page has its own title, description and preview image.** A project's description is taken from its first paragraph unless one is written for it.
- **The site reads without JavaScript.** The prototype showed a blank page.
- **Text is edited in markdown files** in the repository, not imported from the Google Doc.
- **Photo files were renamed** and grouped by project; the README maps each new name to the original.
- **An English version** at `/en/`, with every text, photo description and interface label translated. The translations are provisional, to be reviewed by the studio.
- **A language switcher** (new to the design): a pill in the header, styled like the section pills and placed before the search icon, showing the other language ("EN" on Portuguese pages, "PT" on English ones). It leads to the same page, and the same section, in the other language, and stays visible on phones.

## Kept as in the prototype

- Text still to confirm shows with a dotted underline; `?marcas=0` hides the markers.
- The search box does not take focus when the search opens.
- No favicon.

## Needed from the studio

- Photo credits, and where they should appear.
- The destination of "Ver percurso" (João Bravo da Costa).
- The new address.
- The site's domain.
- A favicon.

## Not done yet

- Reduced motion (honouring the "reduce motion" system setting: no smooth scroll, custom cursor or page transitions).
- A photo gallery on project pages (needs a design).
