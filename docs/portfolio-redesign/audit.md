# Portfolio Redesign Audit and Strategy

**Status:** Approved planning baseline; isolated local content/design foundations authorized and started November 16, 2026; route redesign not started  
**Updated:** November 12, 2026 (Phase 0 evidence checkpoint)  
**Audience:** Academic researchers and advisers, technical hiring teams, research collaborators, and engineering peers  
**Companion document:** [implementation-plan.md](./implementation-plan.md)

**Phase 0 findings:** [phase-0-inventory.md](./phase-0-inventory.md)

**Phase 0 closure:** [phase-0-closure-checklist.md](./phase-0-closure-checklist.md)  
**Phase 1 content specification:** [content-architecture-spec.md](./content-architecture-spec.md)  
**Phase 2 design specification:** [design-system-spec.md](./design-system-spec.md)

## Purpose and positioning

This document consolidates the completed repository audit and the approved strategic refinement. It is the persistent source of truth for future portfolio work.

The portfolio must serve academic and industry visitors equally well without explicitly announcing an application or job search. It should position Asahi Lama Sherpa as:

> A Computer Science and Mathematics student, undergraduate researcher, and engineer working at the intersection of artificial intelligence, machine learning, computer vision, biosignals, and interdisciplinary applications.

The work is the centerpiece. Research pages should demonstrate scientific reasoning and contributions; project pages should demonstrate engineering judgment and implementation depth. The site should not say that Asahi is applying to PhD programs, seeking full-time work, or targeting a particular role.

### Non-negotiable content rules

- Never invent publications, acceptance status, results, metrics, collaborators, affiliations, links, or awards.
- Distinguish peer-reviewed publications, preprints, manuscripts, submitted work, posters, talks, and unpublished research.
- Separate verified facts from provisional claims.
- Describe team outcomes and individual contributions separately.
- Prefer concrete methods, artifacts, and decisions over generic AI language.
- Preserve personality, but keep research and technical pages precise.

## Executive assessment

The repository has a solid technical foundation and a coherent visual identity. Its strongest qualities are centralized content, a restrained constellation motif, reduced-motion support, and a small dependency surface. Its largest weakness is strategic rather than cosmetic: the current presentation foregrounds startup-style engineering language while obscuring the most credible academic evidence.

Two substantial 2025 research projects are publicly documented, including titles, mentors, methods, funding, and preliminary status, yet the site compresses them into a single achievement. At the same time, several project metrics and awards are presented without accessible supporting artifacts. The redesign should correct this imbalance while retaining equal prominence for engineering work.

The final recommended direction is **The Research Observatory**: a premium editorial experience that pairs scientific artifacts with engineering case studies. Research and Projects remain separate destinations for discoverability, but the homepage and cross-links should make them feel like two expressions of the same practice.

## Verified facts, user-confirmed facts, and unknowns

### Verified from the repository

- The site uses Next.js 14 App Router, TypeScript, Tailwind CSS, Motion, `next-themes`, and Formspree.
- Routes are `/`, `/projects`, `/resume`, `/about`, and `/contact`.
- Most content is centralized in `src/content/siteData.ts`.
- The current branch is `phd-portfolio-redesign` at local commit `7b3484a`.
- Local `homepage-v2` also points to `7b3484a`.
- Local `main` and the stale local `origin/main` point to `9ed098e`.
- The working tree was clean at the end of the audit.
- The three project URLs currently encoded in the site return 404.
- The project image files use WebP signatures despite `.png` extensions.
- `public/headshot.png` is approximately 2.3 MB.
- No test suite, CI workflow, sitemap, robots route, structured-data implementation, or committed lint configuration was found.

### Verified from public academic sources

- The 2025 MSU undergraduate research symposium lists two projects for Asahi Lama Sherpa:
  - **Tracking the Invisible: The Search for the X-17 Boson**, faculty mentor Jaspreet Randhawa, Physics & Astronomy, funded by a Strategic Research Initiative.
  - **The Restless Brain: Unmasking ADHD's Hidden Sleep Patterns**, faculty mentor Haifeng Wang, Industrial and Systems Engineering, funded by the ORED Undergraduate Research Program.
- The X-17 project description discusses computational analysis of AT-TPC 3D point-cloud events, visualization, clustering, event separation, and an interactive examination workflow.
- The ADHD project description discusses EEG signal processing, sleep-stage classification, frequency-band extraction, and statistical comparison. It explicitly describes the work and findings as ongoing/preliminary.
- A faculty profile lists Asahi as an Undergraduate Research Assistant in biometric signal processing from August 2024 through August 2025.
- Public MSU material confirms membership in the MSU debate team associated with the 2024 team national title.

