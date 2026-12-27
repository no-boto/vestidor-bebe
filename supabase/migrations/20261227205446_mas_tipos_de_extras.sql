-- Más tipos de extras: libro, lactancia, higiene y baño, paseo y equipamiento
alter table public.prendas drop constraint prendas_tipo_check, add constraint prendas_tipo_check check (tipo in ('bodyC','bodyL','remC','remL','ent','pan','sho','abr','med','zap','gor','som','man','toa','pel','jug','lib','lac','hig','pas','equ','otro'));
