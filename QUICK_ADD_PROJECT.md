# Adding a project

Project content lives in `src/content/projects.ts`; the shape is `ProjectEntry` in `src/content/types.ts`.

1. Add an entry to the `projects` array. Required: `slug`, `title`, `tagline`, `summary`, `status`,
   `statusLabel`, `category`, `year`, `tags`, `metrics`, `problem`, `approach`, `architecture`,
   `decisions`, `results`, `limitations`, `role`, `repo` (use `gh('<RepoName>')`, or `''` while the
   repo is private), `image`, `featured`, `order`.
2. Optional extras for the homepage arcs:
   - `video`: short muted `.mp4` loop shown on cards (falls back to `image`, and to `image` for
     visitors who prefer reduced motion).
   - `arc`: label such as `'Current arc'`.
   - `stamp` / `disclaimer`: the rotated stamp on the card and the note on the case study.
3. Put media in `public/projects/<slug>/` (keep loops under ~2 MB; JPG/PNG for stills).
4. `featured: true` + lowest `order` values = the three homepage arcs. Everything else is a side quest.
5. Metrics with `placeholder: true` are hidden on the site until they have real values.
6. `npm run build` to check, then the project appears at `/projects/<slug>`.
