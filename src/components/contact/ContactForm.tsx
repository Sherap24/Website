'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useForm, ValidationError } from '@formspree/react';
import { siteData } from '@/content/siteData';
import { Doodle } from '@/components/site/Doodle';
import { CopyEmailButton } from './CopyEmailButton';

const { contact, personal } = siteData;

const fieldClass =
  'w-full rounded-xl border-2 border-pine bg-white px-4 py-3 text-pine placeholder:text-pine/70 focus:outline focus:outline-[3px] focus:outline-offset-2 focus:outline-pine aria-[invalid=true]:border-red';

const labelClass = 'ui mb-1.5 block';

const errorClass = 'ui mt-2 block rounded-xl bg-white px-4 py-2 text-red';

const REQUIRED = ['message', 'name', 'email'] as const;
type Field = (typeof REQUIRED)[number];
type FieldErrors = Partial<Record<Field, string>>;

function validate(data: FormData): FieldErrors {
  const value = (field: Field) => String(data.get(field) ?? '').trim();
  const errors: FieldErrors = {};
  if (!value('name')) errors.name = 'Please add your name.';
  if (!value('email')) errors.email = 'Please add your email so I can reply.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email')))
    errors.email = 'That email looks incomplete. Use the form name@example.com.';
  if (!value('message')) errors.message = 'Please write a message.';
  return errors;
}

export function ContactForm() {
  const [state, submit] = useForm(contact.formId);
  const [errors, setErrors] = useState<FieldErrors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const outcomeRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const [starter, setStarter] = useState(-1);
  const failed = !state.submitting && Boolean(state.errors);

  // The submit button is gone or no longer the point, so move focus to what happened.
  useEffect(() => {
    if (state.succeeded || failed) outcomeRef.current?.focus();
  }, [state.succeeded, failed]);

  // The museum guide sends questions it can't answer here, as ?ask=
  useEffect(() => {
    const ask = new URLSearchParams(window.location.search).get('ask');
    if (ask && messageRef.current && !messageRef.current.value) messageRef.current.value = ask.slice(0, 500);
  }, []);

  /** Swaps the opening line, unless someone has already written their own. */
  const start = (index: number) => {
    const box = messageRef.current;
    if (!box) return;
    const untouched = !box.value.trim() || contact.starters.some((s) => s.text.trim() === box.value.trim());
    if (untouched) box.value = contact.starters[index].text;
    setStarter(index);
    setErrors((current) => ({ ...current, message: undefined }));
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
  };

  if (state.succeeded) {
    return (
      <div className="sent focus:outline-none" role="status" ref={outcomeRef} tabIndex={-1}>
        <Doodle of="bird" className="mb-6 w-48" />
        <p className="statement">Message sent</p>
        <p className="mt-3">{contact.successMessage}</p>
      </div>
    );
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state.submitting) return;

    const data = new FormData(event.currentTarget);
    const found = validate(data);
    setErrors(found);
    const firstInvalid = REQUIRED.find((field) => found[field]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    await submit(data);
  };

  const fieldProps = (field: Field) => ({
    id: `contact-${field}`,
    name: field,
    required: true,
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': `contact-${field}-error`,
    onChange: () => errors[field] && setErrors((current) => ({ ...current, [field]: undefined })),
  });

  const fieldError = (field: Field) => (
    <div id={`contact-${field}-error`}>
      {errors[field] ? (
        <p className={errorClass}>{errors[field]}</p>
      ) : (
        <ValidationError prefix={labels[field]} field={field} errors={state.errors} className={errorClass} />
      )}
    </div>
  );

  const invalid = REQUIRED.some((field) => errors[field]);
  const sendFailed = !invalid && failed;

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      method="POST"
      action={`https://formspree.io/f/${contact.formId}`}
      className="space-y-5"
      noValidate
    >
      {starter >= 0 && <input type="hidden" name="_subject" value={contact.starters[starter].subject} />}
      {/* Honeypot: hidden from users, catches bots */}
      <input type="text" name="_gotcha" className="hidden" tabIndex={-1} autoComplete="off" />

      <div>
        <p id="starters" className={labelClass}>
          What brings you here?
        </p>
        <div role="group" aria-labelledby="starters" className="ui flex flex-wrap gap-2.5">
          {contact.starters.map((s, i) => (
            <button key={s.label} type="button" className="starter" aria-pressed={i === starter} onClick={() => start(i)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className={labelClass}>
          Your message
        </label>
        <textarea
          {...fieldProps('message')}
          ref={messageRef}
          rows={5}
          className={`${fieldClass} min-h-[120px] resize-y`}
          placeholder="One line is plenty."
        />
        {fieldError('message')}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={labelClass}>
            Your name
          </label>
          <input {...fieldProps('name')} type="text" autoComplete="name" className={fieldClass} />
          {fieldError('name')}
        </div>
        <div>
          <label htmlFor="contact-email" className={labelClass}>
            Your email
          </label>
          <input
            {...fieldProps('email')}
            type="email"
            autoComplete="email"
            className={fieldClass}
            placeholder="name@example.com"
          />
          {fieldError('email')}
        </div>
      </div>

      <div role="alert" ref={outcomeRef} tabIndex={-1}>
        {(invalid || sendFailed) && (
          <div className="rounded-xl border-2 border-red bg-white p-4">
            <p className="ui text-red">
              {invalid
                ? 'Not sent yet. Please fix the fields marked above.'
                : "Your message didn't send. It's still here, so you can try again."}
            </p>
            <p className="mt-1">
              Or email me at{' '}
              <a href={`mailto:${personal.email}`} className="break-all">
                {personal.email}
              </a>
            </p>
          </div>
        )}
      </div>
      {sendFailed && <CopyEmailButton className="text-button ui" />}

      <button type="submit" disabled={state.submitting} className="btn w-full">
        {state.submitting ? 'Sending…' : 'Send it to Asahi'}
      </button>
    </form>
  );
}

const labels: Record<Field, string> = { name: 'Name', email: 'Email', message: 'Message' };
