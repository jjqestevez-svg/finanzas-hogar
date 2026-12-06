-- =====================================================================
--  FINANZAS HOGAR · Esquema Supabase (PostgreSQL)
--  Ejecutar completo en: Supabase > SQL Editor > New query > Run
--  Seguridad: RLS en TODAS las tablas. Solo usuarios registrados en
--  la tabla `miembros` (activos) pueden leer o escribir.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. MIEMBROS (cada fila = un usuario de Supabase Auth)
-- ---------------------------------------------------------------------
create table if not exists public.miembros (
  id                    uuid primary key references auth.users(id) on delete cascade,
  nombre                text not null check (char_length(nombre) between 1 and 60),
  email                 text not null,
  color                 int  not null default 0 check (color between 0 and 7),
  compartir_ingresos    boolean not null default true,
  compromisos_personales numeric(14,0) not null default 0 check (compromisos_personales >= 0),
  activo                boolean not null default true,
  rol                   text not null default 'miembro' check (rol in ('admin','miembro')),
  creado                timestamptz not null default now()
);
-- (para bases creadas con una versión anterior de este archivo)
alter table public.miembros add column if not exists rol text not null default 'miembro';

-- ¿El usuario autenticado es miembro activo del hogar?
create or replace function public.es_miembro()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.miembros where id = auth.uid() and activo);
$$;

-- ¿El usuario autenticado es administrador activo?
create or replace function public.es_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.miembros where id = auth.uid() and activo and rol = 'admin');
$$;

-- ---------------------------------------------------------------------
-- 1b. SOLICITUDES DE ACCESO
--     Cualquiera con el enlace puede crear su cuenta, pero no ve NADA
--     hasta que un administrador aprueba su solicitud.
-- ---------------------------------------------------------------------
create table if not exists public.solicitudes_acceso (
  id           uuid primary key references auth.users(id) on delete cascade,
  nombre       text not null check (char_length(nombre) between 1 and 60),
  email        text not null,
  mensaje      text check (char_length(mensaje) <= 300),
  estado       text not null default 'pendiente' check (estado in ('pendiente','aprobada','rechazada')),
  resuelta_por uuid references public.miembros(id),
  resuelta_en  timestamptz,
  creado       timestamptz not null default now()
);

create or replace function public.n_miembros_activos()
returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from public.miembros where activo;
$$;

-- ---------------------------------------------------------------------
-- 2. AJUSTES GENERALES (una sola fila, id = 1)
-- ---------------------------------------------------------------------
create table if not exists public.ajustes (
  id    int primary key default 1 check (id = 1),
  data  jsonb not null default '{}'::jsonb,
  actualizado timestamptz not null default now()
);
insert into public.ajustes (id, data) values (1, '{}'::jsonb) on conflict do nothing;

-- ---------------------------------------------------------------------
-- 3. TABLAS DE MOVIMIENTOS
-- ---------------------------------------------------------------------
create table if not exists public.ingresos (
  id              uuid primary key default gen_random_uuid(),
  miembro_id      uuid not null references public.miembros(id),
  mes             text not null check (mes ~ '^\d{4}-\d{2}$'),
  fecha           date not null,
  tipo            text not null,
  descripcion     text check (char_length(descripcion) <= 200),
  moneda          text not null default 'CLP' check (moneda in ('CLP','UF','USD')),
  monto_original  numeric(16,4) not null check (monto_original >= 0),
  tasa            numeric(14,4) not null default 1,
  monto_clp       numeric(14,0) not null check (monto_clp >= 0),
  comprobante     text,
  ia              jsonb,
  creado          timestamptz not null default now()
);

create table if not exists public.costos (
  id               uuid primary key default gen_random_uuid(),
  nombre           text not null check (char_length(nombre) between 1 and 80),
  categoria        text not null,
  periodicidad     text not null check (periodicidad in ('bolsa','semanal','mensual','bimestral','trimestral','semestral','anual','unico')),
  provisionar      boolean not null default true,
  mes_vencimiento  int check (mes_vencimiento between 1 and 12),
  moneda           text not null default 'CLP' check (moneda in ('CLP','UF','USD')),
  monto            numeric(16,4) not null check (monto >= 0),
  beneficiarios    uuid[] not null default '{}',   -- vacío = todos
  pagador_habitual text,                           -- uuid de miembro o 'comun'
  mes_inicio       text not null check (mes_inicio ~ '^\d{4}-\d{2}$'),
  mes_fin          text,
  emergencia       boolean not null default false,
  variable         boolean not null default false,  -- monto variable: el real se ingresa en cada pago
  estado           text not null default 'pendiente'
                   check (estado in ('pendiente','en_discusion','aprobado','rechazado','archivado')),
  vence_aprobacion timestamptz,
  ronda            int not null default 1,
  nota             text check (char_length(nota) <= 500),
  creado_por       uuid not null references public.miembros(id),
  creado           timestamptz not null default now()
);

