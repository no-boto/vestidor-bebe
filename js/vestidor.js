// Vestidor: arma outfits con la ropa en uso del inventario
let st={worn:[],ver:'uso',occ:'paseo',wind:false,temp:19},tab='',elegido=null,hist=[],popId=null;const VK='vestidor-estado';
try{st={...st,...JSON.parse(localStorage.getItem(VK))||{}}}catch{}
const keep=()=>{try{localStorage.setItem(VK,JSON.stringify(st))}catch{}},by=id=>D.find(g=>g.id===id),meses=()=>edad()??6;
// Qué se ve en el cajón: lo que está en uso, todo, o un talle. Gorros, medias y calzado no siguen esos talles y aparecen siempre
const disponibles=()=>D.filter(g=>!isX(g)&&(st.ver!=='uso'||g.e==='En uso')),visibles=()=>disponibles().filter(g=>!(st.ver in TALLES)||g.s===st.ver||!(g.s in TALLES)),
 thumb=g=>`<svg viewBox="${BOX[g.t].map((v,i)=>i<2?v-8:v+16).join(' ')}" aria-hidden="true">${art(g)}</svg>`;
function room(){const t=st.temp,wet=live?rain()||live.code>=95:t<13,gris=live&&live.code>=2,hot=!wet&&(live?!gris:t>=26),cold=wet,sky=live?.night?'#2b3a6b':hot?'#58bdf0':cold?'#9fb0c2':'#8fd0ee';
 return `<rect x="-900" y="-400" width="2200" height="1500" fill="var(--wall)"/>${Array.from({length:38},(_,i)=>`<rect x="${-900+i*58}" y="-400" width="26" height="1200" fill="var(--wall2)"/>`).join('')}
<rect x="-900" y="440" width="2200" height="700" fill="var(--floor)"/><rect x="-900" y="432" width="2200" height="10" fill="#fff" opacity=".85"/><ellipse cx="200" cy="492" rx="215" ry="34" fill="#fff" opacity=".28"/>
<g transform="translate(-62 60)"><rect width="150" height="170" rx="75" fill="#fff"/><rect x="10" y="10" width="130" height="150" rx="65" fill="${sky}"/>${hot?(live?.night?'<path d="M84 40a30 30 0 1 0 22 44a26 26 0 0 1-22-44Z" fill="#fff3c4"/>':'<circle cx="75" cy="68" r="28" fill="#ffe066"/>'):cold?'<path d="M30 86a20 20 0 0 1 30-26a24 24 0 0 1 46 6a16 16 0 0 1 2 32H44Q32 98 30 86Z" fill="#e8edf2"/><path d="M48 110l-6 18M74 110l-6 18M100 110l-6 18" stroke="#e8f4ff" stroke-width="5" stroke-linecap="round"/>':(live?.night||live?'':'<circle cx="54" cy="58" r="20" fill="#ffe066"/>')+'<path d="M52 96a16 16 0 0 1 22-20a20 20 0 0 1 36 6a13 13 0 0 1 0 25H62Q52 106 52 96Z" fill="#fff"/>'}<path d="M75 8V162M8 92H142" stroke="#fff" stroke-width="7"/></g>
<g transform="translate(330 300)"><path d="M0 0H120V150H0Z" fill="#b9573a"/><path d="M0 48H120M0 98H120" stroke="#7c3323" stroke-width="4"/><circle cx="60" cy="24" r="6" fill="#ffd35c"/><circle cx="60" cy="74" r="6" fill="#ffd35c"/><circle cx="60" cy="124" r="6" fill="#ffd35c"/><circle cx="38" cy="-34" r="24" fill="#a9774f"/><circle cx="20" cy="-56" r="9" fill="#a9774f"/><circle cx="56" cy="-56" r="9" fill="#a9774f"/><ellipse cx="38" cy="-27" rx="10" ry="8" fill="#f1e3c6"/><circle cx="30" cy="-39" r="3" fill="#2b1720"/><circle cx="46" cy="-39" r="3" fill="#2b1720"/><circle cx="38" cy="-30" r="3" fill="#2b1720"/></g>`}
function scene(hint){$('scene').innerHTML=room()+baby(dressed(st.worn))+capas(st.worn).map(({g,h})=>`<g class="g${g.id===popId?' pop':''}" data-id="${g.id}">${h}</g>`).join('')+(hint?(hint.img?'':`<path d="${S[hint.t]}" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="5" stroke-dasharray="10 8" pointer-events="none"/>`):'');popId=null}

