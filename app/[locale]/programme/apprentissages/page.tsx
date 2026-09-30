'use client';
import { useEffect, useState } from 'react';
import { WindowChrome } from '../components/WindowChrome';
import { QuizGateScreen } from '../components/QuizGateScreen';
import { useProgrammeStore } from '../lib/store';
import { getProgram } from '../lib/program';
import { genderize } from '../lib/accord';
import { pick } from '../../../../lib/i18n';
import { useLocale } from '../../../../components/i18n/LocaleProvider';
import styles from '../programme.module.css';

const STR = {
  fr: {
    title: 'Mes apprentissages',
    sub: "Tes mémos s'accumulent ici, niveau après niveau. Tape sur l'épingle pour mettre en favori, relis-les quand tu veux.",
    empty: "Tu n'as encore aucun mémo. Termine ta première session pour en gagner un.",
    removeFav: 'Retirer des favoris',
    addFav: 'Mettre en favori',
    essential: "L'essentiel",
    tip: "L'astuce",
    trap: 'Le piège',
  },
  en: {
    title: 'My learnings',
    sub: 'Your memos pile up here, level after level. Tap the pin to mark a favorite, and reread them whenever you like.',
    empty: "You don't have any memos yet. Finish your first session to earn one.",
    removeFav: 'Remove from favorites',
    addFav: 'Add to favorites',
    essential: 'The key idea',
    tip: 'The tip',
    trap: 'The trap',
  },
};

/**
 * Affichage : met une majuscule à la première lettre (les titres de fiches
 * et les textes de mémos sont stockés en minuscule dans le contenu). On ne
 * touche qu'à l'affichage, jamais au contenu source.
 */
