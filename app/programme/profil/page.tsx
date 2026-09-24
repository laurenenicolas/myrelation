'use client';
import { useEffect, useRef, useState } from 'react';
import { WindowChrome } from '../components/WindowChrome';
import { QuizGateScreen } from '../components/QuizGateScreen';
import { useProgrammeStore } from '../lib/store';
import { fileToAvatarDataUrl, PhotoImportError, photoErrorMessage } from '../lib/photo';
import { getProfileById } from '../../test/lib/quiz-data';
import styles from '../programme.module.css';

// Minuscules pour la pastille (« attachement sécure ») ; le titre de carte
// remet une majuscule via capitalize().
const ATTACHMENT_LABELS: Record<string, string> = {
  secure: 'sécure',
  anxious: 'anxieux',
  avoidant: 'évitant',
  disorganized: 'désorganisé',
};

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Nom français du portrait (« Le Bâtisseur Sécure »), l'id brut en secours. */
function portraitName(profileId: string): string {
  return getProfileById(profileId)?.name ?? profileId;
}

// Pattern color tokens, aligned with globals.css --p-*
const PATTERN_COLORS: Record<string, { primary: string; tint: string; deep: string }> = {
  giver:       { primary: '#F0D89C', tint: '#FBF3DC', deep: '#8A6F2E' },
  protector:   { primary: '#B0C3DE', tint: '#ECF1F8', deep: '#46618F' },
  adventurer:  { primary: '#F0B8A2', tint: '#FCEBE2', deep: '#A56146' },
  fusional:    { primary: '#E5A8C2', tint: '#F9E6EE', deep: '#944063' },
  independent: { primary: '#A8CFBA', tint: '#E7F2EC', deep: '#3F7560' },
  builder:     { primary: '#B8C2CC', tint: '#ECEFF2', deep: '#57677A' },
};

function patternColors(profileId: string) {
  const parts = profileId.split('_');
  const last = parts[parts.length - 1];
  return PATTERN_COLORS[last] ?? { primary: '#E63E5C', tint: '#FCEDEF', deep: '#B12541' };
}

function formatDuration(months: number | undefined): string {
  if (months === undefined) return '–';
  if (months < 12) return `${months} mois`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const yLab = years > 1 ? `${years} ans` : '1 an';
  if (rest === 0) return yLab;
  return `${yLab} et ${rest} mois`;
}

