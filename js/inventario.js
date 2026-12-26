// Pantallas: cuenta, resumen, inventario, ficha y ajustes
const TELAS=['Algodón','Jersey','Lino','Jean','Lana','Polar','Otra'],OCAS=['Diario','Salida','Dormir','Especial'],EST=['En uso','Guardada','Para donar'],UNA={Bodies:'body',Remeras:'remera',Enteritos:'enterito',Pantalones:'pantalón',Abrigos:'abrigo',Medias:'par de medias',Calzado:'par de calzado',Gorros:'gorro'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),total=l=>l.reduce((n,g)=>n+g.q,0),pl=(n,a,b)=>n+' '+(n===1?a:b),tm=t=>t.replace(' meses',' m');
const op=(l,f)=>(f!==undefined?`<option value="">${f}</option>`:'')+l.map(x=>`<option>${x}</option>`).join('');
let td=0;const decir=t=>{$('toast').textContent=t;$('toast').hidden=false;clearTimeout(td);td=setTimeout(()=>$('toast').hidden=true,5000)};
const motivo=e=>!navigator.onLine||/fetch|network|load failed/i.test(e?.message)?'No hay conexión. Probá de nuevo.':'No se pudo guardar. Probá de nuevo.';
const fallo=e=>{console.warn(e);decir(motivo(e))};
const todo=()=>{resumen();ropa();draw()};

// Resumen
const actual=()=>{const m=edad();if(m===null)return null;const k=Object.keys(TALLES).slice(1),i=k.findIndex(t=>m<TALLES[t][1]);return i<0?null:[k[i],k[i+1]]};
const hay=(c,t)=>total(D.filter(g=>g.cat===c&&g.s===t&&g.e!=='Para donar'));
const barras=t=>CATS.filter(c=>c!=='Extras'&&c!=='Calzado').map(c=>{const n=hay(c,t),m=ajustes.objetivos[c]||0;return`<button class="need${m&&n<m?' f':''}" data-c="${c}" data-t="${t}"><span>${c}</span><i><u style="width:${m?Math.min(100,n/m*100):0}%"></u></i><span>${m?n+' de '+m:n}</span></button>`}).join('');
function resumen(){const m=edad(),a=actual(),obj=Object.values(ajustes.objetivos).some(Boolean),ropa=D.filter(g=>!isX(g)),x=D.filter(isX);
 const F=a&&obj?Object.keys(UNA).filter(c=>c!=='Calzado').map(c=>[(ajustes.objetivos[c]||0)-hay(c,a[0]),c]).filter(z=>z[0]>0).sort((p,q)=>q[0]-p[0]).slice(0,2):[];
 $('find').textContent=!D.length?'Empezá a cargar la ropa':!a||!obj?`${pl(total(ropa),'prenda','prendas')} en el inventario`:F.length?`En talle ${a[0]} ${F[0][0]===1?'falta':'faltan'} ${F.map(([n,c])=>n+' '+(n===1?UNA[c]:c.toLowerCase())).join(' y ')}`:`El talle ${a[0]} está completo`;
 $('tot').textContent=(D.length?`${pl(total(ropa),'prenda','prendas')} y ${pl(total(x),'extra','extras')}.`:'La foto es opcional: podés anotar solo talle y cantidad.')+(m===null?'':` El bebé tiene ${pl(m,'mes','meses')}.`);
 $('falta').hidden=m!==null&&obj;$('falta').querySelector('p').textContent=m===null?'Indicá la fecha de nacimiento y cuánto querés tener de cada cosa, para ver qué falta por talle.':'Definí cuánto querés tener de cada cosa, para ver qué falta.';
 $('talles').hidden=!a;if(a){$('ta').textContent='Talle actual: '+a[0];$('na').innerHTML=barras(a[0]);$('tp').parentElement.hidden=!a[1];if(a[1]){$('tp').textContent='Próximo talle: '+a[1];$('np').innerHTML=barras(a[1])}}
 const L=D.filter(g=>g.e==='En uso'&&chico(g));$('chicas').hidden=!L.length;$('lch').innerHTML=L.map(g=>`<div><span class="pic">${thumb(g)}</span><span class="nm">${g.n}<small>${tm(g.s)}, ${g.q} en uso</small></span><button class="sec" data-don="${g.id}">Para donar</button></div>`).join('')}

