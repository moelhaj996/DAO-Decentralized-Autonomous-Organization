import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DAO Governance Platform',
  description: 'Decentralized Autonomous Organization with token-based governance',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">
        {children}
      </body>
    </html>
  );
}