import type { Locale } from '../i18n';

/**
 * Phrases de commentaire de l'écran de score, par tranche de pourcentage
 * d'accord (ou de connaissance). 10 variantes par tranche, deux lignes
 * chacune. `pickComment` évite de ressortir la même variante que la fois
 * précédente sur cet appareil (sessionStorage).
 */
type Pair = [string, string];

const FR: Record<'low' | 'mid' | 'high' | 'top', Pair[]> = {
  low: [
    ['Vous ne vivez pas tout à fait dans le même monde.', 'C’est aussi ce qui rend les discussions intéressantes.'],
    ['Deux têtes, deux avis, et ça se voit.', 'Chaque écart est une conversation qui attend.'],
    ['Vous vous complétez plus que vous ne vous ressemblez.', 'Reprenez les cartes où vous avez divergé : c’est là que ça parle.'],
    ['Surprenant, non ?', 'On croit connaître l’autre, et il reste des coins à explorer.'],
    ['Vos réponses ont pris des chemins différents.', 'Bonne nouvelle : vous ne vous ennuierez pas.'],
    ['Pas le même film dans la tête ce soir.', 'Rejouez dans une semaine, les réponses bougent.'],
    ['Deux univers qui se croisent.', 'Ce score ne dit rien de votre couple, il dit juste par où commencer.'],
    ['Il reste des mystères entre vous.', 'C’est plutôt une chance : tout n’a pas été dit.'],
    ['Vous ne tombez pas d’accord facilement.', 'Choisissez une carte de désaccord et prenez cinq minutes dessus.'],
    ['Des réponses très personnelles de chaque côté.', 'Écoutez l’explication de l’autre avant de défendre la vôtre.'],
  ],
  mid: [
    ['Un bon équilibre entre accord et surprises.', 'Assez de points communs pour se comprendre, assez d’écarts pour se découvrir.'],
    ['La moitié du temps, vous pensez pareil.', 'L’autre moitié, vous avez de quoi parler ce soir.'],
    ['Ni jumeaux, ni étrangers.', 'C’est souvent le profil des couples qui discutent beaucoup.'],
    ['Quelques belles coïncidences, quelques vrais écarts.', 'Les écarts sont des portes, pas des murs.'],
    ['Vous vous rejoignez sur l’essentiel.', 'Et vous gardez chacun votre façon de voir.'],
    ['Un score honnête.', 'Il raconte un couple qui n’a pas fini de se raconter.'],
    ['Vous êtes d’accord plus souvent que vous ne le pensiez ?', 'Ou moins ? Dans les deux cas, parlez-en.'],
    ['Deux regards qui se croisent souvent.', 'Les cartes de désaccord valent le détour.'],
    ['Une partie équilibrée.', 'Rejouez en niveau Profond pour voir si ça tient.'],
    ['Pas mal du tout.', 'La prochaine partie dira si c’est une tendance ou un hasard.'],
  ],
  high: [
    ['Vous vous connaissez bien.', 'Les quelques écarts sont d’autant plus intéressants à creuser.'],
    ['Belle complicité.', 'Vous avez souvent la même idée au même moment.'],
    ['Un couple qui pense souvent pareil.', 'Vérifiez quand même que ce n’est pas l’un qui s’adapte à l’autre.'],
    ['Très bon score.', 'Les cartes où vous avez divergé sont vos vrais sujets du soir.'],
    ['Vous êtes sur la même longueur d’onde.', 'Profitez-en pour tenter le niveau au-dessus.'],
    ['Presque télépathes.', 'Presque : les écarts qui restent ont une histoire.'],
    ['Vous vous rejoignez presque partout.', 'C’est rassurant, et c’est aussi une invitation à se surprendre.'],
    ['Une connexion qui se voit dans les réponses.', 'Gardez une carte de désaccord pour en reparler demain.'],
    ['Solide.', 'Vous avez des réflexes communs, ça se construit avec le temps.'],
    ['Un duo bien accordé.', 'Rejouez avec d’autres cartes pour confirmer.'],
  ],
  top: [
    ['Vous vous lisez dans les pensées.', 'Ou vous vous connaissez vraiment par cœur.'],
    ['Score presque parfait.', 'Soit vous trichez, soit vous êtes vraiment faits l’un pour l’autre.'],
    ['Même avis, presque à chaque carte.', 'Essayez le niveau Profond pour trouver vos différences.'],
    ['Impressionnant.', 'Les rares écarts sont probablement vos sujets préférés.'],
    ['Un couple qui marche au même pas.', 'Attention à garder chacun sa voix, c’est ce qui rend l’autre intéressant.'],
    ['Quasi unanimes.', 'Montrez ce score à vos amis, ils ne vous croiront pas.'],
    ['Vous êtes d’accord sur presque tout.', 'Ce soir, cherchez volontairement un désaccord et riez-en.'],
    ['Deux cerveaux, une réponse.', 'Rejouez dans un mois pour voir si ça dure.'],
    ['Record du soir.', 'Partagez-le, puis passez aux cartes Profond.'],
    ['Vous vous connaissez par cœur.', 'Et ce n’est pas une raison pour arrêter de poser des questions.'],
  ],
};

