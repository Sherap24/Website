import { getAllProjects } from './projects';
import { researchEntries } from './research';
import { siteData } from './siteData';
import { stats } from './stats';
import type { Note } from './guide-starters';

export type { Note };

/**
 * What the museum guide knows. Visitors' questions are matched against these notes in their own browser
 * (see src/lib/search.ts), so an answer is always something written here, never something made up.
 *
 * The first list is written by hand, in Asahi's voice, from facts elsewhere on the site. Everything after it
 * is built from the project and research pages, so it can't drift from them.
 */
const { personal, about, contact } = siteData;
const { notadegen, basketball, construction, postingChecker } = stats;
const contactLink = { label: 'Contact me', href: '/contact' };
const resume = { label: 'Résumé (PDF)', href: personal.resumePath };
const cv = { label: 'Academic CV (PDF)', href: personal.academicCvPath };
const aboutLink = { label: 'About me', href: '/about' };
const [oneCall, , agent] = postingChecker.checkers;

const written: Note[] = [
  {
    id: 'hello',
    asks: 'hello | hi | hey | good morning | namaste | yo | sup | how are you',
    answer: "Hello! Ask me about a project, a poster, my background or what I'm looking for.",
    links: [],
  },
  {
    id: 'thanks',
    asks: 'thanks | thank you | cheers | great answer | cool | bye | goodbye',
    answer: "You're welcome. If you'd like the real me, I typically respond within 24 hours.",
    links: [contactLink],
  },
  {
    id: 'who',
    asks: 'who are you | tell me about yourself | introduce yourself | who is asahi | background | what do you do | summary',
    answer: `${about.bio[0]} ${personal.tagline}`,
    links: [aboutLink],
  },
  {
    id: 'guide',
    asks: 'are you real | are you a real person | are you human | is this really you | are you a bot | are you an ai | is this chatgpt | how does this guide work | how do you answer | is there a language model behind this | do you store my questions | privacy | rag | database',
    answer:
      "I'm a guide made from Asahi's own site. Your question is matched against notes written for this site and I show you the closest one, with a link to its source. The matching runs in your browser and nothing you type is sent anywhere. There's no language model behind me, so I can't make things up, but I can miss.",
    links: [contactLink],
  },
  {
    id: 'looking',
    asks: 'what are you looking for | what job do you want | what roles | are you available | are you available for internships | open to work | hiring | can i hire you | when do you graduate | when can you start | full-time | position | career goal',
    answer: personal.seeking,
    links: [resume, contactLink],
  },
  {
    id: 'why-hire',
    asks: 'why should i hire you | what makes you different | what are your strengths | what are you good at | why you | superpower',
    answer:
      `I build the whole product, then I measure whether it works and say so when it doesn't. Airball has a server, a background worker and a phone app around its model. NotADegen records its forecasts before kickoff and scores itself in public. And when my own agent lost to a single model call, I kept the single call.`,
    links: [{ label: 'Projects', href: '/projects' }, resume],
  },
  {
    id: 'weakness',
    asks: 'what are your weaknesses | tell me about a failure | what went wrong | mistake | biggest mistake | something that did not work | what did you learn | lesson | challenge you faced | hardest problem',
    answer:
      `My construction study. The classifier reached ${construction.accuracyPercent} accuracy on lab videos of people it had never seen, then stumbled on clips from my own phone. The model was reacting to how the camera was framed, not just to how the body moved. What I learned: before you trust a model, find out what it is really looking at.`,
    links: [{ label: 'The full story', href: '/research/construction-worker-activity#story' }],
    about: 'construction-worker-activity',
  },
  {
    id: 'contact',
    asks: 'how do i contact you | email | reach you | get in touch | message | talk to asahi | call | phone number | meeting | schedule an interview | linkedin | book',
    answer: `Email ${personal.email} or use the contact form. ${contact.responseNote}`,
    links: [contactLink, { label: 'LinkedIn', href: personal.linkedin }],
  },
  {
    id: 'resume',
    asks: 'resume | cv | curriculum vitae | download your resume | academic cv | pdf',
    answer: 'The résumé is one page. The academic CV is two, with more on research and coursework.',
    links: [resume, cv],
  },
  {
    id: 'code',
    asks: 'where is your code | github | open source | repository | source code | can i see the code',
    answer: 'On GitHub. Each project and the construction study link to their own repository.',
    links: [{ label: 'GitHub', href: personal.github }, { label: 'Projects', href: '/projects' }],
  },
  {
    id: 'where-to-start',
    asks: 'best project | favorite project | most impressive | what should i look at first | where should i start | which project | list your projects | what have you built | projects | portfolio | what do you build | apps',
    answer:
      'Three to start with. NotADegen is live: football forecasts with a public record that AI assistants can look up. Airball turns a phone video into a shot log, from app to model. Jutsunami reads hand signs from your webcam, and you can play it in the browser.',
    links: getAllProjects().map((p) => ({ label: p.title, href: `/projects/${p.slug}` })),
  },
  {
    id: 'research-list',
    asks: 'what research have you done | research experience | posters | papers | publications | published | list your research | symposium | science',
    answer:
      'Three posters, each presented at Mississippi State: construction-worker activity from video, the search for the X-17 boson in 3D particle data, and sleep EEG in children with and without ADHD. They are posters, not peer-reviewed papers.',
    links: researchEntries.map((r) => ({ label: r.shortTitle, href: `/research/${r.slug}` })),
  },
  {
    id: 'mentors',
    asks: 'who are your mentors | advisors | professors you worked with | faculty | references',
    answer: `My poster mentors: ${researchEntries.map((r) => `${r.mentors[0].name} (${r.shortTitle})`).join(', ')}.`,
    links: [cv, { label: 'Research', href: '/research' }],
  },
  {
    id: 'skills',
    asks: 'what are your skills | tech stack | technologies | programming languages | tools | frameworks | what languages do you code in | do you know python | experience with python | typescript | javascript | react | pytorch | machine learning | docker | sql',
    answer: `The tools in my current projects and posters: ${[
      ...new Set([...getAllProjects().flatMap((p) => p.tags), ...researchEntries.flatMap((r) => r.tags)]),
    ].join(', ')}.`,
    links: [resume],
  },
  {
    id: 'ai-tools',
    asks: 'do you use ai to code | did you use claude | coding agents | claude code | copilot | did ai write this | vibe coding | how do you work with ai | who wrote the code',
    answer:
      'Yes, and I label it. My projects are solo projects built with AI coding agents, and commits written by an AI are marked in the history. My part is deciding what to build, how to test it and what the results do and do not show.',
    links: [{ label: 'GitHub', href: personal.github }],
  },
  {
    id: 'agents',
    asks: 'agents | ai agent | agent versus single call | agent lost | job posting checker | llm evaluation | prompt | when should you use an agent | evals',
    answer: `I built an agent to check job postings, then ran it on ${postingChecker.postings} of them against one plain model call and my old keyword rules. On the ${postingChecker.clear} where they disagreed and the answer was clear, the single call got ${oneCall.right} and the agent got ${agent.right}, using about four times the messages. The single call kept the job. Claude judged the right answers, not a person.`,
    links: [{ label: 'The numbers', href: '/#agent-test' }],
  },
  {
    id: 'vision',
    asks: 'computer vision experience | pose estimation | object detection | mediapipe | video | camera',
    answer: `Three pieces of work. Airball finds a basketball in phone video. Jutsunami recognizes ${stats.jutsunami.moves} hand-sign moves from a webcam. The construction study reads a worker's activity from body pose.`,
    links: [{ label: 'Airball', href: '/projects/basketball-all-net-ai' }, { label: 'Jutsunami', href: '/projects/jutsunami' }, { label: 'Construction study', href: '/research/construction-worker-activity' }],
  },
  {
    id: 'mcp',
    asks: 'mcp | mcp server | context protocol | tool for claude | ask claude about forecasts',
    answer: `NotADegen has a read-only MCP server, so an assistant can look up a public forecast and cite its record. In one run, Claude Sonnet got ${notadegen.mcp.right} of ${notadegen.mcp.questions} test questions right, including ${notadegen.mcp.refused} it had to refuse. I wrote the questions alongside the server, so that shows the tools work, not that an assistant will always be right.`,
    links: [{ label: 'See it answer', href: '/projects/notadegen#ask-claude' }],
    about: 'notadegen',
  },
  {
    id: 'education',
    asks: 'where do you study | university | college | degree | major | education | gpa | grades | mississippi state | honors | math',
    answer:
      'Mississippi State University, in the Shackouls Honors College: a B.S. in Computer Science (AI) and a B.S. in Mathematics, expected May 2027. Overall GPA 3.86 out of 4.00.',
    links: [resume, cv],
  },
  {
    id: 'work',
    asks: 'work experience | internship | jobs | employment | quant | finance | lonepine | nepal | kathmandu | industry experience',
    answer:
      'I was a quant intern at LonePine Investments in Kathmandu from May to August 2024: Monte Carlo stress tests for portfolios, automated market data and backtesting, and research dashboards. On campus I have been a Resident Advisor since 2025.',
    links: [resume],
  },
  {
    id: 'leadership',
    asks: 'leadership | have you led a team | resident advisor | ra | clubs | extracurricular | volunteering | data science club | treasurer | tau beta pi | teamwork | people skills | managing people',
    answer:
      "I'm a Resident Advisor for more than 100 residents: programming, mentoring and keeping the peace. I'm also treasurer of the Data Science Club, and was secretary of Tau Beta Pi in 2025.",
    links: [aboutLink],
  },
  {
    id: 'debate',
    asks: 'debate | awards | trophies | competitions | champion | prizes | honors won | public speaking | communication skills | are you a good communicator',
    answer:
      'National IPDA debate champions with the Mississippi State team in 2024 and 2025, and best speaker in my division in 2025. Also runner-up in two datathons.',
    links: [{ label: 'Scoreboard', href: '/about#results' }],
  },
  {
    id: 'datathon',
    asks: 'datathon | hackathon | world cup predictor | world cup | runner-up | education money',
    answer: `${about.moments[0].text} In 2024 I led a four-person team on how to allocate education money, also runner-up.`,
    links: [{ label: 'Moments I remember', href: '/about#moments' }],
  },
  {
    id: 'now',
    asks: 'what are you working on now | current project | currently | next | future plans | roadmap | what is next',
    answer: about.currentFocus.join(' '),
    links: [{ label: 'About me', href: '/about#now' }],
  },
  {
    id: 'hobbies',
    asks: 'hobbies | fun | free time | interests | anime | football | soccer | sports | outside work | favorite sport | personality',
    answer: about.bio[3],
    links: [aboutLink],
  },
  {
    id: 'product',
    asks: 'how do you decide what to build | product sense | how do you find ideas | how do you come up with ideas | process | approach | how do you work | user research | talk to users | customers | forward deployed',
    answer: `${about.bio[2]} For Airball I interviewed people around me who might use it, found out what bothered them, and aimed at that.`,
    links: [aboutLink, { label: 'Airball', href: '/projects/basketball-all-net-ai' }],
  },
  {
    id: 'location',
    asks: 'where do you live | location | where are you based | starkville | city | where are you',
    answer: `${personal.location}, at Mississippi State until May 2027.`,
    links: [contactLink],
  },
  {
    id: 'betting',
    asks: 'do you bet | gambling | betting advice | earn money | odds | profit | beat the bookmakers | edge over the market',
    answer:
      'No bets. NotADegen is paper only, by design: it never places bets or recommends them, and it claims no edge over the betting market. The name is a promise.',
    links: [{ label: 'NotADegen', href: '/projects/notadegen' }],
    about: 'notadegen',
  },
  {
    id: 'airball-accuracy',
    asks: 'how accurate is airball | airball accuracy | shot detection accuracy',
    answer: `On the 19 real shots in my test clips it found all 19. It called ${basketball.makes.correct} of ${basketball.makes.total} makes and ${basketball.misses.correct} of ${basketball.misses.total} misses correctly, got none wrong and marked the other five uncertain. The rules were built on those same clips from one gym, so it is not an accuracy figure for other courts.`,
    links: [{ label: 'Airball', href: '/projects/basketball-all-net-ai' }],
    about: 'basketball-all-net-ai',
  },
  {
    id: 'museum',
    asks: 'how do I get around | where is the map | what is in this museum | which rooms are there | how many floors | where do I find research | where are the trophies | I am lost',
    answer:
      "Research and projects are through the arches on floor 1. Trophies, work, off hours and my two degrees are up the stairs on floor 2, and there is a goal in the garden. The three projects are games you can play. Pick any room on the map to go straight there.",
    links: [],
  },
  {
    id: 'ball',
    asks: 'what does the ball do | how do I play | the football game | penalty | kick the ball | goalkeeper | what is the point of the ball',
    answer:
      'Kick it and it rolls to the next room. Follow it round all six, then take three penalties against a cardboard me in the garden.',
    links: [],
  },
  {
    id: 'case',
    asks: 'how do I open the case | the locked case | gold ball | glass box on the desk | what are the numbers | the code',
    answer:
      'It takes four of my numbers, and the first one is done. The other three are written beside the works on the walls. Step up to the case and press Show me next to a number, and I will take you to it.',
    links: [],
  },
  {
    id: 'chess',
    asks: 'do you play chess | chess puzzles | chess streak | how do I solve the chess puzzle | the magician | what is behind the curtain | red curtain | dark room',
    answer:
      'Every day, or close to it: 3,534 puzzles since June 2023, and I got 2,340 of them right. Three are set up on the table behind the red curtain on floor 2. Give your queen away and see what happens.',
    links: [],
  },
  {
    id: 'games',
    asks: 'what can I touch | can I touch the exhibits | playable demo | can I try your projects | the wizard | are there games',
    answer:
      'All of it. Step up to a project to play it: shoot a hoop for Airball, call five matches against NotADegen, or cast all six jutsus. The wizard insists.',
    links: [{ label: 'The real projects', href: '/projects' }],
  },
  {
    id: 'music',
    asks: 'what song is playing | what is this music | background music | turn off the sound | mute | soundtrack | boss music | boss fight music',
    answer:
      `It opens with Satie's Gymnopédie No. 1 from 1888, on the voices of an old handheld console, and goes on into a tune written for this museum. Behind the red curtain it is Grieg's "In the Hall of the Mountain King" from 1875. The speaker button beside the arrows turns it off.`,
    links: [],
  },
  {
    id: 'site',
    asks: 'how did you make this website | how was this site built | this museum | three.js | next.js | who designed this site',
    answer:
      'With Next.js, TypeScript and Tailwind, and three.js for these rooms. There is an easter egg too: type "rasengan" on any page, or hold the football on the front one.',
    links: [{ label: 'Source', href: 'https://github.com/Sherap24/Website' }],
  },
];