-- (para bases creadas con una versión anterior de este archivo)
alter table public.costos add column if not exists variable boolean not null default false;
alter table public.costos add column if not exists propuesto_por uuid references public.miembros(id);  -- autor de la ronda vigente (sugerencias de cambio)
alter table public.costos drop constraint if exists costos_periodicidad_check;
alter table public.costos add constraint costos_periodicidad_check
  check (periodicidad in ('bolsa','semanal','mensual','bimestral','trimestral','semestral','anual','unico'));

create table if not exists public.pagos (
  id              uuid primary key default gen_random_uuid(),
  costo_id        uuid not null references public.costos(id),
  mes             text not null check (mes ~ '^\d{4}-\d{2}$'),
  fecha           date not null,
  moneda          text not null default 'CLP' check (moneda in ('CLP','UF','USD')),
  monto_original  numeric(16,4) not null check (monto_original >= 0),
  tasa            numeric(14,4) not null default 1,
  monto_clp       numeric(14,0) not null check (monto_clp >= 0),
  pagado_por      text not null,                   -- uuid de miembro o 'comun'
  comprobante     text,
  nota            text check (char_length(nota) <= 300),
  creado_por      uuid not null references public.miembros(id),
  creado          timestamptz not null default now()
);

create table if not exists public.votos (
  id          uuid primary key default gen_random_uuid(),
  objeto_tipo text not null check (objeto_tipo in ('costo','prestamo')),
  objeto_id   uuid not null,
  miembro_id  uuid not null references public.miembros(id),
  voto        text not null check (voto in ('aprueba','rechaza','comenta')),
  comentario  text check (char_length(comentario) <= 500),
  ronda       int not null default 1,
  creado      timestamptz not null default now()
);

create table if not exists public.prestamos (
  id               uuid primary key default gen_random_uuid(),
  solicitante      uuid not null references public.miembros(id),
  tipo             text not null check (tipo in ('cubrir_aporte','libre')),
  motivo           text not null check (char_length(motivo) between 1 and 300),
  monto            numeric(14,0) not null check (monto > 0),
  cuotas           int not null default 1 check (cuotas between 1 and 36),
  reparto          jsonb not null default '{}'::jsonb,   -- {miembro_id: fraccion}
  via_liquidacion  boolean not null default true,
  mes_desembolso   text,
  estado           text not null default 'pendiente'
                   check (estado in ('pendiente','en_discusion','aprobado','rechazado','archivado')),
  vence_aprobacion timestamptz,
  ronda            int not null default 1,
  creado           timestamptz not null default now()
);

create table if not exists public.gastos_terceros (
  id          uuid primary key default gen_random_uuid(),
  mes         text not null check (mes ~ '^\d{4}-\d{2}$'),
  fecha       date not null,
  pagador     uuid not null references public.miembros(id),
  deudor      uuid not null references public.miembros(id),
  monto       numeric(14,0) not null check (monto > 0),
  descripcion text not null check (char_length(descripcion) <= 200),
  comprobante text,
  creado_por  uuid not null references public.miembros(id),
  creado      timestamptz not null default now(),
  check (pagador <> deudor)
);

create table if not exists public.aportes (
  id          uuid primary key default gen_random_uuid(),
  mes         text not null check (mes ~ '^\d{4}-\d{2}$'),
  fecha       date not null,
  miembro_id  uuid not null references public.miembros(id),
  monto       numeric(14,0) not null,   -- positivo = depósito; negativo = retiro/reembolso
  comprobante text,
  creado_por  uuid not null references public.miembros(id),
  creado      timestamptz not null default now()
);

create table if not exists public.presupuestos (
  id            uuid primary key default gen_random_uuid(),
  categoria     text not null unique,
  monto_mensual numeric(14,0) not null check (monto_mensual >= 0),
  creado_por    uuid references public.miembros(id),
  creado        timestamptz not null default now()
);

create table if not exists public.cartolas (
  id          uuid primary key default gen_random_uuid(),
  mes         text not null check (mes ~ '^\d{4}-\d{2}$'),
  archivo     text,
  movimientos jsonb not null default '[]'::jsonb,
  creado_por  uuid not null references public.miembros(id),
  creado      timestamptz not null default now()
);

create table if not exists public.cierres (
  id          uuid primary key default gen_random_uuid(),
  mes         text not null unique check (mes ~ '^\d{4}-\d{2}$'),
  modo        text not null check (modo in ('liquidar','arrastrar')),
  snapshot    jsonb not null,
  cerrado_por uuid not null references public.miembros(id),
  creado      timestamptz not null default now()
);

