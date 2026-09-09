import type { Metadata } from 'next';
import { ProgrammeClient } from './ProgrammeClient';
import { ProgrammeSeoContent } from './ProgrammeSeoContent';

const TITLE = 'Programme couple : 7 dimensions, 10 niveaux';
const DESCRIPTION =
  'Une session guidée de 8 minutes par jour, choisie selon ton profil et tes scores. Leçons, exercices à deux, quiz et niveaux, dimension par dimension.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/programme' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/programme' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

/**
 * Page /programme. L'accueil du programme est un composant client
 * (ProgrammeClient) ; ce wrapper serveur porte les métadonnées SEO et le
 * contenu rendu côté serveur (ProgrammeSeoContent), affiché aux visiteurs
 * qui n'ont pas encore de profil.
 */
export default function ProgrammePage() {
  return (
    <ProgrammeClient>
      <ProgrammeSeoContent />
    </ProgrammeClient>
  );
}