// Listado
const FIL=['fq','fc','ft','fo','fe'];
function ropa(){const q=$('fq').value.toLowerCase().trim(),c=$('fc').value,t=$('ft').value,o=$('fo').value,e=$('fe').value,L=D.filter(g=>(!q||[g.n,g.col,g.lu,g.tela,TIPOS[g.tipo][0]].join(' ').toLowerCase().includes(q))&&(!c||g.cat===c)&&(!t||g.s===t)&&(!o||g.oc.includes(o))&&(!e||g.e===e)),raro=g=>g.e==='En uso'&&chico(g);
 const ts=[...new Set(D.map(g=>g.s).filter(Boolean))].sort((a,b)=>(TALLES[a]?.[0]??99+ +a)-(TALLES[b]?.[0]??99+ +b)||a.localeCompare(b));$('ft').innerHTML=op(t&&!ts.includes(t)?[t,...ts]:ts,'Talle');$('ft').value=t;
 $('cnt').textContent=`${pl(L.length,'artículo','artículos')}, ${pl(total(L),'unidad','unidades')}`;$('clr').hidden=!(q||c||t||o||e);$('th').hidden=!L.length;
 $('list').innerHTML=L.map(g=>{const u=g.cat+(g.lu?', '+esc(g.lu):'');return`<div class="r"><button class="pic" data-ed="${g.id}" aria-label="Editar ${g.n}">${thumb(g)}</button><button class="nm" data-ed="${g.id}">${g.n}<small>${u}</small><small class="meta">${[tm(g.s),g.f].filter(Boolean).map(z=>esc(z)+', ').join('')}${raro(g)?'<span class="warn">¿chica?</span>':g.e.toLowerCase()}</small></button><span class="c tag">${esc(tm(g.s))}</span><span class="c">${esc(g.tela)}</span><span class="c">${g.oc.join(', ')}</span><span class="c tag${raro(g)?' warn':''}">${raro(g)?'¿Chica?':g.e}</span><span class="q"><button data-m="${g.id}" aria-label="Restar uno a ${g.n}"${g.q<2?' disabled':''}>−</button><b>${g.q}</b><button data-p="${g.id}" aria-label="Sumar uno a ${g.n}"${g.q>98?' disabled':''}>+</button></span></div>`}).join('')||`<p class="vacio">${D.length?'Nada coincide con esos filtros.':'Todavía no hay nada. Tocá Agregar para cargar la primera prenda.'}</p>`}
for(const i of FIL)$(i).oninput=ropa;$('clr').onclick=()=>{for(const i of FIL)$(i).value='';ropa()};

