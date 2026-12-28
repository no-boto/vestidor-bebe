// Pantallas: cuenta, resumen, inventario, ficha y ajustes
const TELAS=['Algodón','Jersey','Lino','Jean','Lana','Polar','Otra'],OCAS=['Diario','Salida','Dormir','Especial'],EST=['En uso','Guardada','Para donar'],UNA={Bodies:'body',Remeras:'remera',Enteritos:'enterito',Pantalones:'pantalón',Abrigos:'abrigo',Medias:'par de medias',Calzado:'par de calzado',Gorros:'gorro'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),total=l=>l.reduce((n,g)=>n+g.q,0),pl=(n,a,b)=>n+' '+(n===1?a:b),tm=t=>t.replace(' meses',' m');
const op=(l,f)=>(f!==undefined?`<option value="">${f}</option>`:'')+l.map(x=>`<option>${x}</option>`).join('');
// Con una ventana abierta no se puede tocar Deshacer: el aviso espera a que se cierre
const vence=()=>{if($('toast').querySelector('button')&&document.querySelector('dialog[open]'))td=setTimeout(vence,4000);else callar()};
// En el vestidor del teléfono va sobre el piso de la habitación, para no tapar los botones
const lugarAviso=()=>{const e=$('toast'),v=!$('s-vestidor').hidden&&innerWidth<1000,r=v&&$('stage').getBoundingClientRect(),fila=v&&getComputedStyle(document.querySelector('.acc')).display==='flex';e.classList.toggle('piso',v);Object.assign(e.style,v?{bottom:innerHeight-r.bottom+(fila?64:12)+'px',right:innerWidth-r.right+12+'px',maxWidth:r.width-(fila?24:140)+'px'}:{bottom:'',right:'',maxWidth:''})};
// alFinal corre cuando el aviso se va sin que se haya tocado Deshacer
let td=0,final=null;const decir=(t,volver,alFinal)=>{callar();const e=$('toast');e.textContent=t;if(volver){const b=document.createElement('button');b.textContent='Deshacer';b.onclick=()=>{final=null;callar();volver()};e.append(b)}final=alFinal;e.showPopover?.();e.classList.add('si');td=setTimeout(vence,volver?8000:4000);lugarAviso()},callar=()=>{clearTimeout(td);const e=$('toast');e.classList.remove('si');if(e.matches(':popover-open'))e.hidePopover();const f=final;final=null;f?.()};
const motivo=e=>!navigator.onLine||/fetch|network|load failed/i.test(e?.message)?'No hay conexión. Probá de nuevo.':'No se pudo guardar. Probá de nuevo.';
const fallo=e=>{console.warn(e);decir(motivo(e))};
// Al redibujar una lista, el foco vuelve al mismo botón
const conFoco=f=>{const a=document.activeElement,c=a?.closest?.('#list,#items,#tabs,#lch,#na,#np,#pt,#occ,#foc,#chips'),s=c&&Object.entries(a.dataset).map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join('');f();if(s&&!a.isConnected){let n=c.querySelector(s);if(n?.disabled)n=n.parentElement.querySelector('button:not(:disabled)');n?.focus({preventScroll:true})}};
const todo=()=>{if(sinDatos&&hogar){sinDatos=false;ver()}conFoco(()=>{resumen();ropa();draw()});if($('vdlg').open)tarjeta()};

// Ventanas: "atrás" cierra la que está abierta en lugar de cambiar la pantalla de fondo
let volviendo=false;const paso=()=>{if(!history.state?.capa)history.pushState({capa:1},'')},modal=d=>{d.showModal();if(!volviendo)paso()};
addEventListener('popstate',()=>{const d=document.querySelector('dialog[open]');if(volviendo){volviendo=false;if(d)paso();return}if(!d||history.state?.capa)return;if(d===$('dlg')){cerrar();if(d.open)paso()}else d.close()});
for(const d of document.querySelectorAll('dialog'))d.addEventListener('close',()=>{if(history.state?.capa&&!volviendo&&!document.querySelector('dialog[open]')){volviendo=true;history.back()}});

// Resumen
const actual=()=>{const m=edad();if(m===null)return null;const k=Object.keys(TALLES).slice(1),i=k.findIndex(t=>m<TALLES[t][1]);return i<0?null:[k[i],k[i+1]]};
const hay=(c,t)=>total(D.filter(g=>g.cat===c&&g.s===t&&g.e!=='Para donar'));
const barras=(t,max)=>CATS.filter(c=>c!=='Extras'&&c!=='Calzado').map(c=>{const n=hay(c,t);return`<button class="need" data-c="${c}" data-t="${t}"><span>${c}</span><i><u style="width:${n/max*100}%"></u></i><span>${n}</span></button>`}).join('');
function resumen(){const m=edad(),a=actual(),T=D.filter(g=>g.e!=='Para donar'),don=total(D)-total(T),ropa=T.filter(g=>!isX(g)),x=T.filter(isX),max=Math.max(1,...CATS.flatMap(c=>(a||[]).map(t=>hay(c,t))));
 const n=a?total(ropa.filter(g=>g.s===a[0])):0;$('find').textContent=!D.length?'Empezá a cargar la ropa':a?`${pl(n,'prenda','prendas')} en talle ${a[0]}`:`${pl(total(ropa),'prenda','prendas')} en el inventario`;
 $('tot').textContent=(D.length?`En total, ${pl(total(ropa),'prenda','prendas')}${x.length?' y '+pl(total(x),'extra','extras'):''}.${don?` Aparte, ${don} para donar.`:''}`:'La foto es opcional: podés anotar solo talle y cantidad.')+(m===null?'':` El bebé tiene ${pl(m,'mes','meses')}.`);
 $('falta').hidden=m!==null;
 $('talles').hidden=!a;if(a){$('ta').textContent='Talle actual: '+a[0];$('na').innerHTML=barras(a[0],max);$('tp').parentElement.hidden=!a[1];if(a[1]){$('tp').textContent='Próximo talle: '+a[1];$('np').innerHTML=barras(a[1],max)}}
 // Los gorros, las medias y el calzado no siguen los talles por edad: se cuentan aparte
 const P=Object.keys(TALLES).map(t=>[t,total(ropa.filter(g=>g.s===t))]).filter(x=>x[1]),tope=Math.max(1,...P.map(x=>x[1])),sin=total(ropa)-P.reduce((n,x)=>n+x[1],0);
 $('portalle').hidden=!P.length;$('ptx').textContent='En uso y guardado. Tocá una fila para ver el detalle.'+(sin?` Aparte, ${sin} sin talle por edad, como gorros, medias y calzado.`:'');
 $('pt').innerHTML=P.map(([t,c])=>`<button class="need" data-pt="${t}"><span>${t}</span><i><u style="width:${c/tope*100}%"></u></i><span>${c}</span></button>`).join('');
 const L=D.filter(g=>g.e==='En uso'&&chico(g));$('chicas').hidden=!L.length;$('lch').innerHTML=L.map(g=>`<div><span class="pic">${mini(g)}</span><span class="nm">${g.n}<small>${tm(g.s)}, ${g.q} en uso</small></span><button class="sec" data-chi="${g.id}" aria-label="Decidir qué hacer con ${g.n}">Decidir</button></div>`).join('')}

