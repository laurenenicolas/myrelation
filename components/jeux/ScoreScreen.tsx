'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '../i18n/LocaleProvider';
import { localePath, pick } from '../../lib/i18n';
import { shareImage, type ShareCard } from '../../lib/jeux/share';
import { sound } from '../../lib/jeux/sound';
import { trackJeu } from '../../lib/jeux/track';
import { Icon } from './ui';

const STR = {
  fr: {
    replay: 'Rejouer',
    other: 'Autre jeu',
    share: 'Partager',
    sharing: 'Préparation…',
    shared: 'Image prête à partager.',
    downloaded: 'Image enregistrée.',
    failed: 'Le partage n’a pas abouti.',
    ctaTitle: 'Faites le diagnostic complet',
    ctaText: 'Le test de couple MyLoveLab mesure vos 7 dimensions en 15 minutes.',
  },
  en: {
    replay: 'Play again',
    other: 'Another game',
    share: 'Share',
    sharing: 'Preparing…',
    shared: 'Image ready to share.',
    downloaded: 'Image saved.',
    failed: 'Sharing did not work.',
    ctaTitle: 'Take the full test',
    ctaText: 'The MyLoveLab couple test measures your 7 dimensions in 15 minutes.',
  },
};

type Props = {
  slug: string;
  kicker?: string;
  /** Gros chiffre (ex. « 75 % ») ou texte principal. */
  big?: string;
  headline?: string;
  sub?: string;
  comment?: [string, string];
  /** Titre de profil (« Le couple qui s'assume »). */
  title?: string;
  /** Deux scores côte à côte. */
  pair?: { a: { value: string; label: string }; b: { value: string; label: string } };
  share?: ShareCard;
  onReplay: () => void;
  /** CTA secondaire personnalisé à la place du diagnostic (texte + lien). */
  cta?: { title: string; text: string; href: string };
  children?: React.ReactNode;
  /** Pas de son de victoire (check-in doux). */
  silent?: boolean;
};

/**
 * Écran de fin : résultat, commentaire, listes propres au jeu (children),
 * boutons Rejouer / Autre jeu / Partager, et CTA vers le test de couple.
 */
export function ScoreScreen({ slug, kicker, big, headline, sub, comment, title, pair, share, onReplay, cta, children, silent }: Props) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!silent) sound('win');
  }, [silent]);

  const doShare = async () => {
    if (!share || busy) return;
    setBusy(true);
    setStatus(s.sharing);
    trackJeu('jeu_share', { slug });
    const r = await shareImage(share, `mylovelab-${slug}.png`);
    setStatus(r === 'shared' ? s.shared : r === 'downloaded' ? s.downloaded : s.failed);
    setBusy(false);
  };

  const ctaHref = cta?.href ?? localePath(locale, '/test');

  return (
    <div className="jx-score">
      <div className="jx-score-card">
        {kicker ? <span className="jx-score-kicker">{kicker}</span> : null}
        {big ? <div className="jx-score-num">{big}</div> : null}
        {headline ? <h2 className="jx-score-head">{headline}</h2> : null}
        {sub ? <p className="jx-score-sub">{sub}</p> : null}
        {title ? <span className="jx-score-title">{title}</span> : null}
        {pair ? (
          <div className="jx-score-two">
            <div>
              <b>{pair.a.value}</b>
              <span>{pair.a.label}</span>
            </div>
            <div>
              <b>{pair.b.value}</b>
              <span>{pair.b.label}</span>
            </div>
          </div>
        ) : null}
        {comment ? (
          <p className="jx-score-comment">
            {comment[0]}
            <span>{comment[1]}</span>
          </p>
        ) : null}
      </div>

      {children}

      <div className="jx-score-actions">
        <button type="button" className="jx-btn jx-btn-dark" onClick={onReplay}>
          {Icon.replay} {s.replay}
        </button>
        <Link href={localePath(locale, '/jeux')} className="jx-btn jx-btn-ghost">
          {s.other}
        </Link>
        {share ? (
          <button type="button" className="jx-btn jx-btn-ghost full" onClick={doShare} disabled={busy}>
            {Icon.share} {s.share}
          </button>
        ) : null}
      </div>
      {status ? (
        <p className="jx-hint" role="status">
          {status}
        </p>
      ) : null}

      <Link href={ctaHref} className="jx-cta" onClick={() => trackJeu('jeu_cta_diagnostic', { slug })}>
        <div>
          <b>{cta?.title ?? s.ctaTitle}</b>
          <span>{cta?.text ?? s.ctaText}</span>
        </div>
        {Icon.arrow}
      </Link>
    </div>
  );
}
