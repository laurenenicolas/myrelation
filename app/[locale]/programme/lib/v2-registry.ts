import type { LevelV2 } from './level-types';
import type { DimensionKey, LevelData, SessionData } from './types';
import type { Locale } from '../../../../lib/i18n';
import communicationNiveau1 from '../content/communication/niveau-1.json';
import communicationNiveau2 from '../content/communication/niveau-2.json';
import communicationNiveau3 from '../content/communication/niveau-3.json';
import communicationNiveau4 from '../content/communication/niveau-4.json';
import communicationNiveau5 from '../content/communication/niveau-5.json';
import communicationNiveau6 from '../content/communication/niveau-6.json';
import communicationNiveau7 from '../content/communication/niveau-7.json';
import communicationNiveau8 from '../content/communication/niveau-8.json';
import communicationNiveau9 from '../content/communication/niveau-9.json';
import communicationNiveau10 from '../content/communication/niveau-10.json';
import attachementNiveau1 from '../content/attachement/niveau-1.json';
import attachementNiveau2 from '../content/attachement/niveau-2.json';
import attachementNiveau3 from '../content/attachement/niveau-3.json';
import attachementNiveau4 from '../content/attachement/niveau-4.json';
import attachementNiveau5 from '../content/attachement/niveau-5.json';
import attachementNiveau6 from '../content/attachement/niveau-6.json';
import attachementNiveau7 from '../content/attachement/niveau-7.json';
import attachementNiveau8 from '../content/attachement/niveau-8.json';
import attachementNiveau9 from '../content/attachement/niveau-9.json';
import attachementNiveau10 from '../content/attachement/niveau-10.json';
import langagesNiveau1 from '../content/langages/niveau-1.json';
import langagesNiveau2 from '../content/langages/niveau-2.json';
import langagesNiveau3 from '../content/langages/niveau-3.json';
import langagesNiveau4 from '../content/langages/niveau-4.json';
import langagesNiveau5 from '../content/langages/niveau-5.json';
import langagesNiveau6 from '../content/langages/niveau-6.json';
import langagesNiveau7 from '../content/langages/niveau-7.json';
import langagesNiveau8 from '../content/langages/niveau-8.json';
import langagesNiveau9 from '../content/langages/niveau-9.json';
import langagesNiveau10 from '../content/langages/niveau-10.json';
import intimiteNiveau1 from '../content/intimite/niveau-1.json';
import intimiteNiveau2 from '../content/intimite/niveau-2.json';
import intimiteNiveau3 from '../content/intimite/niveau-3.json';
import intimiteNiveau4 from '../content/intimite/niveau-4.json';
import intimiteNiveau5 from '../content/intimite/niveau-5.json';
import intimiteNiveau6 from '../content/intimite/niveau-6.json';
import intimiteNiveau7 from '../content/intimite/niveau-7.json';
import intimiteNiveau8 from '../content/intimite/niveau-8.json';
import intimiteNiveau9 from '../content/intimite/niveau-9.json';
import intimiteNiveau10 from '../content/intimite/niveau-10.json';
import conflitsNiveau1 from '../content/conflits/niveau-1.json';
import conflitsNiveau2 from '../content/conflits/niveau-2.json';
import conflitsNiveau3 from '../content/conflits/niveau-3.json';
import conflitsNiveau4 from '../content/conflits/niveau-4.json';
import conflitsNiveau5 from '../content/conflits/niveau-5.json';
import conflitsNiveau6 from '../content/conflits/niveau-6.json';
import conflitsNiveau7 from '../content/conflits/niveau-7.json';
import conflitsNiveau8 from '../content/conflits/niveau-8.json';
import conflitsNiveau9 from '../content/conflits/niveau-9.json';
import conflitsNiveau10 from '../content/conflits/niveau-10.json';
import confianceNiveau1 from '../content/confiance/niveau-1.json';
import confianceNiveau2 from '../content/confiance/niveau-2.json';
import confianceNiveau3 from '../content/confiance/niveau-3.json';
import confianceNiveau4 from '../content/confiance/niveau-4.json';
import confianceNiveau5 from '../content/confiance/niveau-5.json';
import confianceNiveau6 from '../content/confiance/niveau-6.json';
import confianceNiveau7 from '../content/confiance/niveau-7.json';
import confianceNiveau8 from '../content/confiance/niveau-8.json';
import confianceNiveau9 from '../content/confiance/niveau-9.json';
import confianceNiveau10 from '../content/confiance/niveau-10.json';
import projetCommunNiveau1 from '../content/projet-commun/niveau-1.json';
import projetCommunNiveau2 from '../content/projet-commun/niveau-2.json';
import projetCommunNiveau3 from '../content/projet-commun/niveau-3.json';
import projetCommunNiveau4 from '../content/projet-commun/niveau-4.json';
import projetCommunNiveau5 from '../content/projet-commun/niveau-5.json';
import projetCommunNiveau6 from '../content/projet-commun/niveau-6.json';
import projetCommunNiveau7 from '../content/projet-commun/niveau-7.json';
import projetCommunNiveau8 from '../content/projet-commun/niveau-8.json';
import projetCommunNiveau9 from '../content/projet-commun/niveau-9.json';
import projetCommunNiveau10 from '../content/projet-commun/niveau-10.json';