// Ficha
let cur=null,orig=null,mNueva=false,fotoNueva=false,cut0=null,ocs=[],colAuto=false;
const forma=()=>TIPOS[$('ftipo').value][2];
const chips=()=>$('foc').innerHTML=OCAS.map(o=>`<button type="button" data-o="${o}" aria-pressed="${ocs.includes(o)}">${o}</button>`).join('');
function tallesDe(v){const o=forma()==='zap'?Array.from({length:12},(_,i)=>String(i+14)):Object.keys(TALLES);$('ftalle').innerHTML=op(v&&!o.includes(v)?[...o,v]:o,'Sin indicar');$('ftalle').value=v||''}
const hex=()=>COLORES[$('fcol').value]||'#d9cbe0';
function deFicha(){const t=forma(),x=EX.includes(t),con=!!cut;return{...(cur||{}),n:limpio($('fname').value)||TIPOS[$('ftipo').value][0],tipo:$('ftipo').value,t,s:x?'':$('ftalle').value,q:Math.max(1,Math.min(99,Math.round(+$('fcant').value)||1)),tela:$('ffab').value,f:$('ffab').value.toLowerCase(),oc:x?[]:ocs,ab:$('fab').value,e:$('fest').value,col:$('fcol').value,c:con?avg:hex(),p:$('fpat').value,d:parseInt((con?avg:hex()).slice(1),16)>0xb0b0b0?'#4d79b5':'#fff',lu:$('flu').value.trim(),no:$('fno2').value.trim(),img:cut,r:ratio,bx,k:x?100:+$('fsize').value,y:x?0:+$('fy').value,o:$('fout').checked,rot:+$('frot').value,pts:pts?{...pts}:cur?.pts||null}}
function prev(){const t=forma(),x=EX.includes(t),b=BOX[t],g=deFicha();$('prev').setAttribute('viewBox',x?`${b[0]-10} ${b[1]-10} ${b[2]+20} ${b[3]+20}`:SLOT[t]==='cab'?'60 0 280 300':'60 190 280 310');$('prev').innerHTML=(x?'':baby([g]))+art(g);botones()}
const listo=()=>!!(src&&M);
function botones(){const x=EX.includes(forma()),c=!!cut;$('fpt').disabled=!pts;$('fix').disabled=$('frot').disabled=!listo();$('ajuste').hidden=!!draft||!c;$('fok').disabled=ocupado;$('foto').textContent=c?'Cambiar foto':'Agregar foto';for(const i of['fsize','fy'])$(i).parentElement.hidden=x;$('fout').parentElement.hidden=!forma().startsWith('body');for(const i of['ftalle','fab'])$(i).parentElement.hidden=x;$('bloc').hidden=x;if(!draft){$('fix').hidden=!c;$('fpt').hidden=!c||!T[forma()]}}
let ocupado=false;
function abrir(g){cur=g;ocupado=false;$('dt').textContent=g?'Editar':'Agregar al inventario';$('fdel').hidden=!g;$('fdel').textContent='Eliminar';$('fok').textContent='Guardar';
 $('ftipo').value=g?.tipo||'bodyC';$('fname').value=g?.n||'';tallesDe(g?g.s:actual()?.[0]);$('fcant').value=g?.q||1;$('ffab').value=g?g.tela:'Algodón';$('fab').value=g?.ab||'Media estación';$('fest').value=g?.e||'En uso';$('fcol').value=g?.col||'';$('fpat').value=g?.p||'';$('flu').value=g?.lu||'';$('fno2').value=g?.no||'';$('fsize').value=g?.k||100;$('fy').value=g?.y||0;$('frot').value=g?.rot||0;$('fout').checked=!!g?.o;ocs=[...(g?.oc||['Diario'])];chips();
 src=M=C=pts=orig=null;cut=cut0=g?.img||null;bx=g?.bx||null;ratio=g?.r||1;avg=g?.c||'#cccccc';mNueva=fotoNueva=false;colAuto=!g;sure=true;flat=false;$('dp').textContent='';mode(false);prev();const n=++job;$('dlg').showModal();$('dlg').scrollTop=0;if(g?.foto)original(g,n)}
