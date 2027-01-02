# asahilamasherpa.com

Source for my portfolio site: projects, research posters and CV.

**Live site:** https://www.asahilamasherpa.com

Built with Next.js 16 (App Router), TypeScript and Tailwind CSS. Hosted on Vercel.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Pages

| Route | What it shows |
|---|---|
| `/` | Home |
| `/projects`, `/projects/[slug]` | Project list and case studies |
| `/research`, `/research/[slug]` | Research posters, methods and limits |
| `/about` | About me |
| `/museum` | A museum on two floors that you walk through with arrows or a map: research, projects, trophies, work and off hours, projects you can play, a locked case to open, chess puzzles behind a red curtain, a ball to follow round, a guide who answers questions, and both PDFs (`/cv` redirects here, `/resume` to the PDF) |
| `/contact` | Contact form |
| `/llms.txt` | A plain-text guide for AI assistants, built from the same content |

## Where the content lives

| File | Content |
|---|---|
| `src/content/stats.ts` | Every result shown on the site. Change a number here and it updates everywhere |
| `src/content/gallery.ts` | Rooms and exhibits in the museum. After adding, removing or reshaping one, rebuild the rooms: `scripts/museum/README.md`. After adding or swapping a picture, run `npm run museum:pictures` |
| `src/content/guide.ts` | What the museum guide can answer. Add a note here to teach it something new |
| `src/content/projects.ts` | Project case studies, order and visibility |
| `src/content/research.ts` | Research entries |
| `src/content/siteData.ts` | Profile, navigation, about and contact text |
| `src/content/forecast.ts` | The Coventry v Newcastle forecast visitors play on the NotADegen page |
| `src/content/mcpReplay.ts` | The real Claude session replayed on the NotADegen page, copied word for word from NotADegen's `docs/mcp_server.md` |
| `src/content/types.ts` | Types for projects and research |
| `public/` | Images, demo clips, posters and CV PDFs |

Set `hidden: true` on a project to take it off the site without deleting it.
