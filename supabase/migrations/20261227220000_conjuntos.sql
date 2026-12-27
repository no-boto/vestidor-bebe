-- Prendas que se usan juntas: las que comparten el nombre del conjunto. Vacío: no forma parte de ninguno
alter table public.prendas add column conjunto text not null default '' check (char_length(conjunto) <= 60);
