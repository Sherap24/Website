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
  },

  nav: [
    { label: "Projects", href: "/projects" },
    { label: "Research", href: "/research" },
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
        text: "At one of my research posters, a machine learning engineer interrogated me about the decisions behind my model. My answers impressed them.",
      },
      {
        title: "A photo for later",
        text: "At another poster, a woman asked for a picture with me, so she could say she knew me before I was famous.",
      },
    ],
    currentFocus: [
      "NotADegen: growing its public record toward the 100 matches its own rules ask for before any verdict.",
      "Airball (formerly Basketball All Net AI): it finds the shots in my test clips now, so next come real phones and new courts.",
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