-- Bitácora inmutable ("migas de pan")
create table if not exists public.historial (
  id          bigint generated always as identity primary key,
  objeto_tipo text not null,
  objeto_id   text,
  accion      text not null,
  detalle     jsonb,
  miembro_id  uuid not null default auth.uid() references public.miembros(id),
  creado      timestamptz not null default now()
);

create index if not exists ix_ingresos_mes on public.ingresos(mes);
create index if not exists ix_pagos_mes on public.pagos(mes);
create index if not exists ix_votos_obj on public.votos(objeto_tipo, objeto_id);
create index if not exists ix_terceros_mes on public.gastos_terceros(mes);
create index if not exists ix_aportes_mes on public.aportes(mes);

-- ---------------------------------------------------------------------
-- 4. REGLAS DE INTEGRIDAD (triggers)
-- ---------------------------------------------------------------------

-- ¿El mes ya está cerrado? (bloquea ediciones retroactivas)
create or replace function public.mes_cerrado(p_mes text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.cierres where mes = p_mes);
$$;

-- 4a. No se puede crear/editar/borrar movimientos de un mes cerrado
create or replace function public.tg_bloquea_mes_cerrado()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (tg_op in ('UPDATE','DELETE') and public.mes_cerrado(old.mes))
     or (tg_op in ('INSERT','UPDATE') and public.mes_cerrado(new.mes)) then
    raise exception 'El mes ya está cerrado: no se puede modificar';
  end if;
  return coalesce(new, old);
end $$;

drop trigger if exists t_ingresos_cerrado on public.ingresos;
create trigger t_ingresos_cerrado before insert or update or delete on public.ingresos
  for each row execute function public.tg_bloquea_mes_cerrado();
drop trigger if exists t_pagos_cerrado on public.pagos;
create trigger t_pagos_cerrado before insert or update or delete on public.pagos
  for each row execute function public.tg_bloquea_mes_cerrado();
drop trigger if exists t_terceros_cerrado on public.gastos_terceros;
create trigger t_terceros_cerrado before insert or update or delete on public.gastos_terceros
  for each row execute function public.tg_bloquea_mes_cerrado();
drop trigger if exists t_aportes_cerrado on public.aportes;
create trigger t_aportes_cerrado before insert or update or delete on public.aportes
  for each row execute function public.tg_bloquea_mes_cerrado();

-- 4b. Un costo/préstamo solo pasa a 'aprobado' (en su ronda de votación vigente) si:
--     - es emergencia (solo costos), o
--     - todos los demás miembros activos votaron 'aprueba', o
--     - venció el plazo de aprobación tácita y nadie rechazó.
create or replace function public.puede_aprobar(p_tipo text, p_id uuid, p_autor uuid, p_vence timestamptz, p_ronda int)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  v_aprueban int; v_rechazos int; v_necesarios int;
begin
  select count(distinct miembro_id) filter (where voto = 'aprueba'),
         count(*) filter (where voto = 'rechaza')
    into v_aprueban, v_rechazos
    from public.votos v
   where v.objeto_tipo = p_tipo and v.objeto_id = p_id
     and v.miembro_id <> p_autor
     and v.ronda = p_ronda
     and v.miembro_id in (select id from public.miembros where activo);
  select count(*) into v_necesarios from public.miembros where activo and id <> p_autor;
  if v_aprueban >= v_necesarios then return true; end if;
  if p_vence is not null and p_vence < now() and v_rechazos = 0 then return true; end if;
  return false;
end $$;

create or replace function public.tg_costos_aprobacion()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.propuesto_por := new.creado_por;
  else
    new.creado_por := old.creado_por;  -- autoría inmutable
    new.emergencia := old.emergencia;  -- "emergencia" solo se define al crear
    -- quien abre una ronda nueva (edita o sugiere un cambio) queda como autor de esa ronda
    if new.ronda is distinct from old.ronda and auth.uid() is not null then
      new.propuesto_por := auth.uid();
    else
      new.propuesto_por := old.propuesto_por;
    end if;
  end if;
  if new.estado = 'aprobado' and (tg_op = 'INSERT' or old.estado <> 'aprobado') then
    if not new.emergencia and not public.puede_aprobar('costo', new.id, coalesce(new.propuesto_por, new.creado_por), new.vence_aprobacion, new.ronda) then
      raise exception 'Este costo aún no cuenta con la aprobación de todos';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists t_costos_aprobacion on public.costos;
create trigger t_costos_aprobacion before insert or update on public.costos
  for each row execute function public.tg_costos_aprobacion();

