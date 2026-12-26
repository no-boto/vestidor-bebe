// Foto: recorte con un modelo que corre en el teléfono, calce por puntos y corrección manual
let src=null,M=null,cut=null,rec=null,avg='#cccccc',ratio=1,job=0,ses=null,draft=false;
const TIP='Revisá el recorte y ajustá si hace falta.',cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},cx=c=>c.getContext('2d',{willReadFrequently:true});
const luz=()=>new Promise(r=>setTimeout(r,60));
// Corta lo que no avanza, para que una conexión colgada no deje la ficha esperando
const limite=(p,ms,corte)=>{let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>{no(Error('sin respuesta'));corte?.()},ms)})]).finally(()=>clearTimeout(t))};
// Descarga única: el modelo queda guardado en el navegador
async function bytes(say){const N=['ia/silueta-0.bin','ia/silueta-1.bin'],T=44173029,out=new Uint8Array(T);let at=0,ca=null;try{ca=await caches.open('vestidor-ia-1')}catch{}
 for(const n of N){let x=null;try{x=await ca?.match(n)}catch{}const old=!!x;const ac=new AbortController(),corte=()=>ac.abort();x=x||await limite(fetch(n,{signal:ac.signal}),2e4,corte);if(!x.ok)throw Error(n+' '+x.status);const copy=!old&&ca?x.clone():null,rd=x.body.getReader();
  const save=copy?ca.put(n,copy).catch(()=>{}):0;for(;;){const{done,value}=await limite(rd.read(),2e4,corte);if(done)break;out.set(value,at);at+=value.length;say(old?'Preparando el recorte…':`Descargando el recorte, solo la primera vez: ${at/1e6|0} de 44 MB`)}await save}
 if(at!==T)throw Error('modelo incompleto');return out}
async function session(say){if(ses)return ses;if(!self.ort)await limite(new Promise((ok,no)=>{const e=document.createElement('script');e.src='ia/ort.wasm.min.js';e.onload=ok;e.onerror=no;document.head.append(e)}),2e4);
 ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL('ia/',document.baseURI).href;const b=await bytes(say);return limite(ort.InferenceSession.create(b,{executionProviders:['wasm']}).then(s=>ses=s),9e4)}
async function segment(img,say){say('Preparando el recorte…');const s=await session(say);say('Recortando la prenda…');await luz();
 const run=async pad=>{const n=320,c=cv(n,n),g=cx(c),q=n*pad;const e=cx(img).getImageData(0,0,img.width,1).data;let m=[0,0,0];for(let i=0;i<e.length;i++)if(i%4<3)m[i%4]+=e[i];g.fillStyle=`rgb(${m.map(v=>v/img.width|0)})`;g.fillRect(0,0,n,n);g.drawImage(img,q,q,n-2*q,n-2*q);
  const d=g.getImageData(0,0,n,n).data,f=new Float32Array(3*n*n),A=[.485,.456,.406],B=[.229,.224,.225];let mx=1;for(let i=0;i<d.length;i++)if(i%4<3&&d[i]>mx)mx=d[i];for(let i=0;i<n*n;i++)for(let k=0;k<3;k++)f[k*n*n+i]=(d[i*4+k]/mx-A[k])/B[k];
  const o=await s.run({[s.inputNames[0]]:new ort.Tensor('float32',f,[1,3,n,n])}),p=o[s.outputNames[0]].data;let lo=1e9,hi=-1e9;for(const v of p){if(v<lo)lo=v;if(v>hi)hi=v}
  const D=g.createImageData(n,n);let on=0;for(let i=0;i<n*n;i++){const v=(p[i]-lo)/(hi-lo||1),a=Math.max(0,Math.min(1,(v-.35)/.3));if(a>.5)on++;D.data[i*4+3]=a*255}g.putImageData(D,0,0);
  const w=cv(img.width,img.height),h=cx(w);h.imageSmoothingQuality='high';h.drawImage(c,q,q,n-2*q,n-2*q,0,0,w.width,w.height);return{w,on:on/((1-2*pad)**2*n*n)}};
 let a=await run(0);if(a.on<.12){const b=await run(.12);if(b.on>a.on)a=b}return big(a.w)}
