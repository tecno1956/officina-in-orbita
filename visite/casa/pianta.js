// Planimetria dallo stato della visita: un solo elenco di segni, disegnato in PDF (A3, 1:100), DXF e anteprima.
let D=null; export async function dati(){ return D??=await fetch('pianta.json?v=1').then(r=>{ if(!r.ok) throw Error('pianta'); return r.json(); }); }
const it=(v,n=2)=>v.toFixed(n).replace('.',','), PI=Math.PI;
const COL={nero:[.13,.13,.13],muro:[.22,.22,.22],giallo:[1,.84,.1],rosso:[.82,.12,.1],fine:[.45,.45,.45],chiaro:[.72,.72,.72],bianco:[1,1,1],arredo:[.95,.93,.89],pil:[.5,.5,.5],grigio:[.38,.38,.38]};
const lati=d=>[Math.max(d[0],d[1]),Math.min(d[0],d[1]),d[2]].map(z=>Math.round(z*100));
class Foglio{ constructor(){this.l=[]} poli(p,o={}){ this.l.push({t:'p',p,...o}); } riga(a,b,o={}){ this.l.push({t:'l',p:[a,b],...o}); } testo(x,y,s,h,o={}){ this.l.push({t:'t',x,y,s:String(s),h,...o}); } }
const ret=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const arco=(cx,cy,r,a,b,n=24)=>Array.from({length:n+1},(_,i)=>{ const t=(a+(b-a)*i/n)*PI/180; return [cx+r*Math.cos(t),cy+r*Math.sin(t)]; });
// ---- un disegno in metri; f.l riceve i segni gia nelle coordinate della casa
const ATTUALI=[['Soggiorno','circa 45 m²',6.1,5.8],['Cucina','3,70 × 4,45 m',.1,3.3],['Studio','3,85 × 5,30 m',-3.77,2.9],['Camera 2','circa 12 m²',2.1,9.8],['Bagno','1,70 × 3,85 m',-.7,9.3],['Camera','4,05 × 3,85 m',-3.7,9.4],['Bagno','3,00 × 1,65 m',-4.2,6.4],['Disimpegno','4,55 × 1,65 m',-.3,6.6]].map(([nome,mis,x,y])=>({nome,mis,x,y}));
const porteVicine=(x,y,L)=>D.porte.some(([a,b,w])=>Math.abs(a-x)<L+w*.6&&Math.abs(b-y)<w)||Math.hypot(x-D.scala.c[0],y-D.scala.c[1])<D.scala.re+.5;
export function disegno(s,progetto){ const f=new Foglio(), o=D.op[s.op], S=D.scala, B={liv:'ESTERNO',c:'chiaro',w:.1};
  for(const r of D.balconi) f.poli(ret(...r),B);
  const muro=(r,liv,fill,c='nero')=>f.poli(ret(...r),{liv,fill,c,w:.18});
  // muri: attuale = quelli che restano + quelli che si toglierebbero
  for(const r of o.muri) muro(r,'MURI','muro'); for(const r of o.via) muro(r,progetto?'DEMOLIZIONI':'MURI',progetto?'giallo':'muro'); if(progetto) for(const r of o.nuovi) muro(r,'NUOVE_COSTRUZIONI','rosso','rosso');
  { const [cx,cy]=S.c; f.poli([...arco(cx,cy,S.re,0,180,48),...arco(cx,cy,S.ri,180,0,48)],{liv:'MURI',fill:'muro',c:'nero',w:.18}); f.poli(arco(cx,cy,1.12,0,180,30),{liv:'SCALA',c:'fine',w:.1,aperta:1}); for(let i=1;i<14;i++){ const a=i*PI/14; f.riga([cx+1.12*Math.cos(a),cy+1.12*Math.sin(a)],[cx+S.ri*Math.cos(a),cy+S.ri*Math.sin(a)],{liv:'SCALA',c:'chiaro',w:.08}); } }
  for(const r of D.pilastri) f.poli(ret(...r),{liv:'PILASTRI',fill:'pil',c:'nero',w:.18});
  for(const q of D.finestre){ const [a,b,c,d]=q.r, W={liv:'SERRAMENTI',c:'nero',w:.13}; f.poli(ret(a,b,c,d),{...W,fill:'bianco'}); for(const k of [.38,.62]) q.k==='x'?f.riga([a,b+(d-b)*k],[c,b+(d-b)*k],W):f.riga([a+(c-a)*k,b],[a+(c-a)*k,d],W); }
  for(const [x,y,w,a0,ap] of D.porte){ const a1=a0+ap*88, p=[x+w*Math.cos(a1*PI/180),y+w*Math.sin(a1*PI/180)]; f.riga([x,y],p,{liv:'PORTE',c:'nero',w:.18}); f.poli(arco(x,y,w,a0,a1,14),{liv:'PORTE',c:'fine',w:.08,aperta:1}); }
  const arr=[], ape=[], occ=[]; const scat=q=>[Math.min(...q.map(v=>v[0])),Math.min(...q.map(v=>v[1])),Math.max(...q.map(v=>v[0])),Math.max(...q.map(v=>v[1]))], cop=(x0,y0,x1,y1)=>occ.reduce((a,b)=>a+Math.max(0,Math.min(x1,b[2])-Math.max(x0,b[0]))*Math.max(0,Math.min(y1,b[3])-Math.max(y0,b[1])),0);
  if(progetto){ for(const p of o.fissi) occ.push(scat(p)), f.poli(p,{liv:'ARREDI_FISSI',c:'grigio',w:.1,fill:'bianco'});
    const pz=s.pezzi, tr=(p,q)=>{ const c=Math.cos(p.r),n=Math.sin(p.r); return q.map(([x,y])=>[p.X+x*c-y*n,p.Y+x*n+y*c]); };
    for(const p of pz.filter(p=>p.tipo==='tappeto')) for(const q of D.mod[p.id]?.s||[]) f.poli(tr(p,q),{liv:'TAPPETI',c:'chiaro',w:.08,tr:1});
    const num={}; for(const p of pz.filter(p=>p.tipo==='terra')){ const m=D.mod[p.id]; if(!m) continue; for(const q of m.s) occ.push(scat(tr(p,q))), f.poli(tr(p,q),{liv:'ARREDI',c:'nero',w:.13,fill:'arredo'}); for(const q of m.p) f.poli(tr(p,q),{liv:'ARREDI',c:'fine',w:.06}); const n=num[p.id]??=(arr.push({nome:p.nome,d:m.d,q:0}),arr.length); arr[n-1].q++; const c=Math.cos(p.r),k=Math.sin(p.r), xs=m.s.flat(); if(!xs.length) continue; const x=(Math.min(...xs.map(v=>v[0]))+Math.max(...xs.map(v=>v[0])))/2,y=(Math.min(...xs.map(v=>v[1]))+Math.max(...xs.map(v=>v[1])))/2; f.testo(p.X+x*c-y*k,p.Y+x*k+y*c-.06,n,.15,{liv:'NUMERI_ARREDI',al:'c',b:1,sf:1}); }
    for(const p of pz.filter(p=>p.tipo==='soffitto')){ f.poli(arco(p.X,p.Y,.07,0,360,14),{liv:'LUCI',c:'fine',w:.08}); f.riga([p.X-.1,p.Y],[p.X+.1,p.Y],{liv:'LUCI',c:'fine',w:.08}); f.riga([p.X,p.Y-.1],[p.X,p.Y+.1],{liv:'LUCI',c:'fine',w:.08}); }
    let nf=0,na=0; for(const p of pz.filter(p=>p.ap)){ const v=p.id==='ap_varco', w=p.w/2, g=(x,y)=>tr(p,[[x,y]])[0], sg=v?'A'+ ++na:(p.id==='ap_porta'?'PF':'F')+ ++nf; f.poli([g(-w,0),g(w,0),g(w,p.t),g(-w,p.t)],{liv:'DEMOLIZIONI',c:'rosso',w:.18,fill:'giallo'}); if(!v) for(const k of [.38,.62]) f.riga(g(-w,p.t*k),g(w,p.t*k),{liv:'SERRAMENTI_NUOVI',c:'rosso',w:.18}); const A_=g(0,-.28),B_=g(0,p.t+.28), qn=([x,y])=>cop(x-.2,y-.15,x+.2,y+.15), [tx,ty]=qn(B_)<qn(A_)-1e-6?B_:A_; f.testo(tx,ty-.07,sg,.19,{liv:'APERTURE_NUOVE',c:'rosso',al:'c',b:1,sf:1}); ape.push({sg,nome:p.nome,w:p.w,h:p.h,dav:Math.max(0,p.Z-p.h/2),t:p.t}); } }
  // nomi, misure e metri quadri: nello stato attuale i locali come sono oggi
  const st=progetto?s.stanze:ATTUALI; for(const q0 of st){ const q={...q0,z:1}; if(progetto&&s.op===3) q.nome=q.nome.replace('Casa ',''); if(progetto&&q.r){ const L0=Math.max(lung(q.nome,.2,1),lung(q.mis,.16))/2+.06; q.z=Math.max(.72,Math.min(1,(q.r[2]-q.r[0]-.16)/2/L0)); const L=L0*q.z; let m=1e9; for(let x=q.r[0]+L+.05;x<=q.r[2]-L-.05+1e-6;x+=.1)for(let y=q.r[1]+.25;y<=q.r[3]-.45;y+=.1){ const k=cop(x-L,y-.18,x+L,y+.42)*20+Math.hypot(x-q0.x,y-q0.y)*.25+(porteVicine(x,y,L)?3:0); if(k<m){ m=k; q.x=x; q.y=y; } } }
    f.testo(q.x,q.y+.16*q.z,q.nome,.2*q.z,{liv:'TESTI',al:'c',b:1,sf:1}); f.testo(q.x,q.y-.1*q.z,q.mis,.16*q.z,{liv:'TESTI',al:'c',sf:1}); }
  // quote scritte sul foglio originale
  const Q=(a,b,t,vert)=>{ const W={liv:'QUOTE',c:'fine',w:.1}; f.riga(a,b,W); for(const p of [a,b]) f.riga([p[0]-.09,p[1]-.09],[p[0]+.09,p[1]+.09],{...W,c:'nero',w:.18}); f.testo((a[0]+b[0])/2-(vert?.1:0),(a[1]+b[1])/2+(vert?0:.1),t,.2,{liv:'QUOTE',al:'c',rot:vert?90:0}); };
  Q([-6,12.05],[4.2,12.05],'10,20'); if(!progetto||s.quote){ Q([-8.6,8.6],[-8.6,11.6],'3,00',1); Q([-8.6,0],[-8.6,8.6],'8,60',1); }
  return {f,arr,ape}; }
