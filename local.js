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
const bajar=async({filename,data})=>{const f=new File([data],filename,{type:filename.endsWith('json')?'application/json':'text/csv'});
  if(/iPhone|iPad|Android/.test(navigator.userAgent)&&navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(e=>{if(e.name!=='AbortError')throw e});
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)};
const cosas={db:{doc,collection:p=>col(p)},user:{id:async()=>'yo'},downloads:{save:bajar}};
window.claude={use:async n=>cosas[n]||null};
addEventListener('storage',e=>{if(e.key===LL){try{D=JSON.parse(e.newValue)||{}}catch{D={}}avisa()}});
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator){const S=navigator.serviceWorker,habia=S.controller;S.register('sw.js').catch(()=>{});
  // Si llega una versión nueva y no estás escribiendo nada, la muestra de una vez
  S.addEventListener('controllerchange',()=>{if(habia&&!document.getElementById('a-monto')?.value&&!document.querySelector('dialog[open]'))location.reload()})}
addEventListener('DOMContentLoaded',()=>{
  const $=i=>document.getElementById(i),di=t=>$('cres').textContent=t;let listo=null;
  $('cg').onclick=()=>bajar({filename:'mis-gastos-copia.json',data:JSON.stringify({app:LL,datos:D})}).catch(()=>di('No se pudo guardar la copia.'));
  $('cr').onclick=()=>$('cf').click();
  $('cf').onchange=async()=>{const f=$('cf').files[0];$('cf').value='';if(!f)return;try{const j=JSON.parse(await f.text());if(j.app!==LL||!j.datos||typeof j.datos!=='object')throw 0;listo=j.datos;di('La copia tiene '+Object.keys(listo).filter(k=>k.includes('/gastos/')).length+' gastos. Reemplazará lo que hay en este celular.');$('cs').hidden=false}catch{listo=null;$('cs').hidden=true;di('Ese archivo no es una copia de Mis gastos.')}};
  $('cs').onclick=()=>{try{guarda(listo);di('Copia restaurada.')}catch{di('No se pudo restaurar.')}$('cs').hidden=true}});
}
