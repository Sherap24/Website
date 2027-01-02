import { getAllProjects } from './projects';
import { researchEntries } from './research';
import { siteData } from './siteData';
import { stats } from './stats';
import { talk } from './guide-talk';
import type { Note } from './guide-starters';

export type { Note };

/**
 * What the museum guide knows. Visitors' questions are matched against these notes in their own browser
 * (see src/lib/search.ts), so an answer is always something written here, never something made up.
 *
 * Small talk and interview questions are in guide-talk.ts. The list here is about the site and the work, also
 * written by hand. Everything after it is built from the project and research pages, so it can't drift from them.
 */
const { personal, about, contact } = siteData;
const { notadegen, basketball, construction, postingChecker } = stats;
const contactLink = { label: 'Contact me', href: '/contact' };
const resume = { label: 'Résumé (PDF)', href: personal.resumePath };
const cv = { label: 'Academic CV (PDF)', href: personal.academicCvPath };
const aboutLink = { label: 'About me', href: '/about' };
const [oneCall, , agent] = postingChecker.checkers;

const GUIDE_START =
  "I'm a guide made from Asahi's own site. A small model on this site's server compares your question with notes about Asahi's work and finds the closest one.";
/** What the guide says about itself when an AI also writes answers (see src/lib/write.ts) */
export const GUIDE_WITH_AI = `${GUIDE_START} If no note fits exactly, your question and those notes go to an AI model on Cloudflare, which writes an answer from them. It can get things wrong, so the links show the original. This site doesn't store your question.`;

