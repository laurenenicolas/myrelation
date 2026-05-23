'use client';
import { useEffect, useState } from 'react';
import { WindowChrome } from '../components/WindowChrome';
import { QuizGateScreen } from '../components/QuizGateScreen';
import { useProgrammeStore } from '../lib/store';
import styles from '../programme.module.css';

const ATTACHMENT_LABELS: Record<string, string> = {
  secure: 'Sécure',
  anxious: 'Anxieux',
  avoidant: 'Évitant',
  disorganized: 'Désorganisé',
};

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

  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  if (!hasCompletedQuiz || !quizResults) return <QuizGateScreen />;

  const att = quizResults.attachment;
  const attachmentLabel = ATTACHMENT_LABELS[att.style] ?? att.style;
  const primaryProfileLabel = quizResults.primaryProfileId
    .split('_')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' ');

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
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #F3C9B4, #E89F8C)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 600,
              color: '#7a3a26',
              fontSize: 24,
            }}
          >
            {(profile.firstName || '?').charAt(0).toUpperCase()}
          </div>
          <div>
            <div
              style={{
                fontFamily: 'Roboto, ui-sans-serif, system-ui, sans-serif',
                fontWeight: 700,
                fontSize: 26,
                letterSpacing: '-0.02em',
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
              {quizResults.userAge !== undefined ? ` · ${quizResults.userAge} ans` : ''}
              {quizResults.partnerAge !== undefined
                ? ` · ${profile.partnerName} ${quizResults.partnerAge} ans`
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
                const label = p.profileId
                  .split('_')
                  .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
                  .join(' ');
                return (
                  <a
                    key={p.profileId + i}
                    href={`/test/portrait/${p.profileId}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--line)',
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
                        background: 'var(--rose)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: 13,
                        flexShrink: 0,
                      }}
                    >
                      {i + 1}
                    </span>
                    <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>
                      {label}
                    </span>
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: 'var(--rose)',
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
            <h3>Ton style d&apos;attachement · {attachmentLabel}</h3>
            <div className={styles.hSub} style={{ marginBottom: 16 }}>
              Deux axes mesurés par le quiz (ECR-R).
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
                    background: 'var(--d2)',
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
                    background: 'var(--d2)',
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

            <ProfileRow label={`Prénom de ${profile.gender === 'f' ? 'ton' : 'ta'} partenaire`}>
              <input
                value={profile.partnerName}
                onChange={(e) => setPartner(e.target.value)}
                placeholder="son prénom"
                style={inputStyle}
              />
            </ProfileRow>

            <p style={{ marginTop: 10, fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
              Le contenu se réaccorde immédiatement, même pendant une session en cours.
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
