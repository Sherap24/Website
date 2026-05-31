# Asahi Lama Sherpa — Portfolio

Personal portfolio site for [asahilamasherpa.com](https://asahilamasherpa.com). Built with Next.js, TypeScript, and Tailwind CSS.

The homepage uses a **Constellation Systems** layout: hero and identity split, featured project teasers, and a compact proof strip. Other pages (`/projects`, `/resume`, `/about`, `/contact`) share content from a single data file.

## Quick start

**Prerequisites:** Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Motion:** Motion (Framer Motion)
- **Theming:** next-themes (Night palette)

## Project structure

```
src/
├── app/                      # Pages and global styles
│   ├── page.tsx              # Homepage (HeroSplit → ProjectTeasers → ProofStrip)
│   ├── projects/page.tsx
│   ├── resume/page.tsx
│   ├── about/page.tsx
│   └── contact/page.tsx
├── components/
│   ├── home/                 # Homepage sections
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   └── ProjectCard.tsx
└── content/
    └── siteData.ts           # Single source of truth for site content

public/
├── resume.pdf
├── headshot.png
└── projects/                 # Project screenshots
```

## Updating content

All copy, navigation, projects, and achievements live in `src/content/siteData.ts`.

| Task | Where |
|------|--------|
| Personal info, hero copy, links | `siteData.personal` |
| Add or reorder projects | `siteData.projects` |
| Homepage featured count | `siteData.home.featuredProjectLimit` (default `3`) |
| Navigation | `siteData.nav` |

To add a project quickly, see [QUICK_ADD_PROJECT.md](./QUICK_ADD_PROJECT.md).

**Featured projects:** set `featured: true` on a project. The first N featured entries (by array order) appear on the homepage, where N is `home.featuredProjectLimit`.

## Development commands

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run start    # Run production server locally
npm run lint     # ESLint
```

## Deployment

Deploy to [Vercel](https://vercel.com) by connecting this repository. Next.js is detected automatically; no environment variables are required for the base site.

## License

Personal portfolio project. Fork and adapt for your own use.
