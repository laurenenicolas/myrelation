'use client';
import { useEffect, useState } from 'react';
import { useProgrammeStore } from '../../../app/[locale]/programme/lib/store';
import { useLocale } from '../../i18n/LocaleProvider';
import { pick } from '../../../lib/i18n';
import type { Backup } from '../../../lib/duo/types';
import { useDuo } from '../DuoProvider';

const STR = {
  fr: {
    text: (d: string) => `Nouvel appareil ? On a retrouvé une sauvegarde de ton test et de ton programme du ${d}.`,
    restore: 'Restaurer ici',
    later: 'Plus tard',
  },
  en: {
    text: (d: string) => `New device? We found a backup of your test and program from ${d}.`,
    restore: 'Restore here',
    later: 'Later',
  },
};

/** Sur un appareil vierge, propose de reprendre la sauvegarde du compte. */
export function RestoreBanner() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const duo = useDuo();
  const hasCompletedQuiz = useProgrammeStore((st) => st.hasCompletedQuiz);
  const [backup, setBackup] = useState<Backup | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const eligible = (duo.status === 'solo' || duo.status === 'linked') && !hasCompletedQuiz;

  useEffect(() => {
    if (!eligible) return;
    duo
      .loadBackup()
      .then((b) => {
        if (b && (b.programme || b.quiz)) setBackup(b);
      })
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eligible]);

  if (!eligible || !backup || dismissed) return null;
  const d = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long' }).format(new Date(backup.updated_at));
  return (
    <div className="du-banner" role="status">
      <span style={{ flex: 1 }}>{s.text(d)}</span>
      <button type="button" className="du-btn du-btn-sm du-btn-primary" onClick={() => duo.restoreBackup(backup)}>
        {s.restore}
      </button>
      <button type="button" className="du-btn du-btn-sm" onClick={() => setDismissed(true)}>
        {s.later}
      </button>
    </div>
  );
}
