# Portfolio Redesign Implementation Plan

**Status:** Approved strategy; local Phase 1 schema foundation and limited Phase 2 primitives authorized November 16, 2026; route redesign and release remain gated  
**Baseline:** [audit.md](./audit.md)  
**Primary direction:** The Research Observatory

**Phase 0 evidence record:** [phase-0-inventory.md](./phase-0-inventory.md)

**Phase 0 closure checklist:** [phase-0-closure-checklist.md](./phase-0-closure-checklist.md)  
**Phase 1 content specification:** [content-architecture-spec.md](./content-architecture-spec.md)  
**Phase 2 design specification:** [design-system-spec.md](./design-system-spec.md)

## Objective

Transform the existing Next.js portfolio into a premium, cinematic, evidence-led presentation of research and engineering work for academic and industry visitors alike.

The site must not explicitly announce that Asahi is applying to graduate programs or seeking employment. It should allow each audience to reach its own conclusion from the quality of the work, the clarity of the contributions, and the accessibility of the evidence.

## Approved positioning

### Identity statement

Asahi Lama Sherpa is a Computer Science and Mathematics student, undergraduate researcher, and engineer working at the intersection of AI, machine learning, computer vision, biosignals, and interdisciplinary applications.

### Narrative principle

Research and engineering are not separate personas. They are complementary modes of the same practice:

- Research asks precise questions, selects methods, analyzes evidence, and communicates uncertainty.
- Engineering turns methods into reliable, inspectable systems and makes deliberate technical tradeoffs.

The portfolio should demonstrate both without creating an “academic visitor” funnel and an “industry visitor” funnel.

### Language rules

Use:

- “undergraduate researcher,” when confirmed by dates and affiliation
- “research project,” “poster,” “presentation,” “preprint,” or “publication” according to actual status
- concrete technical verbs such as analyzed, implemented, evaluated, designed, visualized, deployed, or benchmarked
- exact individual contribution and team context

Avoid:

- “seeking opportunities,” “applying for PhD programs,” or “open to work”
- generic “AI-powered” and “cutting-edge” language
- unsupported “production-grade,” “state-of-the-art,” or “outperforms” claims
- founder/recruiter-only framing
- invented or implied peer review

## Homepage specification

### Hero

The hero should establish identity and domains before achievements or metrics.

**Recommended eyebrow**

`COMPUTER SCIENCE · MATHEMATICS · RESEARCH`

**Recommended headline**

`I study intelligent systems and build the tools that make them useful.`

**Recommended supporting copy**

`Computer Science and Mathematics student at Mississippi State University working across machine learning, computer vision, biosignals, and scientific data.`

**Actions**

- Primary: `Explore Research` → `/research`
- Secondary: `View Projects` → `/projects`
- Optional tertiary text link: `View CV` → `/cv`

This wording remains provisional until the degree and institution line is confirmed. Do not replace it with application-status language.

### Homepage sequence

#### 1. Identity and domains

- Name, education context, and concise working identity.
- No availability banner or future-plan statement.
- Sparse constellation visual connecting research and engineering domains.

#### 2. Featured work pair

- One research case and one technical system with equal visual weight.
- Research card: question, contribution, method, artifact/status.
- Project card: problem, architecture, decision, measured outcome.
- The pair establishes the site's dual emphasis immediately.

#### 3. Research

- X-17 event analysis.
- ADHD sleep/biosignal analysis.
- 2026 construction-worker activity recognition, held as a provisional inventory item until its title, affiliation, contribution, methods, findings, status, and artifacts are confirmed.
- Each teaser includes mentor, status, personal contribution, and one authentic artifact.
- Link to the research index and full dossiers.

#### 4. Selected systems

- Winning XI.
- Who's That?.
- QuickQuant.
- Basketball All Net AI, pending confirmation of its final title, architecture, evaluation, repository, and demo artifacts.
- Lead with architecture or engineering decision rather than promotional impact copy.
- Repositories are assumed complete locally; publish and verify their final GitHub URLs before launch.

#### 5. Methods constellation

A compact, non-card-heavy connective section showing methods shared across work:

- Computer vision
- Signal processing
- Probabilistic modeling
- Machine learning
- Data systems
- Scientific visualization

This should help visitors traverse between Research and Projects without categorizing themselves.

#### 6. Education and evidence

- Degree/institution.
- Research appointments and presentations.
- Selected awards and leadership.
- Link to the full CV.
- Only verified claims appear here.

#### 7. Contact

Use a neutral invitation such as:

> Interested in the research, systems, or ideas behind the work? I would be glad to connect.

Do not mention roles, admissions, recruiting, or application cycles.

## Navigation and route plan

### Primary navigation

