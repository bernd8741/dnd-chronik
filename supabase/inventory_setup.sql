-- D&D Die Chronik der vier Gefährten | gemeinsames Inventar | Supabase
-- Die App benötigt KEINE Benutzerkonten. Zugang nur über einen privaten Gruppen-Einladungslink.
-- WICHTIG: Dieses SQL enthält KEINEN Gruppenschlüssel. Er wird einmalig bei Einrichtung erzeugt.
-- Die öffentlichen DB-Rollen erhalten KEINE direkten Tabellenrechte.
-- Einzelne Plus-/Minus-Aktionen laufen als atomare SQL-Transaktionen.

create schema if not exists chronik_private;
create extension if not exists pgcrypto with schema extensions;

create table if not exists chronik_private.settings (
  singleton boolean primary key default true check (singleton),
  key_sha256 text,
  initial_equipment_imported boolean not null default false
);
insert into chronik_private.settings(singleton) values(true) on conflict do nothing;

create table if not exists chronik_private.wallets (
  scope text primary key check(scope in ('murtagh','gamakichi','heela','asphodel','group')),
  cp integer not null default 0 check(cp between 0 and 99999999),
  sp integer not null default 0 check(sp between 0 and 99999999),
  ep integer not null default 0 check(ep between 0 and 99999999),
  gp integer not null default 0 check(gp between 0 and 99999999),
  pp integer not null default 0 check(pp between 0 and 99999999),
  updated_at timestamptz not null default now()
);
insert into chronik_private.wallets(scope,cp,sp,ep,gp,pp) values
  ('murtagh',0,0,0,54,0),
  ('gamakichi',0,0,0,50,0),
  ('heela',0,0,0,4,1),
  ('asphodel',0,0,0,8,0),
  ('group',0,0,0,0,0)
on conflict (scope) do nothing;

