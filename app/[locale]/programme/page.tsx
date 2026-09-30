import type { Metadata } from 'next';
import JsonLd from '../../../components/JsonLd';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import { ProgrammeClient } from './ProgrammeClient';
import { ProgrammeSeoContent } from './ProgrammeSeoContent';

const TITLE = 'Améliorer son couple : le programme guidé';
const DESCRIPTION =
  'Renforcer et améliorer son couple au quotidien : une session guidée de 8 minutes par jour, exercices à deux, 7 dimensions, 10 niveaux. Seul·e ou à deux.';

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
    <>
      <ProgrammeClient>
        <ProgrammeSeoContent />
      </ProgrammeClient>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Le programme', path: '/programme' }])} />
    </>
  );
}