const cap = (s: string): string => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export default function ApprentissagesPage() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const program = getProgram(locale);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const profile = useProgrammeStore((s) => s.profile);
  const favs = useProgrammeStore((s) => s.memoFavorites);
  const toggleFavorite = useProgrammeStore((s) => s.toggleFavorite);
  const hasCompletedQuiz = useProgrammeStore((s) => s.hasCompletedQuiz);
  const progress = useProgrammeStore((s) => s.progress);

  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  if (!hasCompletedQuiz) return <QuizGateScreen />;

  // Récolter uniquement les mémos des sessions RÉELLEMENT FAITES : une fiche
  // n'apparaît ici qu'une fois sa session terminée (et donc son mémo vu au
  // moins une fois). On n'affiche jamais les débuts de toutes les dimensions.
  const memos: {
    dimLabel: string;
    dimColor: string;
    dimDeep: string;
    theme: string; // titre thématique lisible de la fiche (ex "la boussole")
    memo: NonNullable<
      ReturnType<typeof getProgram>['communication']['niveaux'][number]['sessions']
    >[number]['memo'];
  }[] = [];
  for (const dim of Object.values(program)) {
    const done = progress[dim.key]?.sessionsDone ?? [];
    for (const lvl of dim.niveaux) {
      if (!lvl.sessions) continue;
      for (const s of lvl.sessions) {
        if (s.memo && done.includes(s.id)) {
          memos.push({
            dimLabel: dim.label,
            dimColor: dim.color,
            dimDeep: dim.deep,
            theme: s.title ?? '',
            memo: s.memo,
          });
        }
      }
    }
  }

  // Faire remonter les favoris en premier. Tri stable (V8 garantit la stabilité
  // depuis 2018) → l'ordre d'origine est préservé à l'intérieur de chaque groupe :
  // les favoris gardent leur ordre relatif, les non-favoris aussi.
  memos.sort((a, b) => {
    const aFav = favs.includes(a.memo!.tag) ? 0 : 1;
    const bFav = favs.includes(b.memo!.tag) ? 0 : 1;
    return aFav - bFav;
  });

  return (
    <WindowChrome>
      <div className={styles.view}>
        <h1
          style={{
            fontFamily: 'var(--font-display), Manrope, ui-sans-serif, system-ui, sans-serif',
            fontSize: 38,
            margin: '0 0 4px',
            fontWeight: 700,
            letterSpacing: '-0.035em',
          }}
        >
          {s.title}
        </h1>
        <p className={styles.pageSub}>{s.sub}</p>

        {memos.length === 0 ? (
          <p style={{ color: 'var(--ink-soft)', fontSize: 13.5 }}>{s.empty}</p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: 16,
              maxWidth: 900,
            }}
          >
            {memos.map((m) => {
              const memo = m.memo!;
              const isFav = favs.includes(memo.tag);
              return (
                <div
                  key={memo.tag}
                  style={{
                    background: 'var(--paper)',
                    // Bordure plus marquée + ombre rosée discrète quand c'est un favori,
                    // pour rendre visible d'un coup d'œil que la carte est épinglée.
                    border: isFav
                      ? '1.5px solid var(--rose)'
                      : '1px solid rgba(194,104,63,0.22)',
                    boxShadow: isFav
                      ? '0 6px 18px -10px rgba(230,62,92,0.35)'
                      : 'none',
                    borderRadius: 14,
                    padding: 18,
                    position: 'relative',
                    transition: 'border-color .25s ease, box-shadow .25s ease',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleFavorite(memo.tag)}
                    aria-label={isFav ? s.removeFav : s.addFav}
                    style={{
                      position: 'absolute',
                      top: 13,
                      right: 13,
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      border: '1px solid var(--line)',
                      background: isFav ? 'var(--rose)' : '#fff',
                      color: isFav ? '#fff' : 'var(--ink-faint)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 13,
                    }}
                  >
                    {isFav ? '★' : '☆'}
                  </button>
                  <div
                    style={{
                      fontSize: 10,
                      color: m.dimDeep,
                      fontWeight: 600,
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                      paddingRight: 26,
                    }}
                  >
                    {m.dimLabel}
                  </div>
                  {m.theme ? (
                    <div
                      style={{
                        fontFamily:
                          'var(--font-display), Manrope, ui-sans-serif, system-ui, sans-serif',
                        fontSize: 16,
                        marginTop: 3,
                        fontWeight: 700,
                        letterSpacing: '-0.01em',
                        lineHeight: 1.15,
                        paddingRight: 26,
                      }}
                    >
                      {cap(genderize(m.theme, profile, locale))}
                    </div>
                  ) : null}
                  {memo.texte ? (
                    /* Mémo v2 : texte unique verbatim du contenu markdown */
                    <p
                      style={{
                        margin: '10px 0 0',
                        fontSize: 13,
                        color: 'var(--ink)',
                        lineHeight: 1.6,
                        paddingRight: 26,
                      }}
                    >
                      {cap(genderize(memo.texte, profile, locale))}
                    </p>
                  ) : (
                    <>
                      <div
                        style={{
                          fontFamily: 'var(--font-display), Manrope, ui-sans-serif, system-ui, sans-serif',
                          fontSize: 19,
                          margin: '8px 0 14px',
                          lineHeight: 1.1,
                          paddingRight: 26,
                          fontWeight: 700,
                          letterSpacing: '-0.01em',
                        }}
                      >
                        {cap(genderize(memo.title, profile, locale))}
                      </div>
                      <div style={{ marginBottom: 10 }}>
                        <b
                          style={{
                            fontSize: 11,
                            color: m.dimDeep,
                            display: 'block',
                            marginBottom: 2,
                            fontWeight: 600,
                          }}
                        >
                          {s.essential}
                        </b>
                        <span style={{ fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
                          {genderize(memo.e, profile, locale)}
                        </span>
                      </div>
                      <div style={{ marginBottom: 10 }}>
                        <b
                          style={{
                            fontSize: 11,
                            color: m.dimDeep,
                            display: 'block',
                            marginBottom: 2,
                            fontWeight: 600,
                          }}
                        >
                          {s.tip}
                        </b>
                        <span style={{ fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
                          {genderize(memo.a, profile, locale)}
                        </span>
                      </div>
                      <div>
                        <b
                          style={{
                            fontSize: 11,
                            color: m.dimDeep,
                            display: 'block',
                            marginBottom: 2,
                            fontWeight: 600,
                          }}
                        >
                          {s.trap}
                        </b>
                        <span style={{ fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
                          {genderize(memo.p, profile, locale)}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </WindowChrome>
  );
}
