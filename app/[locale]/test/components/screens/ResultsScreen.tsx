'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { QuizHeader } from '../QuizHeader';
import { useQuizStore } from '../../lib/store';
import { calculateQuizResults, fallbackProfile } from '../../lib/scoring';
import { bridgeQuizToProgramme } from '../../lib/bridge-to-programme';
import { useProgrammeStore } from '../../../programme/lib/store';
import {
  profiles,
  getProfileById,
  dimensionFullLabels,
  dimensionColors,
  dimensionColorsDeep,
  dimensionColorsTint,
  dimensionLevelMeta,
  getDimensionLevel,
  attachmentStyles,
} from '../../lib/quiz-data';
import { getDimensionContent } from '../../lib/dimension-content';
import { phasesMeta, formatDuration } from '../../lib/duration';
import type { DimensionId, RelationalPattern } from '../../lib/types';
import {
  getIntroSubtitle,
  getAgeGapBanner,
  getDistanceBanner,
  getPhaseToneSuffix,
} from '../../lib/narrative';

// Pattern colors pastel (aligned with globals.css --p-*)
const PATTERN_COLORS: Record<
  RelationalPattern,
  { primary: string; tint: string; deep: string }
> = {
  giver:       { primary: '#F0D89C', tint: '#FBF3DC', deep: '#8A6F2E' },
  protector:   { primary: '#B0C3DE', tint: '#ECF1F8', deep: '#46618F' },
  adventurer:  { primary: '#F0B8A2', tint: '#FCEBE2', deep: '#A56146' },
  fusional:    { primary: '#E5A8C2', tint: '#F9E6EE', deep: '#944063' },
  independent: { primary: '#A8CFBA', tint: '#E7F2EC', deep: '#3F7560' },
  builder:     { primary: '#B8C2CC', tint: '#ECEFF2', deep: '#57677A' },
};

function patternFromProfileId(profileId: string): RelationalPattern | null {
  const parts = profileId.split('_');
  const last = parts[parts.length - 1] as RelationalPattern;
  if (PATTERN_COLORS[last]) return last;
  return null;
}