async function original(g,n){try{if(!cut){const u=await verFoto(g.foto);if(n!==job)return;cut=cut0=u;mode(false);prev()}if(!g.original||!g.mascara)return;const[a,m]=await Promise.all([archivo(g.original),archivo(g.mascara)]),A=await lienzo(a),B=await lienzo(m);if(n!==job)return;const k=cut;src=A;M=B;orig=a;bake();if(!cut){cut=k}else if(g.pts&&T[forma()]&&forma()===g.t){pts={...g.pts};sure=true;fitOn()}cut0=cut;$('dp').textContent='';prev()}catch(e){console.warn(e);if(n===job)$('dp').textContent='No pude abrir la foto original. Los demás datos se editan igual.'}}
$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const im=new Image(),u=URL.createObjectURL(f),n=++job;
 im.onload=async()=>{URL.revokeObjectURL(u);if(n!==job)return;const k=Math.min(1,900/Math.max(im.width,im.height));src=cv(Math.max(1,im.width*k|0),Math.max(1,im.height*k|0));cx(src).drawImage(im,0,0,src.width,src.height);const foto=src;
  $('fsize').value=100;$('fy').value=0;$('frot').value=0;orig=M=C=pts=bx=cut=null;sure=true;mode(false);ocupado=true;fotoNueva=mNueva=true;prev();let simple=false,m;
  try{await luz();m=await segment(foto,t=>{if(n===job)$('dp').textContent=t})}catch(err){console.warn(err);m=byColor(foto);simple=true}
  if(n!==job)return;M=m;ocupado=false;$('frot').value=straight();bake();if(cut){$('dp').textContent=simple?'No pude cargar el recorte bueno, usé uno simple. Corregilo con el dedo o probá de nuevo.':tip2();if(colAuto||!$('fcol').value)$('fcol').value=cercano(avg)}mode(false);if(cut&&simple)$('dp').textContent='No pude cargar el recorte bueno, usé uno simple. Corregilo con el dedo o probá de nuevo.';prev()};
 im.onerror=()=>{URL.revokeObjectURL(u);$('dp').textContent='No pude abrir esa foto. Probá con JPG o PNG.'};im.src=u};
const cercano=h=>{const v=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),a=v(h);return Object.keys(COLORES).map(k=>[k,Math.hypot(...v(COLORES[k]).map((z,i)=>z-a[i]))]).sort((p,q)=>p[1]-q[1])[0][0]};
const blob=(c,t,q)=>new Promise(r=>c.toBlob(r,t,q)),lienzo=async b=>{const u=URL.createObjectURL(b),i=new Image();i.src=u;await i.decode();const c=cv(i.width,i.height);cx(c).drawImage(i,0,0);URL.revokeObjectURL(u);return c};
$('foto').onclick=()=>$('file').click();$('frot').oninput=()=>{if(listo())bake()};for(const i of['fsize','fy','fout','fcol','fpat'])$(i).oninput=prev;$('fcol').onchange=()=>colAuto=false;
$('ffab').oninput=()=>{if(!cur&&/Lana|Polar/.test($('ffab').value))$('fab').value='Abrigado'};
$('ftipo').oninput=()=>{tallesDe($('ftalle').value);$('fout').checked=$('ftipo').value.startsWith('rem');pts=null;if(cut){if(listo())fitOn();else if(!cur||forma()!==cur.t)bx=null}prev()};
$('foc').onclick=e=>{const o=e.target.dataset.o;if(o){ocs=ocs.includes(o)?ocs.filter(z=>z!==o):[...ocs,o];chips()}};
$('fno').onclick=()=>$('dlg').close();$('dlg').onclose=()=>{job++;src=M=C=pts=cur=orig=null;ocupado=false};
$('form').onsubmit=async e=>{e.preventDefault();if(ocupado)return;if(draft){const c=draft==='cut';mode(false);if(c)bake()}
 const g=deFicha(),cambio=cut&&cut!==cut0,n=job;ocupado=true;$('fok').disabled=true;$('fok').textContent='Guardando…';
 try{const nuevas={};if(cambio){nuevas.foto=await(await fetch(cut)).blob();if(fotoNueva)nuevas.original=await blob(src,'image/jpeg',.88);if(mNueva)nuevas.mascara=await blob(M,'image/png')}
  delete g.img;await guardarPrenda(g,nuevas);if(n===job)$('dlg').close();todo()}
 catch(x){console.warn(x);if(n===job){$('dp').textContent=motivo(x);$('dlg').scrollTop=0}else decir(motivo(x))}
 finally{if(n===job||!$('dlg').open){ocupado=false;$('fok').disabled=false;$('fok').textContent='Guardar'}}};
