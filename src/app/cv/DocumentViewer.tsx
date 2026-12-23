'use client';

import { useState } from 'react';

export type CvDocument = {
  id: string;
  label: string;
  href: string;
  filename: string;
  pages: string;
};

/** Loads a PDF in the page only when someone asks for it. */
export function DocumentViewer({ documents }: { documents: CvDocument[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = documents.find((d) => d.id === openId);

  return (
    <section aria-labelledby="preview">
      <h2 id="preview" className="text-xl">
        Read the PDFs here
      </h2>
      <div className="mt-4 flex flex-wrap gap-3">
        {documents.map((d) => (
          <button
            key={d.id}
            type="button"
            aria-expanded={d.id === openId}
            onClick={() => setOpenId((current) => (current === d.id ? null : d.id))}
            className="btn"
          >
            {d.id === openId ? 'Close' : 'Preview'} {d.label}
          </button>
        ))}
      </div>
      {open && (
        <div className="mt-6">
          <iframe
            key={open.id}
            src={`${open.href}#view=FitH`}
            title={`${open.label} preview`}
            className="block h-[80vh] min-h-[32rem] w-full border-2 border-pine bg-white"
          />
          <p className="mt-3">
            Not showing on your phone? <a href={open.href}>Open the {open.label} PDF</a> instead.
          </p>
        </div>
      )}
    </section>
  );
}
