// Datos: cuenta, prendas, outfits, ajustes y fotos en Supabase. La clave es pública; el acceso lo controlan las políticas de la base
const sb=supabase.createClient('https://jmqtzqpqwqpwjpuoihnz.supabase.co','sb_publishable_Irp6A6XT1k07z5HTu-QriA_ZChx3q7K');
const CATS=['Bodies','Remeras','Enteritos','Pantalones','Abrigos','Medias','Calzado','Gorros','Extras'];
// tipo: [nombre, categoría, silueta, plural en la estantería]
const TIPOS={bodyC:['Body manga corta','Bodies','bodyC'],bodyL:['Body manga larga','Bodies','bodyL'],remC:['Remera manga corta','Remeras','bodyC'],remL:['Remera manga larga','Remeras','bodyL'],ent:['Enterito','Enteritos','ent'],pan:['Pantalón','Pantalones','pan'],sho:['Short','Pantalones','sho'],abr:['Abrigo','Abrigos','abr'],med:['Medias','Medias','med'],zap:['Calzado','Calzado','zap'],gor:['Gorro','Gorros','gor'],som:['Sombrero','Gorros','som'],man:['Mantita','Extras','man','Mantitas'],mus:['Muselina o paño','Extras','man','Muselinas y paños'],toa:['Toalla','Extras','toa','Toallas'],bab:['Babero','Extras','otro','Baberos'],cam:['Ropa de cama','Extras','man','Ropa de cama'],pel:['Peluche','Extras','pel','Peluches'],jug:['Juguete','Extras','jug','Juguetes'],lib:['Libro','Extras','lib','Libros'],lac:['Lactancia','Extras','otro','Lactancia'],hig:['Higiene y baño','Extras','otro','Higiene y baño'],pas:['Paseo','Extras','otro','Paseo'],equ:['Equipamiento','Extras','otro','Equipamiento'],otro:['Otro','Extras','otro','Otros']};
// Talles en meses [desde, hasta]. El calzado va por número y no se compara con la edad
const TALLES={RN:[0,1],'0-3 meses':[0,3],'3-6 meses':[3,6],'6-9 meses':[6,9],'9-12 meses':[9,12],'12-18 meses':[12,18],'18-24 meses':[18,24],'2 años':[24,36],'3 años':[36,48]};
const COLORES={Blanco:'#f7f3ea',Crudo:'#ecdcb9',Gris:'#b0b3b9',Negro:'#35313a',Rosa:'#f4b8b4',Rojo:'#d23c43',Coral:'#ee7358',Amarillo:'#f2c14e',Verde:'#5d8f6c',Celeste:'#a9d4ea',Azul:'#34609a',Violeta:'#9a7bb8','Marrón':'#a9774f'};
let D=[],looks=[],ajustes={nacimiento:null},hogar=null,yo=null;
const limpio=t=>String(t).replace(/[<>&"]/g,'').trim(),ok=async q=>{const{data,error}=await q;if(error)throw error;return data};
const edad=()=>{if(!ajustes.nacimiento)return null;const[a,m,d]=ajustes.nacimiento.split('-').map(Number),h=new Date();return Math.max(0,(h.getFullYear()-a)*12+h.getMonth()+1-m-(h.getDate()<d?1:0))};
// Fecha local, no UTC. Una prenda marcada "todavía le queda" no vuelve a avisar hasta la fecha guardada en `queda`
const fecha=(dias=0)=>{const d=new Date();d.setDate(d.getDate()+dias);return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
const chico=g=>!isX(g)&&!(g.queda>=fecha())&&!!TALLES[g.s]&&edad()!==null&&edad()>TALLES[g.s][1];
const peso=(t,a)=>EX.includes(t)?0:Math.max(0,{bodyC:1,bodyL:2,ent:3,pan:2,sho:1,abr:3,med:1,zap:1,gor:1,som:0}[t]+(a==='Abrigado'?{ent:3,abr:1,pan:1,bodyL:1}[t]??0:a==='Fresco'&&/^(ent|abr|bodyL|pan)$/.test(t)?-1:0));

// Fila de la base <-> prenda que usan el dibujo y las reglas
function deFila(r){const t=TIPOS[r.tipo][2],c=r.calce||{},claro=parseInt(r.color_hex.slice(1),16)>0xb0b0b0;
 return{id:r.id,n:limpio(r.nombre),tipo:r.tipo,cat:TIPOS[r.tipo][1],t,s:r.talle,q:r.cantidad,f:r.tela.toLowerCase(),tela:r.tela,oc:r.ocasiones,ab:r.abrigo,e:r.estado,col:r.color,c:r.color_hex,p:r.estampado,d:claro?'#4d79b5':'#fff',cr:r.creado,lu:r.lugar,cj:r.conjunto||'',no:r.notas,foto:r.foto,original:r.original,mascara:r.mascara,recorte:r.recorte,dibujo:r.dibujo,db:c.db||null,w:peso(t,r.abrigo),r:c.r||1,bx:c.bx||null,k:c.k||100,y:c.y||0,o:c.o??/^rem/.test(r.tipo),rot:c.rot||0,pts:c.pts||null,queda:c.queda||null}}
const aFila=g=>({nombre:limpio(g.n).slice(0,60)||TIPOS[g.tipo][0],tipo:g.tipo,talle:g.s,cantidad:g.q,tela:g.tela,ocasiones:g.oc,abrigo:g.ab,estado:g.e,color:g.col,color_hex:g.c,estampado:g.p,lugar:g.lu,notas:g.no,conjunto:g.cj||'',foto:g.foto||null,original:g.original||null,mascara:g.mascara||null,recorte:g.recorte||null,dibujo:g.dibujo||null,calce:{db:g.dibujo?g.db:null,r:g.r,bx:g.bx,k:g.k,y:g.y,o:g.o,rot:g.rot,pts:g.pts,queda:g.queda||null}});

// Fotos: cada archivo tiene nombre único, así que se baja una vez y queda en el teléfono
const urls={};
// Los enlaces temporales se piden todos juntos: cada foto baja con un solo pedido. Si el servidor frena o el enlace venció, reintenta de a poco
let firmas={};
async function firmar(l){firmas={};if(!l.length)return;try{const r=await ok(sb.storage.from('fotos').createSignedUrls(l,600));for(const x of r)if(x.signedUrl)firmas[x.path]=x.signedUrl}catch(e){console.warn(e)}}
async function bajar(p){if(firmas[p])try{const r=await fetch(firmas[p]);if(r.ok)return await r.blob();if(r.status===429)await new Promise(z=>setTimeout(z,800+Math.random()*800))}catch{}
 try{return await ok(sb.storage.from('fotos').download(p))}catch(e){if(!navigator.onLine)throw e;await new Promise(z=>setTimeout(z,1500));return ok(sb.storage.from('fotos').download(p))}}
async function archivo(p){let c=null,r=null;try{c=await caches.open('inventario-fotos');r=await c.match('/f/'+p)}catch{}if(r)return r.blob();const b=await bajar(p);try{await c?.put('/f/'+p,new Response(b))}catch{}return b}
const verFoto=async p=>urls[p]??=URL.createObjectURL(await archivo(p));
async function subir(b){const p=`${hogar.id}/${crypto.randomUUID()}.${b.type.split('/')[1]}`;await ok(sb.storage.from('fotos').upload(p,b,{contentType:b.type}));try{await(await caches.open('inventario-fotos')).put('/f/'+p,new Response(b))}catch{}return p}
const tirar=l=>{l=l.filter(Boolean);if(l.length){sb.storage.from('fotos').remove(l).catch(()=>{});caches.open('inventario-fotos').then(c=>l.forEach(p=>c.delete('/f/'+p))).catch(()=>{})}};
// archivo guardado -> imagen lista para mostrar: recorte limpio (inventario), dibujo o foto calzada (vestidor)
const VER=[['recorte','rec'],['dibujo','dib'],['foto','img']];
// La foto calzada solo hace falta si no hay dibujo; los extras no van al vestidor
const falta=(g,k,v)=>g[k]&&!g[v]&&!(k==='foto'&&(g.dibujo&&g.db||g.recorte&&isX(g)));
let turno=0;
// Baja primero lo que se está viendo: los dibujos o las fotos
const primero=f=>location.hash==='#vestidor'||como==='dibujo'?Math.max(0,f.findIndex(x=>x[2]!=='rec')):0;
async function cargar(){const n=++turno,[h,p,o,a]=await limite(Promise.all([ok(sb.from('hogares').select('id').single()),ok(sb.from('prendas').select('*').order('creado',{ascending:false})),ok(sb.from('outfits').select('id,prendas').order('creado')),ok(sb.from('ajustes').select('nacimiento').maybeSingle())]),2e4);
 if(n!==turno)return;hogar=h;D=p.map(deFila);looks=o.map(x=>({id:x.id,w:x.prendas}));ajustes=a||{nacimiento:null};
 for(const g of D)for(const[k,v]of VER)if(urls[g[k]])g[v]=urls[g[k]];todo();
 const f=VER.flatMap(([k,v])=>D.filter(g=>falta(g,k,v)).map(g=>[g,k,v]));let i=0,mal=0;if(f.length){const c=await caches.open('inventario-fotos').catch(()=>null),ya=new Set((await c?.keys()||[]).map(r=>decodeURIComponent(new URL(r.url).pathname.slice(3))));await firmar(f.map(([g,k])=>g[k]).filter(p=>!ya.has(p)))}await Promise.all(Array.from({length:16},async()=>{while(f.length&&n===turno){const[g,k,v]=f.splice(primero(f),1)[0];i++;try{g[v]=await verFoto(g[k])}catch{mal++}if(i%12===0)todo()}}));if(n===turno&&i)todo();if(mal)decir('No pude bajar '+mal+(mal===1?' foto.':' fotos.'))}

// nuevas: {foto,original,mascara,recorte,dibujo} con los archivos que cambiaron
async function guardarPrenda(g,nuevas={}){const k=Object.keys(nuevas).filter(x=>nuevas[x]),sub=[],viejas=[];
 try{const r=await Promise.allSettled(k.map(x=>subir(nuevas[x])));r.forEach((x,i)=>{if(x.status==='fulfilled'){sub.push(x.value);if(g[k[i]])viejas.push(g[k[i]]);g[k[i]]=x.value}});const f=r.find(x=>x.status==='rejected');if(f)throw f.reason;
  const q=g.id?sb.from('prendas').update(aFila(g)).eq('id',g.id):sb.from('prendas').insert(aFila(g)),d=deFila(await ok(q.select().single()));
  for(const[k,v]of VER)if(falta(d,k,v))d[v]=await verFoto(d[k]).catch(()=>null);const i=D.findIndex(x=>x.id===d.id);turno++;i<0?D.unshift(d):D[i]=d;tirar(viejas);return d}
 catch(e){tirar(sub);throw e}}
// Los archivos se borran aparte, cuando ya no se puede deshacer
async function borrarPrenda(g){await ok(sb.from('prendas').delete().eq('id',g.id));turno++;D=D.filter(x=>x.id!==g.id)}
const tirarFotos=g=>tirar([g.foto,g.original,g.mascara,g.recorte,g.dibujo]);
async function recuperarPrenda(g,i){await ok(sb.from('prendas').insert({...aFila(g),id:g.id,creado:g.cr}));turno++;if(!D.some(x=>x.id===g.id))D.splice(i,0,g)}
async function cambiar(g,c){await ok(sb.from('prendas').update(c).eq('id',g.id));if(c.estado)g.e=c.estado}
async function marcarQueda(g,hasta){await cambiar(g,{calce:aFila({...g,queda:hasta}).calce});g.queda=hasta}
// Pasa n unidades a otro estado en una prenda aparte. Las fotos se copian: cada prenda borra las suyas
async function separar(g,n,e){const a={};await Promise.all(['foto','original','mascara','recorte','dibujo'].filter(k=>g[k]).map(async k=>{a[k]=await archivo(g[k])}));
 const d=await guardarPrenda({...g,id:null,foto:null,original:null,mascara:null,recorte:null,dibujo:null,q:n,e},a);try{await sumar(g,-n)}catch(x){await borrarPrenda(d).then(()=>tirarFotos(d)).catch(()=>{});throw x}return d}
const sumar=async(g,d)=>{g.q=await ok(sb.rpc('sumar',{prenda:g.id,delta:d}))};
async function guardarOutfit(w){const r=await ok(sb.from('outfits').insert({prendas:w}).select('id,prendas').single());looks.push({id:r.id,w:r.prendas})}
async function borrarOutfit(id){await ok(sb.from('outfits').delete().eq('id',id));looks=looks.filter(l=>l.id!==id)}
async function guardarAjustes(a){await ok(sb.from('ajustes').upsert({hogar_id:hogar.id,...a}));ajustes=a}
