'use client';
import { useLocale } from '../../i18n/LocaleProvider';
import { pick } from '../../../lib/i18n';

const STR = {
  fr: {
    sharedTitle: 'Ce que vous partagez',
    privateTitle: 'Ce qui reste privé',
    shared: [
      '🌤️ Votre météo du jour, chacun la sienne',
      '💬 La question du jour, dévoilée quand vous avez répondu tous les deux',
      '❤️ Les pensées que vous vous envoyez',
      '🔥 Un résumé de progression : série, niveaux, et vos scores du test si vous l’acceptez',
      '📅 Les dates importantes de vos calendriers',
    ],
    privateList: [
      '🔒 Tes réponses détaillées au test',
      '🔒 Tes réponses aux exercices du programme',
      '🔒 Ton carnet (idées cadeaux, notes)',
      '🔒 Ta photo de profil, qui ne quitte pas ton appareil',
    ],
  },
  en: {
    sharedTitle: 'What you share',
    privateTitle: 'What stays private',
    shared: [
      '🌤️ Your daily weather, each your own',
      '💬 The question of the day, revealed once you have both answered',
      '❤️ The little thoughts you send each other',
      '🔥 A progress summary: streak, levels, and your test scores if you agree',
      '📅 The important dates from your calendars',
    ],
    privateList: [
      '🔒 Your detailed test answers',
      '🔒 Your answers to the program exercises',
      '🔒 Your notebook (gift ideas, notes)',
      '🔒 Your profile photo, which never leaves your device',
    ],
  },
};

export function ShareList() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const item = (t: string) => {
    const [emoji, ...rest] = t.split(' ');
    return (
      <li key={t}>
        <span aria-hidden="true">{emoji}</span>
        <span>{rest.join(' ')}</span>
      </li>
    );
  };
  return (
    <div className="du-grid2">
      <div>
        <h3 style={{ fontSize: 15, margin: '0 0 8px' }}>{s.sharedTitle}</h3>
        <ul className="du-list">{s.shared.map(item)}</ul>
      </div>
      <div>
        <h3 style={{ fontSize: 15, margin: '0 0 8px' }}>{s.privateTitle}</h3>
        <ul className="du-list">{s.privateList.map(item)}</ul>
      </div>
    </div>
  );
}
