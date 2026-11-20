/**
 * Clé publique VAPID (identifie le site auprès des services de notification
 * des navigateurs). Publique par construction : elle peut être vue par les
 * visiteurs. La clé PRIVÉE correspondante (VAPID_PRIVATE_KEY) ne vit que dans
 * les variables Vercel côté serveur et n'est jamais lue par ce fichier.
 *
 * Variables Vercel (voir .env.example) :
 *   NEXT_PUBLIC_VAPID_PUBLIC_KEY   clé publique (navigateur + serveur)
 *   VAPID_PRIVATE_KEY              clé privée (serveur seulement)
 *   VAPID_SUBJECT                  mailto:contact@mylovelab.fr (serveur)
 *   SUPABASE_SERVICE_ROLE_KEY      clé service_role Supabase (serveur seulement)
 *   CRON_SECRET                    protège la tâche planifiée (serveur)
 */
function cleanEnv(value: string | undefined): string {
  return (value ?? '').replace(/[\u0000-\u001F\u007F﻿​"'\s]/g, '');
}

export const VAPID_PUBLIC_KEY = cleanEnv(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY);

export function pushConfigured(): boolean {
  return VAPID_PUBLIC_KEY.length > 0;
}

/** Heure de rappel par défaut (heure locale de la personne). */
export const DEFAULT_REMINDER_HOUR = 19;
/** Heures proposées dans le réglage. */
export const REMINDER_HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