// Se queda con las piezas grandes (un par de medias son dos) y tapa agujeros internos
function big(c){const w=c.width,h=c.height,g=cx(c),D=g.getImageData(0,0,w,h),p=D.data,L=new Int32Array(w*h),z=[0];let id=0;
 const flood=(s,test)=>{id++;let n=0,edge=false;const q=[s];L[s]=id;while(q.length){const i=q.pop(),x=i%w,y=i/w|0;n++;if(!x||!y||x===w-1||y===h-1)edge=true;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w<w*h?i+w:-1])if(j>=0&&!L[j]&&test(j)){L[j]=id;q.push(j)}}z[id]={n,edge}};
 const on=i=>p[i*4+3]>100;for(let i=0;i<w*h;i++)if(!L[i])flood(i,on(i)?on:j=>!on(j));
 let mx=0;for(let i=0;i<w*h;i++)if(on(i))mx=Math.max(mx,z[L[i]].n);
 for(let i=0;i<w*h;i++){const k=z[L[i]];if(on(i)){if(k.n<mx*.15)p[i*4+3]=0}else if(!k.edge&&k.n<mx*.02)p[i*4+3]=255}g.putImageData(D,0,0);return c}
// Respaldo sin modelo: por color desde los bordes
function byColor(c){const w=c.width,h=c.height,D=cx(c).getImageData(0,0,w,h),p=D.data,seen=new Uint8Array(w*h),q=[],edge=[];for(let x=0;x<w;x++)edge.push(x,(h-1)*w+x);for(let y=0;y<h;y++)edge.push(y*w,y*w+w-1);
 const bg=[0,1,2].map(k=>edge.map(i=>p[i*4+k]).sort((a,b)=>a-b)[edge.length>>1]),add=i=>{if(!seen[i]&&Math.hypot(p[i*4]-bg[0],p[i*4+1]-bg[1],p[i*4+2]-bg[2])<60){seen[i]=1;q.push(i)}};edge.forEach(add);
 while(q.length){const i=q.pop(),x=i%w;if(x)add(i-1);if(x<w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w)}for(let i=0;i<w*h;i++)p[i*4+3]=seen[i]?0:255;const m=cv(w,h);cx(m).putImageData(D,0,0);return m}
// Endereza. La ropa es simétrica de izquierda a derecha: si lo es bastante más de costado, la foto está de costado, y el dibujo de la prenda dice hacia qué lado
function simetria(base){const n=96,c=cv(n,n),g=cx(c),W=M.width,H=M.height,p=cx(M).getImageData(0,0,W,H).data;let sx=0,sy=0,t=0;for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4)if(p[(y*W+x)*4+3]>128){sx+=x;sy+=y;t++}if(!t)return[0,0];
 const k=n/Math.hypot(W,H);let best=0,bs=-1,puro=0;for(let a=-20;a<=20;a+=2){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,n,n);g.translate(n/2,n/2);g.rotate((base+a)*Math.PI/180);g.scale(k,k);g.drawImage(M,-sx/t,-sy/t);const d=g.getImageData(0,0,n,n).data;let i=0,u=0;for(let y=0;y<n;y++)for(let x=0;x<n/2;x++){const l=d[(y*n+x)*4+3]>128,r=d[(y*n+n-1-x)*4+3]>128;if(l&&r)i++;if(l||r)u++}const v=i/(u||1),s=v-Math.abs(a)*.004;puro=Math.max(puro,v);if(s>bs){bs=s;best=a}}return[bs>.55?best:0,puro]}
function parecido(a,t){const n=64,pinta=f=>{const b=cv(192,192),g=cx(b);g.translate(96,96);f(g);const d=g.getImageData(0,0,192,192).data;let sx=0,sy=0,q=0;for(let y=0;y<192;y++)for(let x=0;x<192;x++)if(d[(y*192+x)*4+3]>128){sx+=x;sy+=y;q++}
  const c=cv(n,n),z=cx(c),k=n*.55/Math.sqrt(q||1);z.translate(n/2,n/2);z.scale(k,k);z.drawImage(b,-sx/(q||1),-sy/(q||1));return z.getImageData(0,0,n,n).data},b=BOX[t];
 const A=pinta(g=>{const k=170/Math.max(b[2],b[3]);g.scale(k,k);g.translate(-b[0]-b[2]/2,-b[1]-b[3]/2);g.fill(new Path2D(S[t]))}),B=pinta(g=>{const k=192/Math.hypot(M.width,M.height);g.rotate(a*Math.PI/180);g.scale(k,k);g.drawImage(M,-M.width/2,-M.height/2)});
 let i=0,u=0;for(let z=3;z<A.length;z+=4){const l=A[z]>128,r=B[z]>128;if(l&&r)i++;if(l||r)u++}return i/u}
