'use client';
import { useEffect, useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { pick } from '../../lib/i18n';
import { INSTALLED_EVENT, INSTALL_AVAILABLE_EVENT, OPEN_INSTALL_EVENT, getInstallPrompt, isIos, isStandalone } from '../../lib/pwa';

const STR = {
  fr: { label: 'Installer l’application' },
  en: { label: 'Install the app' },
};

/**
 * Lien « Installer l'application » des pieds de page : toujours disponible,
 * même après avoir fermé le bandeau. Il rouvre le parcours d'installation
 * (InstallBanner). Invisible si l'application est déjà installée ou si le
 * navigateur ne sait pas installer.
 */
export function InstallLink({ className, asListItem = false }: { className?: string; asListItem?: boolean }) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const decide = () => setVisible(!isStandalone() && (isIos() || !!getInstallPrompt()));
    decide();
    const hide = () => setVisible(false);
    window.addEventListener(INSTALL_AVAILABLE_EVENT, decide);
    window.addEventListener(INSTALLED_EVENT, hide);
    return () => {
      window.removeEventListener(INSTALL_AVAILABLE_EVENT, decide);
      window.removeEventListener(INSTALLED_EVENT, hide);
    };
  }, []);

  if (!visible) return null;
  const button = (
    <button type="button" className={className} style={{ font: 'inherit', background: 'none', border: 0, padding: 0, cursor: 'pointer', textAlign: 'left' }} onClick={() => window.dispatchEvent(new Event(OPEN_INSTALL_EVENT))}>
      {s.label}
    </button>
  );
  // Dans une liste : l'élément <li> n'existe que si le lien est visible (pas de ligne vide).
  return asListItem ? <li>{button}</li> : button;
}
