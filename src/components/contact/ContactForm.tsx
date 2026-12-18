'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useForm, ValidationError } from '@formspree/react';
import { siteData } from '@/content/siteData';
import { CopyEmailButton } from './CopyEmailButton';

const { contact, personal } = siteData;

const fieldClass =
  'w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-primary))] px-4 py-3 text-base text-[rgb(var(--color-text-primary))] placeholder:text-[rgb(var(--color-text-secondary))]/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/60 aria-[invalid=true]:border-engineer transition-colors';

const labelClass = 'mb-1.5 block text-sm font-medium text-[rgb(var(--color-text-primary))]';

const errorClass = 'mt-1.5 block text-sm text-engineer';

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

  if (state.succeeded) {
    return (
      <div className="rounded-xl border border-leadership/30 bg-leadership/10 p-6 text-center" role="status">
        <p className="font-medium text-[rgb(var(--color-text-primary))]">Message sent</p>
        <p className="mt-2 text-sm leading-6 text-[rgb(var(--color-text-secondary))]">{contact.successMessage}</p>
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
  const sendFailed = !invalid && !state.submitting && Boolean(state.errors);

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-5" noValidate>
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
          Subject <span className="font-normal text-[rgb(var(--color-text-secondary))]">(optional)</span>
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

      <div role="alert">
        {(invalid || sendFailed) && (
          <div className="rounded-lg border border-engineer/60 bg-engineer/10 p-4 text-sm leading-6">
            <p className="font-medium">
              {invalid
                ? 'Not sent yet. Please fix the fields marked above.'
                : "Your message didn't send. It's still here, so you can try again."}
            </p>
            <p className="mt-1">
              Or email me at{' '}
              <a href={`mailto:${personal.email}`} className="link-primary break-all">
                {personal.email}
              </a>
            </p>
          </div>
        )}
      </div>
      {sendFailed && <CopyEmailButton />}

      <button type="submit" disabled={state.submitting} className="btn-primary w-full">
        {state.submitting ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}

const labels: Record<Field, string> = { name: 'Name', email: 'Email', message: 'Message' };
