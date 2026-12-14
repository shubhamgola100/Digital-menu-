const C=window.RESTAURANT_CONFIG,$=i=>document.getElementById(i);
try{const counterPin=localStorage.getItem('counter-reset-pin');if(counterPin)C.pin=counterPin}catch(e){}
const baseMenu=C.menu.map(m=>({...m}));
function applyCounterMenu(extra,deleted){
	if(!Array.isArray(extra)) extra=[];
	if(!Array.isArray(deleted)) deleted=[];
	const hidden=new Set(deleted.map(id=>+id));
	const overrides=new Map(extra.map(m=>[+m.id,{...m,_counterLocal:true}]));
	C.menu=baseMenu.filter(m=>!hidden.has(+m.id)).map(m=>overrides.get(+m.id)||({...m}));
	extra.filter(m=>!baseMenu.some(base=>base.id==m.id)&&!hidden.has(+m.id)).forEach(m=>C.menu.push({...m,_counterLocal:true}));
}
try{applyCounterMenu(JSON.parse(localStorage.getItem('counter-menu')||'[]'),JSON.parse(localStorage.getItem('counter-menu-deleted')||'[]'))}catch(e){}
window.addEventListener('storage',e=>{if(e.key!='counter-menu'&&e.key!='counter-menu-deleted')return;try{applyCounterMenu(JSON.parse(localStorage.getItem('counter-menu')||'[]'),JSON.parse(localStorage.getItem('counter-menu-deleted')||'[]'))}catch(err){}window.dispatchEvent(new CustomEvent('counter-menu-updated'))});
if('BroadcastChannel' in window){window.counterMenuChannel=new BroadcastChannel('restaurant-counter-menu');window.counterMenuChannel.onmessage=e=>{if(!e.data||e.data.type!='menu-updated')return;const extra=Array.isArray(e.data.items)?e.data.items:[];const deleted=Array.isArray(e.data.deleted)?e.data.deleted:[];localStorage.setItem('counter-menu',JSON.stringify(extra));localStorage.setItem('counter-menu-deleted',JSON.stringify(deleted));applyCounterMenu(extra,deleted);window.dispatchEvent(new CustomEvent('counter-menu-updated'))}}
if(/index\.html$|index\.html\?/.test(location.pathname+location.search)){let menuPoll=(localStorage.getItem('counter-menu')||'')+(localStorage.getItem('counter-menu-deleted')||'');setInterval(()=>{const raw=(localStorage.getItem('counter-menu')||'')+(localStorage.getItem('counter-menu-deleted')||'');if(raw==menuPoll)return;menuPoll=raw;try{applyCounterMenu(JSON.parse(localStorage.getItem('counter-menu')||'[]'),JSON.parse(localStorage.getItem('counter-menu-deleted')||'[]'))}catch(e){return}window.dispatchEvent(new CustomEvent('counter-menu-updated'))},1500)}
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_');
const dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/')))));
const base=()=>location.href.split('#')[0].split('?')[0].replace(/[^/]*$/,'');
const emo=c=>/roti|bread|naan/i.test(c)?'🫓':/drink|juice|tea|coffee|lassi/i.test(c)?'🥤':/start|snack/i.test(c)?'🍢':/dessert|sweet/i.test(c)?'🍨':/main|curry|rice/i.test(c)?'🍛':'🍽️';
const toast=t=>{const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),2500)};
if(C.bg)document.documentElement.style.setProperty('--bgimg','url("'+C.bg+'")');
document.title=C.name;
