# Phase 1 Content Architecture Specification

**Status:** Specification approved; isolated schema, selectors, validation, and evidence-safe seed records implemented locally November 16, 2026; route integration not started  
**Strategy:** Research Observatory with dual academic/industry discoverability  
**Evidence checkpoint:** [phase-0-closure-checklist.md](./phase-0-closure-checklist.md)

## Purpose

The content layer must let research reasoning and engineering judgment coexist in one evidence-led narrative:

- Research emphasizes question, methodology, contribution, validated findings, limitations, and artifacts.
- Engineering emphasizes problem, architecture, implementation decisions, challenges, evaluation, limitations, and artifacts.
- Public copy never announces an admissions or employment search.
- Missing facts are omitted, not replaced by inference or promotional language.

## Evidence and review model

Every externally meaningful claim carries provenance independently of the page that renders it.

```ts
type EvidenceLevel =
  | 'authoritative-public'
  | 'verified-local'
  | 'user-confirmed'
  | 'provisional'
  | 'unsupported'
  | 'withdrawn';

type ReviewState =
  | 'unreviewed'
  | 'needs-owner-confirmation'
  | 'needs-collaborator-approval'
  | 'approved-public'
  | 'do-not-publish';

type SourceReference = {
  id: string;
  label: string;
  kind:
    | 'institutional-page'
    | 'official-results'
    | 'paper'
    | 'preprint'
    | 'poster'
    | 'presentation'
    | 'repository'
    | 'report'
    | 'dataset'
    | 'demo'
    | 'cv'
    | 'owner-confirmation'
    | 'local-artifact';
  url?: string;
  localPath?: string;
  accessedOn?: string;
  notes?: string;
};

type EvidenceClaim = {
  id: string;
  text: string;
  evidenceLevel: EvidenceLevel;
  reviewState: ReviewState;
  sourceIds: string[];
  scope?: 'individual' | 'team' | 'institution';
  qualification?: string;
};
```

Rules:

1. Provisional, unsupported, withdrawn, and `do-not-publish` claims never render publicly.
2. User confirmation establishes existence, not methods, metrics, affiliations, or publication status.
3. Team outcomes use team scope; personal contribution is a separate claim.
4. Numerical claims require a source, method, and conditions.
5. Page summaries derive only from approved public claims.

## Readiness tiers

```ts
type ContentReadiness =
  | 'inventory-only'
  | 'summary-ready'
  | 'case-study-ready'
  | 'featured-ready';
```

| Tier | Meaning | Public eligibility |
|---|---|---|
| `inventory-only` | Existence known; substantive facts incomplete | Internal planning only |
| `summary-ready` | Identity, classification, and safe summary approved | Index/CV listing |
| `case-study-ready` | Contribution, methods/architecture, status, limitations, and artifact approved | Detail page |
| `featured-ready` | Case-study-ready plus strong visual and evidence-led summary | Homepage feature |

Readiness is explicit. It is not inferred from field count.

## Shared primitives

```ts
type DateRange = {
  start: string;
  end?: string;
  ongoing?: boolean;
  display?: string;
};

type PersonReference = {
  name: string;
  role?: string;
  organization?: string;
  url?: string;
};

type OrganizationReference = {
  name: string;
  unit?: string;
  url?: string;
};

type Metric = {
  label: string;
  value: string;
  method: string;
  conditions?: string;
  sourceIds: string[];
  reviewState: ReviewState;
};

type MediaAsset = {
  id: string;
  path: string;
  kind: 'image' | 'figure' | 'diagram' | 'video' | 'document';
  alt: string;
  caption?: string;
  credit?: string;
  permission: 'owned' | 'approved' | 'public-domain' | 'unknown';
};
```

Taxonomy terms use stable IDs and one group: domain, method, technology, application, or artifact type.

## Profile and education

```ts
type Profile = {
  name: string;
  shortName?: string;
  positioning: string;
  summary: string;
  institution: OrganizationReference;
  educationIds: string[];
  domainIds: string[];
  email: string;
  links: {
    github?: string;
    linkedin?: string;
    scholar?: string;
    orcid?: string;
    institutionalProfile?: string;
  };
  portraitAssetId?: string;
  sourceIds: string[];
  readiness: ContentReadiness;
};

type EducationRecord = {
  id: string;
  institution: OrganizationReference;
  degree: string;
  field: string;
  secondaryField?: string;
  relationship?: 'double-major' | 'dual-degree' | 'minor' | 'concentration';
  dateRange: DateRange;
  expectedGraduation?: string;
  honors?: string[];
  selectedCoursework?: string[];
  sourceIds: string[];
  reviewState: ReviewState;
};
```

Required for public profile: name, institution, exact degree wording, audience-neutral positioning, and valid contact. GPA, coursework, honors, Scholar/ORCID links, and portrait replacement are optional.

## Research