export default function ProfilPage() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const profile = useProgrammeStore((s) => s.profile);
  const setGender = useProgrammeStore((s) => s.setGender);
  const setPartner = useProgrammeStore((s) => s.setPartner);
  const setFirstName = useProgrammeStore((s) => s.setFirstName);
  const hasCompletedQuiz = useProgrammeStore((s) => s.hasCompletedQuiz);
  const quizResults = useProgrammeStore((s) => s.quizResults);
  const reset = useProgrammeStore((s) => s.reset);
  const setPhoto = useProgrammeStore((s) => s.setPhoto);

  /* ----- Photo de profil (reste dans le navigateur) ----- */
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  function openPhotoPicker() {
    setPhotoError(null);
    fileInputRef.current?.click();
  }

  async function onPhotoChosen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Permet de re-choisir le même fichier plus tard.
    e.target.value = '';
    if (!file) return;
    setPhotoBusy(true);
    setPhotoError(null);
    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      setPhoto(dataUrl);
    } catch (err) {
      setPhotoError(photoErrorMessage(err instanceof PhotoImportError ? err.code : 'decode'));
    } finally {
      setPhotoBusy(false);
    }
  }

  function removePhoto() {
    setPhotoError(null);
    setPhoto(null);
  }

  /**
   * Droit à l'effacement, version locale : tout ce que le site a enregistré
   * dans ce navigateur (test + programme) est supprimé, puis retour à l'accueil.
   */
  function deleteAllLocalData() {
    if (!window.confirm('Supprimer toutes tes données de cet appareil (test, résultats, programme) ? Cette action est définitive.')) return;
    reset();
    try {
      localStorage.removeItem('myrelation_quiz_state_v9_2b');
      localStorage.removeItem('myrelation_programme_state_v1');
    } catch {
      /* stockage indisponible */
    }
    window.location.href = '/';
  }

  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  if (!hasCompletedQuiz || !quizResults) return <QuizGateScreen />;

  const att = quizResults.attachment;
  const attachmentLabel = ATTACHMENT_LABELS[att.style] ?? att.style;
  const primaryProfileLabel = portraitName(quizResults.primaryProfileId);
  // Prénom du ou de la partenaire pour la ligne d'âges ; formulation neutre si
  // le prénom n'a pas été renseigné (valeur par défaut « ton partenaire »).
  const partnerTrimmed = profile.partnerName.trim();
  const partnerLabel =
    partnerTrimmed && partnerTrimmed !== 'ton partenaire' ? partnerTrimmed : 'ton ou ta partenaire';

  return (
    <WindowChrome>
      <div className={styles.view}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            marginBottom: 22,
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onPhotoChosen}
            style={{ display: 'none' }}
            aria-hidden="true"
            tabIndex={-1}
          />
          <button
            type="button"
            className={styles.avatarBtn}
            onClick={openPhotoPicker}
            disabled={photoBusy}
            aria-label={profile.photo ? 'Changer ma photo de profil' : 'Ajouter une photo de profil'}
            title={profile.photo ? 'Changer ma photo' : 'Ajouter une photo'}
          >
            {profile.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.photo} alt="" className={styles.avatarImg} />
            ) : (
              (profile.firstName || '?').charAt(0).toUpperCase()
            )}
            <span className={styles.avatarBadge} aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
                <circle cx="12" cy="13" r="3.5" />
              </svg>
            </span>
          </button>
          <div>
            <div
              style={{
                fontFamily: 'var(--font-display), Manrope, ui-sans-serif, system-ui, sans-serif',
                fontWeight: 700,
                fontSize: 26,
                letterSpacing: '-0.035em',
              }}
            >
              {profile.firstName}
            </div>
            <div
              style={{
                fontSize: 12.5,
                color: 'var(--rose-700)',
                background: 'var(--rose-soft)',
                padding: '4px 12px',
                borderRadius: 30,
                display: 'inline-block',
                marginTop: 7,
              }}
            >
              {primaryProfileLabel} · attachement {attachmentLabel}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 8 }}>
              {quizResults.relationshipDurationMonths !== undefined
                ? `En couple depuis ${formatDuration(quizResults.relationshipDurationMonths)}`
                : 'Durée du couple non renseignée'}
              {quizResults.userAge !== undefined ? ` · Toi : ${quizResults.userAge} ans` : ''}
              {quizResults.partnerAge !== undefined
                ? ` · ${partnerLabel} : ${quizResults.partnerAge} ans`
                : ''}
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Top 3 portraits */}
          <div className={styles.card}>
            <h3>Tes 3 portraits relationnels</h3>
            <div className={styles.hSub} style={{ marginBottom: 14 }}>
              Tu es un mélange unique de ces portraits.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {quizResults.profileTop3.map((p, i) => {
                const label = portraitName(p.profileId);
                const pc = patternColors(p.profileId);
                return (
                  <a
                    key={p.profileId + i}
                    href={`/test/portrait/${p.profileId}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '12px 14px',
                      borderRadius: 12,
                      background: pc.tint,
                      border: `1px solid ${pc.primary}`,
                      textDecoration: 'none',
                      color: 'var(--ink)',
                      transition: '0.15s',
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: pc.deep,
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'var(--font-display), Manrope, sans-serif',
                        fontWeight: 700,
                        fontSize: 13,
                        flexShrink: 0,
                      }}
                    >
                      {i + 1}
                    </span>
                    <span
                      style={{
                        flex: 1,
                        fontSize: 14,
                        fontWeight: 600,
                        color: pc.deep,
                      }}
                    >
                      {label}
                    </span>
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: pc.deep,
                      }}
                    >
                      {p.percentage}%
                    </span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Attachment */}
          <div className={styles.card}>
            <h3>Ton style d&apos;attachement · {capitalize(attachmentLabel)}</h3>
            <div className={styles.hSub} style={{ marginBottom: 16 }}>
              Deux axes mesurés par le test (échelle ECR-R).
            </div>
            <div style={{ marginBottom: 13 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12.5,
                  marginBottom: 6,
                }}
              >
                <span>Anxiété</span>
                <b style={{ fontWeight: 500 }}>{att.anxiety}/100</b>
              </div>
              <div
                style={{
                  height: 7,
                  background: 'var(--line)',
                  borderRadius: 30,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${att.anxiety}%`,
                    height: '100%',
                    background: '#F2BAC9',
                    borderRadius: 30,
                  }}
                ></div>
              </div>
            </div>
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12.5,
                  marginBottom: 6,
                }}
              >
                <span>Évitement</span>
                <b style={{ fontWeight: 500 }}>{att.avoidance}/100</b>
              </div>
              <div
                style={{
                  height: 7,
                  background: 'var(--line)',
                  borderRadius: 30,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${att.avoidance}%`,
                    height: '100%',
                    background: '#F2BAC9',
                    borderRadius: 30,
                  }}
                ></div>
              </div>
            </div>
          </div>

          {/* Toi et ton partenaire (édition) */}
          <div className={styles.card}>
            <h3>Toi et {profile.partnerName}</h3>
            <div className={styles.hSub} style={{ marginBottom: 14 }}>
              Tu peux ajuster ces infos. Le programme s&apos;adapte.
            </div>

            <ProfileRow label="Ta photo">
              <div className={styles.photoActions}>
                <button type="button" className={styles.photoBtn} onClick={openPhotoPicker} disabled={photoBusy}>
                  {photoBusy ? 'Un instant…' : profile.photo ? 'Changer la photo' : 'Ajouter une photo'}
                </button>
                {profile.photo && (
                  <button type="button" className={styles.photoBtn} onClick={removePhoto} disabled={photoBusy}>
                    Retirer
                  </button>
                )}
              </div>
            </ProfileRow>
            {photoError && (
              <p role="alert" style={{ marginTop: -4, marginBottom: 12, fontSize: 12.5, color: 'var(--rose-700)', lineHeight: 1.5 }}>
                {photoError}
              </p>
            )}

            <ProfileRow label="Ton prénom">
              <input
                value={profile.firstName}
                onChange={(e) => setFirstName(e.target.value)}
                style={inputStyle}
              />
            </ProfileRow>

            <ProfileRow label="Je suis">
              <div
                style={{
                  display: 'inline-flex',
                  background: 'var(--cream)',
                  border: '1px solid var(--line)',
                  borderRadius: 30,
                  padding: 3,
                }}
              >
                <button
                  type="button"
                  onClick={() => setGender('f')}
                  style={segStyle(profile.gender === 'f')}
                >
                  une femme
                </button>
                <button
                  type="button"
                  onClick={() => setGender('m')}
                  style={segStyle(profile.gender === 'm')}
                >
                  un homme
                </button>
              </div>
            </ProfileRow>

            <ProfileRow label="Prénom de ton ou ta partenaire">
              <input
                value={profile.partnerName}
                onChange={(e) => setPartner(e.target.value)}
                placeholder="son prénom"
                style={inputStyle}
              />
            </ProfileRow>

            <p style={{ marginTop: 10, fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
              Le contenu se réaccorde immédiatement, même pendant une session en cours. Ta photo est réduite et enregistrée dans ce navigateur,
              elle n&apos;est envoyée nulle part.
            </p>
          </div>

          {/* Tes données : tout est sur cet appareil, et tu peux tout effacer */}
          <div className={styles.card}>
            <h3>Tes données</h3>
            <div className={styles.hSub} style={{ marginBottom: 14 }}>
              Tes réponses, tes résultats et ta progression sont enregistrés uniquement dans ce navigateur. Rien n&apos;est envoyé à MyLoveLab.
              Sur un appareil partagé, pense à les effacer.
            </div>
            <button
              type="button"
              onClick={deleteAllLocalData}
              style={{
                fontFamily: 'inherit',
                fontSize: 13.5,
                fontWeight: 600,
                padding: '10px 16px',
                borderRadius: 999,
                border: '1.5px solid var(--rose)',
                background: '#fff',
                color: 'var(--rose)',
                cursor: 'pointer',
              }}
            >
              Supprimer toutes mes données de cet appareil
            </button>
            <p style={{ marginTop: 10, fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
              Détails dans la <a href="/politique-confidentialite" style={{ color: 'var(--rose)' }}>politique de confidentialité</a>.
            </p>
          </div>
        </div>
      </div>
    </WindowChrome>
  );
}

const inputStyle: React.CSSProperties = {
  fontFamily: 'Roboto',
  fontSize: 13.5,
  border: '1px solid var(--line)',
  borderRadius: 10,
  padding: '9px 12px',
  background: '#fff',
  width: 150,
  color: 'var(--ink)',
};

const segStyle = (active: boolean): React.CSSProperties => ({
  fontSize: 12.5,
  padding: '6px 14px',
  borderRadius: 30,
  cursor: 'pointer',
  color: active ? '#fff' : 'var(--ink-soft)',
  background: active ? 'var(--rose)' : 'transparent',
  border: 'none',
  fontWeight: active ? 500 : 400,
  fontFamily: 'inherit',
});

function ProfileRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        marginBottom: 12,
        flexWrap: 'wrap',
      }}
    >
      <span style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{label}</span>
      {children}
    </div>
  );
}
