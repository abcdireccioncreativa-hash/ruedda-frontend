-- planes_v2_migration.sql  (Planes v2.0 · 2026-12-09)
-- Córrelo UNA VEZ en el SQL Editor de Supabase. Es idempotente: se puede volver a correr.
-- Necesita notificaciones_migration.sql (usa _rd_notify, que también manda el push).
--
-- Lo que hace, todo en la base de datos (igual en web, iOS y Android):
--   1) Cada publicación guarda su nivel: gratis / full / plus / pro / concesionario.
--   2) Al quedar activa arrancan sus tiempos según el documento v2.0:
--        Gratis      publicada 40 días
--        RueddaFull  publicada 2 meses · destacada 1 semana
--        Ruedda+     sin vencimiento   · destacada 2 meses
--        RueddaPro   sin vencimiento   · destacada hasta que se venda
--        Concesionario: hasta que se venda (el espacio lo controla la vitrina)
--   3) Cada hora: avisa 5 días y 1 día antes de vencer, vence la publicación
--      (estado 'vencida', sale del market), avisa cuando termina el destacado,
--      y avisa a los concesionarios 7 días y 1 día antes de que venza su vitrina.
--   4) rd_regalar_dias(listing): los 10 días extra de Gratis "si a Ruedda le
--      gustan tus fotos" (solo admin, una vez por publicación) + aviso al dueño.
--   5) Vitrina de concesionario por espacios (10/20/55/110/180): no deja publicar
--      por encima del tamaño y avisa cuando se llena.
--   6) Equipamiento del formulario (aire, gas…) guardado aparte para filtros.
--   7) El dueño no puede cambiarse el nivel ni las fechas de una publicación activa.

-- ───────────────────────── columnas ─────────────────────────
alter table public.listings add column if not exists plan text not null default 'gratis';
alter table public.listings add column if not exists plan_desde timestamptz;
alter table public.listings add column if not exists publicada_hasta timestamptz;
alter table public.listings add column if not exists destacado_hasta timestamptz;
alter table public.listings add column if not exists extra_regalado boolean not null default false;
alter table public.listings add column if not exists avisos text[] not null default '{}';
alter table public.listings add column if not exists es_destacado boolean not null default false;
-- equipamiento del formulario (aire, gas, vidrios eléctricos…), también en subastas
alter table public.listings add column if not exists equipamiento text[];
alter table public.auctions add column if not exists equipamiento text[];

alter table public.listings drop constraint if exists listings_plan_chk;
alter table public.listings add constraint listings_plan_chk
  check (plan in ('gratis', 'full', 'plus', 'pro', 'concesionario'));

alter table public.concesionarios add column if not exists espacios int not null default 10;
alter table public.concesionarios add column if not exists destacados int not null default 5;
alter table public.concesionarios add column if not exists fundador boolean not null default false;
alter table public.concesionarios add column if not exists avisos text[] not null default '{}';

-- 'vencida' como estado válido: si listings tiene un check sobre estado, se rehace
-- con todos los valores que ya existen en la tabla + los conocidos + 'vencida'.
do $$
declare c record; vals text;
begin
  for c in select conname from pg_constraint
            where conrelid = 'public.listings'::regclass and contype = 'c'
              and pg_get_constraintdef(oid) ilike '%estado%' and conname <> 'listings_estado_chk'
  loop
    execute format('alter table public.listings drop constraint %I', c.conname);
  end loop;
  select string_agg(quote_literal(e), ',') into vals from (
    select distinct estado as e from public.listings where estado is not null
    union select unnest(array['activa','revision','pendiente','pendiente_pago','aprobada','rechazada',
                              'negada','vendido','pausada','vencida','eliminada'])
  ) x;
  execute 'alter table public.listings drop constraint if exists listings_estado_chk';
  execute format('alter table public.listings add constraint listings_estado_chk check (estado in (%s))', vals);
end $$;

create index if not exists listings_publicada_hasta_idx on public.listings (publicada_hasta) where estado = 'activa';
create index if not exists listings_destacado_hasta_idx on public.listings (destacado_hasta) where es_destacado;

-- ───────────────────────── helpers ─────────────────────────
-- quién puede tocar niveles y fechas: service_role (servidor/cron) o admin
create or replace function public._rd_es_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(auth.role(), '') = 'service_role'
      or current_user in ('postgres', 'supabase_admin')
      or exists (select 1 from public.users where id = auth.uid() and role in ('superadmin', 'admin'))
$$;

create or replace function public._rd_titulo(l public.listings)
returns text language sql immutable as $$
  select coalesce(nullif(trim(l.titulo), ''),
                  nullif(trim(concat_ws(' ', l.year::text, l.marca, l.modelo)), ''),
                  'tu vehículo')
$$;

