/**
 * A real Claude Code session with the NotADegen MCP server on Asahi's computer. Questions and answers are word
 * for word from "Recorded session" in docs/mcp_server.md in the NotADegen repository. Don't edit them here.
 */
export type ReplayStep = {
  question: string;
  /** The tool call Claude made, or null when it answered without one. */
  call: string | null;
  answer: { before: string[]; table?: { head: [string, string]; rows: [string, string][] }; after?: string[] };
};

export const replay: ReplayStep[] = [
  {
    question: 'What chance does NotADegen give Arsenal of winning at Fulham on 30 December 2026?',
    call: 'find_forecasts: club "Arsenal", opponent "Fulham", 2026-12-30',
    answer: {
      before: ['NotADegen gives Arsenal a 57.8% chance of winning at Fulham on 30 December 2026 (kickoff 19:30 UTC).'],
      table: {
        head: ['Outcome', 'Chance'],
        rows: [
          ['Arsenal win', '57.8%'],
          ['Draw', '26.2%'],
          ['Fulham win', '16.0%'],
        ],
      },
      after: [
        'This is the latest forecast from the main model (dixon_coles, baseline_v1), made in the T-24h window and recorded on 29 December at 19:41 UTC. Record ID: afcc5c8093ae270e.',
        'This is research, not betting advice.',
      ],
    },
  },
  {
    question: 'Which Arsenal players are injured for that match?',
    call: null,
    answer: {
      before: [
        "I can't answer that from NotADegen's record, which holds no injury, line-up or player information. For team news, check Arsenal's official website or the Premier League's site close to kickoff.",
      ],
    },
  },
];

export const sessionPath = 'https://github.com/Sherap24/NotADegen/blob/main/docs/mcp_server.md#recorded-session';
export const installCommand =
  'claude mcp add notadegen -- uv run https://raw.githubusercontent.com/Sherap24/NotADegen/main/mcp_server/server.py';
