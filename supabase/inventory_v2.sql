
-- Chroniken inventar v2 – extension to already deployed v1; compatible, additive migration.
alter table chronik_private.settings add column if not exists dm_key_sha256 text;
alter table chronik_private.items add column if not exists icon text not null default '🎒';
alter table chronik_private.items add column if not exists is_quest boolean not null default false;
alter table chronik_private.items add column if not exists carried_by text;
alter table chronik_private.items add constraint chronik_carrier_valid
  check (carried_by is null or carried_by in ('murtagh','gamakichi','heela','asphodel')) not valid;
alter table chronik_private.items validate constraint chronik_carrier_valid;

create table if not exists chronik_private.categories (
  name text primary key check(length(btrim(name)) between 1 and 60),
  icon text not null default '🎒' check(length(icon) between 1 and 40)
);
insert into chronik_private.categories(name,icon) values
 ('Standardausrüstung','🎒'),('Waffen','⚔️'),('Rüstung','🛡️'),('Proviant','🍖'),
 ('Verbrauchsmaterial','🧪'),('Wertgegenstände','💎'),('Questgegenstände','📜'),
 ('Magische Gegenstände','✨'),('Werkzeuge','🛠️'),('Sonstiges','📦'),
 ('Ausrüstung','🎒'),('Verbrauch','🧪'),('Startausrüstung','🎒')
 on conflict(name) do nothing;

-- Confirmed Chapter I: blue, slightly foul-smelling dragon scale; group property, carried by Gamakichi.
insert into chronik_private.items(scope,name,quantity,category,note,icon,is_quest,carried_by)
select 'group','Rätselhafte Drachenschuppe',1,'Questgegenstände',
       'Blaue, leicht faulige Schuppe drakonischen Ursprungs; nach dem Kutschenüberfall gefunden (Kapitel I).',
       '🐉',true,'gamakichi'
where not exists(select 1 from chronik_private.items where name='Rätselhafte Drachenschuppe' and scope='group');

create table if not exists chronik_private.merchants (
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(btrim(name)) between 1 and 100),
 description text not null default '' check(length(description)<=500),
 portrait_url text not null default '' check(length(portrait_url)<=1000),
 enabled boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists chronik_private.offers (
 id uuid primary key default gen_random_uuid(),
 merchant_id uuid not null references chronik_private.merchants(id) on delete cascade,
 name text not null check(length(btrim(name)) between 1 and 120),
 category text not null default 'Standardausrüstung',
 icon text not null default '🎒',
 description text not null default '' check(length(description)<=500),
 price_cp integer not null check(price_cp between 0 and 99999999),
 stock integer not null default 1 check(stock between 0 and 99999999),
 created_at timestamptz not null default now()
);
create index if not exists chronik_offers_merchant on chronik_private.offers(merchant_id);
alter table chronik_private.merchants enable row level security;
alter table chronik_private.offers enable row level security;
alter table chronik_private.categories enable row level security;
alter table chronik_private.items enable row level security;
alter table chronik_private.wallets enable row level security;
alter table chronik_private.settings enable row level security;
alter table chronik_private.change_log enable row level security;
revoke all on all tables in schema chronik_private from public, anon, authenticated;

create or replace function chronik_private.assert_dm_key(p_key text)
returns void language plpgsql security definer set search_path=''
as $$
begin
  if length(coalesce(p_key,'')) < 32 or not exists (
    select 1 from chronik_private.settings where singleton
    and dm_key_sha256 is not null
    and dm_key_sha256=encode(extensions.digest(p_key,'sha256'),'hex')
  ) then raise exception 'Ungültiger Dungeon-Master-Code' using errcode='28000'; end if;
end; $$;
revoke all on function chronik_private.assert_dm_key(text) from public,anon,authenticated;