// Listado
const FIL=['fq','fc','ft','fo','fe'],sinTilde=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),TENGO='En uso o guardada';
// Orden de talles: por edad, después el calzado por número y al final lo que no tiene
const nTalle=s=>{const i=Object.keys(TALLES).indexOf(s);return i>=0?i:s?100+(+s||0):999},porNombre=(a,b)=>a.n.localeCompare(b.n,'es'),ORDEN={Recientes:null,Talle:(a,b)=>nTalle(a.s)-nTalle(b.s)||CATS.indexOf(a.cat)-CATS.indexOf(b.cat)||porNombre(a,b),'Categoría':(a,b)=>CATS.indexOf(a.cat)-CATS.indexOf(b.cat)||(isX(a)?TIPOS[a.tipo][0].localeCompare(TIPOS[b.tipo][0],'es'):0)||nTalle(a.s)-nTalle(b.s)||porNombre(a,b),Nombre:porNombre};
const ropa=()=>conFoco(listar);let lista=[];
// Cómo se ve el inventario: lista, galería o estantería de extras; y en todas, con el dibujo o con la foto
const guardado=(k,l)=>{try{const v=localStorage.getItem(k);if(l.includes(v))return v}catch{}return l[0]},recordar=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let vista=guardado('vista',['galeria','lista','estante']),como=guardado('como',['dibujo','foto']),estante='';
function verComo(){for(const b of document.querySelectorAll('[data-vista]'))b.setAttribute('aria-pressed',b.dataset.vista===vista);for(const b of document.querySelectorAll('[data-como]'))b.setAttribute('aria-pressed',b.dataset.como===como);$('s-inventario').dataset.v=vista}
const ponerVista=v=>{vista=v;recordar('vista',v);verComo();ropa()};
document.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.vista){ponerVista(d.vista);$('main').scrollTop=0}else if(d.como){como=d.como;recordar('como',como);verComo();todo()}else if('est'in d){estante=d.est;ropa()}});
const boton=(g,c,h)=>`<button class="${c}"${c==='obj'?` title="${g.n}"`:''} data-ed="${g.id}">${h}</button>`;
// Estantería: solo extras, agrupados por tipo y apoyados en estantes
function estantes(){const T=Object.keys(TIPOS).filter(t=>D.some(g=>isX(g)&&g.tipo===t));if(!T.includes(estante))estante='';
 const G=T.filter(t=>!estante||t===estante).map(t=>[t,D.filter(g=>g.tipo===t).sort(porNombre)]),L=G.flatMap(x=>x[1]);lista=L.map(g=>g.id);
 $('cnt').textContent=`${pl(L.length,'extra','extras')}, ${pl(total(L),'unidad','unidades')}`;$('th').hidden=true;
 const y=$('etipos')?.scrollLeft||0;$('list').innerHTML=L.length?`<div id="pared"><div id="etipos" role="group" aria-label="Tipo de extra">${['',...T].map(t=>`<button data-est="${t}" aria-pressed="${t===estante}">${t?TIPOS[t][3]:'Todo'}</button>`).join('')}</div>${G.map(([t,l])=>`<h2>${TIPOS[t][3]}</h2><div class="est">${l.map(g=>boton(g,'obj',`${mini(g)}<span class="oculto">${g.n}</span>${g.q>1?`<i>×${g.q}</i>`:''}`)).join('')}</div>`).join('')}<div id="piso"></div></div>`:'<p class="vacio">Todavía no hay extras. Tocá Agregar para cargar el primero.</p>';if($('etipos'))$('etipos').scrollLeft=y}
