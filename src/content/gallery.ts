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
type Label = {
  title: string;
  date?: string;
  text: string;
  href?: string;
  /** Hangs beside another work: you can click it, but turning round doesn't stop at it */
  aside?: true;
};

export type Exhibit = Label &
  (
    | {
        kind: 'picture';
        src: string;
        alt: string;
        size: [width: number, height: number];
        hang: 'large' | 'small';
        /** Comes to life when you step up to it: see src/components/museum/moving.ts */
        moves?: 'paths';
        /** A game you can play on it: see games.ts */
        plays?: 'hoops' | 'match' | 'jutsu';
      }
    | { kind: 'plaque'; words: string }
  );

export type Room = {
  id: string;
  name: string;
  /** Short enough for the map */
  short: string;
  floor: 1 | 2;
  intro: string;
  ground: Ground;
  exhibits: Exhibit[];
};

/** Asahi's own pictures, in public/museum/photos */
const photo = (file: string, size: [number, number], alt: string, label: Label): Exhibit => ({
  kind: 'picture',
  hang: 'small',
  src: `/museum/photos/${file}.jpg`,
  alt,
  size,
  ...label,
});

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

const project = (slug: string, size: [number, number], plays: 'hoops' | 'match' | 'jutsu', text: string, alt: string): Exhibit => {
  const p = getProject(slug)!;
  return {
    kind: 'picture',
    hang: 'large',
    src: p.origin?.poster ?? p.image,
    alt,
    size,
    title: p.title,
    date: p.year,
    text,
    plays,
    href: `/projects/${slug}`,
  };
};

const { construction, x17, sleep, notadegen, basketball, jutsunami } = stats;

