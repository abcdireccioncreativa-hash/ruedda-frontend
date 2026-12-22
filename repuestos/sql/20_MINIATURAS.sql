-- ===========================================================================
-- 20_MINIATURAS.sql · Karrera Miniaturas (antes Mini Rueddas)
-- Correr DESPUÉS de 17_LANZAMIENTO.sql y 18_DIECAST.sql, en el SQL Editor de
-- Supabase. Idempotente: se puede correr dos veces sin romper nada.
--
-- Una miniatura sigue siendo un producto de Repuestos (categoría pc-diecast):
-- mismas tiendas, carrito, pagos, factura y pedidos. Esto agrega lo propio de
-- una colección: ficha completa, próximos lanzamientos, avisos, la vitrina de
-- cada quien, reportes y lo que el equipo edita desde el panel.
-- ===========================================================================

-- 1. ficha de la pieza (todo opcional) --------------------------------------
alter table repuestos.products add column if not exists dc_make      text;      -- marca del carro real: 'Nissan'
alter table repuestos.products add column if not exists dc_year      smallint;  -- año del carro real
alter table repuestos.products add column if not exists dc_ref       text;      -- número de referencia del fabricante
alter table repuestos.products add column if not exists dc_material  text;      -- 'metal' | 'compuesto' | 'resina' | 'plastico'
alter table repuestos.products add column if not exists dc_abre      text[] not null default '{}'; -- qué abre o se mueve
alter table repuestos.products add column if not exists dc_tiraje    integer;   -- piezas fabricadas
alter table repuestos.products add column if not exists dc_desc      text;      -- lo que cuenta el vendedor

