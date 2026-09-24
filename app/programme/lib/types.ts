/**
 * Types du moteur de session post-abonnement MyLoveLab.
 * Inspirés directement de la maquette de référence (myrelation_webapp 5.html).
 *
 * Une session = liste de cartes typées (cards). Le moteur joue les cartes
 * en séquence, avec un comportement type Duolingo pour les QCM ratés en
 * mode learn (rejoués en révision en fin de session).
 */

export type DimensionKey =
  | 'communication'
  | 'gestion_conflits'
  | 'intimite_desir'
  | 'attachement_securite'
  | 'projet_commun'
  | 'langages_amour'
  | 'confiance';

export type PedagogicalPhase = 'Comprendre' | 'Pratiquer' | 'Co-créer';
export type Direction = 'Améliorer' | 'Consolider' | 'Devenir experte';

export type CardKind =
  | 'capsule'
  | 'qcm'
  | 'select'
  | 'multi'
  | 'text'
  | 'slider'
  | 'commit';

/** Base partagée par toutes les cartes. */
export type CardBase = {
  type: CardKind;
  kicker?: string; // ex "Apprendre", "Reconnaître", "Analyser", "S'observer", "S'engager"
};

export type CapsuleCard = CardBase & {
  type: 'capsule';
  html: string; // contient des balises simples, b, ul, li, br
};

export type QcmCard = CardBase & {
  type: 'qcm';
  prompt: string;
  scenario?: string;
  opts: string[];
  answer: string;
  note?: string;
  score?: number; // 1 si c'est une carte de quiz qui compte au score
};

export type SelectCard = CardBase & {
  type: 'select';
  q: string;
  scenario?: string;
  opts: string[];
  note?: string;
};

export type MultiCard = CardBase & {
  type: 'multi';
  q: string;
  opts: string[];
  note?: string;
};

export type TextCard = CardBase & {
  type: 'text';
  q: string;
  placeholder?: string;
  starters?: string[];
};

export type SliderCard = CardBase & {
  type: 'slider';
  q: string;
  note?: string;
};

export type CommitCard = CardBase & {
  type: 'commit';
  q: string;
  scenario?: string;
  label: string;
};

export type Card =
  | CapsuleCard
  | QcmCard
  | SelectCard
  | MultiCard
  | TextCard
  | SliderCard
  | CommitCard;

export type SessionMemo = {
  tag: string;
  title: string;
  /** L'essentiel */
  e: string;
  /** L'astuce */
  a: string;
  /** Le piège */
  p: string;
  /**
   * Format v2 : mémo en texte unique verbatim (contenu markdown).
   * Si présent, l'affichage utilise ce texte et ignore title/e/a/p.
   */
  texte?: string;
};

export type SessionData = {
  id: string;
  kind: 'learn' | 'quiz';
  title: string;
  intro: string;
  action?: string; // l'action du jour, affichée à la fin
  cards: Card[];
  closing?: string;
  memo?: SessionMemo;
};

export type LevelData = {
  n: number;
  title: string;
  phase: PedagogicalPhase;
  palier?: string;
  ready: boolean;
  recap?: string[];
  sessions?: SessionData[];
};

export type DimensionData = {
  key: DimensionKey;
  label: string;
  shortLabel: string;
  cssVar: string; // ex 'var(--d-communication)'
  color: string;  // pastel principal (identité visuelle, dot, fill)
  deep: string;   // deep tone (texte contrasté sur fond clair)
  niveaux: LevelData[];
};

/** Profil utilisateur, persisté en localStorage. */
export type UserProfile = {
  firstName: string; // prénom de l'utilisateur
  gender: 'f' | 'm';
  partnerName: string; // prénom du partenaire, inséré dans «p»
  /**
   * Photo de profil facultative : image carrée réduite (JPEG, 256 px max)
   * encodée en data URL. Elle ne quitte jamais l'appareil (localStorage).
   */
  photo?: string | null;
};

/** Réponse à une carte. */
export type CardAnswer =
  | { type: 'qcm'; pick: string; correct: boolean }
  | { type: 'select'; pick: string }
  | { type: 'multi'; picks: string[] }
  | { type: 'text'; value: string }
  | { type: 'slider'; value: number }
  | { type: 'commit'; committed: boolean }
  | { type: 'capsule' };

export type SessionState = {
  sessionId: string;
  startedAt: number;
  cursor: number;
  answers: CardAnswer[];
  toReview: number[]; // indices de cartes à rejouer (qcm ratés en learn)
  reviewing: boolean;
  finished: boolean;
};
