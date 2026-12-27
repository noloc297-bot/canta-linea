"use strict";
/* El juego va solo: nadie hace de anfitrión. Pasa de ronda por su cuenta y cualquiera puede empezar, cambiar las opciones o poner la pausa.
   Un móvil lleva la cuenta por debajo; si desaparece, otro sigue donde estaba. */
{const c=store.get("cfg",null);if(c&&!c.plays){c.plays=1;store.set("cfg",c)}}
const manda=(q,x={})=>send({t:"manda",take:V?.take,q,...x});
const dura=()=>S.phase==="ready"?S.cfg.far&&!S.players.every(p=>!p.on||p.snd)?25000:S.round?9000:8000:S.phase==="reveal"?S.solo?7000:9000:S.phase==="knock"?S.duel?9000:7000:0;
const quedan=()=>S.players.filter(p=>p.on);
function sigue(){S.prox=Date.now()+9000;const ph=S.phase;if(ph==="ready"||ph==="knock")newRound();else if(ph==="reveal")!mudos().length&&S.left>0&&(alive().length>1||S.solo)?newRound():knock()}
{const antes=view;view=()=>{const k=S.phase+S.take+(S.duel||"")+(S.fuera||"")+(S.phase==="ready"&&S.players.every(p=>!p.on||p.snd));if(S.pk!==k){S.pk=k;S.listos=[];S.prox=Date.now()+dura()}
 const v=antes(),n=S.pau?S.pau.at:Date.now();if(S.pau){v.pau=S.pau.de;if(v.el)v.el=n-S.t0;if(v.cd)v.cd=S.cd-n}
 if(dura())Object.assign(v,{prox:Math.max(0,S.prox-n),tot:dura(),listos:S.listos});if(S.phase==="lobby")v.cfg={...S.cfg};return v}}
{const antes=host;host=(c,o,a)=>{if(o?.S){o.S.pk="";o.S.pau=null}antes(c,o,a);if(!S.cfg.plays){S.cfg.plays=1;if(S.phase==="lobby"&&!P("host"))addPlayer("host",myName(),myCh());pub()}}}
setInterval(()=>{if(role!=="host"||!S||S.pau)return;const n=Date.now();if(dura()&&S.prox&&n>=S.prox)sigue();
 // la pista no arranca: se cambia sola, salvo que YouTube esté esperando un toque
 if(S.phase==="load"){if(S.lk!==S.take){S.lk=S.take;S.lt=n}else if(!S.hr&&n-S.lt>30000&&!yt.job?.hint)broken()}},200);

/* ---------- pausa ---------- */
{const antes=tick;tick=()=>{if(!S?.pau)antes()}}
function pausa(de){if(["lobby","end"].includes(S.phase)||!!S.pau===!!de)return;const n=Date.now();if(de)S.pau={de,at:n};else{const d=n-S.pau.at;S.pau=null;S.prox+=d;if(S.t0)S.t0+=d;if(S.cd)S.cd+=d;if(S.hr)S.hr+=d;if(S.lt)S.lt+=d;S.players.forEach(p=>{if(p.t0)p.t0+=d})}pub()}
{const antes=pub;pub=()=>{antes();copiar()}}
const OPC={secs:[15,25,40],first:[2,3,5],next:[1,2,3],help:[0,1],far:[0,1],mute:[0,2,3],duel:[0,1],lv:[1,2,3,4],lang:["","es","en"],clue:["mix","img","music"],mode:["abs","cine","games","songs"]};
{const antes=onMsg;onMsg=(id,m)=>{const p=S&&P(id);if(m?.t!=="manda"){if(S?.pau&&m?.t==="ans")return;return antes(id,m)}if(!p||m.take!==S.take)return;const q=m.q;
 if(q==="pausa")pausa(m.v?p.name:"");
 else if(q==="empieza"){if(S.phase==="lobby"&&quedan().length>1)startGame()}
 else if(q==="cfg"){if(S.phase!=="lobby")return;for(const[k,v]of Object.entries(m.c||{}))if(k==="d"){if(DEC.includes(v)){const a=S.cfg.decs;S.cfg.decs=a.includes(v)?a.filter(x=>x!==v):[...a,v].sort()}}else if(OPC[k]?.includes(v))S.cfg[k]=v;store.set("cfg",S.cfg);pub()}
 else if(q==="listo"){if(!dura()||S.pau)return;if(!S.listos.includes(id))S.listos.push(id);if(quedan().every(x=>S.listos.includes(x.id)))sigue();else pub()}
 else if(q==="otra"){if(S.phase==="load"&&Date.now()-(S.lt||0)>6000)newRound(true);else if(S.phase==="end"){if(S.solo)startGame();else{S.phase="lobby";S.players=quedan();S.players.forEach(x=>x.out=0);pub()}}}
 else if(q==="corrige"&&S.phase==="reveal"&&!S.solo)toggleOk(m.id)}}

