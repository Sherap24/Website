import { meetsReadiness } from "./selectors";
import type {
  ContentRepository,
  EvidenceClaim,
  ProjectRecord,
  ResearchRecord,
} from "./schema";

export type ValidationIssue = {
  code: string;
  path: string;
  message: string;
};

const publicEvidenceLevels = new Set([
  "authoritative-public",
  "verified-local",
  "user-confirmed",
]);

function duplicateIssues(values: string[], path: string): ValidationIssue[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return [...duplicates].map((value) => ({
    code: "duplicate-id",
    path,
    message: `Duplicate value: ${value}`,
  }));
}

function claimIssues(
  claims: readonly EvidenceClaim[],
  path: string,
): ValidationIssue[] {
  return claims.flatMap((claim, index) => {
    const issues: ValidationIssue[] = [];
    if (claim.reviewState !== "approved-public") {
      issues.push({
        code: "unapproved-public-claim",
        path: `${path}[${index}]`,
        message: "Public records may expose only approved claims.",
      });
    }
    if (!publicEvidenceLevels.has(claim.evidenceLevel)) {
      issues.push({
        code: "unsupported-public-claim",
        path: `${path}[${index}]`,
        message: "Public records may not expose provisional or unsupported claims.",
      });
    }
    return issues;
  });
}

function publicResearchIssues(
  record: ResearchRecord,
  path: string,
): ValidationIssue[] {
  if (record.visibility !== "public") return [];
  const issues = claimIssues(record.contributionClaims, `${path}.contributionClaims`);
  issues.push(...claimIssues(record.findings, `${path}.findings`));
  if (record.reviewState !== "approved-public") {
    issues.push({
      code: "unapproved-public-record",
      path,
      message: "Public research must be approved for public use.",
    });
  }
  if (!meetsReadiness(record.readiness, "summary-ready")) {
    issues.push({
      code: "public-record-not-ready",
      path,
      message: "Public research must be at least summary-ready.",
    });
  }
  if (!record.plainLanguageSummary || !record.question) {
    issues.push({
      code: "public-summary-incomplete",
      path,
      message: "Public research requires a question and plain-language summary.",
    });
  }
  return issues;
}

function publicProjectIssues(
  record: ProjectRecord,
  path: string,
): ValidationIssue[] {
  if (record.visibility !== "public") return [];
  const issues: ValidationIssue[] = [];
  if (record.reviewState !== "approved-public") {
    issues.push({
      code: "unapproved-public-record",
      path,
      message: "Public projects must be approved for public use.",
    });
  }
  if (!meetsReadiness(record.readiness, "summary-ready")) {
    issues.push({
      code: "public-record-not-ready",
      path,
      message: "Public projects must be at least summary-ready.",
    });
  }
  if (!record.problem || !record.context) {
    issues.push({
      code: "public-summary-incomplete",
      path,
      message: "Public projects require approved problem and context summaries.",
    });
  }
  return issues;
}

export function validateContentRepository(
  repository: ContentRepository,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const sourceIds = new Set(repository.sources.map((source) => source.id));
  const researchIds = new Set(repository.research.map((record) => record.id));
  const projectIds = new Set(repository.projects.map((record) => record.id));
  const outputIds = new Set(repository.outputs.map((output) => output.id));
  const taxonomyIds = new Set(repository.taxonomy.map((term) => term.id));

  issues.push(
    ...duplicateIssues(repository.sources.map((item) => item.id), "sources"),
    ...duplicateIssues(repository.taxonomy.map((item) => item.id), "taxonomy"),
    ...duplicateIssues(repository.research.map((item) => item.id), "research"),
    ...duplicateIssues(repository.research.map((item) => item.slug), "research.slug"),
    ...duplicateIssues(repository.projects.map((item) => item.id), "projects"),
    ...duplicateIssues(repository.projects.map((item) => item.slug), "projects.slug"),
    ...duplicateIssues(repository.outputs.map((item) => item.id), "outputs"),
  );

  const checkReferences = (
    ids: readonly string[],
    known: ReadonlySet<string>,
    path: string,
    code: string,
  ) => {
    for (const id of ids) {
      if (!known.has(id)) {
        issues.push({ code, path, message: `Unknown reference: ${id}` });
      }
    }
  };

  repository.sources.forEach((source, index) => {
    if (source.url && !source.url.startsWith("https://")) {
      issues.push({
        code: "insecure-source-url",
        path: `sources[${index}].url`,
        message: "External source URLs must use HTTPS.",
      });
    }
  });

  repository.research.forEach((record, index) => {
    const path = `research[${index}]`;
    checkReferences(record.sourceIds, sourceIds, `${path}.sourceIds`, "unknown-source");
    checkReferences(record.outputIds, outputIds, `${path}.outputIds`, "unknown-output");
    checkReferences(
      record.taxonomyIds,
      taxonomyIds,
      `${path}.taxonomyIds`,
      "unknown-taxonomy",
    );
    issues.push(...publicResearchIssues(record, path));
    if (record.featured && !meetsReadiness(record.readiness, "featured-ready")) {
      issues.push({
        code: "featured-record-not-ready",
        path,
        message: "Featured research must be featured-ready.",
      });
    }
  });

  repository.projects.forEach((record, index) => {
    const path = `projects[${index}]`;
    checkReferences(record.sourceIds, sourceIds, `${path}.sourceIds`, "unknown-source");
    checkReferences(record.outputIds, outputIds, `${path}.outputIds`, "unknown-output");
    checkReferences(
      record.taxonomyIds,
      taxonomyIds,
      `${path}.taxonomyIds`,
      "unknown-taxonomy",
    );
    issues.push(...publicProjectIssues(record, path));
    if (record.featured && !meetsReadiness(record.readiness, "featured-ready")) {
      issues.push({
        code: "featured-record-not-ready",
        path,
        message: "Featured projects must be featured-ready.",
      });
    }
  });

  repository.outputs.forEach((output, index) => {
    const path = `outputs[${index}]`;
    checkReferences(output.sourceIds, sourceIds, `${path}.sourceIds`, "unknown-source");
    checkReferences(
      output.relatedResearchIds,
      researchIds,
      `${path}.relatedResearchIds`,
      "unknown-research",
    );
    checkReferences(
      output.relatedProjectIds,
      projectIds,
      `${path}.relatedProjectIds`,
      "unknown-project",
    );
    if (
      output.visibility === "public" &&
      output.reviewState !== "approved-public"
    ) {
      issues.push({
        code: "unapproved-public-output",
        path,
        message: "Public outputs must be approved for public use.",
      });
    }
    if (
      output.status === "peer-reviewed-published" &&
      output.kind !== "publication"
    ) {
      issues.push({
        code: "incompatible-output-status",
        path,
        message: "Only publication outputs may be peer-reviewed publications.",
      });
    }
    if (
      output.kind === "publication" &&
      output.status !== "peer-reviewed-published"
    ) {
      issues.push({
        code: "incompatible-output-status",
        path,
        message: "Publication outputs must use the peer-reviewed publication status.",
      });
    }
    if (
      ["manuscript-in-preparation", "submitted", "preprint"].includes(
        output.status,
      ) &&
      output.kind !== "manuscript"
    ) {
      issues.push({
        code: "incompatible-output-status",
        path,
        message: "Manuscript preparation, submission, and preprint statuses require a manuscript output.",
      });
    }
    if (
      output.status === "peer-reviewed-published" &&
      !output.doi &&
      !output.url
    ) {
      issues.push({
        code: "publication-without-authority",
        path,
        message: "Peer-reviewed publication requires a DOI or authoritative URL.",
      });
    }
  });

  return issues;
}

