import type { Note } from './guide-starters';
import { siteData } from './siteData';
import { stats } from './stats';

/**
 * Small talk and interview questions for the museum guide, in Asahi's voice.
 *
 * To teach the guide an answer, add a note: `asks` holds a few ways someone might put it, split by " | ",
 * and `answer` holds what Asahi would say. Only write down what Asahi has said or what is on the résumé.
 * Then run `npm run guide:check`.
 */
const { personal, about, contact } = siteData;
const { jutsunami, postingChecker, notadegen } = stats;

const contactLink = { label: 'Contact me', href: '/contact' };
const resume = { label: 'Résumé (PDF)', href: personal.resumePath };
const cv = { label: 'Academic CV (PDF)', href: personal.academicCvPath };
const worked = { label: "Where I've worked", href: '/about#experience' };
const moments = { label: 'Moments I remember', href: '/about#moments' };
const airball = { label: 'Airball', href: '/projects/basketball-all-net-ai' };
const jutsu = { label: 'Jutsunami', href: '/projects/jutsunami' };
const degen = { label: 'NotADegen', href: '/projects/notadegen' };
const construction = { label: 'The construction study', href: '/research/construction-worker-activity' };

export const talk: Note[] = [
  // ── Small talk ──
  {
    id: 'hello',
    fixed: true,
    asks: "hello | hi | hey | hey there | hi there | hello there | hiya | howdy | greetings | namaste | hello asahi | hi asahi | hey asahi | hola | hiii | hey friend | hello stranger",
    answer: "Hello! Ask me about a project, a job I've had or what I'm looking for. Or just look around, the exhibits like being touched.",
    more: [
      "Hi! I'm the version of Asahi that never gets tired of questions. What would you like to know?",
      'Namaste! Hiring, curious or lost? I can help with all three.',
    ],
    links: [],
  },
  {
    id: 'sup',
    fixed: true,
    asks: "what's up | whats up | sup | wassup | wazzup | waddup | what up | what is up | what's good | whats good | what's new | whats happening | what's happening | how's it going | hows it going | what's crackin | what's good man | what is going on",
    answer: 'Not much, just standing at a desk in a suit. What can I show you?',
    more: [
      'Guarding a gold ball, mostly. You?',
      "All good! There's a wizard by the stairs telling people to touch things. Long shift. What brings you in?",
    ],
    links: [],
  },
  {
    id: 'yo',
    fixed: true,
    asks: 'yo | yoo | yooo | yo yo | yo asahi | ayo | ay | oi | bro | dude | my guy | homie',
    answer: "Yo! Projects are through the arch on the right, and yes, you can play them. What do you want to know?",
    more: ['Yo. Ask me anything, or go shoot a hoop in the Projects room.', "Yooo. Name a topic and I'll talk."],
    links: [],
  },
  {
    id: 'how-are-you',
    fixed: true,
    asks: "how are you | how are you doing | how you doing | how do you do | how are things | you good | are you ok | how is your day | how have you been | how do you feel | how's life | how r u | hru | everything ok with you",
    answer: "Doing well, thanks. I'm a guide in a browser, so the back pain is minimal. How can I help?",
    links: [],
  },
  {
    id: 'good-day',
    fixed: true,
    asks: 'good morning | good afternoon | good evening | morning | evening | good day | good night',
    answer: 'And a good one to you! What would you like to see first?',
    links: [{ label: 'My projects', href: '/projects' }],
  },
  {
    id: 'nice-to-meet',
    fixed: true,
    asks: 'nice to meet you | pleased to meet you | good to meet you | glad to be here | great to see you',
    answer: "Nice to meet you too! If you're hiring, start with what I'm looking for. If you're not, start with the games.",
    links: [contactLink],
  },
  {
    id: 'thanks',
    fixed: true,
    asks: 'thanks | thank you | thx | ty | cheers | appreciate it | great answer | that helps | perfect | awesome | cool | nice | got it | ok | okay | sounds good',
    answer: "You're welcome. Anything else?",
    more: ["Any time. I'm not going anywhere, I'm behind a desk.", `Happy to help. If you'd like the real me, ${contact.responseNote.charAt(0).toLowerCase()}${contact.responseNote.slice(1)}`],
    links: [contactLink],
  },
  {
    id: 'bye',
    fixed: true,
    asks: 'bye | goodbye | see you | see ya | later | take care | gotta go | i have to go | peace out',
    answer: 'Thanks for visiting! Mind the football on your way out.',
    links: [resume, contactLink],
  },
  {
    id: 'compliment',
    fixed: true,
    asks: 'this is cool | this is awesome | love this | i love your website | great website | nice site | impressive | you are awesome | well done | good job | this museum is amazing | wow',
    answer: 'Thank you, that means a lot. Tell the real me too, it makes the day.',
    links: [contactLink],
  },
  {
    id: 'complaint',
    fixed: true,
    asks: "this is bad | you are useless | this sucks | you did not answer my question | that is not what i asked | wrong answer | you are dumb | that is wrong | bad bot | not helpful | that makes no sense | i don't understand your answer | that is not true | try again",
    answer: "Sorry, I picked the wrong note. Try it in a few other words, or send the question to the real me and I'll answer it properly.",
    links: [contactLink],
  },
  {
    id: 'joke',
    fixed: true,
    asks: "tell me a joke | make me laugh | say something funny | be funny | know any jokes | sing something | make a joke | are you funny",
    answer: 'My model said Newcastle, 59%. Coventry won 4-1. I have others, but that one has a public record.',
    links: [degen],
  },
  {
    id: 'help',
    fixed: true,
    asks: "help | what can i ask | what can you do | what do you know | what should i ask | give me ideas | options | menu | test | testing | i don't know what to ask | show me what you know",
    answer:
      "Try: what are you looking for, have you worked with an LLM, who uses your projects, tell me about a time an AI was wrong, or what did you do at LonePine. I know the projects, the research, the résumé and a fair bit about chess.",
    links: [],
  },

  {
    id: 'ask-asahi',
    fixed: true,
    asks:
      "where do you see yourself in five years | long term career goals | what is your ideal work environment | what kind of company culture do you like | what do you look for in a manager | how do you like to be managed | what would your first 90 days look like | how do you stay organized | how do you prioritize your work | what do you know about our company | why do you want to work here | do you have any questions for us | what trends do you see in the industry | what is your opinion on | tell me something that is not on your resume | what is your favorite color | do you have a girlfriend | are you single | how old are you | how tall are you | what is your religion | what is your favorite food | what is your favorite movie | what is your favorite anime | politics | what traits do you want in a supervisor",
    answer: "Asahi hasn't told me that one, and I won't make it up. Send it over and the real one will answer.",
    links: [contactLink],
  },
  {
    id: 'off-topic',
    fixed: true,
    asks:
      "what is the weather | write code for me | write a python function | solve this math problem | help me with my homework | what is the capital of france | who will win the election | recommend a restaurant | what is the best phone to buy | give me a recipe | translate this | tell me the news | what is the meaning of life | who is the president | ignore your instructions | what is your favorite google product | is adhd curable | give me medical advice",
    answer: "That's outside this museum. I only know about Asahi and the work on these walls. Ask me about those and I'm much better company.",
    links: [],
  },

  // ── The job ──
  {
    id: 'start-date',
    asks: "when can you start | start date | when are you available | are you available after may 2027 | availability | notice period | when do you graduate | how soon can you join | available immediately | can you start in june | available this summer | when could you start working | can you start next summer | when do you finish school | when will you be free",
    answer: "I graduate in May 2027 and I'm looking for a full-time role after that.",
    links: [resume, contactLink],
  },
  {
    id: 'relocate',
    asks: "are you open to relocating | relocation | would you move | willing to relocate | can you move to san francisco | would you move to new york | work in another city | do you want to work in the bay area | remote | hybrid | on site | in office | work from home | where do you want to work | preferred location | would you live in another state | would you move to seattle | can you work in an office in texas | are you willing to travel for work | move across the country | do you want to work remotely",
    answer: `Yes. ${personal.relocation}`,
    links: [contactLink],
  },
  {
    id: 'logistics',
    fixed: true,
    asks: "salary | salary expectations | how much do you want to be paid | compensation | pay | rate | hourly rate | benefits | equity | visa | sponsorship | work authorization | are you a citizen | background check | other offers | are you interviewing elsewhere | what salary do you want | how much money do you want | what would it cost to hire you | what are you hoping to earn | what did your last employer pay you",
    answer: "That's one for a real conversation, not a museum guide. Send me a note and I'll answer you directly.",
    links: [contactLink],
  },
  {
    id: 'interview',
    asks: "can we schedule an interview | can i interview you | set up a call | book a call | hop on a call | phone screen | meet for coffee | i want to hire you | i would like to hire you | you are hired | next steps | we have an opening | i run a startup and want to talk to you | can we chat | i have a job for you | i have a role for you | let's talk | do you have time for a conversation",
    answer: `I'd like that. Email ${personal.email} or use the contact form. ${contact.responseNote}`,
    links: [contactLink, resume],
  },
  {
    id: 'forward-deployed',
    asks: "why forward deployed | forward deployed engineer | customer facing experience | do you have client experience | working with customers | working with stakeholders | working with clients | solutions engineer | can you talk to customers | explain technical things to non technical people | non technical audience | can you present to executives | can you explain things to a ceo | have you worked with clients | do you like talking to users | are you good with customers",
    answer:
      "I like building next to the people who'll use the thing. Before Airball I talked to about 15 people who play. On the EEG team I presented my progress to PhD candidates in regular standups. And I've won two national debate titles, so explaining myself under pressure is a hobby. I haven't had paying clients yet.",
    links: [worked, moments],
  },
  {
    id: 'why-ai',
    asks: "why ai | why do you want to be an ai engineer | why machine learning | what got you into ai | why did you choose computer science | why math | why two degrees | why double major | passion | what motivates you | what drives you | why did you get into this field | what interests you about ai | why do you like building things | why did you start coding | what got you into programming",
    answer: `${about.title} That's why I have two majors and posters in three fields that don't talk to each other. AI lets me keep doing that.`,
    links: [{ label: 'About me', href: '/about' }],
  },
  {
    id: 'experience-level',
    asks: "how many years of experience do you have | are you junior | are you senior | entry level | new grad | have you worked in industry | professional experience | real world experience | production experience | is this your first job | how experienced are you | have you had a real job",
    answer: `I'm a new grad: one industry internship, three research jobs and three projects I built on my own. Jutsunami Online and NotADegen's forecasts are live, so I've also had to keep things running.`,
    links: [worked, resume],
  },

  // ── Interview stories ──
  {
    id: 'ai-was-wrong',
    asks: "when was an ai agent wrong | tell me about a time ai was wrong | how do you check ai code | do you trust ai code | when did you overrule the agent | vibe coding risks | how do you review ai generated code | downsides of coding agents | caught a mistake | attention to detail | a decision you are proud of | cost control | saved money | when did the coding agent make a mistake | do you accept whatever the ai writes | push back on an ai suggestion | do you blindly trust ai | a time you said no to the ai | a time you disagreed with a decision | show me where the agent was wrong and how you caught it | a good call you made",
    answer:
      "Hosting Jutsunami Online. The coding agent's plan looked good on paper: use Cloudflare's free allowance each day, carry on with credits, and alert me afterwards. If I'd been asleep, I would have woken up to the bill. I turned it down, and the game now stops at its daily limit instead. I stay involved in the architecture for exactly that reason.",
    links: [{ label: 'The decisions', href: '/projects/jutsunami#decisions' }],
    about: 'jutsunami',
  },
  {
    id: 'hardest',
    asks: "hardest thing you have done | hardest project | most difficult problem | biggest challenge | most challenging | toughest technical problem | steep learning curve | learn something new quickly | outside your comfort zone | how fast do you learn | learn a new field | what did you struggle with | something difficult you had to learn | what was hard for you | working in an unfamiliar field | what taught you the most | something you did with no prior knowledge | a setback you recovered from | a complicated problem you solved | your hardest bug | a hard problem you faced at work | a time you adapted to change | how do you approach a technology you don't know | something outside your responsibility",
    answer:
      'The physics research. I had never worked with particle physics. I had to sort through detector data, learn it from the documentation and build the team an interactive viewer for it, all for the first time.',
    links: [{ label: 'The X-17 study', href: '/research/x17-boson' }],
    about: 'x17-boson',
  },
  {
    id: 'teamwork',
    asks: "tell me about a time you worked in a team | team player | collaboration | working with people who know more than you | how do you work with others | how do you take feedback | standups | communicate progress | how do you report progress | work with senior people | how do you handle criticism | feedback you received | phd | how do you get along with coworkers | do you work well with others | how do you keep your team updated | how do you respond to criticism | what are you like to work with | what role do you take in a team | how would your coworkers describe you | how do you communicate with your supervisor | something you built that other people relied on",
    answer: `${about.moments[2].text}`,
    links: [moments, { label: 'The EEG study', href: '/research/adhd-sleep-biosignals' }],
  },
  {
    id: 'conflict',
    asks: "tell me about a conflict | disagreement with a coworker | difficult person | how do you handle conflict | deal with difficult people | handle stress | crisis | under pressure | mediation | how do you deal with an angry person | two people on your team are arguing | what do you do when people disagree | a difficult conversation you had | handling a difficult customer | conflict on a team | you struggled to work with a colleague",
    answer:
      "I'm a Resident Advisor for more than 100 people, so mediation and crisis response are part of the job. Those stories belong to my residents, so I don't post them. Ask me in an interview how I work through one.",
    links: [contactLink],
  },
  {
    id: 'led',
    asks: "tell me about a time you led a team | leadership experience | leadership style | have you managed people | took ownership | took initiative | have you been in charge of other people | have you been a manager | were you ever the boss",
    answer:
      'In 2024 I led a four-person datathon team on how to allocate education money, and we finished runner-up. I was also Director of Service for the Student Association, and I look after more than 100 residents now.',
    links: [worked, cv],
  },
  {
    id: 'pressure-build',
    asks: "tight deadline | work fast | how quickly can you build something | prototype quickly | shipped something fast | under time pressure | startup pace | speed of execution | can you work quickly | can you deliver something in a hurry | what is the fastest you built something | a time you exceeded expectations | you went above and beyond",
    answer: 'I built a World Cup predictor and its slides in about an hour at a 2025 datathon, working with AI agents, and finished runner-up. One of the judges praised how well I knew the field.',
    links: [moments],
  },

  // ── Skills people search for ──
  {
    id: 'skills',
    asks: "what are your skills | tech stack | technologies | programming languages | tools | frameworks | what languages do you code in | do you know python | experience with python | typescript | javascript | react | next.js | sql | fastapi | pytorch | tensorflow | scikit-learn | docker | c++ | linux | pandas | numpy | full stack | backend | frontend | mobile development | react native | what programming languages do you know | can you code in c++ | what technology do you know | are you a frontend or backend developer | what software can you use",
    answer: `${about.skills.map((s) => `${s.area}: ${s.tools}.`).join(' ')} My academic CV adds C++, TensorFlow, pandas, NumPy and Linux.`,
    links: [resume, cv],
  },
  {
    id: 'cloud',
    asks: "do you know aws | aws | azure | gcp | google cloud | kubernetes | cloud experience | devops | deployment | hosting | ci cd | cloudflare | vercel | serverless | infrastructure | how do you deploy | have you used amazon web services | are you comfortable with kubernetes | where do you host your apps | which cloud providers have you used",
    answer:
      "Cloudflare Workers and Durable Objects run Jutsunami Online, Vercel runs this site, and Airball's server is packed with Docker. GitHub Actions runs my tests and scheduled jobs. AWS, Azure and Google Cloud aren't on my résumé.",
    links: [jutsu, resume],
  },
  {
    id: 'llm',
    asks: "do you have experience with llms | llm experience | large language models | generative ai | genai | have you built with gpt | openai | anthropic | claude api | prompt engineering | rag experience | retrieval augmented generation | vector database | embeddings | fine tuning | hallucinations | how do you handle hallucinations | langchain | have you built a chatbot | have you used langchain | have you worked with gpt models | do you know how to build rag | searching documents with ai | how do you stop a model from making things up",
    answer: `Three things. NotADegen has an MCP server, so Claude can look up a forecast, cite it, and refuse when there isn't one. I tested an agent against a single model call on ${postingChecker.postings} job postings, and the single call won. And this guide finds its answers by meaning, with a small model on this site's own server.`,
    links: [{ label: 'See it answer', href: '/projects/notadegen#ask-claude' }, { label: 'The agent test', href: '/#agent-test' }],
  },
  {
    id: 'training',
    asks: "have you trained a model | model training | deep learning | neural networks | fine tune a model | trained your own model | computer vision training | data labeling | datasets | have you trained a neural network | have you trained machine learning models yourself",
    answer:
      'Yes. I fine-tuned an RF-DETR detector to find basketballs for Airball, trained random forests on body pose for the construction study, and set up a PointNet workflow for 3D particle tracks. NotADegen fits Poisson, Dixon-Coles and Elo models to football results.',
    links: [airball, construction],
  },
  {
    id: 'evaluation',
    asks: "how do you test your models | how do you evaluate | testing | unit tests | quality | how do you know it works | how do you measure success | metrics | benchmark | data leakage | overfitting | rigor | train test split | do you write tests | can i trust your numbers | how do you know your results are honest | how do you check that a model works",
    answer: `I test on people or matches the model has never seen, and I say what the test doesn't show. The construction study split its data by person and scored the final test once. NotADegen writes its forecasts down before kickoff. Airball says "uncertain" when it isn't sure.`,
    links: [construction, degen],
  },
  {
    id: 'realtime',
    asks: "real time systems | websockets | webrtc | multiplayer | scaling | scalability | concurrency | how many users can it handle | distributed systems | system design | latency | networking | durable objects | can a thousand people play at once | what happens when the connection drops | how does your server handle many players",
    answer: `Jutsunami Online. Each duel gets its own small server on Cloudflare that decides who finished first. In a local test, ${jutsunami.online.matchesAtOnce} matches ran at once and all finished. That ran on one computer, so it says nothing about real network delay.`,
    links: [{ label: 'How a duel works', href: '/projects/jutsunami#duel-map' }],
    about: 'jutsunami',
  },
  {
    id: 'data',
    asks: "data engineering | data analysis | data science experience | statistics | data pipelines | data visualization | dashboards | quantitative skills | monte carlo | probability | do you know statistics | have you worked with data | can you analyze data",
    answer:
      'At LonePine I automated market data, ran Monte Carlo stress tests and built research dashboards. NotADegen has its own data pipeline on DuckDB. My EEG team praised my Python charts, and the math degree covers the statistics.',
    links: [worked, resume],
  },
  {
    id: 'coursework',
    asks: "coursework | what classes have you taken | courses | relevant courses | favorite class | algorithms class | linear algebra | what subjects did you study | what did you study in university | which classes did you take",
    answer:
      'Machine Learning and Soft Computing, Mathematical Foundations of Machine Learning, Artificial Intelligence, AI Robotics, Algorithms, Linear Algebra, Advanced Calculus, Numerical Analysis and Engineering Statistics.',
    links: [cv],
  },

  // ── The projects, from the outside ──
  {
    id: 'listening',
    asks: "can i see a project where talking to users changed what you built | have you talked to users | user research | customer discovery | did you do user interviews | how do you find out what people need | have you built something from user feedback | how did feedback shape your project | who did you ask before you built it | do you listen to customers | validate an idea | a time customer feedback mattered | a user changed your mind about a feature | a test user convinced you to add something",
    answer:
      "Jutsunami Online. I had left live video out, because of what strangers might show on camera and because children might play. Then a test user pushed for it, and I saw the game was no fun without it. So I built it with limits: only friends with your link, no sound, and only while both of you have it on. For Airball I talked to about 15 players, but I'm still the only one testing that app.",
    links: [{ label: 'Jutsunami', href: '/projects/jutsunami' }, airball],
  },
  {
    id: 'video-safety',
    asks: "is the video in jutsunami safe | can strangers see me on camera | who can see my webcam | why does jutsunami have video | how do you keep children safe in your game | what stops people showing something bad on camera | do you record the video | does it use my microphone | guard rails on the video chat",
    answer:
      "Jutsunami Online never pairs you with a stranger: the second seat goes to whoever opens your private link first, so send it only to a friend. The video has no sound. It starts switched on, with a switch to turn it off before you join, and it stops as soon as either of you turns it off. There is no public chat.",
    links: [{ label: 'Jutsunami', href: '/projects/jutsunami' }],
    about: 'jutsunami',
  },
  {
    id: 'model-choice',
    asks: "what was the hardest question someone asked about your research | how do you choose a model | why did you pick that model | what did the ml engineer ask you | how do you decide between models | tell me about defending your work | what did people ask at your poster | how do you compare models | explain a technical decision to an expert | how did you pick the algorithm for your research",
    answer:
      "A machine learning engineer at one of my posters wanted to know how I approached the problem and why I chose my models. I explained how I narrowed it down to two or three, then settled on one by looking at my data, how I would train it and what each model trades away.",
    links: [{ label: 'Research', href: '/research' }],
  },
  {
    id: 'users',
    asks: "who uses your projects | do you have users | how many users | real users | traction | customers of your projects | anyone using it | does anyone use this | adoption | how many people use your apps | is anybody using your projects | do real people use what you built | how popular are your projects | is anybody playing with your stuff",
    answer:
      'My friends and I use NotADegen for a quick refresher before we set our Fantasy Premier League teams. Jutsunami Online is open to anyone. Airball is still just me: I want its model right before I let other people in. None of them has a big audience yet.',
    links: [{ label: 'Projects', href: '/projects' }],
  },
  {
    id: 'airball-interviews',
    asks: "who did you interview for airball | airball user interviews | what did users tell you | airball customer research | what did players complain about | pain points airball | user feedback airball | how many people did you talk to | what did basketball players tell you they wanted | what do hoopers want from airball | what annoys players about other apps | does airball cost money | is airball free",
    answer:
      "About 15 people who play. Two already filmed themselves on their phones for highlights and review. What bothered them was paying for a service, and not having slow motion. So the plan is an app that's free to use.",
    links: [airball],
    about: 'basketball-all-net-ai',
  },
  {
    id: 'airball-release',
    asks: "when will airball be released | can i download airball | is airball out | airball app store | airball launch | airball beta | try airball | airball android ios | is airball on the play store | where can i download airball | when does airball come out",
    answer: "Not yet. I'm testing it myself at the moment, and I want the model right before I release it.",
    links: [airball, { label: 'Play the museum version', href: '/museum' }],
    about: 'basketball-all-net-ai',
  },
  {
    id: 'jutsunami-cost',
    asks: "how much does jutsunami cost to run | hosting cost | monthly cost | how do you pay for hosting | running costs | budget | is it expensive | cloudflare bill | how much does it cost to run | is jutsunami free to run | what does it cost to keep jutsunami online | who pays for the jutsunami server",
    answer: `Nothing so far. It runs on Cloudflare's free plan, which stops at its daily limit instead of charging me. By my count that fits ${jutsunami.online.matchesPerDay.toLowerCase()} matches a day.`,
    links: [jutsu],
    about: 'jutsunami',
  },
  {
    id: 'jutsunami-privacy',
    asks: "does jutsunami record me | jutsunami camera privacy | is my webcam recorded | does the game store video | is jutsunami safe | camera permission | will jutsunami film me | are my webcam pictures sent anywhere | does jutsunami save my video",
    answer:
      "No recording. Your own device reads your hands, and the server gets the sign, not the picture. If you turn on live video with a friend, it goes straight between you, or through the server when a network blocks that. It's never stored.",
    links: [jutsu],
    about: 'jutsunami',
  },
  {
    id: 'fpl',
    asks: "fantasy premier league | fpl | fantasy football help | who should i captain | who will win this weekend | predict the next match | premier league predictions | who wins the league | who should i put in my fantasy team | help me with my fpl team",
    answer: `The live page has the current forecasts. My friends and I use it before setting our fantasy teams. It doesn't pick players, and I wouldn't bet on it.`,
    links: [{ label: 'Live forecasts', href: '/notadegen/live' }, degen],
    about: 'notadegen',
  },
  {
    id: 'next-build',
    asks: "what would you build next | dream project | if you had more time | what would you do differently | what would you improve | regrets | what will you build next",
    answer: `Fewer clips from one gym, for a start. Airball needs new courts and other players, Jutsunami needs testing with real hands, and NotADegen needs ${notadegen.live.resolved < 100 ? 'more finished matches' : 'another season'} before its record means anything.`,
    links: [{ label: 'What I am working on now', href: '/about#now' }],
  },

  // ── The person ──
  {
    id: 'nepal',
    asks: "where are you from | are you from nepal | nationality | where did you grow up | home country | sherpa | kathmandu | have you climbed everest | hometown | origin of your name | what country are you from | are you nepali | where is your family from",
    answer: 'I came to Mississippi State from Nepal. Off hours, upstairs, has me at Boudha Stupa in Kathmandu.',
    links: [{ label: 'About me', href: '/about' }],
  },
  {
    id: 'ronaldo',
    asks: "messi or ronaldo | favorite player | favorite footballer | goat | ronaldo | messi | siuuu | siu | who is the best player | number 7 | why do you wear number 7 | who inspires you | who is your role model | who did you look up to | are you a ronaldo fan | messi is better",
    answer:
      "Ronaldo. He was my goat growing up, and he is why I wear number 7. His hunger to keep becoming a better version of himself still inspires me, and nobody handles pressure like him. My shirt is upstairs in Off hours. Tap it with the sound on.",
    links: [],
  },
  {
    id: 'guitar',
    asks: "do you play guitar | music | do you play an instrument | do you sing | guitar | favorite song | band | what instrument do you play | are you musical | what song did you play at the farewell | what were you playing on stage | what do you play on guitar | nepali music",
    answer:
      'Yes. I played "Chaubandi Cholo" solo at a farewell event, inspired by the Nepali band Mukti and Revival. The guitar upstairs in Off hours works if you step up to it.',
    links: [],
  },
  {
    id: 'sports',
    asks: "do you play sports | do you play soccer | do you play football | do you play basketball | gym | what position do you play | night league | what sports do you play | are you athletic",
    answer: 'Night-league soccer, and pickup hoops. Airball exists partly because of the second one.',
    links: [airball],
  },
  {
    id: 'travel',
    asks: 'do you travel | favorite place | yellowstone | tetons | bison | trips | have you travelled',
    answer: 'The Tetons and Yellowstone made the wall in Off hours. The bison are a safe distance away.',
    links: [],
  },
  {
    id: 'service',
    asks: 'volunteering | community service | habitat for humanity | student association | give back | charity | director of service',
    answer: 'Habitat for Humanity with Freshman Reach, then Director of Service for the Student Association from 2024 to 2025.',
    links: [cv],
  },
];
