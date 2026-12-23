// Lee el monto y la fecha de una foto de boleta. La foto se lee en este celular: no se envía ni se guarda.
{
const $=i=>document.getElementById(i),MESES=['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
const cargar=src=>new Promise((ok,mal)=>{if(document.querySelector('script[src="'+src+'"]'))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();mal(Error('red'))};document.head.append(s)});
const iso=(a,m,d)=>{a=+a<100?2000+ +a:+a;const f=new Date(a,m-1,d),h=new Date();if(f.getMonth()!==m-1||f.getDate()!==+d||f>h||h-f>4e10)return'';return a+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0')};
const fechaDe=t=>{let m;if(m=t.match(/\b(20\d\d)[-\/.](\d{1,2})[-\/.](\d{1,2})\b/))return iso(m[1],+m[2],+m[3]);if(m=t.match(/\b(\d{1,2})\s?[-\/.]\s?(\d{1,2})\s?[-\/.]\s?(20\d\d|\d\d)\b/))return iso(m[3],+m[2],+m[1]);
  if(m=t.match(/\b(\d{1,2})\s*(?:DE\s+)?(ENE|FEB|MAR|ABR|MAY|JUN|JUL|AGO|SEP|SET|OCT|NOV|DIC)[A-Z]*\.?,?\s*(?:DEL?\s+)?(20\d\d)/))return iso(m[3],MESES.indexOf(m[2]==='SET'?'SEP':m[2])+1,+m[1]);return''};
// QR de los comprobantes electrónicos: RUC|tipo|serie|número|IGV|total|fecha|...
function deQR(t){const c=String(t).split('|').map(x=>x.trim());if(c.length<5||!/^\d{11}$/.test(c[0]))return null;if(!/^0?[13]$|^12$/.test(c[1]))return{otro:true};
  const d=c.findIndex((x,i)=>i>3&&/^(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[-\/]\d{1,2}[-\/]\d{4})/.test(x)),i=d>0?d-1:/-/.test(c[2])?4:5,n=+String(c[i]).replace(/,(?=\d{3})/g,'').replace(',','.');
  return n>0?{c:Math.round(n*100),f:d>0?fechaDe(c[d]):'',seguro:true}:null}
function montos(l){const r=[];l=l.replace(/\bS\s?[\/7|I]\s?\.?\s*(?=\d)/g,' S/ ').replace(/(\d)\s?([.,])\s?(\d\d)(?!\d)/g,'$1$2$3');for(const m of l.matchAll(/(^|[^\d.,])(\d{1,3}(?:[,.' ]\d{3})+|\d{1,6})[.,](\d{2})(?![\d%]|[.,]\d)/g))r.push(+m[2].replace(/\D/g,'')*100+ +m[3]);return r.filter(x=>x>0)}
function deTexto(t){const T=t.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),L=T.split('\n').map(x=>x.trim()).filter(Boolean),no=/SUB\s*-?\.?\s*T|GRAV|EXONER|INAFE|I\.?G\.?V|DESC|DSCTO|AHORR|ITEM|ARTIC|VUELTO|CAMBIO|REDON|ICBPER|PUNTO|GRATUI|RECARGO|ANTICIPO/;
  let f='';for(const l of [...L.filter(l=>/FECHA|EMISI/.test(l)),...L]){if(/VENC/.test(l)&&!/EMISI/.test(l))continue;if(f=fechaDe(l))break}
  if(/YAPE|PLIN\b|PLINEASTE/.test(T)){const m=T.match(/S\s?\/\s?\.?\s*(\d{1,3}(?:,\d{3})+|\d+)(?:[.,](\d{2}))?(?!\d)/);if(m)return{c:+m[1].replace(/,/g,'')*100+ +(m[2]||0),f,seguro:true}}
  let mejor=null;L.forEach((l,i)=>{if(!/T\s?[O0Q]\s?T\s?A\s?[L1I|]|A PAGAR|IMPORTE/.test(l)||no.test(l))return;let a=montos(l);if(!a.length&&L[i+1]&&!/[A-Z]{3}/.test(L[i+1].replace(/SOLES|PEN/,'')))a=montos(L[i+1]);if(!a.length)return;
    const p=(/T\s?[O0Q]\s?T\s?A\s?[L1I|]/.test(l)?2:0)+(/PAGAR|IMPORTE/.test(l)?1:0),c=a[a.length-1];if(!mejor||p>mejor.p||p===mejor.p&&c>mejor.c)mejor={p,c}});
  if(mejor)return{c:mejor.c,f,seguro:true};
  const x=L.filter(l=>!no.test(l)&&!/EFECTIVO|RECIBIDO|ENTREG/.test(l)&&/S\s?\//.test(l)).flatMap(montos);return x.length?{c:Math.max(...x),f,seguro:false}:null}
const lienzo=(b,x,y,w,h,max)=>{const e=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*e);c.height=Math.round(h*e);const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,x,y,w,h,0,0,c.width,c.height);return c};
async function buscarQR(b){
  if('BarcodeDetector'in window)try{for(const r of await new BarcodeDetector({formats:['qr_code']}).detect(b)){const q=deQR(r.rawValue);if(q)return q}}catch{}
  await cargar('lectores/jsQR.js');const W=b.width,H=b.height,ve=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height),r=jsQR(d.data,c.width,c.height,{inversionAttempts:'dontInvert'});return r&&deQR(r.data)};
  const zonas=[[0,0,W,H,900],[0,0,W,H,1700]];for(let y=0;y<3;y++)for(let x=0;x<2;x++)zonas.push([x*W*.4,y*H*.25,W*.6,H*.5,1100]);
  for(const z of zonas){const q=ve(lienzo(b,...z));if(q)return q;await new Promise(r=>setTimeout(r))}return null}
// Empareja la luz de la foto para que las sombras no tapen las letras
function limpiar(b){const c=lienzo(b,0,0,b.width,b.height,2000),g=c.getContext('2d'),w=c.width,h=c.height,p=document.createElement('canvas'),q=document.createElement('canvas');p.width=Math.max(8,w/40|0);p.height=Math.max(8,h/40|0);p.getContext('2d').drawImage(c,0,0,p.width,p.height);q.width=w;q.height=h;const k=q.getContext('2d',{willReadFrequently:true});k.imageSmoothingQuality='high';k.drawImage(p,0,0,w,h);
  const a=g.getImageData(0,0,w,h),f=k.getImageData(0,0,w,h).data,d=a.data;for(let i=0;i<d.length;i+=4){const v=d[i]*.3+d[i+1]*.59+d[i+2]*.11,o=f[i]*.3+f[i+1]*.59+f[i+2]*.11,z=o<90?v:Math.max(0,Math.min(255,(v/o-.45)*470));d[i]=d[i+1]=d[i+2]=z}g.putImageData(a,0,0);return c}
let obrero=null;
async function leerTexto(b,avisa){await cargar('lectores/tesseract.min.js');const base=new URL('lectores/',location.href).href;
  obrero??=Tesseract.createWorker('spa',1,{workerPath:base+'worker.min.js',corePath:base+'core',langPath:base.slice(0,-1),workerBlobURL:false,gzip:true,logger:m=>obrero?.avisa?.(m)});
  let w;try{obrero.avisa=avisa;w=await obrero}catch(e){obrero=null;throw e}const c=limpiar(b);let r=null;
  for(const m of ['6','3']){await w.setParameters({tessedit_pageseg_mode:m,preserve_interword_spaces:'1'});const x=deTexto((await w.recognize(c)).data.text);if(x?.seguro)return x;r=r||x}return r}
async function leer(a,avisa){const b=await createImageBitmap(a);try{const q=await buscarQR(b);if(q)return q;avisa({status:'texto'});return await leerTexto(b,avisa)}finally{b.close()}}
addEventListener('DOMContentLoaded',()=>{
  document.querySelector('.mt').insertAdjacentHTML('beforeend','<button type="button" id="fo" aria-label="Leer una boleta con la cámara"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.500" r="3.500"/></svg></button>');
  document.querySelector('.mt').insertAdjacentHTML('afterend','<p id="fs" role="status"></p>');document.body.insertAdjacentHTML('beforeend','<input type="file" id="ff" accept="image/*" hidden>');
  let puesta='',montoP='';const di=t=>$('fs').textContent=t,fecha=v=>{const d=$('a-fecha');d.value=v;d.dispatchEvent(new Event('input',{bubbles:true}))},hoyF=()=>{const h=new Date();return iso(h.getFullYear(),h.getMonth()+1,h.getDate())},limpia=()=>{if(!$('a-monto').value&&!$('fo').disabled)di('')};
  $('fo').onclick=e=>{e.preventDefault();$('ff').click()};
  $('cb').addEventListener('click',()=>setTimeout(limpia));$('tec').addEventListener('click',()=>{if(!$('fo').disabled)di('')});
  $('ff').onchange=async()=>{const a=$('ff').files[0];$('ff').value='';if(!a)return;$('fo').disabled=true;di('Leyendo la boleta…');if(puesta&&$('a-fecha').value===puesta)fecha(hoyF());puesta='';if(montoP&&$('a-monto').value===montoP)$('a-monto').value='';montoP='';
    try{const r=await leer(a,m=>{if(m.status==='texto')di('Leyendo el texto… la primera vez tarda un poco más.');else if(m.status==='recognizing text')di('Leyendo el texto… '+Math.round(m.progress*100)+'%')});
      if(r?.otro)di('Ese comprobante no es una boleta ni una factura. Escribe tú el monto.');
      else if(!r)di('No pude leer el total. Prueba con más luz y la boleta estirada, o escribe el monto.');
      else{const m=$('a-monto');m.value=montoP=(r.c/100).toFixed(2);m.dispatchEvent(new Event('input',{bubbles:true}));if(r.f)fecha(puesta=r.f);
        const f=r.f&&new Date(r.f+'T12:00').toLocaleDateString('es-PE',{day:'numeric',month:'short'});di((r.seguro?'Leí ':'Creo que es ')+'S/ '+m.value+(f?', '+f.replace('.',''):'')+'. Revisa y toca en qué fue.')}
    }catch(e){di(e?.message==='red'||!navigator.onLine?'La primera vez necesito internet para leer boletas. Escribe tú el monto.':'No pude abrir esa foto. Prueba con otra o escribe el monto.')}
    finally{$('fo').disabled=false}}});
}
