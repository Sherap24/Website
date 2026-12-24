'use client';

import { useEffect, useRef, useState } from 'react';
import { siteData } from '@/content/siteData';

const { personal } = siteData;

const DOCUMENTS = [
  {
    id: 'resume',
    label: 'Résumé',
    note: 'One page',
    href: personal.resumePath,
    filename: 'Asahi-Lama-Sherpa-Resume.pdf',
  },
  {
    id: 'cv',
    label: 'Academic CV',
    note: 'Two pages, for research',
    href: personal.academicCvPath,
    filename: 'Asahi-Lama-Sherpa-CV.pdf',
  },
];

type Doc = (typeof DOCUMENTS)[number];

/** Preview and download buttons for both PDFs. A PDF loads only when someone asks to see it. */
export function Documents() {
  const [open, setOpen] = useState<Doc | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  return (
    <>
      <ul className="flex flex-wrap gap-x-14 gap-y-7">
        {DOCUMENTS.map((d) => (
          <li key={d.id}>
            <p className="ui !font-bold">{d.label}</p>
            <p>{d.note}</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
              <button type="button" className="btn" onClick={() => setOpen(d)}>
                Preview<span className="sr-only"> {d.label}</span>
              </button>
              <a href={d.href} download={d.filename} className="ui inline-flex min-h-[2.75rem] items-center">
                Download<span className="sr-only"> {d.label}</span>
              </a>
            </p>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={open ? `${open.label} preview` : undefined}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="document-dialog on-white"
      >
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 md:px-6">
              <p className="ui !font-bold">{open.label}</p>
              <p className="links ui">
                <a href={open.href} target="_blank" rel="noopener">
                  Open in a new tab
                </a>
                <button type="button" className="text-button" onClick={() => dialog.current?.close()}>
                  Close
                </button>
              </p>
            </div>
            <iframe src={`${open.href}#view=FitH`} title={`${open.label} PDF`} className="w-full flex-1 bg-white" />
          </div>
        )}
      </dialog>
    </>
  );
}
