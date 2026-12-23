import Image from 'next/image';

/** Six consecutive recognition steps from the Jutsunami demo, ending with the Rasengan firing. */
export function SignStrip() {
  return (
    <figure>
      <ol className="grid grid-cols-3 gap-1.5 md:grid-cols-6 md:gap-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <li key={n}>
            <Image
              src={`/projects/jutsunami/hold-${n}.jpg`}
              alt={n === 6 ? 'Sixth frame: the Rasengan activates' : `Frame ${n} of holding the Rasengan sign`}
              width={480}
              height={360}
              sizes="(max-width: 768px) 33vw, 16vw"
              className="block w-full"
            />
          </li>
        ))}
      </ol>
      <figcaption className="caption mt-4 max-w-[65ch]">
        From the demo recording: the same sign has to hold for six frames in a row. On the sixth, it fires.
      </figcaption>
    </figure>
  );
}
