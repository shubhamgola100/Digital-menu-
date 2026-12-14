const C=window.RESTAURANT_CONFIG,$=i=>document.getElementById(i);
const applyCounterMenu=(items)=>{if(Array.isArray(items)){C.menu=items.map(m=>({...m,_counterLocal:true}))}};
try{const saved=JSON.parse(localStorage.getItem('counter-menu-v2')||'null');if(Array.isArray(saved))applyCounterMenu(saved);else{const extra=JSON.parse(localStorage.getItem('counter-menu')||'[]');if(Array.isArray(extra)&&extra.length)C.menu=[...C.menu,...extra.map(m=>({...m,_counterLocal:true}))}}}catch(e){}
window.addEventListener('storage',e=>{if(e.key=='counter-menu-v2'){try{const saved=JSON.parse(e.newValue||'null');if(Array.isArray(saved)){applyCounterMenu(saved);window.dispatchEvent(new CustomEvent('counter-menu-updated'))}}catch(err){}}else if(e.key=='counter-menu'){try{const extra=JSON.parse(e.newValue||'[]');if(Array.isArray(extra)){C.menu=C.menu.filter(m=>!m._counterLocal);extra.forEach(m=>C.menu.push({...m,_counterLocal:true}));window.dispatchEvent(new CustomEvent('counter-menu-updated'))}}catch(err){}}});
if('BroadcastChannel' in window){window.counterMenuChannel=new BroadcastChannel('restaurant-counter-menu');window.counterMenuChannel.onmessage=e=>{if(!e.data||e.data.type!='menu-updated')return;const items=Array.isArray(e.data.items)?e.data.items:[];localStorage.setItem('counter-menu-v2',JSON.stringify(items));applyCounterMenu(items);window.dispatchEvent(new CustomEvent('counter-menu-updated'))}}
if(/index\.html$|index\.html\?/.test(location.pathname+location.search)){let menuPoll=localStorage.getItem('counter-menu-v2')||localStorage.getItem('counter-menu')||'';setInterval(()=>{const raw=localStorage.getItem('counter-menu-v2')||localStorage.getItem('counter-menu')||'';if(raw==menuPoll)return;menuPoll=raw;try{const saved=JSON.parse(localStorage.getItem('counter-menu-v2')||'null');if(Array.isArray(saved)){applyCounterMenu(saved)}else{const extra=JSON.parse(raw||'[]');if(Array.isArray(extra)){C.menu=C.menu.filter(m=>!m._counterLocal);extra.forEach(m=>C.menu.push({...m,_counterLocal:true}))}}}catch(e){return}window.dispatchEvent(new CustomEvent('counter-menu-updated'))},1500)}
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_');
const dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));
const base=()=>location.href.split('#')[0].split('?')[0].replace(/[^/]*$/,'');
const emo=c=>/roti|bread|naan/i.test(c)?'🫓':/drink|juice|tea|coffee|lassi/i.test(c)?'🥤':/start|snack/i.test(c)?'🍢':/dessert|sweet/i.test(c)?'🍨':/main|curry|rice/i.test(c)?'🍛':'🍽️';
const toast=t=>{const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),2500)};
if(C.bg)document.documentElement.style.setProperty('--bgimg','url("'+C.bg+'")');
document.title=C.name;
