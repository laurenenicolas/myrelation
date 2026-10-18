'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { WindowChrome } from '../components/WindowChrome';
import { QuizGateScreen } from '../components/QuizGateScreen';
import { useProgrammeStore } from '../lib/store';
import { fileToAvatarDataUrl, PhotoImportError, type PhotoError } from '../lib/photo';
import { getQuizData } from '../../test/lib/quiz-data';
import { formatDuration as formatDurationLocale } from '../../test/lib/duration';
import { useLocale } from '../../../../components/i18n/LocaleProvider';
import { useDuo } from '../../../../components/duo/DuoProvider';
import { nameOr } from '../../../../lib/duo/strings';
import { localePath, pick, type Locale } from '../../../../lib/i18n';
import styles from '../programme.module.css';

const STR = {
  fr: {
    // Minuscules pour la pastille (« attachement sécure ») ; le titre de carte
    // remet une majuscule via capitalize().
    attachment: {
      secure: 'sécure',
      anxious: 'anxieux',
      avoidant: 'évitant',
      disorganized: 'désorganisé',
    } as Record<string, string>,
    photoErrors: {
      not_image: 'Ce fichier n’est pas une image. Choisis une photo (JPG, PNG, HEIC, WebP…).',
      too_big: 'Cette image est trop lourde (plus de 20 Mo). Choisis-en une plus légère.',
      unsupported: 'Ton navigateur ne sait pas lire ce format d’image. Essaie avec un JPG ou un PNG.',
      decode: 'Impossible de lire cette image. Essaie avec une autre photo.',
    } as Record<PhotoError, string>,
    confirmDelete: 'Supprimer toutes tes données de cet appareil (test, résultats, programme) ? Cette action est définitive.',
    partnerFallback: 'ton ou ta partenaire',
    changePhotoAria: 'Changer ma photo de profil',
    addPhotoAria: 'Ajouter une photo de profil',
    changePhotoTitle: 'Changer ma photo',
    addPhotoTitle: 'Ajouter une photo',
    pill: (portrait: string, label: string) => `${portrait} · attachement ${label}`,
    together: (d: string) => `En couple depuis ${d}`,
    durationUnknown: 'Durée du couple non renseignée',
    ageYou: (n: number) => ` · Toi : ${n} ans`,
    agePartner: (name: string, n: number) => ` · ${name} : ${n} ans`,
    portraitsTitle: 'Tes 3 portraits relationnels',
    portraitsSub: 'Tu es un mélange unique de ces portraits.',
    attachmentTitle: (label: string) => `Ton style d'attachement · ${label}`,
    attachmentSub: 'Deux axes mesurés par le test (échelle ECR-R).',
    anxiety: 'Anxiété',
    avoidance: 'Évitement',
    youAnd: (partner: string) => `Toi et ${partner}`,
    youAndSub: "Tu peux ajuster ces infos. Le programme s'adapte.",
    rowPhoto: 'Ta photo',
    busy: 'Un instant…',
    changePhoto: 'Changer la photo',
    addPhoto: 'Ajouter une photo',
    remove: 'Retirer',
    rowFirstName: 'Ton prénom',
    rowIAm: 'Je suis',
    woman: 'une femme',
    man: 'un homme',
    rowPartner: 'Prénom de ton ou ta partenaire',
    partnerPlaceholder: 'son prénom',
    editNote: "Le contenu se réaccorde immédiatement, même pendant une session en cours. Ta photo est réduite et enregistrée dans ce navigateur, elle n'est envoyée nulle part.",
    datesTitle: 'Nos dates importantes',
    datesSub: 'Anniversaire du couple, anniversaires, fêtes et dates perso, avec des rappels. Tout peut être envoyé dans ton agenda (iPhone, Google Agenda).',
    datesBtn: 'Ouvrir le calendrier',
    datesAdd: 'Ajouter une date',
    dataTitle: 'Tes données',
    dataSub: "Tes réponses, tes résultats et ta progression sont enregistrés dans ce navigateur. Sans compte, rien n'est envoyé à MyLoveLab ; avec un compte Duo, seules les données partagées du Mode Duo et ta sauvegarde le sont. Sur un appareil partagé, pense à les effacer.",
    duoTitle: 'Mon compte Duo',
    duoAnon: 'Relie ton programme à celui de ton ou ta partenaire : météo du jour, question du jour, pensées, progression et dates partagées.',
    duoSolo: 'Ton compte est créé. Il reste à inviter ton ou ta partenaire.',
    duoLinked: (n: string) => `Ton compte est relié à celui de ${n}.`,
    duoOff: 'Le Mode Duo arrive bientôt.',
    duoOpen: 'Ouvrir mon espace Duo',
    duoCreate: 'Créer mon compte',
    deleteBtn: 'Supprimer toutes mes données de cet appareil',
    detailsBefore: 'Détails dans la ',
    privacyLink: 'politique de confidentialité',
    detailsAfter: '.',
  },
  en: {
    attachment: {
      secure: 'secure',
      anxious: 'anxious',
      avoidant: 'avoidant',
      disorganized: 'disorganized',
    } as Record<string, string>,
    photoErrors: {
      not_image: 'This file is not an image. Choose a photo (JPG, PNG, HEIC, WebP…).',
      too_big: 'This image is too large (over 20 MB). Choose a smaller one.',
      unsupported: 'Your browser can’t read this image format. Try a JPG or a PNG.',
      decode: 'We couldn’t read this image. Try another photo.',
    } as Record<PhotoError, string>,
    confirmDelete: 'Delete all your data from this device (test, results, program)? This can’t be undone.',
    partnerFallback: 'your partner',
    changePhotoAria: 'Change my profile photo',
    addPhotoAria: 'Add a profile photo',
    changePhotoTitle: 'Change my photo',
    addPhotoTitle: 'Add a photo',
    pill: (portrait: string, label: string) => `${portrait} · ${label} attachment`,
    together: (d: string) => `Together for ${d}`,
    durationUnknown: 'Relationship length not provided',
    ageYou: (n: number) => ` · You: ${n} years old`,
    agePartner: (name: string, n: number) => ` · ${name}: ${n} years old`,
    portraitsTitle: 'Your 3 relationship profiles',
    portraitsSub: 'You are a unique mix of these profiles.',
    attachmentTitle: (label: string) => `Your attachment style · ${label}`,
    attachmentSub: 'Two axes measured by the test (ECR-R scale).',
    anxiety: 'Anxiety',
    avoidance: 'Avoidance',
    youAnd: (partner: string) => `You and ${partner}`,
    youAndSub: 'You can adjust this info. The program adapts.',
    rowPhoto: 'Your photo',
    busy: 'One moment…',
    changePhoto: 'Change photo',
    addPhoto: 'Add a photo',
    remove: 'Remove',
    rowFirstName: 'Your first name',
    rowIAm: 'I am',
    woman: 'a woman',
    man: 'a man',
    rowPartner: 'Your partner’s first name',
    partnerPlaceholder: 'their first name',
    editNote: 'The content adjusts right away, even in the middle of a session. Your photo is resized and saved in this browser. It isn’t sent anywhere.',
    datesTitle: 'Our important dates',
    datesSub: 'Your anniversary, birthdays, holidays and personal dates, with reminders. Everything can be sent to your calendar app (iPhone, Google Calendar).',
    datesBtn: 'Open the calendar',
    datesAdd: 'Add a date',
    dataTitle: 'Your data',
    dataSub: 'Your answers, your results and your progress are saved in this browser. Without an account, nothing is sent to MyLoveLab; with a Duo account, only the shared data of Duo mode and your backup are. On a shared device, remember to delete them.',
    duoTitle: 'My Duo account',
    duoAnon: 'Link your program to your partner’s: daily weather, question of the day, thoughts, progress and shared dates.',
    duoSolo: 'Your account is created. Now invite your partner.',
    duoLinked: (n: string) => `Your account is linked to ${n}’s.`,
    duoOff: 'Duo mode is coming soon.',
    duoOpen: 'Open my Duo space',
    duoCreate: 'Create my account',
    deleteBtn: 'Delete all my data from this device',
    detailsBefore: 'Details in the ',
    privacyLink: 'privacy policy',
    detailsAfter: '.',
  },
};

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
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

