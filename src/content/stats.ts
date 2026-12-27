/**
 * Every result shown on the site, in one place. Change a number here and it updates on the
 * home page, the project and research pages, and the résumé gallery.
 *
 * Each group names the file its numbers come from. Keep the two in step.
 */
export const stats = {
  /** Source: NotADegen/docs/research/forecast_review_2026-12.md */
  notadegen: {
    testMatches: 376,
    testSeasons: '2024/25 and 2025/26',
    logLoss: { poisson: '0.930', dixonColes: '0.930', elo: '0.937', baseline: '1.009' },
    gain: '0.07 to 0.08',
    live: { forecast: 15, resolved: 10, asOf: '16 December 2026' },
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
    misses: { total: 13, correct: 10 },
    makes: { total: 6, correct: 4 },
  },

  /** Source: Jutsunami README and demo recording */
  jutsunami: { moves: 6, fps: 6 },

  /** Source: the construction poster and rula-worker-activity/TASKS_WEEK8.md */
  construction: {
    accuracy: '0.940',
    accuracyPercent: '94%',
    macroF1: '0.914',
    testVideos: 133,
    phone: { clips: 10, accuracy: '0.20', macroF1: '0.11' },
  },

  /** Source: the X-17 poster */
  x17: { events: '5,000', labeled: 500, pairs: 11, triplets: 4 },

  /** Source: the sleep EEG poster */
  sleep: { recordings: 107, adhd: 53, control: 54 },
};
