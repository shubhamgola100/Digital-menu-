const C=window.RESTAURANT_CONFIG,$=i=>document.getElementById(i);
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base=()=>location.href.split('#')[0].split('?')[0].replace(/[^/]*$/,'');
const emo=c=>/roti|bread|naan/i.test(c)?'🫓':/drink|juice|tea|coffee|lassi/i.test(c)?'🥤':/start|snack/i.test(c)?'🍢':/dessert|sweet/i.test(c)?'🍨':/main|curry|rice/i.test(c)?'🍛':'🍽️';
const toast=t=>{const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),2500)};

/* Google Sheet backend (Apps Script). text/plain avoids CORS preflight. */
const api=async(action,data={})=>{const r=await fetch(C.api,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,...data})});return r.json()};
const apiGet=async q=>(await fetch(C.api+'?'+new URLSearchParams(q))).json();

/* Menu: Google Sheet menu (edited from counter) overrides the default menu in config.js */
try{const c=JSON.parse(localStorage.getItem('menu-cache')||'[]');if(C.api&&Array.isArray(c)&&c.length)C.menu=c}catch(e){}
async function loadMenu(){if(!C.api)return false;try{const r=await apiGet({action:'menu'});if(r.ok&&r.menu&&r.menu.length){C.menu=r.menu;localStorage.setItem('menu-cache',JSON.stringify(r.menu));return true}}catch(e){}return false}

if(C.bg)document.documentElement.style.setProperty('--bgimg','url("'+C.bg+'")');
document.title=C.name;