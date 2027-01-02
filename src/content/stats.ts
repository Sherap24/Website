/**
 * Every result shown on the site, in one place. Change a number here and it updates on the
 * home page, the project and research pages, and the résumé gallery.
 *
 * Each group names the file its numbers come from. Keep the two in step.
 */
export const stats = {
  /** Sources: NotADegen/docs/research/forecast_review_2026-12.md, and docs/mcp_server.md for `mcp` */
  notadegen: {
    testMatches: 376,
    testSeasons: '2024/25 and 2025/26',
    logLoss: { poisson: '0.930', dixonColes: '0.930', elo: '0.937', baseline: '1.009' },
    gain: '0.07 to 0.08',
    /** The earlier ledger, kept on Asahi's computer */
    live: { resolved: 10, asOf: '16 December 2026' },
    publicSince: '24 December 2026',
    /** One run with Claude Sonnet, 27 December 2026 */
    mcp: { questions: 20, right: 20, answered: 13, refused: 7 },
  },

  /**
   * Sources, in All-Net-AI/training/results: 2026-12-18_trained_rfdetr.txt for `balls`,
   * 2026-12-24_ball_first_attempts.txt for the shots. The shot rules were built on these same
   * clips, so say that wherever a shot number is shown.
   */
  basketball: {
    testedOn: '24 December 2026',
    balls: { found: 55, total: 59, beforeTraining: 41, colorBaseline: 1 },
    /** All 19 shots were found. The ones not called correctly came out uncertain, none came out wrong. */
    shots: { total: 19, found: 19 },
    misses: { total: 13, correct: 10 },
    makes: { total: 6, correct: 4 },
  },

  /**
   * Job-posting checker: one run on 60 postings, 27 December 2026. `right` counts only the postings where the
   * three checkers disagreed and the answer was clear, so it isn't overall accuracy. Claude judged the answers.
   */
  postingChecker: {
    postings: 60,
    disagreed: 24,
    clear: 19,
    checkers: [
      { name: 'One model call', right: 17, messages: 60 },
      { name: 'Keyword rules', right: 11, messages: 0 },
      { name: 'Agent', right: 6, messages: 250 },
    ],
  },

  /** Source: Jutsunami README and demo recording */
  jutsunami: {
    moves: 6,
    fps: 6,
    /** Source: Jutsunami-Online/CLOUDFLARE.md, December 2026. 300 matches ran on one computer, not on Cloudflare. */
    online: { matchesAtOnce: 300, matchesPerDay: 'About 4,000', reconnectSeconds: 45 },
  },

  /** Source: the construction poster and rula-worker-activity/TASKS_WEEK8.md */
  construction: {
    /** 125 of 133 */
    accuracyPercent: '94%',
    macroF1: '0.914',
    testVideos: 133,
    phone: { clips: 10, right: 2, macroF1: '0.11' },
  },

  /** Source: the X-17 poster */
  x17: { events: '5,000', labeled: 500, pairs: 11, triplets: 4 },

  /** Source: the sleep EEG poster */
  sleep: { recordings: 107, adhd: 53, control: 54 },
};
