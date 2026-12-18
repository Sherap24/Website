'use client';

import { useEffect, useState } from 'react';
import { siteData } from '@/content/siteData';

const { email } = siteData.personal;

export function CopyEmailButton({ className = 'btn-secondary' }: { className?: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const timer = window.setTimeout(() => setStatus('idle'), 4000);
    return () => window.clearTimeout(timer);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-2">
      <button type="button" onClick={copy} className={className}>
        Copy email
      </button>
      <span role="status" className="text-sm text-[rgb(var(--color-text-primary))]">
        {status === 'copied' && 'Email copied'}
        {status === 'failed' && `Couldn't copy. The address is ${email}`}
      </span>
    </span>
  );
}