create or replace function public.tg_prestamos_aprobacion()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.estado = 'aprobado' and (tg_op = 'INSERT' or old.estado <> 'aprobado') then
    if not public.puede_aprobar('prestamo', new.id, new.solicitante, new.vence_aprobacion, new.ronda) then
      raise exception 'El préstamo aún no cuenta con la aprobación de todos';
    end if;
  end if;
  if tg_op = 'UPDATE' then
    new.solicitante := old.solicitante;
    new.monto := case when old.estado = 'aprobado' then old.monto else new.monto end;
  end if;
  return new;
end $$;
drop trigger if exists t_prestamos_aprobacion on public.prestamos;
create trigger t_prestamos_aprobacion before insert or update on public.prestamos
  for each row execute function public.tg_prestamos_aprobacion();

-- 4c. Totales de ingresos por miembro (para el reparto) sin exponer el detalle
create or replace function public.ingresos_totales(p_mes text)
returns table (miembro_id uuid, total numeric) language sql stable security definer set search_path = public as $$
  select i.miembro_id, sum(i.monto_clp) from public.ingresos i
   where public.es_miembro() and i.mes = p_mes group by i.miembro_id;
$$;

-- ---------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.miembros        enable row level security;
alter table public.ajustes         enable row level security;
alter table public.ingresos        enable row level security;
alter table public.costos          enable row level security;
alter table public.pagos           enable row level security;
alter table public.votos           enable row level security;
alter table public.prestamos       enable row level security;
alter table public.gastos_terceros enable row level security;
alter table public.aportes         enable row level security;
alter table public.presupuestos    enable row level security;
alter table public.cartolas        enable row level security;
alter table public.cierres         enable row level security;
alter table public.historial       enable row level security;

-- miembros: todos se ven; cada uno edita SOLO su perfil (no puede activarse/desactivarse)
drop policy if exists p_miembros_sel on public.miembros;
create policy p_miembros_sel on public.miembros for select using (public.es_miembro());
drop policy if exists p_miembros_upd on public.miembros;
create policy p_miembros_upd on public.miembros for update
  using (id = auth.uid()) with check (id = auth.uid() and activo = true);
-- el administrador da de alta (aprueba) y puede desactivar/reactivar a otros
drop policy if exists p_miembros_ins on public.miembros;
create policy p_miembros_ins on public.miembros for insert with check (
  public.es_admin() and rol = 'miembro'
  and exists (select 1 from public.solicitudes_acceso s where s.id = miembros.id));
drop policy if exists p_miembros_adm on public.miembros;
create policy p_miembros_adm on public.miembros for update
  using (public.es_admin() and id <> auth.uid()) with check (public.es_admin());

-- Reglas al editar miembros desde la app:
--  · el rol solo se cambia desde el SQL Editor de Supabase
--  · el administrador, al editar a otro, solo puede cambiar "activo"
create or replace function public.tg_miembros()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    new.rol := old.rol;
    if old.id <> auth.uid() then
      new.nombre := old.nombre; new.email := old.email; new.color := old.color;
      new.compartir_ingresos := old.compartir_ingresos; new.compromisos_personales := old.compromisos_personales;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists t_miembros on public.miembros;
create trigger t_miembros before update on public.miembros
  for each row execute function public.tg_miembros();

-- solicitudes de acceso
alter table public.solicitudes_acceso enable row level security;
drop policy if exists p_sol_sel on public.solicitudes_acceso;
create policy p_sol_sel on public.solicitudes_acceso for select using (id = auth.uid() or public.es_admin());
drop policy if exists p_sol_ins on public.solicitudes_acceso;
create policy p_sol_ins on public.solicitudes_acceso for insert with check (
  id = auth.uid() and estado = 'pendiente' and lower(email) = lower(auth.jwt() ->> 'email'));
drop policy if exists p_sol_upd on public.solicitudes_acceso;
create policy p_sol_upd on public.solicitudes_acceso for update using (public.es_admin()) with check (public.es_admin());

drop policy if exists p_ajustes_sel on public.ajustes;
create policy p_ajustes_sel on public.ajustes for select using (public.es_miembro());
drop policy if exists p_ajustes_upd on public.ajustes;
create policy p_ajustes_upd on public.ajustes for update using (public.es_miembro()) with check (public.es_miembro());

-- ingresos: el detalle lo ve el dueño, o todos si el dueño eligió compartir
drop policy if exists p_ing_sel on public.ingresos;
create policy p_ing_sel on public.ingresos for select using (
  public.es_miembro() and (
    miembro_id = auth.uid()
    or exists (select 1 from public.miembros m where m.id = ingresos.miembro_id and m.compartir_ingresos)
  ));
drop policy if exists p_ing_ins on public.ingresos;
create policy p_ing_ins on public.ingresos for insert with check (public.es_miembro() and miembro_id = auth.uid());
drop policy if exists p_ing_upd on public.ingresos;
create policy p_ing_upd on public.ingresos for update using (miembro_id = auth.uid()) with check (miembro_id = auth.uid());
drop policy if exists p_ing_del on public.ingresos;
create policy p_ing_del on public.ingresos for delete using (miembro_id = auth.uid());

