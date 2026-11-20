-- ============================================================================
-- MyLoveLab · Mode Duo · schéma Supabase (Postgres)
-- ----------------------------------------------------------------------------
-- À exécuter une fois dans le SQL Editor du projet Supabase (voir README.md).
-- Le script est idempotent : on peut le relancer sans casser l'existant.
--
-- Principes :
--   * chaque personne a un compte (auth.users, géré par Supabase Auth) ;
--   * deux comptes forment un « duo » (table couples, 2 membres maximum) ;
--   * la liaison se fait par un code à 6 caractères (table invites, 7 jours) ;
--   * les données partagées (météo du jour, question du jour, pensées, résumé
--     de progression, dates importantes) ne sont lisibles que par les deux
--     membres du duo, grâce à la sécurité par ligne (RLS) ;
--   * les opérations sensibles (créer un code, rejoindre, se délier, supprimer
--     son compte, lire « aujourd'hui ») passent par des fonctions RPC
--     security definer qui vérifient elles-mêmes auth.uid().
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Tables
-- ----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 40),
  locale text not null default 'fr' check (locale in ('fr', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  since date,
  name text check (char_length(name) <= 60)
);

create table if not exists public.couple_members (
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (couple_id, user_id),
  unique (user_id)
);

create table if not exists public.invites (
  code text primary key check (code ~ '^[A-Z0-9]{6}$'),
  couple_id uuid not null references public.couples(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

-- Météo relationnelle du jour : 0 = le mieux … 5 = à plat (mêmes clés que le programme).
create table if not exists public.moods (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  value smallint not null check (value between 0 and 5),
  note text check (char_length(note) <= 140),
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

-- Question du jour : une réponse par personne et par jour, révélée quand les deux ont répondu.
create table if not exists public.daily_answers (
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  question_id text not null check (char_length(question_id) <= 40),
  answer text not null check (char_length(answer) between 1 and 400),
  created_at timestamptz not null default now(),
  primary key (couple_id, user_id, day)
);

-- Pensées envoyées à l'autre (un cœur, un câlin, un petit mot).
create table if not exists public.nudges (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  from_user uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('coeur', 'calin', 'merci', 'manque', 'fier', 'message')),
  message text check (char_length(message) <= 140),
  created_at timestamptz not null default now(),
  seen_at timestamptz
);
create index if not exists nudges_couple_created on public.nudges (couple_id, created_at desc);

-- Résumé de progression (série, niveaux, scores du test si la personne accepte de les partager).
create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Dates importantes partagées avec le duo (copie des dates du calendrier local).
create table if not exists public.couple_dates (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  local_id text not null check (char_length(local_id) <= 64),
  title text not null check (char_length(title) between 1 and 80),
  day date not null,
  kind text not null default 'custom' check (kind in ('couple', 'birthday', 'custom')),
  yearly boolean not null default true,
  emoji text check (char_length(emoji) <= 8),
  note text check (char_length(note) <= 240),
  updated_at timestamptz not null default now(),
  unique (couple_id, owner_id, local_id)
);

-- Sauvegarde personnelle (facultative) des données locales du programme et du test.
create table if not exists public.backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  programme jsonb,
  quiz jsonb,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Profil créé automatiquement à l'inscription
-- ----------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, locale)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data->>'display_name', ''), 40),
    case when coalesce(new.raw_user_meta_data->>'locale', 'fr') = 'en' then 'en' else 'fr' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Fonctions d'aide (security definer pour éviter la récursion des politiques)
-- ----------------------------------------------------------------------------

create or replace function public.my_couple_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select couple_id from public.couple_members where user_id = auth.uid() limit 1;
$$;

create or replace function public.my_partner_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select m.user_id
  from public.couple_members m
  where m.couple_id = public.my_couple_id() and m.user_id <> auth.uid()
  limit 1;
$$;

create or replace function public.i_answered(p_couple uuid, p_day date)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.daily_answers
    where couple_id = p_couple and day = p_day and user_id = auth.uid()
  );
$$;

-- ----------------------------------------------------------------------------
-- Sécurité par ligne (RLS)
-- ----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.couples enable row level security;
alter table public.couple_members enable row level security;
alter table public.invites enable row level security;
alter table public.moods enable row level security;
alter table public.daily_answers enable row level security;
alter table public.nudges enable row level security;
alter table public.progress enable row level security;
alter table public.couple_dates enable row level security;
alter table public.backups enable row level security;

-- profiles
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select
  using (id = auth.uid() or id = public.my_partner_id());