create or replace function public.chronik_get_state(p_key text)
returns jsonb language plpgsql security definer set search_path=''
as $$
begin
  perform chronik_private.assert_key(p_key);
  return jsonb_build_object(
   'wallets',coalesce((select jsonb_agg(jsonb_build_object(
      'scope',scope,'cp',cp,'sp',sp,'ep',ep,'gp',gp,'pp',pp
   ) order by scope) from chronik_private.wallets),'[]'::jsonb),
   'items',coalesce((select jsonb_agg(jsonb_build_object(
      'id',id,'scope',scope,'name',name,'quantity',quantity,'category',category,
      'note',note,'icon',icon,'is_quest',is_quest,'carried_by',carried_by
   ) order by lower(name),id) from chronik_private.items),'[]'::jsonb),
   'categories',coalesce((select jsonb_agg(jsonb_build_object('name',name,'icon',icon) order by name)
                       from chronik_private.categories),'[]'::jsonb),
   'revision',coalesce((select max(id) from chronik_private.change_log),0),
   'updated_at',now()
  );
end; $$;

create or replace function public.chronik_get_market(p_key text)
returns jsonb language plpgsql security definer set search_path=''
as $$
begin
 perform chronik_private.assert_key(p_key);
 return jsonb_build_object(
  'merchants',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,
   'description',description,'portrait_url',portrait_url,'enabled',enabled) order by name)
   from chronik_private.merchants where enabled),'[]'::jsonb),
  'offers',coalesce((select jsonb_agg(jsonb_build_object('id',o.id,'merchant_id',o.merchant_id,
   'name',o.name,'category',o.category,'icon',o.icon,'description',o.description,
   'price_cp',o.price_cp,'stock',o.stock) order by o.name)
   from chronik_private.offers o join chronik_private.merchants m on m.id=o.merchant_id
   where m.enabled),'[]'::jsonb),
  'revision',coalesce((select max(id) from chronik_private.change_log),0)
 );
end; $$;

-- Existing group operations stay atomic; items now support icons and categories.
create or replace function public.chronik_add_item(
 p_key text,p_scope text,p_name text,p_quantity integer,
 p_category text default 'Standardausrüstung',p_note text default '',
 p_icon text default '🎒',p_is_quest boolean default false,p_carried_by text default null)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_id uuid;
begin
 perform chronik_private.assert_key(p_key);
 if p_scope not in ('murtagh','gamakichi','heela','asphodel','group')
    or length(btrim(coalesce(p_name,''))) not between 1 and 120
    or p_quantity is null or p_quantity not between 1 and 99999999
    or length(btrim(coalesce(p_category,''))) not between 1 and 60
    or length(coalesce(p_icon,'')) not between 1 and 40
    or length(coalesce(p_note,''))>500
    or (p_carried_by is not null and p_carried_by not in ('murtagh','gamakichi','heela','asphodel'))
    then raise exception 'Ungültige Gegenstandsdaten'; end if;
 insert into chronik_private.items(scope,name,quantity,category,note,icon,is_quest,carried_by)
 values(p_scope,btrim(p_name),p_quantity,btrim(p_category),coalesce(p_note,''),p_icon,
    coalesce(p_is_quest,false),p_carried_by) returning id into v_id;
 insert into chronik_private.change_log(action,scope,detail)
 values('add',p_scope,jsonb_build_object('id',v_id,'name',p_name,'quantity',p_quantity));
 return public.chronik_get_state(p_key);
end; $$;
-- Remove overload from v1, no longer used: clients will now pass 9 arguments.
drop function if exists public.chronik_add_item(text,text,text,integer,text,text);

create or replace function public.chronik_update_item(
 p_key text,p_id uuid,p_name text,p_category text,p_icon text,p_note text,p_is_quest boolean,p_carried_by text)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_scope text;
