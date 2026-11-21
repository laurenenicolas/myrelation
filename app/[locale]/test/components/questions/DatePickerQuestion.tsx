'use client';
import { useEffect, useState } from 'react';
import type { Question, Answer } from '../../lib/types';
import { useQuizStore } from '../../lib/store';
import { useLocale } from '../../../../../components/i18n/LocaleProvider';
import { pick } from '../../../../../lib/i18n';

const STR = {
  fr: {
    months: [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
    ],
    day: 'Jour',
    month: 'Mois',
    year: 'Année',
    tooYoungTitle: 'Le test s’adresse aux personnes de 15 ans et plus.',
    tooYoungBody:
      ' Il aborde la vie de couple, y compris l’intimité, et garde tes réponses sur ton appareil : on préfère t’attendre un peu. Merci d’avoir eu envie de le passer, à bientôt.',
    inconsistentTitle: 'Une des deux dates ne colle pas.',
    inconsistentBody:
      ' D’après cette date de naissance, vous seriez en couple depuis avant tes 13 ans. Vérifie-la, ou reviens corriger la date de début du couple.',
  },
  en: {
    months: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ],
    day: 'Day',
    month: 'Month',
    year: 'Year',
    tooYoungTitle: 'The test is for people aged 15 and over.',
    tooYoungBody:
      ' It covers life as a couple, including intimacy, and keeps your answers on your device: we would rather wait for you a little. Thank you for wanting to take it, see you soon.',
    inconsistentTitle: 'One of the two dates does not add up.',
    inconsistentBody:
      ' With this date of birth, your relationship would have started before you were 13. Check it, or go back and fix the relationship start date.',
  },
};

type PickerStyle = 'dropdown_day_month_year' | 'dropdown_month_year';

function parseIso(v: unknown): { day: string; month: string; year: string } {
  if (typeof v !== 'string') return { day: '', month: '', year: '' };
  // Accept yyyy-mm-dd OR yyyy-mm
  const m3 = v.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m3) return { year: m3[1], month: m3[2], day: m3[3] };
  const m2 = v.match(/^(\d{4})-(\d{2})$/);
  if (m2) return { year: m2[1], month: m2[2], day: '' };
  return { day: '', month: '', year: '' };
}

export function DatePickerQuestion({
  question,
  current,
  onAnswer,
}: {
  question: Question;
  current?: Answer;
  onAnswer: (a: Omit<Answer, 'answeredAt' | 'questionId'>) => void;
}) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const pickerStyle: PickerStyle =
    ((question as unknown as { picker_style?: PickerStyle }).picker_style) ??
    'dropdown_day_month_year';
  const showDay = pickerStyle !== 'dropdown_month_year';

  const initial = parseIso(current?.value);
  const [day, setDay] = useState<string>(initial.day);
  const [month, setMonth] = useState<string>(initial.month);
  const [year, setYear] = useState<string>(initial.year);

  const now = new Date();
  const currentYear = now.getFullYear();
  const years: string[] = [];
  for (let y = currentYear; y >= currentYear - 100; y--) years.push(String(y));
  const days: string[] = [];
  for (let d = 1; d <= 31; d++) days.push(String(d).padStart(2, '0'));

  /**
   * Âge minimum pour passer le test : 15 ans (âge du consentement numérique en
   * France, cf. CGU et politique de confidentialité). Ne concerne que la date
   * de naissance de la personne qui répond (Q1), pas celle du ou de la
   * partenaire. En dessous, la réponse n'est pas enregistrée : le test ne peut
   * pas continuer, et un message l'explique sans jugement.
   */
  const MIN_AGE = 15;
  const isUserBirthdate = question.id === 'Q1';
  let age: number | undefined;
  let birthDate: Date | undefined;
  if (isUserBirthdate && month && year && (!showDay || day)) {
    const birth = new Date(Number(year), Number(month) - 1, showDay ? Number(day) : 1);
    if (!isNaN(birth.getTime())) {
      birthDate = birth;
      age = now.getFullYear() - birth.getFullYear();
      const beforeBirthday =
        now.getMonth() < birth.getMonth() ||
        (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate());
      if (beforeBirthday) age -= 1;
    }
  }
  const tooYoung = age !== undefined && age < MIN_AGE;
  const clearAnswerById = useQuizStore((s) => s.clearAnswerById);

  /**
   * Cohérence avec le début du couple (Q0, demandé avant) : on ne peut pas
   * être en couple depuis avant ses 13 ans. Sinon « ensemble depuis 33 ans »
   * passait pour une personne de 33 ans.
   */
  const coupleStart = useQuizStore((s) => s.answers.Q0?.value);
  let inconsistent = false;
  if (birthDate && typeof coupleStart === 'string') {
    const m = coupleStart.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
    if (m) {
      const start = new Date(Number(m[1]), Number(m[2]) - 1, m[3] ? Number(m[3]) : 1);
      const thirteen = new Date(birthDate.getFullYear() + 13, birthDate.getMonth(), birthDate.getDate());
      inconsistent = !isNaN(start.getTime()) && start < thirteen;
    }
  }

  useEffect(() => {
    if (tooYoung || inconsistent) {
      // Une date valide saisie avant ne doit pas permettre de continuer.
      clearAnswerById(question.id);
      return;
    }
    if (showDay) {
      if (day && month && year) {
        onAnswer({ value: `${year}-${month}-${day}` });
      }
    } else {
      if (month && year) {
        onAnswer({ value: `${year}-${month}` });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, month, year, tooYoung, inconsistent]);

  const selectClass =
    'w-full appearance-none px-4 py-3.5 rounded-2xl border border-[#E8E2DA] bg-white text-[15px] text-[#2A2A2A] focus:border-[#E63E5C] focus:outline-none cursor-pointer';

  return (
    <div className="space-y-3">
      <div className={`grid ${showDay ? 'grid-cols-3' : 'grid-cols-2'} gap-2`}>
        {showDay && (
          <div className="relative">
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className={selectClass}
              aria-label={s.day}
            >
              <option value="">{s.day}</option>
              {days.map((d) => (
                <option key={d} value={d}>
                  {parseInt(d, 10)}
                </option>
              ))}
            </select>
            <Chevron />
          </div>
        )}
        <div className="relative">
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className={selectClass}
            aria-label={s.month}
          >
            <option value="">{s.month}</option>
            {s.months.map((m, i) => (
              <option key={i} value={String(i + 1).padStart(2, '0')}>
                {m}
              </option>
            ))}
          </select>
          <Chevron />
        </div>
        <div className="relative">
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className={selectClass}
            aria-label={s.year}
          >
            <option value="">{s.year}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <Chevron />
        </div>
      </div>
      {tooYoung && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-white border border-[#E8E2DA] text-[14px] text-[#2A2A2A] leading-relaxed"
        >
          <strong>{s.tooYoungTitle}</strong>
          {s.tooYoungBody}
        </div>
      )}
      {!tooYoung && inconsistent && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-white border border-[#E8E2DA] text-[14px] text-[#2A2A2A] leading-relaxed"
        >
          <strong>{s.inconsistentTitle}</strong>
          {s.inconsistentBody}
        </div>
      )}
    </div>
  );
}

function Chevron() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A5A5A] pointer-events-none"
    >
      <path
        d="m6 9 6 6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
