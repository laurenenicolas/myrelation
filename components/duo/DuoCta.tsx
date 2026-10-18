'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '../i18n/LocaleProvider';
import { localePath, pick } from '../../lib/i18n';
import { getDuoApiChecked } from '../../lib/duo';

const STR = {
  fr: { create: 'Créer mon compte', code: 'J’ai reçu un code', login: 'J’ai déjà un compte', open: 'Ouvrir mon espace Duo', soon: 'Bientôt disponible' },
  en: { create: 'Create my account', code: 'I received a code', login: 'I already have an account', open: 'Open my Duo space', soon: 'Coming soon' },
};

/** Boutons de la page /duo : selon qu'on est connecté ou non. */
export function DuoCta() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const [state, setState] = useState<'loading' | 'off' | 'anon' | 'in'>('loading');

  useEffect(() => {
    let cancelled = false;
    getDuoApiChecked().then(({ api }) => {
      if (cancelled) return;
      if (!api) return setState('off');
      setState(api.getSession() ? 'in' : 'anon');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === 'off') {
    return (
      <div className="du-hero-cta">
        <span className="du-btn" aria-disabled="true" style={{ cursor: 'default' }}>
          {s.soon}
        </span>
      </div>
    );
  }
  if (state === 'in') {
    return (
      <div className="du-hero-cta">
        <Link href={p('/programme/duo')} className="du-btn du-btn-primary">
          {s.open}
        </Link>
        <Link href={p('/duo/rejoindre')} className="du-btn">
          {s.code}
        </Link>
      </div>
    );
  }
  return (
    <div className="du-hero-cta">
      <Link href={p('/compte?mode=signup')} className="du-btn du-btn-primary">
        {s.create}
      </Link>
      <Link href={p('/duo/rejoindre')} className="du-btn">
        {s.code}
      </Link>
      <Link href={p('/compte')} className="du-btn" style={{ border: 'none' }}>
        {s.login}
      </Link>
    </div>
  );
}
