/**
 * Module « Jeux de couple » : types partagés par le contenu (content/jeux/*.json),
 * le registre des jeux, le tirage des cartes et les composants.
 *
 * Un jeu se joue à deux sur un seul téléphone, dans la même pièce, sans compte.
 * Tout ce qui est mémorisé (prénoms, cartes déjà vues, listes) reste dans le
 * localStorage de l'appareil.
 */

/** Niveau d'une carte. « coquin » est désactivé tant que le couple n'a pas confirmé 18+. */
export type Level = 'leger' | 'profond' | 'coquin';
export const LEVELS: Level[] = ['leger', 'profond', 'coquin'];

/** Thème d'une carte : les 7 dimensions MyLoveLab (clés courtes) + « fun ». */
export type Theme = 'communication' | 'attachement' | 'langages' | 'conflits' | 'intimite' | 'confiance' | 'projet' | 'fun';
export const THEMES: Theme[] = ['communication', 'attachement', 'langages', 'conflits', 'intimite', 'confiance', 'projet', 'fun'];

/**
 * Une carte d'un jeu. `payload` est le texte français ; `en` est le même objet
 * traduit (mêmes clés). Les clés techniques du payload (catégories, nombres,
 * booléens) ne sont pas répétées dans `en` : la version anglaise est obtenue
 * par fusion `{ ...payload, ...en }`.
 */
export type GameItem<P> = {
  id: string;
  level: Level;
  theme: Theme;
  /** 1 par défaut, 2 pour les meilleures cartes (tirées plus souvent, « bonus » dans certains jeux). */
  weight?: 1 | 2;
  payload: P;
  en?: Partial<P>;
};

export type GameBank<P> = {
  slug: string;
  version: number;
  items: GameItem<P>[];
};

/* ---------- Payloads des jeux ---------- */

/** Tu préfères (et Tu préfères pour toi) : deux options de même nature. */
export type TuPreferesPayload = { a: string; b: string; follow_up?: string };

/** Qui de nous deux : complète « Qui de nous deux… ». */
export type QuiDeNousDeuxPayload = { text: string; follow_up?: string };

/** Comme ci, comme ça : deux mots, réponse instinctive. */
export type CommeCiPayload = { left: string; right: string; category: string };

/** Devine ma réponse : une question à la première personne, 4 réponses. */
export type DevinePayload = { question: string; options: [string, string, string, string]; follow_up?: string };

/** Bucket list à deux : une envie à l'infinitif. */
export type BucketPayload = {
  text: string;
  horizon: 'mois' | 'annee' | 'unjour';
  kind: 'experience' | 'voyage' | 'maison' | 'apprendre' | 'creer' | 'rituel' | 'intimite' | 'fou';
};

/** Jamais je n'ai : complète « Jamais je n'ai… ». */
export type JamaisPayload = { text: string; scope: 'vie' | 'nous'; follow_up?: string };

/* ---------- Registre ---------- */

export type Category = 'classiques' | 'connaissance' | 'action';
export type Duration = 'court' | 'moyen' | 'long';
export type GameStatus = 'live' | 'soon';

export type GameMeta = {
  slug: string;
  status: GameStatus;
  category: Category;
  duration: Duration;
  levels: Level[];
  /** Nombre de cartes annoncé sur le hub (0 = pas de banque propre). */
  bankSize: number;
  /** Jeu qui réutilise la banque d'un autre (le hub ne promet pas deux fois les mêmes cartes). */
  sharesBankWith?: string;
  /** Emoji de la carte du hub. */
  emoji: string;
  /** Teinte de la carte du hub (fond doux). */
  tint: string;
  /** Couleur forte (texte, bordure). */
  deep: string;
  fr: GameTexts;
  en: GameTexts;
};

export type GameTexts = {
  name: string;
  /** Accroche d'une ligne (hub). */
  tagline: string;
  /** Comment ça marche, en 3 étapes (page du jeu + écran de démarrage). */
  howTo: [string, string, string];
};

/** Réglages choisis sur l'écran de démarrage. */
export type GameSettings = {
  level: Level;
  count: number;
};

/** Profil local du couple (prénoms), partagé par tous les jeux. */
export type JeuxProfile = {
  a: string;
  b: string;
  /** « Nous avons tous les deux 18 ans ou plus » coché une fois. */
  adult: boolean;
  sound: boolean;
};
