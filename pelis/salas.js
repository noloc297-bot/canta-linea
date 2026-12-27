"use strict";
/* Salas con nombre: el código no cambia nunca, cada miembro guarda una copia y la puede abrir cualquiera.
   La experiencia de cada sala va aparte. Las copias se juntan quedándose con lo más alto de cada jugador. */
// {c: código, n: nombre, nt: cuándo se le puso, t: última vez, j: {jugador: {n, ch, t, xp, w: victorias, g: partidas}}}
let salas=store.get("salas",[]);
const guardaSalas=()=>{salas.sort((a,b)=>b.t-a.t);store.set("salas",salas)},salaDe=c=>salas.find(s=>s.c===c);
const corto=(x,n)=>String(x??"").replace(/\s+/g," ").trim().slice(0,n);
function juntaSala(o){if(!o||!/^[A-Z]{5}$/.test(o.c))return false;let s=salaDe(o.c),cambia=false;if(!s){s={c:o.c,n:"",nt:0,t:entero(o.t)?+o.t:Date.now(),j:{}};salas.push(s);cambia=true}
 if(corto(o.n,20)&&+o.nt>s.nt){s.n=corto(o.n,20);s.nt=Math.min(+o.nt,Date.now()+864e5);cambia=true}
 for(const[id,p]of Object.entries(o.j||{}).slice(0,80)){if(!/^[a-z0-9]{4,20}$/.test(id)||!p||typeof p!=="object")continue;const q=s.j[id]||(cambia=true,s.j[id]={n:"Jugador",ch:0,t:0,xp:0,w:0,g:0});
  if(+p.f>(q.f||0)){q.f=+p.f;cambia=true}for(const k of["xp","w","g"])if(entero(p[k])>q[k]){q[k]=entero(p[k]);cambia=true}
  if(+p.t>q.t&&corto(p.n,20)){q.n=corto(p.n,20);q.ch=CH[p.ch]?+p.ch:0;q.t=+p.t;cambia=true}}
 if(cambia)guardaSalas();return cambia}
const ido=p=>p.f>0&&p.f>=p.t,orden=s=>Object.entries(s.j).filter(([,p])=>!ido(p)).map(([id,p])=>({id,...p})).sort((a,b)=>b.xp-a.xp||b.w-a.w||a.t-b.t);

/* ---------- el anfitrión apunta la experiencia de la sala ---------- */
let prox=null;const suId=id=>id==="host"?pid:id;
function apuntaSala(){const s=salaDe(S.sala);if(!s)return;const de=p=>s.j[suId(p.id)]||(s.j[suId(p.id)]={n:p.name,ch:p.ch,t:Date.now(),xp:0,w:0,g:0});
 S.players.forEach(p=>{const q=de(p);if(q.n!==p.name||q.ch!==p.ch){q.n=p.name;q.ch=p.ch;q.t=Date.now()}});
 if(S.phase==="reveal"){S.pend=S.solo?[]:S.players.filter(p=>!p.out).map(p=>[suId(p.id),xpDe(p.ok,p.gain,S.lv)]);return}
 cobra(s);if(S.phase==="lobby"||S.phase==="ready"&&!S.round)S.win=0;
 if(S.phase==="end"&&!S.win&&!S.solo){S.win=1;S.players.forEach(p=>de(p).g++);const g=de(rank(S.players)[0]);g.w++;g.xp+=150}
 s.t=Date.now();guardaSalas()}
function cobra(s){for(const[id,x]of S.pend||[])if(s?.j[id])s.j[id].xp+=x;S.pend=null}
{const antes=view;view=()=>{if(prox&&S.code===prox){S.sala=prox;prox=null}if(!S.sala)return antes();apuntaSala();const v=antes(),s=salaDe(S.sala);if(s)v.sala={n:s.n,nt:s.nt,h:pid,...(["lobby","ready","knock","end"].includes(S.phase)?{j:s.j}:{})};return v}}
{const antes=onMsg;onMsg=(id,m)=>{if(m?.t==="sala"){if(S?.sala&&juntaSala({c:S.sala,n:m.n,nt:m.nt,j:m.j}))pub();return}antes(id,m)}}
{const antes=take;take=v=>{if(v.sala&&role==="guest"){juntaSala({c:v.code,n:v.sala.n,nt:v.sala.nt,j:v.sala.j});const s=salaDe(v.code);if(s&&v.sala.j){s.t=Date.now();guardaSalas();
  // si mi copia lleva algo que el anfitrión no tiene, se la paso
  if(s.nt>v.sala.nt||Object.entries(s.j).some(([id,p])=>{const q=v.sala.j[id];return!q||["xp","w","g","f"].some(k=>p[k]>(q[k]||0))}))send({t:"sala",take:v.take,n:s.n,nt:s.nt,j:s.j})}}
 antes(v)}}