let giro=false;
function straight(){giro=false;const t=forma(),[a,s]=simetria(0);if(!T[t])return a;const[b,v]=simetria(90);if(v-s<.05)return a;giro=true;return parecido(90+b,t)>=parecido(b-90,t)?90+b:b-90}
// Une foto y máscara, gira, recorta, aclara un poco y agrega un borde como el del dibujo
function bake(){if(!M)return;const w=src.width,h=src.height,a=$('frot').value*Math.PI/180,R=Math.ceil(Math.hypot(w,h)),t=cv(w,h),g=cx(t);g.drawImage(src,0,0);
 const o=g.getImageData(0,0,w,h).data,hist=new Uint32Array(256);for(let i=0;i<o.length;i+=16)hist[Math.max(o[i],o[i+1],o[i+2])]++;let q=0,v=255;const lim=o.length/16*.03;while(v>1&&(q+=hist[v])<lim)v--;const lum=Math.min(1.35,Math.max(1,240/v));
 g.globalCompositeOperation='destination-in';g.drawImage(M,0,0);const c=cv(R,R),x=cx(c);x.translate(R/2,R/2);x.rotate(a);x.drawImage(t,-w/2,-h/2);
 const D=x.getImageData(0,0,R,R),p=D.data;let l=R,u=R,r=0,b=0,n=0,sum=[0,0,0];for(let i=0;i<R*R;i++){for(let k=0;k<3;k++)p[i*4+k]=Math.min(255,p[i*4+k]*lum);if(p[i*4+3]>90){const X=i%R,Y=i/R|0;if(X<l)l=X;if(X>r)r=X;if(Y<u)u=Y;if(Y>b)b=Y;n++;for(let k=0;k<3;k++)sum[k]+=p[i*4+k]}}
 if(n<400){cut=rec=null;$('dp').textContent='No encontré la prenda. Sacá la foto con margen alrededor o recuperala con el dedo.';prev();return}
 avg='#'+sum.map(s=>Math.round(s/n).toString(16).padStart(2,'0')).join('');const full=cv(R,R);cx(full).putImageData(D,0,0);
 const bw=r-l+1,bh=b-u+1,k=Math.min(1,560/Math.max(bw,bh));C=cv(Math.round(bw*k)+4,Math.round(bh*k)+4);const y=cx(C);y.imageSmoothingQuality='high';y.drawImage(full,l,u,bw,bh,2,2,bw*k,bh*k);pts=null;rec=limpia();fitOn()}
// Para el inventario: la prenda como es, sin deformar, con el borde afinado para que no quede resto del fondo
function limpia(){const m=8,w=C.width+2*m,h=C.height+2*m,c=cv(w,h),g=cx(c);g.drawImage(C,m,m);const D=g.getImageData(0,0,w,h),p=D.data,A=new Float32Array(w*h);for(let i=0;i<w*h;i++)A[i]=p[i*4+3]/255;
 for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const i=y*w+x;if(!A[i])continue;let s=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)s+=A[i+b*w+a];const v=Math.max(0,Math.min(1,(s/25-.56)/.3));p[i*4+3]=255*v*v*(3-2*v)}
 g.putImageData(D,0,0);return c.toDataURL('image/webp',.9)}
// Borde oscuro, como el del dibujo
function inked(one,e){const out=cv(one.width+2*e,one.height+2*e),z=cx(out),ink=cv(one.width,one.height),j=cx(ink);j.drawImage(one,0,0);j.globalCompositeOperation='source-in';j.fillStyle='#6b4a58';j.fillRect(0,0,ink.width,ink.height);for(let i=0;i<12;i++)z.drawImage(ink,e+Math.cos(i*Math.PI/6)*e*.75,e+Math.sin(i*Math.PI/6)*e*.75);z.drawImage(one,e,e);return out}
function fitOn(){if(!C)return;const t=forma();bx=null;if(T[t]){pts=pts||detect(t);const w=warp(t);if(w){const e=2.5,o=inked(w.c,e*2|0);bx=[w.x-e,w.y-e,o.width/2,o.height/2];cut=o.toDataURL('image/webp',.88)}}
 if(!bx){const k=Math.min(1,380/Math.max(C.width,C.height)),one=cv(Math.round(C.width*k),Math.round(C.height*k));cx(one).drawImage(C,0,0,one.width,one.height);const o=inked(one,3);ratio=o.width/o.height;cut=o.toDataURL('image/webp',.86)}prev()}