// ---- tavola A3 in millimetri, origine in basso a sinistra
export function tavola(s){ const A=disegno(s,false),P=disegno(s,true),T=new Foglio(), K=10; const metti=(f,ox,oy)=>{ for(const e of f.l) T.l.push({...e,...(e.p?{p:e.p.map(([x,y])=>[ox+x*K,oy+y*K])}:{x:ox+e.x*K,y:oy+e.y*K,h:e.h*K})}); };
  const X1=98,X2=297,Y0=132; T.poli(ret(5.5,5.5,414.5,291.5),{c:'nero',w:.35}); T.testo(14,277,'Questa casa non esiste',7.5,{b:1}); T.testo(14,269.5,s.titolo+'  ·  '+s.data+(s.nome?'  ·  '+s.nome:''),3.8,{c:'grigio'}); T.testo(406,270.5,'Casa di esempio. Misure in metri.',3.4,{al:'r',c:'grigio'});
  metti(A.f,X1,Y0); metti(P.f,X2,Y0); T.testo(X1+22,260,'STATO ATTUALE',4.6,{al:'c',b:1}); T.testo(X2+22,260,'STATO DI PROGETTO',4.6,{al:'c',b:1});
  // legenda
  let y=100; T.riga([14,106],[406,106],{c:'chiaro',w:.2}); const L=[['muro','Muri che restano'],['giallo','Da demolire o aprire'],['rosso','Nuova costruzione'],['pil','Pilastri']]; T.testo(14,y-2,'Legenda',4.2,{b:1}); L.forEach(([c,t],i)=>{ const v=y-9-i*6; T.poli(ret(14,v,22,v+3.6),{fill:c,c:'nero',w:.13}); T.testo(25,v+.6,t,3.2); });
  if(s.op===3){ T.testo(14,y-55,'A = prima casa',3.2); T.testo(14,y-60.5,'B = seconda casa',3.2); }
  T.riga([14,y-38],[64,y-38],{w:.35}); for(let i=0;i<=5;i++) T.riga([14+i*10,y-39.2],[14+i*10,y-36.8],{w:.25}); T.testo(14,y-43.5,'0',2.8,{al:'c'}); T.testo(64,y-43.5,'5 m',2.8,{al:'c'});
  // aperture
  T.testo(82,y-2,'Finestre e aperture aggiunte',4.2,{b:1}); if(!P.ape.length) T.testo(82,y-9,'Nessuna.',3.2); P.ape.slice(0,8).forEach((a,i)=>{ T.testo(82,y-9-i*8.6,a.sg,3.4,{b:1,c:'rosso'}); T.testo(91,y-9-i*8.6,a.nome+': '+it(a.w)+' × '+it(a.h)+' m',3.2); T.testo(91,y-12.8-i*8.6,(a.dav>.02?'davanzale a '+it(a.dav)+' m, ':'a filo pavimento, ')+'muro da '+it(a.t)+' m',2.7,{c:'grigio'}); });
  // arredi
  T.testo(170,y-2,'Arredi (lato lungo × lato corto × altezza, in cm)',4.2,{b:1}); const n=P.arr.length, rig=15, larg=n>rig*2?66:78, max=Math.min(n,rig*3); P.arr.slice(0,max).forEach((a,i)=>{ const x=170+Math.floor(i/rig)*(n>rig*2?79:92), v=y-9-(i%rig)*4.6; T.testo(x+5,v,i+1,2.8,{al:'r',b:1}); T.testo(x+7,v,(a.nome.length>34?a.nome.slice(0,33)+'…':a.nome)+(a.q>1?' (n. '+a.q+')':''),2.8); T.testo(x+larg+8,v,lati(a.d).join(' × '),2.6,{al:'r',c:'grigio'}); });
  // avvertenze
  T.testo(14,15.2,'Casa di esempio per la visita in 3D di Officina in Orbita (officinainorbita.it): non valida per pratiche edilizie. Le misure sono indicative.',2.9,{c:'grigio'}); T.testo(14,11,'In una casa vera, prima di aprire o togliere un muro un tecnico abilitato deve verificare se è portante e quali titoli edilizi servono. Impianti non rappresentati.',2.9,{c:'grigio'});
  return T; }
