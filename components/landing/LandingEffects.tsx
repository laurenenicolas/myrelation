'use client';
import { useEffect } from 'react';
import { useLocale } from '../i18n/LocaleProvider';

/**
 * Effets de la landing (repris du script inline de l'ancien landing.html) :
 * apparition au scroll des blocs .reveal et compteurs animés .count-up.
 * Ne rend rien.
 */
export function LandingEffects() {
  const locale = useLocale();
  useEffect(() => {
    // reveal on scroll
    const revealItems = Array.from(document.querySelectorAll<HTMLElement>('.lp .reveal'));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    revealItems.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        el.classList.add('is-visible');
      } else {
        io.observe(el);
      }
    });
    // safety net: if anything is still hidden after 1.5s, force show
    const safety = window.setTimeout(
      () => revealItems.forEach((el) => el.classList.add('is-visible')),
      1500,
    );

    // count-up
    const countObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          const target = parseFloat(el.dataset.target ?? '0');
          const suffix = el.dataset.suffix || '';
          const dur = 1400;
          const start = performance.now();
          const fmt = (n: number) =>
            target >= 1000 ? Math.round(n).toLocaleString(locale === 'en' ? 'en-US' : 'fr-FR') : Math.round(n).toString();
          const tick = (t: number) => {
            const p = Math.min(1, (t - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = fmt(target * eased) + suffix;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          countObs.unobserve(el);
        });
      },
      { threshold: 0.1 },
    );
    document.querySelectorAll('.lp .count-up').forEach((el) => countObs.observe(el));

    return () => {
      window.clearTimeout(safety);
      io.disconnect();
      countObs.disconnect();
    };
  }, [locale]);

  return null;
}