function listar(){if(vista==='estante')return estantes();const q=sinTilde($('fq').value).split(/\s+/).filter(Boolean),c=$('fc').value,t=$('ft').value,o=$('fo').value,e=$('fe').value,L=D.filter(g=>(!q.length||(x=>q.every(w=>x.includes(w)))(sinTilde([g.n,g.s,g.col,g.lu,g.tela,g.cat,TIPOS[g.tipo][0],g.cj&&'conjunto '+g.cj].join(' '))))&&(!c||g.cat===c||g.cat==='Extras'&&TIPOS[g.tipo][0]===c)&&(!t||g.s===t)&&(!o||g.oc.includes(o))&&(!e||(e===TENGO?g.e!=='Para donar':g.e===e))),raro=g=>g.e==='En uso'&&chico(g);
 if(ORDEN[$('ford').value])L.sort(ORDEN[$('ford').value]);lista=L.map(g=>g.id);
 const ts=[...new Set(D.map(g=>g.s).filter(Boolean))].sort((a,b)=>(TALLES[a]?.[0]??99+ +a)-(TALLES[b]?.[0]??99+ +b)||a.localeCompare(b));$('ft').innerHTML=op(t&&!ts.includes(t)?[t,...ts]:ts,'Talle');$('ft').value=t;
 $('cnt').textContent=`${pl(L.length,'artículo','artículos')}, ${pl(total(L),'unidad','unidades')}`;$('chips').innerHTML=[['fc',c],['ft',t],['fo',o],['fe',e]].filter(x=>x[1]).map(([i,v])=>`<button data-q="${i}" aria-label="Quitar filtro ${esc(v)}">${esc(v)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button>`).join('');$('clr').hidden=!(q.length||c||t||o||e);$('activos').hidden=$('clr').hidden;const nf=[c,t,o,e].filter(Boolean).length;$('masf').textContent=nf?`Filtros (${nf})`:'Filtros';$('th').hidden=!L.length||vista!=='lista';
 const nada=`<p class="vacio">${D.length?'Nada coincide con esos filtros.':'Todavía no hay nada. Tocá Agregar para cargar la primera prenda.'}</p>`;
 if(vista==='galeria'){$('list').innerHTML=L.length?`<div class="gal">${L.map(g=>boton(g,'tar',`<span class="pic">${mini(g)}${g.q>1?`<i>×${g.q}</i>`:''}</span><b>${g.n}</b><small>${esc([TIPOS[g.tipo][0],tm(g.s)].filter(Boolean).join(', '))}</small>${raro(g)?'<small class="warn">Quizás chica</small>':g.e==='En uso'?'':`<small>${g.e}</small>`}`)).join('')}</div>`:nada;return}
 $('list').innerHTML=L.map(g=>{const u=(isX(g)?TIPOS[g.tipo][0]:g.cat)+(g.lu?', '+esc(g.lu):'');return`<div class="r"><button class="pic" data-ed="${g.id}" tabindex="-1" aria-label="Ver ${g.n}">${mini(g)}</button><button class="nm" data-ed="${g.id}">${g.n}<small>${u}</small><small class="meta">${[tm(g.s),g.f].filter(Boolean).map(esc).join(', ')}${(g.s||g.f)&&(raro(g)||g.e!=='En uso')?', ':''}${raro(g)?'<span class="warn">quizás chica</span>':g.e==='En uso'?'':g.e.toLowerCase()}</small>${g.cj?`<small class="cj">Conjunto: ${esc(g.cj)}</small>`:''}</button><span class="c tag">${esc(tm(g.s))}</span><span class="c">${esc(g.tela)}</span><span class="c">${g.oc.join(', ')}</span><span class="c tag${raro(g)?' warn':''}">${raro(g)?'Quizás chica':g.e}</span><span class="q"><span class="oculto">Cantidad: </span>×${g.q}</span></div>`}).join('')||nada}
// Al filtrar desde abajo, vuelve al primer resultado
for(const i of FIL)$(i).oninput=()=>{ropa();const m=$('main'),y=m.scrollTop+$('s-inventario').firstElementChild.getBoundingClientRect().bottom-m.getBoundingClientRect().top+18;if(m.scrollTop>y)m.scrollTop=y};$('chips').onclick=e=>{const b=e.target.closest('button');if(b){$(b.dataset.q).value='';ropa();($('chips').querySelector('button')||$('fq')).focus({preventScroll:true})}};
$('ford').innerHTML=op(Object.keys(ORDEN));try{const o=localStorage.getItem('orden');if(o in ORDEN)$('ford').value=o}catch{}$('ford').onchange=()=>{try{localStorage.setItem('orden',$('ford').value)}catch{}ropa()};
$('masf').onclick=()=>{const a=$('masf').getAttribute('aria-expanded')!=='true';$('masf').setAttribute('aria-expanded',a);document.querySelector('.tools').classList.toggle('abierto',a)};$('clr').onclick=()=>{for(const i of FIL)$(i).value='';ropa()};

// Ficha
// Dibujo o foto sin fondo, según lo elegido; si falta uno, se ve el otro
const cual=g=>(como==='dibujo'&&g.dib&&g.db?g.dib:g.rec)||g.dib,mini=g=>cual(g)?`<img src="${cual(g)}" alt="" loading="lazy" decoding="async">`:thumb({...g,dib:null});
// Card: es lo que se abre al tocar un artículo. Los campos aparecen recién al tocar Editar
let fila=[],visto=null;
const enFila=()=>fila.filter(i=>D.some(g=>g.id===i)),vecino=d=>{const L=enFila(),i=L.indexOf(visto);return i<0?null:L[i+d]||null};
const enlaces=t=>esc(t).replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener">${u.split('/')[2].replace(/^www\./,'')}</a>`);
function tarjeta(){const g=D.find(x=>x.id===visto);if(!g)return $('vdlg').close();const L=enFila(),i=L.indexOf(visto),m=mini(g),img=$('vf').querySelector('img');
 if(!(cual(g)&&img?.src===cual(g)))$('vf').innerHTML=m;$('vcomo').hidden=!(g.dibujo&&g.recorte);$('vn').textContent=g.n;
 $('vd').innerHTML=[['Tipo',TIPOS[g.tipo][0]],['Talle',g.s],['Cantidad',g.q],['Estado',g.e+(g.e==='En uso'&&chico(g)?', quizás chica':'')],['Dónde está',g.lu]].filter(x=>x[1]).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
 $('vt').innerHTML=enlaces(g.no||'');const J=conjuntoDe(g);$('vj').hidden=!J.length;if(J.length){$('vjn').textContent='Forma parte de un conjunto: '+g.cj;$('vjt').innerHTML=J.map(x=>`<button type="button" data-par="${x.id}"><span class="pic">${mini(x)}</span><span>${x.n}</span></button>`).join('');$('vjv').hidden=[g,...J].filter(x=>disponibles().includes(x)).length<2}$('pasos').hidden=i<0||L.length<2;$('nro').textContent=`${i+1} de ${L.length}`;$('ant').disabled=!vecino(-1);$('sig').disabled=!vecino(1)}