drop policy if exists "profiles_insert" on public.profiles;
create policy "profiles_insert" on public.profiles for insert
  with check (id = auth.uid());
drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_update" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- couples
drop policy if exists "couples_select" on public.couples;
create policy "couples_select" on public.couples for select
  using (id = public.my_couple_id());
drop policy if exists "couples_update" on public.couples;
create policy "couples_update" on public.couples for update
  using (id = public.my_couple_id()) with check (id = public.my_couple_id());

-- couple_members (lecture seule ; les écritures passent par les fonctions RPC)
drop policy if exists "members_select" on public.couple_members;
create policy "members_select" on public.couple_members for select
  using (couple_id = public.my_couple_id());

-- invites (lecture seule ; création par RPC)
drop policy if exists "invites_select" on public.invites;
create policy "invites_select" on public.invites for select
  using (couple_id = public.my_couple_id());

-- moods : les miennes et celles de mon ou ma partenaire ; j'écris les miennes.
drop policy if exists "moods_select" on public.moods;
create policy "moods_select" on public.moods for select
  using (user_id = auth.uid() or user_id = public.my_partner_id());
drop policy if exists "moods_insert" on public.moods;
create policy "moods_insert" on public.moods for insert
  with check (user_id = auth.uid());
drop policy if exists "moods_update" on public.moods;
create policy "moods_update" on public.moods for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "moods_delete" on public.moods;
create policy "moods_delete" on public.moods for delete
  using (user_id = auth.uid());

-- daily_answers : la mienne toujours ; celle de l'autre seulement si j'ai répondu le même jour.
drop policy if exists "answers_select_own" on public.daily_answers;
create policy "answers_select_own" on public.daily_answers for select
  using (user_id = auth.uid());
drop policy if exists "answers_select_partner" on public.daily_answers;
create policy "answers_select_partner" on public.daily_answers for select
  using (
    couple_id = public.my_couple_id()
    and user_id <> auth.uid()
    and public.i_answered(couple_id, day)
  );
drop policy if exists "answers_insert" on public.daily_answers;
create policy "answers_insert" on public.daily_answers for insert
  with check (user_id = auth.uid() and couple_id = public.my_couple_id());
drop policy if exists "answers_update" on public.daily_answers;
create policy "answers_update" on public.daily_answers for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "answers_delete" on public.daily_answers;
create policy "answers_delete" on public.daily_answers for delete
  using (user_id = auth.uid());

-- nudges : visibles par les deux membres ; j'envoie les miennes ; je marque comme vues celles reçues.
drop policy if exists "nudges_select" on public.nudges;
create policy "nudges_select" on public.nudges for select
  using (couple_id = public.my_couple_id());
drop policy if exists "nudges_insert" on public.nudges;
create policy "nudges_insert" on public.nudges for insert
  with check (from_user = auth.uid() and couple_id = public.my_couple_id());
drop policy if exists "nudges_update_seen" on public.nudges;
create policy "nudges_update_seen" on public.nudges for update
  using (couple_id = public.my_couple_id() and from_user <> auth.uid())
  with check (couple_id = public.my_couple_id() and from_user <> auth.uid());
drop policy if exists "nudges_delete_own" on public.nudges;
create policy "nudges_delete_own" on public.nudges for delete
  using (from_user = auth.uid());

-- progress : le mien et celui de l'autre ; j'écris le mien.
drop policy if exists "progress_select" on public.progress;
create policy "progress_select" on public.progress for select
  using (user_id = auth.uid() or user_id = public.my_partner_id());
drop policy if exists "progress_insert" on public.progress;
create policy "progress_insert" on public.progress for insert
  with check (user_id = auth.uid());
drop policy if exists "progress_update" on public.progress;
create policy "progress_update" on public.progress for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "progress_delete" on public.progress;
create policy "progress_delete" on public.progress for delete
  using (user_id = auth.uid());

-- couple_dates : lisibles par le duo ; chacun gère les siennes.
drop policy if exists "dates_select" on public.couple_dates;
create policy "dates_select" on public.couple_dates for select
  using (couple_id = public.my_couple_id());
drop policy if exists "dates_insert" on public.couple_dates;
create policy "dates_insert" on public.couple_dates for insert
  with check (owner_id = auth.uid() and couple_id = public.my_couple_id());
drop policy if exists "dates_update" on public.couple_dates;
create policy "dates_update" on public.couple_dates for update
  using (owner_id = auth.uid()) with check (owner_id = auth.uid() and couple_id = public.my_couple_id());
