import type { Metadata } from 'next';

// Espace personnel rendu côté client : pas de contenu à indexer.
export const metadata: Metadata = {
  title: 'Tes apprentissages',
  robots: { index: false, follow: false },
};

export default function ApprentissagesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
