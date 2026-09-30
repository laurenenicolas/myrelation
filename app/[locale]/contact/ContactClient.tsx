'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '../../../components/i18n/LocaleProvider';
import { localePath, pick } from '../../../lib/i18n';

const STR = {
  fr: {
    back: "Retour à l'accueil",
    sentTitle: 'Message envoyé !',
    sentText: 'Merci, on a bien reçu ton message. On revient vers toi rapidement, généralement sous 48h.',
    h1: 'Une question, une remarque ?',
    lead: 'Écris-nous, on répond à chaque message.',
    write: 'Nous écrire',
    instagram: 'Suis-nous sur Instagram',
    instagramAria: 'Instagram MyLoveLab',
    orDirect: 'ou directement : ',
    close: 'Fermer',
    modalTitle: 'Écris-nous',
    modalSub: 'Remplis ce formulaire, on te répond rapidement.',
    autoresponse: "Hello,\n\nOn a bien reçu ton message, merci de nous avoir écrit.\nOn te répond très vite (généralement sous 48h).\n\nÀ très bientôt,\nL'équipe MyLoveLab",
    name: 'Nom',
    namePh: 'Ton prénom',
    email: 'Email',
    emailPh: 'toi@exemple.fr',
    phone: 'Téléphone',
    optional: '(facultatif)',
    phonePh: '06 12 34 56 78',
    topic: 'Objet',
    topicPh: 'Sujet de ta demande',
    message: "Comment pouvons-nous t'aider ?",
    messagePh: 'Décris ta demande aussi librement que tu veux.',
    attachment: 'Pièce jointe',
    addFiles: 'Ajouter un ou plusieurs fichiers',
    mb: 'Mo',
    uploadHint: "Capture d'écran, document, etc. (5 Mo max au total).",
    sending: 'Envoi en cours…',
    send: 'Envoyer',
    noteA: "En envoyant ce formulaire, tu acceptes qu'on traite ton message pour te répondre. Voir notre ",
    noteLink: 'politique de confidentialité',
    noteB: '.',
  },
  en: {
    back: 'Back to home',
    sentTitle: 'Message sent!',
    sentText: 'Thanks, we got your message. We’ll get back to you soon, usually within 48 hours.',
    h1: 'A question, a comment?',
    lead: 'Write to us, we answer every message.',
    write: 'Write to us',
    instagram: 'Follow us on Instagram',
    instagramAria: 'MyLoveLab on Instagram',
    orDirect: 'or directly: ',
    close: 'Close',
    modalTitle: 'Write to us',
    modalSub: 'Fill in this form, we’ll reply quickly.',
    autoresponse: 'Hello,\n\nWe got your message, thank you for writing to us.\nWe’ll reply very soon (usually within 48 hours).\n\nSee you soon,\nThe MyLoveLab team',
    name: 'Name',
    namePh: 'Your first name',
    email: 'Email',
    emailPh: 'you@example.com',
    phone: 'Phone',
    optional: '(optional)',
    phonePh: '+33 6 12 34 56 78',
    topic: 'Subject',
    topicPh: 'What is your request about?',
    message: 'How can we help you?',
    messagePh: 'Describe your request as freely as you like.',
    attachment: 'Attachment',
    addFiles: 'Add one or more files',
    mb: 'MB',
    uploadHint: 'Screenshot, document, etc. (5 MB max in total).',
    sending: 'Sending…',
    send: 'Send',
    noteA: 'By sending this form, you agree that we process your message in order to reply to you. See our ',
    noteLink: 'privacy policy',
    noteB: '.',
  },
};

/**
 * Page contact : hero + boutons, formulaire dans une modale (envoi via
 * formsubmit.co, redirection vers /contact?sent=1 en cas de succès).
 * Repris de l'ancien public/contact.html.
 *
 * Le paramètre ?sent=1 est lu après montage (pas via useSearchParams) pour
 * que le hero et son h1 soient rendus côté serveur.
 */