// Temperatura que manda: adentro se supone una casa templada; afuera el viento resta
let live=null;
const CABA='https://api.open-meteo.com/v1/forecast?latitude=-34.6037&longitude=-58.3816&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&timezone=America%2FArgentina%2FBuenos_Aires';
async function clima(){try{const x=await fetch(CABA,{cache:'no-store',signal:AbortSignal.timeout?.(9000)});if(!x.ok)throw 0;const c=(await x.json()).current;if(!Number.isFinite(c?.temperature_2m)||!Number.isFinite(c.apparent_temperature))throw 0;
  live={app:Math.round(c.apparent_temperature),code:c.weather_code,night:!c.is_day,at:Date.now()};st.temp=Math.round(c.temperature_2m);st.wind=c.wind_speed_10m>=25}
 catch{if(live&&Date.now()-live.at>36e5)live=null}
 scene();cartel();keep();if($('sdlg').open)sug()}
const rain=()=>live&&(live.code>=51&&live.code<=67||live.code>=80);
const cielo=()=>rain()?'Lluvia':live.code>=95?'Tormenta':live.code>=45&&live.code<=48?'Niebla':live.code>=3?'Nublado':live.code===2?'Algo nublado':live.night?'Noche clara':'Despejado';
const inside=()=>st.occ==='casa'||st.occ==='dormir',eff=()=>inside()?Math.min(27,Math.max(20,st.temp)):live?live.app:st.temp-(st.wind?3:0);
const range=t=>{const r=t>=26?[1,3]:t>=20?[3,5]:t>=13?[5,8]:[8,12];if(meses()<3&&t<26)r[0]++;return r};
const heat=ids=>ids.map(by).filter(Boolean).reduce((s,g)=>s+g.w,0);
function verdict(){if(!hogar)return'Cargando…';const has=s=>st.worn.some(i=>by(i)&&SLOT[by(i).t]===s);if(!st.worn.length)return disponibles().length?'¡A vestirse!':'Sin ropa en uso';if(st.occ==='dormir'){const w=st.worn.map(by),t=x=>w.some(g=>g.t===x);if(has('cab'))return'Para dormir, sin gorro';if(t('abr'))return'Para dormir, sin abrigo suelto';if(t('zap'))return'Para dormir, sin calzado';if(w.some(g=>g.f==='jean'))return'Para dormir, mejor sin jean'}if(!has('top')&&!has('uno')&&!has('abr'))return'Le falta algo arriba';const[a,b]=range(eff()),h=heat(st.worn);return h<a?'Le falta abrigo':h>b?'Tiene mucho abrigo':'Bien para '+(st.occ==='dormir'?'dormir':st.occ==='casa'?'estar en casa':st.temp+'°')}
const enUso=l=>l.w.filter(i=>disponibles().some(g=>g.id===i)),completo=l=>enUso(l).length===l.w.length;
const igual=()=>st.worn.length?looks.find(l=>l.w.length===st.worn.length&&l.w.every(i=>st.worn.includes(i))):null;
// El outfit abierto, aunque ya no tenga todas sus prendas en uso
const abierto=()=>looks.find(l=>l.id===elegido)||igual();
function cartel(){$('socc').value=st.occ;$('dlook').hidden=tab!=='Guardados'||!abierto();$('tv').textContent=st.temp+'°';$('cl').textContent=live?`CABA, sensación ${live.app}°`:'Sin clima en vivo';$('msg').textContent=verdict();$('undo').hidden=!hist.length;const F=faltaPoner();$('conj').hidden=!F.length;$('conj').title=F.map(g=>g.n).join(', ');$('clear').hidden=!st.worn.length;$('rnd').disabled=$('sug').disabled=!visibles().length;$('save').disabled=!st.worn.length||!!igual();$('save').textContent=igual()?'Guardado':'Guardar'}


const pestañas=()=>CATS.filter(c=>c!=='Extras'&&visibles().some(g=>g.cat===c)).concat('Guardados');
function filtro(){const T=Object.keys(TALLES).filter(t=>D.some(g=>!isX(g)&&g.s===t)),a=actual()?.[0];if(st.ver!=='uso'&&st.ver!=='todo'&&!T.includes(st.ver))st.ver='uso';
 $('sver').innerHTML=`<option value="uso">En uso</option><option value="todo">Todo</option><optgroup label="Por talle">${T.map(t=>`<option value="${t}">${t}${t===a?' (actual)':''}</option>`).join('')}</optgroup>`;$('sver').value=st.ver}