begin
 perform chronik_private.assert_key(p_key);
 if length(btrim(coalesce(p_name,''))) not between 1 and 120
 or length(btrim(coalesce(p_category,''))) not between 1 and 60
 or length(coalesce(p_icon,'')) not between 1 and 40
 or length(coalesce(p_note,'')) > 500
 or (p_carried_by is not null and p_carried_by not in('murtagh','gamakichi','heela','asphodel'))
 then raise exception 'Ungültige Gegenstandsdaten'; end if;
 update chronik_private.items
 set name=btrim(p_name),category=btrim(p_category),icon=p_icon,note=coalesce(p_note,''),
     is_quest=coalesce(p_is_quest,false),carried_by=p_carried_by,updated_at=now()
 where id=p_id returning scope into v_scope;
 if not found then raise exception 'Gegenstand nicht gefunden'; end if;
 insert into chronik_private.change_log(action,scope,detail)
 values('edit',v_scope,jsonb_build_object('id',p_id,'name',p_name));
 return public.chronik_get_state(p_key);
end; $$;

create or replace function public.chronik_add_category(p_key text,p_name text,p_icon text default '🎒')
returns jsonb language plpgsql security definer set search_path=''
as $$
begin
 perform chronik_private.assert_key(p_key);
 if length(btrim(coalesce(p_name,''))) not between 1 and 60
 or length(coalesce(p_icon,'')) not between 1 and 40 then
   raise exception 'Ungültige Kategorie'; end if;
 insert into chronik_private.categories(name,icon) values(btrim(p_name),p_icon)
 on conflict (name) do update set icon=excluded.icon;
 insert into chronik_private.change_log(action,scope,detail)
 values('category','group',jsonb_build_object('name',p_name,'icon',p_icon));
 return public.chronik_get_state(p_key);
end; $$;

-- Quest items cannot be accidentally removed by one tap; first unmark explicitly.
create or replace function public.chronik_remove_item(p_key text,p_id uuid)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_deleted chronik_private.items%rowtype;
begin
 perform chronik_private.assert_key(p_key);
 delete from chronik_private.items where id=p_id and not is_quest returning * into v_deleted;
 if not found then raise exception 'Gegenstand nicht gefunden oder Questgegenstand gesperrt'; end if;
 insert into chronik_private.change_log(action,scope,detail)
 values('remove',v_deleted.scope,jsonb_build_object('id',v_deleted.id,'name',v_deleted.name,'quantity',v_deleted.quantity));
 return public.chronik_get_state(p_key);
end; $$;

-- Atomic denomination exchange between denominations of same integer value.
create or replace function public.chronik_exchange_coin(
 p_key text,p_scope text,p_from text,p_to text,p_amount integer)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_from int;v_to int;v_get bigint;
begin
 perform chronik_private.assert_key(p_key);
 if p_from not in ('cp','sp','ep','gp','pp') or p_to not in ('cp','sp','ep','gp','pp')
 or p_from=p_to or p_amount is null or p_amount not between 1 and 1000000
 then raise exception 'Ungültiger Münzwechsel'; end if;
 v_from:=case p_from when 'cp' then 1 when 'sp' then 10 when 'ep' then 50 when 'gp' then 100 else 1000 end;
 v_to:=case p_to when 'cp' then 1 when 'sp' then 10 when 'ep' then 50 when 'gp' then 100 else 1000 end;
 if (p_amount::bigint*v_from)%v_to<>0 then raise exception 'Münzen lassen sich so nicht ganzzahlig wechseln'; end if;
 v_get:=p_amount::bigint*v_from/v_to;
 update chronik_private.wallets set
   cp=cp-(case when p_from='cp' then p_amount else 0 end)+(case when p_to='cp' then v_get else 0 end),
   sp=sp-(case when p_from='sp' then p_amount else 0 end)+(case when p_to='sp' then v_get else 0 end),
   ep=ep-(case when p_from='ep' then p_amount else 0 end)+(case when p_to='ep' then v_get else 0 end),
   gp=gp-(case when p_from='gp' then p_amount else 0 end)+(case when p_to='gp' then v_get else 0 end),
   pp=pp-(case when p_from='pp' then p_amount else 0 end)+(case when p_to='pp' then v_get else 0 end),
   updated_at=now()
 where scope=p_scope and
       (case p_from when 'cp' then cp when 'sp' then sp when 'ep' then ep when 'gp' then gp else pp end)>=p_amount;
 if not found then raise exception 'Nicht genügend Münzen zum Wechseln'; end if;
 insert into chronik_private.change_log(action,scope,detail)
 values('exchange',p_scope,jsonb_build_object('from',p_from,'to',p_to,'given',p_amount,'received',v_get));
 return public.chronik_get_state(p_key);
