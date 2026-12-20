-- One-time icons for the 72 imported pieces of confirmed starting equipment.
-- Users can freely change the icons after import; subsequent deployments never reset them.
alter table chronik_private.settings add column if not exists icons_seeded boolean not null default false;
do $icons$
begin
 if not (select icons_seeded from chronik_private.settings where singleton=true for update) then
  update chronik_private.items
  set icon = case
    when lower(name) ~ 'fackel|zunder|feuerzeug|kerze' then '🔥'
    when lower(name) ~ 'seil|schnur' then '🪢'
    when lower(name) ~ 'rationen|honig' then '🍞'
    when lower(name) ~ 'öl|trank|heiler' then '🧪'
    when lower(name) ~ 'dolch|messer|axt|schwert|pike|sichel' then '⚔️'
    when lower(name) ~ 'bogen|pfeil|köcher' then '🏹'
    when lower(name) ~ 'rüstung|schild|leder' then '🛡️'
    when lower(name) ~ 'wasser' then '🫗'
    when lower(name) ~ 'buch|pergament|feder|tinten' then '📜'
    when lower(name) ~ 'kräuter|ahorn|honig' then '🌿'
    when lower(name) ~ 'werkzeug|topf|brechstange|schaufel' then '🛠️'
    when lower(name) ~ 'eibenstab|fokus' then '✨'
    when lower(name) ~ 'glocke' then '🔔'
    when lower(name) ~ 'sand' then '⏳'
    else icon end,updated_at=now()
  where icon='🎒' and not is_quest;
  update chronik_private.settings set icons_seeded=true where singleton=true;
 end if;
end $icons$;
