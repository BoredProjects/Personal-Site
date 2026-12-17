// app/layout.tsx
import './globals.css'; // your global CSS file
import type { ReactNode } from 'react';
import Script from 'next/script';

// Umami Cloud website ID. Set it in Railway's variables; tracking is off when it's missing.
const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

export const metadata = {
  title: 'Dean Ramirez | Portfolio',
  description: 'Portfolio of Dean Ramirez: data analytics and full-stack web projects.',
};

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
