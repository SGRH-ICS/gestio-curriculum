-- =====================================================================
--  Portal RRHH (prototip) · esquema per a Supabase
--  Copia tot aquest fitxer a Supabase › SQL Editor › New query › Run.
--  Es pot tornar a executar sense perdre dades.
--
--  Seguretat:
--   · Les taules tenen RLS activat i cap permís per a anon/authenticated:
--     des del navegador NO es poden llegir ni escriure directament.
--   · Tot passa per funcions (RPC) que comproven la sessió.
--   · Claus i respostes de seguretat xifrades amb bcrypt (pgcrypto).
--   · Els tokens de sessió es guarden només com a hash SHA-256.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.rrhh_usuaris (
  dni            text primary key,
  clau_hash      text not null,
  pregunta       text not null,
  resposta_hash  text not null,
  perfil         jsonb not null default '{}'::jsonb,
  dades          jsonb not null default '{}'::jsonb,
  intents        int not null default 0,
  bloquejat_fins timestamptz,
  creat          timestamptz not null default now(),
  actualitzat    timestamptz not null default now()
);
create table if not exists public.rrhh_sessions (
  token_hash text primary key,
  dni        text not null references public.rrhh_usuaris(dni) on delete cascade,
  caduca     timestamptz not null
);
create table if not exists public.rrhh_documents (
  dni   text not null references public.rrhh_usuaris(dni) on delete cascade,
  codi  int  not null,
  nom   text not null,
  dades text not null,
  primary key (dni, codi)
);

