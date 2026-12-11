const D=Object.assign({name:"Restaurant Name",wa:"",upi:"",tables:6,menu:""},window.DHABA);
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function parseMenu(t){const cats=[];let c;(t||"").split("\n").forEach(l=>{l=l.trim();if(!l)return;
if(l[0]=="#"){c={n:l.replace(/^#+\s*/,""),items:[]};cats.push(c);return}
const m=l.match(/^(.+?)\s*[-:–]\s*₹?\s*(\d+)$/);if(m){if(!c){c={n:"Menu",items:[]};cats.push(c)}c.items.push({n:m[1].trim(),p:+m[2]})}});return cats}
function qr(t){const q=new QRCode(-1,0);q.addData(t);q.make();const n=q.getModuleCount();let p="";
for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))p+=`M${c+3} ${r+3}h1v1h-1z`;
return `<svg viewBox="0 0 ${n+6} ${n+6}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${p}"/></svg>`}
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_");
const dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g,"+").replace(/_/g,"/")))));
const page=f=>new URL(f,location.href).href;
