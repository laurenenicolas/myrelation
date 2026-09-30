import type { Metadata } from 'next';

// Espace personnel rendu côté client : pas de contenu à indexer.
export const metadata: Metadata = {
  title: 'Mon programme',
  robots: { index: false, follow: false },
};

export default function ParcoursLayout({ children }: { children: React.ReactNode }) {
  return children;
}