/**
 * Registre des niveaux disponibles au format v2 (contenu JSON) : la seule
 * source de contenu du programme (7 dimensions × 10 niveaux).
 *
 * La page session monte SessionPlayerV2 (moteur générique) pour tout
 * niveau présent ici ; un id absent renvoie une 404.
 * Pour ajouter un niveau : déposer le JSON dans content/<dimension>/
 * et l'enregistrer dans cette map. Rien d'autre à coder.
 */
const V2_LEVELS: Partial<Record<DimensionKey, Record<number, LevelV2>>> = {
  communication: {
    1: communicationNiveau1 as unknown as LevelV2,
    2: communicationNiveau2 as unknown as LevelV2,
    3: communicationNiveau3 as unknown as LevelV2,
    4: communicationNiveau4 as unknown as LevelV2,
    5: communicationNiveau5 as unknown as LevelV2,
    6: communicationNiveau6 as unknown as LevelV2,
    7: communicationNiveau7 as unknown as LevelV2,
    8: communicationNiveau8 as unknown as LevelV2,
    9: communicationNiveau9 as unknown as LevelV2,
    10: communicationNiveau10 as unknown as LevelV2,
  },
  attachement_securite: {
    1: attachementNiveau1 as unknown as LevelV2,
    2: attachementNiveau2 as unknown as LevelV2,
    3: attachementNiveau3 as unknown as LevelV2,
    4: attachementNiveau4 as unknown as LevelV2,
    5: attachementNiveau5 as unknown as LevelV2,
    6: attachementNiveau6 as unknown as LevelV2,
    7: attachementNiveau7 as unknown as LevelV2,
    8: attachementNiveau8 as unknown as LevelV2,
    9: attachementNiveau9 as unknown as LevelV2,
    10: attachementNiveau10 as unknown as LevelV2,
  },
  langages_amour: {
    1: langagesNiveau1 as unknown as LevelV2,
    2: langagesNiveau2 as unknown as LevelV2,
    3: langagesNiveau3 as unknown as LevelV2,
    4: langagesNiveau4 as unknown as LevelV2,
    5: langagesNiveau5 as unknown as LevelV2,
    6: langagesNiveau6 as unknown as LevelV2,
    7: langagesNiveau7 as unknown as LevelV2,
    8: langagesNiveau8 as unknown as LevelV2,
    9: langagesNiveau9 as unknown as LevelV2,
    10: langagesNiveau10 as unknown as LevelV2,
  },
  intimite_desir: {
    1: intimiteNiveau1 as unknown as LevelV2,
    2: intimiteNiveau2 as unknown as LevelV2,
    3: intimiteNiveau3 as unknown as LevelV2,
    4: intimiteNiveau4 as unknown as LevelV2,
    5: intimiteNiveau5 as unknown as LevelV2,
    6: intimiteNiveau6 as unknown as LevelV2,
    7: intimiteNiveau7 as unknown as LevelV2,
    8: intimiteNiveau8 as unknown as LevelV2,
    9: intimiteNiveau9 as unknown as LevelV2,
    10: intimiteNiveau10 as unknown as LevelV2,
  },
  gestion_conflits: {
    1: conflitsNiveau1 as unknown as LevelV2,
    2: conflitsNiveau2 as unknown as LevelV2,
    3: conflitsNiveau3 as unknown as LevelV2,
    4: conflitsNiveau4 as unknown as LevelV2,
    5: conflitsNiveau5 as unknown as LevelV2,
    6: conflitsNiveau6 as unknown as LevelV2,
    7: conflitsNiveau7 as unknown as LevelV2,
    8: conflitsNiveau8 as unknown as LevelV2,
    9: conflitsNiveau9 as unknown as LevelV2,
    10: conflitsNiveau10 as unknown as LevelV2,
  },
  confiance: {
    1: confianceNiveau1 as unknown as LevelV2,
    2: confianceNiveau2 as unknown as LevelV2,
    3: confianceNiveau3 as unknown as LevelV2,
    4: confianceNiveau4 as unknown as LevelV2,
    5: confianceNiveau5 as unknown as LevelV2,
    6: confianceNiveau6 as unknown as LevelV2,
    7: confianceNiveau7 as unknown as LevelV2,
    8: confianceNiveau8 as unknown as LevelV2,
    9: confianceNiveau9 as unknown as LevelV2,
    10: confianceNiveau10 as unknown as LevelV2,
  },
  projet_commun: {
    1: projetCommunNiveau1 as unknown as LevelV2,
    2: projetCommunNiveau2 as unknown as LevelV2,
    3: projetCommunNiveau3 as unknown as LevelV2,
    4: projetCommunNiveau4 as unknown as LevelV2,
    5: projetCommunNiveau5 as unknown as LevelV2,
    6: projetCommunNiveau6 as unknown as LevelV2,
    7: projetCommunNiveau7 as unknown as LevelV2,
    8: projetCommunNiveau8 as unknown as LevelV2,
    9: projetCommunNiveau9 as unknown as LevelV2,
    10: projetCommunNiveau10 as unknown as LevelV2,
  },
};