```ts
type ResearchStatus =
  | 'ongoing'
  | 'completed-unpublished'
  | 'poster-presented'
  | 'manuscript-in-preparation'
  | 'submitted'
  | 'preprint'
  | 'peer-reviewed-published';

type Finding = {
  statement: string;
  status: 'validated' | 'preliminary' | 'hypothesis' | 'goal';
  method?: string;
  sourceIds: string[];
  reviewState: ReviewState;
};

type ResearchRecord = {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  question: string;
  plainLanguageSummary: string;
  organization: OrganizationReference;
  mentors: PersonReference[];
  collaborators?: PersonReference[];
  role: string;
  dateRange: DateRange;
  funding?: string;
  status: ResearchStatus;
  contributionClaims: EvidenceClaim[];
  methodology: string[];
  findings: Finding[];
  limitations: string[];
  artifactIds: string[];
  taxonomyIds: string[];
  sourceIds: string[];
  readiness: ContentReadiness;
  featured: boolean;
};
```

Validation:

- Peer-reviewed publication requires a DOI or authoritative venue page.
- Preprint requires an accessible preprint record.
- A poster never implies publication.
- Preliminary findings always render their qualification.
- A collective abstract cannot establish individual contribution.
- `featured: true` requires `featured-ready`.

### Current research readiness

| Work | Tier | Safe now | Needed next |
|---|---|---|---|
| X-17 event analysis | `summary-ready` | Title, MSU context, mentor, funding, public methods, research/poster classification | Dates, contribution, current status, artifact |
| ADHD sleep/biosignal analysis | `summary-ready` | Title, mentor, funding, URA dates, public methods, preliminary/poster classification | Contribution, final status, artifact |
| 2026 construction-worker activity recognition | `inventory-only` | User-confirmed existence and provisional domain | Official title, lab/mentor, dates, modality, data provenance, contribution, methods, findings, status, artifacts |

## Engineering projects

```ts
type TechnicalDecision = {
  question: string;
  choice: string;
  rationale: string;
  alternatives?: string[];
  tradeoffs?: string[];
  sourceIds?: string[];
};

type ChallengeResolution = {
  challenge: string;
  approach: string;
  result?: string;
  remainingLimitations?: string[];
};

type EvaluationRecord = {
  question: string;
  protocol: string;
  datasetOrWorkload?: string;
  metrics: Metric[];
  resultSummary?: string;
  limitations: string[];
};

type ProjectRecord = {
  id: string;
  slug: string;
  title: string;
  shortTitle?: string;
  problem: string;
  context: string;
  role: string;
  dateRange?: DateRange;
  architecture: {
    summary: string;
    components: string[];
    dataFlow?: string[];
  };
  implementation: string[];
  decisions: TechnicalDecision[];
  challenges: ChallengeResolution[];
  evaluations: EvaluationRecord[];
  limitations: string[];
  technologyIds: string[];
  artifactIds: string[];
  repositoryUrl?: string;
  demoUrl?: string;
  sourceIds: string[];
  readiness: ContentReadiness;
  featured: boolean;
};
```

Validation:

- A project can exist without a public repository, but public copy must not imply otherwise.
- Production, real-time, one-shot, scale, latency, and accuracy claims require an approved evaluation record.
- Repository URLs pass link validation before rendering.
- Featured projects require architecture, one technical decision, limitations, and one authentic artifact.

### Current project readiness

| Work | Tier | Safe now | Needed next |
|---|---|---|---|
| Winning XI | `inventory-only` | User-confirmed existence and working problem/title | Repository path, role, architecture, benchmark/competition evidence, artifacts |
| Who's That? | `inventory-only` | User-confirmed existence and working problem/title | Repository path, privacy/data details, architecture, hardware/runtime evaluation, artifacts |
| QuickQuant | `inventory-only` | User-confirmed existence and working problem/title | Repository path, ingestion/licensing, architecture, workload benchmark, artifacts |
| Basketball All Net AI | `inventory-only` | User-confirmed existence; locally named shot-detection concept | Final title/status, repository, vision/event architecture, dataset, runtime, evaluation, privacy, demo |

## Outputs and artifacts

```ts
type OutputStatus =
  | 'internal'
  | 'poster'
  | 'talk'
  | 'report'
  | 'demo'
  | 'repository'
  | 'dataset'
  | 'manuscript'
  | 'submitted'
  | 'preprint'
  | 'peer-reviewed-publication';

type ArtifactRecord = {
  id: string;
  title: string;
  status: OutputStatus;
  date?: string;
  authors?: PersonReference[];
  venue?: string;
  citation?: string;
  doi?: string;
  url?: string;
  assetId?: string;
  relatedResearchIds?: string[];
  relatedProjectIds?: string[];
  sourceIds: string[];
  reviewState: ReviewState;
};
```

CV sections derive from status. Posters, talks, manuscripts, preprints, and publications remain separate. Artifact permission is required before embedding.