/* ---------- si se cae el móvil que lleva la cuenta, sigue otro ---------- */
let resg=null,resgK="",resgT=0;
function copiar(){if(role!=="host"||!S?.sala)return;const h=heredero();if(!h)return;const k=h.id+S.pk+S.phase+S.players.length;if(k===resgK)return;resgK=k;try{conns.get(h.id).send({t:"state",resg:paquete(h)})}catch{}}
{const antes=take;take=v=>{if(v.resg){resg=v.resg;resgT=Date.now();return}if(v.hereda)resg=null;
 const era=V?.pau,mio=role==="guest"&&now==="pick"&&v.phase==="lobby",ver=show;if(mio)show=()=>{};try{antes(v)}finally{if(mio){show=ver;viste(posOf(sel).k)}}
 if(v.hereda)return;if(!!era!==!!v.pau){if(v.pau){T.job=yt.job;yt.pause();if(document.activeElement===$("aIn"))$("aIn").blur()}else if(["load","count","play","reveal"].includes(v.phase)&&(role==="host"||v.cfg.far)){yt.job=T.job;if(v.phase!=="count"&&(v.phase!=="reveal"||v.more))yt.more()}if(!v.pau&&v.phase==="count")cuenta(v)}
 G.fin=pc()+(v.prox||0);G.tot=v.tot||1;quieto1()}}
{const antes=connect;connect=()=>{if(role==="guest"&&tries>=2&&resg?.o.S.code===joinCode&&Date.now()-resgT<6e5&&navigator.onLine!==false){const c=resg;resg=null;take({t:"state",hereda:c});return}antes()}}
addEventListener("pagehide",e=>{if(!e.persisted&&role==="host"&&heredero())cede()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&role==="host"&&S?.solo&&!S.pau&&S.phase!=="end")pausa("El juego, porque has salido")});

/* ---------- pantalla ---------- */
const G={fin:0,tot:1,t:pc()};
document.querySelector("#s-game .barra [data-abre]").insertAdjacentHTML("beforebegin",'<button class="rueda solo" id="bPau" aria-label="Pausa"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg></button>');
$("s-game").insertAdjacentHTML("beforeend",`<div id="pausa" hidden><div><h2>Pausa</h2><p id="pauD"></p><button class="btn" id="pauS">${ico("play")}Seguir</button></div></div>`);
$("bPau").onclick=()=>manda("pausa",{v:1});$("pauS").onclick=()=>manda("pausa",{v:0});
function quieto1(){const p=V?.pau;$("pausa").hidden=!p;$("bPau").hidden=!V||["lobby","end"].includes(V.phase);if(p)$("pauD").textContent=p===V.players.find(q=>q.id===me)?.name?"La has puesto tú. Cualquiera puede seguir.":p.includes(",")?"Se ha parado porque has salido.":"La ha puesto "+p+". Cualquiera puede seguir."}
// en pausa el reloj de cada móvil no corre
setInterval(()=>{const n=pc(),d=n-G.t;G.t=n;if(V?.pau){if(T.t0)T.t0+=d;G.fin+=d;return}const b=$("ctl").querySelector("[data-prox]");if(!b||!V?.prox&&V?.prox!==0)return;const r=Math.max(0,G.fin-n);b.style.setProperty("--p",100*(1-r/G.tot)+"%");const t=b.dataset.prox+" en "+Math.ceil(r/1000),e=b.querySelector("b");if(e.textContent!==t)e.textContent=t},90);
{const antes=son;son=(n,x)=>{if(n==="lat"&&V?.pau)return;antes(n,x)}}
{const antes=submit;submit=a=>{if(!V?.pau)antes(a)}}