function formatDuration(months: number | undefined, locale: Locale): string {
  if (months === undefined) return '–';
  if (locale === 'en') return formatDurationLocale(months, 'en');
  if (months < 12) return `${months} mois`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const yLab = years > 1 ? `${years} ans` : '1 an';
  if (rest === 0) return yLab;
  return `${yLab} et ${rest} mois`;
}

/**
 * La page pose WindowChrome (qui fournit le DuoProvider) autour du contenu :
 * le contenu peut ainsi lire useDuo() (carte « Mon compte Duo »).
 */
export default function ProfilPage() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const hasCompletedQuiz = useProgrammeStore((s) => s.hasCompletedQuiz);
  const quizResults = useProgrammeStore((s) => s.quizResults);
  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  if (!hasCompletedQuiz || !quizResults) return <QuizGateScreen />;
  return (
    <WindowChrome>
      <ProfilContent />
    </WindowChrome>
  );
}

function ProfilContent() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const { getProfileById } = getQuizData(locale);
  /** Nom du portrait (« Le Bâtisseur Sécure » / « The Secure Builder »), l'id brut en secours. */
  const portraitName = (profileId: string): string => getProfileById(profileId)?.name ?? profileId;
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
  const duo = useDuo();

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
      setPhotoError(s.photoErrors[err instanceof PhotoImportError ? err.code : 'decode']);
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
    if (!window.confirm(s.confirmDelete)) return;
    reset();
    try {
      localStorage.removeItem('myrelation_quiz_state_v9_2b');
      localStorage.removeItem('myrelation_programme_state_v1');
    } catch {
      /* stockage indisponible */
    }
    window.location.href = localePath(locale, '/');
  }

  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  if (!hasCompletedQuiz || !quizResults) return <QuizGateScreen />;

  const att = quizResults.attachment;
  const attachmentLabel = s.attachment[att.style] ?? att.style;
  const primaryProfileLabel = portraitName(quizResults.primaryProfileId);
  // Prénom du ou de la partenaire pour la ligne d'âges ; formulation neutre si
  // le prénom n'a pas été renseigné (valeur par défaut « ton partenaire »).
  const partnerTrimmed = profile.partnerName.trim();
  const partnerLabel =
    partnerTrimmed && partnerTrimmed !== 'ton partenaire' ? partnerTrimmed : s.partnerFallback;

  return (
    <>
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
            aria-label={profile.photo ? s.changePhotoAria : s.addPhotoAria}
            title={profile.photo ? s.changePhotoTitle : s.addPhotoTitle}
          >
            {profile.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.photo} alt="" className={styles.avatarImg} />
            ) : (
              (profile.firstName || '?').charAt(0).toUpperCase()
            )}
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
              {locale === 'en' && profile.firstName === 'toi' ? 'you' : profile.firstName}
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
              {s.pill(primaryProfileLabel, attachmentLabel)}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 8 }}>
              {quizResults.relationshipDurationMonths !== undefined
                ? s.together(formatDuration(quizResults.relationshipDurationMonths, locale))
                : s.durationUnknown}
              {quizResults.userAge !== undefined ? s.ageYou(quizResults.userAge) : ''}
              {quizResults.partnerAge !== undefined
                ? s.agePartner(partnerLabel, quizResults.partnerAge)
                : ''}
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Top 3 portraits */}
          <div className={styles.card}>
            <h3>{s.portraitsTitle}</h3>
            <div className={styles.hSub} style={{ marginBottom: 14 }}>
              {s.portraitsSub}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {quizResults.profileTop3.map((p, i) => {
                const label = portraitName(p.profileId);
                const pc = patternColors(p.profileId);
                return (
                  <a
                    key={p.profileId + i}
                    href={localePath(locale, `/test/portrait/${p.profileId}`)}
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
            <h3>{s.attachmentTitle(capitalize(attachmentLabel))}</h3>
            <div className={styles.hSub} style={{ marginBottom: 16 }}>
              {s.attachmentSub}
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
                <span>{s.anxiety}</span>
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
                <span>{s.avoidance}</span>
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
            <h3>{s.youAnd(locale === 'en' && profile.partnerName === 'ton partenaire' ? s.partnerFallback : profile.partnerName)}</h3>
            <div className={styles.hSub} style={{ marginBottom: 14 }}>
              {s.youAndSub}
            </div>

            <ProfileRow label={s.rowPhoto}>
              <div className={styles.photoActions}>
                <button type="button" className={styles.photoBtn} onClick={openPhotoPicker} disabled={photoBusy}>
                  {photoBusy ? s.busy : profile.photo ? s.changePhoto : s.addPhoto}
                </button>
                {profile.photo && (
                  <button type="button" className={styles.photoBtn} onClick={removePhoto} disabled={photoBusy}>
                    {s.remove}
                  </button>
                )}
              </div>
            </ProfileRow>
            {photoError && (
              <p role="alert" style={{ marginTop: -4, marginBottom: 12, fontSize: 12.5, color: 'var(--rose-700)', lineHeight: 1.5 }}>
                {photoError}
              </p>
            )}

            <ProfileRow label={s.rowFirstName}>
              <input
                value={profile.firstName}
                onChange={(e) => setFirstName(e.target.value)}
                style={inputStyle}
              />
            </ProfileRow>

            <ProfileRow label={s.rowIAm}>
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
                  {s.woman}
                </button>
                <button
                  type="button"
                  onClick={() => setGender('m')}
                  style={segStyle(profile.gender === 'm')}
                >
                  {s.man}
                </button>
              </div>
            </ProfileRow>

            <ProfileRow label={s.rowPartner}>
              <input
                value={profile.partnerName}
                onChange={(e) => setPartner(e.target.value)}
                placeholder={s.partnerPlaceholder}
                style={inputStyle}
              />
            </ProfileRow>

            <p style={{ marginTop: 10, fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
              {s.editNote}
            </p>
          </div>

          {/* Calendrier du couple */}
          <div className={styles.card}>
            <h3>{s.datesTitle}</h3>
            <div className={styles.hSub} style={{ marginBottom: 14 }}>{s.datesSub}</div>
            <Link
              href={localePath(locale, '/programme/calendrier')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13.5,
                fontWeight: 600,
                padding: '10px 16px',
                borderRadius: 999,
                background: 'var(--rose)',
                color: '#fff',
                textDecoration: 'none',
                boxShadow: '0 10px 22px -12px rgba(230,62,92,0.6)',
              }}
            >
              {s.datesBtn}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14m0 0-5-5m5 5-5 5" />
              </svg>
            </Link>
            <Link
              href={localePath(locale, '/programme/calendrier?ajouter=1')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginLeft: 10,
                fontSize: 13.5,
                fontWeight: 500,
                padding: '10px 14px',
                borderRadius: 999,
                border: '1px solid var(--line)',
                background: '#fff',
                color: 'var(--ink)',
                textDecoration: 'none',
              }}
            >
              + {s.datesAdd}
            </Link>
          </div>

          {/* Mode Duo : état du compte et accès à l'espace */}
          <div className={styles.card}>
            <h3>{s.duoTitle}</h3>
            <div className={styles.hSub} style={{ marginBottom: 14 }}>
              {duo.status === 'off'
                ? s.duoOff
                : duo.status === 'linked'
                ? s.duoLinked(nameOr(duo.partner?.display_name, locale))
                : duo.status === 'solo'
                ? s.duoSolo
                : s.duoAnon}
            </div>
            {duo.status === 'off' ? null : (
              <Link
                href={localePath(locale, duo.status === 'anon' ? `/compte?mode=signup&next=${encodeURIComponent(localePath(locale, '/programme/duo'))}` : '/programme/duo')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 13.5,
                  fontWeight: 600,
                  padding: '10px 16px',
                  borderRadius: 999,
                  background: duo.status === 'anon' ? '#fff' : 'var(--rose)',
                  color: duo.status === 'anon' ? 'var(--ink)' : '#fff',
                  border: duo.status === 'anon' ? '1px solid var(--line)' : 'none',
                  textDecoration: 'none',
                }}
              >
                {duo.status === 'anon' ? s.duoCreate : s.duoOpen}
              </Link>
            )}
          </div>

          {/* Tes données : tout est sur cet appareil, et tu peux tout effacer */}
          <div className={styles.card}>
            <h3>{s.dataTitle}</h3>
            <div className={styles.hSub} style={{ marginBottom: 14 }}>
              {s.dataSub}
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
              {s.deleteBtn}
            </button>
            <p style={{ marginTop: 10, fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
              {s.detailsBefore}<a href={localePath(locale, '/politique-confidentialite')} style={{ color: 'var(--rose)' }}>{s.privacyLink}</a>{s.detailsAfter}
            </p>
          </div>
        </div>
      </div>
    </>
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