// ---- Calce: puntos clave de la prenda llevados a la pose del bebé. Se definen a la izquierda y se espejan.
const TOP=['cuello','puñoA','puñoB','axila','ruedo'],T={
bodyC:{cuello:[160,211],'puñoA':[105,254],'puñoB':[141,289],axila:[151,266],ruedo:[137,345],c0:[200,227],c1:[200,380]},
bodyL:{cuello:[160,211],'puñoA':[82,283],'puñoB':[116,316],axila:[150,270],ruedo:[137,345],c0:[200,227],c1:[200,380]},
abr:{cuello:[157,207],'puñoA':[76,284],'puñoB':[114,322],axila:[146,276],ruedo:[133,353],c0:[200,221],c1:[200,359]},
ent:{cuello:[160,211],'puñoA':[82,283],'puñoB':[116,316],axila:[149,272],pieA:[122,474],pieB:[186,478],c0:[200,226],c1:[200,386]},
pan:{cintura:[144,314],pieA:[128,450],pieB:[187,450],c0:[200,321],c1:[200,381]},
sho:{cintura:[144,314],pieA:[122,400],pieB:[191,400],c0:[200,321],c1:[200,378]}};
let C=null,pts=null,bx=null,sure=true,flat=false;
const names=t=>Object.keys(T[t]).filter(k=>k[0]!=='c'||k.length>2);
// Orden del contorno: centro arriba, lado izquierdo hacia abajo, centro abajo, lado derecho hacia arriba
const ring=t=>['c0',...names(t).map(n=>'I'+n),'c1',...names(t).reverse().map(n=>'D'+n)];
const goal=(t,k)=>k[0]==='c'?T[t][k]:k[0]==='I'?T[t][k.slice(1)]:[400-T[t][k.slice(1)][0],T[t][k.slice(1)][1]];
let sil=null;
function silhouette(){const k=200/Math.max(C.width,C.height),w=Math.ceil(C.width*k)+4,h=Math.ceil(C.height*k)+4,c=cv(w,h);cx(c).drawImage(C,2,2,C.width*k,C.height*k);const d=cx(c).getImageData(0,0,w,h).data,m=new Uint8Array(w*h);for(let i=0;i<w*h;i++)m[i]=d[i*4+3]>110?1:0;return{k,w,h,m}}
function contour({w,h,m}){let best=[];const used=new Uint8Array(w*h),D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],at=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&m[y*w+x];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(at(x,y)&&!at(x-1,y)&&!used[y*w+x]){const P=[];let X=x,Y=y,dir=0,n=0;do{P.push([X,Y]);used[Y*w+X]=1;let i=0;for(;i<8;i++){const q=(dir+6+i)%8;if(at(X+D[q][0],Y+D[q][1])){X+=D[q][0];Y+=D[q][1];dir=q;break}}if(i===8)break}while((X!==x||Y!==y)&&++n<6000);if(P.length>best.length)best=P}return best}
const near=(P,p)=>{let b=0,d=1e9;P.forEach((q,i)=>{const e=(q[0]-p[0])**2+(q[1]-p[1])**2;if(e<d){d=e;b=i}});return b};
const arc=(P,a,b,dir)=>{const o=[];for(let i=a;;i=(i+dir+P.length)%P.length){o.push(P[i]);if(i===b)break}return o};
const short=(P,a,b)=>{const f=(b-a+P.length)%P.length;return arc(P,a,b,f<=P.length-f?1:-1)};
const far=(L,ux,uy)=>L.reduce((a,p)=>p[0]*ux+p[1]*uy>a[0]*ux+a[1]*uy?p:a,L[0]);
// Las dos esquinas de una manga o pierna: extremos en la dirección del eje
function tip(L,root){const F=L.reduce((a,p)=>Math.hypot(p[0]-root[0],p[1]-root[1])>Math.hypot(a[0]-root[0],a[1]-root[1])?p:a,L[0]),n=Math.hypot(F[0]-root[0],F[1]-root[1])||1,u=(F[0]-root[0])/n,v=(F[1]-root[1])/n,a=far(L,u-v*.75,v+u*.75),b=far(L,u+v*.75,v-u*.75);return L.indexOf(a)<L.indexOf(b)?[a,b]:[b,a]}
// Mira solo el lado izquierdo; el derecho se resuelve con la máscara espejada
function side(S,t){const{w,h,m}=S,P=contour(S);if(P.length<40)return null;const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),W=x1-x0,H=y1-y0,cxm=Math.round((x0+x1)/2);
 const top=x=>{for(let y=0;y<h;y++)if(m[y*w+x])return y;return h},end=x=>{let y=top(x);while(y<h&&(m[y*w+x]||(y+2<h&&m[(y+2)*w+x])))y++;return y-1};
 const o={ok:true},mid=c=>{const L=[];for(let d=-2;d<=2;d++)L.push(c(cxm+d));return L.sort((a,b)=>a-b)[2]};o.c0=[cxm,mid(top)];
 const legs=t==='pan'||t==='sho'||t==='ent';let bot=[cxm,mid(end)];
 if(legs){let b=bot[1],x=cxm;for(let q=cxm-W*.2|0;q<=cxm+W*.2;q++){const e=end(q);if(e<b-1&&e>y0+H*.2){b=e;x=q}}bot=[x,b];if(b>y0+H*.93){bot=[cxm,y0+H*(t==='sho'?.72:t==='ent'?.62:.45)];o.closed=true}}
 if(!legs){const L=[];for(let q=cxm-W*.16|0;q<=cxm+W*.16;q++)L.push(end(q));L.sort((a,b)=>a-b);bot=[cxm,t==='abr'?L[L.length>>1]:Math.min(bot[1],L[L.length*.8|0])]}
 o.c1=bot;const iB=near(P,o.closed?[cxm,y1]:bot);
 if(t==='pan'||t==='sho'){const band=P.filter(p=>p[1]<y0+H*.3);o.cintura=far(band,-.7,-.72);const L=short(P,near(P,o.cintura),iB),[a,b]=tip(L,[(o.cintura[0]+bot[0])/2,(o.cintura[1]+bot[1])/2]);o.pieA=a;o.pieB=b;o.ok=b[1]-o.cintura[1]>H*.4&&b[0]>a[0];return o}
 const ref=bot[1]-y0;let ax=-1;for(let x=cxm-W*.08|0;x>x0+2;x--)if(end(x)<y0+ref*.64&&end(x)>y0+ref*.12){ax=x;break}
 while(ax>x0+5&&end(ax)-end(ax-3)>7&&end(ax-3)>y0+ref*.12)ax--; // sube por el costado si encontró la cintura
 const bw=ax>0?2*(cxm-ax):W;let nx=cxm-bw*.2|0,ny=top(nx);for(let x=cxm-bw*.36|0;x<cxm-bw*.12;x++)if(top(x)<ny){ny=top(x);nx=x}o.cuello=[nx,ny];const iN=near(P,o.cuello);
 if(ax<0||ax-x0<W*.05){o.sin=true;const L=short(P,iN,iB),sh=far(L.filter(p=>p[1]<y0+H*.3),-.8,-.4)||o.cuello;o['puñoA']=sh;o['puñoB']=[sh[0]+1,sh[1]+H*.16];o.axila=[sh[0]+2,sh[1]+H*.2]}
 else{o.axila=[ax,end(ax)];const L=short(P,iN,near(P,o.axila)),[a,b]=tip(L,[(nx+ax)/2,(ny+o.axila[1])/2]);o['puñoA']=a;o['puñoB']=b;o.ok=a[0]<ax&&Math.hypot(a[0]-b[0],a[1]-b[1])<H*.55}
 const L=short(P,near(P,o.axila),iB);if(t==='ent'){const[a,b]=tip(L,[(o.axila[0]+bot[0])/2,bot[1]]);o.pieA=a;o.pieB=b;o.ok=o.ok&&b[1]>bot[1]}else{o.ruedo=!o.sin&&$('ftipo').value.startsWith('body')?far(L,-1,.35):far(L,-.7,.72);o.ok=o.ok&&o.ruedo[1]>o.axila[1]}
 return o}
