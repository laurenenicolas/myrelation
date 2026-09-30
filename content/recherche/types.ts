import type { Block } from '../blog/types';
import type { Locale } from '../../lib/i18n';

/**
 * Page « auteur » de la section /recherche : un chercheur, une chercheuse,
 * un duo ou un outil de mesure (échelle) dont MyLoveLab s'inspire.
 * Même moteur de blocs que le blog (components/blog/Blocks.tsx), gras **inline**.
 */

export type Pillar = 'communication' | 'attachement' | 'desir' | 'langages' | 'soutien' | 'methode';

export const PILLAR_LABELS: Record<Pillar, string> = {
  communication: 'Communication et conflits',
  attachement: 'Attachement',
  desir: 'Désir et intimité',
  langages: 'Langages d’amour',
  soutien: 'Confiance et soutien',
  methode: 'Méthode et données',
};

/** Libellés des piliers par langue (le français est PILLAR_LABELS). */
export const PILLAR_LABELS_BY_LOCALE: Record<Locale, Record<Pillar, string>> = {
  fr: PILLAR_LABELS,
  en: {
    communication: 'Communication and conflict',
    attachement: 'Attachment',
    desir: 'Desire and intimacy',
    langages: 'Love languages',
    soutien: 'Trust and support',
    methode: 'Method and data',
  },
};

/** Clé de dimension du programme dont on reprend les couleurs pour chaque pilier. */
export const PILLAR_DIMENSION_KEY: Record<Pillar, string | null> = {
  communication: 'communication',
  attachement: 'attachement_securite',
  desir: 'intimite_desir',
  langages: 'langages_amour',
  soutien: 'confiance',
  methode: null,
};

export type Work = {
  title: string;
  year: number;
  kind: 'livre' | 'article' | 'chapitre' | 'echelle';
  /** Titre de la traduction française, s'il existe */
  fr?: string;
  /** Une phrase : pourquoi lire ça */
  note?: string;
};

export type AuthorPage = {
  /** URL : /recherche/<slug> */
  slug: string;
  /** Nom affiché, ex « John Gottman » ou « Cindy Hazan et Phillip Shaver » */
  name: string;
  /** Une ligne : qui c'est, ex « Psychologue américain, cofondateur du Gottman Institute » */
  role: string;
  /** Années, ex « né en 1942 » ou « 1907-1990 » ; chaîne vide si non pertinent (échelle) */
  years: string;
  pillar: Pillar;
  /** 3-4 idées clés, 2-5 mots chacune, affichées en chips sous le titre */
  keyIdeas: string[];
  /** Balise title (sans le suffixe « · MyLoveLab »), < 60 caractères */
  metaTitle: string;
  /** Meta description, < 155 caractères */
  metaDescription: string;
  h1: string;
  /** Chapô : 2-3 phrases, pourquoi cet auteur compte pour un couple */
  lead: string;
  /** Slugs des pages dimension (content/dimensions) où ce travail est utilisé */
  dimensions: string[];
  /** Comment MyLoveLab s'en sert, 1-2 phrases (encadré en tête de page) */
  usedFor: string;
  /** Slugs d'autres pages auteur liées (2-4) */
  related: string[];
  /** Slugs d'articles de blog liés (0-3) */
  posts: string[];
  /** Requête principale visée (usage interne, jamais affichée) */
  keyword: string;
  published: string;
  updated: string;
  readingMinutes: number;
  blocks: Block[];
  faq: { q: string; a: string }[];
  /** Œuvres principales, affichées dans « À lire » */
  works: Work[];
  /** Références au format auteur, année, titre, revue ou éditeur */
  references: string[];
};