// Al abrir una ficha, baja ya mismo su foto y su dibujo
function verFicha(id){visto=id;tarjeta();const g=D.find(x=>x.id===id);for(const[k,v]of VER)if(g&&falta(g,k,v))verFoto(g[k]).then(u=>{g[v]=u;if(visto===id&&$('vdlg').open)tarjeta()}).catch(()=>{});if(!$('vdlg').open)modal($('vdlg'));$('vdlg').scrollTop=0}
// Vestir juntas: cierra la card, y recién con el historial en su lugar pasa al vestidor
$('vjt').onclick=e=>{const b=e.target.closest('button');if(b){verFicha(b.dataset.par);$('vn').focus({preventScroll:true})}};
$('vjv').onclick=()=>{const g=D.find(x=>x.id===visto);if(!g)return;ponerJuntas([g,...conjuntoDe(g)]);const ir=()=>{location.hash='vestidor';document.querySelector('nav a[href="#vestidor"]').focus({preventScroll:true})};if(history.state?.capa)addEventListener('popstate',ir,{once:true});else ir();$('vdlg').close()};
$('vno').onclick=()=>$('vdlg').close();$('vdlg').onclick=e=>{if(e.target===$('vdlg'))$('vdlg').close()};
$('ved').onclick=()=>{const g=D.find(x=>x.id===visto);if(g){abrir(g);$('vdlg').close()}};
$('vdlg').onclose=()=>{gesto=null;$('vc').style.transform='';if($('dlg').open)return;const n=$('list').querySelector(`[data-ed="${visto}"]:not([tabindex])`);if(n){n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})}};
// Pasar al próximo o al anterior con los filtros y el orden del listado: con las flechas o con el dedo, hacia la derecha va al próximo
const quieto=matchMedia('(prefers-reduced-motion:reduce)'),mover=(de,a,op)=>quieto.matches?Promise.resolve():$('vc').animate([{transform:`translateX(${de}px)`,opacity:op[0]},{transform:`translateX(${a}px)`,opacity:op[1]}],{duration:130,easing:'ease-out'}).finished.catch(()=>{});
let pasando=false,gesto=null;
async function irA(d,x=0){if(pasando||!vecino(d))return;pasando=true;await mover(x,d*110,[1,0]);pasando=false;const id=vecino(d);if(!$('vdlg').open||!id)return;verFicha(id);mover(-d*110,0,[0,1]);const b=$(d>0?'sig':'ant');if(b.disabled&&(document.activeElement===b||document.activeElement===document.body))$(d>0?'ant':'sig').focus()}
$('ant').onclick=()=>irA(-1);$('sig').onclick=()=>irA(1);
$('vdlg').addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();irA(d)}});
$('vdlg').addEventListener('pointerdown',e=>{gesto=e.pointerType==='touch'&&e.isPrimary&&!pasando&&!$('pasos').hidden?{id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,on:false}:null});
$('vdlg').addEventListener('pointermove',e=>{const q=gesto;if(!q||e.pointerId!==q.id)return;const x=e.clientX-q.x,y=e.clientY-q.y;if(!q.on){if(Math.hypot(x,y)<10)return;if(Math.abs(x)<Math.abs(y)*1.3){gesto=null;return}q.on=true;$('vdlg').setPointerCapture(e.pointerId)}q.dx=vecino(x>0?1:-1)?x:x/4;$('vc').style.transform=`translateX(${q.dx}px)`});
const soltar=(e,ok)=>{const q=gesto;if(!q||e.pointerId!==q.id)return;gesto=null;if(!q.on)return;$('vc').style.transform='';const x=e.clientX-q.x,d=x>0?1:-1;if(ok&&vecino(d)&&(Math.abs(x)>80||Math.abs(x)>30&&Math.abs(x)/(e.timeStamp-q.t)>.4))irA(d,q.dx);else mover(q.dx,0,[1,1])};
$('vdlg').addEventListener('pointerup',e=>soltar(e,true));$('vdlg').addEventListener('pointercancel',e=>soltar(e,false));