drop policy if exists "dates_delete" on public.couple_dates;
create policy "dates_delete" on public.couple_dates for delete
  using (owner_id = auth.uid());

-- backups : strictement personnel.
drop policy if exists "backups_all" on public.backups;
create policy "backups_all" on public.backups for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- Garde-fous
-- ----------------------------------------------------------------------------

-- Pas plus de 60 pensées par personne et par jour.
create or replace function public.nudges_rate_limit()
returns trigger
language plpgsql
as $$
declare
  n int;
begin
  select count(*) into n
  from public.nudges
  where from_user = new.from_user and created_at > now() - interval '1 day';
  if n >= 60 then
    raise exception 'rate_limited';
  end if;
  return new;
end;
$$;
drop trigger if exists nudges_rate_limit_trg on public.nudges;
create trigger nudges_rate_limit_trg before insert on public.nudges
  for each row execute function public.nudges_rate_limit();

-- updated_at automatique
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
drop trigger if exists moods_touch on public.moods;
create trigger moods_touch before update on public.moods for each row execute function public.touch_updated_at();
drop trigger if exists progress_touch on public.progress;
create trigger progress_touch before update on public.progress for each row execute function public.touch_updated_at();
drop trigger if exists dates_touch on public.couple_dates;
create trigger dates_touch before update on public.couple_dates for each row execute function public.touch_updated_at();
drop trigger if exists backups_touch on public.backups;
create trigger backups_touch before update on public.backups for each row execute function public.touch_updated_at();

-- ----------------------------------------------------------------------------
-- RPC : le duo
-- ----------------------------------------------------------------------------

-- Vue complète de mon duo (ou null si je n'en ai pas).
create or replace function public.duo_couple()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cid uuid;
  result jsonb;
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;
  select couple_id into cid from couple_members where user_id = uid;
  if cid is null then
    return null;
  end if;
  select jsonb_build_object(
    'id', c.id,
    'created_at', c.created_at,
    'since', c.since,
    'name', c.name,
    'members', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', m.user_id,
        'display_name', coalesce(p.display_name, ''),
        'joined_at', m.joined_at
      ) order by m.joined_at), '[]'::jsonb)
      from couple_members m
      left join profiles p on p.id = m.user_id
      where m.couple_id = c.id
    ),
    'invite', (
      select jsonb_build_object('code', i.code, 'expires_at', i.expires_at)
      from invites i
      where i.couple_id = c.id and i.expires_at > now()
      order by i.created_at desc
      limit 1
    )
  ) into result
  from couples c
  where c.id = cid;
  return result;
end;
$$;

-- Crée (ou renouvelle) un code d'invitation. Crée le duo au passage si besoin.
create or replace function public.duo_create_invite()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cid uuid;
  n int;
  new_code text;
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
  exp timestamptz;
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;
  select couple_id into cid from couple_members where user_id = uid;
  if cid is null then
    insert into couples default values returning id into cid;
    insert into couple_members (couple_id, user_id) values (cid, uid);
  end if;
  select count(*) into n from couple_members where couple_id = cid;
  if n >= 2 then
    raise exception 'couple_full';
  end if;
  delete from invites where couple_id = cid;
  loop
    new_code := '';
    for i in 1..6 loop
      new_code := new_code || substr(alphabet, 1 + (get_byte(gen_random_bytes(1), 0) % 32), 1);
    end loop;
    exit when not exists (select 1 from invites where code = new_code);
  end loop;
  exp := now() + interval '7 days';
  insert into invites (code, couple_id, created_by, expires_at) values (new_code, cid, uid, exp);
  return jsonb_build_object('code', new_code, 'expires_at', exp);
end;
$$;