function detect(t){sil=silhouette();const F={...sil,m:new Uint8Array(sil.m.length)};for(let y=0;y<sil.h;y++)for(let x=0;x<sil.w;x++)F.m[y*sil.w+x]=sil.m[y*sil.w+sil.w-1-x];
 let a=side(sil,t),b=side(F,t);const o={},un=p=>[(p[0]-2)/sil.k,(p[1]-2)/sil.k],mir=p=>[sil.w-1-p[0],p[1]];if(a?.ok&&b?.ok&&!a.sin!==!b.sin)(a.sin?a:b).ok=false;const okk=!!(a?.ok&&b?.ok);sure=okk;
 if(!a?.ok&&b?.ok)a=b;else if(!b?.ok&&a?.ok)b=a;
 if(!a||!b){for(const k of ring(t))o[k]=[goal(t,k)[0],goal(t,k)[1]];const v=Object.values(o),x=v.map(p=>p[0]),y=v.map(p=>p[1]),X=Math.min(...x),Y=Math.min(...y),W=Math.max(...x)-X,H=Math.max(...y)-Y;for(const k in o)o[k]=[(o[k][0]-X)/W*C.width,(o[k][1]-Y)/H*C.height];return o}
 for(const n of names(t)){o['I'+n]=un(a[n]);o['D'+n]=un(mir(b[n]))}o.c0=un(a.c0);o.c1=un(a.c1);o.sin=a.sin&&b.sin;flat=o.sin&&t!=='bodyC';return o}
