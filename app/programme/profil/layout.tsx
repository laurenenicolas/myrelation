import type { Metadata } from 'next';

// Espace personnel rendu côté client : pas de contenu à indexer.
export const metadata: Metadata = {
  title: 'Mon profil',
  robots: { index: false, follow: false },
};

export default function ProfilLayout({ children }: { children: React.ReactNode }) {
  return children;
}