const written: Note[] = [
  {
    id: 'who',
    asks: "who are you | tell me about yourself | introduce yourself | who is asahi | background | what do you do | summary | give me the short version | who am i talking to | describe yourself",
    answer: `${about.bio[0]} ${personal.tagline}`,
    links: [aboutLink],
  },
  {
    id: 'guide',
    fixed: true,
    asks: "are you real | are you a real person | are you human | is this really you | are you a bot | are you an ai | is this chatgpt | how does this guide work | how do you answer | is there a language model behind this | do you store my questions | privacy | rag | database | are you just chatgpt | does this save what i type | am i talking to a human | is this a chatbot",
    answer:
      `${GUIDE_START} No language model writes the answers, so I can't make things up. I can pick the wrong note, though. Your question isn't stored or passed on.`,
    links: [contactLink],
  },
  {
    id: 'looking',
    asks: "what are you looking for | what job do you want | what roles | what role do you want | are you looking for a job | internships | open to work | are you open to work | hiring | we are hiring | can i hire you | full-time | position | career goal | ideal job | what kind of work do you want | what sort of job are you hoping for",
    answer: personal.seeking,
    links: [resume, contactLink],
  },
  {
    id: 'why-hire',
    asks: "why should i hire you | what makes you different | what are your strengths | what are you good at | why you | superpower | sell yourself | why are you better than other candidates | what would you bring to our team | give me your pitch | why should we pick you | why should we choose you for this role | what makes you a good fit | what are your qualifications | what are your best qualities",
    answer:
      `I build the whole product, then I measure whether it works and say so when it doesn't. Airball has a server, a background worker and a phone app around its model. NotADegen records its forecasts before kickoff and scores itself in public. And when my own agent lost to a single model call, I kept the single call.`,
    links: [{ label: 'Projects', href: '/projects' }, resume],
  },
  {
    id: 'weakness',
    asks: "what are your weaknesses | tell me about a failure | what went wrong | mistake | biggest mistake | something that did not work | a time you failed | what did you learn | lesson | what are you bad at | what do you suck at | what happened when a project failed | biggest screw up | where do you need to grow | what do you need to improve | areas for improvement",
    answer:
      `My construction study. The classifier reached ${construction.accuracyPercent} accuracy on lab videos of people it had never seen, then stumbled on clips from my own phone. The model was reacting to how the camera was framed, not just to how the body moved. What I learned: before you trust a model, find out what it is really looking at.`,
    links: [{ label: 'The full story', href: '/research/construction-worker-activity#story' }],
    about: 'construction-worker-activity',
  },
  {
    id: 'contact',
    asks: "how do i contact you | email | reach you | get in touch | message | talk to asahi | call | phone number | meeting | schedule an interview | linkedin | book | how can i get hold of you | what is your email",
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
    id: 'first-project',
    asks: 'which project should i see first | best project | favorite project | most impressive project | what should i look at first | where should i start | which project | i only have five minutes | show me one thing | what is your strongest work | pick one project for me',
    answer:
      "Start with NotADegen. You can watch Claude look up one of its football forecasts, cite the record, and turn down a question the data can't answer.",
    links: [{ label: 'See it answer', href: '/projects/notadegen#ask-claude' }, { label: 'All projects', href: '/projects' }],
  },
  {
    id: 'where-to-start',
    asks: 'list your projects | what have you built | projects | portfolio | what do you build | apps | what projects have you done | show me all your projects',
    answer:
      'Three main ones. NotADegen is live: football forecasts with a public record that AI assistants can look up. Airball turns a phone video into a shot log, from app to model. Jutsunami reads hand signs from your webcam, and you can play it in the browser.',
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
    asks: "who are your mentors | advisors | professors you worked with | faculty | references | who was your supervisor | who supervised your research",
    answer: `My poster mentors: ${researchEntries.map((r) => `${r.mentors[0].name} (${r.shortTitle})`).join(', ')}.`,
    links: [cv, { label: 'Research', href: '/research' }],
  },
  {
    id: 'ai-tools',
    asks: "do you use ai to code | did you use claude | coding agents | claude code | copilot | did ai write this | vibe coding | how do you work with ai | who wrote the code | how much of this did claude write | do you rely on copilot | do you write your own code",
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
    asks: "computer vision experience | pose estimation | object detection | mediapipe | video | camera | have you worked with images and video",
    answer: `Three pieces of work. Airball finds a basketball in phone video. Jutsunami recognizes ${stats.jutsunami.moves} hand-sign moves from a webcam. The construction study reads a worker's activity from body pose.`,
    links: [{ label: 'Airball', href: '/projects/basketball-all-net-ai' }, { label: 'Jutsunami', href: '/projects/jutsunami' }, { label: 'Construction study', href: '/research/construction-worker-activity' }],
  },
  {
    id: 'mcp',
    asks: "mcp | mcp server | context protocol | tool for claude | ask claude about forecasts | can claude use your data | can i connect an assistant to your forecasts",
    answer: `NotADegen has a read-only MCP server, so an assistant can look up a public forecast and cite its record. In one run, Claude Sonnet got ${notadegen.mcp.right} of ${notadegen.mcp.questions} test questions right, including ${notadegen.mcp.refused} it had to refuse. I wrote the questions alongside the server, so that shows the tools work, not that an assistant will always be right.`,
    links: [{ label: 'See it answer', href: '/projects/notadegen#ask-claude' }],
    about: 'notadegen',
  },
  {
    id: 'education',
    asks: "where do you study | university | college | degree | major | education | gpa | grades | mississippi state | honors | math | how good are your grades | which college do you go to",
    answer:
      'Mississippi State University, in the Shackouls Honors College: a B.S. in Computer Science (AI) and a B.S. in Mathematics, expected May 2027. Overall GPA 3.86 out of 4.00.',
    links: [resume, cv],
  },
  {
    id: 'work',
    asks: "work experience | internship | jobs | employment | quant | finance | lonepine | what did you do at lonepine | where have you worked | job history | industry experience | what did you do at the finance company | where have you been employed",
    answer:
      'I was a quant intern at LonePine Investments in Kathmandu from May to August 2024: Monte Carlo stress tests for portfolios, automated market data and backtesting, and research dashboards. I have also had three research jobs at Mississippi State, and I am a Resident Advisor now.',
    links: [{ label: "Where I've worked", href: '/about#experience' }, resume],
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
    asks: "debate | awards | trophies | competitions | champion | prizes | honors won | public speaking | communication skills | are you a good communicator | are you good at presenting | what have you won | did you win any competitions | what are you most proud of | proudest achievement | biggest accomplishment",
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
    asks: "hobbies | fun | free time | interests | anime | football | soccer | sports | outside work | favorite sport | personality | what do you do when you are not coding | what are you into outside of work | what do you do for fun",
    answer: about.bio[3],
    links: [aboutLink],
  },
  {
    id: 'product',
    asks: 'how do you decide what to build | product sense | how do you find ideas | how do you come up with ideas | process | approach | how do you work | user research | talk to users',
    answer: `${about.bio[2]} For Airball I also talked to about 15 people who play, and asked what bothered them.`,
    links: [aboutLink, { label: 'Airball', href: '/projects/basketball-all-net-ai' }],
  },
  {
    id: 'location',
    asks: 'where do you live | location | where are you based | starkville | city | where are you | time zone',
    answer: `${personal.location}, at Mississippi State until May 2027. ${personal.relocation}`,
    links: [contactLink],
  },
  {
    id: 'betting',
    asks: "do you bet | gambling | betting advice | earn money | odds | profit | beat the bookmakers | edge over the market | does your model beat the bookies | can i make money with this",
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
    asks: "how do I get around | where is the map | what is in this museum | which rooms are there | how many floors | where do I find research | where are the trophies | I am lost | how do i go upstairs | where are the stairs | how do i leave | i am stuck",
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
    asks: "how do I open the case | the locked case | gold ball | glass box on the desk | what are the numbers | the code | how do i get the golden ball",
    answer:
      'It takes four of my numbers, and the first one is done. The other three are written beside the works on the walls. Step up to the case and press Show me next to a number, and I will take you to it.',
    links: [],
  },
  {
    id: 'chess',
    asks: "do you play chess | chess puzzles | chess streak | how do I solve the chess puzzle | the magician | what is behind the curtain | red curtain | dark room | are you good at chess | what is your chess rating",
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
    asks: "what song is playing | what is this music | background music | turn off the sound | mute | soundtrack | boss music | boss fight music | what is this tune",
    answer:
      `It opens with Satie's Gymnopédie No. 1 from 1888, on the voices of an old handheld console, and goes on into a tune written for this museum. Behind the red curtain it is Grieg's "In the Hall of the Mountain King" from 1875. The speaker button beside the arrows turns it off.`,
    links: [],
  },
  {
    id: 'site',
    asks: "how did you make this website | how was this site built | this museum | three.js | next.js | who designed this site | how did you build this 3d place | what is this website made with",
    answer:
      'With Next.js, TypeScript and Tailwind, and three.js for these rooms. There is an easter egg too: type "rasengan" on any page, or hold the football on the front one.',
    links: [{ label: 'How the museum works', href: '/museum/how-it-works' }, { label: 'Source', href: 'https://github.com/Sherap24/Website' }],
  },
];

