// Dibujos: siluetas de las prendas, el bebé y cómo se superponen las capas
const $=i=>document.getElementById(i);let uid=0;
// Siluetas en coordenadas del bebé (400 x 520)
const S={
bodyC:'M160 211Q200 240 240 211L260 219L294 254L257 290L252 272Q262 312 263 345Q240 350 226 374Q200 386 174 374Q160 350 137 345Q138 312 148 272L143 290L106 254L140 219Z',
bodyL:'M160 211Q200 240 240 211L260 219L317 283L284 315L252 276Q262 312 263 345Q240 350 226 374Q200 386 174 374Q160 350 137 345Q138 312 148 276L116 315L83 283L140 219Z',
ent:'M160 211Q200 236 240 211L260 219L317 283L284 315L253 276Q270 330 274 390L276 462Q278 488 246 488Q216 488 214 462L205 388Q200 380 195 388L186 462Q184 488 154 488Q122 488 124 462L126 390Q130 330 147 276L116 315L83 283L140 219Z',
pan:'M136 312Q200 326 264 312L273 380L271 448Q242 457 213 448L205 384Q200 376 195 384L187 448Q158 457 129 448L127 380Z',
sho:'M136 312Q200 326 264 312L276 398Q242 408 209 398L204 380Q200 374 196 380L191 398Q158 408 124 398Z',
abr:'M156 207Q200 232 244 207L266 216L323 284L286 321L257 285Q266 320 266 352Q200 364 134 352Q134 320 143 285L114 321L77 284L134 216Z',
med:'M132 430Q158 438 184 430L184 468Q180 490 150 490Q122 488 126 466ZM216 430Q242 438 268 430L274 466Q278 488 250 490Q220 490 216 468Z',
zap:'M130 448Q158 456 186 448L188 480Q188 496 150 496Q112 496 118 476Q122 462 132 460ZM214 448Q242 456 270 448L268 460Q278 462 282 476Q288 496 250 496Q212 496 212 480Z',
gor:'M112 116Q104 36 200 34Q296 36 288 116Q200 92 112 116Z',
man:'M-70-34Q0-52 70-34L74 40Q0 56-74 40Z',toa:'M-46-64H46V62H-46Z',pel:'M-18-28Q-32-68-16-68Q-4-66-6-28H6Q4-66 16-68Q32-68 18-28Q40 0 26 14Q48 66 0 66Q-48 66-26 14Q-40 0-18-28Z',jug:'M0-38A38 38 0 1 1-.1-38Z',lib:'M-44-56H44V56H-44Z',otro:'M-50-40H50V44H-50Z',
som:'M132 100Q130 36 200 36Q270 36 268 100Q316 106 322 128Q200 92 78 128Q84 106 132 100Z'};
const Z={bodyC:2,bodyL:2,ent:3,pan:3,sho:3,med:1,zap:4,abr:5,gor:6,som:6};
const SLOT={bodyC:'top',bodyL:'top',ent:'uno',pan:'low',sho:'low',med:'med',zap:'zap',abr:'abr',gor:'cab',som:'cab'};
const BOX={bodyC:[96,200,208,196],bodyL:[76,200,248,196],ent:[76,200,248,296],pan:[120,300,160,165],sho:[116,300,168,116],abr:[70,196,260,172],man:[-80,-62,160,124],toa:[-62,-75,124,150],pel:[-55,-70,110,140],jug:[-45,-48,90,96],lib:[-54,-66,108,132],otro:[-60,-52,120,108],med:[108,420,184,78],zap:[108,440,184,64],gor:[96,16,208,112],som:[70,24,260,112]};
const SKIN='#f2c29b',HAIR='#5a3826';
// Extras: solo inventario, no se ponen en el bebé
const EX=['man','toa','pel','jug','lib','otro'],isX=g=>EX.includes(g?.t);
function art(g){
 if(g.dib&&g.db){const[x,y,w,h]=g.db,k=g.k/100;return `<image href="${g.dib}" x="${x+w/2-w*k/2}" y="${y+g.y}" width="${w*k}" height="${h*k}" preserveAspectRatio="none"/>`}
 if(g.bx&&g.img){const[x,y,w,h]=g.bx,k=g.k/100;return `<image href="${g.img}" x="${x+w/2-w*k/2}" y="${y+g.y}" width="${w*k}" height="${h*k}" preserveAspectRatio="none"/>`}

 if(g.img){const[x,y,w,h]=BOX[g.t],k=g.k/100;let W=w*k,H=h*k;const F={pan:[0,142],sho:[0,144],bodyC:[1,134],bodyL:[1,134],abr:[1,146],ent:[2,140]}[g.t];
  if(g.m&&F){const lim=(v,a,b)=>Math.max(a,Math.min(b,v));W=lim(F[1]/g.m[F[0]],w*.72,w*1.15);H=lim(W/g.r,h*.82,h*1.12);H=lim(H,W/g.r*.7,W/g.r*1.4);W*=k;H*=k;return `<image href="${g.img}" x="${200-W/2}" y="${y+4+g.y}" width="${W}" height="${H}" preserveAspectRatio="none"/>`}
  if(SLOT[g.t]==='cab'&&g.r){W=(g.t==='gor'?192:256)*k;H=Math.max(92,Math.min(g.t==='gor'?116:150,W/k/g.r))*k;return `<image href="${g.img}" x="${200-W/2}" y="${(g.t==='gor'?112:130)-H+g.y}" width="${W}" height="${H}" preserveAspectRatio="none"/>`}
  if(g.r){const a=Math.min(w,h*g.r),b=a/g.r;W=Math.min(w,a*1.22)*k;H=Math.min(h,b*1.22)*k}return `<image href="${g.img}" x="${x+(w-W)/2}" y="${y+(h-H)/2+g.y}" width="${W}" height="${H}"${g.r?' preserveAspectRatio="none"':''}/>`}
 const u='u'+(uid++),d=S[g.t];let deco='',top='';
 if(g.p==='ray')for(let y=28;y<500;y+=17)deco+=`<rect y="${y}" width="400" height="6" fill="${g.d}"/>`;
 if(g.p==='lun')for(let y=30,r=0;y<500;y+=20,r++)for(let x=70+(r%2)*12;x<330;x+=24)deco+=`<circle cx="${x}" cy="${y}" r="4" fill="${g.d}"/>`;
 if(g.p==='cos')deco+=`<path d="M200 318V380M140 330Q152 350 134 356M260 330Q248 350 266 356M130 440Q158 448 186 440M214 440Q242 448 270 440" fill="none" stroke="${g.d}" stroke-width="2.5" stroke-dasharray="6 4"/>`;
 if(g.p==='bot')deco+=`<path d="M200 220V360" stroke="#0003" stroke-width="3"/>`+[246,278,310,342].map(y=>`<circle cx="208" cy="${y}" r="5.5" fill="${g.d}"/>`).join('');
 if(g.p==='cie')deco+=`<path d="M200 220V360" stroke="${g.d}" stroke-width="6"/><path d="M152 312l26 14M248 312l-26 14" stroke="${g.d}" stroke-width="4" stroke-linecap="round"/>`;
 if(g.t[0]==='b')top=`<path d="M160 211Q200 240 240 211" fill="none" stroke="#0002" stroke-width="7"/>`+[186,200,214].map(x=>`<circle cx="${x}" cy="370" r="3" fill="#fff" stroke="#0004"/>`).join('');
 if(g.t==='ent')top='<path d="M200 226V372" stroke="#0002" stroke-width="3"/>'+[244,272,300,328,356].map(y=>`<circle cx="200" cy="${y}" r="4" fill="#fff" stroke="#0004"/>`).join('');
 if(g.t==='zap')top='<path d="M116 487Q150 494 187 487M213 487Q250 494 284 487" stroke="#fff" stroke-width="7" fill="none"/><path d="M142 462h26M142 471h24M232 462h26M234 471h24" stroke="#fff" stroke-width="3"/>';
 if(g.t==='gor')top=`<path d="M112 110Q200 84 288 110" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="17" stroke-linecap="round"/><circle cx="200" cy="34" r="16" fill="${g.d||'#fff'}"/>`;
 if(g.t==='som')top='<path d="M132 92Q200 74 268 92" fill="none" stroke="#d9584a" stroke-width="9"/>';
 return `<clipPath id="${u}"><path d="${d}"/></clipPath><path d="${d}" fill="${g.c}"/><g clip-path="url(#${u})">${deco}<path d="${d}" transform="translate(5 2)" fill="none" stroke="#2a0f2a" stroke-opacity=".17" stroke-width="15"/></g><path d="${d}" fill="none" stroke="#3a1d2e" stroke-opacity=".5" stroke-width="2.5" stroke-linejoin="round"/>${top}`}

