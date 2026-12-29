import type { ResearchEntry } from './types';
import { stats } from './stats';

/**
 * Research entries. Source of truth: the three conference posters in /public/research
 * plus the résumé. Nothing here claims peer review or publication; all outputs are posters.
 */
export const researchEntries: ResearchEntry[] = [
  {
    slug: 'construction-worker-activity',
    title: 'Vision-Based Worker Activity and Ergonomic Risk Recognition Using Construction Videos',
    shortTitle: 'Construction Worker Activity Recognition',
    field: 'Computer vision · Human activity recognition · Construction science',
    venue: 'Mississippi State University Undergraduate Research Showcase',
    year: '2026',
    affiliation: 'Mississippi State University',
    mentors: [
      { name: 'Rizwan Farooqui', role: 'Faculty mentor', affiliation: 'Mississippi State University' },
      { name: 'Abid Hassan', role: 'Co-author', affiliation: 'Mississippi State University' },
    ],
    role:
      'Lead author. Designed and implemented the MediaPipe-to-kinematics-to-classifier pipeline, ran the subject-disjoint evaluation and feature ablations, and built the reproducible worker_activity Python package.',
    status: 'Poster presented (undergraduate research showcase)',
    oneLiner:
      `Recognizing construction-worker activity from body pose: ${stats.construction.accuracyPercent} accuracy on people the model had never seen.`,
    finding:
      `${stats.construction.accuracyPercent} in the lab, ${stats.construction.phone.right} out of ${stats.construction.phone.clips} on my phone.`,
    cardFinding:
      `${stats.construction.accuracyPercent} in the lab, ${stats.construction.phone.right} out of ${stats.construction.phone.clips} on my phone. I found badly framed clips, a mismatched label and features that depended on the camera, then rebuilt the features to handle re-framing. Not yet retested on new phone video.`,
    question:
      'Can low-cost video plus pose estimation produce reliable first-level activity and posture summaries on construction sites, and how well do models trained on public data transfer to ordinary smartphone footage?',
    background: [
      'Manual jobsite observation does not scale. Video plus pose estimation could produce structured activity and posture summaries that a human reviewer then checks.',
      'The goal is decision support for a human reviewer, not a replacement for professional ergonomic or safety inspection. All ergonomic outputs are screening-level.',
    ],
    methods: [
      { stage: 'Video', description: 'Public CWPV source dataset (about 2,773 videos, 21 subjects, 8 motions, several camera views). This study mapped the motions to five activity classes and used the camera_1 view. 10 locally recorded smartphone clips were used only as a domain-transfer stress test.' },
      { stage: 'Pose estimation', description: 'MediaPipe Pose extracts per-frame skeletons from each clip.' },
      { stage: 'Kinematic features', description: 'Joint angles, velocities, accelerations and window statistics computed from the pose stream.' },
      { stage: 'Classifier', description: `Random Forest and Logistic Regression on subject-disjoint train, validation (99 videos) and test (${stats.construction.testVideos} videos) splits; the test split was evaluated once, after the model was frozen.` },
      { stage: 'Reports', description: 'Screening-level ergonomic duration-frequency indicators and zone entry-exit events on the same pose stream.' },
    ],
    keyResults: [
      { label: 'Held-out test accuracy (RF)', value: stats.construction.accuracyPercent, note: `Macro-F1 ${stats.construction.macroF1}, ${stats.construction.testVideos} videos from unseen participants` },
      { label: 'Smartphone transfer accuracy', value: `${stats.construction.phone.right} of ${stats.construction.phone.clips}`, note: `Macro-F1 ${stats.construction.phone.macroF1}, 10 evaluation-only clips` },
      { label: 'Validation accuracy (RF)', value: '98%', note: 'Macro-F1 0.976, 99 videos' },
      { label: 'Automated tests', value: '80 passed', note: 'worker_activity package' },
    ],
    headline: { label: 'Held-out test accuracy (subject-disjoint)', value: stats.construction.accuracyPercent, note: `Macro-F1 ${stats.construction.macroF1}` },
    repo: 'https://github.com/Sherap24/rula-worker-activity',
    glance: {
      contribution:
        'Lead author. I designed and built the pose → kinematic features → classifier pipeline, ran the subject-disjoint evaluation, feature ablations and smartphone transfer test, and packaged everything as the tested worker_activity command-line tool with annotated video reports. The code was built with an AI coding agent, and those commits are labeled in the history.',
      evaluated:
        `Five activity classes mapped from CWPV's 8 motions, one camera view, subject-disjoint splits (99 validation and ${stats.construction.testVideos} held-out test videos; the test split was scored once after freezing). Separately, 10 self-recorded smartphone clips as an evaluation-only transfer stress test.`,
      result:
        `Random Forest reached ${stats.construction.accuracyPercent} accuracy and ${stats.construction.macroF1} macro-F1 on held-out participants. On the smartphone clips it got ${stats.construction.phone.right} of ${stats.construction.phone.clips} right (macro-F1 ${stats.construction.phone.macroF1}), which is the central limitation and the reason for the next step: domain adaptation.`,
    },
    findings: [
      `Random Forest generalized well to held-out CWPV subjects (test accuracy ${stats.construction.accuracyPercent}, macro-F1 ${stats.construction.macroF1} on ${stats.construction.testVideos} videos).`,
      'Overhead work and carrying were the strongest classes on held-out test; kneeling and squatting were harder to separate.',
      'Week-7 feature ablations compared the full feature set against angles-only, kinematics-only, angles+kinematics, sequence-only and window-only variants.',
      'Models transferred poorly to smartphone footage, which is the central cautionary result of the project.',
    ],
    limitations: [
      'The smartphone evaluation is only 10 clips and is a stress test, not a benchmark.',
      'Lighting, camera view angle and occlusion degrade pose quality and therefore classification.',
      'Ergonomic indicators are screening-level and not a professional safety or medical assessment.',
      'The CML skeleton set (about 20.9k skeletons) was used only for early baseline preparation; CMA, ICON-Pose and a Kaggle set were reviewed and deferred.',
    ],
    nextSteps: [
      'Collect more smartphone video and apply domain adaptation.',
      'Refine features and expand the zone-event logic.',
      'Add a reviewer-facing UI and context cues for real-world use.',
    ],
    tags: ['MediaPipe', 'Random Forest', 'Pose estimation', 'Domain shift', 'Ergonomics', 'Python'],
    posterPdf: '/research/construction-activity-poster.pdf',
    posterImage: '/research/construction-activity-poster.png',
    posterSize: [1210, 935],
    links: [
      { label: 'Code: worker_activity package', href: 'https://github.com/Sherap24/rula-worker-activity', external: true },
      { label: 'Held-out test summary (Week 8)', href: 'https://github.com/Sherap24/rula-worker-activity/blob/HEAD/TASKS_WEEK8.md', external: true },
      { label: 'CWPV dataset (Kou, 2024)', href: 'https://doi.org/10.6084/m9.figshare.27907818.v3', external: true },
      { label: 'MediaPipe (Lugaresi et al., 2019)', href: 'https://arxiv.org/abs/1906.08172', external: true },
    ],
    // Wording from the research project. 96.8% isn't a phone result or a gain over 94%, so keep them apart.
    story: {
      title: 'From the lab to my phone',
      paragraphs: [
        `My classifier reached ${stats.construction.accuracyPercent} accuracy on lab videos of people it had never seen. Then I tried it on my own phone clips, and it got ${stats.construction.phone.right} out of ${stats.construction.phone.clips}.`,
        'So I went back through the clips to find out why. Some cut off my head and hands. "Carrying" meant something different in the training videos. And the model was reacting to how the camera was framed, not just to how the body moved.',
        'The framing part I could fix in code. I rebuilt the features around the body, and when lab clips are re-framed in software, cross-validation accuracy now holds at 96.8%, where the old version dropped to 86–87%. It has not yet been retested on new phone video.',
      ],
      figure: {
        src: '/research/construction-phone-transfer.png',
        size: [658, 768],
        alt: 'Bar chart from the poster. Held-out lab test: 0.94 accuracy and 0.91 macro-F1. Ten phone clips: 0.20 accuracy and 0.11 macro-F1.',
        caption: 'From the poster: the original model on lab videos and on ten phone clips.',
      },
    },
    relatedProjects: ['basketball-all-net-ai', 'jutsunami'],
    featured: true,
  },
  {
    slug: 'x17-boson',
    title: 'Tracking the Invisible: The Search for the X-17 Boson',
    shortTitle: 'X-17 Boson Event Analysis',
    field: 'Experimental physics · Machine learning on 3D point clouds',
    venue: 'Mississippi State University Undergraduate Research Symposium',
    year: '2025',
    period: '2024–2025',
    affiliation: 'Mississippi State University, Department of Physics',
    mentors: [{ name: 'Jaspreet Randhawa', role: 'Faculty mentor', affiliation: 'Mississippi State University' }],
    role:
      'Undergraduate research assistant. Built the 3D event visualization, clustering and interactive inspection tools and set up the PointNet classification workflow for AT-TPC point-cloud events.',
    status: 'Poster presented (research symposium); supported by SRI seed funding',
    oneLiner:
      'Machine-learning and visualization tools for finding rare electron-positron "seagull" events in 3D AT-TPC data, and an unexpected triplet-event signal.',
    finding:
      `That is still open. A hand-labeled sample of ${stats.x17.labeled} of the ${stats.x17.events} events held ${stats.x17.pairs} pair events and ${stats.x17.triplets} unexpected triplets. That is too few to claim classifier accuracy, but the triplets might explain part of the reported anomaly.`,
    question:
      'Can machine learning separate electron-positron pair events, triplet events and background in 3D point-cloud data from an experiment probing the claimed ~17 MeV X-17 boson?',
    background: [
      'Researchers at ATOMKI reported an anomalous excess of electron-positron pairs at large opening angle in 8Be, which they interpreted as a possible light neutral boson of about 17 MeV mass, a candidate "fifth force" carrier linking visible and dark sectors.',
      'The data analyzed here come from an AT-TPC measurement of p+7Li reactions at the Nuclear Science Laboratory, University of Notre Dame (5,000 events). The main challenge is pattern recognition in an abundance of junk events.',
    ],
    methods: [
      { stage: 'Visualization', description: 'Tools for 3D event reconstruction and an interactive system to examine recorded events.' },
      { stage: 'Clustering', description: 'Clustering algorithms to identify individual particle tracks.' },
      { stage: 'Preprocessing', description: 'Point-cloud normalization, fixed-size sampling (1024 points), feature extraction and augmentation.' },
      { stage: 'Classification', description: 'PointNet workflow with ensembling. The poster frames the task as three classes (seagull, triplet, background); the code targets seagull versus everything else. No held-out accuracy is reported.' },
    ],
    keyResults: [
      { label: 'Events measured', value: '5,000', note: 'AT-TPC, Notre Dame' },
      { label: 'Hand-labeled sample', value: '500 events' },
      { label: 'Seagull (e+e-) events', value: '11', note: '2.2% of the sample' },
      { label: 'Triplet events', value: '4', note: '0.8% of the sample' },
    ],
    headline: { label: 'Events measured', value: '5,000', note: '500 hand-labeled' },
    glance: {
      contribution:
        'I built the 3D event visualization, track-clustering and interactive inspection tools, and set up the PointNet classification workflow (normalization, 1,024-point sampling, augmentation, ensembling).',
      evaluated:
        `A hand-labeled sample of ${stats.x17.labeled} of the ${stats.x17.events} events measured at the Notre Dame Nuclear Science Laboratory. The poster frames classification as three classes (seagull, triplet, background); the code frames it as seagull versus everything else.`,
      result:
        'The labeled sample is 86.6% background with only 11 seagull and 4 triplet events, so no classifier accuracy is claimed. Unexpected triplet events were flagged as a possible explanation for the reported angular anomaly.',
    },
    findings: [
      'In the labeled 500-event sample, about 86.6% were background or junk, 4.4% spiral patterns and 4.6% ambiguous, so class imbalance dominates the problem.',
      'Triplet events appeared unexpectedly in preliminary visualization. If not properly accounted for, they could potentially explain the observed angular-correlation anomaly.',
      'The project establishes reusable methodology for analyzing 3D point-cloud data from rare-event experiments.',
    ],
    limitations: [
      'The poster reports the labeled-sample distribution, not final classifier accuracy; the current models still produce many false positives.',
      'Only 11 seagull and 4 triplet events appear in the 500-event sample, so statistical power is low.',
      'Even clean-looking seagull events contain background noise.',
      'The poster does not claim to confirm or refute the X-17 hypothesis.',
    ],
    nextSteps: [
      'Label more events to enlarge the rare classes.',
      'Report held-out classifier performance with uncertainty.',
      'Test whether triplet contamination reproduces the angular anomaly.',
    ],
    tags: ['PointNet', '3D point clouds', 'AT-TPC', 'Clustering', 'Rare-event detection', 'Python'],
    posterPdf: '/research/x17-boson-poster.pdf',
    posterImage: '/research/x17-boson-poster.png',
    posterSize: [1800, 1350],
    links: [
      { label: 'Krasznahorkay et al., PRL 116 (2016)', href: 'https://doi.org/10.1103/PhysRevLett.116.042501', external: true },
      { label: 'Gustavino, Universe 10(7), 285 (2024)', href: 'https://doi.org/10.3390/universe10070285', external: true },
    ],
    relatedProjects: [],
    featured: true,
  },
  {
    slug: 'adhd-sleep-biosignals',
    title: "The Restless Brain: Unmasking ADHD's Hidden Sleep Patterns",
    shortTitle: 'ADHD Sleep EEG Analysis',
    field: 'Biosignal processing · Sleep EEG',
    venue: 'Mississippi State University Undergraduate Research Symposium',
    year: '2025',
    period: '2024–2025',
    affiliation: 'Mississippi State University (Industrial and Systems Engineering) with the University of Mississippi Medical Center',
    mentors: [
      { name: 'Haifeng Wang', role: 'Faculty mentor', affiliation: 'Mississippi State University' },
      { name: 'Lir-Wan Fan', role: 'Collaborator', affiliation: 'University of Mississippi Medical Center' },
    ],
    collaborators: ['Amirhossein Eskorouchi', 'Jonathan W. Lee', 'Vignesh H. Nayak', 'Norma B. Ojeda'],
    role:
      'First author. Processed polysomnography EEG with MNE-Python, extracted band powers and Theta/Beta ratios, and compared ADHD and non-ADHD groups.',
    status: 'Poster presented (research symposium); preliminary findings',
    oneLiner:
      'Do sleep EEG power patterns differ between children with and without ADHD? A preliminary analysis of 107 polysomnography recordings.',
    finding:
      `In ${stats.sleep.recordings} sleep recordings, the ADHD group showed higher delta and theta power, mainly in frontal regions. It is a preliminary group difference with a lot of variation between people, not a diagnostic test.`,
    question:
      'Can polysomnography (PSG) sleep patterns enhance ADHD detection through machine learning, starting with which EEG frequency bands differ between ADHD and non-ADHD participants?',
    background: [
      'ADHD diagnosis relies on subjective assessment, with risks of misdiagnosis, variability and delay. Objective biomarkers could help.',
      'The Theta/Beta ratio is a recognized candidate marker during wakefulness; this project asks whether it persists during sleep.',
    ],
    methods: [
      { stage: 'Data', description: '107 PSG recordings (ages 6-18; 53 ADHD, 54 non-ADHD) from the University of Mississippi Medical Center (2023), spanning Wake, Stage 1, 2, 3-4 and REM.' },
      { stage: 'EEG preprocessing', description: 'MNE-Python pipeline that removes wake periods so only sleep is analyzed.' },
      { stage: 'Spectral features', description: "Delta, Theta, Alpha, Beta and Gamma power via Welch's method, plus the Theta (4-8 Hz) / Beta (13-30 Hz) ratio." },
      { stage: 'Signal comparison', description: 'Four medical signals compared across groups; the EEG showed the most significant differences.' },
    ],
    keyResults: [
      { label: 'Participants', value: '107', note: '53 ADHD, 54 non-ADHD' },
      { label: 'Age range', value: '6-18 years' },
      { label: 'Frequency bands', value: '5', note: 'Delta to Gamma' },
      { label: 'Signals compared', value: '4', note: 'EEG showed the clearest differences' },
    ],
    headline: { label: 'Participants (53 ADHD, 54 non-ADHD)', value: '107' },
    glance: {
      contribution:
        'First author. I processed the polysomnography EEG in MNE-Python with wake periods removed, extracted Welch band powers and theta/beta ratios, and compared the ADHD and non-ADHD groups.',
      evaluated:
        '107 participants aged 6–18 (53 ADHD, 54 non-ADHD) from the University of Mississippi Medical Center: a group-level comparison of five EEG frequency bands and the theta/beta ratio during sleep. No classifier was trained.',
      result:
        'Higher delta and theta power in the ADHD group, mainly in frontal regions, and a theta/beta ratio difference that appeared to persist during sleep. The findings are preliminary, with substantial person-to-person variability.',
    },
    findings: [
      'ADHD participants showed consistently higher delta and theta power, particularly in frontal regions.',
      'The Theta/Beta ratio, a candidate marker during wakefulness, appears to persist during sleep in ADHD participants.',
      'Group-level trends were clear but person-to-person variability was considerable.',
    ],
    limitations: [
      'Findings are preliminary and need validation in larger cohorts and against other neurodevelopmental conditions before any clinical utility can be claimed.',
      'The poster reports group differences in band power; it does not report a validated diagnostic classifier.',
      'Heterogeneity between individuals means personalized approaches remain essential.',
    ],
    nextSteps: [
      'Study published norms for ADHD versus non-ADHD sleep EEG.',
      'Quantify the percentage contribution of each frequency band.',
      'Build and validate a classifier and move toward real clinical settings.',
    ],
    tags: ['EEG', 'Polysomnography', 'MNE-Python', 'Welch PSD', 'Biomarkers', 'Python'],
    posterPdf: '/research/adhd-sleep-poster.pdf',
    posterImage: '/research/adhd-sleep-poster.png',
    posterSize: [1800, 1350],
    links: [
      { label: 'Ferri et al., Clin. Neurophysiol. 118(2) (2007)', href: 'https://doi.org/10.1016/j.clinph.2006.10.021', external: true },
    ],
    relatedProjects: [],
    featured: true,
  },
];

export function getAllResearch(): ResearchEntry[] {
  return researchEntries;
}

export function getResearch(slug: string): ResearchEntry | undefined {
  return researchEntries.find((r) => r.slug === slug);
}

export function getFeaturedResearch(): ResearchEntry[] {
  return researchEntries.filter((r) => r.featured);
}