function tabs(){const L=pestañas();if(!L.includes(tab))tab=L[0];$('tabs').innerHTML=L.map(n=>`<button role="tab" aria-controls="items" aria-selected="${n===tab}" tabindex="${n===tab?0:-1}" data-n="${n}">${n}</button>`).join('')}
function items(){const e=$('items'),x=e.scrollLeft,L=looks;
 e.innerHTML=tab!=='Guardados'?visibles().filter(g=>g.cat===tab).sort((a,b)=>chico(a)-chico(b)).map(g=>`<button class="it" data-id="${g.id}" aria-pressed="${st.worn.includes(g.id)}">${thumb(g)}${g.e!=='En uso'?`<em>${g.e}</em>`:chico(g)?'<em>Quizás chica</em>':conjuntoDe(g).some(x=>disponibles().includes(x))?'<em class="cj">Conjunto</em>':''}<span>${g.n}</span></button>`).join('')
 :L.map((l,i)=>`<button class="it" data-look="${l.id}" aria-pressed="${abierto()?.id===l.id}" aria-label="Outfit ${i+1}${completo(l)?'':', incompleto'}: ${dressed(enUso(l)).map(g=>g.n).join(', ')||'sin prendas en uso'}"><svg viewBox="60 20 280 485">${baby(dressed(enUso(l)))+vestir(enUso(l))}</svg>${completo(l)?'':'<em>Incompleto</em>'}<span>Outfit ${i+1}</span></button>`).join('')+(L.length?'':disponibles().length?'<p>Vestí al bebé y tocá Guardar.</p>':'<p>Acá aparece la ropa en uso.</p><button class="go" data-new>Agregar ropa</button>');e.scrollLeft=x}
function draw(){conFoco(()=>{if(hogar)filtro();st.worn=st.worn.filter(id=>disponibles().some(g=>g.id===id));scene();tabs();cartel();items();keep()})}
function set(ids){elegido=null;hist.push(st.worn);if(hist.length>40)hist.shift();st.worn=ids;draw()}
// Dos prendas chocan si van en el mismo lugar, o si una es enterita y la otra es de arriba o de abajo
const choca=(a,b)=>{const s=SLOT[a.t],q=SLOT[b.t],u=(x,y)=>x==='uno'&&(y==='top'||y==='low');return s===q||u(s,q)||u(q,s)};
const poner=(w,id)=>w.filter(i=>{const o=by(i);return o&&!choca(by(id),o)}).concat(id);
function wear(id){popId=id;set(poner(st.worn,id))}
// Conjuntos: comparten el nombre. Se completa el de la última prenda puesta que tenga algo para sumar
const conjuntoDe=g=>g.cj?D.filter(x=>x.cj===g.cj&&x.id!==g.id):[];
const compatibles=L=>L.reduce((r,g)=>disponibles().includes(g)&&!r.some(x=>x===g||choca(x,g))?[...r,g]:r,[]);
const faltaPoner=()=>{for(const g of st.worn.map(by).filter(g=>g?.cj).reverse()){const p=st.worn.map(by).filter(x=>x?.cj===g.cj),f=compatibles([...p,...conjuntoDe(g).filter(x=>!p.includes(x))]).filter(x=>!p.includes(x));if(f.length)return f}return[]};
const ponerJuntas=L=>set(compatibles(L).reduce((w,g)=>poner(w,g.id),st.worn));
const off=id=>set(st.worn.filter(i=>i!==id));

