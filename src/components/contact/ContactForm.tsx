'use client';

import { useForm, ValidationError } from '@formspree/react';
import { siteData } from '@/content/siteData';

const { contact } = siteData;

const fieldClass =
  'w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-primary))] px-4 py-3 text-sm text-[rgb(var(--color-text-primary))] placeholder:text-[rgb(var(--color-text-secondary))]/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-colors';

const labelClass =
  'mb-1.5 block text-sm font-medium text-[rgb(var(--color-text-primary))]';

const errorClass = 'mt-1.5 block text-sm text-engineer';

export function ContactForm() {
  const [state, handleSubmit] = useForm(contact.formId);

  if (state.succeeded) {
    return (
      <div
        className="rounded-xl border border-leadership/30 bg-leadership/10 p-6 text-center"
        role="status"
      >
        <p className="font-medium text-[rgb(var(--color-text-primary))]">
          Message sent
        </p>
        <p className="mt-2 text-sm leading-6 text-[rgb(var(--color-text-secondary))]">
          {contact.successMessage}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Honeypot — hidden from users, catches bots */}
      <input type="text" name="_gotcha" className="hidden" tabIndex={-1} autoComplete="off" />

      <div>
        <label htmlFor="contact-name" className={labelClass}>
          Name
        </label>
        <input
          id="contact-name"
          type="text"
          name="name"
          required
          autoComplete="name"
          className={fieldClass}
          placeholder="Your name"
        />
        <ValidationError prefix="Name" field="name" errors={state.errors} className={errorClass} />
      </div>

      <div>
        <label htmlFor="contact-email" className={labelClass}>
          Email
        </label>
        <input
          id="contact-email"
          type="email"
          name="email"
          required
          autoComplete="email"
          className={fieldClass}
          placeholder="you@company.com"
        />
        <ValidationError prefix="Email" field="email" errors={state.errors} className={errorClass} />
      </div>

      <div>
        <label htmlFor="contact-subject" className={labelClass}>
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          name="_subject"
          required
          className={fieldClass}
          placeholder="Project idea, collaboration, dad joke submission, etc."
        />
        <ValidationError
          prefix="Subject"
          field="_subject"
          errors={state.errors}
          className={errorClass}
        />
      </div>

      <div>
        <label htmlFor="contact-message" className={labelClass}>
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          className={`${fieldClass} resize-y min-h-[120px]`}
          placeholder="What would you like to talk about?"
        />
        <ValidationError
          prefix="Message"
          field="message"
          errors={state.errors}
          className={errorClass}
        />
      </div>

      <ValidationError errors={state.errors} className={errorClass} />

      <button
        type="submit"
        disabled={state.submitting}
        className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        {state.submitting ? 'Sending…' : 'Send Message'}
      </button>
    </form>
  );
}
