'use client';
import { useState } from 'react';
import { useQuizStore } from '../../lib/store';
import type { GenderIdentity, CoupleConfiguration } from '../../lib/types';
import { QuizHeader } from '../QuizHeader';
import { useLocale } from '../../../../../components/i18n/LocaleProvider';
import { pick } from '../../../../../lib/i18n';

const STR = {
  fr: {
    eyebrow: 'Le test MyLoveLab',
    title: 'Découvre tes portraits relationnels en 15 minutes',
    bullet1: '· Une cinquantaine de questions adaptatives sur 7 dimensions de couple',
    bullet2: "· Sois honnête, rien n'est jugé. Tes réponses ne servent qu'à toi.",
    bullet3: '· 100% confidentiel, gratuit, et tu peux passer une question si besoin.',
    genderPrompt: 'Pour commencer · Comment tu te définis ?',
    genders: { woman: 'Femme', man: 'Homme', non_binary: 'Non binaire', other: 'Autre' },
    configPrompt: "Et votre couple, c'est plutôt ?",
    configs: {
      different_gender: 'Un couple de genres différents',
      same_gender: 'Un couple de même genre',
      non_binary_couple: 'Avec une personne non binaire',
      prefer_not_say: 'Je préfère ne pas préciser',
    },
    start: 'Commencer le test',
    choose: 'Choisis tes options pour commencer',
    disclaimer: 'Le test ne remplace pas une thérapie de couple.',
  },
  en: {
    eyebrow: 'The MyLoveLab test',
    title: 'Discover your relationship profiles in 15 minutes',
    bullet1: '· About fifty adaptive questions across 7 dimensions of a couple',
    bullet2: "· Be honest, nothing is judged. Your answers are only for you.",
    bullet3: '· 100% confidential, free, and you can skip a question if you need to.',
    genderPrompt: 'To begin · How do you identify?',
    genders: { woman: 'Woman', man: 'Man', non_binary: 'Non-binary', other: 'Other' },
    configPrompt: 'And your couple, is it more like?',
    configs: {
      different_gender: 'A couple of different genders',
      same_gender: 'A couple of the same gender',
      non_binary_couple: 'With a non-binary person',
      prefer_not_say: 'I prefer not to say',
    },
    start: 'Start the test',
    choose: 'Pick your options to begin',
    disclaimer: 'The test does not replace couples therapy.',
  },
};

/**
 * v9 : intro fusionnée avec Q3 (genre) et Q4 (config couple).
 * Pas d'écran "Commencer" intermédiaire, l'utilisateur choisit
 * son genre puis sa config, et le quiz démarre directement.
 */
export function IntroScreen() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const startQuiz = useQuizStore((s) => s.startQuiz);
  const setAnswerById = useQuizStore((s) => s.setAnswerById);
  const existing = useQuizStore((s) => s.answers);

  const [gender, setGender] = useState<GenderIdentity | ''>(
    (existing.Q3?.key as GenderIdentity) ?? '',
  );
  const [config, setConfig] = useState<CoupleConfiguration | ''>(
    (existing.Q4?.key as CoupleConfiguration) ?? '',
  );

  const ready = gender !== '' && config !== '';

  function chooseGender(g: GenderIdentity) {
    setGender(g);
    setAnswerById('Q3', { key: g });
  }
  function chooseConfig(c: CoupleConfiguration) {
    setConfig(c);
    setAnswerById('Q4', { key: c });
  }

  function launch() {
    if (!ready) return;
    startQuiz();
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#FFF8F0' }}>
      <QuizHeader />
      <main className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="max-w-xl w-full space-y-10">
        <header className="text-center space-y-4">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E63E5C]">
            {s.eyebrow}
          </span>
          {/* h2 : le h1 de /test est rendu côté serveur (TestSeoContent) */}
          <h2
            className="font-display text-[28px] sm:text-5xl lg:text-[56px] text-[#2A2A2A] leading-[1.1] sm:leading-[1.05]"
            style={{ letterSpacing: '-0.02em', overflowWrap: 'break-word', wordBreak: 'break-word' }}
          >
            {s.title}
          </h2>
          <ul className="text-[14.5px] text-[#5A5A5A] leading-relaxed space-y-1 pt-2">
            <li>{s.bullet1}</li>
            <li>{s.bullet2}</li>
            <li>{s.bullet3}</li>
          </ul>
        </header>

        <section className="space-y-4">
          <p className="text-[13px] uppercase tracking-widest text-[#5A5A5A] font-semibold text-center">
            {s.genderPrompt}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { key: 'woman', label: s.genders.woman },
              { key: 'man', label: s.genders.man },
              { key: 'non_binary', label: s.genders.non_binary },
              { key: 'other', label: s.genders.other },
            ].map((o) => {
              const active = gender === o.key;
              return (
                <button
                  key={o.key}
                  type="button"
                  onClick={() => chooseGender(o.key as GenderIdentity)}
                  className={`px-3 py-3.5 rounded-2xl border text-[14px] font-medium transition-all ${
                    active
                      ? 'border-[#E63E5C] bg-[#E63E5C] text-white shadow-sm'
                      : 'border-[#E8E2DA] bg-white text-[#2A2A2A] hover:border-[#E63E5C]/60'
                  }`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </section>

        {gender !== '' && (
          <section className="space-y-4 animate-mr-fade-in">
            <p className="text-[13px] uppercase tracking-widest text-[#5A5A5A] font-semibold text-center">
              {s.configPrompt}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { key: 'different_gender', label: s.configs.different_gender },
                { key: 'same_gender', label: s.configs.same_gender },
                { key: 'non_binary_couple', label: s.configs.non_binary_couple },
                { key: 'prefer_not_say', label: s.configs.prefer_not_say },
              ].map((o) => {
                const active = config === o.key;
                return (
                  <button
                    key={o.key}
                    type="button"
                    onClick={() => chooseConfig(o.key as CoupleConfiguration)}
                    className={`px-4 py-3.5 rounded-2xl border text-[14px] text-left transition-all ${
                      active
                        ? 'border-[#E63E5C] bg-[#FFF1F4] text-[#2A2A2A] shadow-sm'
                        : 'border-[#E8E2DA] bg-white text-[#2A2A2A] hover:border-[#E63E5C]/60'
                    }`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <div className="space-y-3 pt-2">
          <button
            type="button"
            onClick={launch}
            disabled={!ready}
            className={`w-full inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-semibold text-[16px] transition-all ${
              ready
                ? 'bg-[#E63E5C] text-white hover:bg-[#D4356B] shadow-[0_12px_28px_-10px_rgba(230,62,92,0.55)]'
                : 'bg-[#E8E2DA] text-[#A0A0A0] cursor-not-allowed'
            }`}
            style={{ minHeight: 60 }}
          >
            {ready ? s.start : s.choose}
            {ready && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12h14m0 0-5-5m5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
          <p className="text-center text-xs text-[#5A5A5A]/70">
            {s.disclaimer}
          </p>
        </div>
        </div>
      </main>
    </div>
  );
}