// El cuerpo se afina debajo de la ropa y la cabeza se recorta detrás del sombrero, para que no asomen por los costados
const alto=g=>+(/<image[^>]* y="([-\d.]+)"/.exec(art(g))?.[1]??0);
// Con foto o dibujo propio, la prenda no usa la silueta
const propia=g=>g.img||g.dib;
function baby(L=[]){const has=(...t)=>L.find(g=>t.includes(g.t)),arriba=has('bodyC','bodyL','ent','abr'),largo=has('bodyL','ent','abr'),pierna=has('pan','ent'),bajo=has('pan','sho','ent')||L.find(g=>g.t.startsWith('body')&&(!propia(g)||g.tipo.startsWith('body'))),pie=has('zap','med','ent'),gorro=has('gor','som'),B=largo?26:34,P=pierna?34:44,abierto=!!has('zap')?.o,fx=pie&&!abierto?25:29,py=abierto?476:472,cb='h'+(uid++);
 const corte=!gorro?'':gorro.t==='gor'?(propia(gorro)?'':'M-50 84H450V560H-50Z'):propia(gorro)?`M-50 ${104+gorro.y}H450V560H-50Z`:'M-50 122H78Q200 86 322 122H450V560H-50Z';
 const s=SKIN,h=HAIR,limb=(p,w)=>`<path d="${p}" stroke="#3a1d2e" stroke-opacity=".35" stroke-width="${w+4}" stroke-linecap="round"/><path d="${p}" stroke="${s}" stroke-width="${w}" stroke-linecap="round"/>`;
 return `<ellipse cx="200" cy="494" rx="122" ry="13" fill="#0003"/>${limb('M158 235L96 304',B)}${limb('M242 235L304 304',B)}<circle cx="91" cy="311" r="19" fill="${s}"/><circle cx="309" cy="311" r="19" fill="${s}"/>
${limb('M172 350L159 455',P)}${limb('M228 350L241 455',P)}<ellipse cx="152" cy="${py}" rx="${fx}" ry="${pie?15:17}" fill="${s}"/><ellipse cx="248" cy="${py}" rx="${fx}" ry="${pie?15:17}" fill="${s}"/>
<path d="${arriba||has('pan','sho')?'M162 212Q200 200 238 212Q246 262 248 345Q200 384 152 345Q154 262 162 212Z':'M158 212Q200 200 242 212Q264 262 260 345Q200 392 140 345Q136 262 158 212Z'}" fill="${s}"/><path d="M178 206Q200 222 222 206" stroke="#0002" stroke-width="5" fill="none"/><path d="M196 298q4 4 8 0" stroke="#0005" stroke-width="3" fill="none"/>
${bajo?'':`<path d="M138 318Q200 332 262 318L262 352Q236 356 222 378Q200 390 178 378Q164 356 138 352Z" fill="#fffdf8" stroke="#3a1d2e" stroke-opacity=".3" stroke-width="2"/><path d="M144 332h20M236 332h20" stroke="#8fc9e8" stroke-width="9" stroke-linecap="round"/>`}
${corte?`<clipPath id="${cb}"><path d="${corte}"/></clipPath><g clip-path="url(#${cb})">`:'<g>'}
<circle cx="116" cy="140" r="17" fill="${s}"/><circle cx="284" cy="140" r="17" fill="${s}"/><path d="M111 137q7-5 9 5M289 137q-7-5-9 5" stroke="#0003" stroke-width="3" fill="none"/>
<path d="M116 130Q114 52 200 52Q286 52 284 130Q288 208 200 208Q112 208 116 130Z" fill="${s}"/>
<path d="M115.5 122Q110 48 200 48Q290 48 284.5 122Q276 82 208 80Q214 66 206 62Q190 86 158 82Q126 88 115.5 122Z" fill="${h}"/>${gorro?'':`<path d="M200 52q-10-18 6-24q12 2 6 11" stroke="${h}" stroke-width="6" fill="none" stroke-linecap="round"/>`}
<circle cx="143" cy="162" r="15" fill="#ee5a5a" opacity=".32"/><circle cx="257" cy="162" r="15" fill="#ee5a5a" opacity=".32"/>
<ellipse cx="164" cy="138" rx="11" ry="14" fill="#2b1720"/><ellipse cx="236" cy="138" rx="11" ry="14" fill="#2b1720"/><circle cx="168" cy="132" r="4.5" fill="#fff"/><circle cx="240" cy="132" r="4.5" fill="#fff"/>
<path d="M152 114q11-7 21-2M248 114q-11-7-21-2" stroke="${h}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M195 155q5 5 10 0" stroke="#0005" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M180 171Q200 178 220 171Q216 192 200 192Q184 192 180 171Z" fill="#8c2f3a"/><path d="M190 187q10-8 20 0q-10 8-20 0" fill="#f08a8a"/></g>`}

