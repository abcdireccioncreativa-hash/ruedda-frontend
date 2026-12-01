-- ===========================================================================
-- 18_DIECAST.sql · Mini Rueddas (diecast) sobre Ruedda Repuestos
-- Correr DESPUÉS de 17_LANZAMIENTO.sql, en el SQL Editor de Supabase.
-- Idempotente: se puede correr dos veces sin romper nada.
--
-- Diecast NO es otra base de datos: una pieza diecast es un producto de
-- Repuestos con la categoría pc-diecast y unos campos de colección. Así usa
-- las mismas tiendas verificadas, el mismo carrito, pagos, factura con QR,
-- entregas, mensajes y panel de vendedor.
-- ===========================================================================

-- 1. categoría
insert into repuestos.part_categories (id, key, name, hue, sort, active)
values ('pc-diecast', 'diecast', 'Diecast · coleccionables', 42, 95, true)
on conflict (id) do update set name = excluded.name, active = true;

-- 2. campos de colección (todos opcionales; solo aplican a pc-diecast)
alter table repuestos.products add column if not exists dc_scale   text;     -- '1:64', '1:43', '1:24', '1:18', '1:12'
alter table repuestos.products add column if not exists dc_series  text;     -- 'Mainline 2024', 'Car Culture', 'Premium'
alter table repuestos.products add column if not exists dc_pack    text;     -- 'sellado' | 'abierto' | 'sin_caja'
alter table repuestos.products add column if not exists dc_box     smallint; -- condición de la caja 1–10
alter table repuestos.products add column if not exists dc_edition text;     -- 'regular' | 'premium' | 'th' | 'sth' | 'chase' | 'limitada'
alter table repuestos.products add column if not exists dc_color   text;     -- 'Millennium Jade'

do $$ begin
  alter table repuestos.products add constraint ck_dc_scale
    check (dc_scale is null or dc_scale in ('1:87','1:76','1:64','1:43','1:36','1:32','1:24','1:18','1:12'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table repuestos.products add constraint ck_dc_pack
    check (dc_pack is null or dc_pack in ('sellado','abierto','sin_caja'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table repuestos.products add constraint ck_dc_box
    check (dc_box is null or dc_box between 1 and 10);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table repuestos.products add constraint ck_dc_edition
    check (dc_edition is null or dc_edition in ('regular','premium','th','sth','chase','limitada'));
exception when duplicate_object then null; end $$;

create index if not exists idx_products_diecast
  on repuestos.products (created_at desc)
  where part_category_id = 'pc-diecast' and status = 'published';
create index if not exists idx_products_dc_scale
  on repuestos.products (dc_scale)
  where part_category_id = 'pc-diecast';

-- 3. marcas diecast (catálogo de referencia; el vendedor puede sugerir otras)
insert into repuestos.brands (name, category, kind, oficial, active)
select n, 'diecast', 'diecast', false, true
from unnest(array[
  'Hot Wheels','Matchbox','Mini GT','Tarmac Works','INNO64','Pop Race','Kaido House',
  'Majorette','Maisto','Bburago','Welly','Jada','Greenlight','M2 Machines',
  'Johnny Lightning','Auto World','Tomica','Siku','AutoArt','Minichamps','Solido',
  'Norev','Kyosho','Spark','Ixo','Otto Mobile','GT Spirit','Model Car Group'
]) as n
on conflict (name, category) do update set active = true;

-- 4. verificación (debería devolver 1 categoría, 6 columnas y 28 marcas)
select
  (select count(*) from repuestos.part_categories where id = 'pc-diecast')                       as categoria,
  (select count(*) from information_schema.columns
     where table_schema = 'repuestos' and table_name = 'products' and column_name like 'dc\_%') as columnas,
  (select count(*) from repuestos.brands where category = 'diecast')                              as marcas;
