# Phase 0 Production and Evidence Inventory

**Checkpoint date:** November 12, 2026  
**Scope:** Read-only production-baseline, claim, and artifact investigation  
**Strategy:** [audit.md](./audit.md)  
**Execution plan:** [implementation-plan.md](./implementation-plan.md)

**Closure checklist:** [phase-0-closure-checklist.md](./phase-0-closure-checklist.md)

## Outcome

Phase 0 has been investigated to the limit of available read-only access, but its exit criteria are not yet satisfied.

The Research Observatory strategy remains unchanged. The investigation adds two work items to the inventory:

- **2026 construction-worker activity-recognition research** — user-confirmed research, substantive details pending.
- **Basketball All Net AI** — user-confirmed engineering project with a locally verified one-line description, substantive details and artifacts pending.

No application code, dependencies, Git refs, remote state, deployment configuration, or production deployment was changed.

## Investigation ownership

- **Production-baseline agent:** local Git state, public repository signals, DNS, and deployment uncertainty.
- **Research-evidence agent:** public/source evidence for the 2026 construction research and basketball project.
- **Local-artifact agent:** scoped inventory of the portfolio and immediate `Website` sibling directories.
- **Lead agent:** claim taxonomy, strategy preservation, unresolved gates, and planning-document synthesis.

All delegated investigations were read-only.

## Production baseline

### Verified locally

| Item | Finding |
|---|---|
| Current branch | `phd-portfolio-redesign` |
| Current HEAD | `7b3484a0cdda4ba7173236ca3f82a50c44a4873f` |
| HEAD date | June 8, 2026 |
| Local `homepage-v2` | `7b3484a` |
| Local `origin/homepage-v2` | `7b3484a` |
| Local `main` | `9ed098e` |
| Local `origin/main` | `9ed098e`; known to be stale relative to public repository signals |
| Local history | `9ed098e` → `661b6bf` → `7b3484a` |
| Current branch upstream | None configured |
| Remote | `git@github.com:Sherap24/Website.git` |
| Deployment metadata | No `.vercel`, `vercel.json`, `.github`, or `.openai` deployment metadata found |
| Working tree | Application files clean; planning `docs/` are untracked |

### Verified public and DNS signals

| Item | Finding | Confidence/limit |
|---|---|---|
| Public repository | `Sherap24/Website` | Verified |
| Public default branch | GitHub displays `main` | Verified from public repository page |
| Public history | GitHub displays five commits and V2-era README content | Verified crawl; exact SHA unavailable |
| Advertised deployment | `website-xi-ashy-93.vercel.app` | Verified from repository About metadata |
| Apex DNS | `asahilamasherpa.com` resolves to `216.198.79.1` | DNS verified; deployment health not proven |
| `www` DNS | CNAME to `27f24bdd4e186403.vercel-dns-017.com` | Confirms Vercel-managed DNS for `www` |
| Vercel alias DNS | `website-xi-ashy-93.vercel.app` resolves to Vercel infrastructure | Hosting signal only |

### What could not be verified

- Exact current SHA of public `main` or `homepage-v2`.
- Which GitHub branch Vercel treats as production.
- Exact deployed commit, deployment ID, deployment timestamp, and rollback target.
- Whether apex, `www`, and the Vercel alias currently serve the same healthy deployment.
- Canonical redirect behavior among the three hostnames.
- Vercel project ID, account/team owner, Node version, and build settings.
- Desired merge target and upstream for `phd-portfolio-redesign`.

SSH access was unavailable, HTTPS network access for Git refs was blocked, and no fetch/pull was performed. The available browser could not load the live domains. DNS resolution must not be treated as a successful HTTP health check.

A later closure attempt found GitHub CLI installed but its saved `Sherap24` token invalid; GitHub API sockets were also blocked. Vercel CLI is not installed. These checks produced no new remote or deployment SHA and did not modify authentication, refs, remotes, or production state.

### Production release gate

Before implementation or release branching:

1. Open authenticated GitHub and record remote `main` and `homepage-v2` SHAs.
2. Open Vercel project settings and record the project/team owner and production branch.
3. Record the latest successful production deployment ID, SHA, timestamp, Node version, and domains.
4. Verify apex/`www` redirect and canonical behavior in a browser.
5. Record the currently available rollback deployment.
6. Decide whether `phd-portfolio-redesign` should track remote `main` or a new implementation branch from the deployed SHA.

Local `origin/main` must not be used as the implementation or release baseline until this gate is completed.

## Local artifact inventory

### Scope inspected

- The portfolio workspace root
- Immediate children of the workspace's parent project directory
- Immediate contents and archive listing of `Website\Other stuff`

No unrelated personal directories were scanned.

### Assets found

