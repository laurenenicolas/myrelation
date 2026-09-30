'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { FinDimensionSpec } from '../lib/level-types';
import type { DimensionKey } from '../lib/types';
import { useProgrammeStore } from '../lib/store';
import { getProgram } from '../lib/program';
import { getDimensionsMeta, getDimensionMeta, type DimensionMeta } from '../data/dimensions';
import { genderize, capitalizeFirst } from '../lib/accord';
import { DimensionIcon } from './DimensionIcon';
import { useLocale } from '../../../../components/i18n/LocaleProvider';
import { localePath, pick } from '../../../../lib/i18n';

const STR = {
  fr: {
    dateLocale: 'fr-FR',
    diplomaFile: 'diplome-mylovelab.png',
    storyFile: 'mylovelab-story.png',
    certifies: 'MyLoveLab certifie que',
    completedNamed: 'a complété les 10 niveaux de la dimension',
    completedYou: 'tu as complété les 10 niveaux de la dimension',
    holdsNamed: 'et porte désormais le titre de',
    holdsYou: 'et que tu portes désormais le titre de',
    dimensionDone: 'Dimension complétée.',
    preparing: 'Préparation…',
    download: 'Télécharger mon diplôme',
    share: 'Partager',
    collection: 'Ta collection',
    collectionNote: 'Chaque dimension complétée allume son sceau.',
    recommended: (label: string) => (
      <>
        D&apos;après ton test, ton plus grand terrain de progression s&apos;appelle <b>{label}</b>.
      </>
    ),
    openDimension: (short: string) => `Ouvrir la dimension ${short}`,
    explore: 'Explorer les dimensions',
    chooseMyself: 'Choisir moi-même',
  },
  en: {
    dateLocale: 'en-US',
    diplomaFile: 'mylovelab-diploma.png',
    storyFile: 'mylovelab-story.png',
    certifies: 'MyLoveLab certifies that',
    completedNamed: 'has completed the 10 levels of the dimension',
    completedYou: 'you have completed the 10 levels of the dimension',
    holdsNamed: 'and now holds the title of',
    holdsYou: 'and that you now hold the title of',
    dimensionDone: 'Dimension complete.',
    preparing: 'Preparing…',
    download: 'Download my diploma',
    share: 'Share',
    collection: 'Your collection',
    collectionNote: 'Each completed dimension lights up its seal.',
    recommended: (label: string) => (
      <>
        Based on your test, your biggest area for growth is <b>{label}</b>.
      </>
    ),
    openDimension: (short: string) => `Open the ${short} dimension`,
    explore: 'Explore the dimensions',
    chooseMyself: 'Choose on my own',
  },
};

type FinStrings = (typeof STR)['fr'];

/**
 * Écran de fin de dimension, composant standard, déclenché à la
 * validation du quiz du niveau 10 (spécification COM.10).
 *
 * Séquence : confettis + sceau → "Dimension complétée." → le chemin
 * (10 niveaux cochés) → le diplôme nominatif (téléchargeable en PNG,
 * partageable en story 9:16) → la collection des 7 sceaux → le pont
 * vers la dimension recommandée (score le plus bas du test initial).
 * L'écran ne se termine jamais sur une fin : le moment post-complétion
 * est le pic de risque de départ, chaque sortie est une ouverture.
 *
 * Le contenu propre à la dimension (titre décerné, stats, pont) vient
 * du JSON (`special`), le copy commun vit ici. Typographie du site
 * (Manrope + Roboto) partout, diplôme compris, pour l'harmonie.
 */

/** Même mapping quiz → programme que AccueilView (source : test v9). */
const QUIZ_TO_PROGRAM_DIM: Record<string, DimensionKey> = {
  communication: 'communication',
  affection_appreciation: 'langages_amour',
  conflits_reparation: 'gestion_conflits',
  intimite: 'intimite_desir',
  confiance_attachement: 'attachement_securite',
  engagement_projet: 'projet_commun',
  soutien_coregulation: 'confiance',
};

const CREME = '#FBF9F6';
const FRAMBOISE = '#E63E5C';
const INK = '#2A2422';
const SOFT = '#6B6259';
const GRIS = '#9A9088';

/* ---------------------------------------------------------------------------
 * Génération d'images (diplôme + story), Canvas natif, aucune dépendance.
 * -------------------------------------------------------------------------*/

