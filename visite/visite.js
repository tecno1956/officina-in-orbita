// la linea tra il disegno e la casa: parte da sola una volta, poi la muove chi guarda
const S=document.getElementById('soglia'), L=document.getElementById('linea'); let mano=false;
const metti=v=>{ S.style.setProperty('--x',v+'%'); L.value=v; };
const largo=()=>innerWidth>760?56:62;
L.addEventListener('input',()=>{ mano=true; S.style.setProperty('--x',L.value+'%'); });
L.addEventListener('pointerdown',()=>{ mano=true; });
if(matchMedia('(prefers-reduced-motion:reduce)').matches) metti(largo());
else { let t0; const giro=t=>{ if(mano) return; t0??=t; const u=Math.min(1,Math.max(0,(t-t0-500)/2200)); metti(largo()*(1-Math.pow(1-u,4))); if(u<1) requestAnimationFrame(giro); }; requestAnimationFrame(giro); }
// giorno e sera
const N=document.getElementById('sera'), I=document.getElementById('interruttore'), O=document.getElementById('ora');
I.addEventListener('click',()=>{ const s=N.classList.toggle('accesa'); I.setAttribute('aria-pressed',s); I.textContent=s?'Torna a giorno':'Fai venire sera'; O.textContent=s?'Si accendono le lampade':'Qui è ancora giorno'; });
