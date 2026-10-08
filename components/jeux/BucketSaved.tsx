'use client';
import { useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { pick } from '../../lib/i18n';
import { useLocalList } from '../../lib/jeux/storage';
import { shareImage } from '../../lib/jeux/share';
import { trackJeu } from '../../lib/jeux/track';
import type { BucketEntry } from './games/BucketList';

const KEY = 'mll_jeux_bucket';

const STR = {
  fr: {
    title: 'Notre bucket list',
    sub: 'Les envies que vous avez en commun, sur ce téléphone. Cochez-les quand c’est fait, et gardez un souvenir.',
    mois: 'Ce mois-ci',
    annee: 'Cette année',
    unjour: 'Un jour',
    done: 'Faites',
    memory: 'Un souvenir en quelques mots…',
    remove: 'retirer',
    spicy: 'Envies du niveau Coquin',
    show: 'Afficher',
    hide: 'Masquer',
    share: 'Partager notre liste',
    shareTitle: (n: number) => `Notre liste de ${n} envie${n > 1 ? 's' : ''}`,
    shared: 'Image prête.',
    empty: 'Aucune envie commune pour l’instant : jouez une partie.',
    count: (n: number) => `${n} envie${n > 1 ? 's' : ''}`,
  },
  en: {
    title: 'Our bucket list',
    sub: 'The wishes you both want, on this phone. Tick them when done, and keep a memory.',
    mois: 'This month',
    annee: 'This year',
    unjour: 'One day',
    done: 'Done',
    memory: 'A memory in a few words…',
    remove: 'remove',
    spicy: 'Spicy-level wishes',
    show: 'Show',
    hide: 'Hide',
    share: 'Share our list',
    shareTitle: (n: number) => `Our list of ${n} wish${n > 1 ? 'es' : ''}`,
    shared: 'Image ready.',
    empty: 'No shared wish yet: play a game.',
    count: (n: number) => `${n} wish${n > 1 ? 'es' : ''}`,
  },
};

const ORDER: BucketEntry['horizon'][] = ['mois', 'annee', 'unjour'];

/** Liste persistante des envies communes (page du jeu Bucket list). */
export function BucketSaved({ slug }: { slug: string }) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const [list, update, ready] = useLocalList<BucketEntry[]>(KEY, []);
  const [showSpicy, setShowSpicy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  if (!ready) return null;
  if (list.length === 0) return null;

  const normal = list.filter((e) => !e.coquin);
  const spicy = list.filter((e) => e.coquin);
  const patch = (id: string, p: Partial<BucketEntry>) => update((prev) => prev.map((e) => (e.id === id ? { ...e, ...p } : e)));
  const remove = (id: string) => update((prev) => prev.filter((e) => e.id !== id));

  const row = (e: BucketEntry) => (
    <li key={e.id} className={`jx-bk-row${e.done ? ' jx-bk-done' : ''}`}>
      <label className="jx-bk-main">
        <input type="checkbox" checked={e.done} onChange={(ev) => patch(e.id, { done: ev.target.checked })} aria-label={s.done} />
        <span>{e.text}</span>
      </label>
      {e.done ? (
        <input className="jx-bk-memory" value={e.memory ?? ''} maxLength={120} placeholder={s.memory} onChange={(ev) => patch(e.id, { memory: ev.target.value })} />
      ) : null}
      <button type="button" className="jx-bk-remove" onClick={() => remove(e.id)}>
        {s.remove}
      </button>
    </li>
  );

  const group = (h: BucketEntry['horizon'], items: BucketEntry[]) => {
    const rows = items.filter((e) => e.horizon === h).sort((a, b) => Number(a.done) - Number(b.done) || b.at - a.at);
    if (rows.length === 0) return null;
    return (
      <div key={h} className="jx-bk-group">
        <h3>
          {s[h]} <span className="jx-card-count">{s.count(rows.length)}</span>
        </h3>
        <ul>{rows.map(row)}</ul>
      </div>
    );
  };

  const doShare = async () => {
    trackJeu('jeu_share', { slug });
    const pending = normal.filter((e) => !e.done).slice(0, 4).map((e) => e.text);
    const r = await shareImage({ game: locale === 'en' ? 'Bucket list for two' : 'Bucket list à deux', headline: s.shareTitle(normal.length), names: '', lines: pending, tint: '#FBECF1', deep: '#B36180', locale }, 'mylovelab-bucket-list.png');
    setStatus(r === 'failed' ? null : s.shared);
  };

  return (
    <section className="jx-saved" aria-labelledby="jx-bk-title">
      <h2 id="jx-bk-title">{s.title}</h2>
      <p className="jx-saved-sub">{s.sub}</p>
      {ORDER.map((h) => group(h, normal))}
      {spicy.length ? (
        <div className="jx-bk-group">
          <button type="button" className="jx-btn-link" style={{ paddingLeft: 0 }} onClick={() => setShowSpicy((v) => !v)} aria-expanded={showSpicy}>
            🌶️ {s.spicy} ({spicy.length}) · {showSpicy ? s.hide : s.show}
          </button>
          {showSpicy ? <ul>{spicy.sort((a, b) => Number(a.done) - Number(b.done) || b.at - a.at).map(row)}</ul> : null}
        </div>
      ) : null}
      {normal.length ? (
        <button type="button" className="jx-btn jx-btn-ghost jx-btn-sm" style={{ marginTop: 10 }} onClick={doShare}>
          {s.share}
        </button>
      ) : null}
      {status ? <p className="jx-note">{status}</p> : null}
    </section>
  );
}
