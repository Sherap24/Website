import { guideNotes } from '@/content/guide';

export const dynamic = 'force-static';

/** The guide's notes, fetched only when someone asks a question. */
export function GET() {
  return Response.json(guideNotes);
}
