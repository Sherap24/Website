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

    resumePath: "/resume.pdf",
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
        "Led a 4-person team; ML solution optimized $1M+ resource allocation; delivered a technical report and stakeholder pitch.",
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
    "Engineered EEG/ECG/EMG biosignal features and calibrated ensembles for ADHD vs. control analysis",
    "Shipped computer-vision systems that report uncertainty instead of overclaiming: Basketball All Net AI, Jutsunami, Who's That?",
    "2× National IPDA Debate Champion: translates technical work for non-technical audiences",
    "Led a 4-person datathon team to a runner-up finish on a $1M+ allocation problem",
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

  cv: {
    summary:
      "Computer Science and Mathematics double major and undergraduate researcher working across machine learning, computer vision, biosignals, and scientific data.",
    education: [
      {
        school: "Mississippi State University, Shackouls Honors College",
        location: "Starkville, MS",
        degree: "B.S. Computer Science & B.S. Mathematics (Double Major)",
        date: "Expected May 2027",
        gpa: "3.85 / 4.00",
        coursework: [
          "Data Structures & Algorithms",
          "Operating Systems",
          "Machine Learning",
          "Linear Algebra",
          "Probability & Statistics",
          "Numerical Analysis",
          "Differential Equations",
        ],
      },
    ],
    experience: [
      {
        org: "Mississippi State University",
        role: "Machine Learning Research Assistant",
        location: "Starkville, MS",
        date: "Nov 2024 – Aug 2025",
        bullets: [
          "Built a high-throughput 3D event analysis and visualization pipeline for 100,000+ particle-physics events, increasing processing throughput by 65%.",
          "Delivered 2 fully reproducible experiment workflows with fixed seeds, versioned datasets, and CI-tested utilities, reducing collaborator onboarding time by 1+ week.",
        ],
      },
      {
        org: "Mississippi State University",
        role: "Applied Machine Learning Research Assistant",
        location: "Starkville, MS",
        date: "Sep 2024 – Aug 2025",
        bullets: [
          "Achieved 92% triage accuracy by engineering domain-specific features and calibrated ensemble models for EEG/ECG/EMG biosignal classification (ADHD vs. control), outperforming baseline pipelines by 25%.",
          "Reduced end-to-end inference latency by 15% through pipeline profiling and optimized windowing strategies.",
          "Standardized a documented data schema and validated 100+ anonymized records across 3 institutions in collaboration with domain experts.",
        ],
      },
      {
        org: "LonePine Investments",
        role: "Quantitative Research Intern",
        location: "Kathmandu, Nepal",
        date: "May 2024 – Aug 2024",
        bullets: [
          "Improved walk-forward robustness by modeling returns and volatility separately and applying Monte Carlo stress tests over 5-year historical windows.",
          "Cut research cycle time by 40% by automating ingestion for 100+ market and alternative data sources and parameterizing backtests.",
          "Built an internal research dashboard used in weekly portfolio reviews to compare signals and stability metrics.",
        ],
      },
    ],
    skills: [
      { label: "Languages", items: ["Python", "SQL", "C++"] },
      {
        label: "ML & Statistics",
        items: ["Feature engineering", "Model validation", "Cross-validation", "Calibration", "Time-series (ARIMA, GARCH)", "Monte Carlo simulation"],
      },
      {
        label: "ML & Data Tools",
        items: ["PyTorch", "scikit-learn", "statsmodels", "TensorFlow", "pandas", "NumPy", "spaCy", "FAISS"],
      },
      { label: "Data & Systems", items: ["Linux", "Git", "Docker", "FastAPI", "ETL pipelines", "Parquet", "SQLite"] },
      { label: "Analytics & Visualization", items: ["Power BI", "KPI design", "Dashboards", "Stakeholder reporting"] },
    ],
    awards: [
      "2× National IPDA Debate Champion (first in university history); Best Speaker (Division)",
      "Datathon Runner-up: led a 4-person team; ML solution optimized $1M+ resource allocation",
      "Resident Advisor: supported 100+ residents",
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
