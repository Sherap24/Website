import type { ProjectEntry } from './types';
import { stats } from './stats';

const gh = (repo: string) => `https://github.com/Sherap24/${repo}`;
export const JUTSUNAMI_ONLINE = 'https://jutsunami.playa.workers.dev/';
/** Opens the game's own demo straight away. It never asks for a camera. */
export const JUTSUNAMI_DEMO = `${JUTSUNAMI_ONLINE}?demo=1`;
export const JUTSUNAMI_ONLINE_CODE = gh('Jutsunami-Online');
const blob = (repo: string, path: string) => `${gh(repo)}/blob/main/${path}`;

export const MCP_QUESTIONS = blob('NotADegen', 'docs/mcp_server.md#test-questions');

/**
 * Projects, shown in `order`. Every number must trace to a file in the project's own repository.
 * Set `hidden: true` to take a project off the site (lists, prev/next, sitemap) without losing its
 * content; its URL then redirects to /projects.
 */
export const projects: ProjectEntry[] = [
  {
    slug: 'basketball-all-net-ai',
    // The app's name. The repository, the PDFs and this page's address keep the earlier one.
    title: 'Airball',
    tagline: 'Film your shooting session. Get every shot back to review.',
    summary:
      'Formerly Basketball All Net AI. Film a session, mark the rim, and get a list of your shots with a made, missed or uncertain call on each one. You can correct any call. There are two versions: an Android app that makes the calls on the phone, and a server with a deeper computer-vision pipeline. Neither is publicly available yet.',
    status: 'in-progress',
    statusLabel: 'In development, not released',
    category: 'Computer vision, Full-stack',
    year: '2026',
    stack: 'Python, FastAPI, React Native, RF-DETR, ONNX Runtime, Docker',
    tags: ['Expo / React Native', 'TypeScript', 'FastAPI', 'Python', 'RF-DETR', 'ONNX Runtime', 'MediaPipe Pose', 'OpenCV', 'Docker', 'GitHub Actions'],
    // Sources: see `basketball` in stats.ts
    metrics: [
      { label: 'Near-rim balls found', value: `${stats.basketball.balls.found} of ${stats.basketball.balls.total}`, note: `Trained detector, 18 Dec 2026. Pretrained model: ${stats.basketball.balls.beforeTraining} of ${stats.basketball.balls.total}. Orange-color baseline: ${stats.basketball.balls.colorBaseline} of ${stats.basketball.balls.total}.` },
      { label: 'Wrong make/miss calls', value: '0', note: '19 real shots in three clips, the same ones the rules were built on. Unclear shots are marked uncertain.' },
      { label: 'Misses called "missed"', value: `${stats.basketball.misses.correct} of ${stats.basketball.misses.total}` },
      { label: 'Makes called "made"', value: `${stats.basketball.makes.correct} of ${stats.basketball.makes.total}`, note: 'The other two came out uncertain.' },
    ],
    descriptor: 'Shot tracking from a phone video, app to model',
    glance: {
      contribution:
        'Solo project, built with AI coding agents. AI-authored commits are labeled in the history. It covers the phone app, API, worker, vision pipeline, detector training and deployment setup.',
      evaluated:
        'Ball detection near the rim on 288 sampled frames (18 December 2026), then make/miss calls by the server pipeline on all 19 real shots in three practice clips (24 December 2026). One gym, one shooter, rim confirmed by hand.',
      result:
        `The pipeline found all 19 real shots with no false attempts. It called ${stats.basketball.makes.correct} of ${stats.basketball.makes.total} makes and ${stats.basketball.misses.correct} of ${stats.basketball.misses.total} misses correctly, got none wrong, and marked the other five uncertain. The rules were built on these same clips from one gym, so this is not an accuracy figure for other courts.`,
    },
    evidence: [
      { label: 'Shot results (24 Dec 2026)', href: blob('All-Net-AI', 'training/results/2026-12-24_ball_first_attempts.txt'), external: true },
      { label: 'Make/miss rules and label corrections (18 to 24 Dec 2026)', href: blob('All-Net-AI', 'training/results/2026-12-18_make_miss_rim_rules.txt'), external: true },
      { label: 'Ball detector and first shot results (18 Dec 2026)', href: blob('All-Net-AI', 'training/results/2026-12-18_trained_rfdetr.txt'), external: true },
      { label: 'Pretrained and color baselines (17 Dec 2026)', href: blob('All-Net-AI', 'training/results/2026-12-17_pretrained_rfdetr_vs_hsv.txt'), external: true },
      { label: 'API contract', href: blob('All-Net-AI', 'server/API.md'), external: true },
      { label: 'Deployment guide', href: blob('All-Net-AI', 'deploy/README.md'), external: true },
    ],
    whatItDoes: [
      'Record or pick a video. On Android the app can find and call the shots on the phone, handheld or propped up, with no account and no upload.',
      'Mark the rim, or adjust the position the app proposes. Without a confirmed rim, every shot stays uncertain.',
      'Get each shot back with a made, missed or uncertain call and a close-up to review. The server version adds a plain-language reason and 2D form measurements such as elbow and knee angle.',
      'Fix a wrong call, remove something that was not a shot, or report a shot the app missed. Totals update straight away.',
      'Follow attempts and make percentage across sessions.',
    ],
    why: [
      "I wanted a shot tracker I could use for free, without a subscription.",
      "I also didn't want to build something just for my résumé, so I talked to about 15 people who play. Two of them already filmed themselves for highlights and review. What bothered them was paying for a service, and not having slow motion.",
      "The progress tracking and streaks are inspired by Strava and Duolingo. Seeing yourself improve feels good, and a streak gets you back on the court.",
    ],
    problem:
      'A shot tracker that gives a confident wrong answer is worse than one that says it is not sure. The goal is to turn an ordinary phone video into a shot log where each call can be checked and corrected.',
    approach: [
      'Find the ball with an RF-DETR Small model trained on public basketball images and run with ONNX Runtime. A second pass on a full-resolution crop around the rim helps with small balls.',
      'Start a shot when the ball is seen above the confirmed rim, then trace its path back to the release. MediaPipe Pose tracks the shooter for the form measurements.',
      'Follow the ball down past the rim, then call made, missed or uncertain. A net slows the ball, so a "made" that falls too fast below the rim becomes uncertain.',
      'On Android, run a smaller version of the same idea on the phone, and follow the rim when the camera moves.',
      'Let people correct the calls. Corrections from users who opt in to training can be exported for later review.',
    ],
    architecture: [
      { stage: 'App', description: 'Expo and TypeScript client for web, iOS and Android: recording, rim editor, shot review and recap. With a server it adds accounts, uploads and trends.' },
      { stage: 'On the phone', description: 'An Android module looks around the rim for shots and runs the ball detector there. The video stays on the phone.' },
      { stage: 'API', description: 'FastAPI with accounts, per-user access checks, upload validation, quotas and rate limits. SQLite by default, Postgres supported.' },
      { stage: 'Worker', description: 'Takes jobs from a queue in the database, one at a time, with progress, a time limit and recovery after a restart. Runs inside the API process or on its own.' },
      { stage: 'Vision pipeline', description: 'Ball and rim detection, ball path, shot attempts, pose tracking and the make/miss decision.' },
      { stage: 'Review loop', description: 'Per-shot clips and reasons go back to the app. Corrections are stored beside the original call, not over it.' },
      { stage: 'Deployment', description: 'One Docker image holds the API, worker and web app, with Docker Compose and Caddy for HTTPS. Prepared, not deployed publicly.' },
    ],
    decisions: [
      'An unclear shot is reported as uncertain instead of guessed.',
      'Makes and misses are only called after a person confirms the rim.',
      'A shot starts from the ball, not from arm motion. Dribbles, walking and pump fakes had produced 11 false attempts; on the same clips there are now none.',
      'The planned first beta needs no account and keeps video analysis on the player\'s phone.',
      'On the server, raw video is deleted after analysis unless the user opts in to training.',
      'User corrections are kept apart from evaluation labels until a reviewer approves them, so feedback cannot quietly become ground truth.',
      'Backend tests, the app type check and the web build run in CI on every push.',
    ],
    results: [
      `Ball detection near the rim: ${stats.basketball.balls.found} of ${stats.basketball.balls.total} for the trained detector, against ${stats.basketball.balls.beforeTraining} of ${stats.basketball.balls.total} for the same model before basketball training and ${stats.basketball.balls.colorBaseline} of ${stats.basketball.balls.total} for the original orange-color method.`,
      'Shot detection: all 19 real shots found and no false attempts. The previous version found 17, with 11 false attempts.',
      `Make/miss on those 19 shots: ${stats.basketball.makes.correct} of ${stats.basketball.makes.total} makes and ${stats.basketball.misses.correct} of ${stats.basketball.misses.total} misses called correctly, no wrong calls, and five left uncertain.`,
      'These shot numbers are optimistic: the rules were built and checked on the same clips, from one gym. They are not an accuracy figure for new courts.',
      'Two shots first labeled as makes turned out to be misses when the video was checked again, so older reports count 8 makes and 11 misses.',
    ],
    limitations: [
      'The test is small: three clips from one gym with one shooter. It says little about other courts, balls or camera angles.',
      'An AI reviewer labeled the shots and the near-rim balls from enlarged frames. Asahi confirmed the two corrected shots; the other labels have not been checked by a person.',
      'The rim was confirmed by hand in every test. Automatic rim choice can fail when two hoops are in view.',
      'The phone app has only been tested on an Android emulator so far, and its own calls have no accuracy figure yet.',
      'The net check rests on one real example, and a hoop without a net would turn makes into uncertain.',
      'The trained model file is not in the public repository, so a server built from it falls back to color-based ball detection, and in a phone build the player calls every shot.',
      'Form measurements are 2D estimates from one camera, not biomechanics.',
      'Next: try the app on real phones, and test on a separate labeled set with new courts and shooters.',
    ],
    role: 'Solo project, built with AI coding agents. AI-authored commits are labeled in the history.',
    repo: gh('All-Net-AI'),
    image: '/projects/basketball-all-net-ai/rooftop.jpg',
    mediaCaption: 'An illustration: the ball and the marks are drawn, not output from the model.',
    credit: 'Airball photo: "Basketball on the Santee Court rooftops" by Ricardo Diaz on Flickr, CC BY 2.0, cropped, recolored and redrawn.',
    demoClip: {
      src: '/projects/basketball-all-net-ai/airball-demo.jpg',
      video: '/projects/basketball-all-net-ai/airball-demo.mp4',
      alt: 'Airball marking the ball, the rim and each call on a practice session',
      caption:
        "Airball's full pipeline on one real session, with the rim marked by hand. Time between shots is cut, and the ball is slowed near the rim.",
    },
    gallery: [
      { src: '/projects/basketball-all-net-ai/airball-welcome.jpg', caption: 'The way in. The app was called All Net AI before it was Airball.', alt: 'Airball welcome screen, near black: rows of dots and slashed rings for makes and misses above the words "Film your shots. See every one."', size: [780, 1560] },
      { src: '/projects/basketball-all-net-ai/airball-session.jpg', caption: 'A session at a glance, shown with the built-in sample. These shots are made up.', alt: 'Sample session screen: a ring of ticks around 32 of 50 shots, and 12 of 20 judged went in', size: [780, 1560] },
      { src: '/projects/basketball-all-net-ai/airball-review.jpg', caption: 'You settle the close ones: miss, make or can\'t tell. This shot is simulated.', alt: 'Shot review screen asking "Did it go in?" with equal Miss and Make buttons', size: [780, 1560] },
    ],
    relatedResearch: ['construction-worker-activity'],
    featured: true,
    order: 2,
  },
  {
    slug: 'notadegen',
    title: 'NotADegen',
    tagline: 'Soccer forecasts with a read-only MCP server for AI assistants',
    summary:
      'A forecasting lab for the Premier League and Champions League. It shows the chance of a home win, draw or away win from several models, records live forecasts before kickoff, and scores them after the match. A scheduled job keeps a public record and a live page up to date, an MCP server lets AI assistants look forecasts up, and all of it says where the models fail.',
    status: 'in-progress',
    statusLabel: 'Live, updated by a scheduled job',
    category: 'Forecasting, Sports analytics',
    year: '2026',
    stack: 'Python, MCP, DuckDB, Streamlit, pytest, GitHub Actions',
    tags: ['Python 3.12', 'DuckDB', 'Poisson', 'Dixon-Coles', 'Elo', 'MCP', 'Streamlit', 'pytest', 'GitHub Actions'],
    // Source: NotADegen/docs/research/forecast_review_2026-12.md
    metrics: [
      { label: 'Historical test: log-loss gain over baseline', value: stats.notadegen.gain, note: `${stats.notadegen.testMatches} Champions League matches, 2024/25 and 2025/26. Lower log loss means better probabilities.` },
      { label: 'MCP server test questions', value: `${stats.notadegen.mcp.right} of ${stats.notadegen.mcp.questions}`, note: 'One run with Claude Sonnet, 27 Dec 2026.' },
      { label: 'Reliable edge on total goals', value: 'None', note: 'No model reliably beats the league average.' },
      { label: 'Bets placed', value: '0', note: 'Paper only, by design.' },
    ],
    descriptor: 'Football forecasts, scored after the match',
    glance: {
      contribution:
        'Solo project, built with AI coding agents. Commits authored by Claude are labeled in the history; version 1.0 was merged as one combined commit. It covers the data pipeline, models, evaluation, forecast record, live page, dashboard and MCP server.',
      evaluated:
        `Historical: ${stats.notadegen.testMatches} Champions League matches from 2024/25 and 2025/26, with the models frozen before the test. Live forecasts are recorded before kickoff and scored separately, on a public record that began on ${stats.notadegen.publicSince}.`,
      result:
        'On the historical test, every team model beat a league-average baseline on win, draw or loss. The live record is still too small for any conclusion.',
    },
    evidence: [
      { label: 'Public forecast record and current scores', href: 'https://github.com/Sherap24/NotADegen/tree/ledger', external: true },
      { label: 'MCP server and its 20 test questions', href: blob('NotADegen', 'docs/mcp_server.md'), external: true },
      { label: 'Forecast review, December 2026', href: blob('NotADegen', 'docs/research/forecast_review_2026-12.md'), external: true },
      { label: 'Champions League evaluation', href: blob('NotADegen', 'docs/champions_league.md'), external: true },
      { label: 'Premier League evaluation', href: blob('NotADegen', 'docs/evaluation.md'), external: true },
      { label: 'Log of Champions League test runs', href: blob('NotADegen', 'config/test_runs_cl.jsonl'), external: true },
    ],
    whatItDoes: [
      'Pick a league and a fixture to see win, draw and loss chances, expected goals and likely scores from each model.',
      'Compare the models side by side, with form, head-to-head records and standings.',
      'See a clear reason when a forecast is hidden because its data is old or fails a check.',
      'Look back at past forecasts next to the real results.',
      'Follow the current Premier League season on the live page: title, top-four and relegation chances, and the next matches.',
      'Ask Claude or another assistant about any public forecast through the MCP server, and get its record ID back.',
    ],
    why: [
      "I'm interested in bet sizing, soccer and statistics, so I put them into one model. I keep working on it to see whether I can find patterns and show them.",
      "I also wanted a Fantasy Premier League drafting expert at my fingertips, again without paying for a subscription.",
    ],
    problem:
      'Football predictions are everywhere, and few are checked afterwards. The goal is a forecaster that records its numbers before kickoff, makes later edits detectable, and reports where it fails to beat a simple baseline.',
    approach: [
      'Build 90-minute forecasts from Poisson, Dixon-Coles and Elo models, with a separate Elo model for the Champions League.',
      'Freeze each model, then test it on later seasons against a league-average baseline.',
      'Record live forecasts before kickoff in an append-only file where each entry is chained to the one before it.',
      'Report historical tests and live forecasts separately.',
    ],
    architecture: [
      { stage: 'Data', description: 'Match history from openfootball, pinned to fixed versions, plus current fixtures from the football-data.org API.' },
      { stage: 'Store', description: 'DuckDB tables, with checks on data quality and freshness.' },
      { stage: 'Models', description: 'Frozen versions of Poisson, Dixon-Coles and Elo that produce win, draw and loss chances, scores and goal totals.' },
      { stage: 'Ledger', description: 'Since 24 December 2026 an unattended GitHub job records Premier League forecasts up to 72, 24 and 3 hours before kickoff on a public branch. Entries are hash-chained, so changes can be detected.' },
      { stage: 'Live page', description: 'Reads the public record and shows season chances, coming matches, past forecasts and scores.' },
      { stage: 'MCP server', description: 'One read-only file that lets AI assistants query the public record. It checks the hash chain before it answers and never makes a forecast.' },
      { stage: 'Dashboard', description: 'A Streamlit app that runs locally. A hosted read-only copy is prepared but not deployed.' },
    ],
    decisions: [
      'Paper only: it never places bets or recommends them.',
      'Model versions are frozen before testing, and each test run is logged.',
      'A forecast with old or failing inputs is hidden, with the reason shown.',
      'Missed collection windows are never filled in afterwards.',
      'The dashboard\'s public mode uses only openly licensed data and needs no API key.',
    ],
    results: [
      `Historical, Champions League (${stats.notadegen.testMatches} matches, 2024/25 and 2025/26): log loss was ${stats.notadegen.logLoss.poisson} for Poisson and Dixon-Coles and ${stats.notadegen.logLoss.elo} for Elo, against ${stats.notadegen.logLoss.baseline} for the baseline. Lower is better. The 95% intervals for the gains exclude zero.`,
      'Historical, Premier League (380 matches, 2025/26): Dixon-Coles scored 1.028 against 1.084 for the baseline. The gain was about half of what it was in 2023 to 2025.',
      `Live: the public record began on ${stats.notadegen.publicSince} and scores itself. Its rules allow no verdict before 100 matches. An earlier ledger on my computer had ${stats.notadegen.live.resolved} resolved matches by ${stats.notadegen.live.asOf}, also too few to conclude anything.`,
      `MCP server: Claude Sonnet got ${stats.notadegen.mcp.right} of ${stats.notadegen.mcp.questions} test questions right in one run on 27 December 2026, ${stats.notadegen.mcp.answered} answered and ${stats.notadegen.mcp.refused} correctly refused. The questions were written alongside the server, so this shows that the tools work, not that an assistant will always be right.`,
      'No model reliably beats the league average on total goals or on whether both teams score.',
      'A second Champions League model looked better in validation, but the gain did not hold on the test set.',
    ],
    limitations: [
      'The earlier ledger, kept on my computer, had gaps: forecasts were recorded in only 7 separate hours between 9 and 16 December 2026. The public record is kept by an unattended job instead.',
      'Draws are under-forecast in the Premier League. No model ever made a draw the most likely result.',
      'The main models do not use lineups or injuries, and they cover 90 minutes only.',
      'No edge over the betting market is claimed.',
      'Next: let the public record reach 100 matches before judging it.',
    ],
    role: 'Solo project, built with AI coding agents. Commits authored by Claude are labeled in the history; version 1.0 was merged as one combined commit.',
    repo: gh('NotADegen'),
    actions: [
      { label: 'MCP evaluation', href: MCP_QUESTIONS },
      { label: 'Live forecasts', href: '/notadegen/live' },
      { label: 'Play the forecast games', href: '/notadegen' },
    ],
    image: '/projects/notadegen/keeper.jpg',
    mediaCaption:
      'One forecast that missed: it gave Newcastle 59%, and Coventry won 4-1. A look back using only earlier results, not a live forecast.',
    credit: 'NotADegen photo: "Alone" by Chris Eason on Flickr, CC BY 2.0, cropped with text added. The goalkeeper is from another match.',
    disclaimer:
      'Statistical research only. Not financial or betting advice. My lawyer told me to say that.',
    relatedResearch: [],
    featured: true,
    order: 0,
  },
  {
    slug: 'jutsunami',
    title: 'Jutsunami',
    tagline: 'Two webcams, the same hand signs. First to finish lands the hit.',
    summary:
      'Jutsunami Online is a live two-player game in the browser. Open a private link, hold up your palm and race a friend through the same hand signs, or fight a bot. Your own device reads your hands, and a server decides who finished first. It grew out of a desktop demo that turns six anime hand signs into effects on your webcam.',
    status: 'shipped',
    statusLabel: 'Live, free to play',
    category: 'Real-time web, Computer vision',
    year: '2026',
    stack: 'TypeScript, React, MediaPipe, WebSockets, WebRTC, Cloudflare Durable Objects, Playwright',
    tags: ['TypeScript', 'React', 'MediaPipe', 'WebSockets', 'WebRTC', 'Cloudflare Workers', 'Durable Objects', 'Playwright'],
    // Sources: Jutsunami-Online/CLOUDFLARE.md and ARCHITECTURE.md
    metrics: [
      { label: 'Matches at once, in a local test', value: String(stats.jutsunami.online.matchesAtOnce), note: "All of them finished. It shows the matches don't get in each other's way. It doesn't measure Cloudflare's network." },
      { label: 'Matches a day on the free plan', value: stats.jutsunami.online.matchesPerDay, note: 'Worked out from the storage writes one match needs, not measured.' },
      { label: 'Time to come back after a drop', value: `${stats.jutsunami.online.reconnectSeconds} seconds`, note: 'Hits that already landed stay landed.' },
      { label: 'First visit', value: 'About 11 MB', note: 'Mostly the hand-tracking files, which the browser then keeps.' },
    ],
    why: [
      "I found a few competitors, but none that fully captured what I wanted to see: a chaotic player-versus-player contest with a bit of Omegle in it.",
      "Getting it live meant working out Cloudflare hosting and video rendering on a small budget, while keeping it great to play.",
    ],
    whatItDoes: [
      'Send a friend a private link, or fight a bot on easy, medium or hard. There are no accounts and no public chat.',
      'Race through the same signs: palm, fist, peace, and later Six Seven, a two-hand move. The first to finish lands the hit.',
      'Turn on silent live video with a friend, or leave it off.',
      'Drop out and come back within 45 seconds, then vote for a rematch.',
      'Watch a demo of every hit without a camera.',
    ],
    problem:
      'Two people race to finish the same hand signs, so a split second decides who gets hit. Both have to see the same signs, trust who was first and keep playing through a dropped connection. And a student has to be able to afford it.',
    approach: [
      "MediaPipe runs in a web worker in the player's browser and turns each frame into hand points.",
      'Rules score each sign, and it has to hold steady for a moment before it counts. Anything unclear is ignored.',
      "Only the sign's name goes to the server, over a WebSocket.",
      'The server checks the sign, the turn and the deadline, takes off the damage and sends both players the same new state.',
      'The bot runs the same match rules inside the page, so it needs no server.',
    ],
    architecture: [
      { stage: 'In the browser', description: 'React client, with hand tracking in a web worker at up to 20 frames a second.' },
      { stage: 'One small server per duel', description: 'A Cloudflare Durable Object holds the turn order, damage and deadlines for one match, and sleeps when nobody needs it.' },
      { stage: 'Live video', description: 'A direct, silent WebRTC call between two friends. If their network blocks it, small pictures go through the server instead, within a daily limit.' },
      { stage: 'Fair shares', description: 'Each network gets a limited part of the free daily allowance, so one player cannot use up everybody\'s day.' },
      { stage: 'Health check', description: 'A scheduled job opens a real room every hour and files a GitHub issue if that fails.' },
    ],
    decisions: [
      "It stops instead of sending me a bill. A coding agent's first hosting plan looked good on paper: use the free allowance, carry on with credits, and alert me afterwards. I could have been asleep while the bill grew, so I turned it down. The game runs on a plan that shuts off at its daily limit. The cost: on a very busy day, duels with friends pause until the limit resets, and you get the bot.",
      "A test user talked me into live video. I had left it out because of the risk of indecency and of children seeing it. But without it the game was easier to build and no fun to come back to. So it's in, with guard rails: it only works between two friends with a private link, it has no sound, and either of you can switch it off before you join or at any time. Matching strangers would need age checks, reporting and moderation first.",
      'The server keeps the score. A browser can only say "I made this sign", never "I won". The cost: a modified browser can still fake a sign, so I don\'t run rankings or prizes.',
      'Your hands are read on your own device. The server gets signs, not camera frames, unless you turn on video with a friend and your network blocks the direct call. The cost: a bigger first download, about 11 MB.',
      'Each duel gets its own small server, so a crowded match cannot slow the others down.',
    ],
    results: [
      'In a local test, 300 matches ran at the same time and every one finished.',
      'A browser test plays a match, a reload and a rematch on a local copy of the Cloudflare server.',
      'Hand-sign recognition has been tested with made-up hand data only. There is no accuracy figure from real cameras yet.',
    ],
    limitations: [
      'No accuracy results from real cameras yet.',
      "The 300-match test ran on one computer, so it says nothing about real network delay. A slow connection can still cost you a close race.",
      "A determined script could use up the free plan's daily requests and pause duels with friends until the next day. It could not cause a bill.",
      'The hand-tracking limits have not been checked across skin tones, lighting and camera types.',
    ],
    role: 'Solo project, built with AI coding agents. Commits authored by Claude are labeled in the history.',
    descriptor: 'Real-time two-player webcam game',
    glance: {
      contribution:
        'Solo project, built with AI coding agents. Commits authored by Claude are labeled in the history. It covers the game design, hand tracking, match server, live video, bot and hosting.',
      evaluated:
        'Automated tests of the match rules, reconnection and server limits, plus 300 simultaneous matches on one computer. Recognition has been tested with made-up hand data only, not on real people.',
      result:
        `The game is live. In a local test, ${stats.jutsunami.online.matchesAtOnce} matches ran at once and all finished. By my count the free plan fits about ${stats.jutsunami.online.matchesPerDay.replace('About ', '')} matches a day.`,
    },
    repo: JUTSUNAMI_ONLINE_CODE,
    actions: [
      { label: 'Watch the demo', href: JUTSUNAMI_DEMO },
      { label: 'Play it', href: JUTSUNAMI_ONLINE },
    ],
    evidence: [
      { label: 'How it works', href: blob('Jutsunami-Online', 'ARCHITECTURE.md'), external: true },
      { label: 'Hosting, daily limits and the 300-match test', href: blob('Jutsunami-Online', 'CLOUDFLARE.md'), external: true },
    ],
    image: '/projects/jutsunami/online.webp',
    cardImage: '/projects/jutsunami/online-card.jpg',
    demoClip: {
      src: '/projects/jutsunami/duel.jpg',
      video: '/projects/jutsunami/duel.mp4',
      alt: 'Jutsunami Online: a fox and a tiger trade hits in a duel',
      caption: 'Highlights of a two-player match on a local server. The signs came from a keyboard shortcut for testing, not a camera.',
    },
    origin: {
      title: 'Where it started',
      paragraphs: [
        "The first Jutsunami runs on your own computer, in Python. It knows six moves: Shadow Clone, Rasengan, Chidori, Kamehameha, Unlimited Void and Gear Second. Shadow clones are cut live from the camera picture and copy what you do, and every effect is drawn in code.",
        `It runs at about ${stats.jutsunami.fps} frames a second on my laptop with the clones on. The recognizers are rules I can read, not a trained model, and live accuracy hasn't been measured on real people.`,
      ],
      video: '/projects/jutsunami/demo.mp4',
      poster: '/projects/jutsunami/poster.png',
      repo: gh('Jutsunami'),
      stack: 'Python, MediaPipe Holistic, OpenCV, pytest, GitHub Actions',
    },
    gallery: [
      { src: '/projects/jutsunami/clones-rasengan-duo.jpg', caption: 'Shadow clones cut from the live feed, mid-Rasengan.', alt: 'Shadow clones performing a Rasengan', video: '/projects/jutsunami/clones-rasengan.mp4' },
      { src: '/projects/jutsunami/kamehameha-duo.jpg', caption: 'Charge-then-release Kamehameha, gated in time.', alt: 'Kamehameha effect', video: '/projects/jutsunami/kamehameha.mp4' },
      { src: '/projects/jutsunami/two-jutsu-duo.jpg', caption: 'Two jutsus chained back to back.', alt: 'Two chained jutsu effects', video: '/projects/jutsunami/two-jutsu.mp4' },
    ],
    relatedResearch: ['construction-worker-activity'],
    featured: true,
    order: 1,
  },
  {
    slug: 'whos-that',
    hidden: true, // no public code, demo or evidence to link yet
    title: "Who's That?",
    tagline: 'Privacy-conscious face and multimodal object matching',
    summary:
      'A webcam computer-vision system with three modes: match a face against a private enrollment folder, find an object from a reference image, or find an object from a text description. Weak or ambiguous matches are shown as Unknown.',
    status: 'shipped',
    statusLabel: 'Course project, refactored',
    category: 'Computer vision, Multimodal retrieval',
    year: '2025',
    tags: ['YOLO', 'VGG-Face', 'DETR', 'OpenCLIP', 'PyTorch', 'TensorFlow', 'pytest'],
    metrics: [
      { label: 'Modes', value: '3', note: 'Face, image query, text query' },
      { label: 'Offline tests', value: '13', note: 'Run without a webcam or model weights' },
    ],
    problem:
      'A one-shot recognition demo is easy; a defensible one needs privacy handling, honest thresholds and a way to run tests without a camera or large model files.',
    approach: [
      'Face mode: YOLO face detections, VGG-Face fc7 embeddings and cosine similarity against a centroid per enrolled person.',
      'Object modes: DETR region proposals scored with OpenCLIP image or text embeddings.',
      'Load each model once and reuse it; reject weak or ambiguous matches as Unknown using a threshold and a minimum margin.',
      'Keep enrollment photos outside version control and make model downloads an explicit opt-in.',
    ],
    architecture: [
      { stage: 'Detect', description: 'YOLO for faces; DETR for object proposals.' },
      { stage: 'Embed', description: 'VGG-Face fc7 for faces; OpenCLIP image and text encoders for objects.' },
      { stage: 'Match', description: 'Cosine similarity with threshold and margin; Unknown when evidence is weak.' },
      { stage: 'CLI', description: 'A `whos-that` command with face, image and text subcommands, device auto-selection (CUDA, MPS, CPU) and pinned dependencies.' },
    ],
    decisions: [
      'Privacy by default: private enrollment folder, EXIF-stripping guidance, PRIVACY.md and SECURITY.md, no bundled weights.',
      'Downloads are disabled unless `--allow-downloads` is passed; untrusted `.pt` files are never loaded.',
      'Documented that fc7 cosine similarity is a baseline, not proof of identity.',
      'A model manifest records source, version and hash of every file used in a demo for reproducibility.',
    ],
    results: [
      'The original course version compared recognition across three modalities; the refactor adds a tested package, CLI and CI.',
      'Thresholds are shipped as examples and are explicitly uncalibrated; calibration on separate known and unknown photos is the intended evaluation.',
    ],
    limitations: [
      'Accuracy, fairness across demographics, liveness and spoof resistance are unknown.',
      'DETR can only propose objects in its learned classes; OpenCLIP can produce spurious semantic matches.',
      'No frame-rate or memory claims are made; speed depends on hardware.',
    ],
    role: 'Co-developer with Piyush Chaudhary: face-recognition and matching pipeline, and the privacy-focused package refactor.',
    team: 'Asahi Lama Sherpa and Piyush Chaudhary (machine learning course project)',
    repo: '', // gh('whos-that') returns 404: repo is private or missing
    image: '/projects/whos-that.png',
    relatedResearch: [],
    featured: true,
    order: 3,
  },
  {
    slug: 'winning-xi',
    hidden: true, // no public code, demo or evidence to link yet
    title: 'Winning XI',
    tagline: 'World Cup outcome predictor',
    summary:
      'A probabilistic match and tournament predictor that combines historical international results, calibrated team-strength ratings and Monte Carlo simulation to produce win probabilities and tournament forecasts.',
    status: 'shipped',
    statusLabel: 'Datathon entry',
    category: 'Probabilistic modeling, Sports analytics',
    year: '2025',
    tags: ['Python', 'Monte Carlo', 'Probabilistic modeling', 'Calibration'],
    metrics: [
      { label: 'Simulations per tournament', value: '10,000+' },
      { label: 'Historical data', value: '20+ years', note: 'International match results' },
    ],
    problem: 'Single-number predictions hide uncertainty. Tournament outcomes depend on many chained matches, so forecasts must propagate uncertainty rather than pick winners.',
    approach: [
      'Estimate calibrated team-strength ratings from 20+ years of international results.',
      'Convert rating differences into match outcome probabilities.',
      'Simulate the full tournament bracket thousands of times to get advancement and title probabilities.',
    ],
    architecture: [
      { stage: 'Data', description: 'Historical international match results.' },
      { stage: 'Ratings', description: 'Calibrated team-strength estimates.' },
      { stage: 'Match model', description: 'Probabilistic win/draw/loss outcomes.' },
      { stage: 'Simulation', description: 'Monte Carlo over the tournament structure (10,000+ runs).' },
    ],
    decisions: ['Report distributions and advancement probabilities, not point picks.', 'Prioritize calibration over raw accuracy.'],
    results: ['Runner-up at a 2025 university data science datathon. Built, slides included, in about an hour.'],
    limitations: ['Ratings depend on historical match quality and do not model injuries or lineups.'],
    role: 'Sole developer.',
    repo: '', // gh('winning-xi') returns 404: repo is private or missing
    image: '/projects/winning-xi.png',
    relatedResearch: [],
    featured: false,
    order: 4,
  },
  {
    slug: 'quickquant',
    hidden: true, // no public code, demo or evidence to link yet
    title: 'QuickQuant',
    tagline: 'Financial news analyzer with semantic retrieval',
    summary:
      'Processes 1,000+ financial articles per day and retrieves relevant stories in under a second using embeddings and similarity search.',
    status: 'shipped',
    statusLabel: 'Working system',
    category: 'NLP, Information retrieval',
    year: '2024-2025',
    tags: ['NLP', 'Embeddings', 'FAISS', 'spaCy', 'Python'],
    metrics: [
      { label: 'Articles per day', value: '1,000+' },
      { label: 'Retrieval time', value: '< 1 s' },
    ],
    problem: 'High-volume news streams bury relevant signals; keyword search misses semantically related stories.',
    approach: [
      'Ingest and clean articles, extract entities with spaCy.',
      'Embed articles and index them for approximate nearest-neighbor search with FAISS.',
      'Return semantically similar stories for a query in under a second.',
    ],
    architecture: [
      { stage: 'Ingest', description: 'Article collection and cleaning.' },
      { stage: 'Embed', description: 'Sentence embeddings per article.' },
      { stage: 'Index', description: 'FAISS vector index.' },
      { stage: 'Retrieve', description: 'Similarity search with sub-second latency.' },
    ],
    decisions: ['Use vector search rather than keyword matching so related stories surface without shared terms.'],
    results: ['Handles 1,000+ articles per day with retrieval under one second.'],
    limitations: ['Retrieval quality was judged qualitatively; a labeled relevance benchmark is future work.'],
    role: 'Sole developer.',
    repo: '', // gh('quickquant') returns 404: repo is private or missing
    image: '/projects/quickquant.png',
    relatedResearch: [],
    featured: false,
    order: 5,
  },
];

/** Projects shown on the site, in display order. Hidden ones are left out. */
export function getAllProjects(): ProjectEntry[] {
  return projects.filter((p) => !p.hidden).sort((a, b) => a.order - b.order);
}

/** Looks up any project, hidden ones included: check `hidden` before rendering it. */
export function getProject(slug: string): ProjectEntry | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getFeaturedProjects(): ProjectEntry[] {
  return getAllProjects().filter((p) => p.featured);
}