function cssFont(varName: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  return v || fallback;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Médaillon framboise avec bulle de dialogue (sceau de la dimension). */
function drawSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.fillStyle = FRAMBOISE;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = Math.max(2, r * 0.045);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
  ctx.stroke();

  const bw = r * 1.02;
  const bh = r * 0.7;
  const bx = cx - bw / 2;
  const by = cy - bh / 2 - r * 0.08;
  ctx.fillStyle = '#fff';
  roundRectPath(ctx, bx, by, bw, bh, bh * 0.32);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.2, by + bh - 1);
  ctx.lineTo(cx - r * 0.02, by + bh + r * 0.2);
  ctx.lineTo(cx + r * 0.2, by + bh - 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = FRAMBOISE;
  const dotY = by + bh / 2;
  for (const dx of [-0.24, 0, 0.24]) {
    ctx.beginPath();
    ctx.arc(cx + dx * r, dotY, r * 0.055, 0, Math.PI * 2);
    ctx.fill();
  }
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

type DiplomaData = {
  /** Prénom, ou chaîne vide : le diplôme s'adresse alors directement à « tu » */
  prenom: string;
  dimensionTitre: string;
  titre: string; // déjà genré
  stats: string;
  sousTitre: string;
  date: string;
  /** Textes d'interface dans la langue courante */
  s: FinStrings;
};

/** Diplôme vertical 1080×1350, aux couleurs et polices du site. */
function drawDiploma(d: DiplomaData): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d')!;
  const disp = cssFont('--font-display', 'Manrope, sans-serif');
  const body = cssFont('--font-body', 'Roboto, sans-serif');
  const cx = 540;

  ctx.fillStyle = CREME;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = FRAMBOISE;
  ctx.lineWidth = 5;
  ctx.strokeRect(48, 48, 984, 1254);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(66, 66, 948, 1218);

  drawSeal(ctx, cx, 250, 86);

  ctx.textAlign = 'center';
  ctx.fillStyle = SOFT;
  ctx.font = `400 30px ${body}`;
  ctx.fillText(d.s.certifies, cx, 430);

  // Sans prénom, la ligne du nom saute et la phrase passe au « tu ».
  let y: number;
  if (d.prenom) {
    ctx.fillStyle = INK;
    ctx.font = `800 80px ${disp}`;
    ctx.fillText(d.prenom, cx, 525);
    y = 600;
  } else {
    y = 500;
  }

  ctx.fillStyle = SOFT;
  ctx.font = `400 30px ${body}`;
  ctx.fillText(
    d.prenom ? d.s.completedNamed : d.s.completedYou,
    cx,
    y,
  );
  y += 75;

  ctx.fillStyle = INK;
  ctx.font = `800 54px ${disp}`;
  ctx.fillText(d.dimensionTitre, cx, y);
  y += 75;

  ctx.fillStyle = SOFT;
  ctx.font = `400 30px ${body}`;
  ctx.fillText(
    d.prenom ? d.s.holdsNamed : d.s.holdsYou,
    cx,
    y,
  );
  y += 75;

  ctx.fillStyle = FRAMBOISE;
  ctx.font = `700 46px ${disp}`;
  for (const line of wrapLines(ctx, d.titre, 880)) {
    ctx.fillText(line, cx, y);
    y += 58;
  }

  ctx.fillStyle = FRAMBOISE;
  ctx.fillRect(cx - 40, y + 22, 80, 3);

  ctx.fillStyle = INK;
  ctx.font = `400 30px ${body}`;
  ctx.fillText(d.date, cx, y + 92);

  ctx.fillStyle = GRIS;
  ctx.font = `400 27px ${body}`;
  ctx.fillText(d.stats, cx, 1230);

  return canvas;
}

/** Story 9:16 (1080×1920) : sceau + titre, prénom seul comme donnée perso. */
function drawStory(d: DiplomaData): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d')!;
  const disp = cssFont('--font-display', 'Manrope, sans-serif');
  const body = cssFont('--font-body', 'Roboto, sans-serif');
  const cx = 540;

  ctx.fillStyle = CREME;
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = FRAMBOISE;
  ctx.lineWidth = 5;
  ctx.strokeRect(48, 48, 984, 1824);

  drawSeal(ctx, cx, 520, 130);

  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = `800 66px ${disp}`;
  ctx.fillText(d.s.dimensionDone, cx, 790);

  ctx.fillStyle = FRAMBOISE;
  ctx.font = `700 46px ${disp}`;
  ctx.fillText(d.dimensionTitre, cx, 870);

  ctx.fillStyle = SOFT;
  ctx.font = `400 33px ${body}`;
  ctx.fillText(d.sousTitre, cx, 950);

  let y = 1140;
  if (d.prenom) {
    ctx.fillStyle = INK;
    ctx.font = `700 52px ${disp}`;
    ctx.fillText(d.prenom, cx, 1120);
    y = 1190;
  }

  ctx.fillStyle = FRAMBOISE;
  ctx.font = `700 40px ${disp}`;
  for (const line of wrapLines(ctx, d.titre, 880)) {
    ctx.fillText(line, cx, y);
    y += 52;
  }

  ctx.fillStyle = FRAMBOISE;
  ctx.font = `700 34px ${disp}`;
  ctx.fillText('mylovelab.fr', cx, 1800);

  return canvas;
}

