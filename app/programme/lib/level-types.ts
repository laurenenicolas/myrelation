/**
 * Types du moteur de niveau v2 — schéma générique pour les 420 sessions.
 *
 * Un niveau = 1 fichier JSON dans content/<dimension>/niveau-<n>.json.
 * Le lecteur (SessionPlayerV2) joue n'importe quel niveau à partir de ce
 * schéma : interdiction de coder des pages sur mesure par session.
 *
 * Conventions de personnalisation (héritées du moteur existant accord.ts) :
 *   - «p»                    → prénom du ou de la partenaire
 *   - ⟨forme fém|forme masc⟩ → accord selon le genre de la personne
 * Ces marqueurs restent TELS QUELS dans le JSON (verbatim du markdown
 * source) et sont résolus au rendu par genderize().
 *
 * Chaque exercice/question garde son identifiant stable du markdown
 * (COM.1.S1.E3, COM.1.Q4…) : c'est la clé de stockage des réponses,
 * indispensable pour les auto-positionnements réutilisés dans les
 * niveaux ultérieurs.
 */

/* ---------------------------------------------------------------------------
 * Exercices
 * -------------------------------------------------------------------------*/

/**
 * Rappel d'une donnée stockée ("l'app te le remontre") : `exerciceId`
 * est la clé dans exerciseAnswers (réponse d'exercice ou saisie libre).
 * `repli` s'affiche si la donnée est absente (repli gracieux).
 */
export type RappelStockage = {
  exerciceId: string;
  etiquette: string;
  repli?: string;
};

export type ExoBase = {
  /** Identifiant stable du markdown (ex : COM.1.S1.E1) */
  id: string;
  /** Petit scénario de mise en situation affiché avant la question */
  contexte?: string;
  /** Surcharge du bandeau d'étape (ex : "Vérification de ta prédiction") */
  kicker?: string;
  /** Donnée stockée remontrée au-dessus de l'énoncé (composant prédiction) */
  rappelStockage?: RappelStockage;
};

export type ExoQcm = ExoBase & {
  type: 'qcm';
  question: string;
  options: string[];
  /** Index de la bonne réponse dans options */
  bonneReponse: number;
  feedback?: string;
};

export type ExoVraiFaux = ExoBase & {
  type: 'vrai_faux';
  affirmation: string;
  bonneReponse: boolean;
  feedback?: string;
};

export type ExoQcmMulti = ExoBase & {
  type: 'qcm_multi';
  question: string;
  options: string[];
  /** Indices des bonnes réponses (plusieurs) */
  bonnesReponses: number[];
  feedback?: string;
};

export type ExoTri = ExoBase & {
  type: 'tri';
  consigne: string;
  /**
   * Libellés de catégories : 2 en général, 3 possibles (ex COM.2.S3.E1
   * "ouverte, fermée ou déguisée"). Le rendu s'adapte au nombre.
   */
  categories: string[];
  items: { texte: string; categorie: number }[];
  feedback?: string;
};

export type ExoAssociation = ExoBase & {
  type: 'association';
  consigne: string;
  gauche: string[];
  droite: string[];
  /** Couples d'indices [indexGauche, indexDroite] */
  paires: number[][];
  feedback?: string;
};

export type ExoRemiseEnOrdre = ExoBase & {
  type: 'remise_en_ordre';
  consigne: string;
  items: string[];
  /** Indices des items dans le bon ordre */
  ordreCorrect: number[];
  feedback?: string;
};

export type ExoAutoPositionnement = ExoBase & {
  type: 'auto_positionnement';
  question: string;
  options: string[];
  /** Un feedback par option (même longueur que options)… */
  feedbacksParOption?: string[];
  /** …OU un feedback commun à toutes les options */
  feedbackCommun?: string;
  /**
   * Option "Autre" facultative, pour les questions de ressenti où la
   * personne peut ne se retrouver dans aucune proposition. Stockée
   * sous la valeur 'autre'. Sans feedback dédié, feedbackCommun s'applique.
   */
  autre?: { label: string; feedback?: string };
  /** Toujours true : la réponse est stockée durablement sous l'id stable */
  stocke: true;
};

export type Exercice =
  | ExoQcm
  | ExoVraiFaux
  | ExoQcmMulti
  | ExoTri
  | ExoAssociation
  | ExoRemiseEnOrdre
  | ExoAutoPositionnement;

/* ---------------------------------------------------------------------------
 * Session, quiz, niveau
 * -------------------------------------------------------------------------*/

