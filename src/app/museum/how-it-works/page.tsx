import '../museum.css';
import Image from 'next/image';
import Link from 'next/link';
import { PageHeader } from '@/components/site/PageHeader';
import { Shell } from '@/components/site/Shell';
import { pageMetadata } from '@/content/pageMetadata';

export const metadata = pageMetadata({
  title: 'How the museum works',
  description:
    'The guide in my museum finds answers by meaning, with no paid AI. What it gets right, one answer it got wrong and how I fixed it, and how the rooms run on a phone.',
  path: '/museum/how-it-works',
});

/** Real results from both searches, 2 January 2027 */
const SAME_QUESTION = [
  {
    asked: 'Would you be up for living in Seattle?',
    meaning: 'Finds the note on moving for a job.',
    words: 'No answer.',
  },
  {
    asked: 'What kind of money are you after?',
    meaning: 'Finds the note that sends pay questions to me.',
    words: 'No answer.',
  },
  {
    asked: 'Did you diagnose ADHD?',
    meaning: 'Wrong: it describes my part in the sleep study instead of saying no.',
    words: 'No answer, which is better.',
  },
];

export default function HowItWorks() {
  return (
    <Shell current="/museum">
      <PageHeader title="How the museum works">
        A guide that only says what I wrote, and a building light enough for a phone.
      </PageHeader>

      <div className="wrap grid gap-y-16 pb-24 md:gap-y-24 md:pb-32">
        <section aria-labelledby="guide" className="grid gap-x-6 gap-y-6 lg:grid-cols-12">
          <h2 id="guide" className="statement lg:col-span-5">
            The guide looks for meaning, not matching words
          </h2>
          <div className="measure space-y-4 lg:col-span-7">
            <p>
              I keep a set of notes about my work. A small open model, all-MiniLM-L6-v2, turns your question into 384
              numbers, and the site picks the note whose numbers sit closest. It runs on the site&apos;s own server, so
              there is no AI bill, and your question isn&apos;t stored.
            </p>
            <p>
              If the server doesn&apos;t answer, your browser downloads the notes and searches them by keyword. That is
              worse, but it still works. Here are the same questions through both:
            </p>
            <dl className="both">
              {SAME_QUESTION.map((q) => (
                <div key={q.asked}>
                  <dt className="ui !font-bold">{q.asked}</dt>
                  <dd>
                    <b className="ui">By meaning</b> {q.meaning}
                  </dd>
                  <dd>
                    <b className="ui">By keyword</b> {q.words}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="wrong" className="grid gap-x-6 gap-y-6 lg:grid-cols-12">
          <h2 id="wrong" className="statement lg:col-span-5">
            One answer it got wrong
          </h2>
          <div className="measure space-y-4 lg:col-span-7">
            <p>
              Someone reviewing the site asked, &ldquo;Can I see a project where talking to users changed what you
              built?&rdquo; The guide told them how many people use my projects. It sounded fine and answered a different
              question.
            </p>
            <p>
              I had no note about listening to people, so the closest one won. I wrote one, then added the question and
              &ldquo;How many users do you have?&rdquo; to the tests as a pair. The tests now check where an answer links
              to, as well as what it says.
            </p>
            <p>
              On 38 common interview questions written by other people, the first run got 28 right. Keyword search got 17.
              I have added notes for the misses since, so that set now only tells me when something breaks.
            </p>
          </div>
        </section>

        <section aria-labelledby="rooms" className="grid gap-x-6 gap-y-6 lg:grid-cols-12">
          <h2 id="rooms" className="statement lg:col-span-5">
            The sunlight is already painted on
          </h2>
          <div className="measure space-y-4 lg:col-span-7">
            <p>
              Working out how light bounces round a room is too slow for a phone. Blender does it ahead of time and saves
              the result as one picture per room, and Three.js lays that picture over the walls. Your phone only has to
              draw it.
            </p>
            <Image
              src="/museum/rooms/hall.webp"
              alt="The hall's walls, stairs and trim cut apart and laid flat, with the sunlight and shadows already painted on"
              width={2048}
              height={2048}
              sizes="(max-width: 1024px) 92vw, 40rem"
              className="h-72 w-full rounded-[var(--round)] object-cover object-bottom md:h-96"
            />
            <p className="caption">The hall, taken apart and laid flat, with its light already on it.</p>
            <p>
              The front door opens before the upstairs rooms or the full-size pictures are asked for. Until they arrive, a
              frame shows its thumbnail, and all the thumbnails come in one small file. If a download fails, it is asked
              for again.
            </p>
          </div>
        </section>

        <section aria-labelledby="without" className="grid gap-x-6 gap-y-6 lg:grid-cols-12">
          <h2 id="without" className="statement lg:col-span-5">
            If the 3D doesn&apos;t load
          </h2>
          <div className="measure space-y-4 lg:col-span-7">
            <p>
              The same works hang on <Link href="/museum#collection">one long wall</Link> made of ordinary HTML, with the
              same captions and links. It is always there, and nobody has to walk anywhere to get my résumé.
            </p>
            <p className="links ui">
              <Link href="/museum">Visit the museum</Link>
              <a href="https://github.com/Sherap24/Website">Read the code</a>
            </p>
          </div>
        </section>
      </div>
    </Shell>
  );
}
