'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { guideStarters, type Note } from '@/content/guide-starters';
import { createSearch } from '@/lib/search';

type Turn = { id: number; question: string; note: Note | null };
type Search = ReturnType<typeof createSearch>;

let loading: Promise<Search> | null = null;
/** The notes are fetched once, the first time someone opens the panel. */
const load = () =>
  (loading ??= fetch('/museum/guide.json')
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    })
    .then((notes: Note[]) => createSearch(notes))
    .catch((e) => {
      loading = null;
      throw e;
    }));

/** Questions for the guide. Answers are looked up in notes from this site, never written on the spot. */
export function Ask({ onClose }: { onClose: () => void }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    load().catch(() => {});
    if (window.matchMedia('(hover: hover)').matches) input.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const last = log.current?.querySelector<HTMLElement>('.guide-ask-turn:last-child');
    if (last && log.current) log.current.scrollTop = last.offsetTop - 8;
  }, [turns]);

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text) return;
    try {
      const search = await load();
      setFailed(false);
      setTurns((before) => {
        const topic = [...before].reverse().find((t) => t.note)?.note?.about;
        return [...before, { id: before.length, question: text, note: search(text, topic)?.note ?? null }];
      });
      if (input.current) input.current.value = '';
    } catch {
      setFailed(true);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(input.current?.value ?? '');
  };

  return (
    <section className="sheet guide-ask on-white" aria-labelledby="ask-title">
      <header className="flex items-start gap-4">
        <div className="face on-pink h-16 w-16">
          <Image src="/museum/guide.webp" alt="" width={1010} height={1259} unoptimized className="ml-[6%] mt-[4%] w-[105%] max-w-none" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 id="ask-title" className="text-2xl leading-tight">
            Ask Asahi&apos;s guide
          </h2>
          <p className="mt-1 text-base leading-snug">Answers come from notes on this site. It isn&apos;t me typing live.</p>
        </div>
        <button type="button" className="text-button ui min-h-[2.75rem]" onClick={onClose}>
          Close
        </button>
      </header>

      <div ref={log} className="guide-ask-log" role="log" aria-live="polite" tabIndex={turns.length ? 0 : -1} aria-label="Answers">
        {turns.length === 0 && (
          <ul className="flex flex-col items-start gap-2.5">
            {guideStarters.map((q) => (
              <li key={q}>
                <button type="button" className="starter ui text-left" onClick={() => ask(q)}>
                  {q}
                </button>
              </li>
            ))}
          </ul>
        )}
        {turns.map(({ id, question, note }) => (
          <div key={id} className="guide-ask-turn">
            <p className="guide-ask-question ui on-pine">{question}</p>
            <div className="guide-ask-answer">
              {note ? (
                <p>{note.answer}</p>
              ) : (
                <p>I don&apos;t have a note on that, and I won&apos;t guess. Asahi can answer it, though.</p>
              )}
              <p className="links ui">
                {note ? (
                  note.links.map((l) =>
                    l.href.startsWith('/') && !l.href.endsWith('.pdf') ? (
                      <Link key={l.href} href={l.href}>
                        {l.label}
                      </Link>
                    ) : (
                      <a key={l.href} href={l.href}>
                        {l.label}
                      </a>
                    ),
                  )
                ) : (
                  <Link href={`/contact?ask=${encodeURIComponent(question)}`}>Send Asahi this question</Link>
                )}
              </p>
            </div>
          </div>
        ))}
      </div>

      {failed && (
        <p role="alert" className="ui text-red">
          I couldn&apos;t fetch my notes. Please try again.
        </p>
      )}
      <form onSubmit={submit} className="flex gap-2">
        <label htmlFor="ask-input" className="sr-only">
          Your question
        </label>
        <input
          ref={input}
          id="ask-input"
          type="text"
          maxLength={300}
          autoComplete="off"
          enterKeyHint="send"
          placeholder="Ask about my work"
          className="min-w-0 flex-1 rounded-full border-2 border-pine bg-white px-5 py-2.5 text-pine placeholder:text-pine/70"
        />
        <button type="submit" className="btn">
          Ask
        </button>
      </form>
    </section>
  );
}
