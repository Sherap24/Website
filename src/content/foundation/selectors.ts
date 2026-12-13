import { contentReadinessOrder } from "./schema";
import type {
  ContentReadiness,
  ContentRepository,
  OutputRecord,
  ProjectRecord,
  ReviewState,
  ResearchRecord,
} from "./schema";

type PublicRecord = {
  readiness: ContentReadiness;
  reviewState: ReviewState;
  visibility: "private" | "public";
};

export function meetsReadiness(
  actual: ContentReadiness,
  required: ContentReadiness,
): boolean {
  return contentReadinessOrder[actual] >= contentReadinessOrder[required];
}

export function isPublicRecord(
  record: PublicRecord,
  required: ContentReadiness = "summary-ready",
): boolean {
  return (
    record.visibility === "public" &&
    record.reviewState === "approved-public" &&
    meetsReadiness(record.readiness, required)
  );
}

export function selectPublicResearchIndex(
  repository: ContentRepository,
): ResearchRecord[] {
  return repository.research.filter((record) => isPublicRecord(record));
}

export function selectPublicResearchCaseStudies(
  repository: ContentRepository,
): ResearchRecord[] {
  return repository.research.filter((record) =>
    isPublicRecord(record, "case-study-ready"),
  );
}

export function selectFeaturedResearch(
  repository: ContentRepository,
): ResearchRecord[] {
  return repository.research.filter(
    (record) => record.featured && isPublicRecord(record, "featured-ready"),
  );
}

export function selectPublicProjectIndex(
  repository: ContentRepository,
): ProjectRecord[] {
  return repository.projects.filter((record) => isPublicRecord(record));
}

export function selectPublicProjectCaseStudies(
  repository: ContentRepository,
): ProjectRecord[] {
  return repository.projects.filter((record) =>
    isPublicRecord(record, "case-study-ready"),
  );
}

export function selectFeaturedProjects(
  repository: ContentRepository,
): ProjectRecord[] {
  return repository.projects.filter(
    (record) => record.featured && isPublicRecord(record, "featured-ready"),
  );
}

export function selectPublicOutputs(
  repository: ContentRepository,
): OutputRecord[] {
  return repository.outputs.filter(
    (output) =>
      output.visibility === "public" &&
      output.reviewState === "approved-public",
  );
}

