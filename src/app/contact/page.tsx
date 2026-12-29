import { Shell } from '@/components/site/Shell';
import { ContactForm } from '@/components/contact/ContactForm';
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
        <div className="wrap pb-20 pt-10 md:pb-28 md:pt-16">
          <h1 className="wide size-title">{contact.title}</h1>
          <div className="mt-10 grid gap-x-6 gap-y-12 md:mt-16 md:grid-cols-12">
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