-- ───────────────────────── tiempos por nivel ─────────────────────────
create or replace function public._rd_plan_tiempos()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.concesionario_id is not null then new.plan := 'concesionario'; end if;

  if tg_op = 'UPDATE' and not public._rd_es_admin() then
    -- publicación activa: el dueño no se cambia nivel, fechas ni destacado
    if old.estado = 'activa' then
      new.plan := old.plan; new.plan_desde := old.plan_desde;
      new.publicada_hasta := old.publicada_hasta; new.destacado_hasta := old.destacado_hasta;
      new.es_destacado := old.es_destacado; new.extra_regalado := old.extra_regalado;
      new.avisos := old.avisos;
    end if;
    new.extra_regalado := old.extra_regalado;
  end if;

  -- arranca el reloj la primera vez que queda activa (o al renovar: plan_desde vuelve a null)
  if new.estado = 'activa' and new.plan_desde is null then
    new.plan_desde := now();
    new.avisos := '{}';
    new.publicada_hasta := case new.plan
      when 'gratis' then now() + interval '40 days'
      when 'full'   then now() + interval '2 months'
      else null end;
    new.destacado_hasta := case new.plan
      when 'full' then now() + interval '7 days'
      when 'plus' then now() + interval '2 months'
      else null end;
    if new.plan in ('full', 'plus', 'pro') then new.es_destacado := true; end if;
  end if;
  return new;
end;
$$;

drop trigger if exists rd_plan_tiempos on public.listings;
create trigger rd_plan_tiempos before insert or update on public.listings
  for each row execute function public._rd_plan_tiempos();

-- publicaciones que ya estaban activas: arrancan hoy como Gratis (o concesionario)
update public.listings
   set plan_desde = now(),
       plan = case when concesionario_id is not null then 'concesionario' else plan end,
       publicada_hasta = case when concesionario_id is null and plan = 'gratis' then now() + interval '40 days' end
 where estado = 'activa' and plan_desde is null;

-- ───────────────────────── vitrina de concesionario ─────────────────────────
create or replace function public._rd_vitrina_espacio()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_tam int; v_usados int; v_user uuid;
begin
  if new.concesionario_id is null or coalesce(new.vendido, false)
     or new.estado not in ('activa', 'revision', 'pendiente') then return new; end if;
  if tg_op = 'UPDATE' and old.concesionario_id is not distinct from new.concesionario_id
     and old.estado in ('activa', 'revision', 'pendiente') and not coalesce(old.vendido, false) then return new; end if;
  select espacios, user_id into v_tam, v_user from public.concesionarios where id = new.concesionario_id;
  select count(*) into v_usados from public.listings
   where concesionario_id = new.concesionario_id and id <> new.id
     and estado in ('activa', 'revision', 'pendiente') and not coalesce(vendido, false);
  if v_usados >= coalesce(v_tam, 10) and not public._rd_es_admin() then
    raise exception 'vitrina_llena: usas % de % espacios', v_usados, coalesce(v_tam, 10) using errcode = 'P0001';
  end if;
  if v_usados + 1 = coalesce(v_tam, 10) then
    perform public._rd_notify(v_user, 'system', 'Tu vitrina está llena',
      'Usas ' || v_tam || ' de ' || v_tam || ' espacios. Marca como vendido o libera un espacio para publicar otro vehículo.',
      new.concesionario_id::text, 'vitrina', 'lime');
  end if;
  return new;
end;
$$;

drop trigger if exists rd_vitrina_espacio on public.listings;
create trigger rd_vitrina_espacio before insert or update of estado, vendido, concesionario_id on public.listings
  for each row execute function public._rd_vitrina_espacio();

-- ───────────────────────── 10 días extra de Gratis ─────────────────────────
create or replace function public.rd_regalar_dias(p_listing uuid)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare l public.listings; v_hasta timestamptz;
begin
  if not public._rd_es_admin() then raise exception 'solo admin'; end if;
  select * into l from public.listings where id = p_listing for update;
  if l.id is null or l.plan <> 'gratis' then raise exception 'solo publicaciones Gratis'; end if;
  if l.extra_regalado then return l.publicada_hasta; end if;
  v_hasta := greatest(coalesce(l.publicada_hasta, now()), now()) + interval '10 days';
  update public.listings
     set publicada_hasta = v_hasta, extra_regalado = true,
         estado = case when estado = 'vencida' then 'activa' else estado end,
         avisos = array_remove(array_remove(avisos, 'vence5'), 'vence1')
   where id = p_listing;
  perform public._rd_notify(l.user_id, 'system', 'A Ruedda le gustaron tus fotos',
    'Te regalamos 10 días más para ' || public._rd_titulo(l) || '.', l.id::text, 'plan', 'lime');
  return v_hasta;
end;
$$;
revoke all on function public.rd_regalar_dias(uuid) from public, anon;
grant execute on function public.rd_regalar_dias(uuid) to authenticated;