const PR=g=>!!g.p;
// Motor de reglas: prohibiciones primero, después puntaje. Sin IA ni conexión.
const hsl=c=>{let v=c.slice(1);if(v.length===3)v=v.replace(/./g,'$&$&');const[r,g,b]=[0,2,4].map(i=>parseInt(v.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;return{l,s:d?d/(1-Math.abs(2*l-1)):0,h:d?((M===r?(g-b)/d:M===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360:0}};
const neutral=c=>{const x=hsl(c);return x.s<.28||x.l>.86||(x.h>15&&x.h<55&&x.s<.65&&x.l>.65)};
function harmony(l){const c=l.filter(g=>!neutral(g.c)).map(g=>hsl(g.c).h);let s=c.length?0:1;for(let i=0;i<c.length;i++)for(let j=0;j<i;j++){let d=Math.abs(c[i]-c[j]);d=Math.min(d,360-d);s+=d<35?1.5:d>140?.8:-1.5}return s-(c.length>3?2:0)}
// Para dormir, nada en la cabeza ni ropa rígida; en casa, sin ropa de salir
const fuera=g=>['dormir','casa'].includes(st.occ)&&['abr','gor','som','zap'].includes(g.t)||st.occ==='dormir'&&g.f==='jean';
function banned(g){const t=eff();if(fuera(g))return true;if(st.occ==='dormir')return false;
 return(g.t==='gor'&&t>=18)||(g.t==='som'&&t<22)||(g.f==='polar'&&t>=22)||(g.t==='sho'&&t<22)||(g.t==='zap'&&meses()<9)||(g.t==='abr'&&t>=24)||(g.t==='bodyL'&&t>=26)||(g.t==='med'&&t>=26&&meses()<9)}
function suggest(jit){const t=eff(),[a,b]=range(t),ok=visibles().filter(g=>!banned(g)&&(st.ver!=='uso'||!chico(g))),k=(...x)=>ok.filter(g=>x.includes(g.t)).sort(()=>Math.random()-.5).slice(0,x[0]==='bodyC'?14:x[0]==='ent'||x[0]==='pan'?10:4),va=OCDB[st.occ],base=k('ent').map(g=>[g]);
 for(const x of k('bodyC','bodyL')){for(const y of k('pan','sho'))base.push([x,y]);if(t>=26)base.push([x])}
 const res=[],opt=x=>[null,...x];
 for(const m of base)for(const abr of opt(k('abr')))for(const me of opt(k('med')))for(const z of opt(k('zap')))for(const ca of opt(k('gor','som'))){
  const l=[...m,abr,me,z,ca].filter(Boolean),h=l.reduce((s,g)=>s+g.w,0);if(h<a||h>b)continue;
  let s=harmony(l)-2.5*Math.max(0,l.filter(PR).length-1)-.35*l.length+l.reduce((n,g)=>n+(!g.oc.length?0:g.oc.includes(va)?.8:-.8),0)+2.5*l.filter((g,i)=>g.cj&&l.some((x,j)=>j<i&&x.cj===g.cj)).length+Math.random()*jit;
  if(st.occ==='dormir'&&m[0].t==='ent')s+=4;if(st.occ==='especial')s+=(m.length>1?1.5:-2)+(abr?1:0);
  if(ca&&ca.t==='som')s+=3;if(ca&&ca.t==='gor'&&t<13)s+=3;if(!me&&t<20&&m[0].t!=='ent')s-=2;if(abr&&t<20&&(st.wind||t<13))s+=2.5;
  if(meses()<4&&l.some(g=>g.f==='jean'))s-=3;if(l.every(g=>st.worn.includes(g.id)))s-=6;
  res.push({l,h,s})}
 res.sort((x,y)=>y.s-x.s);const out=[];for(const r of res){if(out.every(o=>o.l[0]!==r.l[0]&&o.l.filter(g=>r.l.includes(g)).length<=2))out.push(r);if(out.length===3)break}return out}
function why(l){const g=x=>l.find(g=>x.includes(g.t)),t=eff(),w=[],ab=g(['abr']),e=g(['ent']),ca=g(['gor','som']),b=g(['bodyC','bodyL']);
 if(st.occ==='dormir')w.push(e?'Una sola pieza, cómoda para dormir.':'Prendas blandas para dormir.','Sin gorro ni abrigos sueltos.');
 else if(st.occ==='casa')w.push('Adentro alcanza con pocas capas.');
 else{w.push(st.temp+'°'+(t!==st.temp?`${st.wind?' con viento':''}, se siente como ${t}°`:'')+(t>=26?': ropa mínima y fresca.':t>=20?': está agradable, sin sumar de más.':t>=13?': conviene vestir por capas.':': hace falta buen abrigo.'));
  if(ab)w.push(`${ab.n} arriba, fácil de sacar si entran a un lugar cálido.`);if(ca)w.push(ca.t==='som'?'Sombrero para el sol.':'Gorro para el aire frío.');if(rain())w.push('Está lloviendo: llevá el cobertor del cochecito.')}
 if(w.length<3&&(b||e)&&(b||e).f&&t>=20)w.push(`${(b||e).f[0].toUpperCase()+(b||e).f.slice(1)}${/algodón|lino/.test((b||e).f)?', que deja respirar la piel.':' suave.'}`);
 if(meses()<3&&t<26&&w.length<4)w.push('Un poco más de abrigo por la edad.');else if(meses()<9&&st.occ!=='dormir'&&st.occ!=='casa'&&g(['med']))w.push('Medias en vez de zapatos: todavía no camina.');
 const cj=l.find((g,i)=>g.cj&&l.some((x,j)=>j>i&&x.cj===g.cj));if(cj)w.splice(1,0,`Incluye el conjunto ${esc(cj.cj)}.`);
 const p=l.filter(PR).length,col=l.filter(x=>!neutral(x.c)).length;w.push(p===1&&l.length>1?'Un solo estampado, el resto liso.':col<=1&&l.length>1?'Colores neutros que combinan con todo.':harmony(l)>0&&l.length>1?'Los colores combinan entre sí.':'');
 return w.filter(Boolean).slice(0,4).join(' ')}
let ideas=[];
// Al azar, sin mirar el clima: arma varios con lo que se ve en el cajón y se queda con uno que combine. El gorro va solo a veces y cualquiera, salvo que haya uno del conjunto
function surprise(){const ok=visibles().filter(g=>!fuera(g)&&(st.ver!=='uso'||!chico(g))),de=(...x)=>ok.filter(g=>x.includes(g.t)),una=L=>L[Math.random()*L.length|0],quizas=(p,L)=>Math.random()<p&&L.length?[una(L)]:[];
 const E=de('ent'),A=de('bodyC','bodyL'),P=de('pan','sho'),C=[];
 for(let i=0;i<8;i++){const uno=E.length&&(!A.length||!P.length||Math.random()<.35),l=uno?[una(E)]:[...quizas(1,A),...quizas(1,P)];if(!l.length)break;
  l.push(...quizas(.35,de('abr')));if(!l.some(conPies))l.push(...quizas(.6,de('med')));l.push(...quizas(.4,de('zap')));
  C.push({l,s:harmony(l)-2*Math.max(0,l.filter(PR).length-1)+2.5*l.filter((g,i)=>g.cj&&l.some((x,j)=>j<i&&x.cj===g.cj)).length+Math.random()*6-(l.every(g=>st.worn.includes(g.id))?20:0)})}
 if(!C.length){$('msg').textContent='Falta ropa para armar algo';return}
 const{l}=C.sort((a,b)=>b.s-a.s)[0],K=de('gor','som').filter(g=>!st.worn.includes(g.id)),J=K.filter(g=>g.cj&&l.some(x=>x.cj===g.cj));set([...l,...quizas(.4,J.length?J:K)].map(g=>g.id))}
const OCDB={paseo:'Salida',casa:'Diario',dormir:'Dormir',especial:'Especial'};
const OCC={casa:'Diario',paseo:'Salida',dormir:'Dormir',especial:'Especial'};
function sug(jit=.6){$('occ').innerHTML=Object.keys(OCC).map(k=>`<button data-o="${k}" aria-pressed="${k===st.occ}">${OCC[k]}</button>`).join('');
 document.querySelectorAll('.man').forEach(e=>e.hidden=!!live);$('sl').textContent=live?`Ahora en CABA: ${st.temp}°, sensación ${live.app}°. ${cielo()}${st.wind?', con viento':''}.`:'No pude leer el clima. Elegilo a mano:';$('stemp').value=st.temp;$('swind').checked=st.wind;$('stl').textContent='Afuera '+st.temp+'°';
 ideas=suggest(jit);$('out').innerHTML=ideas.length?ideas.map((o,i)=>`<button data-k="${i}" data-ids="${o.l.map(g=>g.id)}"><svg viewBox="60 20 280 485">${baby(o.l)+vestir(o.l.map(g=>g.id))}</svg><span><b>${o.l.map(g=>g.n).join(' + ')}</b>${why(o.l)}</span></button>`).join(''):'<p>Con esta ropa no llego al abrigo necesario. Sumá una prenda más abrigada.</p>'}

// Arrastre: desde el cajón o desde el bebé
let dr=null,mute=false;
const inStage=e=>{const r=$('stage').getBoundingClientRect();return e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom};
document.addEventListener('pointerdown',e=>{mute=false;const el=e.target.closest('[data-id]');if(!el||e.button>0)return;dr={id:el.dataset.id,x:e.clientX,y:e.clientY,p:e.pointerId,from:el.closest('#scene')?'baby':'box',on:false}});
document.addEventListener('pointermove',e=>{if(!dr||e.pointerId!==dr.p)return;const dx=e.clientX-dr.x,dy=e.clientY-dr.y;
 if(!dr.on){if(Math.hypot(dx,dy)<8)return;if(dr.from==='box'&&e.pointerType==='touch'&&innerWidth<1000&&Math.abs(dx)>Math.abs(dy)){dr=null;return}
  dr.on=true;const g=by(dr.id);$('ghost').innerHTML=thumb(g);$('ghost').style.display='block';if(dr.from==='box')scene(g);else{const n=$('scene').querySelector(`[data-id="${dr.id}"]`);if(n)n.style.opacity=.25}}
 e.preventDefault();$('ghost').style.transform=`translate(${e.clientX-75}px,${e.clientY-95}px)`});
function drop(e,ok){if(!dr||e.pointerId!==dr.p)return;const d=dr;dr=null;$('ghost').style.display='none';
 if(d.on){mute=true;const i=ok&&inStage(e);if(d.from==='box'&&i)wear(d.id);else if(d.from==='baby'&&ok&&!i)off(d.id);else scene()}
 else if(ok&&d.from==='baby')off(d.id)}
document.addEventListener('pointerup',e=>drop(e,true));document.addEventListener('pointercancel',e=>drop(e,false));

$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.n;conFoco(()=>{tabs();$('items').scrollLeft=0;cartel();items()});$('tabs').querySelector('[aria-selected=true]').scrollIntoView({inline:'center',block:'nearest'})}};
$('items').onclick=async e=>{if(mute){mute=false;return}const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.id)st.worn.includes(d.id)?off(d.id):wear(d.id);else if(d.look){const l=looks.find(l=>l.id===d.look);set([...l.w]);elegido=l.id;draw();if(!completo(l)){const f=l.w.filter(i=>!enUso(l).includes(i)),n=f.map(i=>by(i)?.n).filter(Boolean),x=f.length-n.length;decir('Ya no está en uso: '+[...n,...(x?[x===1?'una prenda eliminada':x+' prendas eliminadas']:[])].join(', '))}}};
$('tabs').onkeydown=e=>{const L=[...$('tabs').children],i=L.indexOf(document.activeElement),j={ArrowRight:(i+1)%L.length,ArrowLeft:(i-1+L.length)%L.length,Home:0,End:L.length-1}[e.key];if(i<0||j===undefined)return;e.preventDefault();L[j].focus();L[j].click()};
$('undo').onclick=()=>{if(hist.length){elegido=null;st.worn=hist.pop();draw()}};$('clear').onclick=()=>set([]);$('conj').onclick=()=>{const F=faltaPoner();if(!F.length)return;ponerJuntas(F);if($('conj').hidden)$('undo').focus({preventScroll:true})};
$('rnd').onclick=surprise;$('sug').onclick=()=>{sug();modal($('sdlg'));$('sdlg').scrollTop=0};
$('occ').onclick=e=>{const b=e.target.closest('button');if(b){st.occ=b.dataset.o;conFoco(()=>sug());draw()}};
$('socc').innerHTML=Object.entries(OCC).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');$('socc').onchange=()=>{st.occ=$('socc').value;draw()};
$('stemp').oninput=e=>{st.temp=+e.target.value;sug();draw()};$('swind').onchange=e=>{st.wind=e.target.checked;sug();draw()};
$('smore').onclick=()=>sug(5);$('sno').onclick=()=>$('sdlg').close();
$('out').onclick=e=>{const b=e.target.closest('button');if(b){set(ideas[b.dataset.k].l.map(g=>g.id));$('sdlg').close()}};
$('save').onclick=async()=>{if(!st.worn.length)return;if(igual())return;$('save').disabled=true;try{await guardarOutfit([...st.worn]);tab='Guardados';draw();$('tabs').querySelector('[aria-selected=true]').scrollIntoView({inline:'center',block:'nearest'});$('items').scrollLeft=1e5;decir('Outfit guardado');if(document.activeElement===document.body)$('tabs').querySelector('[aria-selected=true]').focus({preventScroll:true})}catch(x){cartel();fallo(x)}};
$('dlook').onclick=async()=>{const l=abierto();if(!l)return;$('dlook').disabled=true;try{await borrarOutfit(l.id);elegido=null;draw();decir('Outfit borrado',async()=>{try{await guardarOutfit(l.w);draw()}catch(x){fallo(x)}})}catch(x){fallo(x)}$('dlook').disabled=false};
$('sver').onchange=()=>{st.ver=$('sver').value;$('items').scrollLeft=$('items').scrollTop=0;draw()};
$('clima').onclick=()=>live?clima():$('sug').click();
clima();setInterval(clima,15*6e4);
