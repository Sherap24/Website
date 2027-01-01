import type { ProjectEntry } from './types';
import { stats } from './stats';

const gh = (repo: string) => `https://github.com/Sherap24/${repo}`;
export const JUTSUNAMI_ONLINE = 'https://jutsunami.playa.workers.dev/';
/** Opens the game's own demo straight away. It never asks for a camera. */
export const JUTSUNAMI_DEMO = `${JUTSUNAMI_ONLINE}?demo=1`;
const blob = (repo: string, path: string) => `${gh(repo)}/blob/main/${path}`;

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
      "I also didn't want to build something just for my résumé. I interviewed people around me who might use it, found out what bothered them, and aimed at that.",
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
      { label: 'MCP evaluation', href: blob('NotADegen', 'docs/mcp_server.md#test-questions') },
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
    tagline: 'Make a hand sign at your webcam. The jutsu fires.',
    summary:
      'A local, real-time webcam demo that recognizes six anime-inspired moves (Shadow Clone, Rasengan, Chidori, Kamehameha, Unlimited Void, Gear Second) from MediaPipe landmarks, interpretable geometry and a temporal gate. Shadow clones are cut live from the camera feed and copy your moves. Every effect is drawn in code. Jutsunami Online is a separate multiplayer version that runs in the browser.',
    status: 'shipped',
    statusLabel: 'Open-source demo',
    category: 'Computer vision, Human-computer interaction',
    year: '2026',
    tags: ['MediaPipe Holistic', 'OpenCV', 'Finite-state machines', 'Python', 'pytest', 'GitHub Actions'],
    metrics: [
      { label: 'Jutsus', value: '6', note: 'Chainable; the Rasengan can be thrown with a flick' },
      { label: 'End-to-end speed', value: 'About 6 FPS', note: "Demo recording on the author's laptop CPU, live clones on" },
      { label: 'Runs', value: 'Locally', note: 'No cloud service. Camera frames stay on your computer.' },
      { label: 'Evaluation capture', value: 'Landmarks only', note: 'Capture and evaluation tools store coordinates, never frames. A separate opt-in --record flag saves the app window as a local mp4.' },
    ],
    why: [
      "I found a few competitors, but none that fully captured what I wanted to see: a chaotic player-versus-player contest with a bit of Omegle in it.",
      "Getting it live meant working out Cloudflare hosting and video rendering on a small budget, while keeping it great to play.",
    ],
    problem:
      'Gesture demos are easy to build and hard to trust: thresholds are tuned by eye, ambiguity is hidden and accuracy is rarely measured. Jutsunami treats gesture recognition as an explainable measurement problem with explicit unknown rejection and an evaluation harness that avoids train/test leakage.',
    approach: [
      'Convert MediaPipe hand and pose landmarks into a validated, tracker-independent Observation.',
      'Compute scale-normalized features: finger extension from joint angles and reach, inter-hand distance divided by shoulder width, face-relative position.',
      'Score each gesture with explainable per-frame evidence in [0, 1].',
      'Gate decisions in time: threshold, winner margin, consecutive-frame stability, ordered stages and cooldown.',
      'Capture landmark coordinates only (no video frames) for evaluation, and score each class on session-separated data. Recording the display window is a separate, opt-in --record option.',
    ],
    architecture: [
      { stage: 'Camera and tracking', description: 'OpenCV capture and lazily initialized MediaPipe Holistic, converted at a strict domain boundary.' },
      { stage: 'Features', description: 'Scale-normalized geometry: finger patterns, arm extension, hand and face proximity.' },
      { stage: 'Recognition', description: 'Rule-based ranked evidence for six moves, with unknown as a first-class answer.' },
      { stage: 'Temporal gate', description: 'Score ≥ 0.72, winner margin ≥ 0.08, six stable frames, Kamehameha-style charge-then-release stage order. The same move waits 2 seconds before firing again; a different one waits 0.6.' },
      { stage: 'Presentation', description: 'Landmark overlay, HUD, original procedural effects and JSONL event log.' },
    ],
    decisions: [
      'Scores are heuristic evidence, not calibrated probabilities, and are documented as such.',
      'Unknown is a first-class output: a frame with no score above threshold, or an ambiguous top two, never triggers.',
      'The Observation boundary keeps tracker objects out of recognition code, so a learned classifier could later implement the same Evidence interface once session-separated evaluation justifies it.',
      'No franchise footage, art or music is used; effects are original and the project is labeled an independent educational fan project (MIT licensed).',
    ],
    results: [
      'Automated tests cover every move, unknown and ambiguity rejection, stage ordering, cooldown, reset and serialization.',
      'MediaPipe Holistic initializes and runs on CPU; the test suite uses synthetic landmarks and reports no real-person accuracy.',
      'The included capture and evaluation tools measure per-class precision, recall, false activations and latency on independent sessions; no live real-person results are published yet.',
    ],
    limitations: [
      'Recognizers are hand-written heuristics, not trained models.',
      'Two-hand self-occlusion can drop a hand; Gear Second-style stances overlap with ordinary two-fist poses.',
      'Fixed thresholds have not been calibrated across skin tones, lighting, camera fields of view, limb proportions or seated use.',
      'One person at a time; apparent 2D arm extension cannot distinguish motion toward the camera.',
    ],
    role: 'Sole developer: system design, geometric features, temporal logic, capture and evaluation tooling, tests and documentation.',
    descriptor: 'Real-time webcam gesture recognition',
    glance: {
      contribution:
        'Sole developer: landmark geometry features, temporal gating, original procedural effects, capture and evaluation tooling, and the test suite.',
      evaluated:
        'Automated tests on synthetic landmarks, run in CI on Python 3.11 and 3.12. Live accuracy on real people has not been measured yet.',
      result:
        `Recognizes six moves, does nothing when it is unsure, and runs at about ${stats.jutsunami.fps} FPS end to end on my laptop CPU with live clones on.`,
    },
    repo: gh('Jutsunami'),
    actions: [
      { label: 'Watch the online demo', href: JUTSUNAMI_DEMO },
      { label: 'Play Jutsunami Online', href: JUTSUNAMI_ONLINE },
      { label: 'Code for the online game', href: gh('Jutsunami-Online') },
    ],
    image: '/projects/jutsunami/poster.png',
    video: '/projects/jutsunami/demo.mp4',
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
