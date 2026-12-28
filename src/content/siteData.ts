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
      "I'm Asahi Lama Sherpa, a Computer Science and Mathematics double major in the Shackouls Honors College at Mississippi State. That makes me a generalist on purpose. It's even better when there's a scoreboard.",
      "So far that has meant three research posters: rare particle events in 3D point clouds, sleep EEG for ADHD with collaborators at UMMC, and construction-worker activity from video. It has also meant projects that see, predict and keep score. I like building the whole product, so Airball, my basketball shot tracker, has a server, a background worker and a phone app around its model.",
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
      { what: "Datathon", result: "Runner-up", detail: "Led a four-person team on a resource-allocation problem" },
      { what: "World Cup prediction contest", result: "Second, twice", detail: "Two years running. Still bitter" },
    ],
    currentFocus: [
      "NotADegen: closing the gaps in its record of live forecasts for the Premier League and Champions League.",
      "Airball (formerly Basketball All Net AI): it finds the shots in my test clips now, so next come real phones and new courts.",
      "Jutsunami: collecting sessions from separate people to measure live accuracy and latency.",
      "Following up the construction poster with domain adaptation for pose-based activity recognition.",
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
    /** Shown instead on touch screens, as the thing to hold. */
    touchNote: "Psst. Hold this, then let go.",
  },
};
