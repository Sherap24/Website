import type { Metadata } from 'next';
import { Inter, Playfair_Display  } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { siteData } from '@/content/siteData';

const inter = Inter({ subsets: ['latin'] });
const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: {
    default: `${siteData.personal.name} - ML Engineer`,
    template: `%s | ${siteData.personal.name}`,
  },
  description: siteData.personal.tagline,
  keywords: ['ML Engineer', 'Machine Learning', 'AI', 'Software Engineer', 'Portfolio'],
  authors: [{ name: siteData.personal.name }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: siteData.personal.name,
    title: `${siteData.personal.name} - ML Engineer`,
    description: siteData.personal.tagline,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteData.personal.name} - ML Engineer`,
    description: siteData.personal.tagline,
  },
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
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow">{children}</main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
