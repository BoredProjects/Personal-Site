# Personal Site

My portfolio site: an about section, work experience, a carousel of projects and my resume, all on one page with a background glow that follows the cursor.

Built with Next.js, React, TypeScript and framer-motion.

## Running it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Tests

```bash
npm test           # content, tracking, routes and components; takes a few seconds
npm run test:e2e   # builds the site and checks it in Chrome (Chrome must be installed)
```

## Where to edit content

- **About Me and Experience text:** `app/sections.ts`
- **Projects:** the `PROJECTS` list in `app/projects.ts`. Project images go in `public/`. Add a `code` link to a project to show "View code on GitHub" under the carousel.
- **Name, title and contact links:** the intro in `app/comps/Directory.tsx` and the links in `app/lib/contact.ts`
- **Link preview image:** `app/opengraph-image.tsx`
- **Resume:** replace `public/Dean_Ramirez_Resume.pdf` (keep the same name, or update `app/lib/resume.ts`)

## Visitor tracking

The site uses [Umami Cloud](https://cloud.umami.is) (free tier). It counts visitors plus these events:

- **Section viewed:** a menu section was opened (split by section name)
- **Contact clicked:** LinkedIn, GitHub or Email was clicked (split by link)
- **Code viewed:** a project's GitHub link was clicked
- **Project opened:** a project card was clicked through (split by project name)
- **Resume downloaded** and **Resume opened**

How it gets past ad blockers:

- The tracking script and its events go through this site at `/_rs/...` (a rewrite in `next.config.ts`) instead of straight to Umami.
- Project clicks and resume downloads are counted on the server. Project links go to `/go/<slug>` and resume links to `/resume/download` and `/resume/open`; each records the event and then redirects (`app/go`, `app/resume`, `app/lib/track.ts`). Each project's slug is set in `app/projects.ts`.

Tracking turns on when `NEXT_PUBLIC_UMAMI_WEBSITE_ID` is set in Railway's variables. It's read at build time, so redeploy after setting it.
