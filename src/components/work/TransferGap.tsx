const figure = 'order-first font-sans text-[clamp(6rem,21vw,19rem)] font-extrabold leading-[0.8]';
const label = 'lead mt-5 max-w-[30ch]';

/** The construction study's two accuracies, set at the width they earned. */
export function TransferGap() {
  return (
    <dl className="grid gap-8 md:grid-cols-12 md:gap-6">
      <div className="flex flex-col md:col-span-7">
        <dt className={label}>accuracy on 133 test videos of people the model had never seen</dt>
        <dd className={`${figure} tracking-[-0.055em]`} style={{ fontStretch: '121%' }}>
          94%
        </dd>
      </div>
      <div className="flex flex-col md:col-span-5">
        <dt className={label}>accuracy on 10 clips I recorded with a smartphone</dt>
        <dd className={`${figure} tracking-[-0.03em] text-red`} style={{ fontStretch: '62%' }}>
          20%
        </dd>
      </div>
    </dl>
  );
}