$('fdel').onclick=async()=>{const b=$('fdel');if(b.textContent==='Eliminar'){b.textContent='Sí, eliminar';return}try{await borrarPrenda(cur);$('dlg').close();todo()}catch(x){$('dp').textContent=motivo(x)}};

// Ajustes
const METAS=Object.keys(UNA).filter(c=>c!=='Calzado');
$('metas').innerHTML=METAS.map(c=>`<label>${c}<input type="number" id="o-${c}" min="0" max="99" inputmode="numeric" placeholder="0"></label>`).join('');
function abrirAjustes(){$('nac').value=ajustes.nacimiento||'';for(const c of METAS)$('o-'+c).value=ajustes.objetivos[c]||'';$('cod').textContent=hogar.codigo;$('quien').textContent=yo.email;$('ap').textContent='';$('adlg').showModal();$('adlg').scrollTop=0}
$('aform').onsubmit=async e=>{e.preventDefault();const o={};for(const c of METAS){const n=Math.max(0,Math.min(99,Math.round(+$('o-'+c).value)||0));if(n)o[c]=n}try{await guardarAjustes({nacimiento:$('nac').value||null,objetivos:o});$('adlg').close();todo()}catch(x){$('ap').textContent=motivo(x);$('adlg').scrollTop=0}};
$('ano').onclick=()=>$('adlg').close();$('copiar').onclick=async()=>{try{await navigator.clipboard.writeText(hogar.codigo);$('copiar').textContent='Copiado'}catch{$('copiar').textContent='Copialo a mano'}setTimeout(()=>$('copiar').textContent='Copiar',2000)};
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
function ver(){const h=location.hash.slice(1),v=VISTAS.includes(h)?h:'resumen';for(const s of VISTAS){$('s-'+s).hidden=s!==v;const a=document.querySelector(`nav a[href="#${s}"]`);s===v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}$('main').className=v;$('main').scrollTop=0}
addEventListener('hashchange',ver);
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,f=i=>D.find(g=>g.id===i);
 if('new'in d)abrir(null);else if('aj'in d)abrirAjustes();else if(d.ed)abrir(f(d.ed));
 else if(d.c&&d.t){for(const i of FIL)$(i).value='';$('fc').value=d.c;$('ft').innerHTML=op([d.t],'Talle');$('ft').value=d.t;ropa();location.hash='inventario'}
 else if(d.p||d.m){const g=f(d.p||d.m),n=d.p?1:-1,a=g.q;g.q=Math.max(1,Math.min(99,a+n));todo();try{await sumar(g,n)}catch(x){g.q=a;fallo(x);todo()}}
 else if(d.don){const g=f(d.don);b.disabled=true;try{await cambiar(g,{estado:'Para donar'});todo()}catch(x){b.disabled=false;fallo(x)}}});

