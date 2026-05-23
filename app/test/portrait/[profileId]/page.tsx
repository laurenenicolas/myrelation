import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  profiles,
  getProfileById,
  attachmentStyles,
  relationalPatternsMeta,
} from '../../lib/quiz-data';
import type { AttachmentStyle, RelationalPattern } from '../../lib/types';

export function generateStaticParams() {
  return profiles.map((p) => ({ profileId: p.id }));
}

export default async function PortraitPage({
  params,
}: {
  params: Promise<{ profileId: string }>;
}) {
  const { profileId } = await params;
  const profile = getProfileById(profileId);
  if (!profile) return notFound();

  const [styleKey, patternKey] = profileId.split('_') as [AttachmentStyle, RelationalPattern];
  const styleMeta = attachmentStyles[styleKey];
  const patternMeta = relationalPatternsMeta[patternKey];

  // SECURITY : ne render que les ids qui existent vraiment, sinon afficher
  // un fallback non-cliquable (évite tout 404).
  const renderCompatChip = (id: string) => {
    const p = getProfileById(id);
    if (!p) {
      return (
        <span
          key={id}
          className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#F3ECE4] text-[#5A5A5A] text-[13px] font-medium opacity-60 cursor-not-allowed"
          title="Portrait indisponible"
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
        <Link
          href="/test"
          className="inline-flex items-center gap-2 text-sm text-[#5A5A5A] hover:text-[#E63E5C]"
        >
          ← Retour aux résultats
        </Link>

        <header
          className="rounded-3xl p-7 sm:p-9 text-white relative overflow-hidden"
          style={{
            background: `linear-gradient(160deg, ${profile.color_primary} 0%, ${profile.color_primary}c4 100%)`,
          }}
        >
          <div className="relative space-y-4">
            <p className="text-[11px] uppercase tracking-widest text-white/70 font-semibold">
              1 portrait sur 24 · {profile.population_pct}% de la population
            </p>
            <h1
              className="font-display text-[36px] sm:text-[44px] leading-[1.05]"
              style={{ letterSpacing: '-0.015em' }}
            >
              {profile.name}
            </h1>
            <p className="text-[16px] text-white/90">{profile.tagline}</p>
            <blockquote className="border-l-2 border-white/40 pl-4 italic text-[15px] text-white/95 mt-4">
              « {profile.signature_quote} »
            </blockquote>
          </div>
        </header>

        <section className="rounded-3xl bg-white border border-[#E8E2DA] p-6 space-y-3">
          <h2
            className="font-display text-xl text-[#2A2A2A]"
            style={{ letterSpacing: '-0.01em' }}
          >
            Composition de ton portrait
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#5A5A5A] font-semibold">
                Style d'attachement
              </p>
              <p className="mt-1 font-semibold text-[#2A2A2A]">{styleMeta?.name}</p>
              <p className="mt-1 text-[13px] text-[#5A5A5A] leading-relaxed">
                {styleMeta?.description}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#5A5A5A] font-semibold">
                Pattern relationnel
              </p>
              <p className="mt-1 font-semibold text-[#2A2A2A]">{patternMeta?.name}</p>
              <p className="mt-1 text-[13px] text-[#5A5A5A] leading-relaxed">
                {patternMeta?.description}
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2
            className="font-display text-2xl text-[#2A2A2A]"
            style={{ letterSpacing: '-0.01em' }}
          >
            La dynamique de couple typique
          </h2>
          <p className="text-[15px] text-[#5A5A5A] leading-relaxed bg-white rounded-3xl border border-[#E8E2DA] p-6">
            {profile.typical_couple_dynamic}
          </p>
        </section>

        <section className="grid md:grid-cols-2 gap-4">
          <div className="rounded-3xl bg-white border border-[#E8E2DA] p-6 space-y-3">
            <h3
              className="font-display text-xl text-[#2A2A2A]"
              style={{ letterSpacing: '-0.01em' }}
            >
              Tes 4 forces
            </h3>
            <ul className="space-y-2.5">
              {profile.strengths.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-[14px] text-[#2A2A2A] leading-snug">
                  <span className="text-[#5B9D7C] font-bold flex-shrink-0">+</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-white border border-[#E8E2DA] p-6 space-y-3">
            <h3
              className="font-display text-xl text-[#2A2A2A]"
              style={{ letterSpacing: '-0.01em' }}
            >
              Tes 4 points de vigilance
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
            background: `linear-gradient(160deg, ${profile.color_primary}0d 0%, ${profile.color_primary}1f 100%)`,
            border: `1px solid ${profile.color_primary}33`,
          }}
        >
          <p className="text-[11px] uppercase tracking-widest font-semibold text-[#5A5A5A]">
            Ton chemin de croissance
          </p>
          <h3
            className="font-display text-xl text-[#2A2A2A]"
            style={{ letterSpacing: '-0.01em' }}
          >
            Où aller maintenant
          </h3>
          <p className="text-[15px] text-[#2A2A2A] leading-relaxed">{profile.growth_path}</p>
        </section>

        <section className="rounded-3xl bg-white border border-[#E8E2DA] p-6 space-y-4">
          <h3
            className="font-display text-xl text-[#2A2A2A]"
            style={{ letterSpacing: '-0.01em' }}
          >
            Compatibilités
          </h3>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-[#5B9D7C] font-semibold mb-2">
              Profils qui matchent bien
            </p>
            <ul className="flex flex-wrap gap-2">
              {profile.compatibility_top_3.map((id) => {
                const r = renderCompatChip(id);
                if (typeof r === 'object' && r !== null && 'name' in r) {
                  return (
                    <li key={id}>
                      <Link
                        href={`/test/portrait/${id}`}
                        className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#5B9D7C]/10 text-[#5B9D7C] text-[13px] font-medium hover:bg-[#5B9D7C]/20"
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
            <p className="text-[11px] uppercase tracking-widest text-[#C9A86A] font-semibold mb-2">
              Profils qui demandent plus de travail
            </p>
            <ul className="flex flex-wrap gap-2">
              {profile.compatibility_difficult.map((id) => {
                const r = renderCompatChip(id);
                if (typeof r === 'object' && r !== null && 'name' in r) {
                  return (
                    <li key={id}>
                      <Link
                        href={`/test/portrait/${id}`}
                        className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#C9A86A]/10 text-[#9B7C3F] text-[13px] font-medium hover:bg-[#C9A86A]/20"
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
          <Link
            href="/test"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E63E5C] text-white font-semibold text-[15px] hover:bg-[#D4356B] transition-colors"
            style={{ boxShadow: '0 12px 28px -10px rgba(230,62,92,0.55)' }}
          >
            ← Retour aux résultats
          </Link>
        </div>
      </div>
    </div>
  );
}