### User-confirmed for planning

- The principal technical projects exist locally and are complete enough to be treated as implementation-ready portfolio material.
- They are intended to be available on GitHub for the redesigned site.
- Their absence from the current public GitHub profile is therefore a publication/link-integration task, not a missing-project blocker.
- A 2026 construction-worker activity-recognition research project belongs in the research inventory. Its exact title, affiliation, methods, contributions, results, artifacts, and publication status remain unverified.
- A basketball AI project belongs in the engineering-project inventory. The existing site calls it “Basketball All Net AI” and describes all-net shot detection, but its final title, architecture, evaluation, completion state, and artifacts remain unverified.

This confirmation does not make the current broken URLs valid. Public repository URLs and visibility still must be verified before launch.

### Still unknown or awaiting confirmation

- Exact Computer Science and Mathematics degree structure and expected graduation date.
- Whether GPA, honors, selected coursework, or scholarships should be public.
- Whether either research project has a paper, preprint, manuscript, or only poster/presentation artifacts.
- Exact individual contributions, dates, coauthors, and approved public wording for each research project.
- Exact award wording for debate, datathons, and other competitions.
- Measurement methodology behind project metrics.
- The current Vercel production branch, deployment SHA, project ownership, and domain mapping.
- Whether `public/resume.pdf` is the current academic/technical CV.
- The official title, lab, mentor, dates, modality, dataset, contribution, findings, and status of the 2026 construction-worker activity-recognition work.
- The final name, architecture, data, evaluation, runtime target, repository, and demo details for the basketball AI project.

## Repository and deployment state

### November 16 screenshot-evidence addendum

Owner-supplied Vercel screenshots show production on `main` at short SHA `4a65451` with status Ready and a `homepage-v2` preview at `7b3484a`. This is screenshot evidence, not a newly verified remote state. The current local redesign branch and local `homepage-v2` resolve to `7b3484a`; `4a65451` is unavailable in the local object database. Its full identity and relationship to local history must be reconciled before integration, preview, or release. The historical audit observations below remain accurate descriptions of what the original unauthenticated investigation could verify.

### Git history discovered locally

- `661b6bf`: introduced Homepage V2.
- `7b3484a`: polished About and Contact, integrated Formspree, and refreshed copy.
- `homepage-v2` exists and locally matches `7b3484a`.
- The checked-out planning branch is `phd-portfolio-redesign`, also at `7b3484a`.

The public GitHub repository displayed `main`, V2-era README content, and five commits during the audit. That does not agree with the stale local `origin/main` reference. Local tracking refs must not be used to infer the live baseline.

The repository advertises a Vercel URL, but the audit environment could not access the Vercel deployment or custom domain. There is no local `.vercel` metadata or `vercel.json`. DNS resolves the apex domain, and `www.asahilamasherpa.com` points to a Vercel-managed CNAME; this strongly supports Vercel hosting but does not prove deployment health or identify the deployed commit. The live branch, commit, deployment ID, and Vercel project ownership remain unverified.

### Build limitation

A fresh baseline production build was not completed. Node reported version `20.11.0`, but npm commands failed before execution because the managed environment denied `lstat` access to the parent user-profile directory. This is an environment limitation, not evidence that the application fails to build.

No repeated retry or dependency installation was performed. Existing `.next` contents did not contain a usable production `BUILD_ID`, so they are not accepted as build evidence. TypeScript, lint, bundle, and production compilation status remain unverified until run in CI or an unrestricted local environment.

## Current architecture

### Runtime and dependency profile

- Next.js `14.2.35`
- React and React DOM `18.3.1`
- TypeScript strict mode
- Tailwind CSS 3
- Motion `12.37.0`
- `next-themes` `0.2.1`, currently forced to one night theme
- Formspree React `3.0.0`

### Application structure

- App Router routes live under `src/app`.
- Shared UI lives under `src/components`.
- Homepage-specific sections live under `src/components/home`.
- Content is centralized in `src/content/siteData.ts`.
- Public images and the PDF resume live under `public`.
- Client-side JavaScript is concentrated in navigation, hero motion, theming, and the contact form.

### Architectural strengths

