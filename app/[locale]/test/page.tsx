import type { Metadata } from 'next';
import JsonLd from '../../../components/JsonLd';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import { TestClient } from './TestClient';
import { TestSeoContent } from './TestSeoContent';

const TITLE = 'Test de couple en ligne à faire à deux (15 min)';
const DESCRIPTION =
  "Tester son couple en ligne, fondé sur la recherche, pas un calcul de pourcentage : 7 dimensions, attachement, 24 portraits. À deux, seul·e ou à distance.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/test' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/test' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

/**
 * Page /test. Le questionnaire adaptatif est un composant client
 * (TestClient) ; ce wrapper serveur porte les métadonnées SEO et le contenu
 * rendu côté serveur (TestSeoContent), affiché tant que le test n'a pas démarré.
 */
export default function TestPage() {
  return (
    <div id="top" data-clarity-mask="true">
      <TestClient>
        <TestSeoContent />
      </TestClient>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Le test de couple', path: '/test' }])} />
    </div>
  );
}