function tps(A,B){const n=A.length,m=n+3,sc=Math.max(C.width,C.height),p=A.map(a=>[a[0]/sc,a[1]/sc]),U=(a,b)=>{const d=(a[0]-b[0])**2+(a[1]-b[1])**2;return d<1e-12?0:d*Math.log(d)},K=[];
 for(let i=0;i<m;i++){const q=new Float64Array(m+2);if(i<n){for(let j=0;j<n;j++)q[j]=U(p[i],p[j]);q[i]+=.0015;q[n]=1;q[n+1]=p[i][0];q[n+2]=p[i][1];q[m]=B[i][0];q[m+1]=B[i][1]}else for(let j=0;j<n;j++)q[j]=i===n?1:p[j][i-n-1];K.push(q)}
 for(let c=0;c<m;c++){let b=c;for(let i=c+1;i<m;i++)if(Math.abs(K[i][c])>Math.abs(K[b][c]))b=i;if(Math.abs(K[b][c])<1e-10)return null;[K[c],K[b]]=[K[b],K[c]];for(let i=0;i<m;i++)if(i!==c){const v=K[i][c]/K[c][c];if(v)for(let j=c;j<m+2;j++)K[i][j]-=v*K[c][j]}}
 const w=[0,1].map(z=>K.map((q,i)=>q[m+z]/q[i]));return(x,y)=>{const v=[x/sc,y/sc],u=p.map(a=>U(v,a));return w.map(W=>{let s=W[n]+W[n+1]*v[0]+W[n+2]*v[1];for(let i=0;i<n;i++)s+=W[i]*u[i];return s})}}
