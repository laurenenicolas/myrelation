import { notFound } from 'next/navigation';

/**
 * Attrape-tout : toute adresse qui ne correspond à aucune page dans la langue
 * courante déclenche notFound(), ce qui affiche app/[locale]/not-found.tsx
 * (notre 404) au lieu de la 404 par défaut de Next. Nécessaire parce que le
 * layout racine vit dans le segment [locale] (voir docs/i18n-plan.md).
 */
export default function CatchAll() {
  notFound();
}