-- Clau temporal enviada per correu (canvi de clau quan no recordes l'actual)
alter table public.rrhh_usuaris add column if not exists clau_temp_hash    text;
alter table public.rrhh_usuaris add column if not exists clau_temp_caduca  timestamptz;
alter table public.rrhh_usuaris add column if not exists clau_temp_enviada timestamptz;
alter table public.rrhh_usuaris add column if not exists clau_temp_dia     date;
alter table public.rrhh_usuaris add column if not exists clau_temp_n       int not null default 0;

-- Per enviar correus des de la base de dades (crida HTTP a Resend)
create extension if not exists pg_net with schema extensions;

alter table public.rrhh_usuaris   enable row level security;
alter table public.rrhh_sessions  enable row level security;
alter table public.rrhh_documents enable row level security;
revoke all on public.rrhh_usuaris, public.rrhh_sessions, public.rrhh_documents from anon, authenticated;

-- ---------- funcions internes (no accessibles des del navegador) ----------
create or replace function public.rrhh_hash_token(p text) returns text
language sql immutable set search_path = public, extensions
as $$ select encode(extensions.digest(p, 'sha256'), 'hex') $$;

create or replace function public.rrhh_sessio(p_token text) returns text
language plpgsql security definer set search_path = public, extensions
as $$
declare v_dni text;
begin
  update rrhh_sessions set caduca = now() + interval '30 days'
   where token_hash = rrhh_hash_token(coalesce(p_token, '')) and caduca > now()
  returning dni into v_dni;
  if v_dni is null then raise exception 'Sessió no iniciada.'; end if;
  return v_dni;
end $$;

create or replace function public.rrhh_nova_sessio(p_dni text) returns text
language plpgsql security definer set search_path = public, extensions
as $$
declare v_token text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  delete from rrhh_sessions where caduca < now();
  insert into rrhh_sessions values (rrhh_hash_token(v_token), p_dni, now() + interval '30 days');
  return v_token;
end $$;

create or replace function public.rrhh_comprova_clau(p_clau text) returns void
language plpgsql immutable
as $$
begin
  if p_clau is null or length(p_clau) < 8 or p_clau !~ '[A-Za-z]' or p_clau !~ '[0-9]' then
    raise exception 'La clau ha de tenir com a mínim 8 caràcters, amb lletres i números.';
  end if;
  if length(p_clau) > 200 then raise exception 'La clau és massa llarga.'; end if;
end $$;

-- ---------- funcions públiques (RPC) ----------
create or replace function public.rrhh_dni_existeix(p_dni text) returns boolean
language sql stable security definer set search_path = public
as $$ select exists(select 1 from rrhh_usuaris where dni = upper(p_dni)) $$;

create or replace function public.rrhh_registre(p_dni text, p_clau text, p_pregunta text, p_resposta text, p_perfil jsonb) returns text
language plpgsql security definer set search_path = public, extensions
as $$
begin
  p_dni := upper(coalesce(p_dni, ''));
  if p_dni !~ '^[0-9XYZ][0-9]{7,8}[A-Z]$' then raise exception 'El DNI/NIE no és vàlid.'; end if;
  if exists(select 1 from rrhh_usuaris where dni = p_dni) then raise exception 'Aquest DNI/NIE ja està registrat.'; end if;
  perform rrhh_comprova_clau(p_clau);
  if length(trim(coalesce(p_pregunta, ''))) = 0 or length(coalesce(p_resposta, '')) < 2 then
    raise exception 'La pregunta i la resposta de seguretat són obligatòries.';
  end if;
  if p_perfil is null or jsonb_typeof(p_perfil) <> 'object' or length(p_perfil::text) > 5000 then raise exception 'Dades personals no vàlides.'; end if;
  insert into rrhh_usuaris(dni, clau_hash, pregunta, resposta_hash, perfil)
  values (p_dni, extensions.crypt(p_clau, extensions.gen_salt('bf')), left(trim(p_pregunta), 200),
          extensions.crypt(p_resposta, extensions.gen_salt('bf')), p_perfil);
  return rrhh_nova_sessio(p_dni);
end $$;

drop function if exists public.rrhh_login(text, text);
drop function if exists public.rrhh_recupera(text, text, text);
-- rrhh_login i rrhh_recupera retornen l'error (no el llancen) perquè es conservi el comptador d'intents fallits.
create or replace function public.rrhh_login(p_dni text, p_clau text) returns jsonb
language plpgsql security definer set search_path = public, extensions
as $$
declare u rrhh_usuaris;
begin
  select * into u from rrhh_usuaris where dni = upper(coalesce(p_dni, ''));
  if u.dni is not null and u.bloquejat_fins > now() then
    return jsonb_build_object('error', format('Massa intents fallits. Torna-ho a provar d''aquí a %s minuts.', ceil(extract(epoch from u.bloquejat_fins - now()) / 60)));
  end if;
  if u.dni is null or u.clau_hash <> extensions.crypt(coalesce(p_clau, ''), u.clau_hash) then
    if u.dni is not null then
      update rrhh_usuaris set intents = case when intents + 1 >= 5 then 0 else intents + 1 end,
             bloquejat_fins = case when intents + 1 >= 5 then now() + interval '15 minutes' else bloquejat_fins end
       where dni = u.dni;
    end if;
    return jsonb_build_object('error', 'Nom d''usuari o clau incorrectes.');
  end if;
  update rrhh_usuaris set intents = 0, bloquejat_fins = null where dni = u.dni;
  return jsonb_build_object('token', rrhh_nova_sessio(u.dni));
end $$;

create or replace function public.rrhh_logout(p_token text) returns void
language sql security definer set search_path = public, extensions
as $$ delete from rrhh_sessions where token_hash = rrhh_hash_token(coalesce(p_token, '')) $$;

create or replace function public.rrhh_pregunta(p_dni text) returns text
language plpgsql stable security definer set search_path = public
as $$
declare v text;
begin
  select pregunta into v from rrhh_usuaris where dni = upper(coalesce(p_dni, ''));
  if v is null then raise exception 'No hi ha cap usuari registrat amb aquest DNI/NIE.'; end if;
  return v;
end $$;

create or replace function public.rrhh_recupera(p_dni text, p_resposta text, p_clau text) returns text
language plpgsql security definer set search_path = public, extensions
as $$
declare u rrhh_usuaris;
begin
  select * into u from rrhh_usuaris where dni = upper(coalesce(p_dni, ''));
  if u.dni is null then raise exception 'Usuari no trobat.'; end if;
  if u.bloquejat_fins > now() then return 'Massa intents fallits. Torna-ho a provar més tard.'; end if;
  if u.resposta_hash <> extensions.crypt(coalesce(p_resposta, ''), u.resposta_hash) then
    update rrhh_usuaris set intents = case when intents + 1 >= 5 then 0 else intents + 1 end,
           bloquejat_fins = case when intents + 1 >= 5 then now() + interval '15 minutes' else bloquejat_fins end
     where dni = u.dni;
    return 'La resposta no és correcta.';
  end if;
  perform rrhh_comprova_clau(p_clau);
  update rrhh_usuaris set clau_hash = extensions.crypt(p_clau, extensions.gen_salt('bf')), intents = 0, bloquejat_fins = null where dni = u.dni;
  delete from rrhh_sessions where dni = u.dni;   -- tanca les sessions obertes
  return null;
end $$;

create or replace function public.rrhh_canvi_clau(p_token text, p_actual text, p_nova text) returns void
language plpgsql security definer set search_path = public, extensions
as $$
declare v_dni text := rrhh_sessio(p_token); u rrhh_usuaris;
begin
  select * into u from rrhh_usuaris where dni = v_dni;
  -- val la clau actual o bé la clau temporal rebuda per correu (si no ha caducat)
  if u.clau_hash <> extensions.crypt(coalesce(p_actual, ''), u.clau_hash)
     and not (u.clau_temp_hash is not null and u.clau_temp_caduca > now()
              and u.clau_temp_hash = extensions.crypt(coalesce(p_actual, ''), u.clau_temp_hash)) then
    raise exception 'La clau actual no és correcta.';
  end if;
  perform rrhh_comprova_clau(p_nova);
  update rrhh_usuaris set clau_hash = extensions.crypt(p_nova, extensions.gen_salt('bf')),
         clau_temp_hash = null, clau_temp_caduca = null where dni = v_dni;
end $$;

-- Genera una clau temporal aleatòria i l'envia al correu del perfil.
-- La clau no torna mai al navegador: només viatja per correu.
-- Necessita el secret 'resend_api_key' guardat al Vault de Supabase.
create or replace function public.rrhh_clau_temporal(p_token text) returns text
language plpgsql security definer set search_path = public, extensions
as $$
declare
  v_dni text := rrhh_sessio(p_token); u rrhh_usuaris; v_email text; v_key text; v_clau text := '';
  v_lletres text := 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ'; v_nums text := '23456789'; i int;
begin
  select * into u from rrhh_usuaris where dni = v_dni for update;
  v_email := lower(trim(u.perfil->>'email'));
  if v_email is null or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'No tens cap correu electrònic vàlid a Dades personals.';
  end if;
  if u.clau_temp_enviada > now() - interval '2 minutes' then
    raise exception 'Ja t''hem enviat una clau fa poc. Espera un parell de minuts i revisa també el correu brossa.';
  end if;
  if u.clau_temp_dia = current_date and u.clau_temp_n >= 5 then
    raise exception 'Has arribat al màxim de 5 enviaments per avui.';
  end if;
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if v_key is null then
    raise exception 'L''enviament de correus encara no està configurat (falta la clau de Resend a Supabase).';
  end if;
  -- 7 lletres i 3 números, en ordre aleatori
  for i in 1..10 loop
    if i <= 7 then v_clau := v_clau || substr(v_lletres, 1 + (get_byte(extensions.gen_random_bytes(1), 0) % length(v_lletres)), 1);
    else v_clau := v_clau || substr(v_nums, 1 + (get_byte(extensions.gen_random_bytes(1), 0) % length(v_nums)), 1); end if;
  end loop;
  select string_agg(c, '' order by extensions.gen_random_uuid()) into v_clau from regexp_split_to_table(v_clau, '') c;
  update rrhh_usuaris set clau_temp_hash = extensions.crypt(v_clau, extensions.gen_salt('bf')),
         clau_temp_caduca = now() + interval '30 minutes', clau_temp_enviada = now(),
         clau_temp_n = case when clau_temp_dia = current_date then clau_temp_n + 1 else 1 end, clau_temp_dia = current_date
   where dni = v_dni;
  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_key),
    body := jsonb_build_object(
      'from', 'Portal RRHH (prototip) <onboarding@resend.dev>',
      'to', jsonb_build_array(v_email),
      'subject', 'Clau temporal per canviar la clau',
      'text', 'Hola,' || chr(10) || chr(10) ||
              'Has demanat una clau temporal al Portal RRHH (prototip no oficial).' || chr(10) || chr(10) ||
              'Clau temporal: ' || v_clau || chr(10) || chr(10) ||
              'És vàlida durant 30 minuts. Ves a Canvi de clau, escriu-la a «Clau actual» i tria una clau nova.' || chr(10) ||
              'Si no l''has demanat tu, ignora aquest missatge: la teva clau no ha canviat.'));
  -- correu emmascarat per mostrar-lo a la pantalla (ex.: la***@exemple.cat)
  return left(split_part(v_email, '@', 1), 2) || '***@' || split_part(v_email, '@', 2);