| Item | Local evidence | Readiness |
|---|---|---|
| Winning XI | Site copy plus `public/projects/winning-xi.png` | Narrative/graphic only in scope; repository not found |
| Who's That? | Site copy plus `public/projects/whos-that.png` | Narrative/graphic only in scope; repository not found |
| QuickQuant | Site copy plus `public/projects/quickquant.png` | Narrative/graphic only in scope; repository not found |
| Basketball All Net AI | One current-focus sentence in `src/content/siteData.ts` | Provisional narrative only |
| X-17 research | Site claim and public academic evidence | No local poster, figure, report, or code found |
| ADHD/biosignal research | Site claim and public academic evidence | No local poster, figure, report, or code found |
| 2026 construction research | User confirmation only within inspected scope | No local document, figure, report, code, or CV entry found |
| CV/resume | `public/resume.pdf`, 155,928 bytes, modified February 3, 2026 | Presence verified; content and currency unverified |
| Headshot | `public/headshot.png`, approximately 2.3 MB | Present; optimization required later |
| About photography | Three existing photographs | Present; permissions/captions not assessed |

No separate project repositories were found under the approved search scope. This does not contradict the user's statement that the projects exist locally; they may be stored elsewhere. Their paths should be supplied or scoped explicitly for the next evidence pass.

The older `Other stuff\portfolio.zip` contains an earlier portfolio snapshot with the same three project graphics and resume, not additional research or project artifacts.

## Research inventory

### Tracking the Invisible: The Search for the X-17 Boson

| Field | Phase 0 status |
|---|---|
| Existence/title | Externally verified |
| Institution | Mississippi State University context verified |
| Mentor | Jaspreet Randhawa, verified |
| Funding | Strategic Research Initiative, verified |
| Methods described publicly | AT-TPC 3D point-cloud visualization, clustering, event separation, interactive examination workflow |
| Individual contribution | Needs explicit confirmation; public abstract uses collective language |
| Findings/status | Research/poster verified; publication not verified |
| Local artifacts | Not found in inspected scope |

### The Restless Brain: Unmasking ADHD's Hidden Sleep Patterns

| Field | Phase 0 status |
|---|---|
| Existence/title | Externally verified |
| Mentor | Haifeng Wang, verified |
| Funding | ORED Undergraduate Research Program, verified |
| Research appointment | Undergraduate Research Assistant in biometric signal processing, August 2024–August 2025, externally verified |
| Methods described publicly | EEG processing, sleep-stage classification, spectral-band extraction, statistical comparison |
| Individual contribution | Needs explicit confirmation; public abstract uses collective language |
| Findings/status | Preliminary/ongoing findings described; poster verified; publication not verified |
| Local artifacts | Not found in inspected scope |

### 2026 construction-worker activity recognition

**Inventory classification:** User-confirmed research item; public-facing details unresolved.

No authoritative public result or local artifact in the approved scope connected Asahi to this work. Generic construction-activity-recognition publications must not be associated with the project.

Required confirmation packet:

1. Official/public-facing title.
2. Research appointment and start/end dates in 2026.
3. Institution, lab, mentor, collaborators, and coauthors.
4. Problem statement and intended application.
5. Data modality: video, pose, IMU, multimodal, or another source.
6. Dataset provenance, privacy/consent constraints, activity taxonomy, and evaluation split.
7. Models, baselines, and Asahi's exact research/implementation contribution.
8. Validated findings with metrics, uncertainty, and limitations.
9. Status: ongoing, completed, poster, manuscript, submitted, preprint, or published.
10. Approved repository, paper, poster, demo, figures, or report.

Until this packet is approved, the item may appear in internal planning but must not receive public claims, affiliations, methods, metrics, or publication labels.

## Engineering-project inventory

### Winning XI

- User confirms the project exists locally and is ready for eventual GitHub publication.
- Current public URL is broken.
- Existing site claims 20+ years of data, 10,000+ simulations, two second-place finishes, and bookmaker outperformance.
- Repository, benchmark method, competition records, and public artifact paths remain unresolved.

### Who's That?

- User confirms the project exists locally and is ready for eventual GitHub publication.
- Current public URL is broken.
- Existing site claims one-shot identity recognition and sub-100 ms inference.
- Repository, hardware/runtime context, dataset/privacy handling, evaluation, and public artifact paths remain unresolved.

### QuickQuant

- User confirms the project exists locally and is ready for eventual GitHub publication.
- Current public URL is broken.
- Existing site claims 1,000+ articles/day and sub-second semantic retrieval.
- Repository, ingestion source, benchmark conditions, data/licensing constraints, and public artifact paths remain unresolved.

### Basketball All Net AI

**Inventory classification:** User-confirmed engineering project; existing local copy provides a provisional working name and problem only.

Locally verified current wording describes real-time computer vision for all-net shot detection and a planned project/app release. Not yet verified:

- Final project title and completion state.
- Repository and demo URL.
- Detection, tracking, pose, or temporal-event architecture.
- Dataset and annotation process.
- Device, camera, and runtime target.
- Evaluation protocol, latency, precision/recall, and robustness.
- User testing or deployment status.
- Privacy handling for recorded players.

Recommended eventual case-study focus:

- Vision pipeline and temporal shot-event logic.
- Camera/environment assumptions.
- Technical decisions and rejected approaches.
- Rim/net/player occlusion and other edge cases.
- Evaluation methodology and demo artifacts.

Treat this as an engineering project, not research or a production system, unless later evidence supports a different classification.

## Claim-to-source matrix