1. Research
2. Projects
3. About
4. CV
5. Contact

The identity mark links to `/`. Desktop does not require a separate Home link. Mobile navigation may retain Home if usability testing shows it is clearer.

### Route migration

| Current | Target | Action |
|---|---|---|
| `/` | `/` | Restructure around research and systems evidence |
| none | `/research` | Add research index |
| none | `/research/[slug]` | Add research dossiers |
| `/projects` | `/projects` | Replace shallow grid with structured index |
| none | `/projects/[slug]` | Add engineering case studies |
| `/about` | `/about` | Reframe as intellectual trajectory and collaboration style |
| `/resume` | `/cv` | Add academic/technical HTML CV; redirect old route |
| `/contact` | `/contact` | Simplify and improve trust/failure states |

## Content models

The existing monolithic `siteData.ts` should be decomposed only after the factual model is approved.

### Research record

```ts
type ResearchRecord = {
  slug: string;
  title: string;
  shortTitle: string;
  question: string;
  summary: string;
  institution: string;
  mentors: PersonReference[];
  collaborators?: PersonReference[];
  role: string;
  dates: DateRange;
  funding?: string;
  status: 'ongoing' | 'completed' | 'poster' | 'manuscript' | 'submitted' | 'preprint' | 'published';
  contributions: string[];
  methodology: string[];
  findings: Finding[];
  limitations: string[];
  artifacts: ArtifactLink[];
  sources: SourceReference[];
};
```

Publication status must not be inferred from artifact type. A record may be a completed project with a poster and no publication.

### Project record

```ts
type ProjectRecord = {
  slug: string;
  title: string;
  problem: string;
  context: string;
  role: string;
  dates?: DateRange;
  architecture: ArchitectureSection[];
  implementation: string[];
  decisions: TechnicalDecision[];
  challenges: ChallengeResolution[];
  evaluation: EvaluationRecord[];
  limitations: string[];
  technologies: string[];
  repositoryUrl?: string;
  demoUrl?: string;
  artifacts: ArtifactLink[];
  sources: SourceReference[];
};
```

Metrics must include method, context, and source. A bare number should not be used as a credibility ornament.

### Achievement record

Include stable ID, exact title, organization/event, date, scope, individual/team classification, evidence link, and approved public wording.

## Development phases

### Phase 0 — Production baseline and evidence inventory

**Owner:** Lead + QA  
**Source changes:** The November 16 authorization permits only isolated foundation modules; route and production changes remain excluded

**Checkpoint status (updated November 16, 2026):** Closure was attempted to the limit of available read-only access. Owner-supplied screenshots show a Ready Vercel production deployment from `main` at short SHA `4a65451` and a `homepage-v2` preview at `7b3484a`; this is screenshot evidence, not a newly verified remote state. The current local redesign branch is `phd-portfolio-redesign` at `7b3484a`; that object is available locally, while `4a65451` is not. The owner explicitly authorized isolated local schema and primitive work on the current branch. Production-history reconciliation remains required before integration, preview, or release. The owner identified a current CV for private local evidence extraction, but its external path is outside this workspace's readable filesystem scope; no CV-derived fact was encoded in this pass. Project repositories will be completed and documented separately. Construction and Basketball evidence gaps block only those public records and integrations.

Tasks:

1. Identify Vercel project, production domain, production branch, deployment SHA, and Node version.
2. Compare the deployed site with local branches.
3. Confirm the current CV.
4. Build the claim-to-source matrix.
5. Inventory local research and project artifacts.
6. Map the locally complete repositories to their intended public GitHub URLs.
7. Add the 2026 construction-worker activity-recognition research and basketball AI project to the evidence inventory without inventing missing details.

Acceptance criteria:

- Production baseline is recorded.
- Every existing public claim is verified, provisional, private, or marked for removal.
- Project publication plan and intended URLs are known.

### Phase 1 — Content architecture and factual foundation

**Owner:** Research-content agent  
**Primary boundary:** `src/content/**` after approval

Tasks:

1. Confirm degree, institution, dates, mentors, roles, and research statuses.
2. Create typed research, project, achievement, education, and profile records.
3. Draft the two research dossiers.
4. Draft the 2026 construction activity-recognition dossier only after its confirmation packet is approved.
5. Draft the four engineering case studies, including Basketball All Net AI, from the local repositories and supplied artifacts.
6. Replace promotional assertions with evidence-led descriptions.
7. Produce an approved public-copy packet before UI integration.

Acceptance criteria:

- Research records distinguish poster/project/publication status.
- Every metric has context and a source.
- Every case study identifies personal contribution and limitations.
- Academic and engineering reviewers can both understand the work.

