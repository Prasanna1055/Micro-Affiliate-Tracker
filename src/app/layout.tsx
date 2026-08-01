import './globals.css';
import React from 'react';
import { AuthProvider } from '../context/AuthContext';

export const metadata = {
  title: 'Micro-Affiliate Tracker | Self-Hosted Affiliate Platform',
  description: 'Lightweight, self-hosted affiliate tracking system for local e-commerce stores.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