Status definitions:

- **Verified:** Supported by repository inspection or an authoritative public source.
- **User-confirmed:** Confirmed by the user, but supporting details/artifacts are not yet available in scope.
- **Provisional:** Present in current site copy; requires evidence or narrower wording.
- **Incorrectly classified:** Evidence supports a different status than current wording.

| Claim/work item | Status | Evidence available | Required action |
|---|---|---|---|
| Computer Science student at MSU | Verified | 2025 symposium booklet | Confirm exact current degree wording and dates |
| Mathematics degree/major status | User-confirmed context | No authoritative artifact in scope | Confirm exact dual-degree/double-major/minor wording |
| Two 2025 research posters | Verified | MSU symposium booklet | Obtain poster files and individual-contribution approval |
| X-17 research project | Verified | MSU symposium abstract | Confirm dates, contribution, current status, artifacts |
| ADHD sleep/biosignal project | Verified | Symposium abstract and faculty profile | Confirm contribution and final status; retain preliminary language |
| “Published research” for 2025 projects | Incorrectly classified | Poster/research evidence, no publication evidence | Replace with research/poster wording unless paper evidence is supplied |
| 2026 construction activity-recognition research | User-confirmed | No local/public authoritative evidence found | Complete research confirmation packet |
| Winning XI exists and is locally complete | User-confirmed | Site copy/graphic; user statement | Supply scoped local path, publish/sanitize repository, verify URL |
| Winning XI metrics/outperformance | Provisional | Current copy only | Supply benchmark, competition, and methodology evidence |
| Who's That? exists and is locally complete | User-confirmed | Site copy/graphic; user statement | Supply scoped local path, publish/sanitize repository, verify URL |
| `<100ms` one-shot recognition | Provisional | Current copy only | Supply hardware, test protocol, dataset/privacy, and evaluation |
| QuickQuant exists and is locally complete | User-confirmed | Site copy/graphic; user statement | Supply scoped local path, publish/sanitize repository, verify URL |
| `1,000+` articles/day and `<1s` retrieval | Provisional | Current copy only | Supply ingestion/benchmark conditions and evidence |
| Basketball All Net AI exists | User-confirmed; locally named | `siteData.ts` current-focus sentence | Supply repository/artifacts and confirmation packet |
| Basketball real-time/all-net detection claims | Provisional | Current copy only | Define architecture, runtime, data, evaluation, and privacy |
| 2024 MSU debate team national title participation | Verified | MSU annual report/team listing | Phrase as team result unless individual award evidence is supplied |
| “2× National IPDA Debate Champion” / Best Speaker | Provisional | No exact individual evidence found in audit | Supply result pages/certificates and exact team/individual scope |
| Datathon runner-up twice / `$1M+` allocation | Provisional | Current copy only | Supply event, years, team role, problem, placement, and amount meaning |
| Resident Advisor / 100+ residents | Provisional | Current copy only | Supply dates, role confirmation, and basis for count |
| Current CV | Unresolved | PDF exists, modified February 3, 2026 | Confirm currency and reconcile against source records |

## Phase 0 exit criteria

| Criterion | Status | Blocking issue |
|---|---|---|
| Production baseline recorded | **Blocked** | Exact Vercel project, production branch, deployed SHA, deployment health, and rollback target unknown |
| Every public claim classified | **Complete for current source copy** | Several claims remain provisional and cannot ship unchanged |
| Local research/project artifacts inventoried | **Complete within approved scope** | User project repositories appear to be stored outside inspected directories |
| Current CV confirmed | **Blocked** | PDF contents/currency not confirmed |
| Project publication plan and URLs known | **Blocked** | Local paths and final GitHub URLs not supplied |
| 2026 construction research packet | **Blocked** | All substantive fields and artifacts pending |
| Basketball project packet | **Blocked** | Architecture, evaluation, repository, and artifacts pending |

## Required user/owner inputs to close Phase 0

1. Authenticated Vercel project details and latest production deployment record.
2. Authenticated GitHub remote SHAs or permission to refresh remote refs in a later session.
3. Exact Computer Science and Mathematics degree wording and graduation date.
4. Confirmation that `public/resume.pdf` is current, or a replacement CV.
5. Scoped filesystem paths for the local project repositories.
6. Intended GitHub repository names/visibility and confirmation that they are sanitized for publication.
7. The construction research confirmation packet.
8. The basketball AI confirmation packet.
9. Supporting records for project metrics, debate awards, datathon claims, and RA scope.

## Recommended next action

**Authorization update (November 16, 2026):** The owner authorized isolated local Phase 1 schemas and a limited Phase 2 design-system foundation on `phd-portfolio-redesign` at `7b3484a`. Owner-supplied Vercel screenshots report production on `main` at short SHA `4a65451` with status Ready and a `homepage-v2` preview at `7b3484a`; treat this as screenshot evidence only. The production object is not available locally, so reconciliation remains required before integration, preview, or release. Project repositories are being completed and documented separately and block only their public content and integrations. The current CV is available as a private local source; its path, original file, contact details, and private evidence must remain outside Git and browser-delivered content.

