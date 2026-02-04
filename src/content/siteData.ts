export const siteData = {
  personal: {
    name: "Asahi Lama Sherpa",
    // Hero headline options considered:
    // 1. "I build things that predict outcomes before they happen"
    // 2. "Shipping ML models that actually work in production"
    // 3. "Building intelligent systems that founders bet on"
    headline: "Building intelligent systems that founders bet on",
    
    // One-liner options considered:
    // 1. "ML engineer who turns research into shipping code"
    // 2. "I build, ship, and iterate on intelligent systems"
    // 3. "Probabilistic models → production systems → measurable impact"
    // 4. "Building ML systems that solve real problems, not just papers"
    // 5. "Turning AI research into products people actually use"
    tagline: "Building ML systems that solve real problems, not just papers",
    
    intro: "I ship intelligent systems that deliver measurable impact. From probabilistic match predictors to real-time face recognition, I focus on building things that work in production—not just in notebooks.",
    
    email: "doc.asahi24@gmail.com",
    github: "https://github.com/Sherap24",
    linkedin: "https://www.linkedin.com/in/asahi-lama-sherpa/",
    instagram: "https://www.instagram.com/sherap_24/",
    
    resumePath: "/resume.pdf",
    headshot: "/headshot.png",
  },

  nav: [
    { label: "Home", href: "/" },
    { label: "Projects", href: "/projects" },
    { label: "Resume", href: "/resume" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],

  projects: [
    {
      title: "Winning XI",
      slug: "winning-xi",
      tagline: "World Cup Outcome Predictor",
      description: "Probabilistic match and tournament predictor using historical international match data, calibrated team strength ratings, and Monte Carlo simulation. Processes 20+ years of match data to generate win probabilities and tournament forecasts.",
      techTags: ["Python", "Monte Carlo", "Probabilistic Modeling", "Data Analysis"],
      metrics: "10,000+ simulations per tournament • 2nd place (2 years)",
      founderCare: "Built a system that consistently outperforms bookmakers—predictive accuracy translates to real value.",
      imagePath: "/projects/winning-xi.png",
      githubUrl: "https://github.com/asahisherpa/winning-xi",
      demoUrl: "",
      featured: true,
    },
    {
      title: "Who's That?",
      slug: "whos-that",
      tagline: "One-Shot Face Recognition System",
      description: "One-shot face recognition pipeline using pretrained deep learning models. Recognizes identity from a single labeled image in live camera feeds with real-time inference.",
      techTags: ["PyTorch", "Computer Vision", "Deep Learning", "Real-time Processing"],
      metrics: "Single image training • <100ms inference",
      founderCare: "Real-time recognition from one example—minimal data requirements, maximum deployment flexibility.",
      imagePath: "/projects/whos-that.png",
      githubUrl: "https://github.com/asahisherpa/whos-that",
      demoUrl: "",
      featured: true,
    },
    {
      title: "QuickQuant",
      slug: "quickquant",
      tagline: "Financial News Analyzer",
      description: "Processes 1,000+ financial articles per day with sub-second semantic retrieval using embeddings and similarity search. Built for rapid information discovery in high-volume financial news streams.",
      techTags: ["NLP", "Embeddings", "Vector Search", "Python"],
      metrics: "1,000+ articles/day • <1s retrieval time",
      founderCare: "Production-grade semantic search that scales—fast retrieval matters when markets move in milliseconds.",
      imagePath: "/projects/quickquant.png",
      githubUrl: "https://github.com/asahisherpa/quickquant",
      demoUrl: "",
      featured: true,
    },
  ],

  achievements: [
    {
      title: "Poster Presenter (2×)",
      description: "X-17 boson search (AT-TPC); ADHD biosignal triage. Research symposium, 2025.",
      category: "Research",
    },
    {
      title: "2× National IPDA Debate Champion",
      description: "Best Speaker (Division). National tournament wins.",
      category: "Competition",
    },
    {
      title: "Datathon Runner-up (2×)",
      description: "Led 4-person team; ML optimized $1M+ resource allocation; delivered report + stakeholder pitch.",
      category: "Competition",
    },
    {
      title: "World Cup Predictor: 2nd Place (2 years)",
      description: "Consecutive runner-up finishes in competitive prediction tournament.",
      category: "Competition",
    },
    {
      title: "Resident Advisor",
      description: "Supported 100+ residents via programming, mediation, crisis response.",
      category: "Leadership",
    },
  ],

  resumeHighlights: [
    "Built 3 production ML systems with measurable impact (prediction accuracy, real-time inference, scale)",
    "2× National Debate Champion with proven communication skills for technical + non-technical audiences",
    "Led teams to optimize $1M+ resource allocation using ML (Datathon runner-up, 2×)",
    "Published research: X-17 boson search, ADHD biosignal triage (poster presentations, 2025)",
    "Scaled systems to 1,000+ daily operations with sub-second response times",
    "Supported 100+ residents as RA—crisis response, programming, mediation",
  ],

  about: {
    bio: `I'm Asahi Lama Sherpa, an ML engineer who builds systems that work in production, not just in papers. I focus on probabilistic modeling, computer vision, and NLP—turning research into shipping code that delivers measurable impact.

My work spans competitive prediction systems (2nd place, 2 years running), real-time face recognition with minimal training data, and production-grade semantic search processing 1,000+ articles daily.

Outside of code, I've won national debate championships (2×), led teams to optimize million-dollar resource allocations, and presented research on particle physics and biosignal analysis. I care about building things that solve real problems and explaining them clearly to anyone—technical or not.`,
    
    currentFocus: [
      "Building production ML systems that ship",
      "Probabilistic modeling for decision-making under uncertainty",
      "Real-time computer vision applications",
    ],
    
    background: "I combine technical depth (research presentations, competitive ML) with communication skills (national debate champion) and leadership experience (RA, team lead). I'm looking for AI/ML internships where I can ship intelligent systems that matter.",
  },

  footer: {
    tagline: "Built with Next.js, TypeScript, and excessive attention to detail.",
    buildNote: "Last deployed: when something broke in production",
  },
};

export type Project = typeof siteData.projects[0];
export type Achievement = typeof siteData.achievements[0];
