'use client';

import { useState } from 'react';

/**
 * Formulaire de saisie du code d'accès.
 * - Champ input + bouton "Entrer"
 * - POST vers /api/access avec { code }
 * - Si OK : redirect vers `nextPath` (la page que l'utilisateur tentait
 *   d'atteindre avant d'être redirigé vers /access par le middleware)
 * - Si KO : message d'erreur discret et soigné
 */
export function AccessForm({ nextPath }: { nextPath: string }) {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'invalid' | 'error'>(
    'idle',
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim() || status === 'loading') return;
    setStatus('loading');
    try {
      const res = await fetch('/api/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim() }),
      });
      if (res.ok) {
        // Hard navigation pour forcer le middleware à relire le cookie
        // (un router.push() côté client peut garder le state intermédiaire).
        window.location.href = nextPath;
        return;
      }
      if (res.status === 401) {
        setStatus('invalid');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  const showError = status === 'invalid' || status === 'error';

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        marginTop: 4,
      }}
      autoComplete="off"
    >
      <label htmlFor="access-code" style={{ position: 'absolute', left: -9999 }}>
        Code d&apos;accès
      </label>
      <input
        id="access-code"
        name="access-code"
        type="text"
        inputMode="text"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder="Code d'accès"
        value={code}
        onChange={(e) => {
          setCode(e.target.value);
          if (status === 'invalid' || status === 'error') setStatus('idle');
        }}
        aria-invalid={showError}
        aria-describedby={showError ? 'access-error' : undefined}
        disabled={status === 'loading'}
        style={{
          width: '100%',
          padding: '14px 18px',
          fontSize: 16,
          fontFamily: 'inherit',
          color: '#2A2422',
          background: '#fff',
          border: `1.5px solid ${showError ? '#E63E5C' : 'rgba(42,36,34,0.12)'}`,
          borderRadius: 12,
          outline: 'none',
          textAlign: 'center',
          letterSpacing: '0.04em',
          transition: 'border-color .18s ease, box-shadow .18s ease',
          boxShadow: showError
            ? '0 0 0 3px rgba(230,62,92,0.10)'
            : '0 1px 2px rgba(0,0,0,0.02)',
        }}
        onFocus={(e) => {
          if (showError) return;
          e.currentTarget.style.borderColor = '#E63E5C';
          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(230,62,92,0.10)';
        }}
        onBlur={(e) => {
          if (showError) return;
          e.currentTarget.style.borderColor = 'rgba(42,36,34,0.12)';
          e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.02)';
        }}
      />

      <button
        type="submit"
        disabled={!code.trim() || status === 'loading'}
        style={{
          width: '100%',
          padding: '14px 18px',
          fontSize: 15,
          fontFamily: 'inherit',
          fontWeight: 600,
          letterSpacing: '0.01em',
          color: '#fff',
          background: '#E63E5C',
          border: 'none',
          borderRadius: 12,
          cursor: code.trim() && status !== 'loading' ? 'pointer' : 'default',
          opacity: !code.trim() || status === 'loading' ? 0.55 : 1,
          transition: 'background-color .18s ease, transform .12s ease',
          boxShadow: '0 8px 22px -10px rgba(230,62,92,0.55)',
        }}
        onMouseEnter={(e) => {
          if (!code.trim() || status === 'loading') return;
          e.currentTarget.style.background = '#D4356B';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = '#E63E5C';
        }}
        onMouseDown={(e) => {
          if (!code.trim() || status === 'loading') return;
          e.currentTarget.style.transform = 'scale(0.985)';
        }}
        onMouseUp={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        {status === 'loading' ? 'Vérification…' : 'Entrer'}
      </button>

      {showError && (
        <p
          id="access-error"
          role="alert"
          style={{
            margin: '4px 0 0',
            fontSize: 13,
            color: '#B12541',
            textAlign: 'center',
            lineHeight: 1.45,
          }}
        >
          {status === 'invalid'
            ? "Ce code ne correspond pas. Vérifie qu'il n'y a pas d'espace en trop."
            : "Un petit souci de connexion. Réessaie dans un instant."}
        </p>
      )}
    </form>
  );
}
