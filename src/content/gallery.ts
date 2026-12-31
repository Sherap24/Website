import type { Ground } from '@/components/site/Shell';
import { getProject } from './projects';
import { getResearch } from './research';
import { siteData } from './siteData';
import { stats } from './stats';

/**
 * The museum: its rooms and what hangs in them. Dates, roles and results must agree with the
 * PDFs (/resume.pdf and /academic-cv.pdf). The frames and room names are baked into the building, so after
 * adding, removing or reshaping an exhibit, or renaming a room, run scripts/museum/run.mjs.
 */
type Label = { title: string; date?: string; text: string; href?: string };

export type Exhibit = Label &
  (
    | { kind: 'picture'; src: string; alt: string; size: [width: number, height: number]; hang: 'large' | 'small' }
    | { kind: 'plaque'; words: string }
  );

export type Room = { id: string; name: string; intro: string; ground: Ground; exhibits: Exhibit[] };

const poster = (slug: string, date: string, text: string): Exhibit => {
  const r = getResearch(slug)!;
  return {
    kind: 'picture',
    hang: 'large',
    src: r.posterImage,
    alt: `Research poster: ${r.title}`,
    size: r.posterSize,
    title: r.shortTitle,
    date,
    text,
    href: `/research/${slug}`,
  };
};

const project = (slug: string, size: [number, number], text: string, alt: string): Exhibit => {
  const p = getProject(slug)!;
  return {
    kind: 'picture',
    hang: 'large',
    src: p.image,
    alt,
    size,
    title: p.title,
    date: p.year,
    text,
    href: `/projects/${slug}`,
  };
};

const { construction, x17, sleep, notadegen, basketball, jutsunami } = stats;

export const rooms: Room[] = [
  {
    id: 'degrees',
    name: 'Two degrees',
    intro: 'Mississippi State University, where one major turned out not to be enough.',
    ground: 'pink',
    exhibits: [
      {
        kind: 'picture',
        hang: 'large',
        src: siteData.personal.headshot,
        alt: 'Portrait of Asahi in a dark suit and tie',
        size: [1152, 1630],
        title: 'Portrait of the student',
        date: 'Starkville, MS',
        text: 'Resident Advisor, Data Science Club treasurer and debate champion.',
      },
      {
        kind: 'plaque',
        words: 'CS + Math',
        title: 'B.S. Computer Science (AI) and B.S. Mathematics',
        date: 'Expected May 2027',
        text: 'Shackouls Honors College. Overall GPA 3.86 out of 4.00.',
      },
    ],
  },
  {
    id: 'research',
    name: 'Research',
    intro: 'Three posters, each presented at Mississippi State.',
    ground: 'pine',
    exhibits: [
      poster(
        'construction-worker-activity',
        'Jun – Aug 2026',
        `Reads a worker's activity from body pose. ${construction.accuracyPercent} accuracy on ${construction.testVideos} videos of people it had never seen.`,
      ),
      poster(
        'x17-boson',
        'Nov 2024 – Aug 2025',
        `3D tools for exploring ${x17.events} particle events from the University of Notre Dame's Nuclear Science Laboratory.`,
      ),
      poster(
        'adhd-sleep-biosignals',
        'Sep 2024 – Aug 2025',
        `Sleep EEG from ${sleep.recordings} people, with and without ADHD, compared band by band.`,
      ),
    ],
  },
  {
    id: 'projects',
    name: 'Projects',
    intro: 'Things that watch, predict and keep score. Please touch the exhibits.',
    ground: 'white',
    exhibits: [
      project(
        'basketball-all-net-ai',
        [1760, 990],
        `Formerly Basketball All Net AI. Finds the ball in a phone video. ${basketball.balls.found} of ${basketball.balls.total} spotted near the rim, up from ${basketball.balls.beforeTraining} before training. Photo: Ricardo Diaz, CC BY 2.0.`,
        'A player on a rooftop court at sunset, the ball stopped just above the rim, with the words: Made? Missed? It won\'t guess.',
      ),
      project(
        'notadegen',
        [1590, 766],
        `Football forecasts, scored after the match. Its team models beat the league average over ${notadegen.testMatches} Champions League games. Photo: Chris Eason, CC BY 2.0.`,
        'A goalkeeper alone on the grass, with the words: It said Newcastle, 59%. Coventry won 4-1.',
      ),
      project(
        'jutsunami',
        [1760, 990],
        `Knows ${jutsunami.moves} anime moves, recognized from a webcam and drawn in code.`,
        'Halftone print of Asahi and two shadow clones, each holding a glowing Rasengan',
      ),
    ],
  },
  {
    id: 'work',
    name: 'Work and campus',
    intro: 'Jobs, keys and budgets.',
    ground: 'pink',
    exhibits: [
      {
        kind: 'plaque',
        words: 'Quant intern',
        title: 'LonePine Investments, Kathmandu',
        date: 'May – Aug 2024',
        text: 'Monte Carlo stress tests for portfolios, automated market data and backtesting, and research dashboards.',
      },
      {
        kind: 'plaque',
        words: '100+ residents',
        title: 'Resident Advisor, Mississippi State',
        date: '2025 – Present',
        text: 'Programming, mentoring and keeping the peace.',
      },
      {
        kind: 'picture',
        hang: 'small',
        ...siteData.about.photos.lunch,
        size: [653, 795],
        title: 'Lunch on campus',
        text: 'Also on the books: treasurer of the Data Science Club, 2026 to now, and secretary of Tau Beta Pi, 2025.',
      },
    ],
  },
  {
    id: 'trophies',
    name: 'Trophies',
    intro: 'Mostly for arguing.',
    ground: 'pine',
    exhibits: [
      {
        kind: 'picture',
        hang: 'large',
        ...siteData.about.photos.debate,
        size: [1024, 880],
        title: 'National IPDA debate champions',
        date: '2024 and 2025',
        text: 'Two team titles, and best speaker in my division in 2025.',
      },
      {
        kind: 'plaque',
        words: 'Runner-up',
        title: 'Datathon, twice',
        date: '2024 and 2025',
        text: 'First for a team project on how to allocate education money, then for a World Cup predictor.',
      },
    ],
  },
];