-- costos
drop policy if exists p_cos_sel on public.costos;
create policy p_cos_sel on public.costos for select using (public.es_miembro());
drop policy if exists p_cos_ins on public.costos;
create policy p_cos_ins on public.costos for insert with check (public.es_miembro() and creado_por = auth.uid());
drop policy if exists p_cos_upd on public.costos;
create policy p_cos_upd on public.costos for update using (public.es_miembro()) with check (public.es_miembro());

-- pagos
drop policy if exists p_pag_sel on public.pagos;
create policy p_pag_sel on public.pagos for select using (public.es_miembro());
drop policy if exists p_pag_ins on public.pagos;
create policy p_pag_ins on public.pagos for insert with check (
  public.es_miembro() and creado_por = auth.uid()
  and exists (select 1 from public.costos c where c.id = costo_id and c.estado = 'aprobado'));
drop policy if exists p_pag_del on public.pagos;
create policy p_pag_del on public.pagos for delete using (creado_por = auth.uid());

-- votos: cada uno vota por sí mismo
drop policy if exists p_vot_sel on public.votos;
create policy p_vot_sel on public.votos for select using (public.es_miembro());
drop policy if exists p_vot_ins on public.votos;
create policy p_vot_ins on public.votos for insert with check (public.es_miembro() and miembro_id = auth.uid());
drop policy if exists p_vot_del on public.votos;
create policy p_vot_del on public.votos for delete using (miembro_id = auth.uid());

-- préstamos
drop policy if exists p_pre_sel on public.prestamos;
create policy p_pre_sel on public.prestamos for select using (public.es_miembro());
drop policy if exists p_pre_ins on public.prestamos;
create policy p_pre_ins on public.prestamos for insert with check (public.es_miembro() and solicitante = auth.uid() and estado = 'pendiente');
drop policy if exists p_pre_upd on public.prestamos;
create policy p_pre_upd on public.prestamos for update using (public.es_miembro()) with check (public.es_miembro());

-- gastos hechos por otro
drop policy if exists p_ter_sel on public.gastos_terceros;
create policy p_ter_sel on public.gastos_terceros for select using (public.es_miembro());
drop policy if exists p_ter_ins on public.gastos_terceros;
create policy p_ter_ins on public.gastos_terceros for insert with check (public.es_miembro() and creado_por = auth.uid() and pagador = auth.uid());
drop policy if exists p_ter_del on public.gastos_terceros;
create policy p_ter_del on public.gastos_terceros for delete using (creado_por = auth.uid());

-- aportes a cuenta común
drop policy if exists p_apo_sel on public.aportes;
create policy p_apo_sel on public.aportes for select using (public.es_miembro());
drop policy if exists p_apo_ins on public.aportes;
create policy p_apo_ins on public.aportes for insert with check (public.es_miembro() and creado_por = auth.uid());
drop policy if exists p_apo_del on public.aportes;
create policy p_apo_del on public.aportes for delete using (creado_por = auth.uid());

-- presupuestos
drop policy if exists p_prs_all on public.presupuestos;
create policy p_prs_all on public.presupuestos for all using (public.es_miembro()) with check (public.es_miembro());

-- cartolas
drop policy if exists p_car_sel on public.cartolas;
create policy p_car_sel on public.cartolas for select using (public.es_miembro());
drop policy if exists p_car_ins on public.cartolas;
create policy p_car_ins on public.cartolas for insert with check (public.es_miembro() and creado_por = auth.uid());
drop policy if exists p_car_del on public.cartolas;
create policy p_car_del on public.cartolas for delete using (creado_por = auth.uid());

-- cierres: se crean, no se editan ni borran
drop policy if exists p_cie_sel on public.cierres;
create policy p_cie_sel on public.cierres for select using (public.es_miembro());
drop policy if exists p_cie_ins on public.cierres;
create policy p_cie_ins on public.cierres for insert with check (public.es_miembro() and cerrado_por = auth.uid());

-- historial: solo lectura e inserción propia (inmutable)
drop policy if exists p_his_sel on public.historial;
create policy p_his_sel on public.historial for select using (public.es_miembro());
drop policy if exists p_his_ins on public.historial;
create policy p_his_ins on public.historial for insert with check (public.es_miembro() and miembro_id = auth.uid());

-- Quitar permisos a usuarios anónimos
revoke all on all tables in schema public from anon;
revoke execute on all functions in schema public from anon;
grant execute on function public.ingresos_totales(text) to authenticated;

-- ---------------------------------------------------------------------
-- 6. STORAGE: bucket privado para comprobantes
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comprobantes', 'comprobantes', false, 8388608,
        array['image/jpeg','image/png','image/webp','application/pdf','text/csv'])