/** In the order the ball goes round. Every photo of someone presenting follows the poster it belongs to. */
export const rooms: Room[] = [
  {
    id: 'research',
    name: 'Research',
    short: 'Research',
    floor: 1,
    intro: 'Three posters from Mississippi State, with me beside each one.',
    ground: 'pine',
    exhibits: [
      poster(
        'construction-worker-activity',
        'Jun – Aug 2026',
        `Reads a worker's activity from body pose. ${construction.accuracyPercent} accuracy on ${construction.testVideos} videos of people it had never seen.`,
      ),
      photo('poster-construction', [960, 1200], 'Asahi in a dark suit, smiling beside the construction poster', {
        title: 'Presenting the construction study',
        date: 'July 2026',
        text: 'At the Summer Undergraduate Research Showcase, Mississippi State.',
        aside: true,
      }),
      poster(
        'x17-boson',
        'Nov 2024 – Aug 2025',
        `3D tools for exploring ${x17.events} particle events from the University of Notre Dame's Nuclear Science Laboratory.`,
      ),
      photo('poster-x17', [568, 710], 'Asahi in a grey blazer beside the X-17 boson poster', {
        title: 'Two posters, two days',
        date: 'April 2025',
        text: 'I presented my EEG work one day and this physics work the next, at the spring research symposium.',
        aside: true,
      }),
      poster(
        'adhd-sleep-biosignals',
        'Sep 2024 – Aug 2025',
        `Sleep EEG from ${sleep.recordings} people, with and without ADHD, compared band by band.`,
      ),
      photo('poster-sleep', [960, 1200], 'Asahi in a grey blazer beside the ADHD sleep poster', {
        title: 'Presenting the sleep study',
        date: 'April 2025',
        text: 'The first of my two days at the spring research symposium.',
        aside: true,
      }),
      photo('eeg-team', [1400, 872], 'Asahi, a professor and four teammates around a restaurant table, mid-lunch', {
        title: 'The EEG research team',
        text: 'Lunch with my professor and the team. Nobody is wearing electrodes.',
        aside: true,
      }),
    ],
  },
  {
    id: 'projects',
    name: 'Projects',
    short: 'Projects',
    floor: 1,
    intro: 'Things that watch, predict and keep score.',
    ground: 'white',
    exhibits: [
      project(
        'basketball-all-net-ai',
        [1760, 990],
        'hoops',
        `Finds the ball in a phone video. ${basketball.balls.found} of ${basketball.balls.total} spotted near the rim, up from ${basketball.balls.beforeTraining} before training. It used to be called Basketball All Net AI. Photo: Ricardo Diaz, CC BY 2.0.`,
        'A player on a rooftop court at sunset, the ball stopped just above the rim, with the words: Made? Missed? It won\'t guess.',
      ),
      project(
        'notadegen',
        [1590, 766],
        'match',
        `Football forecasts, scored after the match. Its team models beat the league average over ${notadegen.testMatches} Champions League games. Photo: Chris Eason, CC BY 2.0.`,
        'A goalkeeper alone on the grass, with the words: It said Newcastle, 59%. Coventry won 4-1.',
      ),
      project(
        'jutsunami',
        [1760, 990],
        'jutsu',
        `Knows ${jutsunami.moves} anime moves, recognized from a webcam and drawn in code.`,
        'Halftone print of Asahi and two shadow clones, each holding a glowing Rasengan',
      ),
    ],
  },
  {
    id: 'trophies',
    name: 'Trophies',
    short: 'Trophies',
    floor: 2,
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
      photo('trophy', [1050, 1400], 'Asahi shouting with joy, holding up a tall gold and purple trophy', {
        title: 'Best speaker in my division',
        text: 'The debate trophy I won for talking. This is my indoor voice.',
      }),
      photo('datathon-award', [1079, 809], 'Asahi holding a maroon prize bag in a row of eight people, in front of a slide that says Data for Mississippi', {
        title: 'Datathon runner-up, twice',
        date: '2024 and 2025',
        text: 'First for a team project on how to allocate education money, then for a World Cup predictor.',
      }),
    ],
  },
  {
    id: 'work',
    name: 'Work and campus',
    short: 'Work',
    floor: 2,
    intro: 'Jobs, keys and a hundred pigeonholes.',
    ground: 'pink',
    exhibits: [
      photo('residents', [1400, 1050], 'A selfie of Asahi with five residents, one of them eating pizza, in front of a bulldog mural', {
        title: 'Resident Advisor, Mississippi State',
        date: '2025 – Present',
        text: 'Programming, mentoring and keeping the peace for 100+ residents. There is a pigeonhole for each of the first hundred.',
      }),
      {
        kind: 'picture',
        hang: 'large',
        src: '/museum/photos/index-paths.png',
        alt: 'A made-up index chart: one line that splits into many possible futures, with the middle one in orange',
        size: [1800, 900],
        title: 'LonePine Investments, Kathmandu',
        date: 'May – Aug 2024',
        text: 'Quant intern: Monte Carlo stress tests for portfolios, automated market data and backtesting, and research dashboards. This index is made up. Each line is one way its year could go.',
        moves: 'paths',
      },
      photo('habitat', [1296, 970], 'A selfie of Asahi and two volunteers with shovels on a building site', {
        title: 'Habitat for Humanity',
        date: '2023 – 2024',
        text: 'With Freshman Reach. At first I focused on the digging. Looking back, I think about the people those homes would serve.',
      }),
      photo('food-fight', [1316, 1380], 'Volunteers on the floor painting a huge banner that says Food Fight', {
        title: 'Food Fight',
        text: 'Painting the banner for the Student Association\'s campaign. Later I became its Director of Service, 2024 to 2025.',
      }),
      photo('recycling', [960, 1280], 'Four volunteers in orange shirts at night, two of them sitting on a brick wall above bags of cans', {
        title: 'After Bulldog Bash',
        text: 'The recycling crew, in orange. Organizing service includes doing the work yourself.',
      }),
      {
        kind: 'picture',
        hang: 'small',
        ...siteData.about.photos.lunch,
        size: [653, 795],
        title: 'Lunch on campus',
        text: 'Also on the books: treasurer of the Data Science Club, 2026 to now, and secretary of Tau Beta Pi, 2025.',
      },
      photo('vsa-shirt', [782, 504], 'Asahi and a friend holding up a maroon MSU VSA T-shirt with a bird on it', {
        title: 'Unofficial member',
        date: '2026',
        text: 'I won this T-shirt at a Vietnamese Student Association meeting. Membership pending.',
      }),
      photo('global-night', [650, 470], 'Asahi in traditional dress with an arm out, beside a friend, at a busy campus party', {
        title: 'Global Night',
        date: '2026',
        text: 'International night on campus. I came dressed for it.',
        aside: true,
      }),
    ],
  },
  {
    id: 'off',
    name: 'Off hours',
    short: 'Off hours',
    floor: 2,
    intro: 'From Nepal, with a guitar and a football. The guitar works.',
    ground: 'white',
    exhibits: [
      photo('guitar', [912, 1330], "Asahi on a stage with an acoustic guitar, under prayer flags and beside Nepal's flag", {
        title: 'Solo at the farewell',
        text: 'Playing "Chaubandi Cholo" at a farewell event, inspired by the Nepali band Mukti and Revival. Just me, a guitar and a lot of prayer flags.',
      }),
      photo('stupa', [1039, 1400], 'Asahi in traditional dress at night in front of Boudha Stupa, hung with prayer flags', {
        title: 'Boudha Stupa, Kathmandu',
        text: 'Dressed up at the stupa, after dark. I came to Mississippi State from Nepal.',
        href: '/about',
      }),
      photo('number-seven', [933, 1400], 'Asahi from behind on a football pitch, in a red number 7 shirt', {
        title: 'Number 7',
        text: 'SIUUU!!! Ronaldo was my goat growing up. His hunger to keep becoming a better version of himself still inspires me.',
      }),
      photo('tetons', [933, 1400], 'Asahi in sunglasses in a meadow, with an old wooden barn and snowy mountains behind', {
        title: 'The Tetons',
        text: 'An old barn, a row of snowy peaks, and me in sunglasses.',
      }),
      photo('yellowstone', [900, 1350], 'Asahi sitting on a boardwalk railing beside an orange hot spring under a blue sky', {
        title: 'Yellowstone',
        text: 'The orange behind me is the hot spring itself, not a filter.',
        aside: true,
      }),
      photo('bison', [900, 1350], 'Asahi in a green valley, with a herd of bison grazing far behind', {
        title: 'A safe distance',
        text: 'Those dots behind me are bison.',
        aside: true,
      }),
    ],
  },
  {
    id: 'degrees',
    name: 'Two degrees',
    short: 'Degrees',
    floor: 2,
    intro: 'For my next trick: one student, two degrees, and a queen that disappears.',
    ground: 'pine',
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
        aside: true,
      },
      photo('datathon-talk', [1400, 887], 'Asahi at a lectern in a classroom, pointing at two charts on the screen', {
        title: 'B.S. Computer Science (AI) and B.S. Mathematics',
        date: 'Expected May 2027',
        text: 'Shackouls Honors College. Overall GPA 3.86 out of 4.00. Here both are at work: my charts on where teachers should go, at the 2024 datathon.',
      }),
      photo('chess-puzzles', [1080, 1677], 'Chess puzzle statistics: a rating of 1681, and 3,534 puzzles tried, 2,340 of them solved', {
        title: '3,534 chess puzzles',
        date: 'Since June 2023',
        text: 'And 2,340 of them solved. The other 1,194 were excellent practice at being wrong.',
      }),
      photo('chess-streak', [1052, 252], 'Three chess badges: 780 days, Legend and Crystal', {
        title: '780 days of chess',
        date: 'January 2027',
        text: 'The flame counts my daily streak. It does not take days off.',
      }),
      photo('campus', [933, 1400], 'Asahi in a dark suit and tie on the brick plaza in front of a campus building', {
        title: 'On campus',
        date: 'Starkville, MS',
        text: 'The same kind of suit as at the front desk, with better weather.',
        aside: true,
      }),
    ],
  },
];
