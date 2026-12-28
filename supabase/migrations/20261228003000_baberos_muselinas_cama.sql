-- Más tipos de extras: baberos, muselinas y paños, y ropa de cama
alter table public.prendas drop constraint prendas_tipo_check, add constraint prendas_tipo_check check (tipo in ('bodyC','bodyL','remC','remL','ent','pan','sho','abr','med','zap','gor','som','man','toa','bab','mus','cam','pel','jug','lib','lac','hig','pas','equ','otro'));
