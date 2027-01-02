/** Shared content contracts for Research and Projects. Do not change field names without updating all consumers. */

export type Metric = {
  label: string;
  value: string;
  note?: string;
};

export type Link = { label: string; href: string; external?: boolean };
/** `video` plays on click, with `src` as its poster. */
export type Figure = { src: string; caption: string; alt?: string; video?: string; size?: [width: number, height: number] };
export type PipelineStage = { stage: string; description: string };

/**
 * Reviewer-facing summary shown at the top of a case study: what Asahi personally did,
 * what was actually evaluated, and the strongest result or limitation. Every number here
 * must trace to a poster, a repository report, or the CV.
 */
export type Glance = {
  contribution: string;
  evaluated: string;
  result: string;
};

export type ResearchEntry = {
  slug: string;
  title: string;
  shortTitle: string;
  field: string; // e.g. "Experimental physics + ML"
  venue: string; // e.g. "MSU Undergraduate Research Symposium"
  year: string;
  /** When the research was done, if it ran longer than the poster year. Shown on cards. */
  period?: string;
  affiliation: string;
  mentors: { name: string; role?: string; affiliation?: string }[];
  collaborators?: string[];
  role: string; // Asahi's contribution, specific verbs
  status: string; // e.g. "Poster presented" (never imply peer review)
  oneLiner: string; // <= 160 chars
  /** The answer so far, with its main limit, in one or two sentences. */
  finding: string;
  /** A fuller version for the Research page and llms.txt, when the study's own page tells it at length. */
  cardFinding?: string;
  question: string;
  background: string[]; // 1-3 short paragraphs
  methods: PipelineStage[];
  keyResults: Metric[];
  findings: string[];
  limitations: string[];
  nextSteps: string[];
  tags: string[];
  posterPdf: string; // /research/<file>.pdf
  posterImage: string; // /research/<file>.png (preview raster)
  posterSize: [width: number, height: number];
  /** Public code repository for the research software, if any. */
  repo?: string;
  /** Headline metric for cards; defaults to keyResults[0]. Prefer held-out test over validation. */
  headline?: Metric;
  glance?: Glance;
  figures?: Figure[];
  links?: Link[];
  /** The story behind the study, told near the top of its page. */
  story?: { title: string; paragraphs: string[] };
  relatedProjects?: string[]; // project slugs
  featured: boolean;
};

export type ProjectStatus = 'shipped' | 'in-progress' | 'prototype';

export type ProjectEntry = {
  slug: string;
  title: string;
  tagline: string;
  summary: string; // 2-3 sentences
  /** Asahi's own reasons for building it, in first person. Only what Asahi has said; technical choices go in `decisions`. */
  why?: string[];
  status: ProjectStatus;
  statusLabel: string; // human label e.g. "Working prototype"
  category: string; // e.g. "Computer vision"
  year: string;
  tags: string[];
  /** One line of main tools, the same as on the résumé. Shown on the cards. */
  stack?: string;
  metrics: Metric[];
  /** What a person using it can do, step by step. Shown first in the case study. */
  whatItDoes?: string[];
  problem: string;
  approach: string[];
  architecture: PipelineStage[];
  decisions: string[]; // engineering decisions & trade-offs
  results: string[];
  limitations: string[];
  role: string;
  team?: string;
  repo: string; // GitHub URL (assumed to exist at launch)
  /** Things a visitor can open and use, shown beside the code link. */
  actions?: Link[];
  /** Plain descriptor shown beside the title, e.g. "Probabilistic football forecasting". */
  descriptor?: string;
  glance?: Glance;
  /** Links to the exact report, branch or file that backs featured numbers. */
  evidence?: Link[];
  image: string; // /projects/<slug>.png or .jpg|gif
  /** A JPEG for link previews, when `image` is a format some apps can't show */
  cardImage?: string;
  /** The earlier version it grew out of, told near the end of the page with the gallery. */
  origin?: { title: string; paragraphs: string[]; video: string; poster: string; repo: string; stack: string };
  gallery?: Figure[];
  /** Demo clip (mp4). Plays on click, with `image` as its still. */
  video?: string;
  /** Short caption under the main image or clip, on cards and on the case study. */
  mediaCaption?: string;
  /** Photo credits, shown at the foot of the page. */
  credit?: string;
  /** A recording of the real thing, shown above "In short" when the lead picture is an illustration. */
  demoClip?: Figure;
  /** Plain-language disclaimer shown on the case study. */
  disclaimer?: string;
  relatedResearch?: string[]; // research slugs
  featured: boolean;
  order: number;
  /** Keeps the entry in the content file but off the site; its URL redirects to /projects. */
  hidden?: boolean;
};
