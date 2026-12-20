/* Die Chronik der vier Gefährten – Händler und Dungeon-Master-Bereich.
   Keine Spieleranmeldung. Gruppen-/DM-Zugangscodes verbleiben im Browser. */
(() => {
  'use strict';
  const api=window.CHRONIK_INVENTORY_API;
  const root=document.getElementById('inventory-app');
  if(!api||!root)return;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=n=>new Intl.NumberFormat('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100)+' GM';
  const selectIcons=['🎒','⚔️','🛡️','🍖','🧪','💎','📜','✨','🛠️','📦','🔥','🪢','🗝️','🐉','🪙','🧴','🏹','📚','🗺️'];
  const defaultCategory=['Standardausrüstung','Waffen','Rüstung','Proviant','Verbrauchsmaterial','Wertgegenstände','Questgegenstände','Magische Gegenstände','Werkzeuge','Sonstiges'];
  let dmKey='';
  try{dmKey=localStorage.getItem('chronik-inventory-dm')||'';}catch(_){}
  const dmMatch=decodeURIComponent(location.hash).match(/^#dm=([A-Za-z0-9_-]{32,128})$/);
  if(dmMatch){dmKey=dmMatch[1];try{localStorage.setItem('chronik-inventory-dm',dmKey);}catch(_){}history.replaceState(null,'','#inventar');}
  let showing=false,admin=false,busy=false,activeMerchant='',market={merchants:[],offers:[]},adminMarket={merchants:[],offers:[]};
  let editingMerchant=null,editingOffer=null,loaded=false;
  const tabs=document.createElement('div');
  tabs.className='inventory-mode-tabs';
  tabs.innerHTML='<button type="button" class="is-selected" id="inventory-tab-bag" aria-pressed="true">🎒 Rucksack</button><button type="button" id="inventory-tab-shop" aria-pressed="false">🏪 Handel</button>';
  const mainLayout=root.querySelector('.inventory-layout');
  mainLayout.parentNode.insertBefore(tabs,mainLayout);
  const el=document.createElement('section');
  el.id='chronik-market';
  el.className='chronik-market';
  el.hidden=true;
  el.setAttribute('aria-label','Händler und Handel');
  mainLayout.after(el);

  function getGroup(){return api.getKey()||'';}
  function isOnline(){return api.getMode()==='online';}
  function merchantList(){return admin?adminMarket.merchants:market.merchants;}
  function offerList(){return admin?adminMarket.offers:market.offers;}
  async function rpc(name,args,dm){
    const c=api.config;
    const secret=dm?dmKey:getGroup();
    if(!secret)throw Error(dm?'Dungeon-Master-Zugang erforderlich':'Gruppenlink erforderlich');
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);
    try{
      const payload=Object.assign({},args);
      payload[dm?'p_dm_key':'p_key']=secret;
      const response=await fetch(c.projectUrl.replace(/\/$/,'')+'/rest/v1/rpc/'+name,{
        method:'POST',headers:{'apikey':c.publicKey,'Content-Type':'application/json'},
        body:JSON.stringify(payload),cache:'no-store',signal:ctrl.signal
      });
      const json=await response.json().catch(()=>({message:'Antwort konnte nicht gelesen werden'}));
      if(!response.ok)throw Error(json.message||'Fehler '+response.status);
      return json;
    }finally{clearTimeout(timer);}
  }
  async function reload(silent=false){
    if(busy)return;
    try{
      if(getGroup()&&isOnline()){market=await rpc('chronik_get_market',{},false);loaded=true;}
      if(dmKey){adminMarket=await rpc('chronik_get_admin_market',{},true);}
      if(!activeMerchant||!merchantList().some(m=>m.id===activeMerchant)){
        activeMerchant=(merchantList()[0]||{}).id||'';
      }
      if(showing)render();
    }catch(error){if(!silent){render(String(error.message||error));}}
  }
  function toggle(value){
    showing=!!value;
    mainLayout.hidden=showing;
    el.hidden=!showing;
    tabs.querySelector('#inventory-tab-bag').classList.toggle('is-selected',!showing);
    tabs.querySelector('#inventory-tab-shop').classList.toggle('is-selected',showing);
    tabs.querySelector('#inventory-tab-bag').setAttribute('aria-pressed',String(!showing));
    tabs.querySelector('#inventory-tab-shop').setAttribute('aria-pressed',String(showing));
    if(showing){render();void reload();}
  }
  tabs.querySelector('#inventory-tab-bag').addEventListener('click',()=>toggle(false));
  tabs.querySelector('#inventory-tab-shop').addEventListener('click',()=>toggle(true));

  function merchantCard(m){
    const portrait=/^https:\/\//.test(m.portrait_url||'')?'<img loading="lazy" src="'+esc(m.portrait_url)+'" alt="Porträt: '+esc(m.name)+'" onerror="this.style.display=\'none\'">':'<span aria-hidden="true">🏪</span>';
    return '<button type="button" class="market-merchant '+(activeMerchant===m.id?'is-selected':'')+'" data-merchant="'+esc(m.id)+'">'+
      '<span class="market-merchant-pic">'+portrait+'</span><span class="market-merchant-name">'+esc(m.name)+'</span></button>';
  }
  function categories(){
    const items=(api.state().categories||[]).map(c=>c.name);
    return [...new Set(defaultCategory.concat(items))].map(x=>'<option>'+esc(x)+'</option>').join('');
  }
  function offerCard(o){
    const disabled=!isOnline()||busy||o.stock<1;
    return '<article class="market-offer"><div class="market-offer-icon" aria-hidden="true">'+esc(o.icon||'🎒')+'</div>'+
    '<div class="market-offer-info"><h5>'+esc(o.name)+'</h5><p>'+esc(o.category)+(o.description?' · '+esc(o.description):'')+'</p>'+
    '<small>Vorrat: '+Number(o.stock)+'</small></div><div class="market-offer-buy">'+
    '<strong>'+money(o.price_cp)+'</strong><button type="button" data-buy="'+esc(o.id)+'" '+(disabled?'disabled':'')+'>Kaufen</button></div></article>';
  }
  function render(error=''){
    if(!showing)return;
    const available=merchantList();
    const m=available.find(m=>m.id===activeMerchant);
    const offers=offerList().filter(o=>o.merchant_id===activeMerchant);
    const chooser=api.scopes.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.name)+'</option>').join('');
    const buyers=available.filter(m=>m.enabled);
    const message=error?'<p class="market-warning" role="alert">'+esc(error)+'</p>':'';
    const intro=!isOnline()&&!dmKey?'<p class="market-warning">Zum Einkaufen zuerst den privaten Gruppenlink öffnen. Die Händleransicht zeigt momentan nur eine Vorschau.</p>':'';
    const top='<div class="market-top"><div><p class="inventory-eyebrow">MARKTPLATZ DER GEFÄHRTEN</p><h3>Handel & <em>Waren</em></h3></div>'+
      '<button class="market-dm-toggle" type="button" id="market-dm-toggle">'+(admin?'← Zum Handel':'⚒ DM-Bereich')+'</button></div>';
    const adminInfo=admin?'<p class="market-dm-banner">Dungeon-Master-Bereich · Händler und Waren werden gemeinsam gespeichert. Nur mit privatem DM-Code.</p>':'';
    const dmForm=admin&&!dmKey?'<form id="market-dm-connect"><label>Privater DM-Code<input name="secret" minlength="32" maxlength="128" required autocomplete="off"></label><button type="submit">DM-Bereich öffnen</button></form>':'';
    const merchantTools=admin&&dmKey?'<div class="market-admin-tools"><button type="button" data-admin="new-merchant">+ Händler anlegen</button>'+
      (m?'<button type="button" data-admin="edit-merchant">Händler bearbeiten</button><button type="button" data-admin="delete-merchant" class="is-danger">Händler löschen</button><button type="button" data-admin="new-offer">+ Ware anbieten</button>':'')+'</div>':'';
    const merchantInfo=m?'<div class="market-shopkeeper">'+(m.portrait_url?'<img src="'+esc(m.portrait_url)+'" alt="'+esc(m.name)+'" loading="lazy">':'<div class="market-shopkeeper-symbol">🏪</div>')+
       '<div><small>HÄNDLER</small><h4>'+esc(m.name)+'</h4><p>'+esc(m.description||'Waren für Reisende und Abenteurer.')+'</p></div></div>':'';
    const buyerSelect=!admin?'<div class="market-buy-with"><label>Kaufen für <select id="market-buyer">'+chooser+'</select></label>'+
      '<span>Der Preis wird beim Kaufen automatisch abgezogen. Wechselgeld wird berechnet.</span></div>':'';
    const adminOffers=admin&&dmKey&&m?offers.map(o=>'<article class="market-offer"><span class="market-offer-icon">'+esc(o.icon)+'</span><div class="market-offer-info"><h5>'+esc(o.name)+'</h5><small>Vorrat '+o.stock+' · '+esc(o.category)+'</small></div><div class="market-offer-buy"><strong>'+money(o.price_cp)+'</strong><button type="button" data-edit-offer="'+esc(o.id)+'">✎</button><button type="button" class="is-danger" data-delete-offer="'+esc(o.id)+'">×</button></div></article>').join(''):'';
    const offerMarkup=admin?adminOffers:offers.map(offerCard).join('');
    const empty='Noch kein Händler vorhanden. '+(admin?'Lege als DM den ersten Händler an.':'Der Dungeon Master kann Händler und Waren erstellen.');
    el.innerHTML=top+message+intro+adminInfo+dmForm+
      '<div class="market-merchant-list">'+available.map(merchantCard).join('')+'</div>'+
      merchantTools+merchantInfo+buyerSelect+
      '<div class="market-offer-list">'+(offerMarkup||'<p class="market-empty">'+(m?'Dieser Händler hat noch keine Waren.':empty)+'</p>')+'</div>'+
      (admin&&dmKey?'<div id="market-editor" class="market-editor" hidden></div>':'');
    const buyer=el.querySelector('#market-buyer');
    if(buyer){try{buyer.value=localStorage.getItem('chronik-inventory-scope')||'group';}catch(_){}}
  }

  function showEditor(type,item){
    const mount=el.querySelector('#market-editor');
    if(!mount)return;
    mount.hidden=false;
    const actions=type==='merchant';
    const allMerchants=adminMarket.merchants;
    const merchOptions=allMerchants.map(m=>'<option value="'+esc(m.id)+'">'+esc(m.name)+'</option>').join('');
    mount.innerHTML='<form id="market-editor-form"><h4>'+(actions?'Händler':'Ware')+' '+(item?'bearbeiten':'anlegen')+'</h4>'+
      '<div class="market-editor-grid">'+(actions
      ? '<label>Name<input name="name" maxlength="100" required></label><label>Porträt-Link (optional)<input type="url" name="portrait_url" placeholder="https://..."></label><label>Oder Bild hochladen (PNG, JPG, WebP bis 4 MB)<input type="file" name="portrait_file" accept="image/png,image/jpeg,image/webp"></label><label class="market-wide">Beschreibung<textarea name="description" rows="2" maxlength="500"></textarea></label><label class="market-check"><input name="enabled" type="checkbox" checked> Für Spieler sichtbar</label>'
      : '<label>Händler<select name="merchant_id">'+merchOptions+'</select></label><label>Name<input name="name" maxlength="120" required></label><label>Kategorie<select name="category">'+categories()+'</select></label><label>Symbol<select name="icon">'+selectIcons.map(x=>'<option>'+x+'</option>').join('')+'</select></label><label>Goldpreis<input type="number" name="gp" min="0" max="999999" value="0" required></label><label>Silberpreis<input type="number" name="sp" min="0" max="9" value="0" required></label><label>Kupferpreis<input type="number" name="cp" min="0" max="9" value="0" required></label><label>Vorrat<input type="number" name="stock" min="0" max="999999" value="1" required></label><label class="market-wide">Beschreibung<textarea name="description" rows="2" maxlength="500"></textarea></label>'
      )+'</div><div class="inventory-form-actions"><button type="button" id="market-editor-cancel">Abbrechen</button><button type="submit">Speichern</button></div></form>';
    const form=mount.querySelector('form');
    if(item){
      for(const field of Array.from(form.elements)){
        if(!field.name||!(field.name in item))continue;
        if(field.type==='checkbox')field.checked=!!item[field.name];
        else field.value=item[field.name]??'';
      }
      if(!actions){
        const price=item.price_cp||0;
        form.elements.namedItem('gp').value=Math.floor(price/100);
        form.elements.namedItem('sp').value=Math.floor((price%100)/10);
        form.elements.namedItem('cp').value=price%10;
      }
    }else if(!actions){form.elements.namedItem('merchant_id').value=activeMerchant;}
    mount.querySelector('#market-editor-cancel').addEventListener('click',()=>{mount.hidden=true;});
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const f=new FormData(form);
      const params=actions?{
        p_name:String(f.get('name')||'').trim(),p_description:String(f.get('description')||''),
        p_portrait_url:String(f.get('portrait_url')||''),p_enabled:f.get('enabled')==='on'
      }:{
        p_merchant_id:String(f.get('merchant_id')),p_name:String(f.get('name')||'').trim(),
        p_category:String(f.get('category')||'Standardausrüstung'),p_icon:String(f.get('icon')||'🎒'),
        p_description:String(f.get('description')||''),
        p_price_cp:Number(f.get('gp'))*100+Number(f.get('sp'))*10+Number(f.get('cp')),
        p_stock:Number(f.get('stock'))
      };
      params.p_action=item?'edit':'add';
      params.p_id=item?item.id:null;
      if(actions){
        const image=f.get('portrait_file');
        if(image instanceof File && image.size>0){
          if(image.size>4194304){alert('Das Händlerbild darf höchstens 4 MB groß sein.');return;}
          if(!['image/png','image/jpeg','image/webp'].includes(image.type)){alert('Bitte PNG, JPG oder WebP wählen.');return;}
          const pack=new FormData();pack.append('image',image);
          const btn=form.querySelector('button[type="submit"]');btn.disabled=true;btn.textContent='Bild wird hochgeladen …';
          try{
            const reply=await fetch(api.config.projectUrl.replace(/\/$/,'')+'/functions/v1/chronik-merchant-upload',{
              method:'POST',headers:{'apikey':api.config.publicKey,'x-chronik-dm':dmKey},body:pack});
            const payload=await reply.json();
            if(!reply.ok||!payload.url)throw Error(payload.message||'Bild konnte nicht hochgeladen werden');
            params.p_portrait_url=payload.url;
          }catch(error){alert('Bild-Upload fehlgeschlagen: '+String(error.message||error));btn.disabled=false;btn.textContent='Speichern';return;}
        }
      }
      await action(actions?'chronik_admin_merchant':'chronik_admin_offer',params,true);
    });
    mount.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  async function action(name,args,dm){
    if(busy)return;
    busy=true;
    try{
      const response=await rpc(name,args,dm);
      if(dm){
        adminMarket=response;activeMerchant=activeMerchant||(adminMarket.merchants[0]||{}).id||'';
        market=market;
      }else{
        await api.refresh();
      }
      await reload(true);
      render();
    }catch(error){render(String(error.message||error));}
    finally{busy=false;}
  }
  el.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button||button.disabled)return;
    if(button.dataset.merchant){activeMerchant=button.dataset.merchant;render();return;}
    if(button.id==='market-dm-toggle'){admin=!admin;activeMerchant='';render();void reload();return;}
    const dmAction=button.dataset.admin;
    if(dmAction){if(dmAction==='new-merchant')showEditor('merchant',null);
      if(dmAction==='edit-merchant')showEditor('merchant',adminMarket.merchants.find(m=>m.id===activeMerchant));
      if(dmAction==='new-offer')showEditor('offer',null);
      if(dmAction==='delete-merchant'&&confirm('Händler samt Waren endgültig entfernen?'))void action('chronik_admin_merchant',{p_action:'delete',p_id:activeMerchant},true);
      return;
    }
    const editOffer=button.dataset.editOffer;
    if(editOffer){showEditor('offer',adminMarket.offers.find(x=>x.id===editOffer));return;}
    const deleteOffer=button.dataset.deleteOffer;
    if(deleteOffer&&confirm('Ware endgültig aus dem Händlerangebot entfernen?')){void action('chronik_admin_offer',{p_action:'delete',p_id:deleteOffer},true);return;}
    if(button.dataset.buy){
      const o=market.offers.find(x=>x.id===button.dataset.buy);
      const buyer=el.querySelector('#market-buyer')?.value||'group';
      if(!o||!isOnline()||!confirm(o.name+' für '+money(o.price_cp)+' kaufen?'))return;
      void action('chronik_buy_item',{p_offer_id:o.id,p_scope:buyer,p_quantity:1},false);
    }
  });
  el.addEventListener('submit',event=>{
    if(event.target.id!=='market-dm-connect')return;
    event.preventDefault();
    const key=String(new FormData(event.target).get('secret')||'').trim();
    if(key.length<32)return;
    dmKey=key;
    void rpc('chronik_get_admin_market',{},true).then(result=>{
      adminMarket=result;
      try{localStorage.setItem('chronik-inventory-dm',key);}catch(_){}
      render();
    }).catch(error=>{dmKey='';render(String(error.message||error));});
  });
  // Open the merchant area immediately for a DM invitation.
  if(dmMatch){admin=true;toggle(true);requestAnimationFrame(()=>document.getElementById('inventar').scrollIntoView({behavior:'instant',block:'start'}));}
  api.onState=()=>{if(showing)void reload(true);};
  window.setInterval(()=>{if(showing&&!busy&&document.visibilityState==='visible')void reload(true);},7000);
})();