let cur=null,orig=null,mNueva=false,fotoNueva=false,cut0=null,ocs=[],colAuto=false;
const forma=()=>TIPOS[$('ftipo').value][2];
const chips=()=>conFoco(()=>{$('foc').innerHTML=OCAS.map(o=>`<button type="button" data-o="${o}" aria-pressed="${ocs.includes(o)}">${o}</button>`).join('')});
function tallesDe(v){const o=forma()==='zap'?Array.from({length:12},(_,i)=>String(i+14)):Object.keys(TALLES);$('ftalle').innerHTML=op(v&&!o.includes(v)?[...o,v]:o,'Sin indicar');$('ftalle').value=v||''}
const hex=()=>COLORES[$('fcol').value]||'#d9cbe0';
// Con otra foto u otra forma de prenda, el dibujo ya no corresponde
// El dibujo de un extra no depende del calce: sigue valiendo con otra foto u otro tipo de extra
const sirve=()=>!!cur?.dibujo&&(isX(cur)?EX.includes(forma()):!fotoNueva&&forma()===cur.t);
// El mismo nombre escrito con otras mayúsculas o sin tilde es el mismo conjunto
const conjuntos=()=>[...new Set(D.map(g=>g.cj).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')),nombreConjunto=v=>{const n=limpio(v);return conjuntos().find(c=>sinTilde(c)===sinTilde(n))||n};
function deFicha(){const t=forma(),x=EX.includes(t),con=!!cut;return{...(cur||{}),...(sirve()?{}:{dibujo:null,dib:null,db:null}),n:limpio($('fname').value)||TIPOS[$('ftipo').value][0],tipo:$('ftipo').value,t,s:x?'':$('ftalle').value,q:Math.max(1,Math.min(99,Math.round(+$('fcant').value)||1)),tela:$('ffab').value,f:$('ffab').value.toLowerCase(),oc:x?[]:ocs,ab:$('fab').value,e:$('fest').value,col:$('fcol').value,c:con?avg:hex(),p:$('fpat').value,d:parseInt((con?avg:hex()).slice(1),16)>0xb0b0b0?'#4d79b5':'#fff',lu:$('flu').value.trim(),no:$('fno2').value.trim(),cj:x?'':nombreConjunto($('fconj').value),img:cut,r:ratio,bx,k:x?100:+$('fsize').value,y:x?0:+$('fy').value,o:$('fout').checked,rot:+$('frot').value,pts:pts?{...pts}:cur?.pts||null,queda:cur&&cur.s===$('ftalle').value?cur.queda:null}}
function prev(){const t=forma(),x=EX.includes(t),b=BOX[t],g=deFicha();$('prev').setAttribute('viewBox',x?`${b[0]-10} ${b[1]-10} ${b[2]+20} ${b[3]+20}`:SLOT[t]==='cab'?'60 0 280 300':'60 190 280 310');$('prev').innerHTML=(x?'':baby([g]))+art(g);$('limpia').hidden=!!draft||!rec;if(rec&&$('limpia').src!==rec)$('limpia').src=rec;botones()}
let foto0='';const huella=()=>JSON.stringify([...$('form').querySelectorAll('input,select,textarea')].map(i=>i.type==='checkbox'?i.checked:i.value).concat(ocs))+(mNueva||fotoNueva),sucia=()=>huella()!==foto0,cerrar=()=>{if(!ocupado&&(!sucia()||confirm('¿Cerrar sin guardar los cambios?')))$('dlg').close()};
const listo=()=>!!(src&&M);
const POR={sho:'Es un jardinero, va sobre la remera',zap:'Es calzado abierto, deja ver las medias'};
function botones(){const x=EX.includes(forma()),c=!!cut;$('vest').hidden=draft==='cut'||(c&&x);$('vs').hidden=!c;if(!c)$('vest').open=true;$('fpt').disabled=!pts;$('fix').disabled=$('frot').disabled=$('g90').disabled=!listo();$('ajuste').hidden=!!draft||!c;$('fok').disabled=ocupado||!!antes;$('foto').textContent=antes?'Cancelar foto':c?'Cambiar foto':'Agregar foto';$('form').classList.toggle('sinfoto',!c&&!draft&&!M);$('fotra').disabled=ocupado||!!antes;for(const i of['fsize','fy'])$(i).parentElement.hidden=x;$('fout').parentElement.hidden=!forma().startsWith('body')&&!POR[forma()];$('foutx').textContent=POR[forma()]||'Se usa por fuera del pantalón';for(const i of['ftalle','fab','fconj'])$(i).parentElement.hidden=x;$('bloc').hidden=x;if(!draft){$('fix').hidden=!c;$('fpt').hidden=!c||!T[forma()]||sirve()}}
let ocupado=false;
// Mientras se recorta una foto se puede cancelar: la ficha vuelve a como estaba antes de elegirla
let antes=null;
function cancelarFoto(){const a=antes;if(!a)return;antes=null;job++;({src,M,C,cut,rec,pts,bx,ratio,avg,orig,sure,girado,flat,giro,mNueva,fotoNueva}=a.v);for(const i in a.campos)$(i).value=a.campos[i];mode(false);$('vest').open=a.abierto;$('dp').textContent='Foto cancelada. Podés guardar igual o elegir otra.';if(forma()!==a.t)$('ftipo').oninput();else prev();if(cur?.foto&&!listo())original(cur,job)}
function abrir(g){cur=g;ocupado=false;antes=null;$('dt').textContent=g?'Editar':'Agregar al inventario';$('fdel').hidden=!g;$('fotra').hidden=!!g;desarmar();$('fok').textContent='Guardar';
 $('ftipo').value=g?.tipo||'bodyC';$('fname').value=g?.n||'';tallesDe(g?g.s:actual()?.[0]);$('fcant').value=g?.q||1;$('ffab').value=g?g.tela:'Algodón';$('fab').value=g?.ab||'Media estación';$('fest').value=g?.e||'En uso';$('fcol').value=g?.col||'';$('fpat').value=g?.p||'';$('flu').value=g?.lu||'';$('fno2').value=g?.no||'';$('fconj').value=g?.cj||'';$('lconj').innerHTML=conjuntos().map(c=>`<option value="${esc(c)}"></option>`).join('');$('fsize').value=g?.k||100;$('fy').value=g?.y||0;$('frot').value=g?.rot||0;$('fout').checked=!!g?.o;ocs=[...(g?.oc||['Diario'])];chips();
 src=M=C=pts=orig=null;cut=cut0=g?.img||null;rec=g?.rec||null;$('vest').open=!cut&&!g?.foto;bx=g?.bx||null;ratio=g?.r||1;avg=g?.c||'#cccccc';$('de').textContent='';mNueva=fotoNueva=false;girado=true;colAuto=!g;sure=true;flat=false;$('dp').textContent='';mode(false);prev();const n=++job;foto0=huella();if(!$('dlg').open)modal($('dlg'));$('dlg').scrollTop=0;if(g?.foto)original(g,n)}
async function original(g,n){try{if(!cut){const u=await verFoto(g.foto);if(n!==job)return;cut=cut0=u;$('vest').open=false;mode(false);prev()}if(!g.original||!g.mascara)return;const[a,m]=await Promise.all([archivo(g.original),archivo(g.mascara)]),A=await lienzo(a),B=await lienzo(m);if(n!==job)return;const k=cut,r=rec;src=A;M=B;orig=a;bake();if(r&&rec)rec=r;if(!cut){cut=k}else if(g.pts&&T[forma()]&&forma()===g.t){pts={...g.pts};sure=true;fitOn()}cut0=cut;$('dp').textContent='';prev()}catch(e){console.warn(e);if(n===job)$('dp').textContent='No pude abrir la foto original. Los demás datos se editan igual.'}}
$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;$('de').textContent='';const im=new Image(),u=URL.createObjectURL(f),n=++job;
 im.onload=async()=>{URL.revokeObjectURL(u);if(n!==job)return;antes={t:forma(),abierto:$('vest').open,campos:Object.fromEntries(['fsize','fy','frot'].map(i=>[i,$(i).value])),v:{src,M,C,cut,rec,pts,bx,ratio,avg,orig,sure,girado,flat,giro,mNueva,fotoNueva}};const k=Math.min(1,900/Math.max(im.width,im.height));src=cv(Math.max(1,im.width*k|0),Math.max(1,im.height*k|0));cx(src).drawImage(im,0,0,src.width,src.height);const foto=src;
  $('fsize').value=100;$('fy').value=0;$('frot').value=0;orig=M=C=pts=bx=cut=rec=null;sure=girado=true;mode(false);fotoNueva=mNueva=true;prev();let simple=false,m;
  try{await luz();m=await segment(foto,t=>{if(n===job)$('dp').textContent=t})}catch(err){console.warn(err);if(n!==job)return;m=byColor(foto);simple=true}
  if(n!==job)return;M=m;antes=null;$('frot').value=straight();girado=false;bake();$('vest').open=!sure;if(cut){$('dp').textContent=simple?'No pude cargar el recorte bueno, usé uno simple. Corregilo con el dedo o probá de nuevo.':tip2();if(colAuto||!$('fcol').value)$('fcol').value=cercano(avg)}mode(false);if(cut&&simple)$('dp').textContent='No pude cargar el recorte bueno, usé uno simple. Corregilo con el dedo o probá de nuevo.';prev()};
 im.onerror=()=>{URL.revokeObjectURL(u);$('de').textContent='No pude abrir esa foto. Probá con JPG o PNG.'};im.src=u};
const tono=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b);return[d?((v===r?(g-b)/d:v===g?(b-r)/d+2:(r-g)/d+4)*60+360)%360:0,v?d/v:0,v]};
// Color por tono y no por mezcla: un jean gastado es azul, no gris ni violeta
const cercano=h=>{const[H,S,V]=tono(h);if(V<.25)return'Negro';if(S<.1)return V>.86?'Blanco':V>.35?'Gris':'Negro';return Object.keys(COLORES).filter(k=>!['Blanco','Gris','Negro'].includes(k)).map(k=>{const[a,s,v]=tono(COLORES[k]),d=Math.abs(H-a);return[k,Math.min(d,360-d)/60+Math.abs(S-s)*.3+Math.abs(V-v)]}).sort((p,q)=>p[1]-q[1])[0][0]};
const blob=(c,t,q)=>new Promise(r=>c.toBlob(r,t,q)),lienzo=async b=>{const u=URL.createObjectURL(b),i=new Image();i.src=u;await i.decode();const c=cv(i.width,i.height);cx(c).drawImage(i,0,0);URL.revokeObjectURL(u);return c};
$('foto').onclick=()=>antes?cancelarFoto():$('file').click();let girado=true;$('frot').oninput=()=>{girado=true;if(listo())bake()};$('g90').onclick=()=>{girado=true;giro=false;$('frot').value=((+$('frot').value+90+180)%360+360)%360-180;if(listo())bake()};for(const i of['fsize','fy','fout','fcol','fpat'])$(i).oninput=prev;$('fcol').onchange=()=>colAuto=false;
$('ffab').oninput=()=>{if(!cur&&/Lana|Polar/.test($('ffab').value))$('fab').value='Abrigado'};
$('ftipo').oninput=()=>{tallesDe($('ftalle').value);$('fout').checked=$('ftipo').value.startsWith('rem');pts=null;if(cut){if(listo()){if(girado)fitOn();else{$('frot').value=straight();bake()}}else if(!cur||forma()!==cur.t)bx=null}prev()};
$('foc').onclick=e=>{const o=e.target.dataset.o;if(o){ocs=ocs.includes(o)?ocs.filter(z=>z!==o):[...ocs,o];chips()}};
$('fno').onclick=cerrar;$('dlg').addEventListener('cancel',e=>{e.preventDefault();cerrar()});addEventListener('beforeunload',e=>{if($('dlg').open&&sucia())e.preventDefault()});
$('dlg').onclose=()=>{const v=cur&&D.some(g=>g.id===cur.id)&&cur.id;job++;src=M=C=pts=cur=orig=antes=null;ocupado=false;if(v)verFicha(v)};
$('fotra').onclick=()=>guardarFicha(true);$('form').onsubmit=e=>{e.preventDefault();guardarFicha()};
async function guardarFicha(otra){if(ocupado||antes)return;if(draft){const c=draft==='cut';mode(false);if(c)bake()}
 const g=deFicha();if(cur?.dibujo&&!g.dibujo&&!confirm(`Cambiaste la foto o el tipo de prenda. Al guardar se borra el dibujo que tiene en el vestidor y no se puede recuperar.${cut?' En su lugar se va a ver la foto.':''}\n\n¿Guardar igual?`))return;
 const nueva=!cur,cambio=cut&&cut!==cut0,n=job;ocupado=true;$('de').textContent='';$('fok').disabled=$('fotra').disabled=true;$('fok').textContent='Guardando…';
 try{const nuevas={};if(cambio){nuevas.foto=await(await fetch(cut)).blob();if(fotoNueva)nuevas.original=await blob(src,'image/jpeg',.88);if(mNueva)nuevas.mascara=await blob(M,'image/png')}if(C&&rec&&(cambio||!g.recorte))nuevas.recorte=await(await fetch(rec)).blob();
  const sobra=cur?.dibujo&&!g.dibujo?cur.dibujo:null;for(const[,v]of VER)delete g[v];await guardarPrenda(g,nuevas);tirar([sobra]);todo();if(n===job){if(otra){const v=['ftipo','ftalle','ffab','fab','fest','flu'].map(i=>[i,$(i).value]),o=[...ocs];abrir(null);for(const[i,x]of v)$(i).value=x;tallesDe(v[1][1]);ocs=o;chips();$('fout').checked=$('ftipo').value.startsWith('rem');prev();foto0=huella()}else $('dlg').close()}decir(nueva?`${g.n}: agregado`:'Cambios guardados')}
 catch(x){console.warn(x);if(n===job)$('de').textContent=motivo(x);else decir(motivo(x))}
 finally{if(n===job||!$('dlg').open){ocupado=false;$('fok').disabled=$('fotra').disabled=false;$('fok').textContent='Guardar'}}}
