-- ===========================================================================
-- 19_FOTOS.sql · Fotos del sitio editables desde el admin + nombres con tilde
-- Correr DESPUÉS de 17_LANZAMIENTO.sql (y de 18_DIECAST.sql si lo usas),
-- en el SQL Editor de Supabase. Idempotente: se puede correr dos veces.
--
-- Fotos del sitio = la entrada (celular y computadora), las 3 fotos de
-- "Cómo funciona" y la banda "Vende tus repuestos". El admin las cambia en
-- Admin → Catálogo → Fotos del sitio. Sin fila aquí, la tienda usa la foto
-- original que viene en /repuestos/media. Los archivos van al bucket
-- rr-catalogo (carpeta site/), el mismo de las fotos de categorías.
-- ===========================================================================

create table if not exists repuestos.site_media (
  key        text primary key check (key in ('intro','intro_d','how1','how2','how3','sell')),
  url        text not null check (url ~ '^https://'),
  updated_at timestamptz not null default now()
);

alter table repuestos.site_media enable row level security;

drop policy if exists p_site_media_read  on repuestos.site_media;
drop policy if exists p_site_media_write on repuestos.site_media;
create policy p_site_media_read  on repuestos.site_media for select to anon, authenticated using (true);
create policy p_site_media_write on repuestos.site_media for all to authenticated
  using (repuestos.is_admin()) with check (repuestos.is_admin());

grant select on repuestos.site_media to anon, authenticated;
grant insert, update, delete on repuestos.site_media to authenticated;

-- nombres que se guardaron sin tilde
update repuestos.categories      set name = 'Línea pesada'           where name = 'Linea pesada';
update repuestos.categories      set name = 'Chinos / japoneses'     where name = 'Chinos / Japoneses';
update repuestos.part_categories set name = 'Suspensión'             where name = 'Suspension';
update repuestos.part_categories set name = 'Distribución'           where name = 'Distribucion';
update repuestos.part_categories set name = 'Encendido / Eléctrico'  where name = 'Encendido / Electrico';
update repuestos.part_categories set name = 'Baterías'               where name = 'Baterias';
update repuestos.part_categories set name = 'Iluminación'            where name = 'Iluminacion';

-- verificación: 1 tabla, 0 nombres sin tilde
select
  (select count(*) from information_schema.tables where table_schema = 'repuestos' and table_name = 'site_media') as tabla_fotos,
  (select count(*) from repuestos.part_categories where name in ('Suspension','Distribucion','Baterias','Iluminacion','Encendido / Electrico'))
  + (select count(*) from repuestos.categories where name = 'Linea pesada') as sin_tilde;
