import { siteData } from '@/content/siteData';

/** Homepage copy. Positioning rule: let the work speak — no job- or admissions-seeking language. */
export const homeContent = {
  eyebrow: 'COMPUTER SCIENCE · MATHEMATICS · RESEARCH',
  headline: 'I study intelligent systems and build the tools that make them useful.',
  intro:
    'Computer Science and Mathematics student at Mississippi State University working across machine learning, computer vision, biosignals, and scientific data.',
  domains: [
    'Machine learning',
    'Computer vision',
    'Biosignals',
    'Scientific data',
    'Probabilistic modeling',
  ],
  ctas: {
    primary: { label: 'Explore Research', href: '/research' },
    secondary: { label: 'View Projects', href: '/projects' },
    tertiary: { label: 'View CV', href: '/cv' },
  },
  modes: {
    research: {
      title: 'Research',
      blurb:
        'Precise questions, careful methods, honest limits. Three undergraduate research projects, each presented as a poster.',
      points: ['Particle physics + 3D point clouds', 'EEG sleep biosignals', 'Construction activity recognition'],
      href: '/research',
      cta: 'Read the research →',
    },
    engineer: {
      title: 'Engineering',
      blurb:
        'Methods turned into systems that can be inspected, tested, and used — with the evaluation and caveats written down.',
      points: ['Real-time computer vision', 'Evaluation-first pipelines', 'Privacy-aware tooling'],
      href: '/projects',
      cta: 'Browse the systems →',
    },
  },
  quickLinks: [
    { label: 'Research posters', href: '/research' },
    { label: 'Project case studies', href: '/projects' },
    { label: 'CV (PDF)', href: siteData.personal.resumePath, external: true },
    { label: 'GitHub', href: siteData.personal.github, external: true },
    { label: 'Contact', href: '/contact' },
  ],
  methods: [
    { label: 'Computer vision', cluster: 'engineer' },
    { label: 'Pose estimation', cluster: 'engineer' },
    { label: 'Signal processing', cluster: 'research' },
    { label: 'Point-cloud learning', cluster: 'research' },
    { label: 'Probabilistic modeling', cluster: 'research' },
    { label: 'Machine learning', cluster: 'research' },
    { label: 'Evaluation design', cluster: 'engineer' },
    { label: 'Data systems', cluster: 'engineer' },
    { label: 'Scientific visualization', cluster: 'leadership' },
    { label: 'Technical communication', cluster: 'teammate' },
  ] as { label: string; cluster: 'engineer' | 'research' | 'leadership' | 'teammate' }[],
  education: {
    school: 'Mississippi State University',
    degree: 'B.S. Computer Science & B.S. Mathematics (double major), expected May 2027',
    note: 'Undergraduate researcher across Physics, Industrial & Systems Engineering, and Construction Science.',
  },
  evidence: [
    { kicker: 'Research', title: '3 research posters', body: 'X-17 boson search, ADHD sleep EEG, construction activity recognition.' },
    { kicker: 'Communication', title: '2× National IPDA Debate Champion', body: 'Clear argument under pressure, carried into research talks.' },
    { kicker: 'Competition', title: '2× Datathon Runner-up', body: 'Led a 4-person team on ML for $1M+ resource allocation.' },
    { kicker: 'Leadership', title: 'Resident Advisor', body: 'Supported 100+ residents: programming, mediation, crisis response.' },
  ],
  contact: {
    title: 'Interested in the research, systems, or ideas behind the work?',
    body: 'I would be glad to connect.',
  },
};