-- Rejoint le duo correspondant au code.
create or replace function public.duo_join(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  inv record;
  n int;
  existing uuid;
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;
  select * into inv from invites where code = upper(trim(coalesce(p_code, '')));
  if not found then
    raise exception 'invalid_code';
  end if;
  if inv.expires_at < now() then
    raise exception 'expired_code';
  end if;
  if inv.created_by = uid then
    raise exception 'own_code';
  end if;
  select couple_id into existing from couple_members where user_id = uid;
  if existing is not null then
    if existing = inv.couple_id then
      raise exception 'already_member';
    end if;
    select count(*) into n from couple_members where couple_id = existing;
    if n > 1 then
      raise exception 'already_linked';
    end if;
    -- J'étais seul·e dans un duo vide : je le quitte, il disparaît.
    delete from couple_members where user_id = uid;
    delete from couples where id = existing;
  end if;
  select count(*) into n from couple_members where couple_id = inv.couple_id;
  if n >= 2 then
    raise exception 'couple_full';
  end if;
  insert into couple_members (couple_id, user_id) values (inv.couple_id, uid);
  delete from invites where couple_id = inv.couple_id;
  return public.duo_couple();
end;
$$;

-- Quitte le duo : mes contributions partagées partent avec moi.
create or replace function public.duo_leave()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cid uuid;
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;
  select couple_id into cid from couple_members where user_id = uid;
  if cid is null then
    return;
  end if;
  delete from daily_answers where couple_id = cid and user_id = uid;
  delete from nudges where couple_id = cid and from_user = uid;
  delete from couple_dates where couple_id = cid and owner_id = uid;
  delete from invites where couple_id = cid;
  delete from couple_members where couple_id = cid and user_id = uid;
  if not exists (select 1 from couple_members where couple_id = cid) then
    delete from couples where id = cid;
  end if;
end;
$$;

-- Supprime définitivement mon compte et tout ce qui y est rattaché.
create or replace function public.duo_delete_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;
  perform public.duo_leave();
  delete from auth.users where id = uid;
end;
$$;

-- Tout ce qu'il faut pour l'écran « aujourd'hui », en une requête.
create or replace function public.duo_today(p_day date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cid uuid;
  pid uuid;
  answered boolean;
  result jsonb;
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;
  select couple_id into cid from couple_members where user_id = uid;
  if cid is not null then
    select user_id into pid from couple_members where couple_id = cid and user_id <> uid limit 1;
  end if;
  answered := exists (select 1 from daily_answers where couple_id = cid and day = p_day and user_id = uid);

  select jsonb_build_object(
    'day', p_day,
    'me', (select jsonb_build_object('id', p.id, 'display_name', p.display_name, 'locale', p.locale) from profiles p where p.id = uid),
    'partner', (select jsonb_build_object('id', p.id, 'display_name', p.display_name, 'locale', p.locale) from profiles p where p.id = pid),
    'my_mood', (select jsonb_build_object('value', m.value, 'note', m.note, 'updated_at', m.updated_at) from moods m where m.user_id = uid and m.day = p_day),
    'partner_mood', (select jsonb_build_object('value', m.value, 'note', m.note, 'updated_at', m.updated_at) from moods m where m.user_id = pid and m.day = p_day),
    'my_answer', (select jsonb_build_object('question_id', a.question_id, 'answer', a.answer, 'created_at', a.created_at) from daily_answers a where a.couple_id = cid and a.day = p_day and a.user_id = uid),
    'partner_answered', exists (select 1 from daily_answers a where a.couple_id = cid and a.day = p_day and a.user_id = pid),
    'partner_answer', case when answered then (select jsonb_build_object('question_id', a.question_id, 'answer', a.answer, 'created_at', a.created_at) from daily_answers a where a.couple_id = cid and a.day = p_day and a.user_id = pid) else null end,
    'nudges', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', n.id, 'from_user', n.from_user, 'kind', n.kind, 'message', n.message, 'created_at', n.created_at, 'seen_at', n.seen_at
      ) order by n.created_at desc), '[]'::jsonb)
      from (select * from nudges where couple_id = cid order by created_at desc limit 30) n
    ),
    'unread', (select count(*) from nudges n where n.couple_id = cid and n.from_user <> uid and n.seen_at is null),
    'partner_progress', (select jsonb_build_object('data', g.data, 'updated_at', g.updated_at) from progress g where g.user_id = pid),
    'week', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'day', d.day,
        'me', (select m.value from moods m where m.user_id = uid and m.day = d.day),
        'partner', (select m.value from moods m where m.user_id = pid and m.day = d.day)
      ) order by d.day), '[]'::jsonb)
      from (select generate_series(p_day - 6, p_day, interval '1 day')::date as day) d
    ),
    'dates', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', cd.id, 'owner_id', cd.owner_id, 'local_id', cd.local_id, 'title', cd.title, 'day', cd.day,
        'kind', cd.kind, 'yearly', cd.yearly, 'emoji', cd.emoji, 'note', cd.note
      ) order by cd.day), '[]'::jsonb)
      from couple_dates cd where cd.couple_id = cid
    ),
    'answers_count', (select count(*) from daily_answers a where a.couple_id = cid and a.user_id = uid)
  ) into result;
  return result;
