# ⚡ ADD A PROJECT IN 60 SECONDS

## Quick Steps

1. **Add to siteData.ts** (30 seconds)
   ```typescript
   // Open: src/content/siteData.ts
   // Find: projects: [
   // Add this object to the array:
   
   {
     title: "Project Name",
     slug: "project-name",
     tagline: "One sentence description",
     description: "2-3 sentence full description explaining what it does and why it matters.",
     techTags: ["Python", "React", "API"],
     metrics: "Key metric • Another metric • Third stat",
     founderCare: "One line explaining why a founder should care about this",
     imagePath: "/projects/project-name.png",
     githubUrl: "https://github.com/username/repo",
     demoUrl: "https://demo-url.com", // Optional, leave empty "" if none
     featured: true, // Shows on homepage, set false to hide
   },
   ```

2. **Add Image** (15 seconds)
   - Save your screenshot as `public/projects/project-name.png`
   - Recommended size: 1200x800px
   - Format: PNG or JPG
   - Keep under 500KB

3. **Save & Refresh** (15 seconds)
   - Save `siteData.ts`
   - Browser auto-refreshes
   - Project appears on **Projects** (`/projects`) automatically
   - If `featured: true`, it can appear on the **homepage** (up to `home.featuredProjectLimit` projects, first featured entries in array order)

4. **Optional: change homepage slot count**
   - In `siteData.ts`, set `home.featuredProjectLimit` (default `3`)

## Done! ✅

Your project is now live on your portfolio.

---

## Field Explanations

- **title**: Project name (e.g., "Winning XI")
- **slug**: URL-friendly name (e.g., "winning-xi")
- **tagline**: Short subtitle (e.g., "World Cup Outcome Predictor")
- **description**: Full explanation, 2-3 sentences
- **techTags**: Array of technologies used (4-6 max recommended)
- **metrics**: Quantifiable achievements (use • to separate)
- **founderCare**: Why this project matters to decision-makers
- **imagePath**: Path to image in public folder
- **githubUrl**: Link to GitHub repo
- **demoUrl**: Link to live demo (optional)
- **featured**: Boolean - show on homepage?

---

## Example: Real Project

```typescript
{
  title: "Winning XI",
  slug: "winning-xi",
  tagline: "World Cup Outcome Predictor",
  description: "Probabilistic match and tournament predictor using historical international match data, calibrated team strength ratings, and Monte Carlo simulation. Processes 20+ years of match data to generate win probabilities and tournament forecasts.",
  techTags: ["Python", "Monte Carlo", "Probabilistic Modeling", "Data Analysis"],
  metrics: "10,000+ simulations per tournament • 2nd place (2 years)",
  founderCare: "Built a system that consistently outperforms bookmakers—predictive accuracy translates to real value.",
  imagePath: "/projects/winning-xi.png",
  githubUrl: "https://github.com/asahisherpa/winning-xi",
  demoUrl: "",
  featured: true,
}
```

---

## Tips

✅ **Do:**
- Use specific metrics (1,000+ articles/day, <100ms latency)
- Focus on impact, not just features
- Keep descriptions scannable
- Show results (2nd place, outperforms X)

❌ **Don't:**
- Use vague language ("very fast", "good results")
- Write a novel (keep descriptions under 150 words)
- Forget the image (projects look incomplete without it)
- Skip the founder care line (it's what sets you apart)

---

## Adding Multiple Projects

Just copy-paste the object template and fill it out for each project.
They appear in the order you list them in the `projects` array on `/projects`.

- **`featured: false`** — Projects page only (good for older or WIP work).
- **`featured: true`** — Eligible for the homepage; the first `featuredProjectLimit` featured projects (by array order) show as teasers.
- **Reorder** — Drag objects up/down in the array. Homepage teasers follow that order among featured items.
- **Deep links** — Homepage “Open case study →” links to `/projects#your-slug` (each card uses `id={slug}`).

---

That's it! You can now add projects faster than you can describe them to someone.