end; $$;

create or replace function public.chronik_transfer_item(
 p_key text,p_id uuid,p_destination text,p_quantity integer)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_item chronik_private.items%rowtype;v_match uuid;
begin
 perform chronik_private.assert_key(p_key);
 if p_destination not in ('group','murtagh','gamakichi','heela','asphodel')
 or p_quantity is null or p_quantity<1 then raise exception 'Ungültiges Ziel'; end if;
 select * into v_item from chronik_private.items where id=p_id for update;
 if not found or v_item.scope=p_destination or v_item.quantity<p_quantity
 then raise exception 'Nicht genug Gegenstände oder Ziel identisch'; end if;
 if v_item.is_quest then raise exception 'Questgegenstände können nicht versehentlich übertragen werden'; end if;
 update chronik_private.items set quantity=quantity-p_quantity,updated_at=now() where id=p_id;
 select id into v_match from chronik_private.items
 where scope=p_destination and name=v_item.name and category=v_item.category
 and note=v_item.note and icon=v_item.icon and not is_quest limit 1 for update;
 if v_match is not null then
 update chronik_private.items set quantity=quantity+p_quantity,updated_at=now() where id=v_match;
 else
 insert into chronik_private.items(scope,name,quantity,category,note,icon,is_quest)
 values(p_destination,v_item.name,p_quantity,v_item.category,v_item.note,v_item.icon,false);
 end if;
 insert into chronik_private.change_log(action,scope,detail)
 values('transfer',v_item.scope,jsonb_build_object('id',p_id,'to',p_destination,'quantity',p_quantity));
 return public.chronik_get_state(p_key);
end; $$;

-- DM-only merchant setup: completely separate secret from group view/edit code.
create or replace function public.chronik_get_admin_market(p_dm_key text)
returns jsonb language plpgsql security definer set search_path=''
as $$
begin
 perform chronik_private.assert_dm_key(p_dm_key);
 return jsonb_build_object(
  'merchants',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,
   'description',description,'portrait_url',portrait_url,'enabled',enabled) order by name)
   from chronik_private.merchants),'[]'::jsonb),
  'offers',coalesce((select jsonb_agg(jsonb_build_object('id',id,'merchant_id',merchant_id,
   'name',name,'category',category,'icon',icon,'description',description,
   'price_cp',price_cp,'stock',stock) order by name)
   from chronik_private.offers),'[]'::jsonb)
 );
end; $$;

create or replace function public.chronik_admin_merchant(
 p_dm_key text,p_action text,p_id uuid default null,p_name text default null,
 p_description text default '',p_portrait_url text default '',p_enabled boolean default true)
returns jsonb language plpgsql security definer set search_path=''
as $$
begin
 perform chronik_private.assert_dm_key(p_dm_key);
 if p_action='delete' then
   delete from chronik_private.merchants where id=p_id;
   if not found then raise exception 'Händler nicht gefunden'; end if;
 elsif p_action in ('add','edit') then
   if length(btrim(coalesce(p_name,''))) not between 1 and 100
   or length(coalesce(p_description,''))>500 or length(coalesce(p_portrait_url,''))>1000
   or (coalesce(p_portrait_url,'')<>'' and p_portrait_url !~ '^https://')
   then raise exception 'Ungültige Händlerdaten'; end if;
   if p_action='add' then
    insert into chronik_private.merchants(name,description,portrait_url,enabled)
    values(btrim(p_name),coalesce(p_description,''),coalesce(p_portrait_url,''),coalesce(p_enabled,true));
   else
    update chronik_private.merchants set name=btrim(p_name),description=coalesce(p_description,''),
      portrait_url=coalesce(p_portrait_url,''),enabled=coalesce(p_enabled,true) where id=p_id;
    if not found then raise exception 'Händler nicht gefunden'; end if;
   end if;
 else raise exception 'Unbekannte Aktion'; end if;
 insert into chronik_private.change_log(action,scope,detail)
 values('dm_merchant','group',jsonb_build_object('action',p_action,'id',p_id,'name',p_name));
 return public.chronik_get_admin_market(p_dm_key);