// ---- PDF scritto a mano: vettoriale, si stampa in scala
const WA={'’':146,'‘':145,'“':147,'”':148,'…':133,'–':150,'€':128}; const byte=c=>{ const k=c.charCodeAt(0); return WA[c]??(k<256?k:63); };
const HW=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
export const lung=(s,h,b)=>[...s].reduce((a,c)=>{ const k=c.normalize('NFD').charCodeAt(0); return a+(HW[k-32]??556); },0)/1000*h*(b?1.06:1)*1.39;
// ---- anteprima su canvas
export function anteprima(T,c,largo){ const k=largo/420,g=c.getContext('2d'); c.width=largo; c.height=Math.round(297*k); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); const X=x=>x*k,Y=y=>c.height-y*k, cc=q=>`rgb(${COL[q].map(v=>Math.round(v*255)).join()})`; g.lineJoin='round'; for(const e of T.l){ if(e.t==='t'){ g.save(); g.translate(X(e.x),Y(e.y)); g.rotate(-(e.rot||0)*PI/180); g.font=`${e.b?'bold ':''}${e.h*1.39*k}px Helvetica,Arial,sans-serif`; g.textAlign=e.al==='c'?'center':e.al==='r'?'right':'left'; if(e.sf){ const L=g.measureText(e.s).width; g.fillStyle='#fff'; g.fillRect(-L/2-.3*k,-(e.h+.5)*k,L+.6*k,(e.h+1)*k); } g.fillStyle=cc(e.c||'nero'); g.fillText(e.s,0,0); g.restore(); } else { g.beginPath(); e.p.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y))); if(e.t==='p'&&!e.aperta) g.closePath(); if(e.fill){ g.fillStyle=cc(e.fill); g.fill(); } g.setLineDash(e.tr?[1.2*k,.8*k]:[]); g.lineWidth=Math.max(.5,(e.w||.13)*k); g.strokeStyle=cc(e.c||'nero'); g.stroke(); } } }
