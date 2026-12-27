"use strict";
/* Progreso del jugador: experiencia, nivel, retos, partida a medias y copia para llevárselo a otro móvil. */
const PRG0={xp:0,n:0,ok:0,hard:0,run:0,fast:0,games:0,days:0,last:"",key:"",done:[]};
let prg={...PRG0,...store.get("prog",{xp:got.length*60})},ses=0,ses0=1; // quien ya jugaba empieza con lo que llevaba
const hasta=n=>50*(n-1)*(n+4),nivelXp=x=>{let n=1;while(x>=hasta(n+1))n++;return n};
const RANGO=[[40,"Leyenda del cine"],[30,"Director"],[20,"Crítico"],[15,"Proyeccionista"],[10,"Taquillero"],[6,"Acomodador"],[3,"Palomitero"],[1,"Espectador"]],rango=n=>RANGO.find(r=>n>=r[0])[1];
const barra=(x=prg.xp)=>{const n=nivelXp(x),a=hasta(n);return`<span class="xp"><i style="width:${Math.round(100*(x-a)/(hasta(n+1)-a))}%"></i></span>`};
const RETOS=[["r5","Acierta 5 seguidas",5,()=>prg.run],["fast","Acierta en menos de 4 segundos",1,()=>+(prg.fast>0&&prg.fast<4000)],["win","Gana una partida con amigos",1,()=>store.get("wins",0)],["d3","Juega 3 días seguidos",3,()=>prg.days],["h10","Acierta 10 en rondas difíciles",10,()=>prg.hard],["g10","Termina 10 partidas",10,()=>prg.games],["t50","Reúne 50 títulos",50,()=>got.length],["r10","Acierta 10 seguidas",10,()=>prg.run],["d7","Juega 7 días seguidos",7,()=>prg.days],["w10","Gana 10 partidas con amigos",10,()=>store.get("wins",0)],["t150","Reúne 150 títulos",150,()=>got.length]];
const PREMIO=200,xpDe=(ok,g,l)=>ok?Math.round(g/10*[0,.7,1,1.5][l||2]):10;
SON.sube=()=>[523,659,784,1047,1319].forEach((f,i)=>nota(f,.1+i*.1,i===4?.7:.22));
function guarda(){store.set("prog",prg)}
function suma(x){const a=nivelXp(prg.xp);prg.xp+=x;ses+=x;const b=nivelXp(prg.xp);if(b>a){son("sube",[40,60,80]);note(`¡Nivel ${b}! ${rango(b)===rango(a)?"Sigue así":"Ahora eres "+rango(b)}`)}}
function retos(){for(const[k,t,m,f]of RETOS)if(!prg.done.includes(k)&&f()>=m){prg.done.push(k);suma(PREMIO);note("Reto conseguido: "+t.toLowerCase())}}
const dia=(d=0)=>new Date(Date.now()-d*864e5).toLocaleDateString("sv");
// se apunta al salir de cada respuesta, cuando el anfitrión ya no puede corregirla, y una sola vez
function apunta(v){const p=v?.phase==="reveal"&&v.players.find(q=>q.id===me);if(!p||p.out||!v.item)return;const k=v.code+v.take+v.item.t;if(prg.key===k)return;prg.key=k;
 if(prg.last!==dia()){prg.days=prg.last===dia(1)?prg.days+1:1;prg.last=dia()}
 prg.n++;if(p.ok){prg.ok++;if(v.lv===3)prg.hard++;prg.run=Math.max(prg.run,p.run);if(!prg.fast||p.ms<prg.fast)prg.fast=p.ms}
 suma(xpDe(p.ok,p.gain,v.lv));guarda()}
{const antes=take;take=v=>{const a=V;if(a&&a.phase!==v.phase)apunta(a);if(v.phase==="ready"&&!v.round){ses=0;ses0=nivelXp(prg.xp)}
 const fin=a&&a.phase!=="end"&&v.phase==="end";antes(v);
 if(fin){if(v.players.some(q=>q.id===me)){prg.games++;if(!v.solo&&v.players[0].id===me)suma(150)}retos();guarda();draw()}else if(a?.phase==="reveal"&&v.phase!=="reveal"){retos();guarda()}}}
{const antes=draw;draw=()=>{antes();if(V?.phase!=="end"||V.sala||!V.players.some(q=>q.id===me))return;const n=nivelXp(prg.xp);
 $("podio").insertAdjacentHTML("beforeend",`<div class="gana"><b>${n>ses0?"¡Subes al nivel "+n+"!":"Nivel "+n}</b>${barra()}<span>+${ses} de experiencia. Te faltan ${hasta(n+1)-prg.xp} para el nivel ${n+1}.</span></div>`)}}
{const antes=leave;leave=()=>{apunta(V);retos();guarda();antes()}}

