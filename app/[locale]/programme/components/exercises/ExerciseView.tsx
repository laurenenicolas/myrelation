'use client';
import { useMemo, useState } from 'react';
import type {
  Exercice,
  ExoAssociation,
  ExoAutoPositionnement,
  ExoQcm,
  ExoQcmMulti,
  ExoRemiseEnOrdre,
  ExoTri,
  ExoVraiFaux,
} from '../../lib/level-types';
import type { UserProfile } from '../../lib/types';
import type { StoredExerciseAnswer } from '../../lib/store';
import { genderize, capitalizeFirst } from '../../lib/accord';
import { useLocale } from '../../../../../components/i18n/LocaleProvider';
import { pick as pickStr } from '../../../../../lib/i18n';
import styles from '../../programme.module.css';

const STR = {
  fr: {
    validateAnswer: 'Valider ma réponse',
    validateSelection: 'Valider ma sélection',
    trueOrFalse: 'Vrai ou faux ?',
    true: 'Vrai',
    false: 'Faux',
    itemOf: (n: number, total: number) => `Élément ${n} sur ${total}`,
    restartSorting: 'Recommencer le classement',
    restartMatching: 'Recommencer les associations',
    restartOrder: 'Recommencer l’ordre',
    quoteOpen: '« ',
    quoteClose: ' »',
  },
  en: {
    validateAnswer: 'Check my answer',
    validateSelection: 'Check my selection',
    trueOrFalse: 'True or false?',
    true: 'True',
    false: 'False',
    itemOf: (n: number, total: number) => `Item ${n} of ${total}`,
    restartSorting: 'Start the sorting over',
    restartMatching: 'Start the matching over',
    restartOrder: 'Start the order over',
    quoteOpen: '“',
    quoteClose: '”',
  },
};

/** Textes d’interface dans la langue courante. */
function useStr() {
  return pickStr(STR, useLocale());
}

/**
 * Rendu générique d'un exercice v2 (7 types).
 *
 * - L'utilisateur répond, puis la correction et le feedback (verbatim)
 *   sont révélés. Le feedback s'affiche toujours, réponse juste ou fausse :
 *   c'est le cœur pédagogique.
 * - En mode quiz (hideFeedback), on enregistre la réponse SANS révéler
 *   la correction : elle arrive à la fin du quiz.
 * - `onAnswered` remonte { correct, value } au player. `value` est
 *   stockée durablement pour les auto-positionnements.
 */
export type ExerciseResult = {
  correct?: boolean;
  value: StoredExerciseAnswer;
};

export function ExerciseView({
  exercice,
  profile,
  hideFeedback = false,
  onAnswered,
}: {
  exercice: Exercice;
  profile: UserProfile;
  hideFeedback?: boolean;
  onAnswered: (r: ExerciseResult) => void;
}) {
  const locale = useLocale();
  const g = (t: string | undefined) => genderize(t, profile, locale);

  switch (exercice.type) {
    case 'qcm':
      return (
        <QcmView exo={exercice} g={g} hideFeedback={hideFeedback} onAnswered={onAnswered} />
      );
    case 'vrai_faux':
      return (
        <VraiFauxView exo={exercice} g={g} hideFeedback={hideFeedback} onAnswered={onAnswered} />
      );
    case 'qcm_multi':
      return (
        <QcmMultiView exo={exercice} g={g} hideFeedback={hideFeedback} onAnswered={onAnswered} />
      );
    case 'tri':
      return <TriView exo={exercice} g={g} onAnswered={onAnswered} />;
    case 'association':
      return <AssociationView exo={exercice} g={g} onAnswered={onAnswered} />;
    case 'remise_en_ordre':
      return <RemiseEnOrdreView exo={exercice} g={g} onAnswered={onAnswered} />;
    case 'auto_positionnement':
      return <AutoPositionnementView exo={exercice} g={g} onAnswered={onAnswered} />;
    default:
      return null;
  }
}

type GFn = (t: string | undefined) => string;

/** Contexte de mise en situation, affiché avant la question.
 *  pre-line : respecte les retours à la ligne des scènes de dialogue. */
function Contexte({ texte, g }: { texte?: string; g: GFn }) {
  if (!texte) return null;
  return (
    <div className={styles.scenario} style={{ whiteSpace: 'pre-line' }}>
      {g(texte)}
    </div>
  );
}

/** Feedback pédagogique, toujours affiché après réponse (hors quiz). */
function Feedback({ texte, g }: { texte?: string; g: GFn }) {
  if (!texte) return null;
  return <div className={styles.qnote}>{capitalizeFirst(g(texte))}</div>;
}

/** Bouton de validation interne à l'exercice (avant lui, la sélection
 *  reste modifiable : on peut corriger un mauvais clic). */