create table if not exists chronik_private.items (
  id uuid primary key default gen_random_uuid(),
  scope text not null check(scope in ('murtagh','gamakichi','heela','asphodel','group')),
  name text not null check(length(btrim(name)) between 1 and 120),
  quantity integer not null check(quantity between 0 and 99999999),
  category text not null default 'Ausrüstung' check(length(category) between 1 and 60),
  note text not null default '' check(length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists chronik_items_scope_idx on chronik_private.items(scope,lower(name));

create table if not exists chronik_private.change_log (
  id bigint generated always as identity primary key,
  happened_at timestamptz not null default now(),
  action text not null,
  scope text not null,
  detail jsonb not null default '{}'::jsonb
);
create index if not exists chronik_changes_recent_idx on chronik_private.change_log(id desc);

-- Bestätigte STARTAUSRÜSTUNG aus den vier Charakterbögen,
-- keine behaupteten neuen Funde aus den Spielsitzungen.
-- Die Import-Flag verhindert, dass Migrationen entfernte Gegenstände wieder hinzufügen.
do $seed$
begin
  if not (select initial_equipment_imported from chronik_private.settings where singleton = true for update) then
    insert into chronik_private.items(scope,name,quantity,category) values
      ('murtagh','Sichel',1,'Waffen'),('murtagh','Lederrüstung',1,'Rüstung'),
      ('murtagh','Schild',1,'Rüstung'),('murtagh','Eibenstab (Druidenfokus)',1,'Ausrüstung'),
      ('murtagh','Rucksack',1,'Ausrüstung'),('murtagh','Schlafsack',1,'Ausrüstung'),
      ('murtagh','Öl',2,'Verbrauch'),('murtagh','Rationen',10,'Verbrauch'),
      ('murtagh','Seil',1,'Ausrüstung'),('murtagh','Zunderkästchen',1,'Ausrüstung'),
      ('murtagh','Fackeln',10,'Verbrauch'),('murtagh','Wasserschlauch',1,'Ausrüstung'),
      ('murtagh','Kräuterkundewerkzeug',1,'Werkzeuge'),('murtagh','Heilerausrüstung',1,'Werkzeuge'),
      ('murtagh','Honig',1,'Ausrüstung'),('murtagh','Kleiner Tierkäfig',1,'Ausrüstung'),
      ('gamakichi','Dolche',2,'Waffen'),('gamakichi','Arkaner Fokus (Zauberstab)',1,'Ausrüstung'),
      ('gamakichi','Zauberbuch',1,'Ausrüstung'),('gamakichi','Robe',1,'Rüstung'),
      ('gamakichi','Rucksack',1,'Ausrüstung'),('gamakichi','Buch',1,'Ausrüstung'),
      ('gamakichi','Tintenflasche',1,'Ausrüstung'),('gamakichi','Feder',1,'Ausrüstung'),
      ('gamakichi','Pergamentblätter',10,'Ausrüstung'),('gamakichi','Tasche mit Sand',1,'Ausrüstung'),
      ('gamakichi','Kleines Messer',1,'Ausrüstung'),('gamakichi','Schlafsack',1,'Ausrüstung'),
      ('gamakichi','Rationen',5,'Verbrauch'),('gamakichi','Wasserschlauch',1,'Ausrüstung'),
      ('heela','Zweihandaxt',1,'Waffen'),('heela','Handäxte',4,'Waffen'),
      ('heela','Sichel',1,'Waffen'),('heela','Langschwert',1,'Waffen'),
      ('heela','Pike',1,'Waffen'),('heela','Schild',1,'Rüstung'),
      ('heela','Zimmermannswerkzeug',1,'Werkzeuge'),('heela','Kochutensilien',1,'Werkzeuge'),
      ('heela','Rucksack',1,'Ausrüstung'),('heela','Schlafsack',1,'Ausrüstung'),
      ('heela','Öl',2,'Verbrauch'),('heela','Rationen',10,'Verbrauch'),
      ('heela','Seil',1,'Ausrüstung'),('heela','Feuerzeug',1,'Ausrüstung'),
      ('heela','Fackeln',10,'Verbrauch'),('heela','Wasserschlauch',1,'Ausrüstung'),
      ('heela','Heilerausrüstung',1,'Werkzeuge'),('heela','Eisentopf',1,'Ausrüstung'),
      ('heela','Schaufel',1,'Ausrüstung'),('heela','Reisekleidung',1,'Ausrüstung'),
      ('heela','Augapfel (Trophäe)',1,'Sonstiges'),
      ('heela','Buch der okkulten Weisheit',1,'Ausrüstung'),
      ('heela','Bluthundfell',1,'Ausrüstung'),('heela','Achatpulver',1,'Ausrüstung'),
      ('asphodel','Lederrüstung',1,'Rüstung'),('asphodel','Dolche',2,'Waffen'),
      ('asphodel','Kurzbogen',1,'Waffen'),('asphodel','Kurzschwert',1,'Waffen'),
      ('asphodel','Rucksack',1,'Ausrüstung'),('asphodel','Köcher',1,'Ausrüstung'),
      ('asphodel','Diebeswerkzeug',1,'Werkzeuge'),('asphodel','Pfeile',20,'Verbrauch'),
      ('asphodel','Öl',7,'Verbrauch'),('asphodel','Kugellager-Kugeln',1000,'Ausrüstung'),
      ('asphodel','Rationen',5,'Verbrauch'),('asphodel','Seil',1,'Ausrüstung'),
      ('asphodel','Glocke',1,'Ausrüstung'),('asphodel','Zunderkästchen',1,'Ausrüstung'),
      ('asphodel','Wasserschlauch',1,'Ausrüstung'),('asphodel','Abdeckbare Laterne',1,'Ausrüstung'),
      ('asphodel','Kerzen',10,'Verbrauch'),('asphodel','Brechstange',1,'Ausrüstung');
    update chronik_private.settings set initial_equipment_imported=true where singleton=true;
  end if;
end
$seed$;

create or replace function chronik_private.assert_key(p_key text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if length(coalesce(p_key,'')) < 32 or not exists (
    select 1 from chronik_private.settings
    where singleton=true and key_sha256 is not null
      and key_sha256=encode(extensions.digest(p_key,'sha256'),'hex')
  ) then
    raise exception 'Gruppenlink fehlt oder ist ungültig' using errcode = '28000';
  end if;
end; $$;

create or replace function public.chronik_get_state(p_key text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
begin
  perform chronik_private.assert_key(p_key);
  return jsonb_build_object(
    'wallets',coalesce((select jsonb_agg(jsonb_build_object(
      'scope',scope,'cp',cp,'sp',sp,'ep',ep,'gp',gp,'pp',pp
    ) order by scope) from chronik_private.wallets),'[]'::jsonb),
    'items',coalesce((select jsonb_agg(jsonb_build_object(
      'id',id,'scope',scope,'name',name,'quantity',quantity,'category',category,'note',note
    ) order by lower(name),id) from chronik_private.items),'[]'::jsonb),
    'revision',coalesce((select max(id) from chronik_private.change_log),0),
    'updated_at',now()
  );
end; $$;

create or replace function public.chronik_adjust_coin(
  p_key text,p_scope text,p_coin text,p_delta integer
) returns jsonb language plpgsql security definer set search_path = ''
as $$
begin
  perform chronik_private.assert_key(p_key);
  if p_coin not in ('cp','sp','ep','gp','pp') or p_delta is null or p_delta not between -10000 and 10000 or p_delta=0 then
    raise exception 'Ungültige Münzänderung';
  end if;
  update chronik_private.wallets
    set cp=cp+(case when p_coin='cp' then p_delta else 0 end),
        sp=sp+(case when p_coin='sp' then p_delta else 0 end),
        ep=ep+(case when p_coin='ep' then p_delta else 0 end),
        gp=gp+(case when p_coin='gp' then p_delta else 0 end),
        pp=pp+(case when p_coin='pp' then p_delta else 0 end),
        updated_at=now()
    where scope=p_scope
      and (case p_coin when 'cp' then cp when 'sp' then sp when 'ep' then ep when 'gp' then gp else pp end)+p_delta between 0 and 99999999;
  if not found then raise exception 'Münzbestand kann nicht unter 0 fallen oder überschritten werden'; end if;
  insert into chronik_private.change_log(action,scope,detail)
    values('coin',p_scope,jsonb_build_object('coin',p_coin,'delta',p_delta));
  return public.chronik_get_state(p_key);
end; $$;

create or replace function public.chronik_adjust_item(
  p_key text,p_id uuid,p_delta integer
) returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_scope text;
begin
  perform chronik_private.assert_key(p_key);
  if p_delta is null or p_delta not between -10000 and 10000 or p_delta=0 then raise exception 'Ungültige Mengenänderung'; end if;
  update chronik_private.items
    set quantity=quantity+p_delta,updated_at=now()
    where id=p_id and quantity+p_delta between 0 and 99999999
    returning scope into v_scope;
  if not found then raise exception 'Gegenstand nicht gefunden oder Menge ungültig'; end if;
  insert into chronik_private.change_log(action,scope,detail)
    values('item',v_scope,jsonb_build_object('id',p_id,'delta',p_delta));
  return public.chronik_get_state(p_key);
end; $$;

create or replace function public.chronik_add_item(
  p_key text,p_scope text,p_name text,p_quantity integer,p_category text default 'Ausrüstung',p_note text default ''
) returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_id uuid;
begin
  perform chronik_private.assert_key(p_key);
  if p_scope not in ('murtagh','gamakichi','heela','asphodel','group')
    or length(btrim(coalesce(p_name,''))) not between 1 and 120
    or p_quantity is null or p_quantity not between 1 and 99999999
    or length(coalesce(p_category,'')) not between 1 and 60
    or length(coalesce(p_note,'')) > 500 then
    raise exception 'Ungültige Gegenstandsdaten';
  end if;
  insert into chronik_private.items(scope,name,quantity,category,note)
    values(p_scope,btrim(p_name),p_quantity,p_category,coalesce(p_note,''))
    returning id into v_id;
  insert into chronik_private.change_log(action,scope,detail)
    values('add',p_scope,jsonb_build_object('id',v_id,'name',p_name,'quantity',p_quantity));
  return public.chronik_get_state(p_key);
end; $$;

create or replace function public.chronik_remove_item(p_key text,p_id uuid)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_deleted chronik_private.items%rowtype;
begin
  perform chronik_private.assert_key(p_key);
  delete from chronik_private.items where id=p_id returning * into v_deleted;
  if not found then raise exception 'Gegenstand nicht gefunden'; end if;
  insert into chronik_private.change_log(action,scope,detail)
    values('remove',v_deleted.scope,jsonb_build_object('id',v_deleted.id,'name',v_deleted.name,'quantity',v_deleted.quantity));
  return public.chronik_get_state(p_key);
end; $$;

-- Privacy: browser may only call five server functions with a valid group code.
revoke all on schema chronik_private from public, anon, authenticated;
revoke all on all tables in schema chronik_private from public, anon, authenticated;
revoke all on function chronik_private.assert_key(text) from public,anon,authenticated;
revoke all on function public.chronik_get_state(text) from public;
revoke all on function public.chronik_adjust_coin(text,text,text,integer) from public;
revoke all on function public.chronik_adjust_item(text,uuid,integer) from public;
revoke all on function public.chronik_add_item(text,text,text,integer,text,text) from public;
revoke all on function public.chronik_remove_item(text,uuid) from public;
grant execute on function public.chronik_get_state(text) to anon,authenticated;
grant execute on function public.chronik_adjust_coin(text,text,text,integer) to anon,authenticated;
grant execute on function public.chronik_adjust_item(text,uuid,integer) to anon,authenticated;
grant execute on function public.chronik_add_item(text,text,text,integer,text,text) to anon,authenticated;
grant execute on function public.chronik_remove_item(text,uuid) to anon,authenticated;

-- EINMALIGE AKTIVIERUNG NACH EINRICHTUNG DES SUPABASE-PROJEKTS:
-- Das folgende Statement erst im SQL-Editor / verbundenen Supabase-Tool ausführen.
-- Den ausgegebenen Code niemals in GitHub oder die öffentliche JS-Konfiguration schreiben.
--
-- WITH secret AS MATERIALIZED (SELECT encode(extensions.gen_random_bytes(24),'hex') AS k),
-- updated AS (
--   UPDATE chronik_private.settings SET key_sha256=(
--     SELECT encode(extensions.digest(k,'sha256'),'hex') FROM secret
--   ) WHERE singleton=true RETURNING singleton
-- )
-- SELECT (SELECT k FROM secret) AS privater_gruppencode FROM updated;
--
-- Einladungslink: https://bernd8741.github.io/dnd-chronik/#gruppe=<privater_gruppencode>
-- Der Code wird in der App nur lokal gespeichert; er wird nie im Website-Repository veröffentlicht.
