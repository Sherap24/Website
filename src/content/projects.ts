import type { ProjectEntry } from './types';

const gh = (repo: string) => `https://github.com/Sherap24/${repo}`;

/**
 * Projects. Metrics with `placeholder: true` are stand-ins to replace once final numbers exist
 * (tracked in /PLACEHOLDERS.md). Everything else comes from each project's README / docs.
 */
export const projects: ProjectEntry[] = [
  {
    slug: 'notadegen',
    title: 'NotADegen',
    tagline: 'Football forecasts, written down before kickoff',
    summary:
      'A local forecasting lab for the Premier League and Champions League. Poisson, Dixon-Coles and Elo models are scored against a naive baseline on past seasons and on forecasts locked into a tamper-evident ledger before every kickoff. It says out loud where the models lose.',
    status: 'in-progress',
    statusLabel: 'Active · v1.0 shipped, v1.1 in progress',
    category: 'Probabilistic modeling · Sports analytics',
    year: '2026',
    tags: ['Python 3.12', 'DuckDB', 'Dixon-Coles', 'Elo', 'Streamlit', 'pytest', 'GitHub Actions'],
    metrics: [
      { label: 'Log-loss gain vs naive (CL test)', value: '0.07–0.08', note: '376-match historical test set, home/draw/away; bootstrap 95% intervals exclude zero' },
      { label: 'Fixtures tracked', value: '524', note: '380 Premier League + 144 Champions League' },
      { label: 'Automated tests', value: '319', note: 'v1.1 development branch' },
      { label: 'Bets placed', value: '0', note: 'Paper-only. By design.' },
    ],
    descriptor: 'Probabilistic football forecasting with held-out evaluation',
    glance: {
      contribution:
        'Sole developer: data pipeline, Poisson / Dixon–Coles / Elo models, evaluation protocol, hash-chained forecast ledger and Streamlit dashboard.',
      evaluated:
        'Retrospective backtests with chronological development, validation and test splits; model configs were frozen before each test split was scored once. Champions League test: 376 matches (2024/25–2025/26). Premier League test: the 380-fixture 2025/26 season. Paired log-loss differences against a naive baseline, with week-block bootstrap 95% intervals.',
      result:
        'On the Champions League test set, Poisson and Dixon–Coles improved home/draw/away log loss over naive by 0.079 and Elo by 0.072, all with intervals excluding zero. No model reliably beats naive on total goals, and a Champions League v2 validation gain did not survive the test set.',
    },
    evidence: [
      { label: 'Champions League evaluation report', href: 'https://github.com/Sherap24/NotADegen/blob/main/docs/champions_league.md', external: true },
      { label: 'Premier League evaluation report', href: 'https://github.com/Sherap24/NotADegen/blob/main/docs/evaluation.md', external: true },
      { label: 'Frozen test-run log (CL)', href: 'https://github.com/Sherap24/NotADegen/blob/main/config/test_runs_cl.jsonl', external: true },
      { label: 'v1.1 development branch', href: 'https://github.com/Sherap24/NotADegen/tree/codex/v1.1-data-intelligence', external: true },
    ],
    problem:
      'Football predictions are everywhere and almost nobody checks them honestly. The goal was a forecaster that commits to its numbers before kickoff, cannot quietly edit them afterwards, and reports where it fails to beat a dumb baseline.',
    approach: [
      'Build reproducible 90-minute forecasts from Poisson, Dixon-Coles and Elo models (plus a cross-league Elo for the Champions League).',
      'Backtest on held-out seasons with log loss against a naive baseline, split into development, validation and test.',
      'Record every live forecast before kickoff in an append-only, hash-chained ledger collected hourly by a scheduled task.',
      'Hide any forecast whose inputs are stale or fail an integrity check, and show the reason instead.',
    ],
    architecture: [
      { stage: 'Data', description: 'openfootball (CC0) history pinned to fixed commits, plus the free football-data.org API for the current season.' },
      { stage: 'Store', description: 'DuckDB tables with integrity and freshness checks on every ingest.' },
      { stage: 'Models', description: 'Frozen Poisson, Dixon-Coles and Elo versions producing home/draw/away, score grids, totals and both-teams-to-score.' },
      { stage: 'Ledger', description: 'Hash-chained, append-only prospective forecasts with locks and verified backups.' },
      { stage: 'Dashboard', description: 'Streamlit app: fixtures, probabilities across models, form, head-to-head, standings and abstention reasons.' },
    ],
    decisions: [
      'Paper-only by design: it never places wagers, executes orders or recommends bets.',
      'Model versions are frozen before evaluation so results cannot be tuned after the fact.',
      'Abstain instead of guess: stale or failing inputs hide the forecast and say why.',
      'Secret scanning keeps the API key out of git.',
    ],
    results: [
      'Champions League (historical test, 376 matches): home/draw/away log loss 1.009 for naive versus 0.930 for Poisson and Dixon-Coles and 0.937 for Elo; every team model\'s bootstrap 95% interval excludes zero.',
      'Premier League: Poisson, Dixon-Coles and Elo beat the naive baseline on home/draw/away and exact score across development, validation and the 2025/26 test season. The test season is harder: the gap to naive shrinks from about 0.11 to 0.056 but stays significant.',
      'No model reliably beats naive on total goals or both-teams-to-score, and the dashboard says so.',
      'Champions League v2 showed a validation gain (−0.0227 log loss) that did not hold on the test set. It is reported, not hidden.',
    ],
    limitations: [
      'Forecasts cover 90 minutes only; no lineups, injuries or extra time.',
      'Champions League qualification estimates are an approximation and labelled as such.',
      'Prospective ledger results need a full season before they mean much.',
    ],
    role: 'Sole developer: data pipeline, models, evaluation protocol, ledger and dashboard.',
    repo: gh('NotADegen'),
    image: '/projects/notadegen/dashboard.png',
    arc: 'Current arc',
    stamp: 'My lawyer told me: not official betting advice',
    disclaimer:
      'Statistical research only. Not financial or betting advice. My lawyer told me to say that.',
    relatedResearch: [],
    featured: true,
    order: 0,
  },
  {
    slug: 'basketball-all-net-ai',
    title: 'Basketball All Net AI',
    tagline: 'Shot-session analysis with pose, ball and hoop tracking',
    summary:
      'A research-minded training assistant that turns a phone video of a shooting session into grouped shot attempts, 2D form metrics and a made / missed / uncertain estimate for each shot, with reviewable evidence for every call.',
    status: 'shipped',
    statusLabel: 'Working research prototype',
    category: 'Computer vision · Sports analytics',
    year: '2026',
    tags: ['MediaPipe Pose', 'OpenCV', 'Streamlit', 'YOLO (optional)', 'Python', 'pytest'],
    metrics: [
      { label: 'Automated tests', value: '48 passing' },
      { label: 'Demo clip', value: '7 attempts', note: '6 estimated makes, 1 uncertain (37 s clip, manual hoop)' },
      { label: 'Form metrics per shot', value: '5', note: 'Elbow, knee, release height, follow-through, drift' },
      { label: 'Accuracy claimed', value: 'None yet', note: 'Hand-labelled evaluation set is the next milestone' },
    ],
    problem:
      'Shot trackers tend to report confident makes and misses with no way to check them. Published ball-and-hoop work mostly reports detector mAP or very small test sets, and the form literature is inconsistent. The aim was a tool whose every outcome comes with inspectable evidence and which prefers to say "uncertain" over being wrong.',
    approach: [
      'Track the shooter with MediaPipe Pose and group pose events into shot attempts.',
      'Measure 2D form proxies per shot: elbow and knee angle, release height, follow-through and drift.',
      'Track the ball (orange HSV fallback or an optional YOLO model) and the hoop (automatic rim estimate or a manual box).',
      'Link the release to the ball track and estimate made / missed / uncertain relative to the hoop.',
      'Persist CSVs, a metrics JSON, a text report, debug images and an annotated video for every session.',
    ],
    architecture: [
      { stage: 'Input', description: 'Uploaded video or webcam frame, with a setup preview to confirm or draw the hoop.' },
      { stage: 'Pose', description: 'MediaPipe Pose tracking, shooter ROI, shot-candidate grouping and per-shot form metrics.' },
      { stage: 'Ball and hoop', description: 'Ball detection and hoop selection with calibration profiles and rim-zone geometry.' },
      { stage: 'Outcome', description: 'Ball track, release linkage and a conservative make / miss / uncertain detector.' },
      { stage: 'Evidence', description: 'Session folder of CSVs, JSON metrics, debug frames, movement path plot and annotated video.' },
    ],
    decisions: [
      'Prefer `uncertain` to an unsupported make or miss; with no confirmed hoop, every shot is reported uncertain by design.',
      'Missing values are never treated as zero, and pose metrics are labelled 2D proxies rather than 3D biomechanics.',
      'Any accuracy claim must name the dataset, split method, sample size, metric definition and uncertainty policy.',
      'MediaPipe is pinned below 0.10.15 because newer releases removed the legacy Pose API the project uses.',
    ],
    results: [
      'On one 37-second practice clip with a manually placed hoop the app grouped 7 shot attempts: 6 estimated makes and 1 uncertain.',
      'These are the app\'s own estimates, not yet checked against hand labels.',
      'A held-out, session-split evaluation set reporting false-make rate, recall and uncertain rate is the next milestone.',
    ],
    limitations: [
      'One shooter in frame, a fixed camera and reasonable lighting are assumed.',
      'Pose is 2D; the orange-colour ball fallback can fail on other balls or backgrounds.',
      'Automatic rim detection is a colour-and-shape heuristic and can be wrong, so it must be confirmed.',
      'No accuracy figure is claimed yet.',
    ],
    role: 'Sole developer: pipeline design, vision modules, evaluation protocol and Streamlit app.',
    descriptor: 'Pose, ball and hoop tracking for shooting sessions',
    glance: {
      contribution:
        'Sole developer: shot grouping, pose-based form metrics, ball and hoop tracking, the conservative make / miss / uncertain logic, per-shot evidence exports and the Streamlit app.',
      evaluated:
        'So far, one 37-second practice clip with a manually placed hoop. There is no hand-labeled evaluation set yet, so no accuracy is claimed.',
      result:
        'The app grouped 7 shot attempts: 6 estimated makes and 1 uncertain. These are its own estimates, not yet checked against labels; a session-split, hand-labeled evaluation is the next milestone.',
    },
    repo: gh('All-Net-AI'),
    video: '/projects/basketball-all-net-ai/demo_annotated_clip.mp4',
    arc: 'Court arc',
    image: '/projects/basketball-all-net-ai/cover.jpg',
    gallery: [
      { src: '/projects/basketball-all-net-ai/demo_annotated.gif', caption: 'Annotated session: pose, ball track and scoring zone.', alt: 'Annotated basketball shooting session' },
      { src: '/projects/basketball-all-net-ai/release_frame_shot_001.jpg', caption: 'Release frame with hoop, scoring zone and release corridor.' },
      { src: '/projects/basketball-all-net-ai/shot_005_debug.jpg', caption: 'Per-shot debug image used to audit an outcome.' },
      { src: '/projects/basketball-all-net-ai/movement_path.png', caption: 'Body movement path over the session.' },
    ],
    relatedResearch: ['construction-worker-activity'],
    featured: true,
    order: 2,
  },
  {
    slug: 'jutsunami',
    title: 'Jutsunami',
    tagline: 'Make a hand sign at your webcam. The jutsu fires.',
    summary:
      'A local, real-time webcam demo that recognizes six anime-inspired moves (Shadow Clone, Rasengan, Chidori, Kamehameha, Unlimited Void, Gear Second) from MediaPipe landmarks, interpretable geometry and a temporal gate. Shadow clones are cut live from the camera feed and copy your moves. Every effect is drawn in code.',
    status: 'shipped',
    statusLabel: 'Open-source demo',
    category: 'Computer vision · Human-computer interaction',
    year: '2026',
    tags: ['MediaPipe Holistic', 'OpenCV', 'Finite-state machines', 'Python', 'pytest', 'GitHub Actions'],
    metrics: [
      { label: 'Jutsus', value: '6', note: 'Chainable; the Rasengan can be thrown with a flick' },
      { label: 'End-to-end speed', value: '~6 FPS', note: "Demo recording on the author's laptop CPU, live clones on" },
      { label: 'Automated tests', value: '130', note: 'Synthetic landmark fixtures' },
      { label: 'Evaluation capture', value: 'Landmarks only', note: 'Capture and evaluation tools store coordinates, never frames. A separate opt-in --record flag saves the app window as a local mp4.' },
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
      { stage: 'Temporal gate', description: 'Score ≥ 0.72, winner margin ≥ 0.08, six stable frames, Kamehameha-style charge-then-release stage order, two-second cooldown.' },
      { stage: 'Presentation', description: 'Landmark overlay, HUD, original procedural effects and JSONL event log.' },
    ],
    decisions: [
      'Scores are heuristic evidence, not calibrated probabilities, and are documented as such.',
      'Unknown is a first-class output: a frame with no score above threshold, or an ambiguous top two, never triggers.',
      'The Observation boundary keeps tracker objects out of recognition code, so a learned classifier could later implement the same Evidence interface once session-separated evaluation justifies it.',
      'No franchise footage, art or music is used; effects are original and the project is labelled an independent educational fan project (MIT licensed).',
    ],
    results: [
      '130 automated tests cover every move, unknown and ambiguity rejection, stage ordering, cooldown, reset and serialization.',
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
        '130 automated tests on synthetic landmark fixtures. Live accuracy on real people has not been measured yet.',
      result:
        "Recognizes six moves with explicit unknown rejection and runs at about 6 FPS end to end on the author's laptop CPU with live clones on.",
    },
    repo: gh('Jutsunami'),
    image: '/projects/jutsunami/preview.jpg',
    video: '/projects/jutsunami/demo.mp4',
    arc: 'Ninja arc',
    gallery: [
      { src: '/projects/jutsunami/clones-rasengan.gif', caption: 'Shadow clones cut from the live feed, mid-Rasengan.', alt: 'Shadow clones performing a Rasengan' },
      { src: '/projects/jutsunami/kamehameha.gif', caption: 'Charge-then-release Kamehameha, gated in time.', alt: 'Kamehameha effect' },
      { src: '/projects/jutsunami/two-jutsu.gif', caption: 'Two jutsus chained back to back.', alt: 'Two chained jutsu effects' },
    ],
    relatedResearch: ['construction-worker-activity'],
    featured: true,
    order: 1,
  },
  {
    slug: 'whos-that',
    title: "Who's That?",
    tagline: 'Privacy-conscious face and multimodal object matching',
    summary:
      'A webcam computer-vision system with three modes: match a face against a private enrollment folder, find an object from a reference image, or find an object from a text description. Weak or ambiguous matches are shown as Unknown.',
    status: 'shipped',
    statusLabel: 'Course project, refactored',
    category: 'Computer vision · Multimodal retrieval',
    year: '2025',
    tags: ['YOLO', 'VGG-Face', 'DETR', 'OpenCLIP', 'PyTorch', 'TensorFlow', 'pytest'],
    metrics: [
      { label: 'Modes', value: '3', note: 'Face, image query, text query' },
      { label: 'Offline tests', value: '13', note: 'Run without a webcam or model weights' },
      { label: 'Operating-point error rates', value: '[XX]% FAR / [XX]% FRR', note: 'Threshold calibration on known vs. unknown faces', placeholder: true },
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
    title: 'Winning XI',
    tagline: 'World Cup outcome predictor',
    summary:
      'A probabilistic match and tournament predictor that combines historical international results, calibrated team-strength ratings and Monte Carlo simulation to produce win probabilities and tournament forecasts.',
    status: 'shipped',
    statusLabel: 'Competition entry',
    category: 'Probabilistic modeling · Sports analytics',
    year: '2024-2025',
    tags: ['Python', 'Monte Carlo', 'Probabilistic modeling', 'Calibration'],
    metrics: [
      { label: 'Simulations per tournament', value: '10,000+' },
      { label: 'Competition result', value: '2nd place', note: 'Two consecutive years' },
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
    results: ['Placed second in a competitive prediction tournament in two consecutive years.'],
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
    title: 'QuickQuant',
    tagline: 'Financial news analyzer with semantic retrieval',
    summary:
      'Processes 1,000+ financial articles per day and retrieves relevant stories in under a second using embeddings and similarity search.',
    status: 'shipped',
    statusLabel: 'Working system',
    category: 'NLP · Information retrieval',
    year: '2024-2025',
    tags: ['NLP', 'Embeddings', 'FAISS', 'spaCy', 'Python'],
    metrics: [
      { label: 'Articles per day', value: '1,000+' },
      { label: 'Retrieval time', value: '< 1 s' },
    ],
    problem: 'High-volume news streams bury relevant signals; keyword search misses semantically related stories.',
    approach: [
      'Ingest and clean articles, extract entities with spaCy.',
      'Embed articles and index them for approximate nearest-neighbour search with FAISS.',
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
    limitations: ['Retrieval quality was judged qualitatively; a labelled relevance benchmark is future work.'],
    role: 'Sole developer.',
    repo: '', // gh('quickquant') returns 404: repo is private or missing
    image: '/projects/quickquant.png',
    relatedResearch: [],
    featured: false,
    order: 5,
  },
];

export function getAllProjects(): ProjectEntry[] {
  return [...projects].sort((a, b) => a.order - b.order);
}

export function getProject(slug: string): ProjectEntry | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getFeaturedProjects(): ProjectEntry[] {
  return getAllProjects().filter((p) => p.featured);
}