### Phase 2 — Design system and accessible primitives

**Owner:** UX/design agent  
**Primary boundary:** design tokens, `globals.css`, shared primitives

Tasks:

1. Translate Research Observatory into tokens for color, type, spacing, surface, and motion.
2. Reduce repeated card/pill treatments.
3. Create editorial section, metadata, artifact, figure, and link primitives.
4. Add skip-link, focus, active-navigation, and reduced-motion conventions.
5. Define mobile and wide-screen layout rules.
6. Prototype one research artifact and one engineering architecture block.

Acceptance criteria:

- WCAG AA contrast is measured.
- Reduced motion removes nonessential animation.
- Research and project evidence receive equal visual quality.
- The system does not require new heavy dependencies.

### Phase 3 — Research experience

**Owner:** Frontend agent + research-content agent  
**Primary boundary:** `src/app/research/**`, research components

Tasks:

1. Build the research index.
2. Build the X-17 and ADHD/biosignal dossiers.
3. Build the construction activity-recognition dossier only after title, affiliation, contribution, methods, findings, status, and artifact approval.
4. Add figures, poster artifacts, captions, mentors, funding, and status blocks.
5. Add route metadata and appropriate structured data.
6. Cross-link related methods and engineering work.

Acceptance criteria:

- A visitor can identify question, role, methods, status, and artifact within 30 seconds.
- Findings are clearly separated from goals and preliminary interpretation.
- No poster or unpublished project is represented as peer-reviewed publication.

### Phase 4 — Homepage restructuring

**Owner:** Frontend + UX  
**Primary boundary:** `src/app/page.tsx`, active homepage components

Tasks:

1. Implement the approved dual-audience hero.
2. Add the featured work pair.
3. Integrate research, selected systems, methods constellation, education/evidence, and neutral contact sections.
4. Reuse the constellation backdrop in a more restrained editorial role.
5. Remove or retire superseded Engineer/Teammate and self-rating concepts.

Acceptance criteria:

- Identity, institution, domains, research, and projects are discoverable in a short scan.
- No application or employment-seeking language appears.
- Neither research nor engineering is visually subordinate.
- Mobile hierarchy remains clear without animation.

### Phase 5 — Engineering project case studies

**Owner:** Frontend engineer  
**Primary boundary:** `src/app/projects/**`, project components

Tasks:

1. Publish or expose the intended GitHub repositories and confirm URLs.
2. Build the project index and reusable case-study template.
3. Migrate Winning XI, Who's That?, QuickQuant, and the basketball AI project one at a time.
4. Add architecture, implementation decisions, challenges, evaluation, limitations, and artifacts.
5. Link relevant methods back to research.

Acceptance criteria:

- Every repository link resolves publicly or is intentionally labeled private.
- Every displayed metric is reproducible or methodologically explained.
- Each project demonstrates technical decision-making, not only technology selection.
- Project assets are authentic and correctly encoded.

### Phase 6 — About, CV, and contact

**Owner:** Content + frontend  
**Primary boundary:** `/about`, `/cv`, `/contact`

Tasks:

1. Reframe About around intellectual trajectory, interdisciplinary interests, communication, and collaboration.
2. Build an accessible HTML CV and retain PDF download.
3. Group publications, preprints, manuscripts, posters, and presentations accurately.
4. Redirect `/resume` to `/cv` if approved.
5. Simplify contact copy and add privacy, validation, failure, and fallback states.

Acceptance criteria:

- HTML and PDF CV facts match.
- About adds personal context without duplicating the homepage or CV.
- Contact remains personable but audience-neutral.

### Phase 7 — SEO, performance, cleanup, and CI

**Owner:** QA + frontend  
**Primary boundary:** metadata, route utilities, CI, asset pipeline

Tasks:

1. Add canonical configuration, `metadataBase`, icons, Open Graph assets, sitemap, robots, and JSON-LD.
2. Optimize the portrait and correct image extensions/MIME types.
3. Remove approved dead components and reconcile documentation.
4. Add type, lint, build, and link checks to CI.
5. Add targeted component or route tests where they reduce release risk.

Acceptance criteria:

- Clean CI build from the lockfile.
- No broken internal/external links.
- Correct asset types and acceptable payloads.
- No false publication schema or preview indexing.

### Phase 8 — Browser QA and controlled release

**Owner:** QA + lead

Tasks:

1. Test responsive layouts, keyboard, screen reader, zoom, reduced motion, form states, and downloadable artifacts.
2. Review the site from both a faculty and technical-hiring perspective.
3. Create and approve a Vercel preview.
4. Record the release SHA and rollback target.
5. Promote only after explicit approval.

Acceptance criteria:

- All gates in the audit verification checklist pass.
- Both visitor perspectives can find relevant evidence without audience-specific messaging.
- Production smoke tests pass on the custom domain.

## Work-package boundaries and agent ownership

| Agent | Owns | Must not concurrently edit |
|---|---|---|
| Research-content | Content schemas, claim matrix, research copy, CV copy | Route implementation while frontend agent is active |
| UX/design | Tokens, typography, primitives, motion, responsive behavior | Content records |
| Frontend | Routes, page composition, metadata integration | Design tokens during UX token pass |
| QA | CI, test harness, link/accessibility/performance checks | Production configuration without lead approval |
| Lead | Integration, merge order, scope, factual and deployment approval | Large feature implementation unless reassigned |

### Dependency graph

```text
Phase 0: verified baseline and evidence
  └── Phase 1: content model and approved copy
       ├── Phase 2: design system
       └── artifact preparation
            ├── Phase 3: research
            ├── Phase 4: homepage
            └── Phase 5: projects
                 └── Phase 6: about, CV, contact
                      └── Phase 7: SEO, performance, CI
                           └── Phase 8: QA and release
```

Research and design preparation may run in parallel after Phase 0. Route implementation must wait for stable content fields and design primitives.

The November 16 authorization permits `src/content/foundation/**`, `src/design-system/**`, and `src/components/foundation/**` work before every Phase 0 release gate is closed, provided current routes remain unchanged and incomplete records remain nonpublic.

## Approval gates

### Gate A — Before source implementation

The local foundation exception above is approved. Approval remains required before route or public-copy integration for:

- Final degree/institution wording.
- Hero headline and supporting copy.
- Public research descriptions and statuses.
- Final design moodboard/direction interpretation.
- Claim-to-source matrix.

### Gate B — Before repository publication

Approval required for:

- Which local projects become public.
- Repository names and URLs.
- Removal of secrets, private data, licensed data, or sensitive history.
- README and reproducibility expectations.

### Gate C — Before preview release

Approval required for:

- Homepage hierarchy and visual review.
- Research and project factual review.
- CV synchronization.
- Contact form behavior and privacy copy.

### Gate D — Before production

Approval required for:

- Production SHA.
- Vercel project and production branch.
- Domain and metadata configuration.
- Rollback deployment.

## Definition of done

The redesign is complete only when:

- Research and Projects are separately discoverable and naturally cross-linked.
- The homepage gives research and engineering comparable prominence.
- No public copy announces an application or employment search.
- Every publication status and measurable claim is accurate.
- All intended project repository links work.
- Research pages expose question, method, contribution, findings/status, limitations, and artifacts.
- Project pages expose architecture, implementation, decisions, challenges, evaluation, limitations, and artifacts.
- HTML and PDF CV agree.
- Accessibility, reduced motion, responsive behavior, performance, links, metadata, and production build are verified.
- A Vercel preview is approved and a rollback target is recorded before deployment.

## Immediate next step when implementation is authorized

Implement the authorized local content schemas, readiness/validation selectors, semantic tokens, and isolated accessible primitives. Do not connect them to current routes until public-copy approvals and evidence thresholds are satisfied. Reconcile `4a65451` with local history before any integration, preview, or release; do not infer production state from stale local refs.

## Local foundation checkpoint — November 16, 2026

Implemented without route integration:

- Typed evidence, readiness, research, project, output, and taxonomy models under `src/content/foundation/`.
- Separate research lifecycle and output/publication statuses.
- Public/readiness selectors and repository validation, including publication-authority and dangling-reference checks.
- Evidence-safe X-17 and ADHD summary records with presented posters classified separately from publications.
- Nonpublic inventory records for construction activity recognition, Basketball All Net AI, Winning XI, Who's That?, and QuickQuant.
- Purpose-based token contracts under `src/design-system/` and isolated accessible primitives under `src/components/foundation/`.

The new modules are not imported by current routes. The managed environment blocks Node/npm before compiler startup with an `EPERM lstat` error on the parent user directory, so no successful type or production build result is claimed. Run these ordinary PowerShell commands in an unrestricted local shell:

```powershell
Set-Location '<portfolio-workspace>'
.\node_modules\.bin\tsc.cmd --noEmit --incremental false
npm run build
```

The external CV source was not readable from the managed workspace. Keep the original and its private details outside Git; perform a later private evidence pass through an approved readable location without committing the source document.

Independent QA passed the authorized local-foundation scope by inspection: privacy boundaries, record references, public selectors, output-status safeguards, accessible semantics, and route isolation are intact. Runtime type/build verification remains pending only because of the documented environment restriction. During later route integration, consume public selector results on the server; never pass the raw repository containing private inventory records into client components.

