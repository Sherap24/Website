# Phase 2 Research Observatory Design-System Specification

**Status:** System-level specification approved; isolated semantic tokens and essential accessible primitives implemented locally November 16, 2026; route integration not started  
**Content dependency:** [content-architecture-spec.md](./content-architecture-spec.md)  
**Closure gate:** [phase-0-closure-checklist.md](./phase-0-closure-checklist.md)

## Direction

The design remains **Research Observatory**: premium editorial, cinematic, evidence-led, restrained, and equally useful to research faculty and technical hiring teams without creating separate audience funnels.

Research artifacts, architecture diagrams, plots, interfaces, and code-derived visuals carry the experience. Nature/space atmosphere frames the evidence rather than replacing it.

## Principles

1. **Evidence before ornament** — authentic artifacts and technical explanation receive the strongest hierarchy.
2. **Editorial progression, not dashboard repetition** — use asymmetry, whitespace, figures, and typography instead of endless equal cards and pills.
3. **One practice, two modes** — Research and Projects share a visual grammar while exposing different evidence.
4. **Explicit status** — ongoing work, posters, manuscripts, preprints, publications, demos, and private repositories use visible text labels, never color alone.
5. **Cinematic restraint** — atmosphere and motion add continuity without delaying reading or interaction.
6. **Progressive enhancement** — navigation, content, artifacts, CV, and contact remain usable without animation and with minimal client JavaScript.

## Semantic tokens

Persona-oriented names such as `engineer` and `teammate` should be replaced by purpose-oriented semantics. Existing colors may seed implementation, but all final combinations require measured contrast.

### Color roles

```text
color.surface.canvas       Deep ink/navy page background
color.surface.raised       Primary content surface
color.surface.inset        Figures, code, metadata, and technical panels
color.surface.overlay      Navigation/overlay surface

color.text.primary         Warm ivory
color.text.secondary       Cool neutral explanatory copy
color.text.muted           Metadata, still contrast compliant
color.text.inverse         Text on solid light/accent surfaces

color.border.subtle        Quiet section and figure boundaries
color.border.strong        Interactive/emphasized boundaries
color.focus                Dedicated high-contrast focus indicator

color.accent.research      Muted violet
color.accent.systems       Ember
color.accent.evidence      Dusk gold
color.accent.context       Moss
color.accent.neutral       Cool slate
color.accent.danger        Validation/error only
color.accent.success       Confirmed success only
```

Rules:

- Accents identify relationships, not visitor types.
- Status always includes text.
- Primary button text meets 4.5:1 unless it qualifies as large text.
- Secondary text meets 4.5:1 on every used surface.
- Decorative constellation lines may be low contrast only when irrelevant and hidden from assistive technology.

### Typography

Use at most two families:

- Display/editorial: retain Playfair Display initially or evaluate one alternative through `next/font`.
- Body/interface: retain Inter initially or select a comparably legible sans serif.

No remote runtime font request. Limit subsets, weights, and styles.

```text
type.display-xl    fluid hero title, about 40–72px
type.display-lg    page title, about 36–56px
type.heading-1     section title, about 30–44px
type.heading-2     subsection title, about 24–32px
type.heading-3     work/artifact title, about 19–24px
type.body-lg       introductory prose, about 18–20px
type.body          reading text, 16–18px
type.body-sm       supporting text, 14–16px
type.label         metadata, 12–14px
type.code          technical values/code, 13–15px
```

Rules:

- Prose line length: 60–75 characters.
- Body line height: 1.55–1.75.
- Uppercase tracking is limited to short labels.
- Major sizes use fluid `clamp()` behavior.
- Semantic heading order is independent of visual size.

### Spacing

Use a 4px base with semantic steps:

```text
space.1   4px
space.2   8px
space.3  12px
space.4  16px
space.5  24px
space.6  32px
space.7  48px
space.8  64px
space.9  80px
space.10 112px
space.11 144px
```

- Compact metadata: `space.1–3`
- Component interiors: `space.4–6`
- Related groups: `space.6–8`
- Major section rhythm: `space.8–10`
- Wide editorial chapter transitions: `space.10–11`

### Layout

```text
layout.viewport-gutter   16px mobile, 24px tablet, 32–48px desktop
layout.content-wide      about 1280px
layout.content-standard  about 1040px
layout.content-prose     about 720px / 70ch
layout.artifact-wide     about 1120px
layout.grid-columns      4 mobile, 8 tablet, 12 desktop
```

