/**
 * Textes des notifications (français / anglais). Partagés entre les routes
 * serveur (app/api/push/*) et, pour l'aperçu, l'interface.
 * Ton : chaleureux, jamais culpabilisant, « sessions ludiques ».
 */
export type PushLocale = 'fr' | 'en';

export type PushPayload = {
  title: string;
  body: string;
  /** Page ouverte quand on touche la notification. */
  url: string;
  /** Deux notifications avec le même tag se remplacent au lieu de s'empiler. */
  tag: string;
};

const prefix = (name: string | undefined, text: string, locale: PushLocale) => {
  const n = (name ?? '').trim();
  if (!n) return text;
  return locale === 'en' ? `${n}, ${text.charAt(0).toLowerCase()}${text.slice(1)}` : `${n}, ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
};

export function dailyReminder(locale: PushLocale, firstName?: string): PushPayload {
  if (locale === 'en') {
    return {
      title: prefix(firstName, 'Your playful session of the day is waiting 💛', 'en'),
      body: 'A few minutes together and it’s done. Whenever you’re ready.',
      url: '/en/programme?source=push',
      tag: 'daily',
    };
  }
  return {
    title: prefix(firstName, 'Ta session ludique du jour t’attend 💛', 'fr'),
    body: 'Quelques minutes à deux, et c’est fait. On y va quand tu veux.',
    url: '/programme?source=push',
    tag: 'daily',
  };
}

export function streakReminder(locale: PushLocale, streak: number, firstName?: string): PushPayload {
  if (locale === 'en') {
    return {
      title: prefix(firstName, `Your ${streak}-day streak is still here ✨`, 'en'),
      body: 'One playful session tonight and it carries on. And if not, no worries: tomorrow is a new day.',
      url: '/en/programme?source=push',
      tag: 'streak',
    };
  }
  return {
    title: prefix(firstName, `Ta série de ${streak} jours est toujours là ✨`, 'fr'),
    body: 'Une session ludique ce soir et elle continue. Et sinon, pas grave : demain est un nouveau jour.',
    url: '/programme?source=push',
    tag: 'streak',
  };
}

export function partnerJoined(locale: PushLocale, partnerName?: string): PushPayload {
  const n = (partnerName ?? '').trim();
  if (locale === 'en') {
    return {
      title: n ? `${n} just joined your duo 💛` : 'Your partner just joined your duo 💛',
      body: 'You’re now linked. Say hello with a little thought.',
      url: '/en/programme/duo?source=push',
      tag: 'partner',
    };
  }
  return {
    title: n ? `${n} a rejoint votre duo 💛` : 'Ton ou ta partenaire a rejoint votre duo 💛',
    body: 'Vous êtes maintenant reliés. Dites-vous bonjour avec une petite pensée.',
    url: '/programme/duo?source=push',
    tag: 'partner',
  };
}

export function testNotification(locale: PushLocale, hour: number): PushPayload {
  if (locale === 'en') {
    return {
      title: 'Your reminders are on 💛',
      body: `You’ll get a little note around ${hour}:00. See you soon.`,
      url: '/en/programme?source=push',
      tag: 'test',
    };
  }
  return {
    title: 'Tes rappels sont activés 💛',
    body: `Tu recevras un petit mot vers ${hour} h. À très vite.`,
    url: '/programme?source=push',
    tag: 'test',
  };
}