- Small, understandable codebase.
- Conventional Vercel-compatible Next.js structure.
- Reusable shared components and centralized content.
- Server-renderable pages except where interactivity requires clients.
- `next/image` used consistently.
- Reduced-motion support exists in CSS and Motion hooks.
- No gratuitous 3D, WebGL, particle system, or heavy animation dependency.
- The constellation palette is more distinctive than a generic blue-on-black AI portfolio.

### Architectural debt

- `siteData.ts` mixes personal details, research claims, awards, project marketing, navigation, and contact configuration without provenance or status fields.
- Research has no first-class data model.
- Project cards have no structured architecture, challenge, decision, result, or artifact fields.
- Several abandoned homepage components remain tracked; one is an empty file.
- Documentation conflicts with the current theme, assets, and content.
- There are no automated claim, link, accessibility, or build gates.

## Prioritized findings

### Critical

#### 1. Poster work is labeled as “published research”

The current resume highlights call the X-17 and ADHD work “Published research” while also describing them as poster presentations. Public evidence verifies symposium projects, not peer-reviewed publication. Unless a paper or preprint is supplied, the correct labels are research project, poster presentation, or undergraduate research.

#### 2. Current project evidence links are broken

The encoded links for Winning XI, Who's That?, and QuickQuant return 404. The projects are now user-confirmed as complete locally and intended for GitHub, so this is a release integration task: publish or expose the intended repositories and replace the URLs before launch.

#### 3. Academic and technical identity is incomplete

The current site does not prominently state Mississippi State University, the exact degree arrangement, research appointments, mentors, dates, or research outputs. It also does not provide an equally structured account of engineering architecture and decisions. Both audiences are forced to infer too much.

### High

#### 4. Research is buried beneath product language

The homepage foregrounds “Engineer/Teammate,” production language, and recruiter-style metrics. The redesign should lead with the intersection of research and engineering, presenting scientific investigation and system building as complementary strengths.

#### 5. Several claims need evidence or narrower wording

Claims requiring a source or measurement note include:

- “consistently outperforms bookmakers”
- “three production ML systems”
- `<100ms` inference
- `1,000+` articles per day
- `$1M+` resource allocation
- “2× National IPDA Debate Champion”
- “Best Speaker (Division)”
- “2nd place, two years running”

The redesign should support a claim-to-source matrix. Claims can remain when substantiated; otherwise they should be rephrased as scope, method, benchmark context, or team result.

#### 6. Research and projects lack substantive detail pages

Current project cards do not expose problem framing, data provenance, individual contribution, methods, architecture, evaluation, limitations, or reproducibility. Research entries need validated findings and status; technical projects need engineering decisions and implementation tradeoffs.

#### 7. The Resume route is not an effective cross-audience CV surface

The page repeats cards and highlights but omits structured education, research appointments, technical experience, presentations, publications by status, leadership, and dates. The redesign should use `/cv`, provide accessible HTML, and retain a PDF download. `/resume` may redirect to `/cv`.

#### 8. Production baseline is uncertain

Local and public Git state differ, production metadata is absent, and no build or CI result is available. Implementation must begin by identifying the actual deployed baseline.

#### 9. SEO and machine-readable credibility are incomplete

Missing elements include canonical URLs, `metadataBase`, Open Graph imagery, icons, sitemap, robots configuration, Person/ProfilePage structured data, and page-specific metadata for research and project work.

### Medium

#### 10. The visual system remains too card-heavy

The current direction is coherent but relies on repeated bordered cards, pills, and gradients. The new design should use editorial rhythm, primary research artifacts, technical diagrams, asymmetry, and deliberate whitespace rather than multiplying UI panels.

#### 11. Tone is too startup/recruiting-specific

Terms such as `founderCare`, “production-grade,” “built, measured, shipped,” and playful footer/contact lines can remain in limited personal contexts but should not define the site. Research and project case studies should use precise, audience-neutral language.

#### 12. Accessibility is promising but unverified

Positive implementation details include reduced-motion handling, keyboard focus styles, labels, and reasonable semantic headings. Gaps include no skip link, no `aria-current`, incomplete mobile-menu keyboard behavior, weak project-image alt text, and no browser-based contrast or assistive-technology test evidence.

#### 13. Asset handling needs cleanup

- Optimize the 2.3 MB portrait.
- Correct project image formats/extensions.
- Prefer real diagrams, plots, screenshots, posters, and system artifacts over generic project graphics.
- Add descriptive image metadata and captions where artifacts carry evidence.

#### 14. Contact trust and failure handling are limited

The form needs a privacy note, visible fallback email, deliberate validation, verified production Formspree ownership, and a confirmed response-time statement.

### Low