Rules:

- Mobile is a composed single-column experience, not collapsed desktop.
- Detail pages alternate prose and artifacts where useful.
- Atmosphere may bleed; text stays within controlled reading widths.
- Avoid more than three simultaneous content-bearing columns.
- Use container queries only for demonstrated component needs.

### Shape and elevation

- Standard radius: 10–14px.
- Editorial feature radius: 18–24px.
- Do not enclose every section in a large rounded rectangle.
- Prefer whitespace, tonal change, and hairline borders over heavy shadows.
- Reserve glass/blur for navigation or rare atmospheric overlays.
- Shadows communicate elevation/focus rather than decorate every card.

### Motion

```text
motion.duration.instant   0–80ms
motion.duration.fast      120–160ms
motion.duration.standard  200–260ms
motion.duration.reveal    400–600ms
motion.duration.ambient   6–14s
```

- Prefer opacity and transform.
- One-time reveals never delay reading.
- Hover movement is limited to 2–4px.
- Constellation motion is slow, low-opacity, and decorative.
- Reduced motion removes parallax, pulsing, reveals, and smooth scrolling; state changes remain immediate.
- No autoplay video or motion-dependent explanation.

## Primitive and component inventory

### Foundations

- `PageShell`
- `ContentContainer`: wide, standard, prose, artifact
- `Section`
- `EditorialGrid`
- `Stack`, `Cluster`, `Divider`
- `VisuallyHidden`
- `SkipLink`
- `AtmosphereLayer`

### Typography

- `Eyebrow`
- `DisplayHeading`
- `SectionHeading`
- `BodyLead`
- `Prose`
- `TechnicalLabel`
- `InlineCode`
- `CitationText`

### Navigation

- `SiteHeader`
- `PrimaryNav`
- `NavLink` with `aria-current`
- Accessible mobile disclosure menu
- `Breadcrumbs`
- `Footer`
- Optional `CaseStudyContents` for long dossiers

### Actions

- `ButtonLink`: primary, secondary, quiet
- `TextLink`
- `ExternalLink` with visible external context
- `DownloadLink` with file type and size
- `IconButton` only with an unambiguous accessible name

### Work discovery

- `WorkPreview` with Research/Project variants
- `FeaturedWorkPair`
- `ResearchIndexEntry`
- `ProjectIndexEntry`
- `MethodsConstellation`
- `CrossLinkRail`
- `EvidenceStrip`

Research and Project previews share quality and hierarchy but expose different metadata. They do not become separate visual brands.

### Evidence and metadata

- `StatusLabel`
- `MetadataList`
- `ContributionList`
- `MethodList`
- `FindingCallout`
- `LimitationCallout`
- `DecisionRecord`
- `EvaluationSummary`
- `SourceReference`
- `ArtifactIndex`
- `PeopleList`
- `DateRange`

### Case-study composition

Research:

- `ResearchHeader`
- `ResearchQuestion`
- `ResearchContext`
- `ContributionSection`
- `MethodSection`
- `FindingsSection`
- `ResearchStatus`
- `LimitationsSection`

Projects:

- `ProjectHeader`
- `ProblemSection`
- `ArchitectureSection`
- `TechnicalDecision`
- `ChallengeResolution`
- `EvaluationSection`
- `LimitationsSection`

Construction activity recognition remains nonpublic until its evidence packet supports meaningful content. Basketball All Net AI may be modeled as a Project but receives no architecture, real-time, or evaluation claims without evidence.

### Forms

- `Field`
- `FieldError`
- `FormStatus`
- `ContactForm`
- `PrivacyNote`
- `FallbackContact`

## Artifact and figure system

Use semantic `<figure>` and `<figcaption>`.

Required fields:

- Descriptive title.
- Contextual alt text or explicit decorative status.
- Caption explaining relevance.
- Artifact type.
- Source/ownership.
- Date/version when useful.
- Optional download/open-original action.

Supported patterns:

- Poster excerpt or full document preview.
- EEG/time-series figure.
- Point-cloud/event reconstruction.
- Architecture or data-pipeline diagram.
- System screenshot.
- Benchmark/evaluation chart.
- Code or terminal excerpt.
- Demo video with poster frame and controls.

Rules:

- Screenshots never carry essential text alone.
- Charts include text summaries and labeled axes/legends.
- Prefer static SVG or optimized raster diagrams over client charting libraries.
- Captions distinguish observation, interpretation, and future work.
- Preserve units, legends, attribution, and uncertainty.
- Videos do not autoplay and provide captions/transcripts when speech exists.
- Missing artifacts use honest text-first layout, never fabricated placeholder results.

## Responsive behavior

### Small: below about 640px

- Single-column editorial flow.
- Primary actions may be full width; secondary actions stack when needed.
- Mobile navigation closes on selection/Escape and restores focus.
- Metadata stacks vertically.
- Figures use responsive media, genuine table overflow, or mobile-specific diagrams.
- Hide decorative constellation connections that create clutter.

### Medium: about 640–1023px

- Two-column previews only when each remains readable.
- Featured work may use asymmetric stacking.
- Avoid narrow prose columns beside large artifacts.

### Large: 1024px and above

- Twelve-column editorial grid.
- Use asymmetry for the featured Research/Project pair.
- A sticky contents rail is optional only when prose retains reading width.
- Atmospheric layers may extend beyond containers; interaction stays aligned.

### Wide: above about 1440px

- Keep bounded content widths.
- Increase whitespace instead of stretching text or cards.
- Never upscale artifacts beyond useful resolution.

## Accessibility acceptance rules

Target WCAG 2.2 AA:

- 4.5:1 normal text; 3:1 large text, meaningful boundaries, and focus indicators.
- One clear `<h1>` per route and logical nested headings.
- Skip link and semantic `header`, `nav`, `main`, `footer`.
- `aria-current` on active navigation.
- Keyboard-operable controls with visible focus.
- Approximately 44×44px pointer targets where practical.
- No hover-only information or action.
- Mobile menu supports Escape, focus restoration, and expanded state.
- Reduced-motion handling removes nonessential animation.
- Contextual alt text; decorative atmosphere is `aria-hidden`.
- Field errors are associated and announced; form states use suitable live regions.
- Status never depends on color.
- Tables include headers/captions and preserve keyboard-accessible overflow.
- External links and downloads communicate behavior.
- Test 200% zoom, 320 CSS pixels, high text scaling, keyboard-only use, and at least one screen reader.

## Performance and dependency constraints

- Server Components by default; client components only for actual interaction.
- Motion stays in small client islands.
- Do not add Three.js, R3F, GSAP, Lenis, carousels, or decorative chart libraries.
- Prefer CSS, semantic HTML, and static SVG.
- Use `next/image` with correct sizes and formats.
- Optimize the portrait and correct mislabeled WebP assets before release.
- Eager-load only the LCP asset; lazy-load lower artifacts.
- At most two font families and a small weight set through `next/font`.
- Avoid expensive blur/backdrop layers on mobile.
- Performance targets on representative mobile: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1.
- Establish route/bundle budgets after a successful framework baseline build rather than inventing them now.
- Content remains understandable if motion or decorative imagery fails.

## Decisions ready now

- Research Observatory remains the direction.
- Night-first deep-ink editorial foundation.
- Research and engineering share one design system.
- Purpose-based semantic tokens replace persona labels.
- Editorial layouts replace repeated card grids.
- Artifacts and captions are first-class.
- Accessibility and reduced motion are release gates.
- No heavy visual dependencies.
- X-17 and ADHD can use verified Research structures while contribution/artifact fields remain pending.
- Construction remains modeled but nonpublic until verified.
- Basketball is modeled as an engineering Project with unresolved evidence fields.

## Later approval required

- Exact palette values after contrast testing.
- Final display/body fonts and weights.
- Hero art direction and atmosphere density.
- Constellation geometry and animation feel.
- Artifact selection, cropping, captions, and permissions.
- Homepage featured Research/Project pair.
- Whether an evening/light theme merits the testing cost.
- Final public status labels and item copy.
- Any interactive diagram or video treatment.
- Final mobile screenshots before release.

## Phase 2 entry criteria

The owner authorized a limited, route-disconnected foundation on November 16, 2026: semantic tokens plus essential accessible primitives under dedicated foundation modules. Route integration and the first visual vertical slice still require:

1. Production history is reconciled before integration.
2. Phase 1 schemas and public-copy statuses are stable.
3. Degree/institution wording is approved.
4. At least one authentic research artifact and one authentic engineering artifact are available for a vertical slice.
5. Palette/font direction receives visual approval.

The recommended first vertical slice is a shared `WorkPreview`, one research artifact, and one project architecture block. It tests the core promise before page-wide implementation.