/** What people call each project and study. The first is its proper name. */
export const NAMES: Record<string, string[]> = {
  'basketball-all-net-ai': ['Airball', 'the basketball app'],
  notadegen: ['NotADegen', 'the football forecasts'],
  jutsunami: ['Jutsunami', 'the hand sign game'],
  'construction-worker-activity': ['the construction study', 'the worker video research'],
  'x17-boson': ['the X-17 study', 'the particle physics research'],
  'adhd-sleep-biosignals': ['the ADHD sleep study', 'the EEG research'],
};
const ways = (asks: string, names: string[]) =>
  names.flatMap((name) => asks.split(' | ').map((a) => a.replaceAll('~', name))).join(' | ');

const joined = (lines: string[], most: number) => lines.slice(0, most).join(' ');

const fromProjects = getAllProjects().flatMap((p): Note[] => {
  const names = NAMES[p.slug] ?? [p.title];
  const links = [{ label: `${p.title} case study`, href: `/projects/${p.slug}` }];
  const note = (id: string, asks: string, answer: string, extra: Note['links'] = []): Note => ({
    id: `${p.slug}-${id}`,
    asks: ways(asks, names),
    answer,
    links: [...links, ...extra],
    about: p.slug,
  });
  return [
    note('what', 'what is ~ | tell me about ~ | explain ~ | what does ~ do', p.summary, p.actions?.filter((a) => a.href.includes('jutsunami') || a.href.startsWith('/')).slice(0, 2)),
    ...(p.why ? [note('why', 'why did you build ~ | where did the idea for ~ come from | what inspired ~', p.why.join(' '))] : []),
    note('how', 'how does ~ work | what is the architecture of ~ | how did you build ~ | which model does ~ use', joined(p.approach, 4)),
    note('stack', 'what is ~ built with | what is the tech stack of ~ | which languages and tools does ~ use', `${p.title} is built with ${p.tags.join(', ')}.`),
    ...(p.glance ? [note('result', 'how well does ~ work | how accurate is ~ | what are the results of ~ | how did you test ~ | how fast is ~', `${p.glance.result} ${p.glance.evaluated}`)] : []),
    note('limits', 'what are the limits of ~ | what does ~ get wrong | what are the problems with ~ | what can ~ not do yet', joined(p.limitations, 3)),
    note('decisions', 'what decisions did you make on ~ | what were the trade-offs in ~', joined(p.decisions, 3)),
    note('status', 'can I try ~ | is ~ live | is there a demo of ~', `${p.statusLabel}. ${p.whatItDoes?.[0] ?? p.tagline}`, p.actions?.slice(0, 2)),
  ];
});

const fromResearch = researchEntries.flatMap((r): Note[] => {
  const names = NAMES[r.slug] ?? [r.shortTitle];
  const links = [{ label: r.shortTitle, href: `/research/${r.slug}` }];
  const note = (id: string, asks: string, answer: string): Note => ({
    id: `${r.slug}-${id}`,
    asks: ways(asks, names),
    answer,
    links: [...links, ...(id === 'what' ? [{ label: 'Poster (PDF)', href: r.posterPdf }] : [])],
    about: r.slug,
  });
  return [
    note('what', 'what is ~ about | tell me about ~ | explain ~', `${r.question} ${r.cardFinding ?? r.finding}`),
    note('how', 'how did you do ~ | what method did ~ use | what data did ~ use', r.methods.map((m) => m.description).slice(0, 4).join(' ')),
    note('role', 'what was your part in ~ | what did you do on ~', r.role),
    ...(r.glance ? [note('result', 'what did ~ find | what were the results of ~ | how accurate was ~', r.story ? r.story.paragraphs.slice(0, 3).join(' ') : r.glance.result)] : []),
    note('limits', 'what are the limits of ~ | what are the weaknesses of ~', joined(r.limitations, 3)),
    note('next', 'what comes next for ~ | future work on ~', r.nextSteps.join(' ')),
    note('who', 'who did you work with on ~ | who was the mentor of ~', `I worked with ${[...r.mentors.map((m) => m.name), ...(r.collaborators ?? [])].join(', ')}. Presented at the ${r.venue}, ${r.year}.`),
  ];
});

export const guideNotes: Note[] = [...talk, ...written, ...fromProjects, ...fromResearch];
