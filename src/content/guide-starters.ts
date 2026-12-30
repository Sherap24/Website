/** One thing the museum guide knows. The notes themselves are in guide.ts. */
export type Note = {
  id: string;
  /** Ways someone might ask for it. Matched more strongly than the answer. */
  asks: string;
  answer: string;
  links: { label: string; href: string }[];
  /** The project or study it belongs to, so "what are its limits?" can follow on */
  about?: string;
};

/** Offered as one-tap questions. */
export const guideStarters = [
  'What are you looking for?',
  'Which project should I see first?',
  'Tell me about a failure',
  'How accurate is Airball?',
  'Do you use AI to code?',
];
