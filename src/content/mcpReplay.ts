import session from '../../public/projects/notadegen/mcp-session.json';

/**
 * Real calls to the NotADegen MCP server, saved by scripts/record-mcp-session.py. Results are shortened
 * for the page but never reworded: every value below is read from the recording.
 */
export type ReplayStep = { question: string; tool: string; args: Record<string, string>; result: string; note: string };

const { forecast, verdict, unknown, missing } = session.calls;
const show = (value: unknown) =>
  JSON.stringify(value, null, 2)
    // Short lists of settings stay readable on one line each
    .replace(/^\{\n|\n\}$/g, '')
    .replace(/^ {2}/gm, '');

const arsenal = forecast.result.forecasts[0];

export const replay: ReplayStep[] = [
  {
    question: 'What chance does Arsenal have of winning at Fulham on 30 December 2026?',
    tool: forecast.tool,
    args: forecast.args,
    result: show({
      record_id: arsenal.record_id,
      home: arsenal.home,
      away: arsenal.away,
      recorded_at_utc: arsenal.recorded_at_utc.slice(0, 16),
      home_win: arsenal.home_win,
      draw: arsenal.draw,
      away_win: arsenal.away_win,
    }),
    note: 'The answer is 58%, and it comes with a record ID, so anyone can look it up in the public file.',
  },
  {
    question: 'Has the main model proved better than the league average?',
    tool: verdict.tool,
    args: verdict.args,
    result: show({
      groups: verdict.result.groups.map(({ matches, too_early_to_judge }) => ({ matches, too_early_to_judge })),
      verdict: verdict.result.verdicts[0].verdict,
    }),
    note: 'It has only ten scored matches here, so the server hands over the scores with a warning attached.',
  },
  {
    question: "What are Arsenal's chances in May?",
    tool: unknown.tool,
    args: unknown.args,
    result: show(unknown.result),
    note: 'Nothing is recorded that far ahead. The server tells the assistant to say so instead of guessing.',
  },
  {
    question: "What can't it answer?",
    tool: missing.tool,
    args: missing.args,
    result: show({
      records: missing.result.records,
      hash_chain: missing.result.hash_chain,
      not_in_the_record: missing.result.not_in_the_record,
    }),
    note: 'The server lists its own gaps, so an assistant knows when to refuse.',
  },
];

export const recordedOn = new Date(session.recorded_at_utc).toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
export const recordingPath = '/projects/notadegen/mcp-session.json';
export const installCommand = `claude mcp add notadegen -- uv run ${session.server}`;