async function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((res) => canvas.toBlob((b) => res(b), 'image/png'));
}

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* ---------------------------------------------------------------------------
 * Composant
 * -------------------------------------------------------------------------*/

export function FinDimensionScreen({
  spec,
  dimensionKey,
}: {
  spec: FinDimensionSpec;
  dimensionKey: DimensionKey;
}) {
  const router = useRouter();
  const locale = useLocale();
  const s = pick(STR, locale);
  const profile = useProgrammeStore((st) => st.profile);
  const quizResults = useProgrammeStore((st) => st.quizResults);
  const progress = useProgrammeStore((st) => st.progress);
  const [busy, setBusy] = useState<'diplome' | 'story' | null>(null);

  const g = (t: string | undefined) => genderize(t, profile, locale);
  // Prénom vide ou valeur par défaut « toi » → le diplôme tutoie sans nom.
  const rawName = profile.firstName.trim();
  const prenom = rawName && rawName.toLowerCase() !== 'toi' ? rawName : '';
  const titre = g(spec.titreDiplome);
  const dateStr = new Date().toLocaleDateString(s.dateLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const niveaux = useMemo(
    () =>
      getProgram(locale)[dimensionKey].niveaux
        .filter((l) => l.ready && l.title)
        .map((l) => l.title),
    [dimensionKey, locale],
  );

  /** Dimension recommandée : score le plus bas du test initial (hors dimension finie). */
  const recommended: DimensionMeta | null = useMemo(() => {
    const scores = quizResults?.dimensionScores;
    let best: { key: DimensionKey; score: number } | null = null;
    if (scores) {
      for (const [quizKey, score] of Object.entries(scores)) {
        const pk = QUIZ_TO_PROGRAM_DIM[quizKey];
        if (!pk || pk === dimensionKey || typeof score !== 'number') continue;
        if (!best || score < best.score) best = { key: pk, score };
      }
    }
    if (best) return getDimensionMeta(best.key, locale) ?? null;
    return getDimensionsMeta(locale).find((d) => d.key !== dimensionKey) ?? null;
  }, [quizResults, dimensionKey, locale]);

  const confetti = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 1.4,
        dur: 2.6 + Math.random() * 1.8,
        size: 6 + Math.random() * 6,
        color: [FRAMBOISE, '#F2B8C6', '#EADFCE', '#F5D9A8'][i % 4],
        round: i % 3 === 0,
      })),
    [],
  );

  const diplomaData: DiplomaData = {
    prenom,
    dimensionTitre: spec.dimensionTitre,
    titre,
    stats: spec.statsDiplome,
    sousTitre: spec.sousTitre,
    date: dateStr,
    s,
  };

  async function downloadDiploma() {
    if (busy) return;
    setBusy('diplome');
    try {
      await document.fonts?.ready;
      const blob = await canvasToBlob(drawDiploma(diplomaData));
      if (blob) saveBlob(blob, s.diplomaFile);
    } catch {
      /* le diplôme reste visible à l'écran */
    } finally {
      setBusy(null);
    }
  }

  async function shareStory() {
    if (busy) return;
    setBusy('story');
    try {
      await document.fonts?.ready;
      const blob = await canvasToBlob(drawStory(diplomaData));
      if (!blob) return;
      const file = new File([blob], s.storyFile, { type: 'image/png' });
      if (
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({ files: [file] }).catch(() => {});
      } else {
        saveBlob(blob, s.storyFile);
      }
    } catch {
      /* silencieux : le partage est un bonus */
    } finally {
      setBusy(null);
    }
  }

  const btnBase: React.CSSProperties = {
    width: '100%',
    padding: '14px 18px',
    borderRadius: 14,
    fontFamily: 'inherit',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        overflowY: 'auto',
        background: CREME,
        color: INK,
        fontFamily: 'var(--font-body), Roboto, system-ui, sans-serif',
      }}
    >
      <style>{`
        @keyframes mllFdFall { 0% { transform: translateY(-8vh) rotate(0deg); opacity: 1 } 85% { opacity: 1 } 100% { transform: translateY(106vh) rotate(560deg); opacity: 0 } }
        @keyframes mllFdPop { 0% { transform: scale(0.3); opacity: 0 } 70% { transform: scale(1.08) } 100% { transform: scale(1); opacity: 1 } }
        @keyframes mllFdUp { 0% { transform: translateY(16px); opacity: 0 } 100% { transform: translateY(0); opacity: 1 } }
        @keyframes mllFdCheck { 0% { transform: scale(0); opacity: 0 } 100% { transform: scale(1); opacity: 1 } }
      `}</style>

      {/* L'instant : pluie de confettis */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        {confetti.map((c, i) => (
          <span
            key={i}
            style={{
              position: 'absolute',
              top: 0,
              left: `${c.left}%`,
              width: c.size,
              height: c.round ? c.size : c.size * 1.7,
              background: c.color,
              borderRadius: c.round ? '50%' : 2,
              animation: `mllFdFall ${c.dur}s ${c.delay}s ease-in both`,
            }}
          />
        ))}
      </div>

      <div style={{ maxWidth: 520, margin: '0 auto', padding: '52px 22px 64px' }}>
        {/* Le sceau */}
        <div
          style={{
            width: 96,
            height: 96,
            margin: '0 auto',
            borderRadius: '50%',
            background: FRAMBOISE,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 30px rgba(230,62,92,0.35)',
            animation: 'mllFdPop 0.7s 0.3s ease both',
          }}
        >
          <DimensionIcon dim={dimensionKey} color="#fff" size={46} />
        </div>

        {/* Le titre (après l'instant) */}
        <div style={{ textAlign: 'center', animation: 'mllFdUp 0.7s 2s ease both' }}>
          <h1
            style={{
              fontFamily: 'var(--font-display), Manrope, sans-serif',
              fontSize: 34,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              margin: '26px 0 8px',
            }}
          >
            {s.dimensionDone}
          </h1>
          <p style={{ fontSize: 15.5, color: SOFT, margin: 0 }}>{spec.sousTitre}</p>
        </div>

        {/* Le chemin : tour d'honneur des 10 niveaux */}
        <div style={{ margin: '34px 0 0', animation: 'mllFdUp 0.7s 2.3s ease both' }}>
          {niveaux.map((t, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '9px 2px',
                borderBottom:
                  i < niveaux.length - 1 ? '1px solid rgba(42,36,34,0.07)' : 'none',
              }}
            >
              <span
                style={{
                  width: 22,
                  height: 22,
                  flex: '0 0 22px',
                  borderRadius: '50%',
                  background: FRAMBOISE,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  animation: `mllFdCheck 0.35s ${2.5 + i * 0.16}s ease both`,
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4">
                  <path d="m5 12 5 5L20 7" strokeLinecap="round" />
                </svg>
              </span>
              <span style={{ fontSize: 14.5 }}>
                <b style={{ color: GRIS, fontWeight: 600, marginRight: 6 }}>{i + 1}</b>
                {capitalizeFirst(t)}
              </span>
            </div>
          ))}
        </div>

        {/* Le diplôme */}
        <div style={{ animation: 'mllFdUp 0.7s 2.9s ease both' }}>
          <div
            style={{
              margin: '34px 0 0',
              padding: '34px 24px 28px',
              background: '#fff',
              border: `2px solid ${FRAMBOISE}`,
              borderRadius: 6,
              boxShadow: `inset 0 0 0 6px #fff, inset 0 0 0 7.5px rgba(230,62,92,0.55)`,
              textAlign: 'center',
            }}
          >
            <p style={{ fontSize: 13, color: SOFT, margin: 0 }}>{s.certifies}</p>
            {prenom !== '' && (
              <p
                style={{
                  fontFamily: 'var(--font-display), Manrope, sans-serif',
                  fontSize: 30,
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  margin: '8px 0',
                }}
              >
                {prenom}
              </p>
            )}
            <p style={{ fontSize: 13, color: SOFT, margin: prenom ? 0 : '6px 0 0' }}>
              {prenom ? s.completedNamed : s.completedYou}
            </p>
            <p
              style={{
                fontFamily: 'var(--font-display), Manrope, sans-serif',
                fontSize: 20,
                fontWeight: 800,
                margin: '8px 0',
              }}
            >
              {spec.dimensionTitre}
            </p>
            <p style={{ fontSize: 13, color: SOFT, margin: 0 }}>
              {prenom ? s.holdsNamed : s.holdsYou}
            </p>
            <p
              style={{
                fontFamily: 'var(--font-display), Manrope, sans-serif',
                fontSize: 17.5,
                fontWeight: 700,
                color: FRAMBOISE,
                margin: '8px 0 14px',
              }}
            >
              {titre}
            </p>
            <div style={{ width: 46, height: 2, background: FRAMBOISE, margin: '0 auto 12px' }} />
            <p style={{ fontSize: 13.5, margin: '0 0 10px' }}>{dateStr}</p>
            <p style={{ fontSize: 11.5, color: GRIS, margin: 0 }}>{spec.statsDiplome}</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
            <button
              type="button"
              onClick={downloadDiploma}
              disabled={busy !== null}
              style={{
                ...btnBase,
                background: FRAMBOISE,
                color: '#fff',
                border: 'none',
                opacity: busy === 'diplome' ? 0.6 : 1,
              }}
            >
              {busy === 'diplome' ? s.preparing : s.download}
            </button>
            <button
              type="button"
              onClick={shareStory}
              disabled={busy !== null}
              style={{
                ...btnBase,
                background: 'transparent',
                color: FRAMBOISE,
                border: `1.5px solid ${FRAMBOISE}`,
                opacity: busy === 'story' ? 0.6 : 1,
              }}
            >
              {busy === 'story' ? s.preparing : s.share}
            </button>
          </div>
        </div>

        {/* La collection */}
        <div
          style={{
            marginTop: 36,
            textAlign: 'center',
            animation: 'mllFdUp 0.7s 3.2s ease both',
          }}
        >
          <p
            style={{
              fontSize: 11,
              textTransform: 'uppercase',
              letterSpacing: '0.16em',
              fontWeight: 700,
              color: GRIS,
              margin: '0 0 14px',
            }}
          >
            {s.collection}
          </p>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            {getDimensionsMeta(locale).map((meta) => {
              const lit =
                meta.key === dimensionKey ||
                (progress[meta.key]?.validatedLevels ?? []).includes(10);
              return (
                <div key={meta.key} style={{ width: 58, textAlign: 'center' }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      margin: '0 auto',
                      borderRadius: '50%',
                      background: lit ? FRAMBOISE : '#EAE4DA',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: lit ? '0 6px 16px rgba(230,62,92,0.3)' : 'none',
                    }}
                  >
                    <DimensionIcon
                      dim={meta.key}
                      color={lit ? '#fff' : GRIS}
                      size={20}
                    />
                  </div>
                  <span
                    style={{
                      display: 'block',
                      fontSize: 9.5,
                      lineHeight: 1.25,
                      marginTop: 5,
                      color: lit ? INK : GRIS,
                      fontWeight: lit ? 700 : 400,
                    }}
                  >
                    {meta.shortLabel}
                  </span>
                </div>
              );
            })}
          </div>
          <p style={{ fontSize: 11.5, color: GRIS, margin: '12px 0 0' }}>
            {s.collectionNote}
          </p>
        </div>

        {/* Le pont : jamais une fin */}
        <div
          style={{
            marginTop: 36,
            padding: '22px 20px',
            background: '#fff',
            border: '1px solid rgba(42,36,34,0.08)',
            borderRadius: 18,
            textAlign: 'center',
            animation: 'mllFdUp 0.7s 3.5s ease both',
          }}
        >
          <p style={{ fontSize: 14.5, lineHeight: 1.6, margin: 0 }}>{spec.pont.texte}</p>
          {recommended && (
            <p style={{ fontSize: 14.5, lineHeight: 1.6, margin: '12px 0 0' }}>
              {s.recommended(recommended.label)}
            </p>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
            <button
              type="button"
              onClick={() =>
                router.push(
                  recommended
                    ? `${localePath(locale, '/programme/parcours')}#dim-${recommended.key}`
                    : localePath(locale, '/programme/parcours'),
                )
              }
              style={{ ...btnBase, background: FRAMBOISE, color: '#fff', border: 'none' }}
            >
              {recommended ? s.openDimension(recommended.shortLabel) : s.explore}
            </button>
            <button
              type="button"
              onClick={() => router.push(localePath(locale, '/programme/parcours'))}
              style={{
                ...btnBase,
                background: 'transparent',
                color: INK,
                border: '1.5px solid rgba(42,36,34,0.18)',
                fontWeight: 600,
              }}
            >
              {s.chooseMyself}
            </button>
          </div>
          <p style={{ fontSize: 12, color: GRIS, margin: '14px 0 0', lineHeight: 1.5 }}>
            {spec.pont.derniereLigne}
          </p>
        </div>
      </div>
    </div>
  );
}
