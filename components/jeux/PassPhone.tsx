'use client';
import { useEffect } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { pick } from '../../lib/i18n';
import { sound } from '../../lib/jeux/sound';

const STR = {
  fr: { pass: (n: string) => `Passe le téléphone à ${n}`, hint: 'Sans regarder l’écran, promis.', me: (n: string) => `C’est moi, ${n}` },
  en: { pass: (n: string) => `Pass the phone to ${n}`, hint: 'Without peeking, promise.', me: (n: string) => `It’s me, ${n}` },
};

/**
 * Écran plein « Passe le téléphone à {B} ». Masque tout ce qui précède ;
 * obligatoire avant toute révélation. Le gros bouton est tapé par {B}.
 */
export function PassPhone({ to, hint, onConfirm }: { to: string; hint?: string; onConfirm: () => void }) {
  const locale = useLocale();
  const s = pick(STR, locale);
  useEffect(() => {
    sound('pass');
  }, []);
  return (
    <>
      <div className="jx-pass">
        <span className="jx-pass-icon" aria-hidden="true">
          📱
        </span>
        <h2>{s.pass(to)}</h2>
        <p>{hint ?? s.hint}</p>
      </div>
      <button type="button" className="jx-btn jx-btn-primary" onClick={onConfirm} autoFocus>
        {s.me(to)}
      </button>
    </>
  );
}
