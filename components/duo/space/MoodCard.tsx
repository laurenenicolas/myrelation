'use client';
import { useProgrammeStore } from '../../../app/[locale]/programme/lib/store';
import { getMeteo } from '../../../app/[locale]/programme/lib/meteo';
import { genderize } from '../../../app/[locale]/programme/lib/accord';
import { WeatherIcon } from '../../../app/[locale]/programme/components/WeatherIcon';
import styles from '../../../app/[locale]/programme/programme.module.css';
import { useLocale } from '../../i18n/LocaleProvider';
import { pick } from '../../../lib/i18n';
import { nameOr, todayIso } from '../../../lib/duo/strings';
import { useDuo } from '../DuoProvider';

const STR = {
  fr: {
    title: 'Votre météo du jour',
    sub: 'Chacun donne la sienne. L’autre la voit, sans commentaire ni jugement.',
    me: 'Toi',
    notYet: 'pas encore répondu',
    notYetMe: 'Choisis ta météo :',
    week: 'Les 7 derniers jours',
    legend: 'Légende',
    days: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
    rowMe: 'toi',
  },
  en: {
    title: 'Your weather today',
    sub: 'Each of you shares theirs. The other sees it, without comment or judgment.',
    me: 'You',
    notYet: 'no answer yet',
    notYetMe: 'Pick your weather:',
    week: 'The last 7 days',
    legend: 'Legend',
    days: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    rowMe: 'you',
  },
};

/** Libellé neutre pour l'autre (on ne connaît pas son genre) : forme masculine + point médian. */
function neutralLabel(label: string): string {
  return label.replace(/⟨([^|⟩]*)\|([^⟩]*)⟩/g, (_, fem: string, masc: string) => (fem === masc ? masc : `${masc}·e`));
}

export function MoodCard() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const duo = useDuo();
  const meteo = getMeteo(locale);
  const profile = useProgrammeStore((st) => st.profile);
  const meteoHistory = useProgrammeStore((st) => st.meteoHistory);
  const addMeteo = useProgrammeStore((st) => st.addMeteo);
  const today = todayIso();
  const mine = meteoHistory.find((m) => m.date === today)?.value ?? null;
  const partnerValue = duo.today?.partner_mood?.value ?? null;
  const partnerName = nameOr(duo.partner?.display_name, locale);
  const myName = profile.firstName && profile.firstName !== 'toi' ? profile.firstName : s.me;
  const label = (idx: number | null, neutral: boolean) => {
    if (idx === null) return null;
    const opt = meteo.options.find((o) => o.key === idx);
    if (!opt) return null;
    return neutral ? neutralLabel(opt.label) : genderize(opt.label, profile, locale);
  };
  const week = duo.today?.week ?? [];

  return (
    <div className={styles.card}>
      <h3>{s.title}</h3>
      <div className={styles.hSub}>{s.sub}</div>
      <div className="du-two">
        <div className="du-person">
          <p className="du-person-name">{myName}</p>
          {mine !== null ? (
            <div className="du-mood">
              <WeatherIcon idx={mine} />
              <span>{label(mine, false)}</span>
            </div>
          ) : (
            <div className="du-mood du-mood-empty">{s.notYetMe}</div>
          )}
          <div className={styles.wRow} style={{ marginTop: 10 }}>
            {meteo.options.map((w) => (
              <button
                key={w.key}
                type="button"
                className={`${styles.wChip} ${mine === w.key ? styles.sel : ''}`}
                onClick={() => addMeteo(w.key)}
                aria-pressed={mine === w.key}
                style={{ padding: '8px 2px', fontSize: 10.5 }}
              >
                <WeatherIcon idx={w.key} />
                {genderize(w.label, profile, locale)}
              </button>
            ))}
          </div>
        </div>
        <div className="du-person">
          <p className="du-person-name">{partnerName}</p>
          {partnerValue !== null ? (
            <div className="du-mood">
              <WeatherIcon idx={partnerValue} />
              <span>{label(partnerValue, true)}</span>
            </div>
          ) : (
            <div className="du-mood du-mood-empty">{s.notYet}</div>
          )}
        </div>
      </div>

      {week.length > 0 ? (
        <>
          <p className="du-person-name" style={{ margin: '16px 0 6px' }}>
            {s.week}
          </p>
          <div className="du-week" aria-label={s.week}>
            {week.map((w) => {
              const [y, m, d] = w.day.split('-').map(Number);
              const wd = new Date(y, m - 1, d).getDay();
              return (
                <div key={w.day} className="du-week-cell">
                  <span className="du-week-day">{s.days[wd]}</span>
                  <span className={`du-week-dot ${w.me !== null ? `m${w.me}` : ''}`} title={`${s.rowMe}${w.me !== null ? ` · ${label(w.me, false)}` : ''}`} />
                  <span className={`du-week-dot ${w.partner !== null ? `m${w.partner}` : ''}`} title={`${partnerName}${w.partner !== null ? ` · ${label(w.partner, true)}` : ''}`} />
                </div>
              );
            })}
          </div>
          <div className="du-legend" aria-hidden="true">
            {meteo.options.map((o) => (
              <span key={o.key}>
                <i className={`du-week-dot m${o.key}`} style={{ width: 10, height: 10 }} />
                {neutralLabel(o.label)}
              </span>
            ))}
          </div>
          <p className="du-muted" style={{ marginTop: 6 }}>
            {locale === 'en' ? `Top row: you. Bottom row: ${partnerName}.` : `Ligne du haut : toi. Ligne du bas : ${partnerName}.`}
          </p>
        </>
      ) : null}
    </div>
  );
}
