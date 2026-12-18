'use client';

import { useRef, useState } from 'react';
import { Arrow } from '@/components/Arrow';

export type CvDocument = {
  id: string;
  label: string;
  short: string;
  href: string;
  filename: string;
  pages: string;
  blurb: string;
};

const muted = 'text-[rgb(var(--color-text-secondary))]';

function triggerDownload(href: string, filename: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function DocumentViewer({ documents }: { documents: CvDocument[] }) {
  const [selectedId, setSelectedId] = useState(documents[0].id);
  const viewerRef = useRef<HTMLDivElement>(null);
  const selected = documents.find((d) => d.id === selectedId) ?? documents[0];

  const preview = (id: string) => {
    setSelectedId(id);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    viewerRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const downloadAll = () => {
    documents.forEach((d, i) => window.setTimeout(() => triggerDownload(d.href, d.filename), i * 400));
  };

  return (
    <>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {documents.map((d, i) => (
          <li key={d.id} className="card flex flex-col p-5">
            <p className="font-display text-xl">{d.label}</p>
            <p className={`text-sm ${muted}`}>{d.pages} · PDF</p>
            <p className={`mt-2 flex-1 text-sm leading-6 ${muted}`}>{d.blurb}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a href={d.href} download={d.filename} className={i === 0 ? 'btn-primary' : 'btn-secondary'}>
                Download <Arrow dir="down" />
              </a>
              <button type="button" onClick={() => preview(d.id)} className="link-primary text-sm font-medium">
                Preview
              </button>
              <a
                href={d.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-primary text-sm font-medium"
              >
                Open in new tab <Arrow dir="out" />
              </a>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-4">
        <button type="button" onClick={downloadAll} className="btn-secondary">
          Download both PDFs <Arrow dir="down" />
        </button>
      </div>

      <div ref={viewerRef} className="mt-10 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl">PDF preview</h2>
            <p className={`text-sm ${muted}`}>Switch documents below, then download the one you need.</p>
          </div>
          <div role="group" aria-label="Choose a document to preview" className="inline-flex rounded-lg border border-[rgb(var(--color-border))] p-1">
            {documents.map((d) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={d.id === selectedId}
                onClick={() => setSelectedId(d.id)}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  d.id === selectedId ? 'bg-accent text-ink' : `${muted} hover:text-accent`
                }`}
              >
                {d.short}
              </button>
            ))}
          </div>
        </div>

        <div className="card mt-4 overflow-hidden p-0">
          <iframe
            key={selected.id}
            src={`${selected.href}#view=FitH`}
            title={`${selected.label} preview`}
            className="block h-[80vh] min-h-[520px] w-full bg-white"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgb(var(--color-border))] p-4">
            <p className={`text-sm ${muted}`}>
              Preview not showing on your phone? Use Open or Download instead.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={selected.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-primary text-sm font-medium"
              >
                Open {selected.short} <Arrow dir="out" />
              </a>
              <a href={selected.href} download={selected.filename} className="btn-primary">
                Download {selected.short} <Arrow dir="down" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
