'use client';

import { useEffect, useState } from 'react';

/** Copies `text`, and says so. `failed` tells people what to do when the browser refuses. */
export function CopyButton({
  text,
  label,
  copied,
  failed,
  className,
}: {
  text: string;
  label: string;
  copied: string;
  failed: string;
  className: string;
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const timer = window.setTimeout(() => setStatus('idle'), 4000);
    return () => window.clearTimeout(timer);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-2">
      <button type="button" onClick={copy} className={className}>
        {label}
      </button>
      <span role="status">
        {status === 'copied' && copied}
        {status === 'failed' && failed}
      </span>
    </span>
  );
}