export function ContactClient() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const [sent, setSent] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('sent') === '1') {
      setSent(true);
      window.scrollTo({ top: 0 });
    }
  }, []);
  const [files, setFiles] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.body.classList.toggle('modal-open', open);
    if (open) {
      const t = setTimeout(() => firstFieldRef.current?.focus(), 100);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setOpen(false);
      };
      document.addEventListener('keydown', onKey);
      return () => {
        clearTimeout(t);
        document.removeEventListener('keydown', onKey);
      };
    }
    return () => document.body.classList.remove('modal-open');
  }, [open]);

  if (sent) {
    return (
      <div className="success-card">
        <div className="check">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
            <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2>{s.sentTitle}</h2>
        <p>{s.sentText}</p>
        <Link href={p('/')} className="btn-back">
          {s.back}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className="contact-hero">
        <h1>{s.h1}</h1>
        <p>{s.lead}</p>

        <div className="contact-actions">
          <button type="button" onClick={() => setOpen(true)} className="contact-btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7l9 6 9-6" />
              <rect x="3" y="5" width="18" height="14" rx="2.5" />
            </svg>
            {s.write}
          </button>

          <a href="https://instagram.com/mylovelab.co" target="_blank" rel="noopener noreferrer" className="contact-instagram" aria-label={s.instagramAria}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
            </svg>
            {s.instagram}
          </a>

          <p className="contact-email">
            {s.orDirect}<a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a>
          </p>
        </div>
      </section>

      {open && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="form-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="modal-card">
            <button type="button" className="modal-close" onClick={() => setOpen(false)} aria-label={s.close}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>

            <h2 id="form-modal-title">{s.modalTitle}</h2>
            <p className="modal-sub">{s.modalSub}</p>

            <form
              action="https://formsubmit.co/contact@mylovelab.fr"
              method="POST"
              encType="multipart/form-data"
              onSubmit={() => setSending(true)}
            >
              <input type="hidden" name="_subject" value="Nouveau message via mylovelab.fr" />
              <input type="hidden" name="_template" value="table" />
              <input type="hidden" name="_captcha" value="false" />
              <input type="hidden" name="_next" value={`https://www.mylovelab.fr${p('/contact')}?sent=1`} />
              <input
                type="hidden"
                name="_autoresponse"
                value={s.autoresponse}
              />
              <input type="text" name="_honey" style={{ position: 'absolute', left: -9999, opacity: 0 }} tabIndex={-1} autoComplete="off" />

              <div className="form-row cols-2">
                <div className="field">
                  <label htmlFor="nom">{s.name}</label>
                  <input ref={firstFieldRef} id="nom" type="text" name="Nom" required autoComplete="name" placeholder={s.namePh} />
                </div>
                <div className="field">
                  <label htmlFor="email">{s.email}</label>
                  <input id="email" type="email" name="Email" required autoComplete="email" placeholder={s.emailPh} />
                </div>
              </div>

              <div className="form-row cols-2">
                <div className="field">
                  <label htmlFor="tel">{s.phone} <span className="opt">{s.optional}</span></label>
                  <input id="tel" type="tel" name="Téléphone" autoComplete="tel" placeholder={s.phonePh} />
                </div>
                <div className="field">
                  <label htmlFor="objet">{s.topic}</label>
                  <input id="objet" type="text" name="Objet" required placeholder={s.topicPh} />
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label htmlFor="message">{s.message}</label>
                  <textarea id="message" name="Message" required placeholder={s.messagePh} />
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label htmlFor="attachment">{s.attachment} <span className="opt">{s.optional}</span></label>
                  <div className="field-file">
                    <label className="upload-label" htmlFor="attachment">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21.5 11.5 12.7 20.3a5 5 0 1 1-7-7L14.5 4.5a3.3 3.3 0 1 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 1 1-2.4-2.3l7.8-7.8" />
                      </svg>
                      {s.addFiles}
                    </label>
                    <input
                      id="attachment"
                      type="file"
                      name="attachment"
                      multiple
                      onChange={(e) =>
                        setFiles(
                          Array.from(e.target.files ?? []).map(
                            (f) => `📎 ${f.name} (${(f.size / (1024 * 1024)).toFixed(2)} ${s.mb})`,
                          ),
                        )
                      }
                    />
                    <div className="upload-hint">{s.uploadHint}</div>
                    {files.length > 0 && (
                      <div className="file-list">
                        {files.map((f) => (
                          <span key={f}>{f}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <button type="submit" className="submit-btn" disabled={sending}>
                {sending ? s.sending : (
                  <>
                    {s.send}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </>
                )}
              </button>

              <p className="form-note">{s.noteA}<Link href={p('/politique-confidentialite')}>{s.noteLink}</Link>{s.noteB}</p>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
