import type { Metadata } from 'next';
import { TestClient } from './TestClient';

const TITLE = 'Test de compatibilité couple en 15 minutes';
const DESCRIPTION =
  "Passe le test MyLoveLab : communication, attachement, langages de l'amour, conflits, intimité, confiance, projet commun. Résultat immédiat et confidentiel.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/test' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/test' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

/**
 * Page /test. Le questionnaire adaptatif est un composant client
 * (TestClient) ; ce wrapper serveur porte les métadonnées SEO.
 */
export default function TestPage() {
  return <TestClient />;
}