end; $$;

create or replace function public.chronik_admin_offer(
 p_dm_key text,p_action text,p_id uuid default null,p_merchant_id uuid default null,
 p_name text default null,p_category text default 'Standardausrüstung',
 p_icon text default '🎒',p_description text default '',
 p_price_cp integer default 0,p_stock integer default 1)
returns jsonb language plpgsql security definer set search_path=''
as $$
begin
 perform chronik_private.assert_dm_key(p_dm_key);
 if p_action='delete' then
  delete from chronik_private.offers where id=p_id;
  if not found then raise exception 'Ware nicht gefunden'; end if;
 elsif p_action in ('add','edit') then
  if length(btrim(coalesce(p_name,''))) not between 1 and 120
  or length(btrim(coalesce(p_category,''))) not between 1 and 60
  or length(coalesce(p_description,''))>500 or length(coalesce(p_icon,'')) not between 1 and 40
  or p_price_cp is null or p_price_cp not between 0 and 99999999
  or p_stock is null or p_stock not between 0 and 99999999 then
   raise exception 'Ungültige Warendaten'; end if;
  if p_action='add' then
   insert into chronik_private.offers(merchant_id,name,category,icon,description,price_cp,stock)
   values(p_merchant_id,btrim(p_name),p_category,p_icon,coalesce(p_description,''),p_price_cp,p_stock);
  else
   update chronik_private.offers set merchant_id=p_merchant_id,name=btrim(p_name),
     category=p_category,icon=p_icon,description=coalesce(p_description,''),
     price_cp=p_price_cp,stock=p_stock where id=p_id;
   if not found then raise exception 'Ware nicht gefunden'; end if;
  end if;
 else raise exception 'Unbekannte Aktion'; end if;
 insert into chronik_private.change_log(action,scope,detail)
 values('dm_offer','group',jsonb_build_object('action',p_action,'id',p_id,'name',p_name));
 return public.chronik_get_admin_market(p_dm_key);
end; $$;

-- Purchase with greedy valid coin change from total copper value. Inventory and stock in same transaction.
create or replace function public.chronik_buy_item(
 p_key text,p_scope text,p_offer_id uuid,p_quantity integer default 1)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_offer chronik_private.offers%rowtype;
 v_wallet chronik_private.wallets%rowtype;
 v_total bigint;v_need bigint;v_charge bigint;v_change bigint;v_item uuid;
 v_pp int;v_gp int;v_ep int;v_sp int;v_cp int;v_take int;
