import Image from 'next/image';
import { Doodle } from '@/components/site/Doodle';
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
    <Shell current="/contact" compactFooter>
      <div className="wrap pb-20 md:pb-28">
        <div className="page-header">
          <h1 className="wide size-title">{contact.title}</h1>
          <Doodle of="bird" />
        </div>
        <div className="grid gap-x-6 gap-y-14 md:grid-cols-12">
          <div className="letter on-pink self-start md:order-2 md:col-span-7">
            <ContactForm />
          </div>
          <div className="md:order-1 md:col-span-5 md:pr-8">
            <p className="lead">{contact.subtitle}</p>
            <div className="mt-8 flex items-center gap-5">
              <div className="face on-pink h-24 w-24">
                <Image src="/museum/guide.webp" alt="" width={1010} height={1259} sizes="8rem" className="ml-[6%] mt-[4%] w-[105%] max-w-none" />
              </div>
              <p className="ui !text-xl !font-bold">{contact.responseNote}</p>
            </div>
            {contact.bookingUrl && (
              <p className="mt-6">
                <a href={contact.bookingUrl} className="btn">
                  Book 15 minutes
                </a>
              </p>
            )}
            <p className="mt-6">{personal.relocation}</p>
            <p className="mt-8">Rather use your own inbox?</p>
            <p className="ui break-words !text-xl !font-bold">
              <a href={`mailto:${personal.email}`}>{personal.email}</a>
            </p>
            <div className="ui">
              <CopyEmailButton className="text-button min-h-[2.75rem]" />
            </div>
            <p className="links ui mt-2">
              <a href={personal.resumePath}>Résumé (PDF)</a>
              <a href={personal.linkedin}>LinkedIn</a>
              <a href={personal.github}>GitHub</a>
            </p>
            <div className="mt-8">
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
        </div>
      </div>
    </Shell>
  );
}