const joined = (lines: string[], most: number) => lines.slice(0, most).join(' ');

const fromProjects = getAllProjects().flatMap((p): Note[] => {
  const names: Record<string, string> = {
    'basketball-all-net-ai': 'airball basketball all net ai shot tracker',
    notadegen: 'notadegen forecasts football soccer premier league champions league',
    jutsunami: 'jutsunami hand signs gestures naruto anime webcam game',
  };
  const name = names[p.slug] ?? p.title;
  const links = [{ label: `${p.title} case study`, href: `/projects/${p.slug}` }];
  const note = (id: string, asks: string, answer: string, extra: Note['links'] = []): Note => ({
    id: `${p.slug}-${id}`,
    asks: asks.split(' | ').map((a) => `${name} ${a}`).join(' | '),
    answer,
    links: [...links, ...extra],
    about: p.slug,
  });
  return [
    note('what', 'what is | tell me about | explain | overview | describe', p.summary, p.actions?.filter((a) => a.href.includes('jutsunami') || a.href.startsWith('/')).slice(0, 2)),
    ...(p.why ? [note('why', 'why did you build | motivation | inspiration | reason | idea behind', p.why.join(' '))] : []),
    note('how', 'how does it work | architecture | how did you build | technical approach | pipeline | which model do you use | algorithm | under the hood', joined(p.approach, 4)),
    note('stack', 'tech stack | tools | built with | languages | libraries | frameworks', `${p.title} is built with ${p.tags.join(', ')}.`),
    ...(p.glance ? [note('result', 'results | how accurate | accuracy | performance | how fast | speed | fps | does it work | how well | evaluation | tested | metrics', `${p.glance.result} ${p.glance.evaluated}`)] : []),
    note('limits', 'limitations | limits | weaknesses | problems | what does it get wrong | caveats | fail', joined(p.limitations, 3)),
    note('decisions', 'decisions | trade-offs | design choices | why did you choose | engineering', joined(p.decisions, 3)),
    note('status', 'status | can i use it | can i try it | download | released | live | demo | play', `${p.statusLabel}. ${p.whatItDoes?.[0] ?? p.tagline}`, p.actions?.slice(0, 2)),
  ];
});

