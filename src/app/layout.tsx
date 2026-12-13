import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display  } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { siteData } from '@/content/siteData';

const inter = Inter({ subsets: ['latin'], display: 'swap' });
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const SITE_URL = 'https://www.asahilamasherpa.com';
const TITLE = 'Asahi Lama Sherpa — CS & Mathematics | ML Research & Engineering';
const DESCRIPTION =
  'Computer Science and Mathematics student at Mississippi State University working across machine learning, computer vision, biosignals, and scientific data. Research posters, project case studies, and CV.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: `%s | ${siteData.personal.name}`,
  },
  description: DESCRIPTION,
  keywords: [
    'Asahi Lama Sherpa',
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
  themeColor: '#0b0f1a',
  colorScheme: 'dark',
};

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: siteData.personal.name,
  url: SITE_URL,
  email: `mailto:${siteData.personal.email}`,
  jobTitle: 'Undergraduate researcher and engineer',
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Mississippi State University' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Mississippi State University' },
  knowsAbout: ['Machine learning', 'Computer vision', 'Biosignal analysis', 'Probabilistic modeling', 'Scientific data analysis'],
  sameAs: [siteData.personal.github, siteData.personal.linkedin],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} ${playfair.variable}`}>
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="night"
          forcedTheme="night"
          themes={['night']}
          enableSystem={false}
          storageKey="portfolio-theme"
        >
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
          />
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main id="main-content" tabIndex={-1} className="flex-grow focus:outline-none">
              {children}
            </main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
