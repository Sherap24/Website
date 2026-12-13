export const contentReadinessOrder = {
  "inventory-only": 0,
  "summary-ready": 1,
  "case-study-ready": 2,
  "featured-ready": 3,
} as const;

export type ContentReadiness = keyof typeof contentReadinessOrder;
export type Visibility = "private" | "public";

export type EvidenceLevel =
  | "authoritative-public"
  | "verified-local"
  | "user-confirmed"
  | "provisional"
  | "unsupported"
  | "withdrawn";

export type ReviewState =
  | "unreviewed"
  | "needs-owner-confirmation"
  | "needs-collaborator-approval"
  | "approved-public"
  | "do-not-publish";

export type SourceKind =
  | "institutional-page"
  | "official-results"
  | "paper"
  | "preprint"
  | "poster"
  | "presentation"
  | "repository"
  | "report"
  | "dataset"
  | "demo"
  | "cv"
  | "owner-confirmation"
  | "local-artifact";

/** Public content sources deliberately contain no local paths or private notes. */
export type SourceReference = {
  id: string;
  label: string;
  kind: SourceKind;
  url?: string;
  accessedOn?: string;
  visibility: Visibility;
};

export type EvidenceClaim = {
  id: string;
  text: string;
  evidenceLevel: EvidenceLevel;
  reviewState: ReviewState;
  sourceIds: string[];
  scope?: "individual" | "team" | "institution";
  qualification?: string;
};

export type DateRange = {
  start?: string;
  end?: string;
  ongoing?: boolean;
  display?: string;
};

export type PersonReference = {
  name: string;
  role?: string;
  organization?: string;
};

export type OrganizationReference = {
  name: string;
  unit?: string;
  url?: string;
};

export type TaxonomyGroup =
  | "domain"
  | "method"
  | "technology"
  | "application"
  | "artifact-type";

export type TaxonomyTerm = {
  id: string;
  label: string;
  group: TaxonomyGroup;
};

/** Project/research progress. This must never be used as a publication label. */
export type ResearchLifecycleStatus =
  | "unknown"
  | "planned"
  | "active"
  | "analysis"
  | "completed"
  | "paused"
  | "archived";

/** The kind of scholarly or technical artifact. */
export type OutputKind =
  | "poster"
  | "talk"
  | "report"
  | "demo"
  | "repository"
  | "dataset"
  | "manuscript"
  | "publication";

/** Review/publication state of an output, independent of research lifecycle. */
export type OutputStatus =
  | "internal"
  | "presented"
  | "manuscript-in-preparation"
  | "submitted"
  | "preprint"
  | "peer-reviewed-published";

export type OutputRecord = {
  id: string;
  title: string;
  kind: OutputKind;
  status: OutputStatus;
  date?: string;
  venue?: string;
  doi?: string;
  url?: string;
  relatedResearchIds: string[];
  relatedProjectIds: string[];
  sourceIds: string[];
  reviewState: ReviewState;
  visibility: Visibility;
};

export type ResearchRecord = {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  isWorkingTitle?: boolean;
  question?: string;
  plainLanguageSummary?: string;
  organization?: OrganizationReference;
  mentors: PersonReference[];
  role?: string;
  dateRange?: DateRange;
  funding?: string;
  lifecycleStatus: ResearchLifecycleStatus;
  contributionClaims: EvidenceClaim[];
  methodology: string[];
  findings: EvidenceClaim[];
  limitations: string[];
  outputIds: string[];
  taxonomyIds: string[];
  sourceIds: string[];
  readiness: ContentReadiness;
  reviewState: ReviewState;
  visibility: Visibility;
  featured: boolean;
};

export type TechnicalDecision = {
  question: string;
  choice: string;
  rationale: string;
  alternatives?: string[];
  tradeoffs?: string[];
  sourceIds: string[];
};

export type EvaluationRecord = {
  question: string;
  protocol: string;
  resultSummary?: string;
  limitations: string[];
  sourceIds: string[];
  reviewState: ReviewState;
};

export type ProjectRecord = {
  id: string;
  slug: string;
  title: string;
  shortTitle?: string;
  isWorkingTitle?: boolean;
  problem?: string;
  context?: string;
  role?: string;
  dateRange?: DateRange;
  architecture?: {
    summary: string;
    components: string[];
    dataFlow?: string[];
  };
  implementation: string[];
  decisions: TechnicalDecision[];
  evaluations: EvaluationRecord[];
  limitations: string[];
  taxonomyIds: string[];
  outputIds: string[];
  sourceIds: string[];
  readiness: ContentReadiness;
  reviewState: ReviewState;
  visibility: Visibility;
  featured: boolean;
};

export type ContentRepository = {
  sources: SourceReference[];
  taxonomy: TaxonomyTerm[];
  research: ResearchRecord[];
  projects: ProjectRecord[];
  outputs: OutputRecord[];
};