on conflict (id) do update set public = false, file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','application/pdf','text/csv'];

drop policy if exists p_st_sel on storage.objects;
create policy p_st_sel on storage.objects for select using (bucket_id = 'comprobantes' and public.es_miembro());
drop policy if exists p_st_ins on storage.objects;
create policy p_st_ins on storage.objects for insert with check (
  bucket_id = 'comprobantes' and public.es_miembro()
  and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------
-- 6b. LIQUIDACIONES: transferencias para cuadrar un mes cerrado
--     pendiente  -> quien paga marca "Ya transferí"  -> informada
--     informada  -> quien recibe "Confirma"         -> confirmada
--     informada  -> quien recibe "No me llegó"      -> pendiente
--     La cuenta común la representa su administrador (ajustes.admin_cuenta).
-- ---------------------------------------------------------------------
create table if not exists public.liquidaciones (
  id             uuid primary key default gen_random_uuid(),
  mes            text not null check (mes ~ '^\d{4}-\d{2}$'),
  de             text not null,      -- uuid de miembro o 'comun'
  a              text not null,
  monto          numeric(14,0) not null check (monto > 0),
  estado         text not null default 'pendiente' check (estado in ('pendiente','informada','confirmada')),
  comprobante    text,
  informada_por  uuid references public.miembros(id),
  informada_en   timestamptz,
  confirmada_por uuid references public.miembros(id),
  confirmada_en  timestamptz,
  creado         timestamptz not null default now(),
  unique (mes, de, a),
  check (de <> a)
);

-- ¿El usuario actual representa a este participante (él mismo o la cuenta común)?
create or replace function public.representa(p text)
returns boolean language sql stable security definer set search_path = public as $$
  select p = auth.uid()::text
      or (p = 'comun' and public.es_miembro() and coalesce(
            (select (data->>'admin_cuenta') from public.ajustes where id = 1), auth.uid()::text
          ) = auth.uid()::text);
$$;

create or replace function public.tg_liquidaciones()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.mes := old.mes; new.de := old.de; new.a := old.a; new.monto := old.monto; new.creado := old.creado;
  if new.estado = old.estado then
    if new.comprobante is distinct from old.comprobante and not public.representa(old.de) then
      raise exception 'Solo quien paga puede adjuntar el comprobante';
    end if;
    return new;
  end if;
  if old.estado = 'pendiente' and new.estado = 'informada' then
    if not public.representa(old.de) then raise exception 'Solo quien paga puede informar la transferencia'; end if;
    new.informada_por := auth.uid(); new.informada_en := now();
  elsif new.estado = 'confirmada' then
    if not public.representa(old.a) then raise exception 'Solo quien recibe puede confirmar'; end if;
    new.confirmada_por := auth.uid(); new.confirmada_en := now();
  elsif old.estado = 'informada' and new.estado = 'pendiente' then
    if not public.representa(old.a) then raise exception 'Solo quien recibe puede marcarla como no recibida'; end if;
    new.informada_por := null; new.informada_en := null;
  else
    raise exception 'Cambio de estado no permitido';
  end if;
  return new;
end $$;
drop trigger if exists t_liquidaciones on public.liquidaciones;
create trigger t_liquidaciones before update on public.liquidaciones
  for each row execute function public.tg_liquidaciones();

alter table public.liquidaciones enable row level security;
drop policy if exists p_liq_sel on public.liquidaciones;
create policy p_liq_sel on public.liquidaciones for select using (public.es_miembro());
drop policy if exists p_liq_ins on public.liquidaciones;
create policy p_liq_ins on public.liquidaciones for insert with check (
  public.es_miembro() and estado = 'pendiente'
  and exists (select 1 from public.cierres c where c.mes = liquidaciones.mes and c.modo = 'liquidar'));
drop policy if exists p_liq_upd on public.liquidaciones;
create policy p_liq_upd on public.liquidaciones for update
  using (public.es_miembro() and (public.representa(de) or public.representa(a)))
  with check (public.es_miembro());

-- Bitácora de recordatorios enviados (solo la usa la función programada con service_role)
create table if not exists public.recordatorios_enviados (
  id         bigint generated always as identity primary key,
  miembro_id uuid not null references public.miembros(id),
  fecha      date not null,
  detalle    jsonb,
  creado     timestamptz not null default now(),
  unique (miembro_id, fecha)
);
alter table public.recordatorios_enviados enable row level security;  -- sin políticas: nadie desde la app

revoke all on public.liquidaciones, public.recordatorios_enviados from anon;

revoke all on public.solicitudes_acceso from anon;

-- ---------------------------------------------------------------------
-- 6c. CHAT FAMILIAR (en tiempo real)
--     para = null  -> chat de toda la familia
--     para = uuid  -> mensaje privado entre dos integrantes
--     bot = true   -> aviso automático firmado por Nugget 🐾
-- ---------------------------------------------------------------------
create table if not exists public.mensajes (
  id        uuid primary key default gen_random_uuid(),
  de        uuid not null default auth.uid() references public.miembros(id),
  para      uuid references public.miembros(id),
  texto     text not null check (char_length(texto) between 1 and 1000),
  bot       boolean not null default false,
  ref_tab   text check (ref_tab in ('inicio','ingresos','costos','aprobar','balance','prestamos')),
  creado    timestamptz not null default now(),
  check (para is null or para <> de)
);
create index if not exists ix_mensajes_creado on public.mensajes(creado desc);

alter table public.mensajes enable row level security;
drop policy if exists p_msg_sel on public.mensajes;
create policy p_msg_sel on public.mensajes for select using (
  public.es_miembro() and (para is null or para = auth.uid() or de = auth.uid()));
drop policy if exists p_msg_ins on public.mensajes;
create policy p_msg_ins on public.mensajes for insert with check (
  public.es_miembro() and de = auth.uid()
  and (para is null or exists (select 1 from public.miembros m where m.id = para and m.activo)));
drop policy if exists p_msg_del on public.mensajes;
create policy p_msg_del on public.mensajes for delete using (de = auth.uid() and not bot);

-- Publicar la tabla en Supabase Realtime (mensajes instantáneos)
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'mensajes') then
    alter publication supabase_realtime add table public.mensajes;
  end if;
