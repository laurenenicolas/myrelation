'use client';
import { useLocale } from '../i18n/LocaleProvider';
import { pick } from '../../lib/i18n';
import { useLocalList } from '../../lib/jeux/storage';

type Saved = { id: string; text: string; sub?: string; at: number; kind?: string };

const KEYS: Record<string, string> = {
  'tu-preferes': 'mll_jeux_tp_favoris',
  'tu-preferes-pour-toi': 'mll_jeux_tpt_favoris',
  'qui-de-nous-deux': 'mll_jeux_qdn_favoris',
  'devine-ma-reponse': 'mll_jeux_dmr_favoris',
};

const STR = {
  fr: { title: 'Vos sujets à creuser', sub: 'Les cartes gardées ou en désaccord lors de vos dernières parties, sur ce téléphone.', remove: 'retirer', clear: 'Tout effacer' },
  en: { title: 'Your topics to dig into', sub: 'Cards you kept or disagreed on in your last games, on this phone.', remove: 'remove', clear: 'Clear all' },
};

/** Liste des cartes gardées (favoris, désaccords) pour un jeu, sur la page du jeu. */
export function SavedTopics({ slug }: { slug: string }) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const key = KEYS[slug] ?? `mll_jeux_${slug}_favoris`;
  const [list, update, ready] = useLocalList<Saved[]>(key, []);
  if (!ready || list.length === 0) return null;
  return (
    <section className="jx-saved" aria-labelledby="jx-saved-title">
      <h2 id="jx-saved-title">{s.title}</h2>
      <p className="jx-saved-sub">{s.sub}</p>
      <ul>
        {list.slice(0, 12).map((it) => (
          <li key={it.id}>
            <span>
              {it.text}
              {it.sub ? (
                <>
                  <br />
                  <small style={{ color: '#5A5A5A' }}>{it.sub}</small>
                </>
              ) : null}
            </span>
            <button type="button" onClick={() => update((prev) => prev.filter((x) => x.id !== it.id))}>
              {s.remove}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="jx-btn-link" style={{ marginTop: 8, paddingLeft: 0 }} onClick={() => update(() => [])}>
        {s.clear}
      </button>
    </section>
  );
}
