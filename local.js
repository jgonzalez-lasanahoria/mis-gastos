// Guarda los datos en este celular (localStorage). No envía nada a ningún servidor.
{
const LL='mis-gastos-v1';let D={};try{D=JSON.parse(localStorage.getItem(LL))||{}}catch{}
const oyen=new Set(),avisa=()=>oyen.forEach(f=>f());
const guarda=n=>{localStorage.setItem(LL,JSON.stringify(n));D=n;queueMicrotask(avisa)};
const meta={fromCache:false,hasPendingWrites:false},snap=(id,v)=>({id,exists:!!v,data:()=>v,metadata:meta});
const doc=p=>({set:async v=>guarda({...D,[p]:v}),delete:async()=>{const n={...D};delete n[p];guarda(n)},
  onSnapshot(f){const g=()=>f(snap(p.split('/').pop(),D[p]));oyen.add(g);queueMicrotask(g);return()=>oyen.delete(g)}});
const op={'>=':(a,b)=>a>=b,'<':(a,b)=>a<b};
const col=(p,fs=[],o)=>{const lee=()=>{let x=Object.keys(D).filter(k=>k.startsWith(p+'/')&&!k.slice(p.length+1).includes('/')).map(k=>snap(k.slice(p.length+1),D[k])).filter(s=>fs.every(([c,q,v])=>op[q](s.data()[c],v)));if(o)x.sort((a,b)=>a.data()[o]<b.data()[o]?-1:1);return{docs:x,size:x.length,metadata:meta}};
  return{where:(c,q,v)=>col(p,[...fs,[c,q,v]],o),orderBy:c=>col(p,fs,c),get:async()=>lee(),onSnapshot(f){const g=()=>f(lee());oyen.add(g);queueMicrotask(g);return()=>oyen.delete(g)}}};
// En el celular abre "compartir"; si no se puede, lo descarga. Devuelve false si lo cancelas
const bajar=async({filename,data})=>{const ext=filename.split('.').pop(),f=new File([data],filename,{type:{json:'application/json',png:'image/png',txt:'text/plain'}[ext]||'text/csv'}),ios=/iPhone|iPad/.test(navigator.userAgent);
  if((ios||/Android/.test(navigator.userAgent)&&ext!=='png')&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);return true};
// Copia de seguridad: recuerda cuándo fue la última y si algo cambió desde entonces
const huella=()=>{const s=JSON.stringify(D);let h=5381;for(let i=0;i<s.length;i++)h=h*33^s.charCodeAt(i);return s.length+'.'+(h>>>0)},ngas=()=>Object.keys(D).filter(k=>k.includes('/gastos/')).length;
const ultima=()=>{try{return JSON.parse(localStorage.getItem('copia'))||null}catch{return null}},diasDe=t=>{const a=new Date(t),b=new Date();a.setHours(0,0,0,0);b.setHours(0,0,0,0);return Math.round((b-a)/864e5)};
let pinta=()=>{};
window.copia={falta(){const u=ultima(),n=ngas();if(!u)return n>=5?'Tienes '+n+' gastos solo en este celular. ¿Hacemos una copia?':'';const d=diasDe(u.t);return d>=7&&u.h!==huella()?'Tu última copia fue hace '+d+' días. ¿Hacemos otra?':''},
  async hacer(){const h=huella(),n=new Date(),f=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');let ok=false,m='';
    try{ok=await bajar({filename:'mis-gastos-copia-'+f+'.txt',data:JSON.stringify({app:LL,datos:D})})}catch{m='No se pudo hacer la copia.'}
    if(ok)localStorage.setItem('copia',JSON.stringify({t:Date.now(),h}));pinta(m);return ok}};
const cosas={db:{doc,collection:p=>col(p)},user:{id:async()=>'yo'},downloads:{save:bajar}};
window.claude={use:async n=>cosas[n]||null};
addEventListener('storage',e=>{if(e.key===LL){try{D=JSON.parse(e.newValue)||{}}catch{D={}}avisa()}});
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator){const S=navigator.serviceWorker,habia=S.controller;S.register('sw.js').catch(()=>{});
  // Si llega una versión nueva y no estás escribiendo nada, la muestra de una vez
  S.addEventListener('controllerchange',()=>{if(habia&&!document.getElementById('a-monto')?.value&&!document.querySelector('dialog[open]'))location.reload()})}
addEventListener('DOMContentLoaded',()=>{
  const $=i=>document.getElementById(i),di=t=>$('cres').textContent=t;let listo=null,rotulo=$('cs').textContent;
  // Archivo que solo suma gastos: no toca lo que ya hay y se salta los que ya están (misma fecha y monto)
  const sumar=gs=>{const ya=new Set(Object.keys(D).filter(k=>k.includes('/gastos/')).map(k=>D[k].f+'|'+D[k].c)),n={};let rep=0;for(const [id,g] of Object.entries(gs)){if(!/^[\w-]{1,60}$/.test(id)||!Number.isInteger(g.c)||g.c<=0||!/^\d{4}-\d\d-\d\d$/.test(g.f))throw 0;const k='data/users/yo/listas/gastos/'+id;if(D[k]||ya.has(g.f+'|'+g.c))rep++;else n[k]={c:g.c,cat:String(g.cat),t:String(g.t||'').slice(0,80),md:String(g.md||''),f:g.f,ts:+g.ts||Date.now()}}return{n,rep}};
  pinta=(m='')=>{const u=ultima(),d=u&&diasDe(u.t);$('cul').textContent=!u?'Todavía ninguna':d===0?'Hoy':d===1?'Ayer':'Hace '+d+' días';$('cng').textContent=ngas();if(m)di(m)};pinta();oyen.add(()=>pinta());
  $('cg').onclick=async()=>{if(await window.copia.hacer())di('Copia hecha. Guárdala fuera de este celular: en Drive, en tu correo o en tu chat de WhatsApp.')};
  $('cr').onclick=()=>$('cf').click();
  $('cf').onchange=async()=>{const f=$('cf').files[0];$('cf').value='';if(!f)return;try{const j=JSON.parse(await f.text());$('cs').textContent=rotulo;if(j.app==='mis-gastos-sumar'){const {n,rep}=sumar(j.gastos),c=Object.keys(n).length,s=(Object.values(n).reduce((a,g)=>a+g.c,0)/100).toFixed(2);listo=c?()=>({...D,...sumar(j.gastos).n}):null;$('cs').hidden=!c;$('cs').textContent='Sumar gastos';di(c?'Hay '+c+' gastos nuevos por S/ '+s+(rep?' ('+rep+' ya los tenías)':'')+'. Se suman sin borrar nada.':'Ya tienes todos estos gastos.');return}
    if(j.app!==LL||!j.datos||typeof j.datos!=='object')throw 0;listo=j.datos;di('La copia tiene '+Object.keys(listo).filter(k=>k.includes('/gastos/')).length+' gastos. Reemplazará lo que hay en este celular.');$('cs').hidden=false}catch{listo=null;$('cs').hidden=true;di('Ese archivo no es una copia de Mis gastos.')}};
  $('cs').onclick=()=>{try{const suma=typeof listo==='function';guarda(suma?listo():listo);di(suma?'Listo, gastos sumados.':'Copia restaurada.')}catch{di('No se pudo restaurar.')}$('cs').hidden=true}});
}
