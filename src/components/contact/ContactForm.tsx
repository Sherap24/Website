'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useForm, ValidationError } from '@formspree/react';
import { siteData } from '@/content/siteData';
import { CopyEmailButton } from './CopyEmailButton';

const { contact, personal } = siteData;

const fieldClass =
  'w-full rounded-none border-2 border-pine bg-white px-4 py-3 text-pine placeholder:text-pine/70 focus:outline focus:outline-[3px] focus:outline-offset-2 focus:outline-pine aria-[invalid=true]:border-red';

const labelClass = 'ui mb-1.5 block';

const errorClass = 'ui block bg-white px-4 py-2 text-red';

const REQUIRED = ['name', 'email', 'message'] as const;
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
  const failed = !state.submitting && Boolean(state.errors);

  // The submit button is gone or no longer the point, so move focus to what happened.
  useEffect(() => {
    if (state.succeeded || failed) outcomeRef.current?.focus();
  }, [state.succeeded, failed]);

  if (state.succeeded) {
    return (
      <div className="on-pine p-6 md:p-8" role="status" ref={outcomeRef} tabIndex={-1}>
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

    if (!String(data.get('_subject') ?? '').trim()) data.delete('_subject');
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
      {/* Honeypot: hidden from users, catches bots */}
      <input type="text" name="_gotcha" className="hidden" tabIndex={-1} autoComplete="off" />

      <div>
        <label htmlFor="contact-name" className={labelClass}>
          Name
        </label>
        <input {...fieldProps('name')} type="text" autoComplete="name" className={fieldClass} />
        {fieldError('name')}
      </div>

      <div>
        <label htmlFor="contact-email" className={labelClass}>
          Email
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

      <div>
        <label htmlFor="contact-subject" className={labelClass}>
          Subject <span className="font-normal">(optional)</span>
        </label>
        <input
          id="contact-subject"
          type="text"
          name="_subject"
          className={fieldClass}
          placeholder="A project, an idea, a dad joke"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className={labelClass}>
          Message
        </label>
        <textarea {...fieldProps('message')} rows={5} className={`${fieldClass} min-h-[120px] resize-y`} />
        {fieldError('message')}
      </div>

      <div role="alert" ref={outcomeRef} tabIndex={-1}>
        {(invalid || sendFailed) && (
          <div className="border-2 border-red bg-white p-4">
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
        {state.submitting ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}

const labels: Record<Field, string> = { name: 'Name', email: 'Email', message: 'Message' };