const desarmar=()=>{$('fdel').textContent='Eliminar';$('fdel').classList.remove('peligro')};
$('form').addEventListener('input',desarmar);$('form').addEventListener('click',e=>{if(e.target!==$('fdel'))desarmar()});
$('fdel').onclick=async()=>{const b=$('fdel');if(ocupado)return;if(!b.classList.contains('peligro')){b.textContent='Sí, eliminar';b.classList.add('peligro');return}
 const g=cur,n=job,i=D.findIndex(x=>x.id===g.id);ocupado=b.disabled=true;botones();$('de').textContent='';
 try{await borrarPrenda(g);todo();if(n===job)$('dlg').close();if(document.activeElement===document.body){const L=$('list').querySelectorAll('.nm');(L[Math.min(i,L.length-1)]||document.querySelector('section:not([hidden]) [data-new]'))?.focus({preventScroll:true})}
  const volver=async()=>{try{await recuperarPrenda(g,i);todo();decir(g.n+': recuperado')}catch(x){console.warn(x);decir(motivo(x),volver,()=>tirarFotos(g))}};decir(g.n+': eliminado',volver,()=>tirarFotos(g))}
 catch(x){console.warn(x);if(n===job){desarmar();$('de').textContent='No se pudo eliminar. Revisá la conexión y probá de nuevo.'}else fallo(x)}finally{b.disabled=false;if(n===job||!$('dlg').open)ocupado=false;if($('dlg').open)botones()}};

