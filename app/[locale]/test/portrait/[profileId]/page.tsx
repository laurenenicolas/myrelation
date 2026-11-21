import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { profiles, getQuizData } from '../../lib/quiz-data';
import type { AttachmentStyle, RelationalPattern } from '../../lib/types';
import { alternatesFor, isLocale, localePath, pick, type Locale } from '../../../../../lib/i18n';
import { PortraitPersonalization } from './PortraitPersonalization';
import { BackLink } from './BackLink';

const STR = {
  fr: {
    notFoundTitle: 'Portrait introuvable',
    metaTitle: (name: string) => `${name} : portrait relationnel`,
    metaDescription: (tagline: string, style: string | undefined) =>
      `${tagline}. Un des 24 portraits relationnels MyLoveLab : attachement ${style}, forces, points de vigilance et compatibilités.`,
    unavailable: 'Portrait indisponible',
    populationLine: (pct: number) => `1 portrait sur 24 · ${pct}% de la population`,
    quoteOpen: '« ',
    quoteClose: ' »',
    composition: 'Composition de ton portrait',
    attachmentStyle: "Style d'attachement",
    pattern: 'Pattern relationnel',
    dynamic: 'La dynamique de couple typique',
    strengths: 'Tes 4 forces',
    watchpoints: 'Tes 4 points de vigilance',
    growthKicker: 'Ton chemin de croissance',
    growthTitle: 'Où aller maintenant',
    compat: 'Compatibilités',
    compatGood: 'Portraits avec qui ça coule de source',
    compatHard: 'Portraits avec qui il faut plus d’ajustements',
  },
  en: {
    notFoundTitle: 'Profile not found',
    metaTitle: (name: string) => {
      const full = `${name}: relationship profile`;
      return full.length > 48 ? `${name}: profile` : full;
    },
    metaDescription: (tagline: string, style: string | undefined) =>
      `${tagline}. One of the 24 MyLoveLab relationship profiles: ${style} attachment, strengths, watch points and compatibility.`,
    unavailable: 'Profile unavailable',
    populationLine: (pct: number) => `1 profile out of 24 · ${pct}% of the population`,
    quoteOpen: '“',
    quoteClose: '”',
    composition: 'What your profile is made of',
    attachmentStyle: 'Attachment style',
    pattern: 'Relationship pattern',
    dynamic: 'The typical couple dynamic',
    strengths: 'Your 4 strengths',
    watchpoints: 'Your 4 watch points',
    growthKicker: 'Your growth path',
    growthTitle: 'Where to go from here',
    compat: 'Compatibility',
    compatGood: 'Profiles that fit naturally',
    compatHard: 'Profiles that need more adjusting',
  },
};