## Experience and achievements

```ts
type ExperienceRecord = {
  id: string;
  organization: OrganizationReference;
  title: string;
  category: 'research' | 'engineering' | 'teaching' | 'leadership' | 'service';
  dateRange: DateRange;
  summary: string;
  contributionClaims: EvidenceClaim[];
  relatedResearchIds?: string[];
  relatedProjectIds?: string[];
  sourceIds: string[];
  readiness: ContentReadiness;
};

type AchievementRecord = {
  id: string;
  title: string;
  organizationOrEvent: string;
  date: string;
  classification: 'individual-award' | 'team-award' | 'placement' | 'recognition' | 'leadership';
  scope: 'individual' | 'team' | 'institution';
  description: string;
  evidenceClaimIds: string[];
  sourceIds: string[];
  reviewState: ReviewState;
};
```

Research appointments link to Research records instead of duplicating findings. Team titles never render as individual championships. Unverified debate, datathon, and RA quantities remain hidden or use approved nonnumeric wording.

## Contact

```ts
type ContactRecord = {
  email: string;
  formProvider?: 'formspree';
  formId?: string;
  invitation: string;
  privacyNote?: string;
  fallbackMessage: string;
  responseTimeClaim?: EvidenceClaim;
  socialLinks: { github?: string; linkedin?: string };
};
```

Language invites discussion of research, systems, collaboration, or ideas—not admissions or job-search conversations.

## Route eligibility

| Route | Records | Minimum eligibility |
|---|---|---|
| `/` | Profile, selected Research/Projects/Experience | `featured-ready` and approved claims |
| `/research` | Research index | `summary-ready` |
| `/research/[slug]` | Research plus Artifacts | `case-study-ready` |
| `/projects` | Project index | `summary-ready` |
| `/projects/[slug]` | Project plus Artifacts | `case-study-ready` |
| `/about` | Profile, Education, Experience, approved media | Approved public records |
| `/cv` | Education, Experience, Outputs by status, Projects, Achievements | Approved records only |
| `/contact` | Contact | Valid email and fallback required |

Cross-links use stable taxonomy IDs and explicit related-record IDs, not matching display strings.

## Conceptual repository organization

```text
src/content/
├── profile.ts
├── education.ts
├── research.ts
├── projects.ts
├── artifacts.ts
├── experience.ts
├── achievements.ts
├── contact.ts
├── taxonomy.ts
├── sources.ts
└── schema.ts
```

TypeScript modules remain preferable unless content volume or nondeveloper editing demonstrates a need for a CMS.

## Global validation rules

1. IDs and slugs are unique and stable.
2. Referenced source, artifact, taxonomy, and related-record IDs exist.
3. External URLs use HTTPS and pass pre-release link checking.
4. Date ranges are consistent; ongoing records omit completion claims.
5. Publication labels derive from enums, not prose.
6. Metrics include method, conditions, and evidence.
7. Findings distinguish validated, preliminary, hypothesis, and goal.
8. Individual contribution is never inferred from team language.
9. Incomplete fields do not create placeholder UI.
10. Featured selectors reject records below `featured-ready`.
11. Evidence media requires alt text, caption, credit, and permission.
12. Public summaries contain no application or job-search language.
13. CI should reject dangling references, unsupported featured content, invalid status transitions, and public provisional claims.

## Blocking and deferrable inputs

### Blocks integration or public content

- Production branch/deployed SHA reconciliation: blocks route integration, preview, and release, not the authorized isolated schema foundation.
- Degree wording and graduation date: block final Profile/Education copy.
- Current CV: identified for private evidence extraction but outside this workspace's readable scope; access and owner approval still block public CV/Experience/Achievement rendering.
- Project repository evidence: being prepared separately and blocks only affected case-study population and integration.
- X-17/ADHD contributions/status/artifacts: block their detail pages, not indexes.
- Construction packet: blocks that public record only.
- Basketball packet: blocks that public record only.

### Deferrable

- GPA, coursework, scholarships, optional honors.
- Scholar/ORCID links.
- Replacement portrait and ambient photography.
- Final GitHub URLs while records remain nonpublic.
- Optional videos.
- Unsupported metrics and awards; omit until supported.
- Final OG imagery and SEO prose.

## Phase 1 readiness

- Content/evidence schema: **authorized for isolated local implementation**.
- Taxonomy and validation specification: **authorized for isolated local implementation**.
- Inventory record stubs: **authorized; incomplete records must remain nonpublic**.
- Final Profile/Education: **private review; blocked from rendering by degree wording and owner approval**.
- X-17/ADHD index summaries: **nearly ready; owner wording approval needed**.
- X-17/ADHD dossiers: **blocked per item**.
- Construction public content: **blocked per item**.
- Four project case studies: **blocked per item on repository/evidence access**.
- Homepage featured selection: **blocked until one Research and one Project record are featured-ready**.

