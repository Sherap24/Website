# asahilamasherpa.com

Source for my portfolio site: projects, research posters and CV.

**Live site:** https://www.asahilamasherpa.com

Built with Next.js 14 (App Router), TypeScript and Tailwind CSS. Hosted on Vercel.

## Run it

You need Node.js 18.17 or newer.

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
| `/cv` | CV (`/resume` redirects here) |
| `/contact` | Contact form |

## Where the content lives

| File | Content |
|---|---|
| `src/content/projects.ts` | Project case studies, order and visibility |
| `src/content/research.ts` | Research entries |
| `src/content/siteData.ts` | Profile, navigation, about, CV and contact text |
| `src/content/types.ts` | Types for projects and research |
| `public/` | Images, demo clips, posters and CV PDFs |

Set `hidden: true` on a project to take it off the site without deleting it.