/**
 * Registre des niveaux traduits en anglais (content/en/<dimension>/), rempli
 * au fur et à mesure de la traduction (phase 5 du plan i18n). Un niveau
 * absent ici est servi en français : la progression est commune aux deux
 * langues (mêmes identifiants), seul le texte change.
 */
const V2_LEVELS_EN: Partial<Record<DimensionKey, Record<number, LevelV2>>> = {};

export function getLevelV2(dim: DimensionKey, niveau: number, locale: Locale = 'fr'): LevelV2 | null {
  if (locale === 'en') {
    const en = V2_LEVELS_EN[dim]?.[niveau];
    if (en) return en;
  }
  return V2_LEVELS[dim]?.[niveau] ?? null;
}

/** Vrai si le niveau existe dans la langue demandée (sans repli). */
export function hasLevelIn(dim: DimensionKey, niveau: number, locale: Locale): boolean {
  const reg = locale === 'en' ? V2_LEVELS_EN : V2_LEVELS;
  return Boolean(reg[dim]?.[niveau]);
}

/**
 * Résout un sessionId legacy ("1.3") vers le niveau v2 et le numéro de
 * session (1-6, 6 = quiz). Renvoie null si ce niveau n'est pas en v2.
 */
export function resolveV2Session(
  dim: DimensionKey,
  sessionId: string,
  locale: Locale = 'fr',
): { level: LevelV2; sessionNumero: number } | null {
  const m = sessionId.match(/^(\d+)\.(\d+)$/);
  if (!m) return null;
  const niveau = Number(m[1]);
  const numero = Number(m[2]);
  const level = getLevelV2(dim, niveau, locale);
  if (!level) return null;
  if (numero < 1 || numero > 6) return null;
  return { level, sessionNumero: numero };
}

const QUIZ_STR = {
  fr: {
    title: (n: number) => `quiz de validation du niveau ${n}`,
    intro: (seuil: number) => `10 questions, ${seuil} bonnes réponses pour valider le niveau.`,
  },
  en: {
    title: (n: number) => `level ${n} validation quiz`,
    intro: (seuil: number) => `10 questions, ${seuil} correct answers to pass the level.`,
  },
};

/**
 * Adaptateur : produit un LevelData léger pour les vues de synthèse
 * (AccueilView, parcours, apprentissages) à partir d'un niveau v2.
 * Les `cards` restent vides (champ hérité du type) : le contenu réel
 * est joué par SessionPlayerV2 directement depuis le JSON.
 * `phase` et `palier` sont des clés (valeurs françaises historiques) :
 * l'affichage passe par phaseLabel() / palierLabel() de lib/program.
 */
export function levelDataFromV2(level: LevelV2, locale: Locale = 'fr'): LevelData {
  const q = QUIZ_STR[locale] ?? QUIZ_STR.fr;
  const sessions: SessionData[] = level.sessions.map((s) => ({
    id: `${level.niveau}.${s.numero}`,
    kind: 'learn' as const,
    title: s.titre,
    // Affiché dans le hero de l'accueil : le titre de la fiche du jour.
    intro: s.fiche.titre,
    cards: [],
    memo: {
      tag: s.memo.id,
      title: '',
      e: '',
      a: '',
      p: '',
      texte: s.memo.texte,
    },
  }));

  sessions.push({
    id: `${level.niveau}.6`,
    kind: 'quiz',
    title: q.title(level.niveau),
    intro: q.intro(level.quiz.seuil),
    cards: [],
  });

  return {
    n: level.niveau,
    title: level.titre,
    phase:
      level.phase === 'comprendre'
        ? 'Comprendre'
        : level.phase === 'pratiquer'
        ? 'Pratiquer'
        : 'Co-créer',
    palier: level.niveau <= 5 ? 'Fondations' : 'Maîtrise',
    ready: true,
    recap: level.sessions.map((s) => s.fiche.titre),
    sessions,
  };
}
