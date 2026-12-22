# NilushOS portfolio

A portfolio that opens as a computer. Scrolling takes the machine apart, flies into its screen, starts Linux, and dissolves into a small desktop called NilushOS, where the projects, experience, contact form, terminal, browser and script editor are.

Next.js (App Router), TypeScript, Tailwind CSS, Motion, React Three Fiber, MDX.

## Setup

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. To go straight to the desktop, open http://localhost:3000/#desktop.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site while you work on it |
| `npm run check` | Type check, lint and production build. Run it before you push. |
| `npm run missing` | Lists every `[PLACEHOLDER: ...]` still waiting for real content |
| `npm run build`, then `npm start` | Runs the production version on your computer |

## Editing the content

All the words are in `src/content`. Start with `npm run missing`: it prints the file and line of each gap. Replace the whole `[PLACEHOLDER: ...]`, brackets included.

| To change | Edit |
| --- | --- |
| Name, role, introduction, education, email and links | `profile.ts` |
| Jobs | `experience.ts` |
| Skills | `skills.ts` |
| Project names, dates, stacks, summaries and pictures | `projects.ts` |
| Case studies | `case-studies/<project>.mdx` |
| Captions beside the machine | `ride.ts` |
| Lines printed while Linux starts | `boot.ts` |
| Browser bookmarks, starter scripts | `bookmarks.ts`, `scripts.ts` |

Good to know:

- Email, LinkedIn and GitHub become links, and the CV gets a download button, as soon as they are no longer placeholders. Give full addresses, such as `https://github.com/name`.
- For the CV, put the PDF in `public` and set `cvFile` to `/cv.pdf`.
- Dates are year and month: `'2025-05'`. `null` as the end means it is still going on.
- Skill names are also printed on the 3D parts, in `src/components/ride/machine/model.ts`. Change both.

### Case studies

They are Markdown. `##` makes a heading. Write a literal square bracket as `\[`. A before and after table looks like this:

```mdx
import { BeforeAfter } from '@/components/apps/before-after';

<BeforeAfter rows={[{ layer: 'Interface', before: 'Java Swing', after: 'Angular' }]} />
```

### Project pictures

Put the picture in `public/images` and set `src`, `width`, `height` and `alt` in `projects.ts`. When all four are real screenshots, set `pictureNote` to `''`.

### Adding a project

1. Add its slug to `ProjectSlug` in `src/content/types.ts`.
2. Add it to `projects.ts`.
3. Write `case-studies/<slug>.mdx` and add it to `case-studies/index.ts`.
4. Give it a background color in `backdrop`, in `src/components/apps/project-details.tsx`.

The type check tells you if you miss a step. The page, sitemap entry and share picture are made for you.

## Contact form

Messages are sent by email through [Resend](https://resend.com). Copy `.env.example` to `.env.local` and fill it in:

| Variable | What it is |
| --- | --- |
| `RESEND_API_KEY` | A key from Resend. Sending access is enough. |
| `CONTACT_TO` | Where the messages should arrive |
| `CONTACT_FROM` | The sender. Its domain must be verified in Resend. |

These are only read on the server. Until all three are set, the form says that the message was not sent.

Spam is stopped in two ways: a hidden field that only bots fill in, and Vercel BotID, which runs only on Vercel. If you host the site elsewhere, only the hidden field remains.

## Deployment on Vercel

1. Push this folder to a Git repository.
2. In Vercel, choose **Add New > Project** and import it. The defaults are right.
3. Under **Settings > Environment Variables**, add the three variables above.
4. Deploy. If you add a domain later, deploy once more, so that links, the sitemap and share pictures use it.

To force a different address, set `NEXT_PUBLIC_SITE_URL`.

After the first deployment, check:

- Send yourself a message through the form, and reply to it.
- Paste the link in a chat to see the share picture.
- Scroll through it on a real phone.

## How it works

```
src/
  app/                 pages, contact API, sitemap, robots, share pictures
  content/             everything you write
  components/
    ride/              the hero and the scroll through the machine
      machine/         the 3D model, its camera stops and its movement
    boot/              the Linux log and the falling code
    os/                desktop, windows, dock, top bar
    apps/              what is inside each window
  lib/                 dates, files, script runner, share card
public/
  sandbox-worker.js    runs visitors' scripts
```

- **The address decides what shows.** `#desktop` shows the desktop, anything else the ride. This is CSS `:target`, so it works before scripts load. `/work/<project>` opens the desktop with that project maximized.
- **The machine loads late.** A still picture shows first. With a mouse the 3D version loads once the page is idle; on a phone, at the first touch or scroll. It pauses when it is off screen. Without WebGL the picture stays and everything else works.
- **Changing the machine.** Camera stops are in `machine/stops.ts`. The pictures `public/images/machine-wide.webp` and `machine-tall.webp` must match the first stop, so retake them if you change it.
- **Scroll animation.** Letters, captions and window reveals are in `src/app/globals.css`, under `.fly-letter`, `.roll-letter` and `.reveal`. The machine's movement is in `machine/animate.ts`.
- **Reduced motion.** Windows asks for it when Animation effects are off. Those visitors see a "Turn on animations" button on the first screen. Until they press it, the camera steps between stops instead of flying, fans stand still and the falling code is skipped.
- **Visitors' scripts** run in a worker with its own security policy, set in `next.config.ts`: they cannot reach the page or the network, and a script that hangs is stopped after 5 seconds. Their files stay in their own browser.
- **The browser window** can only show sites that allow it. Many do not, so each page has an "Open in a new tab" button.
- **Colors, type and spacing tokens** are at the top of `src/app/globals.css`.

The Archivo files in `src/assets` are for share pictures, under the SIL Open Font License included there.
