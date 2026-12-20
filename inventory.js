/* Die Chronik der vier Gefährten – Gruppeninventar V1.
   Keine Benutzerkonten. Nur ein geheimer Einladungslink berechtigt zum Bearbeiten.
   Ohne Datenbank: klar gekennzeichnete, NICHT bearbeitbare Startausrüstung. */
(() => {
  'use strict';
  const root = document.getElementById('inventory-app');
  const section = document.getElementById('inventar');
  const content = window.CHRONIK;
  if (!root || !section || !content || !Array.isArray(content.characters)) return;

  const config = window.CHRONIK_INVENTORY_CONFIG || {};
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(config.projectUrl || '')
    && typeof config.publicKey === 'string' && config.publicKey.length > 12
    && !config.publicKey.startsWith('sb_secret_');
  const scopes = [
    {id:'group', name:'Gruppenrucksack', subtitle:'Gemeinsam für alle', image:'assets/icons/group-pack.svg', alt:'Lederner Rucksack der Gruppe'},
    ...content.characters.map(c => ({id:c.id,name:c.name,subtitle:c.characterClass,image:c.image,alt:c.imageAlt}))
  ];
  const coins = [
    {id:'pp', name:'Platin', short:'PM',factor:1000,icon:'✦'},
    {id:'gp', name:'Gold',short:'GM',factor:100,icon:'●'},
    {id:'ep', name:'Elektrum',short:'EM',factor:50,icon:'◆'},
    {id:'sp', name:'Silber',short:'SM',factor:10,icon:'●'},
    {id:'cp', name:'Kupfer',short:'KM',factor:1,icon:'●'}
  ];
  const starterItems = {
    murtagh:[['Sichel',1],['Lederrüstung',1],['Schild',1],['Eibenstab (Druidenfokus)',1],['Rucksack',1],['Schlafsack',1],['Öl',2],['Rationen',10],['Seil',1],['Zunderkästchen',1],['Fackeln',10],['Wasserschlauch',1],['Kräuterkundewerkzeug',1],['Heilerausrüstung',1],['Honig',1],['Kleiner Tierkäfig',1]],
    gamakichi:[['Dolche',2],['Arkaner Fokus (Zauberstab)',1],['Zauberbuch',1],['Robe',1],['Rucksack',1],['Buch',1],['Tintenflasche',1],['Feder',1],['Pergamentblätter',10],['Tasche mit Sand',1],['Kleines Messer',1],['Schlafsack',1],['Rationen',5],['Wasserschlauch',1]],
    heela:[['Zweihandaxt',1],['Handäxte',4],['Sichel',1],['Langschwert',1],['Pike',1],['Schild',1],['Zimmermannswerkzeug',1],['Kochutensilien',1],['Rucksack',1],['Schlafsack',1],['Öl',2],['Rationen',10],['Seil',1],['Feuerzeug',1],['Fackeln',10],['Wasserschlauch',1],['Heilerausrüstung',1],['Eisentopf',1],['Schaufel',1],['Reisekleidung',1],['Augapfel (Trophäe)',1],['Buch der okkulten Weisheit',1],['Bluthundfell',1],['Achatpulver',1]],
    asphodel:[['Lederrüstung',1],['Dolche',2],['Kurzbogen',1],['Kurzschwert',1],['Rucksack',1],['Köcher',1],['Diebeswerkzeug',1],['Pfeile',20],['Öl',7],['Kugellager-Kugeln',1000],['Rationen',5],['Seil',1],['Glocke',1],['Zunderkästchen',1],['Wasserschlauch',1],['Abdeckbare Laterne',1],['Kerzen',10],['Brechstange',1]],
    group:[]
  };
  const preview = {
    wallets:[
      {scope:'group',cp:0,sp:0,ep:0,gp:0,pp:0},
      {scope:'murtagh',cp:0,sp:0,ep:0,gp:54,pp:0},
      {scope:'gamakichi',cp:0,sp:0,ep:0,gp:50,pp:0},
      {scope:'heela',cp:0,sp:0,ep:0,gp:4,pp:1},
      {scope:'asphodel',cp:0,sp:0,ep:0,gp:8,pp:0}
    ],
    items:Object.entries(starterItems).flatMap(([scope,list]) => list.map(([name,quantity],index) => ({
      id:'preview-'+scope+'-'+index,scope,name,quantity,category:'Startausrüstung',note:''
    }))),revision:0
  };
  const readStored = k => {try{return localStorage.getItem(k)||'';}catch(_){return ''}};
  const saveStored = (k,v) => {try{localStorage.setItem(k,v);}catch(_){}};
  const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number = n => new Intl.NumberFormat('de-DE').format(Number(n)||0);
  const sumGold = w => coins.reduce((sum,c) => sum + (Number(w[c.id])||0)*c.factor,0)/100;
  const formattedGold = w => new Intl.NumberFormat('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2}).format(sumGold(w))+' GM';

  let selected = readStored('chronik-inventory-scope') || 'group';
  if (!scopes.some(s=>s.id===selected)) selected='group';
  // Öffentliche Gruppe: immer sofort verbinden, auch auf frisch installierten Geräten.
  // Ein expliziter Einladungslink (#gruppe=...) hat Vorrang vor der Standardgruppe.
  // Der Default darf alte, im Browser gespeicherte Codes überschreiben.
  let secret = config.autoGroupCode || readStored('chronik-inventory-group');
  let data=preview, mode=configured?'invite':'preview', busy=false, polling=false, errorText='', addOpen=false;
  let editingItem=null;
  const iconOptions=['🎒','⚔️','🛡️','🍖','🧪','💎','📜','✨','🛠️','📦','🔥','🪢','🗝️','🐉','🪙','🧴','🏹','📚','🗺️','🪓','🍄','🌿','🕯️'];
  let invited='';
  const match=decodeURIComponent(location.hash).match(/^#gruppe=([A-Za-z0-9_-]{32,128})$/);
  if (match) {
    invited=match[1];
    history.replaceState(null,'','#inventar');
  }

  root.innerHTML = `
    <div class="inventory-topline">
      <div><p class="inventory-eyebrow">AUSRÜSTUNG UNSERER HELDEN</p>
        <h3>Rucksack & <em>Reichtümer</em></h3>
        <p>Gemeinsam sammeln, aufbrauchen und Münzen zählen.</p></div>
      <span class="inventory-connection-status" id="inventory-state" role="status" aria-live="polite"></span>
    </div>
    <div id="inventory-message" class="inventory-message"></div>
    <div class="inventory-layout">
      <div class="inventory-scopes" id="inventory-scopes" role="group" aria-label="Rucksack auswählen"></div>
      <div class="inventory-content">
        <div class="inventory-owner" id="inventory-owner"></div>
        <section class="inventory-wallet" aria-labelledby="inventory-wallet-title">
          <div class="inventory-panel-heading"><div><small>MÜNZEN</small><h4 id="inventory-wallet-title">Geldbeutel</h4></div>
            <div class="inventory-total" id="inventory-total"></div></div>
          <div class="inventory-coins" id="inventory-coins"></div>
          <div class="inventory-exchange-panel" id="inventory-exchange-panel"><h5>↔ Münzen wechseln</h5><p>Der Gesamtwert bleibt gleich. Zum Beispiel 1 GM → 2 EM.</p><form id="inventory-exchange-form"><label>Von <select name="from" aria-label="Münzsorte abgeben"></select></label><label>Nach <select name="to" aria-label="Münzsorte erhalten"></select></label><label>Anzahl <input name="amount" type="number" min="1" max="1000000" value="1" required></label><output id="inventory-exchange-preview" aria-live="polite"></output><button type="submit" id="inventory-exchange-submit" disabled>Wechseln</button></form></div><p class="inventory-exchange">1 PM = 10 GM · 1 GM = 2 EM = 10 SM = 100 KM</p>
        </section>
        <section class="inventory-gear" aria-labelledby="inventory-gear-title">
          <div class="inventory-panel-heading"><div><small>AUSRÜSTUNG</small><h4 id="inventory-gear-title">Gegenstände</h4></div>
            <button type="button" class="inventory-add-trigger" id="inventory-add-trigger" aria-expanded="false" disabled>+ Gegenstand</button></div>
          <form id="inventory-add-form" class="inventory-add-form" hidden>
            <div class="inventory-form-fields">
              <label>Gegenstand<input name="name" maxlength="120" required placeholder="z. B. Fackeln"></label>
              <label>Anzahl<input name="quantity" type="number" min="1" max="99999999" value="1" required></label>
              <label>Kategorie<select name="category" id="inventory-category-select"></select></label><label>Neue Kategorie (optional)<input name="newcategory" maxlength="60" placeholder="z. B. Edelsteine"></label><label>Symbol<select name="icon"></select></label><label>Eigenes Symbol<input name="customicon" maxlength="40" placeholder="z. B. 🐉"></label><label class="inventory-quest-check"><input name="isquest" type="checkbox"> Questgegenstand 🔒</label><label>Getragen von<select name="carrier"><option value="">Niemand / Gruppe</option><option value="murtagh">Murtagh</option><option value="gamakichi">Gamakichi</option><option value="heela">Heela</option><option value="asphodel">Asphodel</option></select></label>
              <label>Notiz (optional)<input name="note" maxlength="500" placeholder="Besonderheit, Fundort ..."></label>
            </div>
            <div class="inventory-form-actions"><button type="button" id="inventory-add-cancel">Abbrechen</button><button type="submit">Hinzufügen</button></div>
          </form>
<div class="inventory-filter-row"><label>Untergruppe <select id="inventory-category-filter"><option value="">Alle Kategorien</option></select></label></div><div class="inventory-items" id="inventory-items"></div>
          <p class="inventory-footnote" id="inventory-footnote"></p>
        </section>
      </div>
    </div>`;
  const $ = sel => root.querySelector(sel);
  const scopeList=$('#inventory-scopes'),owner=$('#inventory-owner'),walletCoins=$('#inventory-coins');
  const itemList=$('#inventory-items'),form=$('#inventory-add-form'),addBtn=$('#inventory-add-trigger');
  const exchangeForm=$('#inventory-exchange-form');
  const editPanel=document.createElement('dialog');
  editPanel.className='inventory-edit-dialog';
  editPanel.setAttribute('aria-label','Gegenstand bearbeiten');
  editPanel.innerHTML='<form method="dialog" id="inventory-edit-form"><h3>Gegenstand bearbeiten</h3><label>Name<input name="name" maxlength="120" required></label><label>Kategorie<select name="category"></select></label><label>Symbol<select name="icon"></select></label><label>Eigenes Symbol<input name="customicon" maxlength="40" placeholder="z. B. 🐉"></label><label>Notiz<input name="note" maxlength="500"></label><label class="inventory-quest-check"><input type="checkbox" name="isquest"> Questgegenstand 🔒</label><label>Trägt<select name="carrier"><option value="">Niemand / Gruppe</option><option value="murtagh">Murtagh</option><option value="gamakichi">Gamakichi</option><option value="heela">Heela</option><option value="asphodel">Asphodel</option></select></label><div class="inventory-form-actions"><button type="button" id="inventory-edit-cancel">Abbrechen</button><button type="submit">Änderung speichern</button></div></form><hr><form method="dialog" id="inventory-transfer-form"><h4>In anderen Rucksack legen</h4><label>Zum Rucksack<select name="destination"></select></label><label>Anzahl<input name="quantity" type="number" min="1" value="1"></label><button type="submit">Übertragen</button></form>';
  document.body.appendChild(editPanel);
  const editForm=editPanel.querySelector('#inventory-edit-form');
  const transferForm=editPanel.querySelector('#inventory-transfer-form');
  const iconSelectOptions=()=>iconOptions.map(icon=>'<option value="'+esc(icon)+'">'+esc(icon)+'</option>').join('');
  const categorySelectOptions=()=>((data.categories||[]).map(c=>c.name).filter(Boolean).map(name=>'<option value="'+esc(name)+'">'+esc(name)+'</option>').join('')||'<option>Standardausrüstung</option>');
  form.elements.namedItem('icon').innerHTML=iconSelectOptions();
  form.elements.namedItem('category').innerHTML=categorySelectOptions();
  editForm.elements.namedItem('icon').innerHTML=iconSelectOptions();

  function renderMessage(){
    const el=$('#inventory-message');
    if(mode==='preview'){
      el.hidden=false;
      el.innerHTML='<strong>Vorschau der Startausrüstung</strong><span>Die gemeinsame Online-Datenbank ist noch nicht verbunden. Die Zahlen stammen aus den Charakterbögen – Bearbeiten ist bis zur Aktivierung der sicheren Synchronisierung gesperrt.</span>';
    }else if(mode==='invite'){
      el.hidden=false;
      el.innerHTML=`<strong>Gemeinsamer Gruppenrucksack</strong><span>Kein Benutzerkonto nötig: Öffne euren privaten Einladungslink einmalig auf jedem Handy. Alternativ hier den Gruppencode eingeben.</span>
        <form id="inventory-invite-form"><input name="code" type="text" autocomplete="off" required minlength="32" maxlength="128" aria-label="Privater Gruppencode" placeholder="Privaten Gruppencode einfügen"><button type="submit">Verbinden</button></form>`;
    }else if(mode==='error'){
      el.hidden=false;
      el.innerHTML='<strong>Synchronisierung unterbrochen</strong><span>Änderungen sind gesperrt, bis der Server wieder erreichbar ist.</span><button type="button" id="inventory-reconnect">Erneut versuchen</button>';
    }else{el.hidden=true;el.innerHTML='';}
  }
  function renderState(){
    const el=$('#inventory-state');
    el.className='inventory-connection-status '+(mode==='online'&&!busy?'is-online':mode==='error'?'is-error':'');
    el.textContent=mode==='online'?(busy?'Wird gespeichert ...':'✓ Gemeinsam synchronisiert'):
      mode==='loading'?'Verbinde ...':mode==='error'?'Nicht synchronisiert':mode==='invite'?'Gruppenlink benötigt':'Vorschau · nicht live';
    el.title=errorText||'';
  }
  function itemIcon(name) {
    const n=String(name||'').toLocaleLowerCase('de');
    if(/fackel/.test(n)) return '🔥';
    if(/trank|elixier|heil/.test(n)) return '🧪';
    if(/seil|schnur|strick/.test(n)) return '🪢';
    if(/dolch|klinge|schwert|axt|pike|sichel|bogen/.test(n)) return '⚔️';
    if(/brief|pergament|rolle|buch/.test(n)) return '📜';
    if(/rationen|brot|honig/.test(n)) return '🍞';
    if(/wasser|flasche|öl/.test(n)) return '🫗';
    if(/stab|fokus|zauber/.test(n)) return '✨';
    if(/rüstung|schild|leder/.test(n)) return '🛡️';
    return '✦';
  }
  function renderScopes(){
    scopeList.innerHTML=scopes.map(c=>`<button type="button" data-scope="${esc(c.id)}" class="inventory-scope ${selected===c.id?'is-selected':''}" aria-pressed="${selected===c.id}">
      <span class="inventory-scope-pic">${c.image?`<img src="${esc(c.image)}" alt="" loading="lazy">`:'🎒'}</span>
      <span class="inventory-scope-label">${c.id==='group'?'<span class="inventory-group-line">Gruppen</span><span class="inventory-group-line">Rucksack</span>':esc(c.name)}</span></button>`).join('');
  }
  function renderOwner(){
    owner.classList.toggle('is-group', selected==='group');
    const person=scopes.find(s=>s.id===selected)||scopes[0];
    owner.innerHTML=`<div class="inventory-owner-pic">${person.image?`<img src="${esc(person.image)}" alt="${esc(person.alt||person.name)}">`:'🎒'}</div>
      <div><small>${selected==='group'?'GEMEINSAMER BESITZ':'PERSÖNLICHER RUCKSACK'}</small><h3>${selected==='group'?'<span class="inventory-group-line">Gruppen</span><span class="inventory-group-line">Rucksack</span>':esc(person.name)}</h3><span>${esc(person.subtitle)}</span></div>`;
    $('#inventory-wallet-title').textContent=selected==='group'?'Gruppenkasse':'Geldbeutel';
    $('#inventory-gear-title').textContent=selected==='group'?'Gruppeninventar':'Gegenstände';
  }
  function renderCoins(){
    const w=data.wallets.find(w=>w.scope===selected)||{scope:selected,cp:0,sp:0,ep:0,gp:0,pp:0};
    const editable=mode==='online'&&!busy;
    $('#inventory-total').innerHTML=`<small>GESAMTWERT</small><strong>${formattedGold(w)}</strong>`;
    walletCoins.innerHTML=coins.map((c,index)=>{
      const val=Number(w[c.id])||0;
      return `<div class="inventory-coin"><div class="inventory-coin-top"><span class="inventory-coin-badge" data-denom="${c.id}" aria-hidden="true">${c.icon}</span><span>${c.short}</span></div>
        <strong class="inventory-coin-num">${number(val)}</strong><div class="inventory-stepper">
          <button type="button" data-op="coin" data-denom="${c.id}" data-delta="-1" aria-label="Eine ${c.name}münze abziehen" ${!editable||val<=0?'disabled':''}>−</button>
          <button type="button" data-op="coin" data-denom="${c.id}" data-delta="1" aria-label="Eine ${c.name}münze hinzufügen" ${!editable?'disabled':''}>+</button>
        </div><div class="inventory-coin-convert">
          ${index<coins.length-1 ? '<button data-op="exchange" data-from="'+c.id+'" data-to="'+coins[index+1].id+'" data-amount="1" title="1 '+c.short+' in '+(c.factor/coins[index+1].factor)+' '+coins[index+1].short+' wechseln" '+(!editable||val<=0?'disabled':'')+'>↘</button>' : '<span aria-hidden="true">·</span>'}
          ${index>0 ? '<button data-op="exchange" data-from="'+c.id+'" data-to="'+coins[index-1].id+'" data-amount="'+(coins[index-1].factor/c.factor)+'" title="'+(coins[index-1].factor/c.factor)+' '+c.short+' in 1 '+coins[index-1].short+' wechseln" '+(!editable||val<coins[index-1].factor/c.factor?'disabled':'')+'>↗</button>' : '<span aria-hidden="true">·</span>'}
        </div></div>`;
    }).join('');
  }
  function renderItems(){
    const editable=mode==='online'&&!busy;
    const filter=$('#inventory-category-filter').value;
    const items=data.items.filter(i=>i.scope===selected&&(!filter||i.category===filter)).slice().sort((a,b)=>String(a.category).localeCompare(String(b.category),'de')||a.name.localeCompare(b.name,'de'));
    itemList.innerHTML=items.length?items.map(item=>`<div class="inventory-item">
      <span class="inventory-item-icon" aria-hidden="true">${esc(item.icon||itemIcon(item.name))}</span><div class="inventory-item-copy"><strong>${esc(item.name)} ${item.is_quest?'<span class="inventory-quest-label" title="Questgegenstand">🔒 Quest</span>':''}</strong><span>${esc(item.category||'Ausrüstung')}${item.carried_by?' · bei '+esc(scopes.find(s=>s.id===item.carried_by)?.name||item.carried_by):''}${item.note?' · '+esc(item.note):''}</span></div>
      <div class="inventory-item-tools">
        <button type="button" data-op="item" data-id="${esc(item.id)}" data-delta="-1" aria-label="${esc(item.name)}: eins abziehen" ${!editable||item.quantity<=0||item.is_quest?'disabled':''}>−</button>
        <output>${number(item.quantity)}</output>
        <button type="button" data-op="item" data-id="${esc(item.id)}" data-delta="1" aria-label="${esc(item.name)}: eins hinzufügen" ${!editable||item.is_quest?'disabled':''}>+</button>
        <button type="button" class="inventory-edit" data-op="edit" data-id="${esc(item.id)}" aria-label="${esc(item.name)} bearbeiten" title="Bearbeiten" ${!editable?'disabled':''}>✎</button><button type="button" class="inventory-remove" data-op="remove" data-id="${esc(item.id)}" aria-label="${esc(item.name)} entfernen" title="${item.is_quest?'Questgegenstand gesperrt':'Gegenstand löschen'}" ${!editable||item.is_quest?'disabled':''}>×</button>
      </div></div>`).join(''):'<p class="inventory-empty">'+(selected==='group'?'Noch keine bestätigte Gruppenbeute. Hier könnt ihr später gemeinsam gefundene Gegenstände verwalten.':'Hier sind noch keine Gegenstände eingetragen.')+'</p>';
    addBtn.disabled=!editable;
    $('#inventory-exchange-submit').disabled=!editable;
    $('#inventory-footnote').textContent=mode==='online'?'Jeder Klick wird direkt online gespeichert. Andere Spieler sehen Änderungen nach wenigen Sekunden.':'Bestände aus den Charakterbögen, nicht der bestätigte aktuelle Kampagnenstand.';
  }
  function render(){
    renderMessage();renderState();renderScopes();renderOwner();renderCoins();
    const filterSelect=$('#inventory-category-filter'),oldFilter=filterSelect.value;
    const categories=[...new Set(data.items.filter(i=>i.scope===selected).map(i=>i.category).filter(Boolean))].sort();
    filterSelect.innerHTML='<option value="">Alle Kategorien</option>'+categories.map(c=>'<option>'+esc(c)+'</option>').join('');
    if(categories.includes(oldFilter))filterSelect.value=oldFilter;
    form.elements.namedItem('category').innerHTML=categorySelectOptions();
    renderItems();
    form.hidden=!addOpen||mode!=='online';
    addBtn.setAttribute('aria-expanded',String(!form.hidden));
  }

  async function rpc(name,args={},credential=secret){
    if(!configured)throw new Error('Datenbank ist noch nicht eingerichtet.');
    const ctrl=new AbortController();
    const timer=setTimeout(()=>ctrl.abort(),12000);
    try{
      const res=await fetch(config.projectUrl.replace(/\/$/,'')+'/rest/v1/rpc/'+name,{
        method:'POST',headers:{'Content-Type':'application/json','apikey':config.publicKey},
        body:JSON.stringify({...args,p_key:credential}),signal:ctrl.signal,cache:'no-store'
      });
      const json=await res.json().catch(()=>({message:'Ungültige Serverantwort'}));
      if(!res.ok)throw new Error(json.message||'Serverfehler '+res.status);
      if(!Array.isArray(json.wallets)||!Array.isArray(json.items))throw new Error('Antwort enthält keine Inventardaten.');
      return json;
    }finally{clearTimeout(timer);}
  }
  async function connect(credential){
    mode='loading';busy=true;errorText='';render();
    try{
      const response=await rpc('chronik_get_state',{},credential);
      secret=credential;saveStored('chronik-inventory-group',credential);
      data=response;mode='online';
      if(invited){invited='';requestAnimationFrame(()=>section.scrollIntoView({behavior:'instant',block:'start'}));}
      if(window.CHRONIK_INVENTORY_API?.onState)window.CHRONIK_INVENTORY_API.onState();
    }catch(error){
      mode='error';errorText=error.message||String(error);
      // Keine blockierende Warnmeldung bei kurzzeitigem Netzproblem.
      // Benutzer können über „Erneut versuchen“ die Live-Verbindung neu laden.
    }finally{busy=false;render();}
  }
  async function refresh(){
    if(mode!=='online'||busy||polling||document.visibilityState==='hidden')return;
    polling=true;
    try{
      const next=await rpc('chronik_get_state');
      // Ein verspäteter Abruf darf keine zwischenzeitlich gespeicherte Aktion überschreiben.
      if(busy || Number(next.revision)<Number(data.revision))return;
      const changed=data.revision!==next.revision;
      data=next;errorText='';
      if(window.CHRONIK_INVENTORY_API?.onState)window.CHRONIK_INVENTORY_API.onState();
      if(changed)render();
    }catch(error){
      if(!busy){mode='error';errorText=error.message||String(error);render();}
    }finally{polling=false;}
  }
  async function mutate(name,args){
    if(mode!=='online'||busy)return;
    busy=true;errorText='';render();
    try{
      data=await rpc(name,args);
      if(window.CHRONIK_INVENTORY_API?.onState)window.CHRONIK_INVENTORY_API.onState();
      if(name==='chronik_add_item'){addOpen=false;form.reset();}
    }catch(error){
      mode='error';errorText=error.message||String(error);
      alert('Änderung nicht bestätigt: '+errorText+'\nBitte Verbindung prüfen. Es wird nicht automatisch doppelt gebucht.');
    }finally{busy=false;render();}
  }
  scopeList.addEventListener('click',event=>{
    const btn=event.target.closest('[data-scope]');if(!btn)return;
    selected=btn.dataset.scope;saveStored('chronik-inventory-scope',selected);
    addOpen=false;render();
  });
  root.addEventListener('click',event=>{
    const btn=event.target.closest('[data-op]');
    if(!btn||btn.disabled||mode!=='online')return;
    if(btn.dataset.op==='coin')void mutate('chronik_adjust_coin',{p_scope:selected,p_coin:btn.dataset.denom,p_delta:Number(btn.dataset.delta)});
    if(btn.dataset.op==='item')void mutate('chronik_adjust_item',{p_id:btn.dataset.id,p_delta:Number(btn.dataset.delta)});
    if(btn.dataset.op==='edit')openEditor(btn.dataset.id);
    if(btn.dataset.op==='exchange')void mutate('chronik_exchange_coin',{p_scope:selected,p_from:btn.dataset.from,p_to:btn.dataset.to,p_amount:Number(btn.dataset.amount||1)});
    if(btn.dataset.op==='remove'){
      const found=data.items.find(i=>i.id===btn.dataset.id);
      if(found&&confirm('"'+found.name+'" wirklich entfernen?'))void mutate('chronik_remove_item',{p_id:found.id});
    }
  });
  addBtn.addEventListener('click',()=>{
    if(mode!=='online')return;
    addOpen=!addOpen;render();
    if(addOpen)form.elements.namedItem('name').focus();
  });
  $('#inventory-add-cancel').addEventListener('click',()=>{addOpen=false;render();});

  function openEditor(id){
    if(mode!=='online')return;
    const item=data.items.find(x=>x.id===id);
    if(!item)return;
    editingItem=item.id;
    editForm.elements.namedItem('name').value=item.name;
    editForm.elements.namedItem('category').innerHTML=categorySelectOptions();
    editForm.elements.namedItem('category').value=item.category;
    if(!editForm.elements.namedItem('category').value){
      editForm.elements.namedItem('category').insertAdjacentHTML('beforeend','<option>'+esc(item.category)+'</option>');
      editForm.elements.namedItem('category').value=item.category;
    }
    const icon=String(item.icon||itemIcon(item.name));
    editForm.elements.namedItem('icon').value=iconOptions.includes(icon)?icon:'🎒';
    editForm.elements.namedItem('customicon').value=iconOptions.includes(icon)?'':icon;
    editForm.elements.namedItem('note').value=item.note||'';
    editForm.elements.namedItem('isquest').checked=!!item.is_quest;
    editForm.elements.namedItem('carrier').value=item.carried_by||'';
    transferForm.hidden=!!item.is_quest;
    transferForm.elements.namedItem('destination').innerHTML=scopes.filter(x=>x.id!==item.scope).map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('');
    transferForm.elements.namedItem('quantity').value=1;
    transferForm.elements.namedItem('quantity').max=item.quantity;
    editPanel.showModal();
  }
  editPanel.querySelector('#inventory-edit-cancel').addEventListener('click',()=>editPanel.close());
  editForm.addEventListener('submit',event=>{
    event.preventDefault();
    const fd=new FormData(editForm);
    const id=editingItem;
    editPanel.close();
    void mutate('chronik_update_item',{p_id:id,p_name:String(fd.get('name')||'').trim(),
      p_category:String(fd.get('category')||'Standardausrüstung'),
      p_icon:String(fd.get('customicon')||'').trim()||String(fd.get('icon')||'🎒'),
      p_note:String(fd.get('note')||'').trim(),p_is_quest:fd.get('isquest')==='on',
      p_carried_by:String(fd.get('carrier')||'')||null});
  });
  transferForm.addEventListener('submit',event=>{
    event.preventDefault();
    const fd=new FormData(transferForm),id=editingItem;
    editPanel.close();
    void mutate('chronik_transfer_item',{p_id:id,p_destination:String(fd.get('destination')),
      p_quantity:Number(fd.get('quantity')||1)});
  });
  $('#inventory-category-filter').addEventListener('change',renderItems);
  function initExchange(){
    const opts=coins.map(c=>'<option value="'+c.id+'">'+c.name+' ('+c.short+')</option>').join('');
    exchangeForm.elements.namedItem('from').innerHTML=opts;
    exchangeForm.elements.namedItem('to').innerHTML=opts;
    exchangeForm.elements.namedItem('from').value='gp';
    exchangeForm.elements.namedItem('to').value='ep';
  }
  initExchange();
  function exchangePreview(){
    const fd=new FormData(exchangeForm);
    const from=coins.find(c=>c.id===fd.get('from'));
    const to=coins.find(c=>c.id===fd.get('to'));
    const amt=Number(fd.get('amount'));
    const n=from&&to&&amt*from.factor/to.factor;
    $('#inventory-exchange-preview').textContent=Number.isInteger(n)&&amt>0&&from.id!==to.id
      ? number(amt)+' '+from.short+' → '+number(n)+' '+to.short
      :'Nur ganzzahliger Münzwechsel möglich';
  }
  exchangeForm.addEventListener('input',exchangePreview);
  exchangeForm.addEventListener('change',exchangePreview);
  exchangePreview();
  exchangeForm.addEventListener('submit',event=>{
    event.preventDefault();
    const fd=new FormData(exchangeForm);
    void mutate('chronik_exchange_coin',{p_scope:selected,p_from:String(fd.get('from')),
      p_to:String(fd.get('to')),p_amount:Number(fd.get('amount')||1)});
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();if(mode!=='online'||busy)return;
    const fd=new FormData(form);
    const customCategory=String(fd.get('newcategory')||'').trim();
    if(customCategory){
      if(customCategory.length>60)return alert('Kategorie zu lang');
      const icon=String(fd.get('customicon')||'').trim()||String(fd.get('icon')||'🎒');
      busy=true;render();
      rpc('chronik_add_category',{p_name:customCategory,p_icon:icon}).then(next=>{
        data=next;busy=false;
        return mutate('chronik_add_item',{p_scope:selected,p_name:String(fd.get('name')||'').trim(),
          p_quantity:Number(fd.get('quantity')||1),p_category:customCategory,
          p_note:String(fd.get('note')||'').trim(),p_icon:icon,
          p_is_quest:fd.get('isquest')==='on',p_carried_by:String(fd.get('carrier')||'')||null});
      }).catch(e=>{busy=false;mode='error';errorText=String(e.message||e);render();alert(errorText);});
      return;
    }
    void mutate('chronik_add_item',{p_scope:selected,p_name:String(fd.get('name')||'').trim(),
      p_quantity:Number(fd.get('quantity')||1),p_category:String(fd.get('category')||'Ausrüstung'),
      p_note:String(fd.get('note')||'').trim(),
      p_icon:String(fd.get('customicon')||'').trim()||String(fd.get('icon')||'🎒'),
      p_is_quest:fd.get('isquest')==='on',
      p_carried_by:String(fd.get('carrier')||'')||null});
  });
  root.addEventListener('submit',event=>{
    if(event.target.id!=='inventory-invite-form')return;
    event.preventDefault();const code=String(new FormData(event.target).get('code')||'').trim();
    if(code.length>=32)void connect(code);
  });
  root.addEventListener('click',event=>{
    if(event.target.id==='inventory-reconnect'&&secret){void connect(secret);}
  });
  window.addEventListener('online',()=>{if(mode==='error'&&secret)void connect(secret);});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&mode==='online')void refresh();});
  window.setInterval(()=>{if(mode==='online')void refresh();},3500);
  window.CHRONIK_INVENTORY_API={
    config:config,scopes:scopes,getKey:()=>secret,getMode:()=>mode,
    state:()=>data,rpc:rpc,refresh:refresh,onState:null
  };
  function updateBottomNav(){
    const hash=location.hash;
    document.querySelectorAll('.chronik-bottom-nav a').forEach(link=>{
      const href=link.getAttribute('href');
      const selected=hash===href ||
        (href==='#chronik' && /^#(?:prolog|kapitel-\d+|kapitel-leser)$/.test(hash));
      if(selected)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange',updateBottomNav);
  updateBottomNav();
  render();
  if(configured&&(invited||secret))void connect(invited||secret);
})();