import Image from 'next/image';

const FRAMES = [1, 2, 3, 4, 5, 6];

/** Six consecutive recognition steps from the Jutsunami demo, ending with the Rasengan firing. */
export function SignStrip() {
  return (
    <figure>
      <ol className="grid grid-cols-3 gap-x-1.5 gap-y-5 md:grid-cols-6 md:gap-x-3">
        {FRAMES.map((n) => (
          <li key={n}>
            <span
              aria-hidden
              className="mb-2 block font-sans text-[clamp(2.5rem,5vw,4.5rem)] font-extrabold leading-[0.85]"
              style={{ fontStretch: `${62 + ((n - 1) / 5) * 63}%` }}
            >
              {n}
            </span>
            <Image
              src={`/projects/jutsunami/seal-${n}.jpg`}
              alt={n === 6 ? 'Sixth frame: the Rasengan activates' : `Frame ${n} of holding the Rasengan sign`}
              width={310}
              height={362}
              sizes="(max-width: 768px) 33vw, 16vw"
              className="block aspect-[31/33] w-full object-cover object-top"
            />
          </li>
        ))}
      </ol>
      <figcaption className="caption mt-4 max-w-[75ch]">
        From the demo recording: the same sign has to hold for six frames in a row. On the sixth, it fires.
      </figcaption>
    </figure>
  );
}
