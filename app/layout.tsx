// app/layout.tsx
import './globals.css'; // your global CSS file
import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';

// Umami Cloud website ID. Set it in Railway's variables; tracking is off when it's missing.
const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

const SITE_URL = 'https://deans-p-site.up.railway.app';
const TITLE = 'Dean Ramirez | ERP Technical Consultant';
const DESCRIPTION =
  'ERP technical consultant focused on data conversion, integrations, and reporting. Projects, experience, and resume.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  // Link previews; the image comes from app/opengraph-image.tsx
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/',
    siteName: 'Dean Ramirez',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

// Makes phones lay the page out at device width instead of zoomed-out desktop width
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Aleo&display=swap" rel="stylesheet"/>
      </head>
      <body>
        {children}
        {UMAMI_WEBSITE_ID && (
          <Script
            // Loaded through this site (see next.config.ts) so ad blockers let it through
            src="/_rs/script.js"
            data-host-url="/_rs"
            data-website-id={UMAMI_WEBSITE_ID}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