const EN: Record<'low' | 'mid' | 'high' | 'top', Pair[]> = {
  low: [
    ['You don’t quite live in the same world.', 'That’s also what makes conversations interesting.'],
    ['Two heads, two opinions, and it shows.', 'Every gap is a conversation waiting to happen.'],
    ['You complete each other more than you resemble each other.', 'Go back to the cards where you differed: that’s where it gets good.'],
    ['Surprising, right?', 'We think we know our partner, and there are still corners to explore.'],
    ['Your answers took different paths.', 'Good news: you won’t get bored.'],
    ['Not the same movie in your heads tonight.', 'Play again in a week, answers move.'],
    ['Two universes crossing.', 'This score says nothing about your relationship, only where to start.'],
    ['There are still mysteries between you.', 'That’s rather lucky: not everything has been said.'],
    ['You don’t agree easily.', 'Pick one disagreement card and spend five minutes on it.'],
    ['Very personal answers on each side.', 'Listen to your partner’s reasons before defending yours.'],
  ],
  mid: [
    ['A good balance between agreement and surprises.', 'Enough in common to understand each other, enough gaps to keep discovering.'],
    ['Half the time, you think alike.', 'The other half gives you plenty to talk about tonight.'],
    ['Neither twins nor strangers.', 'That’s often the profile of couples who talk a lot.'],
    ['A few lovely coincidences, a few real gaps.', 'Gaps are doors, not walls.'],
    ['You meet on the essentials.', 'And you each keep your own way of seeing things.'],
    ['An honest score.', 'It tells of a couple that hasn’t finished telling its story.'],
    ['Do you agree more often than you thought?', 'Or less? Either way, talk about it.'],
    ['Two viewpoints that often cross.', 'The disagreement cards are worth a look.'],
    ['A balanced game.', 'Play again on Deep to see if it holds.'],
    ['Not bad at all.', 'The next game will tell if it’s a trend or luck.'],
  ],
  high: [
    ['You know each other well.', 'The few gaps are all the more interesting to dig into.'],
    ['Lovely complicity.', 'You often have the same idea at the same moment.'],
    ['A couple that often thinks alike.', 'Just check that one of you isn’t simply adapting to the other.'],
    ['Very good score.', 'The cards where you differed are your real topics tonight.'],
    ['You’re on the same wavelength.', 'Take the chance to try the next level up.'],
    ['Almost telepathic.', 'Almost: the remaining gaps have a story.'],
    ['You meet almost everywhere.', 'Reassuring, and also an invitation to surprise each other.'],
    ['A connection that shows in the answers.', 'Keep one disagreement card to talk about tomorrow.'],
    ['Solid.', 'You share reflexes, and that is built over time.'],
    ['A well-tuned duo.', 'Play again with other cards to confirm.'],
  ],
  top: [
    ['You read each other’s minds.', 'Or you truly know each other by heart.'],
    ['Almost perfect score.', 'Either you’re cheating, or you’re really made for each other.'],
    ['Same opinion, almost every card.', 'Try the Deep level to find your differences.'],
    ['Impressive.', 'The rare gaps are probably your favourite topics.'],
    ['A couple walking in step.', 'Make sure you each keep your own voice, that’s what keeps the other interesting.'],
    ['Nearly unanimous.', 'Show this score to your friends, they won’t believe you.'],
    ['You agree on almost everything.', 'Tonight, deliberately look for a disagreement and laugh about it.'],
    ['Two brains, one answer.', 'Play again in a month to see if it lasts.'],
    ['Record of the night.', 'Share it, then move on to the Deep cards.'],
    ['You know each other by heart.', 'And that’s no reason to stop asking questions.'],
  ],
};

