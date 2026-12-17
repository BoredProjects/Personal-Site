// app/layout.tsx
import './globals.css'; // your global CSS file
import type { ReactNode } from 'react';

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
      <body>{children}</body>
    </html>
  );
}