/* ---------- portada: nivel y partida a medias ---------- */
const entero=x=>Number.isFinite(+x)?Math.max(0,Math.min(1e8,Math.round(+x))):0;
$("bAlbum").insertAdjacentHTML("beforeend",'<span class="nv"></span><span id="bXp"></span>');
{const antes=home;home=()=>{antes();$("fiesta").innerHTML="";const n=nivelXp(prg.xp);$("bAlbum").querySelector(".nv").textContent=n;$("bXp").innerHTML=barra();$("bAlbum").setAttribute("aria-label","Tu progreso: nivel "+n);
 const o=store.get("room",null),s=o?.S,b=$("bResume");if(s?.alone&&s.solo&&!hashCode()&&s.phase!=="end"&&s.phase!=="lobby"&&s.titles?.length&&s.players?.[0]&&Date.now()-s.when<30*864e5){
  b.hidden=false;b.innerHTML=ico("play")+`Seguir partida, ronda ${Math.min(10,s.of-s.left+(s.phase==="reveal"&&s.left?1:0))} de ${s.of}`;b.onclick=()=>{ses=0;ses0=nivelXp(prg.xp);host("SOLOS",o,true)}}}}

/* ---------- perfil ---------- */
document.querySelector("#s-album .barra").insertAdjacentHTML("afterend",'<div id="perfil"></div>');
{const antes=album;album=()=>{antes();const n=nivelXp(prg.xp),w=store.get("wins",0),rec=[1,2,3,4].map(l=>[NIV[l].n,store.get(l===2?"best":"best"+l,0)]).filter(x=>x[1]),dd=prg.last===dia()||prg.last===dia(1)?prg.days:0,D=[[got.length,got.length===1?"título":"títulos"],[prg.n?Math.round(100*prg.ok/prg.n)+"%":"–","aciertos"],[prg.run,"mejor racha"],[prg.games,prg.games===1?"partida":"partidas"],[w,w===1?"victoria":"victorias"],[dd,dd===1?"día seguido":"días seguidos"]];
 $("perfil").innerHTML=`<div class="ficha">${mono(myCh(),"feliz")}<div><h2>${esc(myName())}</h2><p>Nivel ${n}, ${rango(n)}</p>${barra()}<p>${prg.xp-hasta(n)} de ${hasta(n+1)-hasta(n)} de experiencia</p></div></div>
 <div class="datos">${D.map(d=>`<div><b>${d[0]}</b>${d[1]}</div>`).join("")}</div>
 ${rec.length?`<h2>Tus récords</h2><div class="datos">${rec.map(r=>`<div><b>${r[1]}</b>${r[0]}</div>`).join("")}</div>`:""}
 <h2>Retos</h2><div class="retos">${RETOS.map(([k,t,m,f])=>{const y=prg.done.includes(k),x=Math.min(m,f());return`<div class="reto${y?" ya":""}">${t}<span>${y?ico("bien"):m>1?x+" de "+m:"+"+PREMIO}</span>${y||m<2?"":`<span class="xp"><i style="width:${100*x/m}%"></i></span>`}</div>`}).join("")}</div>
 <button class="btn bl sec" data-cop>${ico("entrada")}Llevar mi progreso a otro móvil</button>`}}

/* ---------- copia del progreso ---------- */
const TODOS=[...CINE,...SONGS],B64="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const marca=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return[0,6,12,18].map(b=>B64[h>>>b&63]).join("")};
function copia(){const b={};for(const k of["best","best1","best3","best4","wins"])b[k]=store.get(k,0);
 const s=JSON.stringify({n:store.get("name",""),c:look,p:prg,b,g:got.map(marca).join(""),i:pid,s:salas});return"UF1."+btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"")}
// al recuperar se junta con lo que haya: nunca se pierde nada
function recupera(txt){try{const m=/UF1\.([\w-]+)/.exec(txt.replace(/\s/g,"")),d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)))),N=entero,p=d.p||{};
  if(!got.length&&!prg.n&&!salas.length&&/^[a-z0-9]{4,20}$/.test(d.i)&&d.i!==pid){store.set("pid",d.i);setTimeout(()=>location.reload(),1800)} // móvil nuevo: mismo jugador en las salas
  if(Array.isArray(d.s))d.s.forEach(juntaSala);
  const S1=new Set(String(d.g||"").match(/.{4}/g)||[]);got=[...new Set([...got,...TODOS.filter(s=>S1.has(marca(s.t))).map(s=>s.t)])];store.set("got",got);
  const fast=N(p.fast),mas=N(p.xp)>prg.xp;for(const k of["xp","n","ok","hard","run","games"])if(k!=="n"&&k!=="ok")prg[k]=Math.max(prg[k],N(p[k]));
  if(N(p.n)>prg.n){prg.n=N(p.n);prg.ok=Math.min(prg.n,N(p.ok))}if(fast&&(!prg.fast||fast<prg.fast))prg.fast=fast;
  if(/^\d{4}-\d\d-\d\d$/.test(p.last)&&p.last>=prg.last){prg.days=p.last===prg.last?Math.max(prg.days,N(p.days)):N(p.days);prg.last=p.last}
  prg.done=RETOS.map(r=>r[0]).filter(k=>prg.done.includes(k)||p.done?.includes?.(k));
  for(const k of["best","best1","best3","best4","wins"])store.set(k,Math.max(store.get(k,0),N(d.b?.[k])));
  if(d.n&&!$("name").value.trim()){$("name").value=String(d.n).slice(0,16);store.set("name",$("name").value)}
  if(mas&&CH[d.c]&&open(d.c)){look=d.c;store.set("ch",look)}
  guarda();home();if(now==="album")album();return true}catch{return false}}
