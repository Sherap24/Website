import type { Metadata, Viewport } from 'next';
import { Archivo, STIX_Two_Text } from 'next/font/google';
import './globals.css';
import { RasenganEasterEgg } from '@/components/fx/RasenganEasterEgg';
import { siteData } from '@/content/siteData';

/** The width axis is used throughout: wider type means a bigger share or a stronger result. */
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });
const stix = STIX_Two_Text({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-stix',
  display: 'swap',
});

const SITE_URL = 'https://www.asahilamasherpa.com';
const TITLE = `${siteData.personal.name} | ${siteData.personal.role}`;
const DESCRIPTION =
  'Computer science and math student at Mississippi State who builds and tests machine learning systems: football forecasting, basketball shot tracking, a webcam gesture demo and three research posters.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: `%s | ${siteData.personal.name}`,
  },
  description: DESCRIPTION,
  keywords: [
    'Asahi Lama Sherpa',
    'machine learning engineer',
    'full-stack engineer',
    'machine learning',
    'computer vision',
    'undergraduate research',
    'biosignals',
    'computer science',
    'mathematics',
    'Mississippi State University',
    'portfolio',
  ],
  authors: [{ name: siteData.personal.name, url: SITE_URL }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: siteData.personal.name,
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#f4b6cd',
  colorScheme: 'light',
};

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: siteData.personal.name,
  url: SITE_URL,
  email: `mailto:${siteData.personal.email}`,
  jobTitle: siteData.personal.role,
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Mississippi State University' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Mississippi State University' },
  knowsAbout: [
    'Machine learning',
    'Computer vision',
    'Biosignal analysis',
    'Probabilistic modeling',
    'Scientific data analysis',
  ],
  sameAs: [siteData.personal.github, siteData.personal.linkedin],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${archivo.variable} ${stix.variable}`}>
        <a href="#main-content" className="skip-link ui">
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        {children}
        <RasenganEasterEgg />
      </body>
    </html>
  );
}