-- ───────────────────────── el reloj (cada hora) ─────────────────────────
create or replace function public.rd_planes_tick()
returns void language plpgsql security definer set search_path = public as $$
declare l public.listings; c record;
begin
  -- 5 días antes
  for l in select * from public.listings
            where estado = 'activa' and publicada_hasta is not null and not coalesce(vendido, false)
              and publicada_hasta <= now() + interval '5 days' and publicada_hasta > now() + interval '1 day'
              and not ('vence5' = any(avisos))
  loop
    update public.listings set avisos = array_append(avisos, 'vence5') where id = l.id;
    perform public._rd_notify(l.user_id, 'system', 'Tu publicación vence en 5 días',
      public._rd_titulo(l) || ' sale del market el ' || to_char(l.publicada_hasta at time zone 'America/Caracas', 'DD/MM') ||
      case when l.plan = 'gratis' then '. Con RueddaFull queda 2 meses; con Ruedda+ no vence.' else '. Con Ruedda+ no vence.' end,
      l.id::text, 'plan', 'lime');
  end loop;

  -- 1 día antes
  for l in select * from public.listings
            where estado = 'activa' and publicada_hasta is not null and not coalesce(vendido, false)
              and publicada_hasta <= now() + interval '1 day' and publicada_hasta > now()
              and not ('vence1' = any(avisos))
  loop
    update public.listings set avisos = array_append(avisos, 'vence1') where id = l.id;
    perform public._rd_notify(l.user_id, 'system', 'Tu publicación vence mañana',
      public._rd_titulo(l) || ' sale del market mañana. Si ya la vendiste, márcala como vendida.',
      l.id::text, 'plan', 'lime');
  end loop;

  -- vence
  for l in select * from public.listings
            where estado = 'activa' and publicada_hasta is not null and publicada_hasta <= now()
              and not coalesce(vendido, false)
  loop
    update public.listings set estado = 'vencida', es_destacado = false,
           avisos = array_append(avisos, 'vencida') where id = l.id;
    perform public._rd_notify(l.user_id, 'system', 'Tu publicación venció',
      public._rd_titulo(l) || ' ya no aparece en el market. Renuévala desde Mis publicaciones.',
      l.id::text, 'plan', 'lime');
  end loop;

  -- termina el destacado (RueddaFull 1 semana, Ruedda+ 2 meses)
  for l in select * from public.listings
            where es_destacado and destacado_hasta is not null and destacado_hasta <= now()
  loop
    update public.listings set es_destacado = false, avisos = array_append(avisos, 'destacado_fin') where id = l.id;
    if l.estado = 'activa' and not coalesce(l.vendido, false) then
      perform public._rd_notify(l.user_id, 'system', 'Terminó tu destacado',
        public._rd_titulo(l) || ' sigue publicada en el market.', l.id::text, 'plan', 'lime');
    end if;
  end loop;

  -- vitrinas de concesionario
  for c in select * from public.concesionarios
            where activo and plan_expiry is not null and plan_expiry > now()
              and plan_expiry <= now() + interval '7 days' and not ('vence7' = any(avisos))
  loop
    update public.concesionarios set avisos = array_append(avisos, 'vence7') where id = c.id;
    perform public._rd_notify(c.user_id, 'system', 'Tu vitrina vence en 7 días',
      'Tu vitrina de ' || c.espacios || ' espacios vence el ' || to_char(c.plan_expiry at time zone 'America/Caracas', 'DD/MM') || '.',
      c.id::text, 'vitrina', 'lime');
  end loop;
  for c in select * from public.concesionarios
            where activo and plan_expiry is not null and plan_expiry > now()
              and plan_expiry <= now() + interval '1 day' and not ('vence1' = any(avisos))
  loop
    update public.concesionarios set avisos = array_append(avisos, 'vence1') where id = c.id;
    perform public._rd_notify(c.user_id, 'system', 'Tu vitrina vence mañana',
      'Renueva tu vitrina para que tu inventario siga en el market.', c.id::text, 'vitrina', 'lime');
  end loop;
  for c in select * from public.concesionarios where activo and plan_expiry is not null and plan_expiry <= now()
  loop
    update public.concesionarios set activo = false, avisos = '{}' where id = c.id;
    perform public._rd_notify(c.user_id, 'system', 'Tu vitrina venció',
      'Renueva tu vitrina para seguir publicando.', c.id::text, 'vitrina', 'lime');
  end loop;
end;
$$;
revoke all on function public.rd_planes_tick() from public, anon, authenticated;

-- al pagar/renovar la vitrina, los avisos de vencimiento vuelven a quedar disponibles
create or replace function public._rd_vitrina_renueva()
returns trigger language plpgsql as $$
begin
  if new.plan_expiry is distinct from old.plan_expiry and new.plan_expiry > now() then new.avisos := '{}'; end if;
  return new;
end;
$$;
drop trigger if exists rd_vitrina_renueva on public.concesionarios;
create trigger rd_vitrina_renueva before update of plan_expiry on public.concesionarios
  for each row execute function public._rd_vitrina_renueva();

-- cada hora, en punto
create extension if not exists pg_cron;
do $$ begin perform cron.unschedule('rd_planes_tick'); exception when others then null; end $$;
select cron.schedule('rd_planes_tick', '0 * * * *', 'select public.rd_planes_tick()');

-- primera pasada ya
select public.rd_planes_tick();
