/** The construction study's two accuracies, set at the width they earned. */
export function TransferGap() {
  return (
    <dl className="grid gap-8 md:grid-cols-12 md:gap-6">
      <div className="md:col-span-7">
        <dd
          className="font-sans text-[clamp(6rem,21vw,19rem)] font-extrabold leading-[0.8] tracking-[-0.055em]"
          style={{ fontStretch: '121%' }}
        >
          94%
        </dd>
        <dt className="lead mt-4 max-w-[26ch]">accuracy on 133 test videos of people the model had never seen</dt>
      </div>
      <div className="md:col-span-5">
        <dd
          className="font-sans text-[clamp(6rem,21vw,19rem)] font-extrabold leading-[0.8] tracking-[-0.03em] text-red"
          style={{ fontStretch: '62%' }}
        >
          20%
        </dd>
        <dt className="lead mt-4 max-w-[26ch]">accuracy on 10 clips I recorded with a smartphone</dt>
      </div>
    </dl>
  );
}