end;
$$;

-- Historique des réponses révélées (les jours où les deux ont répondu), du plus récent au plus ancien.
create or replace function public.duo_history(p_limit int default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cid uuid;
  pid uuid;
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;
  select couple_id into cid from couple_members where user_id = uid;
  if cid is null then
    return '[]'::jsonb;
  end if;
  select user_id into pid from couple_members where couple_id = cid and user_id <> uid limit 1;
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'day', me.day,
      'question_id', me.question_id,
      'mine', me.answer,
      'partner', other.answer
    ) order by me.day desc), '[]'::jsonb)
    from (
      select * from daily_answers where couple_id = cid and user_id = uid order by day desc limit greatest(1, least(p_limit, 200))
    ) me
    join daily_answers other on other.couple_id = cid and other.day = me.day and other.user_id = pid
  );
end;
$$;

-- Marque comme vues toutes les pensées reçues.
create or replace function public.duo_mark_seen()
returns void
language sql
security definer
set search_path = public
as $$
  update public.nudges
  set seen_at = now()
  where couple_id = public.my_couple_id() and from_user <> auth.uid() and seen_at is null;
$$;

-- ----------------------------------------------------------------------------
-- Droits : les fonctions RPC ne sont appelables que par des comptes connectés.
-- ----------------------------------------------------------------------------

revoke execute on function public.duo_couple() from anon, public;
revoke execute on function public.duo_create_invite() from anon, public;
revoke execute on function public.duo_join(text) from anon, public;
revoke execute on function public.duo_leave() from anon, public;
revoke execute on function public.duo_delete_account() from anon, public;
revoke execute on function public.duo_today(date) from anon, public;
revoke execute on function public.duo_history(int) from anon, public;
revoke execute on function public.duo_mark_seen() from anon, public;
grant execute on function public.duo_couple() to authenticated;
grant execute on function public.duo_create_invite() to authenticated;
grant execute on function public.duo_join(text) to authenticated;
grant execute on function public.duo_leave() to authenticated;
grant execute on function public.duo_delete_account() to authenticated;
grant execute on function public.duo_today(date) to authenticated;
grant execute on function public.duo_history(int) to authenticated;
grant execute on function public.duo_mark_seen() to authenticated;

-- Les fonctions d'aide restent exécutables (elles ne renvoient rien d'utile sans session).
grant execute on function public.my_couple_id() to authenticated, anon;
grant execute on function public.my_partner_id() to authenticated, anon;
grant execute on function public.i_answered(uuid, date) to authenticated, anon;

-- ============================================================================
-- Notifications (rappels par notification push), ajouté le 20 novembre 2026
-- ----------------------------------------------------------------------------
-- Deux tables strictement personnelles :
--   * push_subscriptions : un abonnement par appareil (adresse technique
--     fournie par le navigateur + deux clés de chiffrement) ;
--   * push_prefs : les réglages de la personne (activé, heure, fuseau, langue)
--     et la date du dernier envoi, pour ne jamais envoyer plus d'un rappel par jour.
-- La personne lit et modifie ses propres lignes (RLS). Les envois sont faits
-- par le serveur du site (clé service_role, jamais côté navigateur).
-- ============================================================================

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique check (char_length(endpoint) <= 2000),
  p256dh text not null check (char_length(p256dh) <= 200),
  auth text not null check (char_length(auth) <= 100),
  user_agent text check (char_length(user_agent) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user on public.push_subscriptions (user_id);

create table if not exists public.push_prefs (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default true,
  reminder_hour smallint not null default 19 check (reminder_hour between 0 and 23),
  timezone text not null default 'Europe/Paris' check (char_length(timezone) <= 64),
  locale text not null default 'fr' check (locale in ('fr', 'en')),
  last_daily_sent_on date,
  last_streak_sent_on date,
  updated_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;
alter table public.push_prefs enable row level security;

drop policy if exists "push_subscriptions_own" on public.push_subscriptions;
create policy "push_subscriptions_own" on public.push_subscriptions for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "push_prefs_own" on public.push_prefs;
create policy "push_prefs_own" on public.push_prefs for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop trigger if exists push_subscriptions_touch on public.push_subscriptions;
create trigger push_subscriptions_touch before update on public.push_subscriptions for each row execute function public.touch_updated_at();
drop trigger if exists push_prefs_touch on public.push_prefs;
create trigger push_prefs_touch before update on public.push_prefs for each row execute function public.touch_updated_at();
