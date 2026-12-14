import { getAllProjects as getAllProjectEntries } from './projects';
import { getAllResearch } from './research';

const projectEntries = getAllProjectEntries();

/** Legacy flat project shape kept so older components keep compiling. New pages use ./projects directly. */
const legacyProjects = projectEntries.map((p) => ({
  title: p.title,
  slug: p.slug,
  tagline: p.tagline,
  description: p.summary,
  techTags: p.tags,
  metrics: p.metrics
    .filter((m) => !m.placeholder)
    .slice(0, 3)
    .map((m) => `${m.value} ${m.label.toLowerCase()}`.trim())
    .join(' • '),
  founderCare: p.statusLabel,
  imagePath: p.image,
  githubUrl: p.repo,
  demoUrl: p.demo ?? '',
  featured: p.featured,
}));

export const siteData = {
  personal: {
    name: "Asahi Lama Sherpa",
    headline: "Curious. Competitive. Generalist.",
    tagline:
      "CS + Math at Mississippi State. I build things that see, predict and keep score: computer vision, forecasting models and research tools.",
    intro:
      "Undergraduate researcher and engineer. I pose precise questions, evaluate methods honestly, and turn them into systems other people can inspect, test, and reuse.",
    hero: {
      eyebrow: "COMPUTER SCIENCE · MATHEMATICS · RESEARCH",
      ctas: [
        { label: "Explore Research", href: "/research" },
        { label: "View Projects", href: "/projects" },
      ],
      identity: {
        engineer: {
          title: "The Engineer",
          blurb:
            "I turn methods into reliable, inspectable systems with explicit trade-offs and tests.",
          chips: ["Basketball All Net AI", "Jutsunami", "Who's That?", "Winning XI"],
          href: "/projects",
          ctaLabel: "View Projects →",
        },
        teammate: {
          title: "The Researcher",
          blurb:
            "I ask precise questions, analyze evidence, and communicate uncertainty, across physics, biosignals, and construction science.",
          chips: [
            "X-17 boson event analysis",
            "ADHD sleep EEG",
            "Construction activity recognition",
            "3 research posters",
          ],
          href: "/research",
          ctaLabel: "View Research →",
        },
      },
    },

    email: "doc.asahi24@gmail.com",
    github: "https://github.com/Sherap24",
    linkedin: "https://www.linkedin.com/in/asahi-lama-sherpa/",
    instagram: "https://www.instagram.com/sherap_24/",

    /** One-page industry résumé (projects-first). Keep this URL stable: it has been shared before. */
    resumePath: "/resume.pdf",
    /** Two-page academic CV (research, advisors, coursework, posters). */
    academicCvPath: "/academic-cv.pdf",
    headshot: "/headshot.png",
    location: "Starkville, MS",
    connectMessage:
      "Interested in the research, systems, or ideas behind the work? I would be glad to connect, and dad jokes are welcome.",
  },

  nav: [
    { label: "Projects", href: "/projects" },
    { label: "Research", href: "/research" },
    { label: "About", href: "/about" },
    { label: "CV", href: "/cv" },
    { label: "Contact", href: "/contact" },
  ],

  /** Legacy shape; the canonical project data lives in ./projects.ts */
  projects: legacyProjects,

  achievements: [
    {
      title: "Research Poster Presenter (3×)",
      description:
        "X-17 boson search (AT-TPC), ADHD sleep EEG analysis (2025), and vision-based construction worker activity recognition (2026).",
      category: "Research",
    },
    {
      title: "2× National IPDA Debate Champion",
      description: "First in university history. Best Speaker (Division).",
      category: "Competition",
    },
    {
      title: "Datathon Runner-up",
      description:
        "Led a four-person team on a $1M+ resource-allocation problem; delivered a technical report and stakeholder pitch.",
      category: "Competition",
    },
    {
      title: "World Cup Predictor: 2nd Place (2 years)",
      description: "Consecutive runner-up finishes in a competitive prediction tournament.",
      category: "Competition",
    },
    {
      title: "Resident Advisor",
      description: "Supported 100+ residents through programming, conflict mediation, and crisis response.",
      category: "Leadership",
    },
  ],

  resumeHighlights: [
    "Three research posters across physics, biosignals, and construction science, each with a mentor and a reproducible pipeline",
    "Built 3D event visualization and analysis tooling for particle-physics point clouds",
    "First-author sleep EEG analysis of 107 polysomnography recordings (ADHD vs. non-ADHD band power and theta/beta ratios)",
    "Shipped computer-vision systems that report uncertainty instead of overclaiming: Basketball All Net AI, Jutsunami, Who's That?",
    "2× National IPDA Debate Champion: translates technical work for non-technical audiences",
    "Led a four-person datathon team to a runner-up finish on a $1M+ resource-allocation problem",
  ],

  about: {
    eyebrow: "Origin story",
    title: "Generalist by design. Competitive by default.",
    subtitle:
      "I pick up whatever the problem needs: particle-physics data, sleep EEG, football odds, a webcam that fires a Rasengan. Then I try to win.",
    bio: `I'm Asahi Lama Sherpa, a Computer Science and Mathematics double major in the Shackouls Honors College at Mississippi State. I'm a generalist on purpose: my favourite moment is when a new field stops feeling foreign, and it's even better when there's a scoreboard.

That curiosity has taken me through three research posters (rare particle events in 3D point clouds, sleep EEG for ADHD with clinicians at UMMC, and construction-worker activity from video) and into projects that see, predict and keep score: NotADegen, Jutsunami and Basketball All Net AI.

The competitive part shows up everywhere else: two national debate championships, a datathon runner-up finish, back-to-back second places in a World Cup prediction contest (still bitter), night-league soccer and pickup hoops. Next up is a master's, going deeper on machine learning that has to hold up outside the notebook.

Off the clock: too much anime (see Jutsunami), too many football opinions (see NotADegen) and a standing offer to debate either.`,

    proofChips: [
      "3 research posters",
      "2× IPDA Debate Champion",
      "100+ Residents Supported",
      "Datathon Runner-up",
    ],

    lifeMoments: [
      {
        title: "On the stage",
        caption:
          "2× National IPDA Debate Champion. Arguing for clarity under pressure is the same skill I bring to research presentations and stakeholder pitches.",
        imagePath: "/about/debate-team.png",
        imagePosition: "center center",
        accent: "teammate" as const,
        featured: true,
      },
      {
        title: "On the field",
        caption:
          "Night-league soccer: teamwork, composure, and reading the play when everything moves fast.",
        imagePath: "/about/soccer.png",
        imagePosition: "center center",
        accent: "leadership" as const,
        featured: false,
      },
      {
        title: "On campus",
        caption:
          "Resident Advisor, datathon team lead, and a lot of lunches with people who make the work worth doing.",
        imagePath: "/about/campus-lunch.png",
        imagePosition: "center center",
        accent: "teammate" as const,
        featured: false,
      },
    ],

    currentFocus: [
      "NotADegen: growing the prospective forecast ledger and shipping v1.1 data intelligence for the Premier League and Champions League",
      "Basketball All Net AI: building a hand-labelled, session-split evaluation set so make/miss claims come with real precision and recall",
      "Jutsunami: collecting participant-separated sessions to measure live recognition accuracy and latency",
      "Domain adaptation for pose-based activity recognition, following the construction-video poster",
    ],

    technicalAreas: [
      {
        title: "Research & Machine Learning",
        skills: [
          "Computer Vision",
          "Pose Estimation",
          "Biosignal / EEG Processing",
          "3D Point Clouds (PointNet)",
          "Probabilistic Modeling",
          "Monte Carlo Simulation",
          "Model Validation",
          "Embeddings & Vector Search",
        ],
      },
      {
        title: "Engineering & Tools",
        skills: [
          "Python",
          "SQL",
          "C++",
          "TypeScript",
          "PyTorch",
          "scikit-learn",
          "MediaPipe / OpenCV",
          "MNE-Python",
          "Git · Docker · CI",
        ],
      },
    ],

    background:
      "I combine research depth (three posters, subject-disjoint evaluation, honest limitations) with engineering discipline (tests, reproducibility) and communication skills (national debate champion).",
  },

  home: {
    /** Max featured projects shown on the homepage (first featured items in array order). */
    featuredProjectLimit: 3,
    teasers: {
      eyebrow: "SELECTED SYSTEMS",
      title: "Designed, evaluated, documented",
      subtitle: "Architecture, decisions, and honest limits for each project. Full case studies on Projects.",
    },
  },

  proofStrip: {
    points: [
      "3 research posters (2025–2026)",
      "2× National IPDA Debate Champion",
      "100+ Residents Supported",
      "Datathon Runner-up",
    ],
  },

  research: {
    eyebrow: "RESEARCH",
    title: "Questions, methods, evidence",
    subtitle:
      "Three undergraduate research projects presented as posters, with mentors, methods, results and limitations.",
    entries: getAllResearch().map((r) => ({
      slug: r.slug,
      title: r.shortTitle,
      oneLiner: r.oneLiner,
      year: r.year,
    })),
  },

  /**
   * HTML CV. Mirrors the two-page academic CV (/academic-cv.pdf). Change both together:
   * shared dates, affiliations and claims must agree with the PDF and the one-page résumé.
   */
  cv: {
    summary:
      "Computer Science (AI concentration) and Mathematics double major and undergraduate researcher in machine learning, computer vision, biosignals and scientific data.",
    interests:
      "Machine learning that holds up outside the lab: evaluation under distribution shift, pose- and video-based human activity recognition, and learning from 3D and biomedical data.",
    education: [
      {
        school: "Mississippi State University",
        location: "Starkville, MS",
        degree: "B.S. in Computer Science (Artificial Intelligence Concentration); B.S. in Mathematics",
        honors: "Shackouls Honors College",
        date: "Expected May 2027",
        gpa: "3.85 / 4.00",
        coursework: [
          "Machine Learning and Soft Computing",
          "Mathematical Foundations of Machine Learning",
          "Artificial Intelligence",
          "AI Robotics",
          "Algorithms",
          "Linear Algebra",
          "Advanced Calculus",
          "Numerical Analysis",
          "Engineering Statistics",
        ],
      },
    ],
    research: [
      {
        title: "Vision-Based Construction Activity Recognition",
        date: "Jun – Aug 2026",
        role: "Undergraduate Researcher, Building Construction Science, Mississippi State University",
        people: "Advisor: Dr. Rizwan U. Farooqui · Graduate collaborator: Abid Hassan",
        dossier: "/research/construction-worker-activity",
        repo: "https://github.com/Sherap24/rula-worker-activity",
        bullets: [
          "Designed and built a pose-based activity recognition pipeline (MediaPipe Pose, engineered kinematic features, Random Forest and logistic regression) for construction worker videos.",
          "Mapped the public CWPV dataset’s 8 motions (~2,773 videos, 21 participants) to five activity classes (carry, kneel, lift, overhead work, squat); with subject-disjoint splits, Random Forest reached 94.0% accuracy and 0.914 macro-F1 on 133 held-out single-view videos from unseen participants.",
          "Ran feature ablations (joint angles, kinematics, sequence and window features) and a 10-clip smartphone stress test, where accuracy fell to 0.20 (macro-F1 0.11); reported this transfer gap as the central limitation and motivation for domain adaptation.",
          "Implemented screening-level ergonomic indicators and restricted-zone event detection; packaged the work as a tested Python package (80 tests) with command-line evaluation and annotated video reports.",
        ],
      },
      {
        title: "3D Event Classification for the X-17 Boson Search",
        date: "Nov 2024 – Aug 2025",
        role: "Machine Learning Research Assistant, Physics and Astronomy, Mississippi State University",
        people: "Advisor: Dr. Jaspreet Randhawa · Supported by SRI seed funding",
        dossier: "/research/x17-boson",
        repo: "https://github.com/Sherap24/3D-Particle-Plot",
        bullets: [
          "Built 3D visualization, track-clustering and interactive inspection tools for 5,000 events recorded with an Active Target Time Projection Chamber at the University of Notre Dame Nuclear Science Laboratory.",
          "Analyzed a hand-labeled sample of 500 events (about 86.6% background; 11 electron–positron pair and 4 triplet events) and flagged unexpected triplet events as a possible explanation for the reported angular anomaly.",
          "Set up a PointNet classification workflow (point normalization, 1,024-point sampling, augmentation, ensembling) for pair, triplet and background events.",
        ],
      },
      {
        title: "Sleep EEG Analysis for ADHD Biomarker Research",
        date: "Sep 2024 – Aug 2025",
        role: "Applied Machine Learning Research Assistant, Industrial and Systems Engineering, Mississippi State University",
        people: "Advisor: Dr. Haifeng Wang · University of Mississippi Medical Center collaboration",
        dossier: "/research/adhd-sleep-biosignals",
        repo: "",
        bullets: [
          "Analyzed polysomnography from 107 participants aged 6–18 (53 with ADHD; 54 without) to investigate group-level sleep EEG differences.",
          "Extracted EEG frequency-band power and theta/beta ratios with MNE-Python and Welch spectral estimation, excluding wake periods from sleep-focused analyses.",
          "Found higher delta and theta power in the ADHD group, particularly in frontal regions, and a theta/beta ratio difference that appeared to persist during sleep; documented substantial between-participant variability and the need for further validation.",
        ],
      },
    ],
    posters: [
      {
        citation:
          "Sherpa, A. L., Farooqui, R., & Hassan, A. (2026, July). Vision-Based Worker Activity and Ergonomic Risk Recognition Using Construction Videos [Poster presentation]. Summer Undergraduate Research Showcase, Mississippi State University, Starkville, MS.",
        href: "/research/construction-worker-activity",
      },
      {
        citation:
          "Sherpa, A. L., & Randhawa, J. (2025, April). Tracking the Invisible: The Search for the X-17 Boson [Poster presentation]. Undergraduate Research Spring Symposium, Mississippi State University, Starkville, MS.",
        href: "/research/x17-boson",
      },
      {
        citation:
          "Sherpa, A. L., Eskorouchi, A., Wang, H., Lee, J. W., Nayak, V. H., Ojeda, N. B., & Fan, L.-W. (2025, April). The Restless Brain: Unmasking ADHD’s Hidden Sleep Patterns [Poster presentation]. Undergraduate Research Spring Symposium, Mississippi State University, Starkville, MS.",
        href: "/research/adhd-sleep-biosignals",
      },
    ],
    projects: [
      {
        name: "NotADegen",
        slug: "notadegen",
        repo: "https://github.com/Sherap24/NotADegen",
        text: "Built a football forecasting system that scores Poisson, Dixon–Coles and Elo models on held-out seasons and records pre-kickoff forecasts in a hash-chained ledger; on a 376-match Champions League test set, team models improved home/draw/away log loss over a naive baseline by 0.07–0.08 (week-block bootstrap 95% intervals exclude zero).",
      },
      {
        name: "Basketball All Net AI",
        slug: "basketball-all-net-ai",
        repo: "https://github.com/Sherap24/All-Net-AI",
        text: "Built a computer-vision prototype that groups shot attempts, tracks the shooter, ball and rim, reports five 2D form metrics, and labels each outcome made, missed or uncertain with per-shot evidence for review.",
      },
      {
        name: "Winning XI",
        slug: "winning-xi",
        repo: "",
        text: "Built a probabilistic football match and tournament prediction framework using historical match data, team-strength ratings, and Monte Carlo simulation.",
      },
    ],
    industry: [
      {
        org: "LonePine Investments",
        role: "Quantitative Research Intern",
        location: "Kathmandu, Nepal",
        date: "May – Aug 2024",
        bullets: [
          "Developed Monte Carlo portfolio stress tests, automated market data ingestion and backtesting, and built quantitative research dashboards.",
        ],
      },
    ],
    honors: [
      "National IPDA Debate Champion (team titles, 2024 and 2025); Divisional Best Speaker (2025).",
      "Datathon runner-up (2024 and 2025); led a four-person team in an ML resource-allocation project and presented findings.",
    ],
    skills: [
      { label: "Programming", items: ["Python", "C++", "SQL"] },
      {
        label: "Machine learning and scientific computing",
        items: ["PyTorch", "TensorFlow", "scikit-learn", "MediaPipe", "MNE-Python", "NumPy", "pandas", "statsmodels"],
      },
      { label: "Tools", items: ["Git", "Linux", "Docker", "FastAPI", "SQLite", "Power BI"] },
    ],
    leadership: [
      { title: "Treasurer, Data Science Club", date: "2026–Present", text: "Manage fundraising, budgets, and event programming." },
      { title: "Resident Advisor, Mississippi State University", date: "2025–Present", text: "Support more than 100 residents through programming, mentoring, and conflict mediation." },
      { title: "Secretary, Tau Beta Pi", date: "2025", text: "Automated attendance tracking and coordinated chapter events." },
      { title: "Director of Service, Student Association", date: "2024–2025", text: "Led campus service initiatives and volunteer programs." },
      { title: "Freshman Reach", date: "2023–2024", text: "Community service with Habitat for Humanity and Beehive Homes." },
    ],
  },

  contact: {
    formId: "mdaveeyv",
    eyebrow: "CONTACT",
    title: "Interested in the work? Let's talk.",
    subtitle:
      "Interested in the research, systems, or ideas behind the work? I would be glad to connect.",
    successMessage:
      "Thanks for reaching out. I typically respond within 24 hours.",
    responseNote:
      "I typically respond within 24 hours. For urgent matters, LinkedIn is fastest.",
  },

  footer: {
    tagline: "Built with Next.js, TypeScript and the competitive energy of a group-stage decider.",
    buildNote: "Psst. Type \"rasengan\" anywhere.",
  },
};

/** Legacy flat project type (see ./projects.ts for the full ProjectEntry). */
export type Project = (typeof legacyProjects)[0];
export type Achievement = (typeof siteData.achievements)[0];

/** All projects, legacy shape. */
export function getAllProjects(): Project[] {
  return siteData.projects;
}

/** Featured projects for the homepage teaser row, legacy shape. */
export function getFeaturedProjects(): Project[] {
  return siteData.projects
    .filter((p) => p.featured)
    .slice(0, siteData.home.featuredProjectLimit);
}
