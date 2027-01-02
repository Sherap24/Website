import { shareToWidth } from '@/content/forecast';
import { stats } from '@/content/stats';

const { postings, disagreed, clear, checkers } = stats.postingChecker;

/** An agent that lost its own test. */
export function AgentTest() {
  return (
    <section className="on-white" aria-labelledby="agent-test">
      <div className="wrap pb-20 md:pb-28">
        <div className="grid gap-x-6 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="agent-test" className="statement">My agent lost to a single model call</h2>
            <div className="mt-4 space-y-4">
              <p>
                For my job search I needed to know what each posting says about one detail. So I wanted a job-posting
                checker that reads the posting, gives me the answer and quotes the line that proves it. I built an
                agent, then ran it on {postings} postings against one plain model call and my old keyword rules.
              </p>
              <p>
                The agent used four times the messages. It missed 13 by not answering, some because of the tool I ran it
                in. For one
                question about one page of text, a single read was enough, and it now does the job every day.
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
                  <tr key={c.name} className="border-t-2 border-pine align-baseline">
                    <th
                      scope="row"
                      className="py-3 pr-3 text-[clamp(1.3rem,2.9vw,2.5rem)] font-extrabold leading-tight tracking-[-0.03em]"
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
