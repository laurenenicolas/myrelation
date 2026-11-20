-- ============================================================================
-- MyLoveLab · Rappels par notification · planificateur horaire (Supabase)
-- ----------------------------------------------------------------------------
-- Pourquoi ici et pas chez Vercel : l'offre gratuite de Vercel (« Hobby »)
-- n'autorise qu'une tâche planifiée par jour, alors que les rappels doivent
-- être vérifiés toutes les heures pour respecter l'heure choisie par chacun.
-- Supabase sait le faire gratuitement avec les extensions pg_cron et pg_net.
--
-- À faire UNE fois, dans le SQL Editor de Supabase :
--   1. remplace, ci-dessous, REMPLACE_PAR_TON_CRON_SECRET par la valeur de la
--      variable CRON_SECRET que tu as mise dans Vercel (exactement la même) ;
--   2. « Run ». Le script est relançable sans risque (il remplace la tâche).
--
-- Chaque heure, à h+5, Supabase appelle https://www.mylovelab.fr/api/push/cron
-- avec ce mot de passe ; le site décide alors qui reçoit un rappel (voir
-- app/api/push/cron/route.ts). Pour tout arrêter : select cron.unschedule('mylovelab-rappels');
-- ============================================================================

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Garde-fou : le script refuse de tourner tant que le mot de passe n'a pas été remplacé.
do $$
begin
  if 'REMPLACE_PAR_TON_CRON_SECRET' = 'REMPLACE_PAR_TON' || '_CRON_SECRET' then
    raise exception 'Remplace REMPLACE_PAR_TON_CRON_SECRET par la valeur de CRON_SECRET (la même que dans Vercel), puis relance.';
  end if;
end $$;

-- Remplace la tâche si elle existe déjà.
do $$
begin
  if exists (select 1 from cron.job where jobname = 'mylovelab-rappels') then
    perform cron.unschedule('mylovelab-rappels');
  end if;
end $$;

select cron.schedule(
  'mylovelab-rappels',
  '5 * * * *',
  $job$
    select net.http_get(
      url := 'https://www.mylovelab.fr/api/push/cron',
      headers := '{"Authorization": "Bearer REMPLACE_PAR_TON_CRON_SECRET"}'::jsonb,
      timeout_milliseconds := 30000
    );
  $job$
);

-- Vérification : la tâche doit apparaître ici, active.
select jobname, schedule, active from cron.job where jobname = 'mylovelab-rappels';
