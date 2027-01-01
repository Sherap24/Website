import { CopyButton } from '@/components/contact/CopyButton';
import { McpReplay } from '@/components/work/McpReplay';
import { installCommand, replay, sessionPath } from '@/content/mcpReplay';
import { stats } from '@/content/stats';

const { mcp } = stats.notadegen;

/** The MCP server, answering in a recorded session, with the command to try it. */
export function AskClaude() {
  return (
    <section aria-labelledby="ask-claude">
      <h2 id="ask-claude" className="statement max-w-[24ch]">An MCP server that knows when to refuse</h2>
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
    </section>
  );
}