- Unused components contain arbitrary self-ratings and should not return to the experience.
- Theme infrastructure remains despite night-only rendering.
- Setup and deliverable documents contradict the current code.
- Footer navigation is implemented differently from primary navigation.
- Some list items use index keys instead of stable identifiers.

## Final design direction: The Research Observatory

The approved direction is a premium editorial observatory that treats research and engineering work as inspectable evidence.

### Visual language

- Deep ink/navy background with warm ivory text.
- Ember, moss, dusk gold, and muted violet accents.
- Sparse constellation relationships rather than a continuous particle field.
- Editorial serif display type paired with a highly legible sans serif.
- Scientific annotations, figure labels, and compact metadata.
- Real poster fragments, waveforms, point clouds, diagrams, notebooks, interfaces, and code-derived visuals.
- Nature/space atmosphere used as framing, not as a substitute for substance.

### Experience principles

- A visitor should understand identity, institution, domains, and representative work within one viewport or a short scroll.
- Research and projects should be separate but cross-linked by shared methods and themes.
- Each section must add new substance rather than repeat the same pitch.
- Motion should clarify hierarchy or relationships and must honor reduced motion.
- No heavy 3D, decorative data visualizations, or unnecessary dependencies.

### Alternative directions retained for reference

#### Signal Atlas

A scientific-instrumentation aesthetic using EEG traces, point clouds, calibration grids, and atlas-like plates. Strong technical specificity, but risks becoming clinical or decorative without authentic artifacts.

#### Field Notes Between Earth and Orbit

A more personal editorial direction combining landscapes, research artifacts, and essay-like layouts. Highly memorable, but requires exceptional photography and careful discipline to retain technical density.

## Updated information architecture

### Primary navigation

1. Research
2. Projects
3. About
4. CV
5. Contact

The name/logo links to Home. A separate “Home” navigation item is optional and unnecessary on desktop if the identity mark is clear.

### Recommended routes

```text
/
├── research/
│   ├── x17-event-analysis/
│   ├── adhd-sleep-biosignals/
│   └── construction-worker-activity-recognition/  # provisional slug
├── projects/
│   ├── winning-xi/
│   ├── whos-that/
│   ├── quickquant/
│   └── basketball-all-net-ai/                     # provisional slug
├── about/
├── cv/
├── contact/
├── sitemap.xml
└── robots.txt
```

### Cross-linking model

- Research pages link to reusable systems, visualization, signal processing, and ML methods demonstrated in projects.
- Project pages link back to research domains when methods overlap.
- The homepage alternates research and engineering evidence rather than isolating them into audience-specific funnels.
- About explains the intellectual throughline and collaboration style; it does not duplicate the CV.

## Updated homepage positioning

### Hero content

**Eyebrow:** `COMPUTER SCIENCE · MATHEMATICS · RESEARCH`  
**Primary headline:** `I study intelligent systems and build the tools that make them useful.`  
**Supporting copy:** `Computer Science and Mathematics student at Mississippi State University working across machine learning, computer vision, biosignals, and scientific data.`  
**Primary action:** `Explore Research`  
**Secondary action:** `View Projects`

This copy is a working recommendation and depends on confirmation of the exact degree and institution wording. It intentionally avoids announcing future applications or employment goals.

Alternative headline if a more technical tone is preferred:

> I build and study machine learning systems for complex real-world data.

### Homepage hierarchy

1. **Identity and domains** — name, degree/institution, interdisciplinary focus, Research and Projects actions.
2. **Featured work pair** — one research dossier and one engineering system, presented with equal visual weight.
3. **Research index** — X-17, ADHD/biosignal, and 2026 construction activity-recognition work with question, contribution, status, mentor, and artifacts. The construction entry stays unpublished until its evidence packet is approved.
4. **Selected systems** — projects with architecture, decisions, and validated outcomes, including the basketball AI project once its repository, artifacts, and evaluation are verified.
5. **Methods constellation** — compact connective tissue across computer vision, signal processing, probabilistic modeling, data systems, and visualization.
6. **Education and evidence strip** — education, presentations, leadership, selected awards, and CV access.
7. **Contact** — concise invitation for technical or research conversation without job-search language.

## Page content requirements

### Research entry

- Research question and why it matters.
- Institution, mentor, dates, funding, collaborators/coauthors.
- Exact personal contribution.
- Data and methodology.
- Validated findings and current status.
- Limitations, uncertainty, and next questions.
- Poster, paper, code, figure, or presentation artifacts.
- Accurate citation/status block.

