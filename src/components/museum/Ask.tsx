'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { guideStarters, type Note } from '@/content/guide-starters';
import { createSearch } from '@/lib/search';

type Turn = { id: number; question: string; note: Note | null; written?: boolean; near: string[] };
type Reply = Omit<Turn, 'id' | 'question'>;
type Search = ReturnType<typeof createSearch>;

let loading: Promise<Search> | null = null;
/** The guide's second way of answering: the notes themselves, searched by their words. Used when the server can't. */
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

async function answer(question: string, about?: string): Promise<Reply> {
  try {
    const r = await fetch('/api/guide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, about }),
      signal: AbortSignal.timeout(14_000),
    });
    if (r.ok) return await r.json();
  } catch {
    // Answer from the notes instead
  }
  const search = await load();
  return { note: search(question, about)?.note ?? null, near: [] };
}

const asQuestion = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}${/^(tell|explain)/i.test(text) ? '' : '?'}`.replace(/\bi\b/g, 'I');

/** Questions for the guide. Answers come from notes about Asahi's work, found by what the question means. */
export function Ask({ onClose }: { onClose: () => void }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [failed, setFailed] = useState(false);
  const [waiting, setWaiting] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(hover: hover)').matches) input.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const last = log.current?.querySelector<HTMLElement>('.guide-ask-turn:last-child');
    if (last && log.current) log.current.scrollTop = last.offsetTop - 8;
  }, [turns, waiting]);

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || waiting) return;
    setFailed(false);
    setWaiting(text);
    if (input.current) input.current.value = '';
    try {
      const reply = await answer(text, turns.findLast((t) => t.note)?.note?.about);
      // Small talk has a few versions, so it doesn't repeat itself
      const said = turns.filter((t) => t.note?.id === reply.note?.id).length;
      const lines = reply.note ? [reply.note.answer, ...(reply.note.more ?? [])] : [];
      const note = reply.note && { ...reply.note, answer: lines[said % lines.length] };
      setTurns((before) => [...before, { ...reply, note, id: before.length, question: text }]);
    } catch {
      setFailed(true);
      if (input.current) input.current.value = text;
    }
    setWaiting(null);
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
          <p className="mt-1 text-base leading-snug">Answers come from notes about my work. It isn&apos;t me typing live.</p>
        </div>
        <button type="button" className="text-button ui min-h-[2.75rem]" onClick={onClose}>
          Close
        </button>
      </header>

      <div ref={log} className="guide-ask-log" role="log" aria-live="polite" tabIndex={turns.length ? 0 : -1} aria-label="Answers">
        {turns.length === 0 && !waiting && (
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
        {turns.map(({ id, question, note, written, near }) => (
          <div key={id} className="guide-ask-turn">
            <p className="guide-ask-question ui on-pine">{question}</p>
            <div className="guide-ask-answer">
              {note ? (
                <p>{note.answer}</p>
              ) : (
                <p>I don&apos;t have a note on that, and I won&apos;t guess. Asahi can answer it, though.</p>
              )}
              {written && <p className="caption mt-2">An AI wrote this from my notes. The links have the original.</p>}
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
              {near.length > 0 && (
                <>
                  <p className="ui mt-3">{note ? 'Or did you mean:' : 'Closest things I know:'}</p>
                  <ul className="mt-2 flex flex-col items-start gap-2">
                    {near.map((q) => (
                      <li key={q}>
                        <button type="button" className="starter ui text-left" onClick={() => ask(q)}>
                          {asQuestion(q)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        ))}
        {waiting && (
          <div className="guide-ask-turn">
            <p className="guide-ask-question ui on-pine">{waiting}</p>
            <p className="guide-ask-answer">Let me look that up…</p>
          </div>
        )}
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
        <button type="submit" className="btn" aria-disabled={Boolean(waiting)}>
          Ask
        </button>
      </form>
    </section>
  );
}