export function generateStaticParams() {
  return profiles.map((p) => ({ profileId: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; profileId: string }>;
}): Promise<Metadata> {
  const { locale: raw, profileId } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const data = getQuizData(locale);
  const profile = data.getProfileById(profileId);
  if (!profile) return { title: s.notFoundTitle, robots: { index: false } };

  const [styleKey] = profileId.split('_') as [AttachmentStyle];
  const styleName = data.attachmentStyles[styleKey]?.name?.toLowerCase();
  const title = s.metaTitle(profile.name);
  const description = s.metaDescription(profile.tagline, styleName);
  const path = `/test/portrait/${profileId}`;
  return {
    title,
    description,
    alternates: alternatesFor(locale, path),
    openGraph: { title, description, url: localePath(locale, path) },
    twitter: { title, description },
  };
}

// Mapping EN (RelationalPattern type) → FR (CSS tokens --p-*)
const PATTERN_TOKEN: Record<RelationalPattern, string> = {
  giver: 'donneur',
  protector: 'protecteur',
  adventurer: 'aventurier',
  fusional: 'fusionnel',
  independent: 'independant',
  builder: 'batisseur',
};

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

export default async function PortraitPage({
  params,
}: {
  params: Promise<{ locale: string; profileId: string }>;
}) {
  const { locale: raw, profileId } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const data = getQuizData(locale);
  const profile = data.getProfileById(profileId);
  if (!profile) return notFound();

  const [styleKey, patternKey] = profileId.split('_') as [AttachmentStyle, RelationalPattern];
  const styleMeta = data.attachmentStyles[styleKey];
  const patternMeta = data.relationalPatternsMeta[patternKey];
  const pc = PATTERN_COLORS[patternKey] ?? PATTERN_COLORS.builder;

  const renderCompatChip = (id: string) => {
    const p = data.getProfileById(id);
    if (!p) {
      return (
        <span
          key={id}
          className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#F3ECE4] text-[#5A5A5A] text-[13px] font-medium opacity-60 cursor-not-allowed"
          title={s.unavailable}
        >
          {id.replace('_', ' ')}
        </span>
      );
    }
    return p;
  };

  return (
    <div className="min-h-screen px-5 py-10 sm:py-16" style={{ background: '#FFF8F0' }}>
      <div className="max-w-2xl mx-auto space-y-10">
        <BackLink className="inline-flex items-center gap-2 text-sm text-[#5A5A5A] hover:text-[#E63E5C]" />

        <header
          className="rounded-3xl p-7 sm:p-9 text-white relative overflow-hidden"
          style={{ background: pc.deep }}
        >
          <div className="relative space-y-4">
            <p className="text-[11px] uppercase tracking-widest text-white/70 font-semibold">
              {s.populationLine(profile.population_pct)}
            </p>
            <h1
              className="font-display text-[36px] sm:text-[44px] leading-[1.05]"
              style={{ letterSpacing: '-0.035em', fontWeight: 700 }}
            >
              {profile.name}
            </h1>
            <p className="text-[16px] text-white/90">{profile.tagline}</p>
            <blockquote
              className="border-l-2 border-white/40 italic text-white/95 mt-4"
              style={{
                // Padding gauche compact + taille de texte qui respire bien
                // sur mobile pour éviter le wrap moche avec » seul à la ligne.
                paddingLeft: 10,
                fontSize: 'clamp(13.5px, 3.6vw, 15px)',
                lineHeight: 1.45,
                textWrap: 'balance',
              }}
            >
              {s.quoteOpen}
              {profile.signature_quote}
              {s.quoteClose}
            </blockquote>
          </div>
        </header>

        <section
          className="rounded-3xl p-6 space-y-3"
          style={{
            background: pc.tint,
            border: `1px solid ${pc.primary}`,
          }}
        >
          <h2
            className="font-display text-xl"
            style={{ letterSpacing: '-0.035em', color: pc.deep, fontWeight: 700 }}
          >
            {s.composition}
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <p
                className="text-[11px] uppercase tracking-widest font-semibold"
                style={{ color: pc.deep, opacity: 0.7 }}
              >
                {s.attachmentStyle}
              </p>
              <p className="mt-1 font-semibold text-[#2A2A2A]">{styleMeta?.name}</p>
              <p className="mt-1 text-[13px] text-[#5A5A5A] leading-relaxed">
                {styleMeta?.description}
              </p>
            </div>
            <div>
              <p
                className="text-[11px] uppercase tracking-widest font-semibold"
                style={{ color: pc.deep, opacity: 0.7 }}
              >
                {s.pattern}
              </p>
              <p className="mt-1 font-semibold text-[#2A2A2A]">{patternMeta?.name}</p>
              <p className="mt-1 text-[13px] text-[#5A5A5A] leading-relaxed">
                {patternMeta?.description}
              </p>
            </div>
          </div>
        </section>

        {/*
          Section personnalisée client-side : adaptation âge / écart / distance.
          S'affiche uniquement si l'utilisateur a fait le quiz (sinon null).
          La page reste pleinement utile en consultation pure.
        */}
        <PortraitPersonalization tint={pc.tint} primary={pc.primary} deep={pc.deep} />

        <section className="space-y-3">
          <h2
            className="font-display text-2xl text-[#2A2A2A]"
            style={{ letterSpacing: '-0.035em', fontWeight: 700 }}
          >
            {s.dynamic}
          </h2>
          <p className="text-[15px] text-[#5A5A5A] leading-relaxed bg-white rounded-3xl border border-[#E8E2DA] p-6">
            {profile.typical_couple_dynamic}
          </p>
        </section>

        <section className="grid md:grid-cols-2 gap-4">
          <div className="rounded-3xl bg-white border border-[#E8E2DA] p-6 space-y-3">
            <h3
              className="font-display text-xl text-[#2A2A2A]"
              style={{ letterSpacing: '-0.035em', fontWeight: 700 }}
            >
              {s.strengths}
            </h3>
            <ul className="space-y-2.5">
              {profile.strengths.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-[14px] text-[#2A2A2A] leading-snug">
                  <span className="text-[#5F8862] font-bold flex-shrink-0">+</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-white border border-[#E8E2DA] p-6 space-y-3">
            <h3
              className="font-display text-xl text-[#2A2A2A]"
              style={{ letterSpacing: '-0.035em', fontWeight: 700 }}
            >
              {s.watchpoints}
            </h3>
            <ul className="space-y-2.5">
              {profile.watchpoints.map((w, i) => (
                <li key={i} className="flex gap-2.5 text-[14px] text-[#2A2A2A] leading-snug">
                  <span className="text-[#C9A86A] font-bold flex-shrink-0">→</span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          className="rounded-3xl p-7 space-y-3"
          style={{
            background: pc.tint,
            border: `1px solid ${pc.primary}`,
          }}
        >
          <p
            className="text-[11px] uppercase tracking-widest font-semibold"
            style={{ color: pc.deep, opacity: 0.7 }}
          >
            {s.growthKicker}
          </p>
          <h3
            className="font-display text-xl"
            style={{ letterSpacing: '-0.035em', color: pc.deep, fontWeight: 700 }}
          >
            {s.growthTitle}
          </h3>
          <p className="text-[15px] text-[#2A2A2A] leading-relaxed">{profile.growth_path}</p>
        </section>

        <section className="rounded-3xl bg-white border border-[#E8E2DA] p-6 space-y-4">
          <h3
            className="font-display text-xl text-[#2A2A2A]"
            style={{ letterSpacing: '-0.035em', fontWeight: 700 }}
          >
            {s.compat}
          </h3>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-[#5F8862] font-semibold mb-2">
              {s.compatGood}
            </p>
            <ul className="flex flex-wrap gap-2">
              {profile.compatibility_top_3.map((id) => {
                const r = renderCompatChip(id);
                if (typeof r === 'object' && r !== null && 'name' in r) {
                  return (
                    <li key={id}>
                      <Link
                        href={localePath(locale, `/test/portrait/${id}`)}
                        className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#5F8862]/10 text-[#5F8862] text-[13px] font-medium hover:bg-[#5F8862]/20"
                      >
                        {r.name}
                      </Link>
                    </li>
                  );
                }
                return <li key={id}>{r}</li>;
              })}
            </ul>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-[#9B7C3F] font-semibold mb-2">
              {s.compatHard}
            </p>
            <ul className="flex flex-wrap gap-2">
              {profile.compatibility_difficult.map((id) => {
                const r = renderCompatChip(id);
                if (typeof r === 'object' && r !== null && 'name' in r) {
                  return (
                    <li key={id}>
                      <Link
                        href={localePath(locale, `/test/portrait/${id}`)}
                        className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#9B7C3F]/10 text-[#9B7C3F] text-[13px] font-medium hover:bg-[#9B7C3F]/20"
                      >
                        {r.name}
                      </Link>
                    </li>
                  );
                }
                return <li key={id}>{r}</li>;
              })}
            </ul>
          </div>
        </section>

        <div className="text-center pt-4">
          <BackLink className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E63E5C] text-white font-semibold text-[15px] hover:bg-[#D4356B] transition-colors" />
        </div>
      </div>
    </div>
  );
}

// PATTERN_TOKEN kept for future use (could drive CSS module classnames if needed)
void PATTERN_TOKEN;