exception when undefined_object then null;
end $$;

-- ---------------------------------------------------------------------
-- 6d. NOTIFICACIONES PUSH: un registro por teléfono/navegador
-- ---------------------------------------------------------------------
create table if not exists public.push_subs (
  id         uuid primary key default gen_random_uuid(),
  miembro_id uuid not null default auth.uid() references public.miembros(id) on delete cascade,
  endpoint   text not null unique check (endpoint ~ '^https://'),
  p256dh     text not null,
  auth       text not null,
  prefs      jsonb not null default '{"chat": true, "avisos": true}'::jsonb,
  dispositivo text check (char_length(dispositivo) <= 120),
  creado     timestamptz not null default now()
);
alter table public.push_subs enable row level security;
drop policy if exists p_push_all on public.push_subs;
create policy p_push_all on public.push_subs for all
  using (miembro_id = auth.uid()) with check (miembro_id = auth.uid() and public.es_miembro());

-- ---------------------------------------------------------------------
-- 6e. BITÁCORA DE RECORDATORIOS (para insistir cada X horas sin duplicar)
--     Solo la usan las funciones del servidor (service key).
-- ---------------------------------------------------------------------
create table if not exists public.recordatorios_log (
  id         bigint generated always as identity primary key,
  miembro_id uuid not null references public.miembros(id) on delete cascade,
  tipo       text not null,
  detalle    jsonb,
  creado     timestamptz not null default now()
);
create index if not exists ix_reclog on public.recordatorios_log(miembro_id, tipo, creado desc);
alter table public.recordatorios_log enable row level security;  -- sin políticas: nadie desde la app

revoke all on public.mensajes, public.push_subs, public.recordatorios_log from anon;

-- ---------------------------------------------------------------------
-- 6f. INDICADORES (UF y dólar del día). Los guarda una función programada
--     una vez al día; la app los lee de aquí en vez de consultarlos al entrar.
-- ---------------------------------------------------------------------
create table if not exists public.indicadores (
  fecha      date primary key,
  uf         numeric(12,2) not null,
  usd        numeric(12,2) not null,
  fecha_uf   date,
  fecha_usd  date,
  fuente     text,
  creado     timestamptz not null default now()
);
alter table public.indicadores enable row level security;
drop policy if exists p_ind_sel on public.indicadores;
create policy p_ind_sel on public.indicadores for select using (public.es_miembro());
-- (sin políticas de escritura: solo el servidor, con la clave secreta)