// Ajustes
function abrirAjustes(){$('nac').value=ajustes.nacimiento||'';$('quien').textContent=yo.user_metadata?.nombre||'';$('nac').max=fecha();$('ap').textContent='';modal($('adlg'));$('adlg').scrollTop=0}
$('aform').onsubmit=async e=>{e.preventDefault();if($('nac').value>fecha()){$('ap').textContent='La fecha de nacimiento no puede ser futura.';$('nac').focus();return}try{await guardarAjustes({nacimiento:$('nac').value||null});$('adlg').close();todo();decir('Ajustes guardados')}catch(x){$('ap').textContent=motivo(x);$('adlg').scrollTop=0}};
$('ano').onclick=()=>$('adlg').close();
$('salir').onclick=async()=>{await sb.auth.signOut({scope:'local'});try{await caches.delete('inventario-fotos');localStorage.removeItem(VK)}catch{}location.reload()};

// Prendas cargadas con la versión anterior, guardadas solo en este teléfono
const V1='vestidor-proto-1',viejo=()=>{try{return localStorage.getItem('importado')?[]:JSON.parse(localStorage.getItem(V1))?.mine||[]}catch{return[]}};
const fotoVieja=id=>new Promise(r=>{try{const o=indexedDB.open('vestidor-fotos',1);o.onupgradeneeded=()=>o.result.createObjectStore('f');o.onerror=()=>r(null);o.onsuccess=()=>{const q=o.result.transaction('f').objectStore('f').get(id);q.onsuccess=()=>{o.result.close();r(q.result||null)};q.onerror=()=>r(null)}}catch{r(null)}});
const verViejo=()=>{const n=viejo().length;$('imp').hidden=!n;$('impt').textContent=`Encontré ${pl(n,'prenda guardada','prendas guardadas')} solo en este teléfono.`};
$('impok').onclick=async()=>{const b=$('impok');b.disabled=$('impno').disabled=true;let s=JSON.parse(localStorage.getItem(V1)),t=s.mine.length,i=0;
 try{for(const g of[...s.mine]){b.textContent=`Pasando ${++i} de ${t}…`;const v=await fotoVieja(g.id),lana=/lana|polar/.test(g.f);
   await guardarPrenda({n:g.n,tipo:g.t,s:g.s||'',q:g.q||1,tela:g.f?g.f[0].toUpperCase()+g.f.slice(1):'',oc:[],ab:lana?'Abrigado':'Media estación',e:'En uso',col:cercano(g.c),c:g.c,p:'',lu:'',no:'',r:g.r||1,bx:g.bx||null,k:g.k||100,y:g.y||0,o:!!g.o,rot:v?.rot||0,pts:v?.pts||null},{foto:await(await fetch(g.img)).blob(),original:v?.src,mascara:v?.m});
   s.mine=s.mine.filter(x=>x.id!==g.id);localStorage.setItem(V1,JSON.stringify(s))}
  decir('Listo, ya están en el inventario.')}catch(e){fallo(e)}b.disabled=$('impno').disabled=false;b.textContent='Pasarlas';verViejo();todo()};
$('impno').onclick=()=>{localStorage.setItem('importado','1');verViejo()};

// Navegación
const VISTAS=['resumen','inventario','vestidor'];
// Sin datos no hay nada que mostrar en ninguna sección: queda el aviso con el botón para reintentar
let sinDatos=false;
function ver(){const h=location.hash.slice(1),v=VISTAS.includes(h)?h:'resumen';for(const s of VISTAS){$('s-'+s).hidden=sinDatos||s!==v;const a=document.querySelector(`nav a[href="#${s}"]`);s===v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}$('s-error').hidden=!sinDatos;$('main').className=sinDatos?'':v;$('main').scrollTop=0;lugarAviso()}
addEventListener('hashchange',ver);
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,f=i=>D.find(g=>g.id===i);
 if('new'in d)abrir(null);else if('aj'in d)abrirAjustes();else if(d.ed){fila=[...lista];verFicha(d.ed)}
 else if(d.pt||d.c&&d.t){const t=d.pt||d.t;for(const i of FIL)$(i).value='';$('fc').value=d.c||'';$('fe').value=TENGO;$('ft').innerHTML=op([t],'Talle');$('ft').value=t;if(vista==='estante')ponerVista('galeria');else ropa();location.hash='inventario'}
 else if(d.chi)abrirChica(f(d.chi))});

// Ropa que quizás quedó chica: qué hacer y con cuántas unidades
let chi=null,nChi=1;
const verChi=()=>{$('chn').textContent=nChi;$('chm').disabled=nChi<2;$('chp').disabled=nChi>=chi.q;$('chr').textContent=nChi<chi.q?`${pl(chi.q-nChi,'sigue','siguen')} en uso.`:''};
function abrirChica(g){if(!g)return;chi={...g};nChi=g.q;$('cht').textContent=g.n;$('chs').textContent=`${g.s}, ${pl(g.q,'unidad','unidades')} en uso.`;$('chq').hidden=g.q<2;$('che').textContent='';verChi();modal($('chdlg'))}
$('chm').onclick=()=>{nChi--;verChi();if($('chm').disabled)$('chp').focus()};$('chp').onclick=()=>{nChi++;verChi();if($('chp').disabled)$('chm').focus()};$('chno').onclick=()=>$('chdlg').close();
async function resolver(hacer,texto,volver){const L=[...$('chdlg').querySelectorAll('button')],antes=L.map(b=>b.disabled);L.forEach(b=>b.disabled=true);$('che').textContent='';
 try{await hacer();$('chdlg').close();todo();($('lch').querySelector('button')||$('find')).focus({preventScroll:true});decir(texto,async()=>{try{await volver();todo()}catch(x){fallo(x);todo()}})}catch(x){console.warn(x);$('che').textContent=motivo(x)}finally{L.forEach((b,i)=>b.disabled=antes[i])}}