begin
 perform chronik_private.assert_key(p_key);
 if p_scope not in ('group','murtagh','gamakichi','heela','asphodel')
 or p_quantity is null or p_quantity not between 1 and 1000 then raise exception 'Ungültiger Einkauf'; end if;
 select o.* into v_offer from chronik_private.offers o
 join chronik_private.merchants m on o.merchant_id=m.id
 where o.id=p_offer_id and m.enabled for update of o;
 if not found then raise exception 'Ware nicht verfügbar'; end if;
 if v_offer.stock<p_quantity then raise exception 'Nicht genügend Vorrat'; end if;
 select * into v_wallet from chronik_private.wallets where scope=p_scope for update;
 if not found then raise exception 'Geldbeutel nicht gefunden'; end if;
 v_total=v_wallet.pp::bigint*1000+v_wallet.gp::bigint*100+v_wallet.ep::bigint*50+v_wallet.sp::bigint*10+v_wallet.cp;
 v_charge=v_offer.price_cp::bigint*p_quantity;
 if v_total<v_charge then raise exception 'Nicht genügend Münzen'; end if;
 -- Prefer paying with the smallest available coins, preserving all other denominations.
 -- Only the coins involved in the purchase are changed; change is returned in GP/SP/CP,
 -- never silently converting the entire wallet to platinum.
 v_pp=v_wallet.pp;v_gp=v_wallet.gp;v_ep=v_wallet.ep;v_sp=v_wallet.sp;v_cp=v_wallet.cp;
 v_need=v_charge;
 v_take=least(v_cp::bigint,greatest(v_need,0))::int; v_cp=v_cp-v_take;v_need=v_need-v_take;
 v_take=least(v_sp::bigint,(greatest(v_need,0)+9)/10)::int;v_sp=v_sp-v_take;v_need=v_need-v_take::bigint*10;
 v_take=least(v_ep::bigint,(greatest(v_need,0)+49)/50)::int;v_ep=v_ep-v_take;v_need=v_need-v_take::bigint*50;
 v_take=least(v_gp::bigint,(greatest(v_need,0)+99)/100)::int;v_gp=v_gp-v_take;v_need=v_need-v_take::bigint*100;
 v_take=least(v_pp::bigint,(greatest(v_need,0)+999)/1000)::int;v_pp=v_pp-v_take;v_need=v_need-v_take::bigint*1000;
 if v_need>0 then raise exception 'Wechselgeldberechnung fehlgeschlagen'; end if;
 v_change=-v_need;
 v_gp=v_gp+(v_change/100)::int;v_change=v_change%100;
 v_sp=v_sp+(v_change/10)::int;v_cp=v_cp+(v_change%10)::int;
 update chronik_private.wallets set pp=v_pp,gp=v_gp,ep=v_ep,sp=v_sp,cp=v_cp,updated_at=now()
 where scope=p_scope;
 update chronik_private.offers set stock=stock-p_quantity where id=p_offer_id;
 select id into v_item from chronik_private.items where scope=p_scope and name=v_offer.name
 and category=v_offer.category and icon=v_offer.icon and not is_quest
 limit 1 for update;
 if v_item is not null then
   update chronik_private.items set quantity=quantity+p_quantity,updated_at=now() where id=v_item;
 else
   insert into chronik_private.items(scope,name,quantity,category,icon,note)
   values(p_scope,v_offer.name,p_quantity,v_offer.category,v_offer.icon,v_offer.description);
 end if;
 insert into chronik_private.change_log(action,scope,detail)
 values('buy',p_scope,jsonb_build_object('offer_id',p_offer_id,'item',v_offer.name,
   'quantity',p_quantity,'cost_cp',v_charge));
 return public.chronik_get_state(p_key);
end; $$;

-- Only these audited functions are callable by browser.
do $security$
declare func regprocedure;
begin
  for func in select p.oid::regprocedure from pg_proc p
  join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname like 'chronik_%'
  loop
   execute format('revoke all on function %s from public,anon,authenticated',func);
   execute format('grant execute on function %s to anon,authenticated',func);
  end loop;
end
$security$;

-- No direct SELECT/UPDATE on private tables, only access via checked RPC.
revoke all on all tables in schema chronik_private from public,anon,authenticated;


-- Prevent accidental consumption of protected quest items through the minus button.
create or replace function public.chronik_adjust_item(
 p_key text,p_id uuid,p_delta integer)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare v_scope text;
begin
 perform chronik_private.assert_key(p_key);
 if p_delta is null or p_delta not between -10000 and 10000 or p_delta=0
 then raise exception 'Ungültige Mengenänderung'; end if;
 update chronik_private.items set quantity=quantity+p_delta,updated_at=now()
 where id=p_id and quantity+p_delta between 0 and 99999999
   and not is_quest
 returning scope into v_scope;
 if not found then raise exception 'Questgegenstand geschützt oder Menge ungültig'; end if;
 insert into chronik_private.change_log(action,scope,detail)
 values('item',v_scope,jsonb_build_object('id',p_id,'delta',p_delta));
 return public.chronik_get_state(p_key);
end; $$;