const fromResearch = researchEntries.flatMap((r): Note[] => {
  const names: Record<string, string> = {
    'construction-worker-activity': 'construction worker activity pose video safety ergonomics poster study',
    'x17-boson': 'x17 x-17 boson particle physics point cloud poster study',
    'adhd-sleep-biosignals': 'adhd sleep eeg brain biosignal medical poster study',
  };
  const name = names[r.slug] ?? r.shortTitle;
  const links = [{ label: r.shortTitle, href: `/research/${r.slug}` }];
  const note = (id: string, asks: string, answer: string): Note => ({
    id: `${r.slug}-${id}`,
    asks: asks.split(' | ').map((a) => `${name} ${a}`).join(' | '),
    answer,
    links: [...links, ...(id === 'what' ? [{ label: 'Poster (PDF)', href: r.posterPdf }] : [])],
    about: r.slug,
  });
  return [
    note('what', 'what is | tell me about | explain | overview | question | about', `${r.question} ${r.cardFinding ?? r.finding}`),
    note('how', 'how does it work | method | how did you do | pipeline | data | dataset | model', r.methods.map((m) => m.description).slice(0, 4).join(' ')),
    note('role', 'your role | what did you do | contribution | your part', r.role),
    ...(r.glance ? [note('result', 'results | findings | accuracy | how accurate | what did you find | conclusion', r.story ? r.story.paragraphs.slice(0, 3).join(' ') : r.glance.result)] : []),
    note('limits', 'limitations | limits | weaknesses | caveats | problems', joined(r.limitations, 3)),
    note('next', 'next steps | future work | what next', r.nextSteps.join(' ')),
    note('who', 'mentor | advisor | supervisor | professor | collaborators | who did you work with', `I worked with ${[...r.mentors.map((m) => m.name), ...(r.collaborators ?? [])].join(', ')}. Presented at the ${r.venue}, ${r.year}.`),
  ];
});

export const guideNotes: Note[] = [...written, ...fromProjects, ...fromResearch];
