import { DUO_QUESTIONS, type DuoQuestion } from '../../content/duo/questions';
import type { Locale } from '../i18n';

/**
 * Question du jour : la même pour les deux membres du duo, calculée sans
 * serveur à partir de l'identifiant du duo et de la date. Les questions
 * légères tombent en semaine, les profondes le samedi et le dimanche. Chaque
 * duo parcourt la banque dans un ordre qui lui est propre, sans répétition
 * avant d'avoir fait le tour.
 */

function fnv1a(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Numéro du jour civil (jours écoulés depuis le 1er janvier 1970, date locale). */
export function dayNumber(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

export function isWeekend(iso: string): boolean {
  const [y, m, d] = iso.split('-').map(Number);
  const wd = new Date(y, m - 1, d).getDay();
  return wd === 0 || wd === 6;
}

export function pickDailyQuestion(coupleId: string, iso: string): DuoQuestion {
  const level = isWeekend(iso) ? 'profond' : 'leger';
  const pool = DUO_QUESTIONS.filter((q) => q.level === level);
  const n = pool.length;
  const seed = fnv1a(coupleId) % n;
  // Pas coprime avec n : la suite (seed + k * pas) mod n visite toutes les questions.
  let step = Math.max(1, Math.floor(n * 0.618));
  while (gcd(step, n) !== 1) step++;
  const k = dayNumber(iso);
  const index = (((seed + k * step) % n) + n) % n;
  return pool[index];
}

export function questionById(id: string): DuoQuestion | undefined {
  return DUO_QUESTIONS.find((q) => q.id === id);
}

export function questionText(q: DuoQuestion | undefined, locale: Locale): string {
  if (!q) return '';
  return locale === 'en' ? q.en : q.fr;
}
