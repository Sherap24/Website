import Image from 'next/image';
import Link from 'next/link';
import { Doodle } from '@/components/site/Doodle';
import { Shell } from '@/components/site/Shell';
import { pageMetadata } from '@/content/pageMetadata';
import { siteData } from '@/content/siteData';

const { about, personal } = siteData;

export const metadata = pageMetadata({
  title: 'About',
  description: about.description,
  path: '/about',
});

function Photo({
  photo,
  width,
  height,
  sizes,
}: {
  photo: { src: string; alt: string; caption: string };
  width: number;
  height: number;
  sizes: string;
}) {
  return (
    <figure>
      <Image
        src={photo.src}
        alt={photo.alt}
        width={width}
        height={height}
        sizes={sizes}
        className="picture block h-auto w-full"
      />
      <figcaption className="caption mt-3">{photo.caption}</figcaption>
    </figure>
  );
}

export default function AboutPage() {
  return (
    <Shell current="/about">
      <div className="wrap pb-20 pt-10 md:pb-28 md:pt-16">
        <h1 className="wide max-w-[17ch] text-[clamp(2.2rem,6.4vw,5.9rem)]">{about.title}</h1>

        <div className="mt-12 grid gap-x-6 gap-y-8 md:mt-20 md:grid-cols-12">
          <div className="idea self-start max-md:w-[70%] md:col-span-4">
            <Doodle of="bulb" />
            <Image
              src={personal.headshot}
              alt="Asahi Lama Sherpa in a dark suit and tie"
              width={1152}
              height={1630}
              preload
              sizes="(max-width: 768px) 70vw, 32vw"
              className="picture block h-auto w-full"
            />
          </div>
          <div className="measure space-y-5 md:col-span-7 md:col-start-6">
            <p className="lead">{about.bio[0]}</p>
            {about.bio.slice(1).map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="links ui">
              <Link href="/museum">Walk through my museum</Link>
              <a href={personal.resumePath}>Résumé (PDF)</a>
            </p>
            <section aria-labelledby="now" className="pt-6">
              <h2 id="now" className="text-2xl">
                What I&apos;m working on now
              </h2>
              <ul className="prose-list mt-3">
                {about.currentFocus.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <section aria-labelledby="experience" className="mt-20 md:mt-28">
          <h2 id="experience" className="wide size-section">
            Where I&apos;ve worked
          </h2>
          <ol className="mt-8">
            {about.experience.map((e) => (
              <li key={e.role} className="grid gap-x-6 gap-y-2 border-t-2 border-pine py-6 md:grid-cols-12">
                <div className="md:col-span-5">
                  <h3 className="text-2xl leading-tight">{e.role}</h3>
                  <p className="ui mt-1">
                    {e.place}
                    <span className="block !font-normal">{e.dates}</span>
                  </p>
                </div>
                <p className="measure md:col-span-6 md:col-start-7">
                  {e.did}
                  {e.link && (
                    <>
                      {' '}
                      <Link href={e.link.href} aria-label={`${e.link.label}: ${e.role}`}>
                        {e.link.label}
                      </Link>
                    </>
                  )}
                </p>
              </li>
            ))}
          </ol>
          <h3 className="statement mt-12 md:mt-16">What I work with</h3>
          <dl className="mt-6 grid gap-x-6 gap-y-6 md:grid-cols-2">
            {about.skills.map((s) => (
              <div key={s.area}>
                <dt className="ui !text-xl !font-bold">{s.area}</dt>
                <dd className="mt-1 max-w-[48ch]">{s.tools}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="results" className="mt-20 md:mt-28">
          <h2 id="results" className="wide size-section">
            Scoreboard
          </h2>
          <table className="mt-8 w-full border-collapse text-left">
            <caption className="sr-only">Competition results</caption>
            <tbody>
              {about.results.map((r) => (
                <tr key={r.what} className="border-t-2 border-pine align-baseline max-md:block max-md:py-4">
                  <th scope="row" className="py-1 pr-6 font-normal max-md:block md:w-[27%] md:py-5">
                    {r.what}
                  </th>
                  <td className="pr-6 font-sans text-[clamp(1.6rem,2.9vw,2.6rem)] font-extrabold leading-none tracking-[-0.03em] max-md:block md:w-[32%] md:py-5">
                    {r.result}
                  </td>
                  <td className="max-md:mt-2 max-md:block md:py-5">{r.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section aria-labelledby="moments" className="mt-20 md:mt-28">
          <h2 id="moments" className="wide size-section">
            Moments I remember
          </h2>
          <div className="mt-8 grid gap-x-6 gap-y-10 md:grid-cols-2 md:gap-x-16">
            {about.moments.map((m) => (
              <div key={m.title}>
                <h3 className="text-2xl leading-tight">{m.title}</h3>
                <p className="mt-3">{m.text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-20 grid items-start gap-x-6 gap-y-10 md:mt-28 md:grid-cols-12">
          <div className="md:col-span-8">
            <Photo photo={about.photos.debate} width={1024} height={880} sizes="(max-width: 768px) 100vw, 66vw" />
          </div>
          <div className="w-3/4 md:col-span-4 md:w-full">
            <Photo photo={about.photos.lunch} width={653} height={795} sizes="(max-width: 768px) 75vw, 33vw" />
          </div>
        </div>
      </div>
    </Shell>
  );
}