// Cuenta
let alta=false;
const modo=v=>{alta=v;$('bent').setAttribute('aria-pressed',!v);$('balta').setAttribute('aria-pressed',v);$('lcod').hidden=!v;$('olvide').hidden=v;$('entrar').textContent=v?'Crear cuenta':'Entrar';$('clave').autocomplete=v?'new-password':'current-password';$('ep').textContent=v?'La primera cuenta abre el inventario. Si te invitaron, sumá el código.':''};
$('bent').onclick=()=>modo(false);$('balta').onclick=()=>modo(true);
$('eform').onsubmit=async e=>{e.preventDefault();const b=$('entrar'),email=$('mail').value.trim(),password=$('clave').value;b.disabled=true;$('ep').textContent='';
 try{if(alta){const{data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:SITIO,data:{codigo:$('codigo').value.trim()}}});if(error)throw error;if(!data.session){modo(false);$('ep').textContent='Cuenta creada. Confirmala desde el correo que te llegó y después entrá.'}}
  else{const{error}=await sb.auth.signInWithPassword({email,password});if(error)throw error}}
 catch(x){console.warn(x);const m=x.message||'';$('ep').textContent=/Invalid login/i.test(m)?'El correo o la contraseña no coinciden.':/not confirmed/i.test(m)?'Falta confirmar la cuenta desde el correo que te llegó.':/Database error/i.test(m)?'No pude crear la cuenta. Si el inventario ya existe, necesitás un código de invitación vigente.':/already registered/i.test(m)?'Ese correo ya tiene cuenta. Tocá Entrar.':/password/i.test(m)?'La contraseña necesita al menos 6 caracteres.':/rate limit|not authorized/i.test(m)?'Supabase no pudo mandar el correo de confirmación. Desactivá "Confirm email" en su panel.':'No pude conectarme. Probá de nuevo.'}
 b.disabled=false};
$('olvide').onclick=async()=>{const m=$('mail');if(!m.value||!m.checkValidity()){$('ep').textContent='Escribí tu correo arriba y volvé a tocar.';m.focus();return}const{error}=await sb.auth.resetPasswordForEmail(m.value.trim(),{redirectTo:SITIO});if(error)console.warn(error);$('ep').textContent=error?'No pude mandar el correo. Probá más tarde.':'Si hay una cuenta con ese correo, te llega un enlace para cambiar la contraseña.'};
const pedirClave=()=>{$('nueva').value='';$('cp').textContent='';if(!$('cdlg').open)$('cdlg').showModal()};
$('otra').onclick=()=>{$('adlg').close();pedirClave()};$('cno').onclick=()=>$('cdlg').close();
$('cform').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.updateUser({password:$('nueva').value});if(error){console.warn(error);$('cp').textContent=/different/i.test(error.message)?'Tiene que ser distinta de la actual.':'No pude cambiarla. Probá de nuevo.'}else{$('cdlg').close();decir('Contraseña cambiada')}};
let recupera=/type=recovery/.test(enlace);
async function entrar(s){if(s&&recupera){recupera=false;pedirClave()}if(!s){yo=null;$('s-entrar').hidden=false;$('app').hidden=true;return}if(yo?.id===s.user.id)return;yo=s.user;$('s-entrar').hidden=true;$('app').hidden=false;ver();$('find').textContent='Cargando…';await recargar();verViejo()}
let ultima=0;async function recargar(){ultima=Date.now();try{await cargar()}catch(e){console.warn(e);if(!hogar)$('find').textContent='No pude abrir el inventario';decir('No pude actualizar los datos. Revisá la conexión.')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden||!yo)return;if(!live||Date.now()-live.at>3e5)clima();if(!$('dlg').open&&!$('adlg').open&&Date.now()-ultima>15e3)recargar()});
$('ftipo').innerHTML=CATS.map(c=>`<optgroup label="${c}">${Object.keys(TIPOS).filter(k=>TIPOS[k][1]===c).map(k=>`<option value="${k}">${TIPOS[k][0]}</option>`).join('')}</optgroup>`).join('');
$('fc').innerHTML=op(CATS,'Categoría');$('ft').innerHTML=op([],'Talle');$('fo').innerHTML=op(OCAS,'Ocasión');$('fe').innerHTML=op(EST,'Estado');$('ffab').innerHTML=op(TELAS,'Sin indicar');$('fest').innerHTML=op(EST);$('fcol').innerHTML=op([...Object.keys(COLORES),'Varios'],'Sin indicar');
modo(false);if(/error_code=/.test(enlace))$('ep').textContent='Ese enlace ya no sirve. Pedí uno nuevo.';sb.auth.onAuthStateChange((ev,s)=>setTimeout(()=>entrar(s),0));