/* ---------- abrir: si ya hay alguien dentro se entra; si no, la abres tú ---------- */
let intento=0;
{const antes=leave;leave=()=>{intento++;if(role==="host"&&S?.sala&&S.pend){cobra(salaDe(S.sala));guardaSalas()}antes()}}
function abrir(code){const k=++intento,p=new Peer(window.__PEER||{});let ya=false;waiting(code);$("roomT").textContent="Abriendo "+(salaDe(code)?.n||code)+"…";$("roomMsg").textContent="Mirando si ya hay alguien dentro.";
 const fin=f=>{if(ya)return;ya=true;p.destroy();if(k===intento)f()};
 p.on("open",()=>{const c=p.connect(PRE+code);c.on("open",()=>fin(()=>join(code)));setTimeout(()=>fin(()=>abreYo(code)),4500)});
 p.on("error",e=>{if(e.type==="network")fin(()=>{show("home");note("No hay conexión con el servidor de salas. Prueba otra vez.")})})}
function abreYo(code){prox=code;const o=store.get("room",null),s=o?.S,sigue=s?.sala===code&&s.phase!=="end"&&Date.now()-s.when<6*36e5;show("room");host(code,sigue?o:null)}
// si dos la abren a la vez, se queda la que tenga más gente o la partida empezada, y la otra entra en ella
const peso=()=>S.players.filter(p=>p.on).length*10+(S.phase==="lobby"?0:5);
setInterval(()=>{if(role!=="host"||!S?.sala||!peer?.open)return;const p=peer;if(!p.uid){p.uid=rid();const g=p.got;p.got=m=>{if(m?.k!=="aq")return g.call(p,m);
  if(peer!==p||role!=="host"||m.f===p.uid||peso()>m.p||peso()===m.p&&p.uid<m.f)return;const c=S.code;leave();join(c);note("Ya había alguien en la sala: entras con los demás.")}}
 p.put(p.id,{k:"aq",f:p.uid,p:peso()})},3000);

/* ---------- pantallas ---------- */
const atras=a=>`<div class="barra"><button class="rueda solo" data-ve="${a}" aria-label="Volver">${ico("atras")}</button></div>`;
document.querySelector("main").insertAdjacentHTML("beforeend",`<section id="s-salas" hidden>${atras("home")}<h2>Tus salas</h2><div id="lisS"></div><div class="pie"><button class="btn" id="bNueva">${ico("gente")}Nueva sala</button></div></section>
<section id="s-nueva" hidden>${atras("home")}<h2>¿Cómo se llama la sala?</h2><input id="nomS" maxlength="20" autocomplete="off" aria-label="Nombre de la sala"><div class="decs" id="ideas"></div><p>La sala se queda guardada con su propia clasificación. Quien entre una vez podrá volver siempre que quiera, y abrirla aunque tú no estés.</p><button class="btn" id="bNomS">${ico("sigue")}Seguir</button></section>
<section id="s-sala" hidden>${atras("salas")}<h2 id="salT"></h2><div id="salY"></div><div id="salL" class="clas"></div><div class="dos"><button class="btn bl sec" id="salI">Invitar</button><button class="btn bl sec" data-abre="dSal">Ajustes</button></div><div class="pie"><button class="btn" id="salA">${ico("play")}Entrar</button></div></section>`);
document.body.insertAdjacentHTML("beforeend",`<dialog id="dCla"><h2 id="claT"></h2><div id="claL" class="clas"></div><button class="btn am" data-cierra>Listo</button></dialog>
<dialog id="dSal"><h2>Ajustes de sala</h2><h3>Nombre</h3><input id="salN" maxlength="20" autocomplete="off" aria-label="Nombre de la sala"><button class="btn am" id="salG">Guardar nombre</button><h3>Quitarla de este móvil</h3><p id="salQ"></p><button class="btn bl sec" id="salX">Quitar sala</button><button class="btn bl sec" data-cierra>Cerrar</button></dialog>`);
$("ideas").innerHTML=["Mi familia","Los colegas","La clase","Los del pueblo"].map(t=>`<button>${t}</button>`).join("");
$("roomT").insertAdjacentHTML("afterend",'<button class="btn am mini" id="bCla" hidden>Clasificación</button>');
PAN.push("salas","nueva","sala");let vista="";
const clas=s=>orden(s).map((p,i)=>`<div class="pu${p.id===pid?" yo":""}"><b>${i+1}</b>${mono(p.ch,i?"":"feliz")}<span class="q">${esc(p.n)}<small>Nivel ${nivelXp(p.xp)}${p.w?", "+p.w+(p.w===1?" victoria":" victorias"):""}</small></span><i></i><span class="t">${p.xp}</span></div>`).join("");
{const antes=show;show=s=>{antes(s);
 if(s==="salas")$("lisS").innerHTML=salas.map(x=>{const L=orden(x),y=L.findIndex(p=>p.id===pid);return`<button class="misala" data-s="${x.c}"><b>${esc(x.n||x.c)}</b><span>${L.length===1?"1 jugador":L.length+" jugadores"}${y>=0&&L.length>1?`. Vas ${y+1}.º`:""}</span><div>${L.slice(0,5).map(p=>mono(p.ch,"feliz")).join("")}</div><i class="nv">${nivelXp(x.j[pid]?.xp||0)}</i></button>`}).join("");
 if(s==="sala"){const x=salaDe(vista);if(!x){show("home");return}const xp=x.j[pid]?.xp||0,n=nivelXp(xp);$("salT").textContent=x.n||x.c;$("salY").innerHTML=`<div class="gana"><b>Aquí eres nivel ${n}</b>${barra(xp)}<span>Te faltan ${hasta(n+1)-xp} de experiencia para el nivel ${n+1}</span></div>`;$("salL").innerHTML=clas(x);$("salN").value=x.n;$("salQ").textContent=`Los demás la conservan. Para volver necesitarás el código ${x.c}.`}
 if(s==="nueva"){$("nomS").value="";$("nomS").placeholder=corto("Sala de "+myName(),20)}}}
