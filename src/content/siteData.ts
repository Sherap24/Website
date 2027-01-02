export const siteData = {
  personal: {
    name: "Asahi Lama Sherpa",
    role: "AI engineer",
    tagline: "I build AI products and measure whether they work.",
    seeking:
      "Computer science and math at Mississippi State, graduating May 2027. Looking for full-time AI engineer and forward deployed roles.",

    email: "doc.asahi24@gmail.com",
    github: "https://github.com/Sherap24",
    linkedin: "https://www.linkedin.com/in/asahi-lama-sherpa/",

    /** One-page résumé. Keep this URL stable: it has been shared before. */
    resumePath: "/resume.pdf",
    /** Two-page academic CV, the longer research version (research, advisors, coursework, posters). */
    academicCvPath: "/academic-cv.pdf",
    headshot: "/headshot.png",
    location: "Starkville, MS",
    relocation: "Happy to work from any location.",
  },

  nav: [
    { label: "Projects", href: "/projects" },
    { label: "Research", href: "/research" },
    { label: "Experience", href: "/about#experience" },
    { label: "About", href: "/about" },
    { label: "Résumé", href: "/resume.pdf" },
    { label: "Contact", href: "/contact" },
  ],

  about: {
    title: "I like it when a new field stops feeling foreign.",
    description:
      "Computer science and math double major at Mississippi State, debate champion, night-league soccer player and Resident Advisor.",
    bio: [
      "I'm Asahi Lama Sherpa, a Computer Science and Mathematics double major in the Shackouls Honors College at Mississippi State. That makes me a generalist on purpose. It's even better when there's a scoreboard.",
      "So far that has meant three research posters: rare particle events in 3D point clouds, sleep EEG for ADHD with collaborators at UMMC, and construction-worker activity from video. It has also meant projects that see, predict and keep score. I like building the whole product, so Airball, my basketball shot tracker, has a server, a background worker and a phone app around its model.",
      "I like to start from products that already exist. I read what their users praise, and pay even more attention to the bad reviews and to what people wish the product did. That's where I try to add something.",
      "Off the clock it's too much anime (see Jutsunami), too many football opinions (see NotADegen), pickup hoops, and a standing offer to debate any of it.",
    ],
    /** The jobs and skills on the one-page résumé. Keep the two in step. */
    experience: [
      {
        role: "Undergraduate Researcher",
        place: "Building Construction Science, Mississippi State",
        dates: "June to August 2026",
        did: "Taught a model to read five construction activities from video. It got 94% right on lab videos of people it had never seen, then stumbled on my own phone clips, so I rebuilt its features around the body.",
        link: { label: "The study", href: "/research/construction-worker-activity" },
      },
      {
        role: "Machine Learning Research Assistant",
        place: "Physics & Astronomy, Mississippi State",
        dates: "November 2024 to August 2025",
        did: "My first time near particle physics. I learned the detector data from its documentation and built the team an interactive 3D viewer for 5,000 collision events recorded at Notre Dame.",
        link: { label: "The study", href: "/research/x17-boson" },
      },
      {
        role: "Applied ML Research Assistant",
        place: "Industrial & Systems Engineering, Mississippi State",
        dates: "September 2024 to August 2025",
        did: "Processed sleep EEG from 107 participants alongside PhD candidates, and reported to them in regular standups.",
        link: { label: "The study", href: "/research/adhd-sleep-biosignals" },
      },
      {
        role: "Quantitative Research Intern",
        place: "LonePine Investments, Kathmandu",
        dates: "May to August 2024",
        did: "Stress-tested portfolios with Monte Carlo simulation, automated the market data and backtesting, and built the research dashboards.",
      },
      {
        role: "Resident Advisor",
        place: "Mississippi State",
        dates: "2025 to now",
        did: "Look after more than 100 residents: events, mediation and crisis response.",
      },
    ] as { role: string; place: string; dates: string; did: string; link?: { label: string; href: string } }[],
    skills: [
      { area: "Working with AI", tools: "Claude Code, Codex, Cursor, MCP servers, LLM evaluation" },
      { area: "Full stack", tools: "Python, TypeScript, SQL, React, Next.js, React Native, FastAPI, WebSockets" },
      { area: "Machine learning", tools: "PyTorch, scikit-learn, ONNX Runtime, MediaPipe, OpenCV" },
      { area: "Hosting", tools: "Cloudflare Workers, Durable Objects, Vercel, Docker, Git, GitHub Actions" },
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
    results: [
      { what: "National IPDA debate", result: "Champions", detail: "Team titles in 2024 and 2025, and divisional Best Speaker in 2025" },
      { what: "Datathon 2025", result: "Runner-up", detail: "A World Cup predictor, built with its slides in about an hour" },
      { what: "Datathon 2024", result: "Runner-up", detail: "Led a four-person team on how to allocate education money" },
    ],
    // Asahi's own memories, told as Asahi's. They are not quotes from the people in them.
    moments: [
      {
        title: "A World Cup predictor in an hour",
        text: "For a 2025 data science datathon at my university, I built a World Cup predictor and its slides in about an hour, working with AI agents. Then I had to get the judges on board, and it finished runner-up. One of them openly praised how well I knew the field, and someone from our athletics department contacted me afterwards to ask about the project.",
      },
      {
        title: "Questioned by an ML engineer",
        text: "At one of my research posters, a machine learning engineer interrogated me about my approach and why I chose the models I did. I walked through my thinking: how I narrowed the options to two or three, then picked one based on my data, how I was training it and what each model trades away.",
      },
      {
        title: "Past, present, future",
        text: "On the sleep EEG team I worked with PhD candidates who knew far more about the research than I did. I ran my standups in three parts: what I'd been asked to do, where things stood, and what my mentor and I wanted to improve. They praised the slides and my Python charts, and we learned from each other.",
      },
      {
        title: "A photo for later",
        text: "At another poster, a woman asked for a picture with me, so she could say she knew me before I was famous.",
      },
    ],
    currentFocus: [
      "NotADegen: growing its public record toward the 100 matches its own rules ask for before any verdict.",
      "Airball (formerly Basketball All Net AI): it finds the shots in my test clips, and now I'm testing it myself before I let anyone else in.",
      "Jutsunami: collecting sessions from separate people to measure live accuracy and latency.",
      "Following up the construction poster with domain adaptation for pose-based activity recognition.",
    ],
  },

  contact: {
    formId: "mdaveeyv",
    title: "Let's talk",
    subtitle:
      "Hiring, or building something? I'd like to talk. I graduate in May 2027 and I'm looking for full-time AI engineer and forward deployed roles. Your worst Premier League take is also welcome.",
    assistantPrompt:
      "Read https://www.asahilamasherpa.com/llms.txt and the pages it links to. Then tell me whether Asahi Lama Sherpa fits the role I'm hiring for, which claims you could check, and what I should ask in an interview.",
    /** A free booking page. While this is empty, no booking button is shown anywhere. */
    bookingUrl: "",
    /** One tap that gives the message its first line and its subject. */
    starters: [
      { label: "I'm hiring", subject: "Hiring", text: "Hi Asahi, I'm hiring for " },
      { label: "I have a project", subject: "A project", text: "Hi Asahi, I'm building " },
      { label: "I have a question", subject: "A question", text: "Hi Asahi, how did you " },
      { label: "Premier League take", subject: "Worst Premier League take", text: "Hi Asahi, my worst Premier League take is " },
    ],
    successMessage:
      "Thanks for reaching out. I typically respond within 24 hours.",
    responseNote: "I typically respond within 24 hours.",
  },

  footer: {
    line: "Hiring, or building something? I'd like to talk.",
    buildNote: "Psst. Type \"rasengan\" anywhere.",
    /** Shown instead on touch screens, as the thing to hold. */
    touchNote: "Psst. Hold this, then let go.",
  },
};
