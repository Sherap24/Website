import { CopyButton } from '@/components/contact/CopyButton';
import { McpReplay } from '@/components/home/McpReplay';
import { shareToWidth } from '@/content/forecast';
import { installCommand, replay, sessionPath } from '@/content/mcpReplay';
import { stats } from '@/content/stats';

const { mcp } = stats.notadegen;
const { postings, disagreed, clear, checkers } = stats.postingChecker;

/** An MCP server visitors can try, and an agent that lost its own test. */
export function Agents() {
  return (
    <section id="agents" className="on-white band" aria-labelledby="agents-title">
      <div className="wrap">
        <div className="grid gap-x-6 gap-y-5 md:grid-cols-12">
          <h2 id="agents-title" className="reveal wide size-section md:col-span-7">
            Agents
          </h2>
          <p className="lead md:col-span-5 md:col-start-8">
            I build with AI agents, then test them. One passed. One lost to something simpler, so I shipped that instead.
          </p>
        </div>

        <div className="mt-14 md:mt-20">
          <h3 className="reveal statement max-w-[24ch]">An MCP server that knows when to refuse</h3>
          <div className="measure mt-4">
            <p>
              It lets Claude and other assistants look up any forecast on NotADegen&apos;s public record. It never makes
              a forecast and can&apos;t change one. Claude Sonnet got {mcp.right} of {mcp.questions} test questions
              right in one run: {mcp.answered} answered and {mcp.refused} correctly refused. The questions were written
              alongside the server, so that shows the tools work, not that an assistant will always be right.
            </p>
          </div>
          <div className="mt-8">
            <McpReplay steps={replay} />
          </div>
          <p className="caption mt-3 lg:ml-[calc(41.67%+0.625rem)]">
            Replay of a real Claude Code session on 29 December 2026, with Claude Sonnet 5.6. The answers are word for
            word; the timing isn&apos;t real. <a href={sessionPath}>Session notes</a>.
          </p>
          <div className="mt-8">
            <p className="ui !font-bold">Try it in Claude Code</p>
            <pre className="command mt-2" tabIndex={0} aria-label="Install command">
              <code>{installCommand}</code>
            </pre>
            <div className="links ui mt-1">
              <CopyButton
                text={installCommand}
                label="Copy command"
                copied="Command copied"
                failed="Couldn't copy. Select the command instead"
                className="text-button"
              />
              <a href="https://github.com/Sherap24/NotADegen/blob/main/mcp_server/server.py">Read the script first</a>
              <a href="https://github.com/Sherap24/NotADegen/blob/main/docs/mcp_server.md">Design and test questions</a>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-x-6 gap-y-8 md:mt-24 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="reveal statement">My agent lost to a single model call</h3>
            <div className="mt-4 space-y-4">
              <p>
                My job search needed a job-posting checker: read a posting, answer one question about it and quote the
                line that proves it. I built an agent, then ran it on {postings} postings against one plain model call
                and my old keyword rules.
              </p>
              <p>
                The agent used four times the messages of the single call. All 13 of its misses were missing answers,
                not wrong ones, and some came from the tool I ran it in. The single call now does the job every day.
              </p>
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <table className="w-full border-collapse text-left">
              <caption className="ui pb-3 text-left">
                Right answers on the {clear} postings where the checkers disagreed and the answer was clear
              </caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">Checker</th>
                  <th scope="col">Right answers</th>
                </tr>
              </thead>
              <tbody className="font-sans tabular-nums">
                {checkers.map((c) => (
                  <tr key={c.name} className="reveal border-t-2 border-pine align-baseline">
                    <th
                      scope="row"
                      className="whitespace-nowrap py-3 pr-3 text-[clamp(1.3rem,2.9vw,2.5rem)] font-extrabold leading-tight tracking-[-0.03em]"
                      style={{ fontStretch: `${shareToWidth((c.right / clear) * 75)}%` }}
                    >
                      {c.name}
                      <span className="ui block !font-medium !tracking-normal">
                        {c.messages ? `${c.messages} messages to the model` : 'No model'}
                      </span>
                    </th>
                    <td className="whitespace-nowrap py-3 text-right text-[clamp(1.3rem,2.9vw,2.5rem)] font-extrabold leading-tight tracking-[-0.03em]">
                      {c.right} of {clear}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="caption mt-3">
              This isn&apos;t overall accuracy: the three disagreed on {disagreed} of {postings} postings, and only the{' '}
              {clear} clear ones are scored. Claude judged the right answers, not a person. One run, 27 December 2026.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