$("lisS").onclick=e=>{const b=e.target.closest("[data-s]");if(b){vista=b.dataset.s;son("tap");show("sala")}};
$("bHost").onclick=()=>show(salas.length?"salas":"nueva");$("bNueva").onclick=()=>show("nueva");
$("ideas").onclick=e=>{const b=e.target.closest("button");if(b){$("nomS").value=b.textContent;son("tap")}};
$("bNomS").onclick=()=>{const n=corto($("nomS").value,20)||$("nomS").placeholder;pickGame("Crear sala",()=>{const c=newCode();juntaSala({c,n,nt:Date.now(),t:Date.now()});abreYo(c)})};
$("nomS").onkeydown=e=>{if(e.key==="Enter")$("bNomS").click()};
$("salA").onclick=()=>abrir(vista);
$("salI").onclick=async()=>{const x=salaDe(vista),b=$("salI"),u=link(x.c);try{if(navigator.share){await navigator.share({title:"Último Fotograma",text:`Únete a ${x.n} en Último Fotograma. Código: ${x.c}`,url:u});return}}catch(z){if(z.name==="AbortError")return}try{await navigator.clipboard.writeText(u);b.textContent="Enlace copiado";setTimeout(()=>b.textContent="Invitar",2500)}catch{note(u)}};
$("salG").onclick=()=>{const n=corto($("salN").value,20);if(!n)return;juntaSala({c:vista,n,nt:Date.now()});$("dSal").close();now="";show("sala")};
$("salX").onclick=()=>{salas=salas.filter(s=>s.c!==vista);guardaSalas();$("dSal").close();show(salas.length?"salas":"home")};
$("bCla").onclick=()=>verClas();
function verClas(){const s=V&&salaDe(V.code);if(!s)return;$("claT").textContent=s.n;$("claL").innerHTML=clas(s);$("dCla").showModal()}
document.addEventListener("click",e=>{if(e.target.closest("[data-cla]"))verClas()});
{const antes=home;home=()=>{antes();$("bHost").innerHTML=ico("gente")+(salas.length?"Mis salas":"Crear sala");const s=salaDe(hashCode());if(s)$("bEntrar").innerHTML=ico("play")+esc("Entrar en "+s.n);
 const b=$("bResume"),o=store.get("room",null)?.S;if(!b.hidden&&o?.sala){const x=salaDe(o.sala);if(x&&!o.alone){b.textContent="Volver a "+x.n;b.onclick=()=>abrir(x.c)}}}}
const entra=c=>salaDe(c)?abrir(c):join(c);$("bJoin").onclick=()=>entra($("join").value);$("bEntrar").onclick=()=>entra(hashCode());
{const antes=waiting;waiting=c=>{antes(c);$("bCla").hidden=true;const s=salaDe(c);if(s)$("roomT").textContent="Entrando en "+s.n}}
{const antes=room;room=()=>{antes();const s=V.sala&&salaDe(V.code);$("bCla").hidden=!s;if(s)$("roomT").textContent=s.n}}
// en la sala de espera cada butaca lleva el nivel que tiene ese jugador en esa sala
{const antes=sala;sala=(box,ps,f)=>{const s=box.id==="salaR"&&V?.sala&&salaDe(V.code);antes(box,ps,s?p=>["feliz",nivelXp(s.j[p.id==="host"?V.sala.h:p.id]?.xp||0)]:f)}}
{const antes=draw;draw=()=>{antes();const s=V?.phase==="end"&&V.sala&&salaDe(V.code);if(!s)return;const L=orden(s),y=L.findIndex(p=>p.id===pid),x=L[y]?.xp||0;
 $("podio").insertAdjacentHTML("beforeend",`<div class="gana"><b>${y<0?esc(s.n):`Vas ${y+1}.º en ${esc(s.n)}`}</b>${y<0?"":barra(x)+`<span>Nivel ${nivelXp(x)} en esta sala.${ses?` Tu perfil suma +${ses}.`:""}</span>`}<button class="btn am mini" data-cla>Clasificación de la sala</button></div>`)}}
home();