### Project entry

- Problem and users/context.
- Architecture and system boundaries.
- Data pipeline and implementation.
- Important technical decisions and rejected alternatives.
- Engineering challenges and how they were resolved.
- Evaluation methodology and measurable results.
- Limitations and future work.
- Repository, demo, report, screenshots, and reproducibility notes.

### CV

- Education.
- Research experience.
- Technical experience.
- Publications grouped by accurate status.
- Posters and presentations.
- Selected projects.
- Awards and leadership.
- Skills.
- Accessible HTML plus downloadable PDF.

## Missing information and assets

1. Exact degree wording, graduation date, and preferred education details.
2. Current CV and confirmation that the existing PDF is current.
3. Research dates, contributions, coauthors, mentor-approved wording, and status.
4. Poster PDFs or approved screenshots for both 2025 projects.
5. Any legitimate paper, preprint, manuscript, DOI, or submission record.
6. Final public GitHub URLs for the locally complete project repositories.
7. Measurement methodology and evidence for each project metric.
8. Exact award names, dates, divisions, and individual/team distinctions.
9. Datathon name, years, placement, problem, and meaning of the `$1M+` claim.
10. Vercel project, production branch, domain ownership, and deployed SHA.
11. Preferred portrait and approved research/lab/campus imagery.
12. Desired public profiles such as Google Scholar, ORCID, university profile, LinkedIn, and GitHub.

## Verification and deployment safety

### Content verification

- Maintain a claim-to-source matrix.
- Confirm metrics from code, reports, logs, or reproducible experiments.
- Distinguish team outcomes from individual contribution.
- Label research status accurately.
- Obtain mentor approval where unpublished or sensitive research is described.
- Keep HTML CV, PDF CV, LinkedIn, GitHub, and site dates consistent.

### Engineering verification

- Run a clean lockfile install in CI.
- Build with the Node version configured for Vercel.
- Run TypeScript and noninteractive lint checks.
- Scan internal and external links.
- Verify static assets and PDFs use correct MIME types.
- Inspect image and client-bundle payloads.
- Test Formspree success, validation, network failure, spam, and fallback behavior.

### Browser and accessibility verification

- Test 320, 375, 768, 1024, and 1440 pixel widths.
- Test current Chrome, Safari, Firefox, and at least one physical mobile device.
- Verify keyboard navigation, skip link, focus order, menu behavior, and `aria-current`.
- Verify screen-reader landmarks and heading order.
- Test `prefers-reduced-motion`, 200% zoom, text reflow, and no-hover navigation.
- Measure WCAG AA contrast.
- Verify poster/PDF downloads and external-link labeling.

### SEO verification

- Unique titles and descriptions.
- Correct canonical URLs and production `metadataBase`.
- Open Graph/Twitter preview.
- Person/ProfilePage structured data.
- Research and project metadata without invented publication schema.
- Sitemap and robots behavior.
- No preview deployment indexing.

### Deployment safety plan

1. Record production URL, Vercel project, production branch, SHA, and deployment ID.
2. Branch from the verified production baseline rather than stale local tracking refs.
3. Preserve production configuration during implementation.
4. Use Vercel preview deployments for review.
5. Require content, build, accessibility, and link gates before promotion.
6. Preserve the prior production deployment for rollback.
7. Promote one verified SHA only.
8. Smoke-test custom domain, CV, research artifacts, project repositories, form, metadata, and mobile navigation.
9. Roll back rather than hot-fixing production if a release gate fails.

## Decisions preserved from the original audit

- Research and Projects remain separate first-class sections.
- The Research Observatory remains the recommended design direction.
- Academic credibility, accessibility, performance, and factual accuracy remain higher priorities than spectacle.
- The constellation/nature/space visual language remains, but in a restrained editorial form.
- The existing Next.js/Vercel architecture should be evolved rather than unnecessarily rebuilt.
- Implementation must begin with baseline verification and content modeling, not visual coding.

## Changes introduced by the dual-audience refinement

- Removed explicit PhD-admissions positioning from the public-site recommendation.
- Removed explicit employment-seeking positioning from the public-site recommendation.
- Balanced research evidence and engineering evidence throughout the homepage.
- Reframed project case studies around architecture and technical decisions, not recruiter pitches.
- Reframed research case studies around question, methodology, contribution, validated findings, and artifacts.
- Treated complete local project repositories as ready inputs awaiting publication/link integration.
- Retained the prior roadmap, design direction, risk findings, and verification plan except where they conflicted with the revised positioning.