function warp(t){const R=ring(t),Q={};for(const k of R)Q[k]=[...goal(t,k)];
 if(T[t].ruedo){const hy=(pts.Iruedo[1]+pts.Druedo[1])/2,hh=hy-(pts.Icuello[1]+pts.Dcuello[1])/2;if(pts.c1[1]-hy<hh*.09)Q.c1=[200,Q.Iruedo[1]+5]}
 if(pts.sin)for(const[a,f]of[['I',x=>x],['D',x=>400-x]]){Q[a+'puñoA']=[f(137),220];Q[a+'puñoB']=[f(140),250];Q[a+'axila']=[f(142),262]}
 // Contorno intermedio: conserva el dibujo propio de la prenda, amortiguado
 const k=sil.k,P=contour(sil).map(p=>[(p[0]-2)/k,(p[1]-2)/k]),A=[],B=[];
 R.forEach((n,i)=>{const e=R[(i+1)%R.length],a=pts[n],b=pts[e],qa=Q[n],qb=Q[e];A.push(a);B.push(qa);const dx=b[0]-a[0],dy=b[1]-a[1],dd=dx*dx+dy*dy;if(dd<60)return;
  const L=short(P,near(P,a),near(P,b)),len=Math.sqrt(dd);if(L.length<6||L.length>len*k*2.6)return;const ux=qb[0]-qa[0],uy=qb[1]-qa[1];
  for(const z of[.17,.33,.5,.67,.83]){const p=L[L.length*z|0],px=p[0]-a[0],py=p[1]-a[1],s=(px*dx+py*dy)/dd,c=Math.max(-.22,Math.min(.22,(dx*py-dy*px)/dd))*.6;if(s<.05||s>.95)continue;A.push(p);B.push([qa[0]+ux*s-uy*c,qa[1]+uy*s+ux*c])}});
 // Deformación suave (thin-plate spline): pasa por los puntos sin ondular los bordes
 const f=tps(A,B);if(!f){sure=false;return null}
 const N=34,W=C.width,H=C.height,S=cx(C).getImageData(0,0,W,H).data,G=[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)G.push(f(i*W/N,j*H/N));
 const full=(i,j)=>{let n=0;for(let b=0;b<4;b++)for(let a=0;a<4;a++){const x=Math.min(W-1,(i+a/3)*W/N|0),y=Math.min(H-1,(j+b/3)*H/N|0);if(S[(y*W+x)*4+3]>40)n++}return n},cells=[];let bad=0,all=0;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const n=full(i,j);if(!n)continue;const v=[j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i,(j+1)*(N+1)+i+1];cells.push([i,j,v]);for(const q of v){const g=G[q];x0=Math.min(x0,g[0]);x1=Math.max(x1,g[0]);y0=Math.min(y0,g[1]);y1=Math.max(y1,g[1])}if(n>12){all++;const[a,b,c]=v.map(q=>G[q]);if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<=0)bad++}}
 if(!all||x1-x0>420||y1-y0>420){sure=false;return null}if(bad/all>.08)sure=false;
 x0=Math.floor(x0);y0=Math.floor(y0);const z=2,w=Math.ceil((x1-x0)*z)+2,h=Math.ceil((y1-y0)*z)+2,c=cv(w,h),O=cx(c).createImageData(w,h),o=O.data;
 const tri=(a,b,d,sa,sb,sd)=>{const X=[a,b,d].map(p=>(p[0]-x0)*z),Y=[a,b,d].map(p=>(p[1]-y0)*z),D=(Y[1]-Y[2])*(X[0]-X[2])+(X[2]-X[1])*(Y[0]-Y[2]);if(Math.abs(D)<1e-6)return;
  for(let y=Math.max(0,Math.floor(Math.min(...Y)));y<=Math.min(h-1,Math.ceil(Math.max(...Y)));y++)for(let x=Math.max(0,Math.floor(Math.min(...X)));x<=Math.min(w-1,Math.ceil(Math.max(...X)));x++){const l=((Y[1]-Y[2])*(x-X[2])+(X[2]-X[1])*(y-Y[2]))/D,m=((Y[2]-Y[0])*(x-X[2])+(X[0]-X[2])*(y-Y[2]))/D,n=1-l-m;if(l<-.001||m<-.001||n<-.001)continue;
   const u=Math.max(0,Math.min(W-1.01,l*sa[0]+m*sb[0]+n*sd[0])),v=Math.max(0,Math.min(H-1.01,l*sa[1]+m*sb[1]+n*sd[1])),i=u|0,j=v|0,fu=u-i,fv=v-j,q=(y*w+x)*4,e=(j*W+i)*4,ws=[(1-fu)*(1-fv),fu*(1-fv),(1-fu)*fv,fu*fv],es=[e,e+4,e+W*4,e+W*4+4];let al=0,R=0,g=0,bb=0;for(let k=0;k<4;k++){const aa=S[es[k]+3]*ws[k];al+=aa;R+=S[es[k]]*aa;g+=S[es[k]+1]*aa;bb+=S[es[k]+2]*aa}if(al>o[q+3]){o[q]=R/al;o[q+1]=g/al;o[q+2]=bb/al;o[q+3]=al}}};
 for(const[i,j,v]of cells){const s=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]].map(p=>[p[0]*W/N,p[1]*H/N]);tri(G[v[0]],G[v[1]],G[v[2]],s[0],s[1],s[2]);tri(G[v[1]],G[v[3]],G[v[2]],s[1],s[3],s[2])}
 cx(c).putImageData(O,0,0);return{c,x:x0,y:y0}}