function ValidateButton({
  disabled,
  onClick,
  label,
}: {
  disabled: boolean;
  onClick: () => void;
  label?: string;
}) {
  const s = useStr();
  return (
    <button
      type="button"
      className={styles.next}
      style={{ marginTop: 10 }}
      disabled={disabled}
      onClick={onClick}
    >
      {label ?? s.validateAnswer}
    </button>
  );
}

/* ---------------------------------------------------------------------------
 * QCM
 * -------------------------------------------------------------------------*/

function QcmView({
  exo,
  g,
  hideFeedback,
  onAnswered,
}: {
  exo: ExoQcm;
  g: GFn;
  hideFeedback: boolean;
  onAnswered: (r: ExerciseResult) => void;
}) {
  const [pick, setPick] = useState<number | null>(null);
  const [validated, setValidated] = useState(false);
  const revealed = validated && !hideFeedback;

  function choose(i: number) {
    if (validated) return;
    setPick(i);
    // Mode quiz : pas de bouton valider, la sélection reste modifiable
    // jusqu'au "Continuer" ; chaque changement ré-émet la réponse et le
    // player ne garde que la dernière.
    if (hideFeedback) onAnswered({ correct: i === exo.bonneReponse, value: i });
  }

  function validate() {
    if (pick === null || validated) return;
    setValidated(true);
    onAnswered({ correct: pick === exo.bonneReponse, value: pick });
  }

  return (
    <div>
      <Contexte texte={exo.contexte} g={g} />
      <h2 className={styles.q}>{g(exo.question)}</h2>
      {exo.options.map((opt, i) => {
        let cls = styles.opt;
        if (revealed && i === exo.bonneReponse) cls += ` ${styles.good}`;
        else if (revealed && i === pick) cls += ` ${styles.bad}`;
        else if (!revealed && i === pick) cls += ` ${styles.pick}`;
        return (
          <button key={i} type="button" className={cls} onClick={() => choose(i)}>
            {g(opt)}
          </button>
        );
      })}
      {!hideFeedback && !validated && (
        <ValidateButton disabled={pick === null} onClick={validate} />
      )}
      {revealed && <Feedback texte={exo.feedback} g={g} />}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Vrai / Faux
 * -------------------------------------------------------------------------*/

function VraiFauxView({
  exo,
  g,
  hideFeedback,
  onAnswered,
}: {
  exo: ExoVraiFaux;
  g: GFn;
  hideFeedback: boolean;
  onAnswered: (r: ExerciseResult) => void;
}) {
  const s = useStr();
  const [pick, setPick] = useState<boolean | null>(null);
  const [validated, setValidated] = useState(false);
  const revealed = validated && !hideFeedback;

  function choose(v: boolean) {
    if (validated) return;
    setPick(v);
    if (hideFeedback) onAnswered({ correct: v === exo.bonneReponse, value: v });
  }

  function validate() {
    if (pick === null || validated) return;
    setValidated(true);
    onAnswered({ correct: pick === exo.bonneReponse, value: pick });
  }

  return (
    <div>
      <Contexte texte={exo.contexte} g={g} />
      <p className={styles.qKicker}>{s.trueOrFalse}</p>
      <h2 className={styles.q}>{s.quoteOpen}{g(exo.affirmation)}{s.quoteClose}</h2>
      {[true, false].map((v) => {
        let cls = styles.opt;
        if (revealed && v === exo.bonneReponse) cls += ` ${styles.good}`;
        else if (revealed && v === pick) cls += ` ${styles.bad}`;
        else if (!revealed && v === pick) cls += ` ${styles.pick}`;
        return (
          <button key={String(v)} type="button" className={cls} onClick={() => choose(v)}>
            {v ? s.true : s.false}
          </button>
        );
      })}
      {!hideFeedback && !validated && (
        <ValidateButton disabled={pick === null} onClick={validate} />
      )}
      {revealed && <Feedback texte={exo.feedback} g={g} />}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * QCM multi (plusieurs bonnes réponses)
 * -------------------------------------------------------------------------*/

function QcmMultiView({
  exo,
  g,
  hideFeedback,
  onAnswered,
}: {
  exo: ExoQcmMulti;
  g: GFn;
  hideFeedback: boolean;
  onAnswered: (r: ExerciseResult) => void;
}) {
  const s = useStr();
  const [picks, setPicks] = useState<number[]>([]);
  const [validated, setValidated] = useState(false);
  const revealed = validated && !hideFeedback;

  function toggle(i: number) {
    if (validated) return;
    setPicks((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  }

  function validate() {
    if (validated || picks.length === 0) return;
    setValidated(true);
    const sorted = [...picks].sort();
    const good = [...exo.bonnesReponses].sort();
    const correct =
      sorted.length === good.length && sorted.every((v, i) => v === good[i]);
    onAnswered({ correct, value: sorted });
  }

  return (
    <div>
      <Contexte texte={exo.contexte} g={g} />
      <h2 className={styles.q}>{g(exo.question)}</h2>
      {exo.options.map((opt, i) => {
        let cls = styles.opt;
        if (revealed) {
          if (exo.bonnesReponses.includes(i)) cls += ` ${styles.good}`;
          else if (picks.includes(i)) cls += ` ${styles.bad}`;
        } else if (picks.includes(i)) {
          cls += ` ${styles.pick}`;
        }
        return (
          <button key={i} type="button" className={cls} onClick={() => toggle(i)}>
            {g(opt)}
          </button>
        );
      })}
      {!validated && (
        <button
          type="button"
          className={styles.next}
          style={{ marginTop: 10 }}
          disabled={picks.length === 0}
          onClick={validate}
        >
          {s.validateSelection}
        </button>
      )}
      {revealed && <Feedback texte={exo.feedback} g={g} />}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Tri en 2 catégories, item par item, tapable au pouce
 * -------------------------------------------------------------------------*/

function TriView({
  exo,
  g,
  onAnswered,
}: {
  exo: ExoTri;
  g: GFn;
  onAnswered: (r: ExerciseResult) => void;
}) {
  const s = useStr();
  const [answers, setAnswers] = useState<number[]>([]);
  const done = answers.length === exo.items.length;
  const current = answers.length;

  function choose(cat: number) {
    if (done) return;
    const next = [...answers, cat];
    setAnswers(next);
    if (next.length === exo.items.length) {
      const correct = next.every((c, i) => c === exo.items[i].categorie);
      onAnswered({ correct, value: next });
    }
  }

  return (
    <div>
      <Contexte texte={exo.contexte} g={g} />
      <h2 className={styles.q}>{g(exo.consigne)}</h2>

      {!done && (
        <>
          <div className={styles.phrase}>{g(exo.items[current].texte)}</div>
          <div className={styles.opts4}>
            {exo.categories.map((cat, ci) => (
              <button
                key={ci}
                type="button"
                className={styles.opt4}
                onClick={() => choose(ci)}
              >
                {g(cat)}
              </button>
            ))}
          </div>
          <p className={styles.microNote}>
            {s.itemOf(current + 1, exo.items.length)}
          </p>
          {answers.length > 0 && (
            <button
              type="button"
              className={styles.link}
              onClick={() => setAnswers([])}
            >
              {s.restartSorting}
            </button>
          )}
        </>
      )}

      {done && (
        <>
          {exo.items.map((item, i) => {
            const ok = answers[i] === item.categorie;
            return (
              <div
                key={i}
                className={`${styles.opt} ${ok ? styles.good : styles.bad}`}
                style={{ cursor: 'default' }}
              >
                {g(item.texte)}
                <span style={{ display: 'block', fontSize: 11.5, marginTop: 3, opacity: 0.8 }}>
                  {ok
                    ? g(exo.categories[item.categorie])
                    : `${g(exo.categories[answers[i]])} → ${g(exo.categories[item.categorie])}`}
                </span>
              </div>
            );
          })}
          <Feedback texte={exo.feedback} g={g} />
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Association gauche → droite, élément par élément
 * -------------------------------------------------------------------------*/

function AssociationView({
  exo,
  g,
  onAnswered,
}: {
  exo: ExoAssociation;
  g: GFn;
  onAnswered: (r: ExerciseResult) => void;
}) {
  const s = useStr();
  const [picks, setPicks] = useState<number[]>([]); // picks[i] = index droite choisi pour gauche[i]
  const done = picks.length === exo.gauche.length;
  const current = picks.length;

  const expected = useMemo(() => {
    const map = new Map<number, number>();
    for (const [gi, di] of exo.paires) map.set(gi, di);
    return map;
  }, [exo.paires]);

  function choose(di: number) {
    if (done || picks.includes(di)) return;
    const next = [...picks, di];
    setPicks(next);
    if (next.length === exo.gauche.length) {
      const correct = next.every((d, i) => expected.get(i) === d);
      onAnswered({ correct, value: next });
    }
  }

  return (
    <div>
      <Contexte texte={exo.contexte} g={g} />
      <h2 className={styles.q}>{g(exo.consigne)}</h2>

      {!done && (
        <>
          <div className={styles.phrase}>{g(exo.gauche[current])}</div>
          {exo.droite.map((d, di) => {
            const used = picks.includes(di);
            return (
              <button
                key={di}
                type="button"
                className={styles.opt}
                style={used ? { opacity: 0.35, cursor: 'default' } : undefined}
                disabled={used}
                onClick={() => choose(di)}
              >
                {g(d)}
              </button>
            );
          })}
          <p className={styles.microNote}>
            {s.itemOf(current + 1, exo.gauche.length)}
          </p>
          {picks.length > 0 && (
            <button
              type="button"
              className={styles.link}
              onClick={() => setPicks([])}
            >
              {s.restartMatching}
            </button>
          )}
        </>
      )}

      {done && (
        <>
          {exo.gauche.map((gs, i) => {
            const ok = expected.get(i) === picks[i];
            return (
              <div
                key={i}
                className={`${styles.opt} ${ok ? styles.good : styles.bad}`}
                style={{ cursor: 'default' }}
              >
                {g(gs)}
                <span style={{ display: 'block', fontSize: 11.5, marginTop: 3, opacity: 0.8 }}>
                  {ok
                    ? g(exo.droite[picks[i]])
                    : `${g(exo.droite[picks[i]])} → ${g(exo.droite[expected.get(i) ?? 0])}`}
                </span>
              </div>
            );
          })}
          <Feedback texte={exo.feedback} g={g} />
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Remise en ordre, tap dans l'ordre
 * -------------------------------------------------------------------------*/

function RemiseEnOrdreView({
  exo,
  g,
  onAnswered,
}: {
  exo: ExoRemiseEnOrdre;
  g: GFn;
  onAnswered: (r: ExerciseResult) => void;
}) {
  const s = useStr();
  const [order, setOrder] = useState<number[]>([]); // indices tapés dans l'ordre
  const done = order.length === exo.items.length;

  function tap(i: number) {
    if (done || order.includes(i)) return;
    const next = [...order, i];
    setOrder(next);
    if (next.length === exo.items.length) {
      const correct = next.every((v, k) => v === exo.ordreCorrect[k]);
      onAnswered({ correct, value: next });
    }
  }

  function resetOrder() {
    if (done) return;
    setOrder([]);
  }

  return (
    <div>
      <Contexte texte={exo.contexte} g={g} />
      <h2 className={styles.q}>{g(exo.consigne)}</h2>
      {exo.items.map((item, i) => {
        const pos = order.indexOf(i);
        const picked = pos !== -1;
        let cls = styles.opt;
        if (done) {
          const ok = exo.ordreCorrect[pos] === i;
          cls += ` ${ok ? styles.good : styles.bad}`;
        } else if (picked) {
          cls += ` ${styles.pick}`;
        }
        return (
          <button key={i} type="button" className={cls} onClick={() => tap(i)}>
            {picked && <b style={{ marginRight: 8 }}>{pos + 1}.</b>}
            {g(item)}
          </button>
        );
      })}
      {!done && order.length > 0 && (
        <button type="button" className={styles.link} onClick={resetOrder}>
          {s.restartOrder}
        </button>
      )}
      {done && <Feedback texte={exo.feedback} g={g} />}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Auto-positionnement, pas de bonne réponse, feedback qui éclaire
 * -------------------------------------------------------------------------*/

function AutoPositionnementView({
  exo,
  g,
  onAnswered,
}: {
  exo: ExoAutoPositionnement;
  g: GFn;
  onAnswered: (r: ExerciseResult) => void;
}) {
  // pick : index d'option, ou 'autre' pour l'option facultative "Autre"
  const [pick, setPick] = useState<number | 'autre' | null>(null);
  const [validated, setValidated] = useState(false);

  function choose(i: number | 'autre') {
    if (validated) return;
    setPick(i);
  }

  function validate() {
    if (pick === null || validated) return;
    setValidated(true);
    onAnswered({ value: pick });
  }

  const feedback = (() => {
    if (!validated || pick === null) return undefined;
    if (pick === 'autre') return exo.autre?.feedback ?? exo.feedbackCommun;
    return exo.feedbacksParOption?.[pick] ?? exo.feedbackCommun;
  })();

  return (
    <div>
      <Contexte texte={exo.contexte} g={g} />
      <h2 className={styles.q}>{g(exo.question)}</h2>
      {exo.options.map((opt, i) => {
        let cls = styles.opt;
        if (pick === i) cls += ` ${styles.pick}`;
        return (
          <button
            key={i}
            type="button"
            className={cls}
            style={validated && pick !== i ? { opacity: 0.45 } : undefined}
            onClick={() => choose(i)}
          >
            {g(opt)}
          </button>
        );
      })}
      {exo.autre && (
        <button
          type="button"
          className={`${styles.opt} ${pick === 'autre' ? styles.pick : ''}`}
          style={{
            fontStyle: 'italic',
            ...(validated && pick !== 'autre' ? { opacity: 0.45 } : {}),
          }}
          onClick={() => choose('autre')}
        >
          {g(exo.autre.label)}
        </button>
      )}
      {!validated && <ValidateButton disabled={pick === null} onClick={validate} />}
      {validated && <Feedback texte={feedback} g={g} />}
    </div>
  );
}
