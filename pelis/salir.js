"use strict";
/* Salir de una sala: por ahora (si la llevas tú, la partida pasa a otro móvil) o del todo (desapareces de su clasificación). */
const enSala=()=>role==="host"?S?.sala:V?.sala&&V.code;
// p.f: cuándo se fue. Se guarda su experiencia por si vuelve
{const antes=apuntaSala;apuntaSala=()=>{const s=salaDe(S.sala);if(s)S.players.forEach(p=>{const q=s.j[suId(p.id)];if(p.on&&q&&ido(q))q.t=Math.max(Date.now(),q.f+1)});antes()}}

/* ---------- el que lleva la sala se la pasa a otro ---------- */
const heredero=()=>role==="host"&&S?.sala?S.players.filter(p=>p.on&&p.id!=="host"&&conns.get(p.id)?.open).sort((a,b)=>(a.out?1:0)-(b.out?1:0))[0]:null;
function paquete(h){const s=salaDe(S.sala);
 const o=JSON.parse(JSON.stringify({S,cur})),N=o.S,cambia=id=>id===h.id?"host":id;
 if(N.duel?.includes("host")){N.duel=null;if(N.secs0){N.cfg.secs=N.secs0;N.secs0=0}}
 N.players=N.players.filter(p=>p.id!=="host");N.players.forEach(p=>p.id=cambia(p.id));
 for(const k of["duel","mudos","fuera"])if(N[k])N[k]=N[k].filter(id=>id!=="host").map(cambia);
 N.votos=Object.fromEntries(Object.entries(N.votos||{}).filter(([k])=>k!=="host").map(([k,v])=>[cambia(k),cambia(v)]));
 N.cfg.plays=1;N.when=Date.now();if(N.phase!=="lobby"&&N.phase!=="end"&&N.players.filter(p=>!p.out).length<2)N.phase="end";
 return{o,j:s?.j,de:myName()}}function cede(){const h=heredero();if(!h)return;if(S.pend){cobra(salaDe(S.sala));guardaSalas()}try{conns.get(h.id).send({t:"state",hereda:paquete(h)})}catch{}store.set("room",null)}
{const antes=take;take=v=>{if(!v.hereda)return antes(v);if(role!=="guest")return;const{o,j,de}=v.hereda,c=o.S.code,p=peer;clearTimeout(retry);yt.pause();
 juntaSala({c,j});role=null;conn=peer=null;S=V=null;p?.destroy();net("Un momento…");const k=++intento;
 setTimeout(()=>{if(k!==intento||role)return;host(c,o);note(corto(de,16)+" se ha ido. La música suena ahora en tu móvil.")},1100)}}

/* ---------- irse del todo: se avisa a la sala, y si no hay nadie se reintenta otro día ---------- */
let bajas=store.get("bajas",[]);const guardaBajas=()=>store.set("bajas",bajas);
{const antes=juntaSala;juntaSala=o=>{if(o&&bajas.some(b=>b.c===o.c)){bajas=bajas.filter(b=>b.c!==o.c);guardaBajas()}return antes(o)}}
function avisaBajas(){bajas=bajas.filter(b=>Date.now()-b.f<90*864e5);if(!bajas.length||role||document.hidden)return;const p=new Peer(window.__PEER||{}),di=()=>{if(!p.destroyed)bajas.forEach(b=>p.put(PRE+b.c,{k:"baja",f:p.id,id:pid,t:b.f}))};
 p.got=m=>{if(m?.k==="bajaok"){bajas=bajas.filter(b=>b.c!==m.c);guardaBajas()}};p.on("open",()=>{di();setTimeout(di,2500)});setTimeout(()=>p.destroy(),9000)}
setInterval(avisaBajas,60000);setTimeout(avisaBajas,4000);
setInterval(()=>{const p=peer;if(role!=="host"||!S?.sala||!p?.open||p.baj)return;p.baj=1;const g=p.got;p.got=m=>{if(m?.k!=="baja")return g.call(p,m);
 if(peer!==p||role!=="host"||typeof m.f!=="string"||P(m.id)?.on)return;const s=salaDe(S.sala),q=s&&Object.hasOwn(s.j,m.id)&&s.j[m.id];
 if(q&&!ido(q)){q.f=Math.max(q.t,Math.min(+m.t||0,Date.now()));guardaSalas();pub()}p.put(m.f,{k:"bajaok",c:S.code})}},1000);
function dejar(c){const s=salaDe(c);if(role){if(s?.j[pid]&&role==="host"){s.j[pid].f=Math.max(Date.now(),s.j[pid].t)}cede();leave()}
 salas=salas.filter(x=>x.c!==c);guardaSalas();if(store.get("room",null)?.S?.sala===c)store.set("room",null);
 if(s&&Object.keys(s.j).some(id=>id!==pid)){bajas=bajas.filter(b=>b.c!==c);bajas.push({c,f:Date.now()});guardaBajas();setTimeout(avisaBajas,2500)}
 if(hashCode()===c)history.replaceState(history.state,"",location.pathname+location.search);home();show(salas.length?"salas":"home");note("Has salido de "+(s?.n||"la sala")+".")}

/* ---------- botones ---------- */
document.body.insertAdjacentHTML("beforeend",`<dialog id="dFue"><h2 id="fueT"></h2><p id="fueM"></p><button class="btn" id="fueY">Dejar la sala</button><button class="btn bl" data-cierra>Quedarme</button></dialog>`);
$("outY").textContent="Salir por ahora";$("outY").insertAdjacentHTML("afterend",'<button class="btn am" id="outX">Dejar la sala para siempre</button>');
$("outY").onclick=()=>{$("dOut").close();cede();leave()};
let deja="";const pregunta=c=>{const s=salaDe(c);deja=c;$("fueT").textContent=`¿Dejar ${s?.n||"la sala"}?`;$("fueM").textContent=`Se quita de tus salas y tú desapareces de su clasificación. Si algún día vuelves con el código ${c}, recuperas tu nivel.`;$("dFue").showModal()};
$("outX").onclick=()=>{$("dOut").close();pregunta(enSala())};$("fueY").onclick=()=>{$("dFue").close();dejar(deja)};
document.addEventListener("click",e=>{if(!e.target.closest("[data-sal]")||!$("dOut").open)return;const h=heredero(),c=enSala();$("outX").hidden=!c;
 $("outmsg").textContent=role==="host"?h?`Los demás siguen jugando. La música pasará a sonar en el móvil de ${h.name}.`:"No queda nadie más dentro. La sala sigue guardada en Mis salas.":c?"Los demás siguen jugando. Puedes volver desde Mis salas.":"Puedes volver a entrar con el mismo código."});
// en la ficha de la sala, a la vista y no dentro de sus ajustes
$("salQ").previousElementSibling.remove();$("salQ").hidden=true;$("salX").remove();
$("salL").nextElementSibling.insertAdjacentHTML("afterend",'<button class="btn bl sec" id="salF">Salir de la sala</button>');$("salF").onclick=()=>pregunta(vista);