export function ResultsScreen() {
  const router = useRouter();
  const answers = useQuizStore((s) => s.answers);
  const startedAt = useQuizStore((s) => s.startedAt);
  const branchesTriggered = useQuizStore((s) => s.branchesTriggered);
  const resetQuiz = useQuizStore((s) => s.resetQuiz);
  // Un programme est déjà ouvert (test déjà transmis) : le CTA devient « reprendre ».
  const hasProgramme = useProgrammeStore((s) => s.hasCompletedQuiz);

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

  // Variations narratives à partir des toneHints (âge, écart, phase, distance).
  // Ces helpers ne touchent JAMAIS le score : c'est uniquement du texte adapté.
  const introSubtitle = getIntroSubtitle(results.toneHints);
  const ageGapBanner = getAgeGapBanner(results.toneHints, results.partnerFirstName);
  const distanceBanner = getDistanceBanner(results.toneHints, results.partnerFirstName);
  const phaseToneSuffix = getPhaseToneSuffix(results.toneHints);

  // Score global = moyenne arrondie des 7 dimensions (même formule que le
  // résumé du programme, cf. programme/parcours).
  const dimensionIds = Object.keys(dimensionFullLabels) as DimensionId[];
  const globalScore = Math.round(
    dimensionIds.reduce((sum, dim) => sum + (results.dimensionScores[dim] ?? 0), 0) /
      dimensionIds.length,
  );
  const globalPill = pillForScore(globalScore);

  return (
    <div style={{ background: '#FFF8F0' }}>
      <QuizHeader />
      <div className="min-h-screen px-5 py-10 sm:py-16">
      <div className="mx-auto space-y-7" style={{ maxWidth: 640 }}>
        <header className="space-y-2">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E63E5C]">
            Les portraits relationnels
          </span>
          <h1
            className="font-display text-[#2A2A2A] leading-[1.1]"
            style={{
              fontSize: 'clamp(30px, 4.2vw, 44px)',
              letterSpacing: '-0.03em',
              fontWeight: 700,
              textAlign: 'justify',
              textAlignLast: 'left',
              textWrap: 'pretty',
              wordSpacing: '-0.05em',
              margin: '12px 0 14px',
            }}
          >
            {results.userFirstName
              ? `${results.userFirstName}, voici ce que ton test révèle`
              : 'Voici ce que ton test révèle'}
          </h1>
          <p
            className="text-[15.5px] text-[#5A5A5A]"
            style={{
              lineHeight: 1.6,
              textAlign: 'justify',
              textAlignLast: 'left',
              textWrap: 'pretty',
              margin: 0,
            }}
          >
            {introSubtitle}
          </p>
        </header>

        <PhaseBanner
          phase={phase}
          durationMonths={results.relationshipDurationMonths}
          toneSuffix={phaseToneSuffix}
        />

        {distanceBanner && (
          <ContextualBanner
            title={distanceBanner.title}
            body={distanceBanner.body}
            tint="#EAF2F6"
            primary="#B5D4DD"
            deep="#5A8B97"
            iconPath="M3 12c4-7 14-7 18 0M6 12c2.5-4 9.5-4 12 0M9 12c1.5-2 4.5-2 6 0"
          />
        )}

        {ageGapBanner && (
          <ContextualBanner
            title={ageGapBanner.title}
            body={ageGapBanner.body}
            tint="#FBF3DC"
            primary="#F0D89C"
            deep="#8A6F2E"
            iconPath="M12 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm-7 16c0-3.5 3-6 7-6s7 2.5 7 6"
          />
        )}

        {results.redFlags.showResources && <ResourcesCard level={results.redFlags.level} />}

        {/* Top 3 portraits, pas de bande latérale, badge carré arrondi */}
        <section className="space-y-3.5">
          {results.profileTop3.map((p, i) => {
            const data = getProfileById(p.profileId);
            if (!data) return null;
            const pattern = patternFromProfileId(p.profileId);
            const pc = pattern ? PATTERN_COLORS[pattern] : PATTERN_COLORS.builder;
            return (
              <Link
                key={p.profileId + i}
                href={`/test/portrait/${p.profileId}`}
                className="block hover:shadow-md transition-shadow relative overflow-hidden"
                style={{
                  background: pc.tint,
                  border: `1px solid ${pc.primary}`,
                  borderRadius: 18,
                  padding: 18,
                  textDecoration: 'none',
                  color: 'inherit',
                }}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className="flex-shrink-0 flex items-center justify-center text-white"
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 14,
                      background: pc.deep,
                      fontFamily: 'var(--font-display), Manrope, sans-serif',
                      fontWeight: 700,
                      fontSize: 15,
                    }}
                  >
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2.5">
                      <h2
                        className="font-display leading-[1.15] truncate"
                        style={{
                          fontSize: 19,
                          letterSpacing: '-0.025em',
                          color: pc.deep,
                          fontWeight: 700,
                          margin: 0,
                        }}
                      >
                        {data.name}
                      </h2>
                      <span
                        className="font-display tabular-nums flex-shrink-0"
                        style={{
                          fontSize: 19,
                          letterSpacing: '-0.02em',
                          color: pc.deep,
                          fontWeight: 700,
                        }}
                      >
                        {p.percentage}%
                      </span>
                    </div>
                    <p className="mt-1.5 text-[14px] text-[#5A5A5A]">{data.tagline}</p>
                    {i === 0 && (
                      <p
                        className="mt-3.5 text-[12.5px] sm:text-[13px] italic"
                        style={{
                          // Barre + padding compacts pour laisser le maximum
                          // de largeur à la citation (sinon le » tombe seul
                          // sur une 2e ligne en mobile).
                          borderLeft: `1.5px solid ${pc.deep}`,
                          paddingLeft: 9,
                          color: '#5A5A5A',
                          textWrap: 'balance',
                          lineHeight: 1.4,
                        }}
                      >
                        « {data.signature_quote} »
                      </p>
                    )}
                    <p
                      className="mt-3 text-[12.5px] font-semibold"
                      style={{ color: pc.deep }}
                    >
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
              Style d&apos;attachement
            </p>
            <h3
              className="mt-1 font-display text-2xl text-[#2A2A2A]"
              style={{ letterSpacing: '-0.035em', fontWeight: 700 }}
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

        {/* 7 dimensions avec tint pastel + accent latéral */}
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3
              className="font-display text-2xl text-[#2A2A2A]"
              style={{ letterSpacing: '-0.035em', fontWeight: 700 }}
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

          {/* Score global : moyenne des 7 dimensions */}
          <div
            className="flex items-center justify-between gap-4 rounded-2xl bg-white border border-[#E8E2DA]"
            style={{ padding: '16px 20px' }}
          >
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-widest text-[#5A5A5A] font-semibold">
                Ton score MyLoveLab
              </p>
              <p className="mt-1 text-[13px] text-[#5A5A5A]">Moyenne de tes 7 dimensions</p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <span
                className="font-display tabular-nums text-[#2A2A2A]"
                style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1 }}
              >
                {globalScore}
                <span
                  className="text-[13px] text-[#5A5A5A]"
                  style={{ fontWeight: 400, letterSpacing: 0 }}
                >
                  /100
                </span>
              </span>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.14em',
                  padding: '4px 10px',
                  borderRadius: 30,
                  background: globalPill.bg,
                  color: globalPill.color,
                  whiteSpace: 'nowrap',
                }}
              >
                {globalPill.label}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {dimensionIds.map((dim) => (
              <DimensionCard
                key={dim}
                dimension={dim}
                score={results.dimensionScores[dim]}
                phase={results.relationshipPhase}
              />
            ))}
          </div>
        </section>

        {/* CTA Programme: brand uni, pas de dégradé */}
        <section
          className="rounded-3xl p-7 sm:p-8 text-white text-center space-y-5"
          style={{ background: '#E63E5C' }}
        >
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
            Et maintenant ?
          </span>
          <h3
            className="font-display text-2xl sm:text-3xl"
            style={{ letterSpacing: '-0.035em', fontWeight: 700 }}
          >
            Transforme ce que tu viens de découvrir en habitude
          </h3>
          <p className="text-white/90 text-[15px] leading-relaxed max-w-md mx-auto">
            Le test n&apos;est qu&apos;un début. MyLoveLab t&apos;accompagne au quotidien
            avec des sessions courtes, dimension par dimension, calibrées sur ton profil
            {results.partnerFirstName ? ` et sur ${results.partnerFirstName}` : ''}.
          </p>
          <button
            type="button"
            onClick={() => {
              bridgeQuizToProgramme(results);
              router.push('/programme');
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-white text-[#E63E5C] font-bold text-[16px] hover:bg-white/90 transition-colors"
            style={{ minHeight: 60 }}
          >
            {hasProgramme ? 'Reprendre mon programme' : 'Commencer à m’améliorer'}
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
            Une session courte par jour, environ 8 minutes · accès gratuit pendant la
            bêta
          </p>
        </section>

        {/* Beta CTA, invitation à s'inscrire à la bêta + collecter un avis */}
        <section className="rounded-3xl bg-white border border-[#E8E2DA] p-6 sm:p-8 text-center space-y-5">
          <div className="space-y-3">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E63E5C]">
              Bêta
            </span>
            <h3
              className="font-display text-2xl sm:text-[28px] text-[#2A2A2A]"
              style={{ letterSpacing: '-0.035em', fontWeight: 700, textWrap: 'balance' }}
            >
              Envie d&apos;aller plus loin&nbsp;?
            </h3>
            <p className="text-[15px] text-[#5A5A5A] leading-relaxed max-w-lg mx-auto">
              On prépare la version complète de MyLoveLab. Inscris-toi à la bêta pour
              être parmi les premiers prévenus au lancement, et si tu as quelques minutes,
              ton avis nous aide énormément à l&apos;améliorer.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center pt-2">
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSf4o8riFAcXMrFq8-rhCqSqaMVZAZk2hPsWXhh8o8kpkAXRAQ/viewform"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#E63E5C] text-white hover:bg-[#C42D49] transition-colors"
              style={{
                fontWeight: 600,
                fontSize: 15,
                minHeight: 52,
                boxShadow: '0 12px 28px -10px rgba(230,62,92,0.55)',
              }}
            >
              S&apos;inscrire à la bêta
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12h14m0 0-5-5m5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSfqXXAj87UlxTObWnGf01gQInKBiTzZFSwdQoomm-PEFKTqVw/viewform"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#E63E5C] hover:bg-[#FFF1F4] transition-colors"
              style={{
                fontWeight: 600,
                fontSize: 15,
                minHeight: 52,
                border: '1.5px solid #E63E5C',
              }}
            >
              Donner mon avis
            </a>
          </div>
        </section>

        {/* Synthesis */}
        <section className="rounded-3xl bg-white border border-[#E8E2DA] p-6 text-center space-y-3">
          <p className="text-[11px] uppercase tracking-widest text-[#5A5A5A] font-semibold">
            Pour rappel
          </p>
          <p className="text-[15px] text-[#5A5A5A] leading-relaxed">
            Ce test ne remplace pas un accompagnement professionnel. C&apos;est un point de
            départ pour mieux te connaître et engager la conversation avec ton partenaire.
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
                  {results.partnerFirstName?.trim() || 'Ton ou ta partenaire'} :{' '}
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
              href="/"
              className="text-sm text-[#5A5A5A] hover:text-[#E63E5C] underline underline-offset-4"
            >
              ← Retour à l&apos;accueil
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
  toneSuffix,
}: {
  phase: import('../../lib/duration').PhaseMeta;
  durationMonths: number | undefined;
  /** Phrase additionnelle adaptée au registre tonal (peut être null). */
  toneSuffix?: string | null;
}) {
  // Lavande pastel (soutien) pour le bandeau phase, couleur unie
  const TINT = '#F1ECF8';
  const PRIMARY = '#CCBAE5';
  const DEEP = '#6E5AA8';
  return (
    <section
      className="space-y-3"
      style={{
        background: TINT,
        border: `1px solid ${PRIMARY}`,
        borderRadius: 24,
        padding: '22px 24px',
      }}
    >
      <div className="flex items-start gap-3.5">
        <span
          className="inline-flex items-center justify-center flex-shrink-0 text-white"
          style={{ width: 40, height: 40, borderRadius: '50%', background: DEEP }}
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
            className="text-[11px] uppercase font-semibold"
            style={{ color: '#5A5A5A', letterSpacing: '0.18em' }}
          >
            Phase de votre relation
            {durationMonths !== undefined && ` · ${formatDuration(durationMonths)}`}
          </p>
          <h3
            className="font-display text-[#2A2A2A] leading-tight"
            style={{
              fontSize: 19,
              letterSpacing: '-0.015em',
              fontWeight: 700,
              margin: '4px 0 0',
            }}
          >
            {phase.label}{' '}
            <span style={{ color: '#5A5A5A', fontWeight: 400, fontSize: 15 }}>
              · {phase.range}
            </span>
          </h3>
        </div>
      </div>
      <p
        className="text-[14.5px] text-[#2A2A2A]"
        style={{ lineHeight: 1.55, margin: 0 }}
      >
        {phase.interpretation}
      </p>
      <p
        className="text-[13px] text-[#5A5A5A] italic"
        style={{ lineHeight: 1.55, margin: 0 }}
      >
        {phase.normative_note}
      </p>
      {toneSuffix && (
        <p
          className="text-[13.5px] text-[#2A2A2A]"
          style={{
            lineHeight: 1.6,
            margin: 0,
            paddingTop: 10,
            borderTop: `1px dashed ${PRIMARY}`,
          }}
        >
          {toneSuffix}
        </p>
      )}
    </section>
  );
}