export type FicheCours = {
  titre: string;
  /**
   * Version condensée de la fiche (2-4 phrases), affichée par défaut.
   * Le contenu complet reste accessible via "En savoir plus".
   * Si absent, le contenu complet est affiché directement.
   */
  resume?: string;
  /** Paragraphes séparés par \n\n */
  contenu: string;
  /**
   * Ligne de source de la fiche. Absente à partir d'ATT.6 (règle
   * éditoriale : aucun nom d'auteur dans le contenu utilisateur,
   * références regroupées dans LevelV2.sources). Jamais affichée.
   */
  source?: string;
};

export type MemoV2 = {
  /** Identifiant stable (ex : COM.1.F1) */
  id: string;
  texte: string;
};

export type ActionDuJour = {
  declencheur: string;
  action: string;
  variante: string;
  /**
   * Libellé du bloc variante. "Variante à deux" par défaut ;
   * certains niveaux proposent une "Variante solo" (rituel praticable
   * sans la participation du ou de la partenaire).
   */
  varianteLabel?: string;
  /**
   * Rappel d'une réponse stockée, affiché dans l'action ("l'app te le
   * remontre") : l'app retrouve l'exercice par son identifiant stable
   * et affiche l'option choisie (ou le texte libre). Repli gracieux.
   */
  rappelStockage?: RappelStockage;
  /**
   * Saisie libre courte, stockée durablement sous `id` dans
   * exerciseAnswers (composant prédiction : formulée en fin de niveau,
   * vérifiée en ouverture du suivant). Optionnelle, jamais bloquante.
   */
  saisie?: { id: string; etiquette: string; placeholder?: string };
  /**
   * Seconde variante éventuelle (ex : les actions-artefacts proposent
   * une "Variante à deux" ET une "Variante solo" complète).
   */
  varianteBis?: string;
  varianteBisLabel?: string;
};

export type SessionV2 = {
  numero: number; // 1..5
  titre: string;
  /**
   * Titre du bloc de rappel. "Rappel express" par défaut ;
   * la toute première session d'une dimension utilise "Point de départ".
   */
  rappelsTitre?: string;
  rappels: Exercice[];
  fiche: FicheCours;
  exercices: Exercice[];
  memo: MemoV2;
  action: ActionDuJour;
  /**
   * Composant "À demain" : 1 ligne de teasing affichée sur l'écran de
   * fin de session, pour créer le rendez-vous du lendemain.
   */
  aDemain?: string;
};

/** Question de quiz : mêmes types que les exercices (qcm / vrai_faux). */
export type QuizQuestion = ExoQcm | ExoVraiFaux;

export type QuizV2 = {
  seuil: number; // 7
  questions: QuizQuestion[];
  messageValidation: string;
  messageEchec: string;
};

/**
 * Écran de fin de dimension — déclenché à la validation du quiz du
 * niveau 10. Composant standard répliqué pour les 7 dimensions : seul
 * le contenu ci-dessous change (sceau, titre décerné, stats, pont).
 * Le copy commun (titre "Dimension complétée.", collection des sceaux,
 * recommandation par score) vit dans FinDimensionScreen.
 */
export type FinDimensionSpec = {
  type: 'fin_dimension';
  /** Sous-titre de l'écran (ex : "10 niveaux. 60 sessions. Une langue commune.") */
  sousTitre: string;
  /** Nom de la dimension tel qu'écrit sur le diplôme (ex : "Communication et écoute") */
  dimensionTitre: string;
  /** Titre décerné, accordé via ⟨fém|masc⟩ (ex : "⟨Experte|Expert⟩ en…") */
  titreDiplome: string;
  /** Ligne de stats du diplôme (ex : "60 sessions · 10 quiz validés · 1 langue commune") */
  statsDiplome: string;
  /** Pont anti-churn : l'écran ne se termine jamais sur une fin */
  pont: { texte: string; derniereLigne: string };
};

export type LevelV2 = {
  /** Ex : COM.1 */
  id: string;
  dimension: string; // clé DimensionKey
  niveau: number;
  titre: string;
  phase: 'comprendre' | 'pratiquer' | 'co-creer';
  sessions: SessionV2[];
  quiz: QuizV2;
  /**
   * Références complètes du niveau (rubrique "Sources et références"
   * du markdown source). Destinées à la future page sources de l'app,
   * jamais affichées dans les sessions.
   */
  sources?: string[];
  /** Section spéciale éventuelle (écran de fin de dimension au niveau 10) */
  special: FinDimensionSpec | null;
};

/** Renvoie la spécification d'écran de fin si le niveau en porte une. */
export function finDimensionOf(level: LevelV2): FinDimensionSpec | null {
  const s = level.special;
  return s && s.type === 'fin_dimension' ? s : null;
}