-- ---------------------------------------------------------------------
-- 6g. TICKETS: propuestas de cambios y mejoras a la app
--     Cualquier integrante crea y comenta; solo el administrador cambia el
--     estado y responde. Quien lo creó puede editarlo mientras esté "nuevo".
-- ---------------------------------------------------------------------
create table if not exists public.tickets (
  id           uuid primary key default gen_random_uuid(),
  numero       bigint generated always as identity,
  creado_por   uuid not null default auth.uid() references public.miembros(id),
  tipo         text not null check (tipo in ('mejora','error','idea','pregunta')),
  titulo       text not null check (char_length(titulo) between 3 and 120),
  descripcion  text check (char_length(descripcion) <= 2000),
  captura      text,
  estado       text not null default 'nuevo'
               check (estado in ('nuevo','revisando','planificado','en_progreso','resuelto','descartado')),
  respuesta    text check (char_length(respuesta) <= 1000),
  resuelto_por uuid references public.miembros(id),
  creado       timestamptz not null default now(),
  actualizado  timestamptz not null default now()
);
create table if not exists public.ticket_comentarios (
  id         uuid primary key default gen_random_uuid(),
  ticket_id  uuid not null references public.tickets(id) on delete cascade,
  miembro_id uuid not null default auth.uid() references public.miembros(id),
  texto      text not null check (char_length(texto) between 1 and 1000),
  creado     timestamptz not null default now()
);
create table if not exists public.ticket_apoyos (
  ticket_id  uuid not null references public.tickets(id) on delete cascade,
  miembro_id uuid not null default auth.uid() references public.miembros(id),
  creado     timestamptz not null default now(),
  primary key (ticket_id, miembro_id)
);
create index if not exists ix_ticket_com on public.ticket_comentarios(ticket_id, creado);

create or replace function public.tg_tickets()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.estado := 'nuevo'; new.respuesta := null; new.resuelto_por := null;
    new.creado := now(); new.actualizado := now();
    return new;
  end if;
  new.id := old.id; new.numero := old.numero; new.creado_por := old.creado_por; new.creado := old.creado;
  if not public.es_admin() then
    -- quien lo creó solo edita el texto, y solo mientras nadie lo ha revisado
    new.estado := old.estado; new.respuesta := old.respuesta; new.resuelto_por := old.resuelto_por;
    if old.estado <> 'nuevo' and (new.titulo is distinct from old.titulo or new.descripcion is distinct from old.descripcion or new.tipo is distinct from old.tipo) then
      raise exception 'Este ticket ya está en revisión: agrega un comentario en vez de editarlo';
    end if;
  elsif new.estado in ('resuelto','descartado') and old.estado not in ('resuelto','descartado') then
    new.resuelto_por := auth.uid();
  end if;
  new.actualizado := now();
  return new;
end $$;
drop trigger if exists t_tickets on public.tickets;
create trigger t_tickets before insert or update on public.tickets
  for each row execute function public.tg_tickets();

alter table public.tickets enable row level security;
alter table public.ticket_comentarios enable row level security;
alter table public.ticket_apoyos enable row level security;
drop policy if exists p_tk_sel on public.tickets;
create policy p_tk_sel on public.tickets for select using (public.es_miembro());
drop policy if exists p_tk_ins on public.tickets;
create policy p_tk_ins on public.tickets for insert with check (public.es_miembro() and creado_por = auth.uid());
drop policy if exists p_tk_upd on public.tickets;
create policy p_tk_upd on public.tickets for update
  using (public.es_miembro() and (public.es_admin() or creado_por = auth.uid())) with check (public.es_miembro());
drop policy if exists p_tk_del on public.tickets;
create policy p_tk_del on public.tickets for delete using (public.es_admin());
drop policy if exists p_tkc_sel on public.ticket_comentarios;
create policy p_tkc_sel on public.ticket_comentarios for select using (public.es_miembro());
drop policy if exists p_tkc_ins on public.ticket_comentarios;
create policy p_tkc_ins on public.ticket_comentarios for insert with check (public.es_miembro() and miembro_id = auth.uid());
drop policy if exists p_tkc_del on public.ticket_comentarios;
create policy p_tkc_del on public.ticket_comentarios for delete using (miembro_id = auth.uid());
drop policy if exists p_tka_sel on public.ticket_apoyos;
create policy p_tka_sel on public.ticket_apoyos for select using (public.es_miembro());
drop policy if exists p_tka_ins on public.ticket_apoyos;
create policy p_tka_ins on public.ticket_apoyos for insert with check (public.es_miembro() and miembro_id = auth.uid());
drop policy if exists p_tka_del on public.ticket_apoyos;
create policy p_tka_del on public.ticket_apoyos for delete using (miembro_id = auth.uid());

revoke all on public.indicadores, public.tickets, public.ticket_comentarios, public.ticket_apoyos from anon;

-- =====================================================================
-- 7. PRIMER ADMINISTRADOR (se ejecuta UNA sola vez, en otra query)
--    1) Crea tu usuario en Authentication > Users > "Add user"
--       (o regístrate desde la app con "Solicitar acceso").
--    2) Ejecuta esto con tu correo. Los demás integrantes se registran
--       desde el enlace de la app y tú los apruebas dentro de la app.
-- =====================================================================
-- insert into public.miembros (id, nombre, email, color, rol)
-- select id, 'Juan', email, 2, 'admin' from auth.users where email = 'jjqestevez@ourland.cl'
-- on conflict (id) do update set rol = 'admin', activo = true;