/**
 * Bannière contextuelle réutilisable, dans le style du PhaseBanner mais
 * customisable couleur. Utilisée pour la nuance distance et l'écart d'âge.
 */
function ContextualBanner({
  title,
  body,
  tint,
  primary,
  deep,
  iconPath,
}: {
  title: string;
  body: string;
  tint: string;
  primary: string;
  deep: string;
  iconPath: string;
}) {
  return (
    <section
      className="space-y-3"
      style={{
        background: tint,
        border: `1px solid ${primary}`,
        borderRadius: 24,
        padding: '20px 22px',
      }}
    >
      <div className="flex items-start gap-3">
        <span
          className="inline-flex items-center justify-center flex-shrink-0 text-white"
          style={{ width: 36, height: 36, borderRadius: '50%', background: deep }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
            <path
              d={iconPath}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <h3
          className="font-display text-[#2A2A2A] leading-tight flex-1"
          style={{
            fontSize: 17,
            letterSpacing: '-0.015em',
            fontWeight: 700,
            margin: '6px 0 0',
          }}
        >
          {title}
        </h3>
      </div>
      <p
        className="text-[14px] text-[#2A2A2A]"
        style={{ lineHeight: 1.6, margin: 0 }}
      >
        {body}
      </p>
    </section>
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

/**
 * Pill de niveau : mêmes seuils et mêmes libellés que le programme
 * (getDimensionLevel + dimensionLevelMeta, source unique dans quiz-data).
 */
function pillForScore(score: number): { label: string; bg: string; color: string } {
  const meta = dimensionLevelMeta[getDimensionLevel(score)];
  return { label: meta.label, bg: meta.bg, color: meta.color };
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
  const content = getDimensionContent(dimension, level, phase);
  const color = dimensionColors[dimension];      // pastel (identité visuelle)
  const deep = dimensionColorsDeep[dimension];   // deep (texte contrasté)
  const tint = dimensionColorsTint[dimension];
  const pill = pillForScore(score);

  return (
    <div
      className="space-y-3.5"
      style={{
        background: tint,
        border: `1px solid ${color}`,
        borderRadius: 18,
        padding: '18px 20px',
      }}
    >
      <div className="flex items-center justify-between gap-2.5">
        <h4
          className="font-display leading-tight"
          style={{
            fontSize: 16,
            letterSpacing: '-0.025em',
            fontWeight: 700,
            color: deep,
            margin: 0,
          }}
        >
          {dimensionFullLabels[dimension]}
        </h4>
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.14em',
            padding: '4px 10px',
            borderRadius: 30,
            background: pill.bg,
            color: pill.color,
            whiteSpace: 'nowrap',
          }}
        >
          {pill.label}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div
          className="flex-1 overflow-hidden"
          style={{ height: 8, background: 'rgba(255,255,255,0.7)', borderRadius: 30 }}
        >
          <div
            className="h-full transition-all duration-700"
            style={{ width: `${score}%`, background: deep, borderRadius: 30 }}
          />
        </div>
        <span
          className="font-display tabular-nums text-right"
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: deep,
            letterSpacing: '-0.02em',
            minWidth: 32,
          }}
        >
          {score}
        </span>
      </div>

      {content.positives.length > 0 && (
        <div>
          <p
            className="uppercase font-semibold mb-2"
            style={{
              fontSize: 10.5,
              letterSpacing: '0.14em',
              color: deep,
              opacity: 0.7,
            }}
          >
            Ce qui va bien
          </p>
          <ul className="space-y-1.5">
            {content.positives.map((p, i) => (
              <li
                key={i}
                className="text-[13.5px] text-[#2A2A2A] flex gap-2"
                style={{ lineHeight: 1.45 }}
              >
                <span
                  className="font-bold flex-shrink-0"
                  style={{ color: deep }}
                >
                  +
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {content.negatives.length > 0 && (
        <div>
          <p
            className="uppercase font-semibold mb-2"
            style={{
              fontSize: 10.5,
              letterSpacing: '0.14em',
              color: deep,
              opacity: 0.7,
            }}
          >
            Ce qui peut progresser
          </p>
          <ul className="space-y-1.5">
            {content.negatives.map((n, i) => (
              <li
                key={i}
                className="text-[13.5px] text-[#2A2A2A] flex gap-2"
                style={{ lineHeight: 1.45 }}
              >
                <span
                  className="font-bold flex-shrink-0"
                  style={{ color: deep, opacity: 0.6 }}
                >
                  →
                </span>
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
            style={{ letterSpacing: '-0.035em', fontWeight: 700 }}
          >
            {isCritical
              ? 'Tu mérites d’être en sécurité dans ta relation'
              : 'Quelques signaux à prendre au sérieux'}
          </h3>
        </div>
      </div>
      <p className="text-[14.5px] leading-relaxed" style={{ opacity: isCritical ? 0.92 : 0.85 }}>
        {isCritical
          ? "Tes réponses indiquent une situation qui mérite une attention particulière. Tu n'es pas seul·e, un professionnel saura t'écouter, sans jugement."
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
