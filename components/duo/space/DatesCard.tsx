'use client';
import { useMemo } from 'react';
import Link from 'next/link';
import { useProgrammeStore } from '../../../app/[locale]/programme/lib/store';
import { upcoming, startOfDay, daysBetween, countdownLabel, formatLongDate } from '../../../app/[locale]/programme/lib/dates';
import styles from '../../../app/[locale]/programme/programme.module.css';
import { useLocale } from '../../i18n/LocaleProvider';
import { localePath, pick } from '../../../lib/i18n';
import { nameOr } from '../../../lib/duo/strings';
import { useDuo } from '../DuoProvider';

const STR = {
  fr: {
    title: 'Vos dates à venir',
    sub: 'Tes dates et celles de l’autre, réunies. Les fêtes ne sont pas comptées ici.',
    empty: 'Rien de prévu dans les 90 prochains jours.',
    from: (n: string) => `de ${n}`,
    open: 'Ouvrir le calendrier',
    note: 'Tes dates sont partagées automatiquement avec ton duo. Dans le calendrier, tu peux garder une date pour toi.',
  },
  en: {
    title: 'Your upcoming dates',
    sub: 'Your dates and theirs, together. Holidays are not counted here.',
    empty: 'Nothing planned in the next 90 days.',
    from: (n: string) => `from ${n}`,
    open: 'Open the calendar',
    note: 'Your dates are shared automatically with your duo. In the calendar, you can keep a date to yourself.',
  },
};

export function DatesCard() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const duo = useDuo();
  const dates = useProgrammeStore((st) => st.dates);
  const partnerName = nameOr(duo.partner?.display_name, locale);
  const today = useMemo(() => startOfDay(new Date()), []);
  const list = useMemo(() => upcoming([...dates, ...duo.partnerDates], [], locale, today, 90).slice(0, 6), [dates, duo.partnerDates, locale, today]);

  return (
    <div className={styles.card}>
      <h3>{s.title}</h3>
      <div className={styles.hSub}>{s.sub}</div>
      {list.length === 0 ? (
        <p className="du-muted" style={{ margin: 0 }}>
          {s.empty}
        </p>
      ) : (
        <ul className="du-dates">
          {list.map((o) => (
            <li key={`${o.iso}-${o.item?.id ?? o.title}`}>
              <span className="emo" aria-hidden="true">
                {o.emoji}
              </span>
              <div className="body">
                <div className="title">{o.title}</div>
                <div className="meta">
                  {formatLongDate(o.date, locale)}
                  {o.item?.owner ? ` · ${s.from(o.item.owner || partnerName)}` : ''}
                </div>
              </div>
              <span className="when">{countdownLabel(daysBetween(today, o.date), locale)}</span>
            </li>
          ))}
        </ul>
      )}
      <Link href={p('/programme/calendrier')} className={styles.link} style={{ display: 'inline-block', marginTop: 12 }}>
        {s.open}
      </Link>
      <p className="du-muted">{s.note}</p>
    </div>
  );
}