document.body.insertAdjacentHTML("beforeend",`<dialog id="dCop"><h2 id="copT"></h2><p id="copP"></p><button class="btn" id="copC">Copiar mi progreso</button><h3 id="copH">¿Ya tienes un código?</h3><textarea id="copI" aria-label="Código de progreso" placeholder="Pégalo aquí" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea><p id="copM" role="status"></p><button class="btn am" id="copR">Recuperar progreso</button><button class="btn bl sec" data-cierra id="copX"></button></dialog>`);
function abreCopia(nuevo){$("copT").textContent=nuevo?"¿Ya jugabas en Safari?":"Tu progreso";$("copP").textContent=nuevo?"Pega el código que copiaste al instalar el juego y sigue donde estabas.":"Tu nivel, tus títulos y tus salas se guardan solos en este móvil. Para seguir en otro, copia tu código y pégalo allí en esta misma pantalla.";
 $("copC").hidden=$("copH").hidden=nuevo;$("copX").textContent=nuevo?"Empezar de cero":"Cerrar";$("copI").value=$("copM").textContent="";$("dCop").showModal()}
async function alPorta(b){const c=copia();try{await navigator.clipboard.writeText(c);b.textContent="Copiado"}catch{$("copI").value=c;$("copI").select();$("copM").textContent="Copia este texto a mano."}setTimeout(()=>b.textContent="Copiar mi progreso",2500)}
$("copC").onclick=e=>alPorta(e.currentTarget);
$("copR").onclick=async()=>{let t=$("copI").value;if(!t.trim())try{t=await navigator.clipboard.readText();$("copI").value=t}catch{}
 if(!t.trim()){$("copM").textContent="Pega primero el código.";return}if(recupera(t)){$("dCop").close();son("bien");note("Progreso recuperado: nivel "+nivelXp(prg.xp))}else $("copM").textContent="Ese código no está completo. Cópialo otra vez."};
document.addEventListener("click",e=>{if(e.target.closest("[data-cop]"))abreCopia(false)});

/* ---------- como una app ---------- */
{const app=matchMedia("(display-mode:standalone)").matches||navigator.standalone===true,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,vacio=()=>!got.length&&!prg.n&&!prg.xp;
 // en iPhone la app no ve lo guardado en Safari: se copia al instalar y se pega al abrirla
 if(ios&&!app){$("insNota").insertAdjacentHTML("afterend",'<button class="btn bl sec" id="insC">Copiar mi progreso</button>');$("insC").onclick=e=>alPorta(e.currentTarget);
  const f=$("bIns").onclick;$("bIns").onclick=async()=>{await f();$("insC").hidden=vacio();$("insNota").textContent=vacio()?"¿No sale la opción? Abre el enlace en Safari.":"Antes de instalar, copia tu progreso: al abrir la app te lo pedirá. ¿No sale la opción? Abre el enlace en Safari."}}
 if(ios&&app&&vacio()&&!store.get("visto",0)){const f=()=>{store.set("visto",1);setTimeout(()=>abreCopia(true),900)};$("titulo")?$("titulo").addEventListener("click",f,{once:true}):f()}
 // que el navegador no borre el progreso para hacer sitio
 addEventListener("click",()=>{try{navigator.storage?.persist?.().catch(()=>{})}catch{}},{once:true});
 // el botón atrás del móvil vuelve a la pantalla anterior en vez de cerrar el juego
 let puesto=false;const pon=()=>{if(!puesto){puesto=true;history.pushState({uf:1},"")}};
 const antes=show;show=s=>{antes(s);if(s!=="home")pon()};document.addEventListener("click",e=>{if(e.target.closest("[data-abre],[data-cop],#bIns"))pon()});
 addEventListener("popstate",()=>{puesto=false;const d=document.querySelector("dialog[open]");if(d)d.close();else if(now==="game"||now==="room")document.querySelector(`#s-${now} [data-sal]`).click();else document.querySelector(`#s-${now} .barra [data-ve],#s-${now} #bPickX`)?.click();if(now!=="home"||document.querySelector("dialog[open]"))pon()})}
home();