export type Tranche = 'low' | 'mid' | 'high' | 'top';

export function trancheOf(percent: number): Tranche {
  if (percent >= 90) return 'top';
  if (percent >= 65) return 'high';
  if (percent >= 40) return 'mid';
  return 'low';
}

const LAST_KEY = 'mll_jeux_last_comment';

/** Deux lignes de commentaire, jamais la même variante deux fois de suite. */
export function pickComment(percent: number, locale: Locale): Pair {
  const tranche = trancheOf(percent);
  const table = (locale === 'en' ? EN : FR)[tranche];
  let last = -1;
  try {
    const raw = typeof window !== 'undefined' ? window.sessionStorage.getItem(`${LAST_KEY}_${tranche}`) : null;
    if (raw !== null) last = Number(raw);
  } catch {
    /* ignore */
  }
  let idx = Math.floor(Math.random() * table.length);
  if (idx === last) idx = (idx + 1) % table.length;
  try {
    if (typeof window !== 'undefined') window.sessionStorage.setItem(`${LAST_KEY}_${tranche}`, String(idx));
  } catch {
    /* ignore */
  }
  return table[idx];
}

/** Titres par tranche de score de connaissance mutuelle (Devine ma réponse, Tu préfères pour toi). */
export const KNOW_TITLES = {
  fr: {
    low: ['Il reste des mystères', 'Deux inconnus qui s’aiment', 'Tout reste à découvrir', 'Le couple surprise', 'Encore quelques chapitres à lire', 'Les explorateurs'],
    mid: ['Vous vous devinez à moitié', 'Un bon début', 'Les apprentis devins', 'Presque sur la même page', 'Vous progressez', 'Le duo en rodage', 'Bien, mais pas encore télépathes'],
    high: ['Vous vous connaissez bien', 'Les bons observateurs', 'Pas grand-chose ne vous échappe', 'Le duo attentif', 'Vous avez bien écouté', 'Les complices'],
    top: ['Vous vous lisez dans les pensées', 'Les télépathes', 'Impossible de vous surprendre', 'Le couple détective', 'Vous vous connaissez par cœur', 'Les jumeaux de cœur'],
  },
  en: {
    low: ['There are still mysteries', 'Two strangers in love', 'Everything left to discover', 'The surprise couple', 'A few chapters left to read', 'The explorers'],
    mid: ['You half-guess each other', 'A good start', 'The apprentice mind-readers', 'Almost on the same page', 'You’re getting there', 'The duo in training', 'Good, but not telepathic yet'],
    high: ['You know each other well', 'The keen observers', 'Not much gets past you', 'The attentive duo', 'You listened well', 'The accomplices'],
    top: ['You read each other’s minds', 'The telepaths', 'Impossible to surprise you', 'The detective couple', 'You know each other by heart', 'Heart twins'],
  },
};

export function knowTitle(percent: number, locale: Locale, key: string): string {
  const t = KNOW_TITLES[locale];
  const table = percent >= 90 ? t.top : percent >= 65 ? t.high : percent >= 40 ? t.mid : t.low;
  return pickTitle(table, key);
}

/** Un titre dans une table, jamais le même que la fois d'avant pour cette clé. */
export function pickTitle(titles: string[], key: string): string {
  if (titles.length === 0) return '';
  let last = -1;
  try {
    const raw = typeof window !== 'undefined' ? window.sessionStorage.getItem(`mll_jeux_last_title_${key}`) : null;
    if (raw !== null) last = Number(raw);
  } catch {
    /* ignore */
  }
  let idx = Math.floor(Math.random() * titles.length);
  if (idx === last && titles.length > 1) idx = (idx + 1) % titles.length;
  try {
    if (typeof window !== 'undefined') window.sessionStorage.setItem(`mll_jeux_last_title_${key}`, String(idx));
  } catch {
    /* ignore */
  }
  return titles[idx];
}
