/**
 * Article de blog (/blog/<slug>). Contenu en blocs typés plutôt qu'en MDX :
 * aucune dépendance à installer, même rendu maîtrisé que les pages dimension.
 * Le gras inline s'écrit **comme ça** dans les textes.
 */

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'quote'; text: string; source?: string }
  /** Encadré « Exercice à faire ce soir » */
  | { type: 'exercise'; title: string; text: string; steps: string[]; note?: string }
  /** Appel vers le test, formulé sur la dimension */
  | { type: 'cta'; text: string; href?: string; label?: string };

export type BlogPost = {
  slug: string;
  /** Balise title (sans le suffixe « · MyLoveLab »), < 50 caractères */
  metaTitle: string;
  /** Meta description, < 155 caractères */
  metaDescription: string;
  h1: string;
  /** Chapô : 2-3 phrases qui répondent directement à la question */
  lead: string;
  /** Slug de la page dimension la plus proche ; chaîne vide pour un article transversal (test, prix, comparatif…) */
  dimension: string;
  /** Slugs de 2 autres articles à lier */
  related: string[];
  /** Requête principale visée (usage interne, jamais affichée) */
  keyword: string;
  published: string;
  updated: string;
  readingMinutes: number;
  blocks: Block[];
  faq: { q: string; a: string }[];
  references: string[];
};
