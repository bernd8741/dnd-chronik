/* Schriftgröße für Murtaghs Chronik – lokale Geräteeinstellung */
(() => {
 'use strict';
 const reader=document.getElementById('reader-prose');
 if(!reader)return;
 const controls=document.createElement('div');
 controls.className='reader-type-controls';
 controls.setAttribute('aria-label','Schriftgröße der Chronik einstellen');
 controls.innerHTML='<span>Schriftgröße</span><div class="reader-type-buttons"><button id="reader-size-down" type="button" aria-label="Schrift verkleinern">A−</button><output id="reader-size-current">19 px</output><button id="reader-size-up" type="button" aria-label="Schrift vergrößern">A+</button></div>';
 const parent=reader.parentElement;
 const divider=parent.querySelector('.reader-divider');
 if(divider)divider.after(controls); else reader.before(controls);
 let size=19;
 try{const saved=Number(localStorage.getItem('chronik-reader-font-size'));if(Number.isInteger(saved)&&saved>=16&&saved<=25)size=saved;}catch(_){}
 function apply(){
   reader.style.setProperty('--chronik-reader-size',size+'px');
   controls.querySelector('#reader-size-current').textContent=size+' px';
   controls.querySelector('#reader-size-down').disabled=size<=16;
   controls.querySelector('#reader-size-up').disabled=size>=25;
   try{localStorage.setItem('chronik-reader-font-size',String(size));}catch(_){}
 }
 controls.querySelector('#reader-size-down').addEventListener('click',()=>{size=Math.max(16,size-1);apply();});
 controls.querySelector('#reader-size-up').addEventListener('click',()=>{size=Math.min(25,size+1);apply();});
 apply();
})();