'use client';
import { useState } from 'react';
import { mockDev } from '../../../lib/duo/mock';
import { useDuo } from '../DuoProvider';

/**
 * Panneau visible uniquement en simulation (?duo_mock=1, hors production) :
 * fait agir « Camille », le ou la partenaire simulé·e, pour vérifier tous les
 * états de l'espace Duo depuis un seul appareil.
 */
export function DevPanel() {
  const duo = useDuo();
  const [msg, setMsg] = useState<string | null>(null);
  if (duo.mode !== 'mock') return null;

  async function act(label: string, fn: () => Promise<void>) {
    try {
      await fn();
      await duo.refresh();
      setMsg(`${label} : ok`);
    } catch (e) {
      setMsg(`${label} : ${(e as Error).message}`);
    }
  }

  return (
    <div className="du-dev" data-testid="duo-dev">
      <h3>Simulation (jamais en production)</h3>
      <div className="du-row">
        <button type="button" className="du-btn du-btn-sm" onClick={() => act('Camille rejoint', () => mockDev.partnerJoins())} disabled={duo.status !== 'solo' || !duo.couple?.invite}>
          Camille rejoint avec le code
        </button>
        <button type="button" className="du-btn du-btn-sm" onClick={() => act('Météo Camille', () => mockDev.partnerMood(1))} disabled={duo.status !== 'linked'}>
          Camille : météo « serein·e »
        </button>
        <button type="button" className="du-btn du-btn-sm" onClick={() => act('Météo Camille', () => mockDev.partnerMood(4))} disabled={duo.status !== 'linked'}>
          Camille : météo « en tension »
        </button>
        <button type="button" className="du-btn du-btn-sm" onClick={() => act('Réponse Camille', () => mockDev.partnerAnswers(duo.question?.id ?? ''))} disabled={duo.status !== 'linked'}>
          Camille répond à la question
        </button>
        <button type="button" className="du-btn du-btn-sm" onClick={() => act('Pensée Camille', () => mockDev.partnerNudge('coeur'))} disabled={duo.status !== 'linked'}>
          Camille envoie un cœur
        </button>
        <button type="button" className="du-btn du-btn-sm" onClick={() => act('Mot Camille', () => mockDev.partnerNudge('message', 'On se fait un ciné vendredi ?'))} disabled={duo.status !== 'linked'}>
          Camille envoie un mot
        </button>
        <button
          type="button"
          className="du-btn du-btn-sm du-btn-danger"
          onClick={() => {
            mockDev.reset();
            window.location.reload();
          }}
        >
          Réinitialiser la simulation
        </button>
      </div>
      {msg ? <p style={{ margin: '8px 0 0' }}>{msg}</p> : null}
    </div>
  );
}
