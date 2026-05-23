'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { QuizHeader } from '../QuizHeader';
import { useQuizStore } from '../../lib/store';
import { calculateQuizResults, fallbackProfile } from '../../lib/scoring';
import { bridgeQuizToProgramme } from '../../lib/bridge-to-programme';
import {
  profiles,
  getProfileById,
  dimensionFullLabels,
  dimensionColors,
  dimensionLevelMeta,
  getDimensionLevel,
  attachmentStyles,
} from '../../lib/quiz-data';
import { getDimensionContent } from '../../lib/dimension-content';
import { phasesMeta, formatDuration } from '../../lib/duration';
import type { DimensionId } from '../../lib/types';

export function ResultsScreen() {
  const router = useRouter();
  const answers = useQuizStore((s) => s.answers);
  const startedAt = useQuizStore((s) => s.startedAt);
  const branchesTriggered = useQuizStore((s) => s.branchesTriggered);
  const resetQuiz = useQuizStore((s) => s.resetQuiz);

  const results = useMemo(
    () =>
      calculateQuizResults(answers, {
        startedAt: startedAt ?? Date.now(),
        branchesTriggered,
      }),
    [answers, startedAt, branchesTriggered],
  );

  const primary = fallbackProfile(results.primaryProfileId, profiles);
  const attachmentMeta = attachmentStyles[results.attachment.style];
  const phase = phasesMeta[results.relationshipPhase];

  return (
    <div style={{ background: '#FFF8F0' }}>
      <QuizHeader />
      <div className="min-h-screen px-5 py-10 sm:py-16">
      <div className="max-w-2xl mx-auto space-y-12">
        {/* Header */}
        <header className="text-center space-y-3">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E63E5C]">
            Tes portraits relationnels
          </span>
          <h1
            className="font-display text-[34px] sm:text-[44px] text-[#2A2A2A] leading-tight"
            style={{ letterSpacing: '-0.02em' }}
          >
            {results.userFirstName
              ? `${results.userFirstName}, voici ce que ton test révèle`
              : 'Voici ce que ton test révèle'}
          </h1>
          <p className="text-[16px] text-[#5A5A5A] leading-relaxed max-w-lg mx-auto pt-2">
            Tu n'es pas qu'un seul portrait. Tu es un mélange unique. Voici tes portraits
            dominants — clique sur chacun pour le découvrir en détail.
          </p>
        </header>

        {/* Phase banner — l'interprétation des scores est calibrée par la durée */}
        <PhaseBanner phase={phase} durationMonths={results.relationshipDurationMonths} />

        {results.redFlags.showResources && <ResourcesCard level={results.redFlags.level} />}

        {/* Top 3 portraits */}
        <section className="space-y-4">
          {results.profileTop3.map((p, i) => {
            const data = getProfileById(p.profileId);
            if (!data) return null;
            return (
              <Link
                key={p.profileId + i}
                href={`/test/portrait/${p.profileId}`}
                className="block rounded-3xl border bg-white p-6 hover:shadow-lg transition-shadow"
                style={{ borderColor: i === 0 ? data.color_primary : '#E8E2DA' }}
              >
                <div className="flex items-start gap-4">
                  <ProfileIconBadge color={data.color_primary} index={i + 1} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-3">
                      <h2
                        className="font-display text-[22px] sm:text-2xl text-[#2A2A2A] leading-tight truncate"
                        style={{ letterSpacing: '-0.01em' }}
                      >
                        {data.name}
                      </h2>
                      <span
                        className="font-bold text-[22px] tabular-nums flex-shrink-0"
                        style={{ color: data.color_primary }}
                      >
                        {p.percentage}%
                      </span>
                    </div>
                    <p className="mt-1 text-[14px] text-[#5A5A5A]">{data.tagline}</p>
                    {i === 0 && (
                      <p
                        className="mt-3 text-[13px] italic border-l-2 pl-3"
                        style={{ borderColor: data.color_primary, color: '#5A5A5A' }}
                      >
                        « {data.signature_quote} »
                      </p>
                    )}
                    <p className="mt-3 text-[12px] text-[#E63E5C] font-medium">
                      Voir le détail →
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </section>

        {/* Attachment style */}
        <section className="rounded-3xl bg-white border border-[#E8E2DA] p-6 space-y-3">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-[#5A5A5A] font-semibold">
              Style d'attachement
            </p>
            <h3
              className="mt-1 font-display text-2xl text-[#2A2A2A]"
              style={{ letterSpacing: '-0.01em' }}
            >
              {attachmentMeta?.name}
            </h3>
          </div>
          <p className="text-[15px] text-[#5A5A5A] leading-relaxed">
            {attachmentMeta?.description}
          </p>
          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#E8E2DA]">
            <Mini label="Style" value={attachmentMeta?.name ?? results.attachment.style} />
            <Mini label="Anxiété" value={`${results.attachment.anxiety}/100`} />
            <Mini label="Évitement" value={`${results.attachment.avoidance}/100`} />
          </div>
        </section>

        {/* 7 dimensions */}
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3
              className="font-display text-2xl text-[#2A2A2A]"
              style={{ letterSpacing: '-0.01em' }}
            >
              Tes 7 dimensions
            </h3>
            <span className="text-[11px] uppercase tracking-widest text-[#5A5A5A] font-medium">
              Lecture · {phase.shortLabel}
            </span>
          </div>
          <p className="text-[13px] text-[#5A5A5A] leading-relaxed">
            Les scores sont calculés de la même façon pour tous les couples. Mais leur
            interprétation tient compte de la durée de votre relation.
          </p>
          <div className="space-y-4">
            {(Object.keys(dimensionFullLabels) as DimensionId[]).map((dim) => (
              <DimensionCard
                key={dim}
                dimension={dim}
                score={results.dimensionScores[dim]}
                phase={results.relationshipPhase}
              />
            ))}
          </div>
        </section>

        {/* CTA Programme — bridge vers /programme avec injection du profil */}
        <section
          className="rounded-3xl p-7 sm:p-8 text-white text-center space-y-5"
          style={{
            background: 'linear-gradient(160deg, #E63E5C 0%, #C42D49 100%)',
          }}
        >
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
            Et maintenant ?
          </span>
          <h3
            className="font-display text-2xl sm:text-3xl"
            style={{ letterSpacing: '-0.025em' }}
          >
            Transforme ce que tu viens de découvrir en habitude
          </h3>
          <p className="text-white/90 text-[15px] leading-relaxed max-w-md mx-auto">
            Le test n'est qu'un début. MyRelation t'accompagne au quotidien avec des
            sessions courtes, dimension par dimension, calibrées sur ton profil
            {results.partnerFirstName ? ` et sur ${results.partnerFirstName}` : ''}.
          </p>
          <button
            type="button"
            onClick={() => {
              bridgeQuizToProgramme(results);
              router.push('/programme');
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-white text-[#E63E5C] font-bold text-[16px] hover:bg-white/90 transition-colors"
            style={{ minHeight: 60, boxShadow: '0 12px 28px -8px rgba(0,0,0,0.18)' }}
          >
            Commencer à m'améliorer
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12h14m0 0-5-5m5 5-5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <p className="text-[12px] text-white/75">
            Première session en moins de 2 min · accès gratuit pendant la phase de test
          </p>
        </section>

        {/* Synthesis */}
        <section className="rounded-3xl bg-white border border-[#E8E2DA] p-6 text-center space-y-3">
          <p className="text-[11px] uppercase tracking-widest text-[#5A5A5A] font-semibold">
            Pour rappel
          </p>
          <p className="text-[15px] text-[#5A5A5A] leading-relaxed">
            Ce test ne remplace pas un accompagnement professionnel. C'est un point de départ
            pour mieux te connaître et engager la conversation avec ton partenaire.
          </p>
          {(results.userAge !== undefined ||
            results.partnerAge !== undefined ||
            results.relationshipDurationMonths !== undefined) && (
            <p className="text-[12px] text-[#5A5A5A]/80 pt-2 leading-relaxed">
              {results.userAge !== undefined && (
                <>
                  Toi :{' '}
                  <span className="font-semibold text-[#2A2A2A]">{results.userAge} ans</span>
                  {(results.partnerAge !== undefined ||
                    results.relationshipDurationMonths !== undefined) &&
                    ' · '}
                </>
              )}
              {results.partnerAge !== undefined && (
                <>
                  Ton partenaire :{' '}
                  <span className="font-semibold text-[#2A2A2A]">
                    {results.partnerAge} ans
                  </span>
                  {results.relationshipDurationMonths !== undefined && ' · '}
                </>
              )}
              {results.relationshipDurationMonths !== undefined && (
                <>
                  Ensemble depuis{' '}
                  <span className="font-semibold text-[#2A2A2A]">
                    {formatDuration(results.relationshipDurationMonths)}
                  </span>
                </>
              )}
            </p>
          )}
        </section>

        <div className="text-center space-y-3 pt-4">
          <button
            type="button"
            onClick={() => resetQuiz()}
            className="text-sm text-[#5A5A5A] hover:text-[#E63E5C] underline underline-offset-4"
          >
            Refaire le test
          </button>
          <div>
            <Link
              href="/landing.html"
              className="text-sm text-[#5A5A5A] hover:text-[#E63E5C] underline underline-offset-4"
            >
              ← Retour à la landing
            </Link>
          </div>
        </div>

        <details className="rounded-2xl bg-white/70 border border-[#E8E2DA] p-4 text-xs text-[#5A5A5A]">
          <summary className="cursor-pointer font-semibold text-[#2A2A2A]">
            Détails techniques (debug)
          </summary>
          <pre className="mt-3 overflow-auto text-[11px]">
            {JSON.stringify(
              {
                primaryProfileId: results.primaryProfileId,
                profileTop3: results.profileTop3,
                patternTop3: results.patternTop3,
                attachment: results.attachment,
                redFlags: results.redFlags,
                dimensionScores: results.dimensionScores,
                relationshipPhase: results.relationshipPhase,
                relationshipDurationMonths: results.relationshipDurationMonths,
                genderIdentity: results.genderIdentity,
                coupleConfiguration: results.coupleConfiguration,
                userAge: results.userAge,
                partnerAge: results.partnerAge,
                satisfaction: results.satisfactionGlobale,
                duration_min: Math.round(results.metadata.durationSeconds / 60),
                questions_answered: results.metadata.questionsAnswered,
                branches: results.metadata.branchesTriggered,
              },
              null,
              2,
            )}
          </pre>
        </details>

        <span className="sr-only">{primary.name}</span>
      </div>
      </div>
    </div>
  );
}

function PhaseBanner({
  phase,
  durationMonths,
}: {
  phase: import('../../lib/duration').PhaseMeta;
  durationMonths: number | undefined;
}) {
  return (
    <section
      className="rounded-3xl p-6 space-y-3"
      style={{
        background: `linear-gradient(160deg, ${phase.accent}14 0%, ${phase.accent}26 100%)`,
        border: `1px solid ${phase.accent}3a`,
      }}
    >
      <div className="flex items-start gap-3">
        <span
          className="inline-flex items-center justify-center w-10 h-10 rounded-full flex-shrink-0 text-white font-bold"
          style={{
            background: phase.accent,
            boxShadow: `0 8px 20px -8px ${phase.accent}aa`,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 8v4l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <div className="flex-1">
          <p
            className="text-[11px] uppercase tracking-widest font-semibold"
            style={{ color: '#5A5A5A' }}
          >
            Phase de votre relation
            {durationMonths !== undefined && ` · ${formatDuration(durationMonths)}`}
          </p>
          <h3
            className="mt-1 font-display text-xl text-[#2A2A2A] leading-tight"
            style={{ letterSpacing: '-0.01em' }}
          >
            {phase.label} <span className="text-[#5A5A5A] text-[15px]">· {phase.range}</span>
          </h3>
        </div>
      </div>
      <p className="text-[14.5px] text-[#2A2A2A] leading-relaxed">{phase.interpretation}</p>
      <p className="text-[13px] text-[#5A5A5A] italic leading-relaxed">
        {phase.normative_note}
      </p>
    </section>
  );
}

function ProfileIconBadge({ color, index }: { color: string; index: number }) {
  return (
    <div
      className="w-14 h-14 rounded-2xl flex-shrink-0 flex items-center justify-center text-white font-bold text-lg"
      style={{
        background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
        boxShadow: `0 8px 20px -8px ${color}aa`,
      }}
    >
      {index}
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[#FFF8F0] border border-[#E8E2DA] p-3">
      <div className="text-[10px] uppercase tracking-widest text-[#5A5A5A] font-semibold">
        {label}
      </div>
      <div className="mt-1 font-bold text-[14px] text-[#2A2A2A]">{value}</div>
    </div>
  );
}

function DimensionCard({
  dimension,
  score,
  phase,
}: {
  dimension: DimensionId;
  score: number;
  phase: import('../../lib/types').RelationshipPhaseKey;
}) {
  const level = getDimensionLevel(score);
  const meta = dimensionLevelMeta[level];
  const content = getDimensionContent(dimension, level, phase);
  const color = dimensionColors[dimension];

  return (
    <div className="rounded-3xl bg-white border border-[#E8E2DA] p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h4
          className="font-display text-[18px] text-[#2A2A2A] leading-tight"
          style={{ letterSpacing: '-0.01em' }}
        >
          {dimensionFullLabels[dimension]}
        </h4>
        <span
          className="text-[12px] font-semibold uppercase tracking-wider"
          style={{ color: meta.color }}
        >
          {meta.label}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-[#F3ECE4] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${score}%`, background: color }}
          />
        </div>
        <span
          className="font-bold text-[15px] tabular-nums w-8 text-right"
          style={{ color }}
        >
          {score}
        </span>
      </div>

      {content.positives.length > 0 && (
        <div>
          <p className="text-[11px] uppercase tracking-widest text-[#5B9D7C] font-semibold mb-1.5">
            Ce qui va bien
          </p>
          <ul className="space-y-1.5">
            {content.positives.map((p, i) => (
              <li key={i} className="text-[13.5px] text-[#2A2A2A] flex gap-2 leading-snug">
                <span className="text-[#5B9D7C] font-bold flex-shrink-0">+</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {content.negatives.length > 0 && (
        <div>
          <p className="text-[11px] uppercase tracking-widest text-[#C9A86A] font-semibold mb-1.5">
            Ce qui peut progresser
          </p>
          <ul className="space-y-1.5">
            {content.negatives.map((n, i) => (
              <li key={i} className="text-[13.5px] text-[#2A2A2A] flex gap-2 leading-snug">
                <span className="text-[#C9A86A] font-bold flex-shrink-0">→</span>
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ResourcesCard({ level }: { level: 'red' | 'critical' | 'amber' | 'green' }) {
  const isCritical = level === 'critical';
  return (
    <section
      className="rounded-3xl p-6 space-y-4"
      style={{
        background: isCritical ? '#3a2d35' : '#FFF8F0',
        color: isCritical ? '#fff' : '#2A2A2A',
        border: isCritical ? '1px solid #4a2530' : '1px solid #E8E2DA',
      }}
    >
      <div className="flex items-start gap-3">
        <span
          className="inline-flex items-center justify-center w-10 h-10 rounded-full flex-shrink-0"
          style={{
            background: isCritical ? 'rgba(230,62,92,0.25)' : '#FFEEF1',
            color: '#E63E5C',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 21s-7.5-4.6-7.5-10.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 7.5 4.5C19.5 16.4 12 21 12 21Z"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        </span>
        <div className="flex-1">
          <p
            className="text-[11px] uppercase tracking-widest font-semibold"
            style={{ color: isCritical ? 'rgba(255,255,255,0.7)' : '#5A5A5A' }}
          >
            Quelques ressources pour toi
          </p>
          <h3
            className="mt-1 font-display text-xl leading-tight"
            style={{ letterSpacing: '-0.01em' }}
          >
            {isCritical
              ? 'Tu mérites d’être en sécurité dans ta relation'
              : 'Quelques signaux à prendre au sérieux'}
          </h3>
        </div>
      </div>
      <p className="text-[14.5px] leading-relaxed" style={{ opacity: isCritical ? 0.92 : 0.85 }}>
        {isCritical
          ? "Tes réponses indiquent une situation qui mérite une attention particulière. Tu n'es pas seul·e — un professionnel saura t'écouter, sans jugement."
          : "Tes réponses font remonter quelques points de vigilance autour du contrôle, de la jalousie ou de la confiance. Ce n'est pas un diagnostic, mais un signal qui mérite d'être regardé."}
      </p>
      <ul
        className="space-y-2 text-[13.5px] leading-relaxed"
        style={{ opacity: isCritical ? 0.95 : 0.9 }}
      >
        <li>
          <strong>3919</strong> · Violences conjugales · anonyme, gratuit, 24h/24 en France
        </li>
        <li>
          <strong>SOS Amitié</strong> · 09 72 39 40 50 · écoute confidentielle 24h/24
        </li>
        <li>Un psychologue ou thérapeute de couple peut être un soutien précieux</li>
      </ul>
    </section>
  );
}