// mandos de abajo: los mismos para todos
function ctl(){const c=$("ctl"),v=V,ph=v.phase;let h="";
 if(v.prox!=null&&ph!=="end"){const n=v.players.filter(p=>p.on).length,L=v.listos||[],yo=L.includes(me),mud=v.mudos?.length,t=v.solo?ph==="ready"?"Empezamos":v.left>0||ph!=="reveal"?"Siguiente ronda":"Resultado":ph==="ready"?v.round?"Repetimos la ronda":"Empezamos":ph==="knock"?v.duel?"Duelo":"Siguiente ronda":mud?mud>1?"Se van los que no contestan":"Se va quien no contesta":v.duel?"Quién se va":v.left>0?"Siguiente ronda":v.cfg.duel?"Quién va al duelo":"Quién se va";
  h=`<button class="btn bl prox" data-q="listo" data-prox="${t}" ${yo?"disabled":""}><b>${t}</b><small>${v.solo?"Toca para seguir ya":yo?`${L.length} de ${n} listos`:L.length?`${L.length} de ${n} listos. Toca si tú también`:"Toca si ya estás listo"}</small></button>`}
 else if(ph==="play"&&v.solo&&!T.fin)h=`<button class="btn bl sec" data-q="paso">${ico("ojo")}No la sé</button>`;
 else if(ph==="load"&&G.tarde===v.take)h=`<button class="btn bl sec" data-q="otra">${ico("otra")}Poner otra</button>`;
 else if(ph==="end")h=`<button class="btn" data-q="otra">${ico("play")}Otra partida</button>`+(v.solo?`<button class="btn bl sec" data-q="casa">${ico("casa")}Volver al inicio</button>`:"");
 if(ph==="load"&&G.lt!==v.take){G.lt=v.take;setTimeout(()=>{if(V?.phase==="load"&&V.take===v.take&&!V.pau){G.tarde=v.take;ctl()}},7500)}
 c.hidden=!h;const k=ph+v.take+h;if(c.dataset.k===k)return;c.dataset.k=k;c.innerHTML=h}
$("ctl").onclick=e=>{const q=e.target.closest("[data-q]")?.dataset.q;if(!q||V?.pau)return;if(q==="casa")leave();else if(q==="paso"){const p=P("host");if(p&&!p.fin){T.fin=true;p.ms=S.cfg.secs*1000;p.fin=true}reveal()}else manda(q)};

// en la sala de espera todos ven y tocan lo mismo
function comoSiLlevara(f){if(role!=="guest")return f();const r=role,s=S;role="host";S={cfg:V.cfg,players:V.players,phase:V.phase,code:V.code,lv:V.lv};try{f()}finally{role=r;S=s}}
{const antes=room;room=()=>{comoSiLlevara(antes);const v=V,n=v.players.length,q=v.players.find(p=>p.id==="host"),s=v.sala&&salaDe(v.code);$("roomT").textContent=s?s.n:n<2?"Tus amigos, a sus butacas":n+" en la sala";
 $("roomMsg").textContent=n<2?"":"Cualquiera puede cambiar el juego y empezar.";$("farnote").textContent=v.cfg.far?"La música suena en el móvil de cada uno, a la vez.":q?.id===me?"La música sale de este móvil: sube el volumen.":"La música sale del móvil de "+(q?.name||"otro jugador")+"."}}
{const antes=tabla;tabla=v=>comoSiLlevara(()=>antes(v))}
$("tabla").addEventListener("click",e=>{const b=e.target.closest("[data-ok]");if(b&&role==="guest")manda("corrige",{id:b.dataset.ok})});
$("bStart").onclick=()=>manda("empieza");
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||role!=="guest"||V?.phase!=="lobby")return;const k=b.closest(".palanca")?.dataset.k;if(k)manda("cfg",{c:{[k]:k==="lang"||k==="clue"?b.dataset.v:+b.dataset.v}});else if(b.dataset.d)manda("cfg",{c:{d:+b.dataset.d}})});
$("pase").onclick=()=>comoSiLlevara(()=>pickGame("Listo",()=>{show("room");if(role==="guest"){const{mode,clue,lv,secs,help}=sel;manda("cfg",{c:{mode,clue,lv,secs,help:+help}});room()}else pub()}));
{const antes=$("bPickX").onclick;$("bPickX").onclick=()=>{if(role==="guest"){show("room");room()}else antes()}}
{const p=document.querySelector('#dAj [data-k="plays"]');p.previousElementSibling.remove();p.remove()}
document.querySelector("#s-join p:not([id])").textContent="Son las 5 letras que salen en la pantalla de cualquiera que ya esté dentro.";
{const antes=car.set;car.set=function(on){antes.call(this,on);document.querySelectorAll(".carnote").forEach(p=>p.textContent=p.textContent.replace("del anfitrión","que pone la música"))};car.set(car.on)}
home();