end $$;

create or replace function public.rrhh_llegeix(p_token text) returns jsonb
language plpgsql security definer set search_path = public, extensions
as $$
declare v_dni text := rrhh_sessio(p_token);
begin
  return (select jsonb_build_object('dni', dni, 'perfil', perfil, 'dades', dades) from rrhh_usuaris where dni = v_dni);
end $$;

create or replace function public.rrhh_desa(p_token text, p_perfil jsonb, p_dades jsonb) returns void
language plpgsql security definer set search_path = public, extensions
as $$
declare v_dni text := rrhh_sessio(p_token);
begin
  if jsonb_typeof(p_perfil) <> 'object' or jsonb_typeof(p_dades) <> 'object' then raise exception 'Dades no vàlides.'; end if;
  if length(p_perfil::text) > 5000 or length(p_dades::text) > 2000000 then raise exception 'Hi ha massa dades per desar.'; end if;
  update rrhh_usuaris set perfil = p_perfil, dades = p_dades, actualitzat = now() where dni = v_dni;
  -- esborra els documents de mèrits que ja no existeixen
  delete from rrhh_documents d where d.dni = v_dni
     and not exists (select 1 from jsonb_array_elements(coalesce(p_dades->'merits', '[]'::jsonb)) m where (m->>'codi')::int = d.codi);
