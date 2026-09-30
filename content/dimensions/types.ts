import type { DimensionKey } from '../../app/[locale]/programme/lib/types';

/**
 * Page pilier publique d'une dimension (/dimensions/<slug>).
 * Synthèse rédigée à partir des 10 niveaux du programme : le détail
 * (fiches, exercices, quiz) reste dans le produit.
 */
export type DimensionPage = {
  slug: string;
  /** Clé de la dimension dans le programme (couleurs via dimensionsMeta) */
  key: DimensionKey;
  /** Nom complet, ex. « Communication et écoute » */
  name: string;
  /** Nom court pour les liens, ex. « Communication » */
  shortName: string;
  /** Balise title (sans le suffixe « · MyLoveLab »), < 50 caractères */
  metaTitle: string;
  /** Meta description, < 155 caractères */
  metaDescription: string;
  h1: string;
  /** Chapô sous le h1 */
  lead: string;
  /** « Ce que recouvre cette dimension », paragraphes */
  intro: string[];
  /** « Les signes que ça coince », 6 à 8 situations concrètes */
  signs: string[];
  /** « Ce que dit la recherche », paragraphes citant auteurs et travaux */
  research: string[];
  /** Références complètes (auteur, titre, année) */
  references: string[];
  /** « Comment MyLoveLab la mesure », paragraphes */
  measure: string[];
  programme: {
    intro: string;
    /** Les 10 niveaux, une ligne chacun */
    levels: { n: number; title: string; line: string }[];
    /** Un exercice en exemple, tiré d'un niveau */
    exercise: { level: number; title: string; text: string; steps: string[]; note?: string };
  };
  faq: { q: string; a: string }[];
  /** Slugs de 2 autres dimensions à lier */
  related: string[];
  /** Date de dernière mise à jour (ISO) */
  updated: string;
};
