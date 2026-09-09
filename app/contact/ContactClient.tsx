'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

/**
 * Page contact : hero + boutons, formulaire dans une modale (envoi via
 * formsubmit.co, redirection vers /contact?sent=1 en cas de succès).
 * Repris de l'ancien public/contact.html.
 *
 * Le paramètre ?sent=1 est lu après montage (pas via useSearchParams) pour
 * que le hero et son h1 soient rendus côté serveur.
 */
export function ContactClient() {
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
        <h2>Message envoyé !</h2>
        <p>Merci, on a bien reçu ton message. On revient vers toi rapidement, généralement sous 48h.</p>
        <Link href="/" className="btn-back">
          Retour à l&apos;accueil
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className="contact-hero">
        <h1>Une question, une remarque ?</h1>
        <p>Écris-nous, on répond à chaque message.</p>

        <div className="contact-actions">
          <button type="button" onClick={() => setOpen(true)} className="contact-btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7l9 6 9-6" />
              <rect x="3" y="5" width="18" height="14" rx="2.5" />
            </svg>
            Nous écrire
          </button>

          <a href="https://instagram.com/mylovelab.co" target="_blank" rel="noopener noreferrer" className="contact-instagram" aria-label="Instagram MyLoveLab">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
            </svg>
            Suis-nous sur Instagram
          </a>

          <p className="contact-email">
            ou directement : <a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a>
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
            <button type="button" className="modal-close" onClick={() => setOpen(false)} aria-label="Fermer">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>

            <h2 id="form-modal-title">Écris-nous</h2>
            <p className="modal-sub">Remplis ce formulaire, on te répond rapidement.</p>

            <form
              action="https://formsubmit.co/contact@mylovelab.fr"
              method="POST"
              encType="multipart/form-data"
              onSubmit={() => setSending(true)}
            >
              <input type="hidden" name="_subject" value="Nouveau message via mylovelab.fr" />
              <input type="hidden" name="_template" value="table" />
              <input type="hidden" name="_captcha" value="false" />
              <input type="hidden" name="_next" value="https://www.mylovelab.fr/contact?sent=1" />
              <input
                type="hidden"
                name="_autoresponse"
                value={"Hello,\n\nOn a bien reçu ton message, merci de nous avoir écrit.\nOn te répond très vite (généralement sous 48h).\n\nÀ très bientôt,\nL'équipe MyLoveLab"}
              />
              <input type="text" name="_honey" style={{ position: 'absolute', left: -9999, opacity: 0 }} tabIndex={-1} autoComplete="off" />

              <div className="form-row cols-2">
                <div className="field">
                  <label htmlFor="nom">Nom</label>
                  <input ref={firstFieldRef} id="nom" type="text" name="Nom" required autoComplete="name" placeholder="Ton prénom" />
                </div>
                <div className="field">
                  <label htmlFor="email">Email</label>
                  <input id="email" type="email" name="Email" required autoComplete="email" placeholder="toi@exemple.fr" />
                </div>
              </div>

              <div className="form-row cols-2">
                <div className="field">
                  <label htmlFor="tel">Téléphone <span className="opt">(facultatif)</span></label>
                  <input id="tel" type="tel" name="Téléphone" autoComplete="tel" placeholder="06 12 34 56 78" />
                </div>
                <div className="field">
                  <label htmlFor="objet">Objet</label>
                  <input id="objet" type="text" name="Objet" required placeholder="Sujet de ta demande" />
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label htmlFor="message">Comment pouvons-nous t&apos;aider ?</label>
                  <textarea id="message" name="Message" required placeholder="Décris ta demande aussi librement que tu veux." />
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label htmlFor="attachment">Pièce jointe <span className="opt">(facultatif)</span></label>
                  <div className="field-file">
                    <label className="upload-label" htmlFor="attachment">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21.5 11.5 12.7 20.3a5 5 0 1 1-7-7L14.5 4.5a3.3 3.3 0 1 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 1 1-2.4-2.3l7.8-7.8" />
                      </svg>
                      Ajouter un ou plusieurs fichiers
                    </label>
                    <input
                      id="attachment"
                      type="file"
                      name="attachment"
                      multiple
                      onChange={(e) =>
                        setFiles(
                          Array.from(e.target.files ?? []).map(
                            (f) => `📎 ${f.name} (${(f.size / (1024 * 1024)).toFixed(2)} Mo)`,
                          ),
                        )
                      }
                    />
                    <div className="upload-hint">Capture d&apos;écran, document, etc. (5 Mo max au total).</div>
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
                {sending ? 'Envoi en cours…' : (
                  <>
                    Envoyer
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </>
                )}
              </button>

              <p className="form-note">En envoyant ce formulaire, tu acceptes qu&apos;on traite ton message pour te répondre. Voir notre <Link href="/politique-confidentialite">politique de confidentialité</Link>.</p>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