const pasar=(estado,dice)=>{const id=chi.id,n=nChi,g=D.find(x=>x.id===id);if(!g)return $('chdlg').close();let nueva=null;const parte=n<g.q;
 resolver(async()=>{if(parte)nueva=await separar(g,n,estado);else await cambiar(g,{estado})},`${g.n}: ${parte?n+' ':''}${dice}`,async()=>{const a=D.find(x=>x.id===id);if(parte){await sumar(a,n);const p=D.find(x=>x.id===nueva.id);await borrarPrenda(p);tirarFotos(p)}else await cambiar(a,{estado:'En uso'})})};
$('chdon').onclick=()=>pasar('Para donar','para donar');$('chgua').onclick=()=>pasar('Guardada',nChi===1?'guardada':'guardadas');
$('chque').onclick=()=>{const id=chi.id,g=D.find(x=>x.id===id);if(g)resolver(()=>marcarQueda(g,fecha(30)),`${g.n}: te aviso de nuevo en un mes`,()=>marcarQueda(D.find(x=>x.id===id),null))};

// Cuenta
// Supabase identifica las cuentas por correo: cada usuario tiene uno interno que no existe ni recibe mensajes
const interno=u=>u.trim().toLowerCase()+'@inventario.invalid';
$('eform').onsubmit=async e=>{e.preventDefault();const b=$('entrar');b.disabled=true;$('ep').textContent='';
 const{error}=await sb.auth.signInWithPassword({email:interno($('usuario').value),password:$('clave').value});b.disabled=false;
 if(error){console.warn(error);const m=error.message||'';$('ep').textContent=/Invalid login|validate email/i.test(m)?'El usuario o la contraseña no coinciden.':/rate limit/i.test(m)?'Demasiados intentos. Esperá unos minutos.':'No pude conectarme. Probá de nuevo.'}else $('clave').value=''};
$('verc').onchange=()=>$('clave').type=$('verc').checked?'text':'password';
const pedirClave=()=>{$('nueva').value='';$('cp').textContent='';if(!$('cdlg').open)modal($('cdlg'))};
$('otra').onclick=()=>{$('adlg').close();pedirClave()};$('cno').onclick=()=>$('cdlg').close();
$('cform').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.updateUser({password:$('nueva').value});if(error){console.warn(error);$('cp').textContent=/different/i.test(error.message)?'Tiene que ser distinta de la actual.':'No pude cambiarla. Probá de nuevo.'}else{$('cdlg').close();decir('Contraseña cambiada')}};
async function entrar(s){arranco();if(!s){yo=null;$('s-entrar').hidden=false;$('app').hidden=true;return}if(yo?.id===s.user.id)return;yo=s.user;$('s-entrar').hidden=true;$('app').hidden=false;ver();$('find').textContent='Cargando…';await recargar();verViejo()}
let ultima=0;async function recargar(){ultima=Date.now();try{await cargar()}catch(e){console.warn(e);if(hogar)decir('No pude actualizar los datos. Revisá la conexión.');else{sinDatos=true;ver()}}}
$('otravez').onclick=async()=>{const b=$('otravez');b.disabled=true;b.textContent='Cargando…';await recargar();b.disabled=false;b.textContent='Reintentar'};
addEventListener('online',()=>{if(sinDatos)$('otravez').click()});
document.addEventListener('visibilitychange',()=>{if(document.hidden||!yo)return;if(!live||Date.now()-live.at>3e5)clima();if(!$('dlg').open&&!$('vdlg').open&&!$('adlg').open&&!$('chdlg').open&&Date.now()-ultima>15e3){recargar();renovar()}});
// Al volver a una pestaña abierta: si se publicó otra versión de la app, la abre. Nunca con una ficha abierta, un "Deshacer" pendiente ni armando un outfit
const versiones=d=>[...d.querySelectorAll('script[src],link[rel=stylesheet]')].map(e=>e.getAttribute('src')||e.getAttribute('href')).filter(u=>u.includes('?v=')).join();
async function renovar(){try{const r=await fetch(location.pathname+location.search,{cache:'reload'});if(!r.ok)return;const v=versiones(new DOMParser().parseFromString(await r.text(),'text/html'));
 if(!v||v===versiones(document)||sessionStorage.version===v||document.querySelector('dialog[open]')||$('toast').querySelector('button')||location.hash==='#vestidor')return;sessionStorage.version=v;location.reload()}catch{}}
$('ftipo').innerHTML=CATS.map(c=>`<optgroup label="${c}">${Object.keys(TIPOS).filter(k=>TIPOS[k][1]===c).map(k=>`<option value="${k}">${TIPOS[k][0]}</option>`).join('')}</optgroup>`).join('');
$('fc').innerHTML=op(CATS,'Categoría')+`<optgroup label="Tipo de extra">${op(Object.values(TIPOS).filter(t=>t[1]==='Extras').map(t=>t[0]))}</optgroup>`;$('ft').innerHTML=op([],'Talle');$('fo').innerHTML=op(OCAS,'Ocasión');$('fe').innerHTML=op([TENGO,...EST],'Estado');$('ffab').innerHTML=op(TELAS,'Sin indicar');$('fest').innerHTML=op(EST);$('fcol').innerHTML=op([...Object.keys(COLORES),'Varios'],'Sin indicar');
verComo();
sb.auth.onAuthStateChange((ev,s)=>setTimeout(()=>entrar(s),0));
