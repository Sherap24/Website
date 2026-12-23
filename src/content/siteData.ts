export const siteData = {
  personal: {
    name: "Asahi Lama Sherpa",
    role: "ML & full-stack engineer",
    tagline:
      "I build computer vision and forecasting systems end to end: the models, the tests that check them and the apps around them.",
    fact: "Computer science and math student at Mississippi State, class of 2027. ML and full-stack engineer.",

    email: "doc.asahi24@gmail.com",
    github: "https://github.com/Sherap24",
    linkedin: "https://www.linkedin.com/in/asahi-lama-sherpa/",
    instagram: "https://www.instagram.com/sherap_24/",

    /** One-page résumé. Keep this URL stable: it has been shared before. */
    resumePath: "/resume.pdf",
    /** Two-page academic CV, the longer research version (research, advisors, coursework, posters). */
    academicCvPath: "/academic-cv.pdf",
    headshot: "/headshot.png",
    location: "Starkville, MS",
  },

  nav: [
    { label: "Projects", href: "/projects" },
    { label: "Research", href: "/research" },
    { label: "About", href: "/about" },
    { label: "Résumé", href: "/cv" },
    { label: "Contact", href: "/contact" },
  ],

  about: {
    title: "I like it when a new field stops feeling foreign.",
    description:
      "Computer science and math double major at Mississippi State, debate champion, night-league soccer player and Resident Advisor.",
    bio: [
      "I'm Asahi Lama Sherpa, a Computer Science and Mathematics double major in the Shackouls Honors College at Mississippi State. I'm a generalist on purpose, and it's even better when there's a scoreboard.",
      "So far that has meant three research posters: rare particle events in 3D point clouds, sleep EEG for ADHD with clinicians at UMMC, and construction-worker activity from video. It has also meant projects that see, predict and keep score. I like building the whole product, so Basketball All Net AI has a server, a background worker and an app around its model.",
      "Off the clock it's too much anime (see Jutsunami), too many football opinions (see NotADegen), pickup hoops, and a standing offer to debate any of it.",
    ],
    photos: {
      debate: {
        src: "/about/debate-team.jpg",
        alt: "The Mississippi State debate team on the steps of a campus building, holding plaques and a trophy",
        caption: "The debate team, with the hardware.",
      },
      lunch: {
        src: "/about/campus-lunch.jpg",
        alt: "Asahi taking a selfie with six friends around an outdoor table",
        caption: "Lunch on campus.",
      },
    },
    /** Shared wording with the CV's honors section below. */
    results: [
      { what: "National IPDA debate", result: "Champions", detail: "Team titles in 2024 and 2025, and divisional Best Speaker in 2025" },
      { what: "Datathon", result: "Runner-up", detail: "Led a four-person team on a resource-allocation problem" },
      { what: "World Cup prediction contest", result: "Second, twice", detail: "Two years running. Still bitter" },
    ],
    currentFocus: [
      "NotADegen: closing the gaps in its record of live forecasts for the Premier League and Champions League.",
      "Basketball All Net AI: ball detection works now, so I'm fixing how the app scores makes and misses.",
      "Jutsunami: collecting sessions from separate people to measure live accuracy and latency.",
      "Following up the construction poster with domain adaptation for pose-based activity recognition.",
    ],
  },

  /**
   * HTML CV. Follows the two-page academic CV (/academic-cv.pdf), with a little more project detail:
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
        gpa: "3.86 / 4.00",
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
        repo: "",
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
        text: "Built a computer-vision prototype that groups shot attempts, tracks the shooter, ball and rim, reports five 2D form metrics, and labels each outcome made, missed or uncertain with per-shot evidence for review. The repo includes a FastAPI server, a background analysis worker, an Expo (React Native) web and mobile client and a Docker deployment; the app is in beta.",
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
    title: "Say hello",
    subtitle:
      "Ask me about a project, share an idea or tell me your worst Premier League take. A couple of lines is plenty.",
    successMessage:
      "Thanks for reaching out. I typically respond within 24 hours.",
    responseNote: "I typically respond within 24 hours.",
  },

  footer: {
    line: "Questions about a project, half-formed ideas and bad Premier League takes are all welcome.",
    buildNote: "Psst. Type \"rasengan\" anywhere.",
  },
};