do $$ begin
  alter table repuestos.products add constraint ck_dc_material
    check (dc_material is null or dc_material in ('metal','compuesto','resina','plastico'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table repuestos.products add constraint ck_dc_abre
    check (dc_abre <@ array['puertas','capo','maletero','direccion','techo','motor']::text[]);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table repuestos.products add constraint ck_dc_textos
    check (length(coalesce(dc_make,'')) <= 40 and length(coalesce(dc_ref,'')) <= 40 and length(coalesce(dc_desc,'')) <= 800
           and (dc_year is null or dc_year between 1880 and 2100) and (dc_tiraje is null or dc_tiraje between 1 and 1000000));
exception when duplicate_object then null; end $$;
create index if not exists idx_products_dc_make on repuestos.products (dc_make) where part_category_id = 'pc-diecast';

-- lo que cambie la ficha de una miniatura ya publicada vuelve a revisión
-- (precio y nombre ya lo hacían para todos los productos).
create or replace function repuestos.tg_mini_revision()
returns trigger language plpgsql security definer
set search_path = repuestos, pg_catalog as $$
begin
  if auth.uid() is null or repuestos.is_admin() then return new; end if;
  if new.part_category_id = 'pc-diecast' and old.status = 'published' and new.status = 'published' and (
       new.images is distinct from old.images or new.brand is distinct from old.brand or new.model is distinct from old.model
    or new.dc_scale is distinct from old.dc_scale or new.dc_edition is distinct from old.dc_edition or new.dc_box is distinct from old.dc_box
    or new.dc_pack is distinct from old.dc_pack or new.dc_desc is distinct from old.dc_desc or new.dc_ref is distinct from old.dc_ref
    or new.dc_tiraje is distinct from old.dc_tiraje or new.dc_make is distinct from old.dc_make) then
    new.status := 'pending_review';
  end if;
  return new;
end $$;
drop trigger if exists trg_c_mini_revision on repuestos.products;
create trigger trg_c_mini_revision before update on repuestos.products
for each row execute function repuestos.tg_mini_revision();

-- 2. próximos lanzamientos --------------------------------------------------
create table if not exists repuestos.mini_lanzamientos (
  id         uuid primary key default gen_random_uuid(),
  titulo     text not null check (length(btrim(titulo)) between 2 and 120),
  marca      text check (length(marca) <= 60),
  carro      text check (length(carro) <= 40),
  escala     text check (escala in ('1:87','1:76','1:64','1:43','1:36','1:32','1:24','1:18','1:12')),
  color      text check (length(color) <= 40),
  ref        text check (length(ref) <= 40),
  cuando     text check (length(cuando) <= 60),
  precio_usd numeric(12,2) check (precio_usd > 0),
  imagen     text check (imagen ~ '^https://'),
  nota       text check (length(nota) <= 400),
  estado     text not null default 'anunciado' check (estado in ('oculto','anunciado','preventa','llego')),
  product_id uuid references repuestos.products(id) on delete set null,
  orden      integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_mini_lanz on repuestos.mini_lanzamientos (orden, created_at desc);

-- 3. avisos: "dime cuando llegue / cuando vuelva / cuando haya algo así" -----
create table if not exists repuestos.mini_avisos (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid(),
  tipo       text not null check (tipo in ('pieza','lanzamiento','busqueda')),
  ref_id     uuid,
  texto      text check (length(texto) <= 80),
  avisado_at timestamptz,
  created_at timestamptz not null default now(),
  check ((tipo = 'busqueda' and ref_id is null and length(btrim(texto)) >= 2) or (tipo <> 'busqueda' and ref_id is not null))
);
create unique index if not exists uq_mini_avisos on repuestos.mini_avisos (user_id, tipo, coalesce(ref_id::text, lower(texto))) where avisado_at is null;
create index if not exists idx_mini_avisos_ref on repuestos.mini_avisos (tipo, ref_id) where avisado_at is null;

-- 4. mi vitrina: la colección privada de cada quien --------------------------
create table if not exists repuestos.mini_coleccion (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid(),
  product_id uuid references repuestos.products(id) on delete set null,
  nombre     text not null check (length(btrim(nombre)) between 2 and 120),
  marca      text check (length(marca) <= 60),
  escala     text check (length(escala) <= 8),
  color      text check (length(color) <= 40),
  imagen     text check (length(imagen) <= 500),
  pagado_usd numeric(12,2) check (pagado_usd >= 0),
  nota       text check (length(nota) <= 300),
  created_at timestamptz not null default now()
);
create index if not exists idx_mini_coleccion on repuestos.mini_coleccion (user_id, created_at desc);

-- 5. reportes de compradores -------------------------------------------------
create table if not exists repuestos.mini_reportes (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references repuestos.products(id) on delete cascade,
  user_id    uuid not null,
  motivo     text not null check (motivo in ('falsa','fotos','datos','precio','otro')),
  detalle    text check (length(detalle) <= 500),
  estado     text not null default 'abierto' check (estado in ('abierto','resuelto','descartado')),
  created_at timestamptz not null default now()
);
create unique index if not exists uq_mini_reporte on repuestos.mini_reportes (product_id, user_id) where estado = 'abierto';

-- 6. lo que edita el equipo: pieza de la vitrina y franja de aviso -----------
create table if not exists repuestos.mini_ajustes (
  key        text primary key check (key in ('vitrina','franja')),
  value      jsonb not null default '{}'::jsonb check (length(value::text) <= 2000),
  updated_at timestamptz not null default now()
);

-- 7. permisos ----------------------------------------------------------------
alter table repuestos.mini_lanzamientos enable row level security;
alter table repuestos.mini_avisos       enable row level security;
alter table repuestos.mini_coleccion    enable row level security;
alter table repuestos.mini_reportes     enable row level security;
alter table repuestos.mini_ajustes      enable row level security;

drop policy if exists p_mini_lanz_leer on repuestos.mini_lanzamientos;
create policy p_mini_lanz_leer on repuestos.mini_lanzamientos for select to anon, authenticated using (estado <> 'oculto' or repuestos.is_admin());
drop policy if exists p_mini_lanz_admin on repuestos.mini_lanzamientos;
create policy p_mini_lanz_admin on repuestos.mini_lanzamientos for all to authenticated using (repuestos.is_admin()) with check (repuestos.is_admin());

drop policy if exists p_mini_avisos_mios on repuestos.mini_avisos;
create policy p_mini_avisos_mios on repuestos.mini_avisos for select to authenticated using (user_id = auth.uid() or repuestos.is_admin());
drop policy if exists p_mini_avisos_crear on repuestos.mini_avisos;
create policy p_mini_avisos_crear on repuestos.mini_avisos for insert to authenticated with check (user_id = auth.uid() and avisado_at is null);
drop policy if exists p_mini_avisos_borrar on repuestos.mini_avisos;
create policy p_mini_avisos_borrar on repuestos.mini_avisos for delete to authenticated using (user_id = auth.uid());

-- la colección es privada: ni el equipo la lee
drop policy if exists p_mini_coleccion on repuestos.mini_coleccion;
create policy p_mini_coleccion on repuestos.mini_coleccion for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists p_mini_reportes_leer on repuestos.mini_reportes;
create policy p_mini_reportes_leer on repuestos.mini_reportes for select to authenticated using (repuestos.is_admin());
drop policy if exists p_mini_reportes_admin on repuestos.mini_reportes;
create policy p_mini_reportes_admin on repuestos.mini_reportes for update to authenticated using (repuestos.is_admin()) with check (repuestos.is_admin());

drop policy if exists p_mini_ajustes_leer on repuestos.mini_ajustes;
create policy p_mini_ajustes_leer on repuestos.mini_ajustes for select to anon, authenticated using (true);
drop policy if exists p_mini_ajustes_admin on repuestos.mini_ajustes;
create policy p_mini_ajustes_admin on repuestos.mini_ajustes for all to authenticated using (repuestos.is_admin()) with check (repuestos.is_admin());

revoke all on repuestos.mini_lanzamientos, repuestos.mini_avisos, repuestos.mini_coleccion, repuestos.mini_reportes, repuestos.mini_ajustes from anon, authenticated;
grant select on repuestos.mini_lanzamientos, repuestos.mini_ajustes to anon, authenticated;
grant insert, update, delete on repuestos.mini_lanzamientos, repuestos.mini_ajustes to authenticated;
grant select, insert, delete on repuestos.mini_avisos to authenticated;
grant select, insert, update, delete on repuestos.mini_coleccion to authenticated;
grant select, update on repuestos.mini_reportes to authenticated;

-- tope por persona, para que nadie llene la tabla
create or replace function repuestos.tg_mini_tope()
returns trigger language plpgsql security definer
set search_path = repuestos, pg_catalog as $$
declare n int;
begin
  if tg_table_name = 'mini_avisos' then
    select count(*) into n from repuestos.mini_avisos where user_id = new.user_id;
    if n >= 100 then raise exception 'llegaste al tope de 100 avisos; quita alguno'; end if;
  else
    select count(*) into n from repuestos.mini_coleccion where user_id = new.user_id;
    if n >= 2000 then raise exception 'llegaste al tope de 2000 piezas'; end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_mini_avisos_tope on repuestos.mini_avisos;
create trigger trg_mini_avisos_tope before insert on repuestos.mini_avisos for each row execute function repuestos.tg_mini_tope();
drop trigger if exists trg_mini_coleccion_tope on repuestos.mini_coleccion;
create trigger trg_mini_coleccion_tope before insert on repuestos.mini_coleccion for each row execute function repuestos.tg_mini_tope();

-- 8. funciones ----------------------------------------------------------------
create or replace function repuestos.mini_reportar(p_product uuid, p_motivo text, p_detalle text default null)
returns void language plpgsql volatile security definer
set search_path = repuestos, pg_catalog as $$
begin
  if auth.uid() is null then raise exception 'inicia sesión para reportar'; end if;
  if p_motivo is null or p_motivo not in ('falsa','fotos','datos','precio','otro') then raise exception 'elige un motivo'; end if;
  if not exists (select 1 from repuestos.products where id = p_product and part_category_id = 'pc-diecast' and status = 'published') then
    raise exception 'esa pieza ya no está publicada'; end if;
  if (select count(*) from repuestos.mini_reportes where user_id = auth.uid() and created_at > now() - interval '1 day') >= 10 then
    raise exception 'ya enviaste varios reportes hoy'; end if;
  insert into repuestos.mini_reportes (product_id, user_id, motivo, detalle)
  values (p_product, auth.uid(), p_motivo, nullif(left(btrim(coalesce(p_detalle,'')), 500), ''))
  on conflict do nothing;
end $$;

-- avisa a quien pidió enterarse y marca el aviso como enviado
create or replace function repuestos._mini_avisar(p_tipo text, p_ref uuid, p_titulo text, p_body text, p_source uuid)
returns integer language plpgsql volatile security definer
set search_path = repuestos, pg_catalog as $$
declare a record; n int := 0;
begin
  for a in select id, user_id from repuestos.mini_avisos where tipo = p_tipo and ref_id = p_ref and avisado_at is null for update skip locked loop
    perform repuestos.notify(a.user_id, p_titulo, p_body, 'miniatura', p_source, 'miniatura');
    update repuestos.mini_avisos set avisado_at = now() where id = a.id;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function repuestos._mini_avisar(text, uuid, text, text, uuid) from public, anon, authenticated;

create or replace function repuestos.tg_mini_avisos()
returns trigger language plpgsql security definer
set search_path = repuestos, pg_catalog as $$
declare a record; v text;
begin
  if new.part_category_id is distinct from 'pc-diecast' or new.status <> 'published' or new.stock <= 0 then return new; end if;
  -- volvió: estaba agotada, pausada o en revisión y ahora se puede comprar
  if tg_op = 'UPDATE' and old.status = 'published' and old.stock > 0 then return new; end if;
  perform repuestos._mini_avisar('pieza', new.id, 'Volvió la que querías', new.name || ' está disponible otra vez.', new.id);
  -- alguien esperaba algo así
  v := repuestos.norm(coalesce(new.name,'') || ' ' || coalesce(new.brand,'') || ' ' || coalesce(new.model,'') || ' ' || coalesce(new.dc_make,'') || ' ' || coalesce(new.dc_scale,''));
  for a in select id, user_id from repuestos.mini_avisos
            where tipo = 'busqueda' and avisado_at is null and position(repuestos.norm(btrim(texto)) in v) > 0
            limit 500 for update skip locked loop
    perform repuestos.notify(a.user_id, 'Llegó una como la que buscas', new.name || ' acaba de entrar a Karrera Miniaturas.', 'miniatura', new.id, 'miniatura');
    update repuestos.mini_avisos set avisado_at = now() where id = a.id;
  end loop;
  return new;
end $$;
drop trigger if exists trg_mini_avisos on repuestos.products;
create trigger trg_mini_avisos after insert or update of status, stock on repuestos.products
for each row execute function repuestos.tg_mini_avisos();

create or replace function repuestos.tg_mini_lanz()
returns trigger language plpgsql security definer
set search_path = repuestos, pg_catalog as $$
begin
  if tg_op = 'UPDATE' and new.estado in ('preventa','llego') and new.estado is distinct from old.estado then
    perform repuestos._mini_avisar('lanzamiento', new.id,
      case when new.estado = 'llego' then 'Ya llegó' else 'Abrió la preventa' end,
      new.titulo || case when new.estado = 'llego' then ' ya está en Karrera Miniaturas.' else ' se puede apartar desde hoy.' end,
      coalesce(new.product_id, new.id));
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists trg_mini_lanz on repuestos.mini_lanzamientos;
create trigger trg_mini_lanz before update on repuestos.mini_lanzamientos for each row execute function repuestos.tg_mini_lanz();

-- el equipo edita la ficha completa y queda en la bitácora
create or replace function repuestos.mini_admin_guardar(p_id uuid, p_campos jsonb)
returns jsonb language plpgsql volatile security definer
set search_path = repuestos, pg_catalog as $$
declare p repuestos.products%rowtype; c jsonb := coalesce(p_campos, '{}'::jsonb);
begin
  if not repuestos.is_admin() then raise exception 'no autorizado'; end if;
  if p_id is null then
    insert into repuestos.products (store_id, part_category_id, name, brand, price_usd, stock)
    values ((c->>'store_id')::uuid, 'pc-diecast', btrim(c->>'name'), btrim(c->>'brand'), (c->>'price_usd')::numeric, coalesce((c->>'stock')::int, 0))
    returning * into p;
  else
    select * into p from repuestos.products where id = p_id and part_category_id = 'pc-diecast' for update;
    if not found then raise exception 'esa miniatura no existe'; end if;
  end if;
  update repuestos.products set
    name        = coalesce(nullif(btrim(c->>'name'),''), name),
    brand       = coalesce(nullif(btrim(c->>'brand'),''), brand),
    model       = case when c ? 'model'       then nullif(btrim(c->>'model'),'')       else model end,
    price_usd   = coalesce((c->>'price_usd')::numeric, price_usd),
    stock       = coalesce((c->>'stock')::int, stock),
    images      = case when jsonb_typeof(c->'images') = 'array' then array(select jsonb_array_elements_text(c->'images')) else images end,
    dc_scale    = case when c ? 'dc_scale'    then nullif(c->>'dc_scale','')           else dc_scale end,
    dc_series   = case when c ? 'dc_series'   then nullif(btrim(c->>'dc_series'),'')   else dc_series end,
    dc_color    = case when c ? 'dc_color'    then nullif(btrim(c->>'dc_color'),'')    else dc_color end,
    dc_edition  = case when c ? 'dc_edition'  then nullif(c->>'dc_edition','')         else dc_edition end,
    dc_pack     = case when c ? 'dc_pack'     then nullif(c->>'dc_pack','')            else dc_pack end,
    dc_box      = case when c ? 'dc_box'      then nullif(c->>'dc_box','')::smallint   else dc_box end,
    dc_make     = case when c ? 'dc_make'     then nullif(btrim(c->>'dc_make'),'')     else dc_make end,
    dc_year     = case when c ? 'dc_year'     then nullif(c->>'dc_year','')::smallint  else dc_year end,
    dc_ref      = case when c ? 'dc_ref'      then nullif(btrim(c->>'dc_ref'),'')      else dc_ref end,
    dc_material = case when c ? 'dc_material' then nullif(c->>'dc_material','')        else dc_material end,
    dc_abre     = case when jsonb_typeof(c->'dc_abre') = 'array' then array(select jsonb_array_elements_text(c->'dc_abre')) else dc_abre end,
    dc_tiraje   = case when c ? 'dc_tiraje'   then nullif(c->>'dc_tiraje','')::int     else dc_tiraje end,
    dc_desc     = case when c ? 'dc_desc'     then nullif(btrim(c->>'dc_desc'),'')     else dc_desc end
  where id = p.id returning * into p;
  perform repuestos.log_audit('miniatura', p.id::text, case when p_id is null then 'crear' else 'editar' end, c - 'images' - 'dc_desc');
  return to_jsonb(p);
end $$;

create or replace function repuestos.mini_admin_resumen()
returns jsonb language plpgsql stable security definer
set search_path = repuestos, pg_catalog as $$
begin
  if not repuestos.is_admin() then raise exception 'no autorizado'; end if;
  return jsonb_build_object(
    'publicadas', (select count(*) from repuestos.products where part_category_id = 'pc-diecast' and status = 'published'),
    'por_revisar',(select count(*) from repuestos.products where part_category_id = 'pc-diecast' and status = 'pending_review'),
    'agotadas',   (select count(*) from repuestos.products where part_category_id = 'pc-diecast' and status = 'published' and stock = 0),
    'sin_foto',   (select count(*) from repuestos.products where part_category_id = 'pc-diecast' and status in ('published','pending_review') and cardinality(images) = 0),
    'valor',      (select coalesce(sum(price_usd * stock), 0) from repuestos.products where part_category_id = 'pc-diecast' and status = 'published'),
    'vendidas',   (select coalesce(sum(i.qty), 0) from repuestos.order_items i join repuestos.products p on p.id = i.product_id join repuestos.orders o on o.id = i.order_id
                    where p.part_category_id = 'pc-diecast' and o.status not in ('cancelled')),
    'vendido_usd',(select coalesce(sum(i.qty * i.unit_price_usd), 0) from repuestos.order_items i join repuestos.products p on p.id = i.product_id join repuestos.orders o on o.id = i.order_id
                    where p.part_category_id = 'pc-diecast' and o.status not in ('cancelled')),
    'reportes',   (select count(*) from repuestos.mini_reportes where estado = 'abierto'),
    'avisos',     (select count(*) from repuestos.mini_avisos where avisado_at is null),
    'vitrinas',   (select count(distinct user_id) from repuestos.mini_coleccion));
end $$;

-- qué espera la gente: solo cantidades, sin decir quién
create or replace function repuestos.mini_admin_demanda()
returns jsonb language plpgsql stable security definer
set search_path = repuestos, pg_catalog as $$
begin
  if not repuestos.is_admin() then raise exception 'no autorizado'; end if;
  return coalesce((select jsonb_agg(x order by x.personas desc) from (
    select a.tipo, a.ref_id, min(coalesce(p.name, l.titulo, a.texto)) as que, count(distinct a.user_id) as personas, max(a.created_at) as ultimo
      from repuestos.mini_avisos a
      left join repuestos.products p on a.tipo = 'pieza' and p.id = a.ref_id
      left join repuestos.mini_lanzamientos l on a.tipo = 'lanzamiento' and l.id = a.ref_id
     where a.avisado_at is null
     group by a.tipo, a.ref_id, case when a.tipo = 'busqueda' then lower(btrim(a.texto)) end
     order by count(distinct a.user_id) desc limit 200) x), '[]'::jsonb);
end $$;

revoke all on function repuestos.mini_reportar(uuid, text, text), repuestos.mini_admin_guardar(uuid, jsonb), repuestos.mini_admin_resumen(), repuestos.mini_admin_demanda() from public, anon;
grant execute on function repuestos.mini_reportar(uuid, text, text), repuestos.mini_admin_guardar(uuid, jsonb), repuestos.mini_admin_resumen(), repuestos.mini_admin_demanda() to authenticated;

-- 9. el nombre viejo --------------------------------------------------------
update repuestos.part_categories set name = 'Miniaturas de colección' where id = 'pc-diecast' and name = 'Diecast · coleccionables';

-- verificación: 13 columnas, 5 tablas (todas con seguridad), 4 funciones
select
  (select count(*) from information_schema.columns where table_schema = 'repuestos' and table_name = 'products' and column_name like 'dc\_%') as columnas,
  (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'repuestos' and c.relname like 'mini\_%' and c.relkind = 'r' and c.relrowsecurity) as tablas,
  (select count(*) from pg_proc f join pg_namespace n on n.oid = f.pronamespace where n.nspname = 'repuestos' and f.proname in ('mini_reportar','mini_admin_guardar','mini_admin_resumen','mini_admin_demanda')) as funciones;