// Por fuera: la remera sobre el pantalón, y el jardinero sobre la remera
const zi=g=>g.o&&SLOT[g.t]==='top'?3.5:g.o&&SLOT[g.t]==='low'?3.7:Z[g.t],dressed=ids=>ids.map(by).filter(Boolean).sort((a,b)=>zi(a)-zi(b));
// Si llega al piso tiene pies: tapa las medias y entra en el calzado. Si no, cae por encima de los dos
const bajo=g=>{const b=g.dib&&g.db||g.img&&g.bx||BOX[g.t];return b[1]+b[3]+(g.y||0)},conPies=g=>(g.t==='pan'||g.t==='ent')&&bajo(g)>485;
const espejo=p=>`${p}<g transform="matrix(-1 0 0 1 400 0)">${p}</g>`,TOBILLO='C125 434 129 441 133 449',PIE='Q121 462 121 480Q121 496 142 497H172Q187 497 189 484';
// Capas: el body va metido en el pantalón, la remera dentro del jardinero, el calzado abierto deja ver la media entera y el abrigo tapa las mangas
function capas(ids){let L=dressed(ids);const has=(...t)=>L.find(g=>t.includes(g.t)),low=has('pan','sho'),pan=has('pan'),ent=has('ent'),abr=has('abr'),zap=has('zap'),pies=L.find(conPies);
 if(zap&&!pies)L=[...L.filter(g=>g.t==='med'),zap,...L.filter(g=>g.t!=='med'&&g!==zap)];
 return L.map(g=>{const c=[],top=g.t==='bodyC'||g.t==='bodyL';
  if(top&&low&&(!g.o||low.o)){const y=318+(low.y||0);c.push(`M-50-50H450V${y}H266Q200 ${y+13} 134 ${y}H-50Z`)}
  if(top&&abr)c.push('M150 180H250V400H150Z');if(g.t==='ent'&&abr)c.push('M150 180H250V336H420V540H-20V336H150Z');
  if(g.t==='med'&&pies)return{g,h:''};const cae=!pies&&(pan||ent);if((g.t==='med'||g.t==='zap')&&cae&&bajo(cae)>450)c.push(`M-50 ${bajo(cae)-(cae.t==='pan'?10:22)}H450V560H-50Z`);if(g.t==='med'&&zap&&!zap.o)c.push(`M-50-50H450V${propia(zap)?alto(zap)+22:453}H-50Z`);
  let h=art(g);for(const d of c){const u='c'+(uid++);h=`<clipPath id="${u}"><path d="${d}"/></clipPath><g clip-path="url(#${u})">${h}</g>`}
  if(g===pies&&zap){const u='c'+(uid++),m=zap.o?`M-50-50H200V400L189 440V484Q187 497 172 497H142Q121 496 121 480Q121 462 133 449C129 441 125 434 124 420H-50Z`:'M-50-50H200V400L189 440V456H136L133 449C129 441 125 434 124 420H-50Z';h=`<clipPath id="${u}"><path d="${m}"/><path d="${m}" transform="matrix(-1 0 0 1 400 0)"/></clipPath><g clip-path="url(#${u})">${h}</g>${espejo(`<path d="M124 420${TOBILLO}${zap.o?PIE:''}" fill="none" stroke="#2a2030" stroke-opacity=".45" stroke-width="2.2"/>`)}`}
  return{g,h}})}
const vestir=ids=>capas(ids).map(x=>x.h).join('');