// Corrección manual sobre la foto original
let add=false,pd=null,hold=null;const PAD=26;
function edit(){const c=$('ed'),g=cx(c);
 if(draft==='pts'){c.width=C.width+2*PAD;c.height=C.height+2*PAD;g.fillStyle='#fff0c7';g.fillRect(0,0,c.width,c.height);g.drawImage(C,PAD,PAD);const R=ring(forma()),k=c.width/(c.getBoundingClientRect().width||c.width);g.beginPath();R.forEach(n=>g.lineTo(pts[n][0]+PAD,pts[n][1]+PAD));g.closePath();g.setLineDash([7*k,5*k]);g.lineWidth=2*k;g.strokeStyle='#d9303e';g.stroke();g.setLineDash([]);for(const n of R){g.beginPath();g.arc(pts[n][0]+PAD,pts[n][1]+PAD,(n===hold?13:8)*k,0,7);g.fillStyle=n===hold?'#ffcf3f':'#d9303e';g.fill();g.lineWidth=3*k;g.strokeStyle='#fff';g.stroke()}return}
 c.width=src.width;c.height=src.height;g.drawImage(src,0,0);const s=cv(c.width,c.height),k=cx(s);k.fillStyle='#d9303e';k.fillRect(0,0,s.width,s.height);k.globalCompositeOperation='destination-out';k.drawImage(M,0,0);g.globalAlpha=.68;g.drawImage(s,0,0);g.globalAlpha=1}
const tip2=()=>giro?'La foto estaba de costado y la giré. Si quedó al revés, tocá "90°" dos veces.':flat&&T[forma()]&&forma()!=='bodyC'&&pts?.sin?'No distingo las mangas. Sacá la foto con las mangas abiertas, separadas del cuerpo.':sure||!T[forma()]?TIP:'No reconocí bien la forma. Tocá "Ajustar puntos" y acomodalos.';
function mode(on){draft=on;$('ed').hidden=!on;$('prev').style.display=on?'none':'';$('brush').hidden=on!=='cut';$('campos').hidden=$('ajuste').hidden=$('foto').hidden=!!on;$('vest').hidden=on==='cut';$('limpia').hidden=!!on||!rec;$('fix').hidden=on==='pts'||!cut;$('fpt').hidden=on==='cut'||!cut||!T[forma()];$('fix').textContent=on?'Listo':'Corregir recorte';$('fpt').textContent=on?'Listo':'Ajustar puntos';botones();
 if(on){$('dp').textContent=on==='pts'?'Llevá cada punto a su lugar: cuello, puños, axilas, cintura o ruedo.':'En rojo, lo que no se ve. Pintá para borrar o recuperar.';edit()}else if(M&&src)$('dp').textContent=tip2()}
$('fix').onclick=()=>{const on=!draft;mode(on&&'cut');if(!on){bake();$('dp').textContent=cut?tip2():$('dp').textContent}};
$('fpt').onclick=()=>{const on=!draft;if(on&&!pts)return;mode(on&&'pts')};
const tool=v=>{add=v;$('badd').setAttribute('aria-pressed',v);$('bdel').setAttribute('aria-pressed',!v)};$('badd').onclick=()=>tool(true);$('bdel').onclick=()=>tool(false);
const xy=e=>{const r=$('ed').getBoundingClientRect(),k=$('ed').width/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k,k]};
const paint=e=>{const[x,y,k]=xy(e);if(hold){pts[hold]=[Math.max(-PAD,Math.min(C.width+PAD,x-PAD)),Math.max(-PAD,Math.min(C.height+PAD,y-PAD))];pts.sin=false;edit();return}
 mNueva=true;const g=cx(M);g.globalCompositeOperation=add?'source-over':'destination-out';g.lineWidth=26*k;g.lineCap='round';g.beginPath();g.moveTo(...(pd||[x,y+.1]));g.lineTo(x,y);g.stroke();g.globalCompositeOperation='source-over';pd=[x,y];edit()};
$('ed').onpointerdown=e=>{pd=null;$('ed').setPointerCapture(e.pointerId);if(draft==='pts'){const[x,y]=xy(e);hold=ring(forma()).reduce((a,n)=>{const d=Math.hypot(pts[n][0]+PAD-x,pts[n][1]+PAD-y);return d<a[1]?[n,d]:a},[null,1e9])[0];edit();return}paint(e)};
$('ed').onpointermove=e=>{if(pd||hold)paint(e)};$('ed').onpointerup=$('ed').onpointercancel=()=>{pd=null;if(hold){hold=null;sure=true;edit();fitOn()}};
