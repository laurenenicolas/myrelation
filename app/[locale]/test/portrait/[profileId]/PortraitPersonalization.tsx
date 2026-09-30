'use client';

import { useEffect, useState } from 'react';
import { useQuizStore } from '../../lib/store';
import { calculateQuizResults } from '../../lib/scoring';
import {
  getPortraitAgeAdaptation,
  getDistanceBanner,
  getAgeGapBanner,
} from '../../lib/narrative';
import { formatDuration } from '../../lib/duration';
import { useLocale } from '../../../../../components/i18n/LocaleProvider';
import { pick } from '../../../../../lib/i18n';

const STR = {
  fr: {
    forName: (name: string) => `Pour ${name} spécifiquement`,
    you: 'toi',
    title: 'Ce portrait, dans ta réalité',
    togetherFor: 'Ensemble depuis',
    youAge: (n: number) => `Toi : ${n} ans`,
    partnerAge: (name: string, n: number) => `${name} : ${n} ans`,
    partnerFallback: 'Partenaire',
  },
  en: {
    forName: (name: string) => `For ${name} specifically`,
    you: 'you',
    title: 'This profile, in your reality',
    togetherFor: 'Together for',
    youAge: (n: number) => `You: ${n} years old`,
    partnerAge: (name: string, n: number) => `${name}: ${n} years old`,
    partnerFallback: 'Partner',
  },
};

/**
 * Section client-side ajoutée à la page portrait (rendue server-side et
 * static via generateStaticParams). Lit le store du quiz une fois hydraté,
 * recalcule les résultats, et affiche une mini-section "Pour toi
 * spécifiquement" avec :
 *   - une adaptation de tonalité selon la tranche d'âge
 *   - une bannière distance si pertinente
 *   - une bannière écart d'âge si pertinente
 *   - un rappel de la durée de couple
 *
 * Si l'utilisateur arrive sur ce portrait sans avoir fait le quiz
 * (lien direct, navigation depuis une autre page), on n'affiche RIEN.
 * La page reste pleinement utile en mode "consultation pure".
 *
 * Couleurs passées en props pour rester aligné avec la palette du pattern.
 */
export function PortraitPersonalization({
  tint,
  primary,
  deep,
}: {
  tint: string;
  primary: string;
  deep: string;
}) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const answers = useQuizStore((st) => st.answers);
  const startedAt = useQuizStore((st) => st.startedAt);
  const branchesTriggered = useQuizStore((st) => st.branchesTriggered);

  // Hydratation : on attend que le client soit prêt pour éviter le mismatch
  // SSR/CSR. La page reste fonctionnelle sans ce bloc, il s'ajoute juste si
  // les données sont là.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) return null;

  // Pas de quiz fait → on ne montre rien (la page portrait reste utile en
  // consultation pure).
  if (!answers || Object.keys(answers).length < 5) return null;

  const results = calculateQuizResults(answers, {
    startedAt: startedAt ?? Date.now(),
    branchesTriggered,
  });

  const ageAdapt = getPortraitAgeAdaptation(results.toneHints, locale);
  const distanceBanner = getDistanceBanner(
    results.toneHints,
    results.partnerFirstName,
    locale,
  );
  const ageGapBanner = getAgeGapBanner(
    results.toneHints,
    results.partnerFirstName,
    locale,
  );
  const duration = results.relationshipDurationMonths;

  // Rien à dire dans aucun des registres → on ne rend rien.
  if (!ageAdapt && !distanceBanner && !ageGapBanner && duration === undefined) {
    return null;
  }

  return (
    <section
      className="rounded-3xl p-7 space-y-5"
      style={{ background: tint, border: `1px solid ${primary}` }}
    >
      <div>
        <p
          className="text-[11px] uppercase tracking-widest font-semibold"
          style={{ color: deep, opacity: 0.75 }}
        >
          {s.forName(results.userFirstName?.trim() || s.you)}
        </p>
        <h3
          className="mt-1 font-display text-xl"
          style={{
            letterSpacing: '-0.035em',
            color: deep,
            fontWeight: 700,
          }}
        >
          {s.title}
        </h3>
      </div>

      {/* Métadonnées synthétiques en haut */}
      <div className="flex flex-wrap gap-2 text-[12.5px]">
        {duration !== undefined && (
          <span
            className="px-3 py-1 rounded-full bg-white/70 font-medium"
            style={{ color: deep }}
          >
            {s.togetherFor} {formatDuration(duration, locale)}
          </span>
        )}
        {results.userAge !== undefined && (
          <span
            className="px-3 py-1 rounded-full bg-white/70 font-medium"
            style={{ color: deep }}
          >
            {s.youAge(results.userAge)}
          </span>
        )}
        {results.partnerAge !== undefined && (
          <span
            className="px-3 py-1 rounded-full bg-white/70 font-medium"
            style={{ color: deep }}
          >
            {s.partnerAge(results.partnerFirstName?.trim() || s.partnerFallback, results.partnerAge)}
          </span>
        )}
      </div>

      {ageAdapt && (
        <p className="text-[14.5px] text-[#2A2A2A]" style={{ lineHeight: 1.6 }}>
          {ageAdapt}
        </p>
      )}

      {ageGapBanner && (
        <div
          className="rounded-2xl p-4 bg-white/70 space-y-1.5"
          style={{ border: `1px solid ${primary}` }}
        >
          <p
            className="text-[13.5px] font-semibold"
            style={{ color: deep }}
          >
            {ageGapBanner.title}
          </p>
          <p
            className="text-[13.5px] text-[#2A2A2A]"
            style={{ lineHeight: 1.55, margin: 0 }}
          >
            {ageGapBanner.body}
          </p>
        </div>
      )}

      {distanceBanner && (
        <div
          className="rounded-2xl p-4 bg-white/70 space-y-1.5"
          style={{ border: `1px solid ${primary}` }}
        >
          <p
            className="text-[13.5px] font-semibold"
            style={{ color: deep }}
          >
            {distanceBanner.title}
          </p>
          <p
            className="text-[13.5px] text-[#2A2A2A]"
            style={{ lineHeight: 1.55, margin: 0 }}
          >
            {distanceBanner.body}
          </p>
        </div>
      )}
    </section>
  );
}
