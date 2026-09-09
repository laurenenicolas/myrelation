import type { Metadata } from 'next';

// Page testeur : jamais indexée.
export const metadata: Metadata = {
  title: 'Mode testeur',
  robots: { index: false, follow: false },
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