end $$;

create or replace function public.rrhh_doc_desa(p_token text, p_codi int, p_nom text, p_dades text) returns void
language plpgsql security definer set search_path = public, extensions
as $$
declare v_dni text := rrhh_sessio(p_token);
begin
  if length(coalesce(p_dades, '')) = 0 or length(p_dades) > 7500000 then raise exception 'El document supera els 5 MB.'; end if;
  if (select count(*) from rrhh_documents where dni = v_dni) >= 300 then raise exception 'Has arribat al màxim de documents.'; end if;
  insert into rrhh_documents values (v_dni, p_codi, left(coalesce(p_nom, 'document'), 200), p_dades)
  on conflict (dni, codi) do update set nom = excluded.nom, dades = excluded.dades;
end $$;

create or replace function public.rrhh_doc_llegeix(p_token text, p_codi int) returns jsonb
language plpgsql security definer set search_path = public, extensions
as $$
declare v_dni text := rrhh_sessio(p_token);
begin
  return (select jsonb_build_object('nom', nom, 'dades', dades) from rrhh_documents where dni = v_dni and codi = p_codi);
end $$;

-- Permisos: només les funcions públiques són cridables des del navegador.
revoke execute on function public.rrhh_hash_token(text), public.rrhh_sessio(text), public.rrhh_nova_sessio(text), public.rrhh_comprova_clau(text) from public, anon, authenticated;
revoke execute on function public.rrhh_dni_existeix(text), public.rrhh_registre(text, text, text, text, jsonb), public.rrhh_login(text, text),
  public.rrhh_logout(text), public.rrhh_pregunta(text), public.rrhh_recupera(text, text, text), public.rrhh_canvi_clau(text, text, text),
  public.rrhh_llegeix(text), public.rrhh_desa(text, jsonb, jsonb), public.rrhh_doc_desa(text, int, text, text), public.rrhh_doc_llegeix(text, int), public.rrhh_clau_temporal(text) from public;
grant execute on function public.rrhh_dni_existeix(text), public.rrhh_registre(text, text, text, text, jsonb), public.rrhh_login(text, text),
  public.rrhh_logout(text), public.rrhh_pregunta(text), public.rrhh_recupera(text, text, text), public.rrhh_canvi_clau(text, text, text),
  public.rrhh_llegeix(text), public.rrhh_desa(text, jsonb, jsonb), public.rrhh_doc_desa(text, int, text, text), public.rrhh_doc_llegeix(text, int), public.rrhh_clau_temporal(text) to anon, authenticated;
