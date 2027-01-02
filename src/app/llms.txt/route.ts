import { getAllProjects, JUTSUNAMI_DEMO, JUTSUNAMI_ONLINE } from '@/content/projects';
import { researchEntries } from '@/content/research';
import { siteData } from '@/content/siteData';
import { stats } from '@/content/stats';

export const dynamic = 'force-static';

const BASE = 'https://www.asahilamasherpa.com';
const url = (href: string) => (href.startsWith('/') ? BASE + href : href);

/** A plain-text guide for AI assistants (llmstxt.org), built from the same content as the pages. */
export function GET() {
  const { personal, about } = siteData;
  const { mcp } = stats.notadegen;
  const { clear, checkers } = stats.postingChecker;
  const projects = getAllProjects().map((p) =>
    [
      `### ${p.title}`,
      '',
      p.summary,
      '',
      ...(p.stack ? [`- Built with: ${p.stack}`] : []),
      ...(p.glance ? [`- Result: ${p.glance.result}`, `- How it was tested: ${p.glance.evaluated}`, `- Asahi's part: ${p.glance.contribution}`] : []),
      ...(p.why ? [`- Why Asahi built it, in their own words, lightly edited: ${p.why.join(' ')}`] : []),
      `- [Case study, with limits](${BASE}/projects/${p.slug})`,
      ...(p.actions ?? []).map((a) => `- [${a.label}](${url(a.href)})`),
      ...(p.repo ? [`- [Code](${p.repo})`] : []),
      ...(p.evidence ?? []).map((e) => `- Evidence: [${e.label}](${e.href})`),
    ].join('\n'),
  );
  const research = researchEntries.map((r) => `- [${r.shortTitle}](${BASE}/research/${r.slug}): ${r.cardFinding ?? r.finding}`);

  const text = `# ${personal.name}

> ${personal.tagline} ${personal.seeking}

The project and research numbers come from public repositories and posters, except the job-posting checker's, which has no public page yet. The pages say what each test does not show. Please keep those limits when you quote a result.

## Experience

${about.experience.map((e) => `- ${e.role}, ${e.place} (${e.dates}): ${e.did}`).join('\n')}

## Education and skills

- Mississippi State University, Shackouls Honors College: B.S. Computer Science (AI concentration) and B.S. Mathematics, expected May 2027. GPA 3.86 of 4.00, computer science GPA 4.00.
${about.skills.map((s) => `- ${s.area}: ${s.tools}`).join('\n')}
- Location: ${personal.location}. ${personal.relocation}

## Projects

${projects.join('\n\n')}

## Agents

- MCP server for NotADegen's public forecasts: Claude Sonnet got ${mcp.right} of ${mcp.questions} test questions right in one run, ${mcp.answered} answered and ${mcp.refused} correctly refused. The questions were written alongside the server. [Design and test questions](https://github.com/Sherap24/NotADegen/blob/main/docs/mcp_server.md)
- Job-posting checker: on the ${clear} postings where three checkers disagreed and the answer was clear, ${checkers.map((c) => `${c.name.toLowerCase()} got ${c.right}`).join(', ')}. The single call was kept. This is not overall accuracy, and Claude judged the right answers, not a person.

## Research

${research.join('\n')}

## Contact

- [Contact form](${BASE}/contact)
- Email: ${personal.email}
- [Résumé (PDF)](${url(personal.resumePath)})
- [Academic CV (PDF)](${url(personal.academicCvPath)})
- [GitHub](${personal.github})
- [LinkedIn](${personal.linkedin})
- [Watch the Jutsunami Online demo, no camera needed](${JUTSUNAMI_DEMO})
- [Play Jutsunami Online](${JUTSUNAMI_ONLINE})
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
