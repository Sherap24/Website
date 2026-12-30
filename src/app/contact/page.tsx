import { Playbook } from '@/components/site/Playbook';
import { Shell } from '@/components/site/Shell';
import { ContactForm } from '@/components/contact/ContactForm';
import { CopyButton } from '@/components/contact/CopyButton';
import { CopyEmailButton } from '@/components/contact/CopyEmailButton';
import { pageMetadata } from '@/content/pageMetadata';
import { siteData } from '@/content/siteData';

const { contact, personal } = siteData;

export const metadata = pageMetadata({
  title: 'Contact',
  description: contact.subtitle,
  path: '/contact',
});

export default function ContactPage() {
  return (
    <Shell ground="pink" current="/contact" compactFooter>
      <div className="on-pink">
        <div className="wrap pb-20 md:pb-28">
          <div className="page-header">
            <h1 className="wide size-title">{contact.title}</h1>
            <Playbook play="pitch" />
          </div>
          <div className="grid gap-x-6 gap-y-12 md:grid-cols-12">
            <div className="md:col-span-5 md:pr-8">
              <p className="lead">{contact.subtitle}</p>
              <p className="mt-5">{contact.responseNote}</p>
              {contact.bookingUrl && (
                <p className="mt-6">
                  <a href={contact.bookingUrl} className="btn">
                    Book 15 minutes
                  </a>
                </p>
              )}
              <p className="ui mt-8 break-words !text-xl !font-bold">
                <a href={`mailto:${personal.email}`}>{personal.email}</a>
              </p>
              <div className="ui">
                <CopyEmailButton className="text-button min-h-[2.75rem]" />
              </div>
              <p className="links ui mt-4">
                <a href={personal.resumePath}>Résumé (PDF)</a>
                <a href={personal.linkedin}>LinkedIn</a>
                <a href={personal.github}>GitHub</a>
              </p>
              <div className="mt-10">
                <p>Want your own AI assistant to look me over first? Give it this.</p>
                <div className="ui">
                  <CopyButton
                    text={contact.assistantPrompt}
                    label="Copy a prompt for your assistant"
                    copied="Prompt copied"
                    failed="Couldn't copy. Point it at asahilamasherpa.com/llms.txt"
                    className="text-button min-h-[2.75rem]"
                  />
                </div>
              </div>
            </div>
            <div className="md:col-span-6 md:col-start-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
