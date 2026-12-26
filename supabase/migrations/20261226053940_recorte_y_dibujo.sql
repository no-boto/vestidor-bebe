alter table public.prendas add column recorte text, add column dibujo text;
comment on column public.prendas.recorte is 'Foto sin fondo, derecha y sin deformar: se ve en el inventario';
comment on column public.prendas.dibujo is 'Dibujo de la prenda para el vestidor; si falta se usa foto';
