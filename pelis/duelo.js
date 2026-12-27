"use strict";
/* Eliminación: quien no contesta varias rondas seguidas se va, los dos últimos se juegan la butaca en un duelo y el que peligra lo nota. */
Object.assign(DEF,{mute:2,duel:1});
const enDuelo=(v,p)=>!!p&&!p.out&&(!v.duel||v.duel.includes(p.id)),jugando=()=>alive().filter(p=>enDuelo(S,p));
const mudos=()=>(S.mudos||[]).filter(id=>{const p=P(id);return p&&!p.out&&!p.ok});
// a iba por delante de b: solo cae a si b lo hace mejor
const pierde=(a,b)=>a.ok!==b.ok?(a.ok?b:a):a.ok?(a.ms>b.ms?a:b):!a.ans!==!b.ans?(a.ans?b:a):b;

/* ---------- anfitrión ---------- */
function finDuelo(){S.duel=null;if(S.secs0){S.cfg.secs=S.secs0;S.secs0=0}}
{const antes=startGame;startGame=()=>{finDuelo();S.mudos=[];S.votos={};S.fuera=[];S.players.forEach(p=>p.ko=0);antes()}}
{const antes=newRound;newRound=again=>{S.mudos=[];S.fuera=[];antes(again)}}
function tick(){if(role!=="host"||!S)return;if(S.phase==="load")return tryGo();if(S.phase==="count"&&Date.now()>=S.cd)return start();if(S.phase!=="play")return;const n=Date.now(),lim=S.cfg.secs*1000,J=jugando();
 if(J.every(p=>!p.on||p.fin||n>(p.t0||S.t0+9000)+lim+1200)&&(J.some(p=>p.on)||n>S.t0+lim))reveal()}
function reveal(){if(S.phase!=="play")return;const lim=S.cfg.secs*1000,n=Date.now(),J=jugando();yt.pause();S.phase="reveal";
 // ko: rondas seguidas sin contestar. No cuenta si el anfitrión corta antes, si la pista no cargó o si no contesta nadie
 S.mudos=[];if(+S.cfg.mute&&!S.solo&&!S.duel){const M=J.filter(p=>!p.ans.trim()&&(!p.on||p.t0&&(p.fin||n>=p.t0+lim-300)));
  if(M.length<J.length){J.forEach(p=>p.ko=M.includes(p)?(p.ko||0)+1:p.ans.trim()?0:p.ko);const F=M.filter(p=>p.ko>=S.cfg.mute);if(F.length<J.length)S.mudos=F.map(p=>p.id)}}
 J.forEach(p=>{if(!p.fin)p.ms=lim;p.was=p.run;p.gain=0;score(p,p.fin&&judge(p.ans,cur));p.tot+=p.ok?p.ms:lim});pub()}
function knock(){yt.pause();const A=rank(alive()),M=mudos();S.mudos=[];S.fuera=[];S.last=null;S.tie=false;
 if(A.length<2||S.solo){finDuelo();S.phase="end";pub();return}
 let F=[];
 if(S.duel){const[a,b]=S.duel.map(P);F=[pierde(a,b)];S.why="duelo"}
 else if(M.length){F=M.map(P);S.why="mudo"}
 else{const z=A[A.length-1],y=A[A.length-2];
  if(+S.cfg.duel){S.duel=[y.id,z.id];S.votos={};S.secs0=S.cfg.secs;S.cfg.secs=Math.min(S.cfg.mode==="abs"?20:15,S.cfg.secs);S.of=S.left=1;S.phase="knock";pub();return}
  if(y.pts===z.pts&&y.tot===z.tot){S.tie=true;S.of=S.left=1;S.phase="knock";pub();return}
  F=[z];S.why="puntos"}
 finDuelo();F.forEach(p=>p.out=S.round);S.fuera=F.map(p=>p.id);S.last=F.map(p=>p.name).join(" y ");
 if(!S.left)S.of=S.left=S.cfg.next;S.phase=alive().length<2?"end":"knock";pub()}
{const antes=onMsg;onMsg=(id,m)=>{const p=S&&P(id);
 if(m?.t==="voto"){if(p&&S.duel&&m.take===S.take&&!S.duel.includes(id)&&S.duel.includes(m.v)&&["knock","ready","load","count","play"].includes(S.phase)){(S.votos||={})[id]=m.v;pub()}return}
 if(m?.t==="ans"&&p&&!enDuelo(S,p))return;antes(id,m)}}
{const antes=view;view=()=>{const v=antes();Object.assign(v.cfg,{mute:+S.cfg.mute,duel:+S.cfg.duel});if(S.duel){v.duel=S.duel;v.votos=S.votos||{}}if(S.phase==="reveal")v.mudos=mudos();v.ko=Object.fromEntries(S.players.filter(p=>p.ko&&!p.out).map(p=>[p.id,p.ko]));if(["knock","end"].includes(S.phase)){v.fuera=S.fuera||[];v.why=S.why}return v}}

/* ---------- quién peligra ---------- */
const vivosDe=v=>v.players.filter(p=>!p.out);
function peligran(v){if(!v||v.solo||!["load","count","play"].includes(v.phase))return[];if(v.duel)return v.duel;if(v.left)return[];
 const A=vivosDe(v),n=v.cfg.duel?2:1;return A.length<2||A[0].pts===A[A.length-1].pts?[]:A.slice(-Math.min(n,A.length)).map(p=>p.id)}
const jug=(v,id)=>v.players.find(p=>p.id===id);
$("juega").insertAdjacentHTML("beforebegin",'<p id="riesgo" hidden></p>');
$("salaG").insertAdjacentHTML("beforebegin",'<div id="duelo" hidden></div>');
$("duelo").onclick=e=>{const b=e.target.closest("[data-voto]");if(b){son("tap",20);send({t:"voto",take:V.take,v:b.dataset.voto})}};

// quien mira un duelo se trata como si estuviera fuera mientras se pinta
function mirando(f){const p=V?.duel&&V.players.find(q=>q.id===me);if(p&&!p.out&&!V.duel.includes(me)){p.out=.7;try{f()}finally{p.out=0}}else f()}
{const antes=tabla;tabla=v=>{if(v.duel&&v.phase==="reveal"){const[a,b]=v.duel.map(id=>jug(v,id));if(!a||!b)return;const z=pierde(a,b);v={...v,players:[z===a?b:a,z]}}antes(v);if(v.duel&&v.phase==="reveal"&&T.ord){const e=$("tabla").querySelector(".riesgo small");if(e)e.textContent=e.textContent.replace("En peligro","Pierde el duelo")}
 if(v.phase==="reveal"&&!v.duel&&+v.cfg.mute)v.players.forEach(q=>{const n=v.ko?.[q.id];if(n&&!q.out&&!q.ans&&!v.mudos?.includes(q.id)){const e=$("tabla").querySelector(`[data-id="${CSS.escape(q.id)}"] small`);if(e)e.textContent=`Sin contestar: aviso ${n} de ${v.cfg.mute}`}});
 (v.mudos||[]).forEach(id=>{const e=$("tabla").querySelector(`[data-id="${CSS.escape(id)}"]`);if(e){e.classList.add("riesgo");e.querySelector("small").textContent=`${v.cfg.mute} rondas sin contestar: fuera`}})}}
{const antes=sala;sala=(box,ps,f)=>{antes(box,ps,f);if(box.id==="salaG"){const R=peligran(V);[...box.children].forEach(e=>e.classList.toggle("tiembla",R.includes(e.dataset.id)))}}}
const ADIOS=["Los créditos llegan antes de lo previsto.","Se queda sin segunda parte.","Escena eliminada.","Que alguien le guarde las palomitas.","Fundido a negro.","Su personaje no sale en la secuela.","El público pide que lo repitan. Al resto le vale así."];
function pintaDuelo(v){const d=$("duelo"),ver=v.duel&&["knock","ready","load","count","play"].includes(v.phase);d.hidden=!ver;if(!ver){d.dataset.k="";return}
 const n=id=>Object.values(v.votos||{}).filter(x=>x===id).length,mio=v.votos?.[me],puede=jug(v,me)&&!v.duel.includes(me),k=JSON.stringify([v.duel,v.votos,v.phase,v.duel.map(id=>jug(v,id)?.fin)]);if(d.dataset.k===k)return;d.dataset.k=k;d.className=v.phase==="knock"?"grande":"";
 const lado=id=>{const p=jug(v,id),c=n(id);if(!p)return"";const x=`${mono(p.ch,v.phase==="play"&&p.fin?"mano feliz":v.phase==="play"?"mira":"")}<b>${esc(p.name)}</b><span>${v.phase==="play"?(p.fin?"Ya ha contestado":"Pensando…"):c?c+(c===1?" cree que cae":" creen que cae"):puede?"Toca si crees que cae":"Sin votos"}</span>`;
  return puede&&v.phase!=="play"?`<button data-voto="${esc(id)}" aria-pressed="${mio===id}">${x}</button>`:`<div>${x}</div>`};
 d.innerHTML=lado(v.duel[0])+"<i>VS</i>"+lado(v.duel[1])}
{const antes=draw;draw=()=>{mirando(antes);const v=V;if(!v||v.phase==="lobby")return;const ph=v.phase,R=peligran(v),yo=R.includes(me),p=jug(v,me),D=v.duel?.map(id=>jug(v,id)).filter(Boolean);
 document.body.classList.toggle("peligro",yo);pintaDuelo(v);if(D)$("salaG").hidden=true;
 // textos
 if(D&&D.length===2){$("where").textContent=vivosDe(v).length===2?"Duelo final":"Duelo por la butaca";if(ph==="play"&&!v.duel.includes(me))$("pide").textContent="¿Quién aguanta?"}
 else if(!v.solo&&v.cfg.duel&&ph!=="end")$("where").textContent=$("where").textContent.replace("se va el último","van los dos últimos al duelo").replace("Alguien pierde la butaca…","Los dos últimos, al duelo…");
 // aviso para quien peligra
 let t="";if(yo){if(D)t="Uno de los dos se va fuera";else{const A=vivosDe(v),i=A.findIndex(q=>q.id===me),s=A[A.length-R.length-1];t=s?`¡Peligras! ${s.name} te saca ${s.pts-p.pts} puntos`:i===A.length-1?`¡Vas último! ${A[i-1].name} te saca ${A[i-1].pts-p.pts} puntos`:"Te lo juegas todo"}}
 $("riesgo").dataset.t=t;aviso();
 // la trampilla
 if(ph==="knock"){const F=$("fuera"),k=v.take+"d"+(D?1:0)+(v.fuera||[]);if(D){F.innerHTML=`<h2>${D.length===2&&vivosDe(v).length===2?"¡Duelo final!":"¡Duelo!"}</h2><p>Se salva quien acierte más rápido. Si falláis los dos, cae ${esc(D[1]?.name)}.</p>`;F.dataset.d=k;$("tabla").hidden=true}
  else if(v.fuera?.length&&F.dataset.d!==k){F.dataset.d=k;const Q=v.fuera.map(id=>jug(v,id)).filter(Boolean),m=v.fuera.includes(me);
   F.innerHTML=`<div class="trampa">${Q.slice(0,4).map(q=>mono(q.ch,"triste")).join("")}<i></i><i></i></div><h2>${m?"Te quedas sin butaca":esc(v.last)+(Q.length>1?", fuera":", a la calle")}</h2><p>${v.why==="mudo"?`${v.cfg.mute} rondas seguidas sin contestar.`:ADIOS[v.take%ADIOS.length]}</p>`}}
 else $("fuera").dataset.d=""}}
{const antes=llega;llega=v=>{if(v.phase==="knock"&&v.duel){$("fiesta").innerHTML="";son("duelo",[80,60,80,60,200]);return}mirando(()=>antes(v))}}
{const antes=apunta;apunta=v=>{if(v?.duel&&!v.duel.includes(me))return;antes(v)}}
{const antes=ctl;ctl=()=>{const c=$("ctl"),h=role==="host",ph=V.phase;let t="",f=null;
 if(h&&!S.solo){if(ph==="reveal"){if(S.duel){t="Ver quién se va"}else if(mudos().length){t=mudos().length>1?"Echar a los que no contestan":"Echar a quien no contesta";f=knock}else if(!S.left&&+S.cfg.duel)t="Ver quién va al duelo"}else if(ph==="knock"&&S.duel)t="¡Que empiece el duelo!"}
 const k=t+V.take+ph;if(c.dataset.d!==k){c.dataset.d=k;c.dataset.k=""}antes();const b=c.querySelector('[data-b="0"]');if(t&&b&&b.dataset.t!==t){b.dataset.t=t;b.innerHTML=ico("play")+t;if(f)b.onclick=f}}}

/* ---------- presión: latidos cada vez más rápidos y aviso al que no escribe ---------- */
SON.duelo=()=>[196,196,196,156,196,233].forEach((f,i)=>nota(f,[0,.18,.36,.54,.8,.98][i],i>3?.45:.16,"sawtooth",.07));
SON.lat=()=>{nota(74,0,.14,"sine",.5,48);nota(66,.17,.16,"sine",.4,42)};
SON.echa=()=>{for(let i=0;i<11;i++)nota(150,i*.075,.05,"square",.035);nota(900,.95,1.1,"triangle",.14,90)};
const queda=()=>V?.phase==="play"&&T.t0?Math.max(0,1-(pc()-T.t0)/(V.cfg.secs*1000)):1;
const ultima=()=>+V?.cfg.mute>0&&(V.ko?.[me]||0)+1>=V.cfg.mute; // la próxima sin contestar es la última
function aviso(){const r=$("riesgo"),p=V&&jug(V,me),act=V?.phase==="play"&&!T.fin&&T.t0&&enDuelo(V,p),calla=act&&!V.solo&&(V.cfg.mute||V.duel)&&queda()<.4&&!$("aIn").value.trim();
 const t=calla?V.duel?"¡Escribe algo!":ultima()?"¡Escribe algo o te vas fuera!":`¡Escribe algo! Con ${V.cfg.mute} rondas sin contestar, fuera`:r.dataset.t||"";r.hidden=!t||V?.phase==="reveal";if(r.textContent!==t)r.textContent=t;r.classList.toggle("ya",!!calla)}
let latido=0;setInterval(()=>{if(!V||V.phase!=="play")return;aviso();const k=queda(),p=jug(V,me);if(T.fin||!T.t0||!enDuelo(V,p)||V.solo)return;
 const yo=peligran(V).includes(me);if(!yo&&!(ultima()&&k<.4&&!$("aIn").value.trim()))return;
 const cada=380+620*k;document.body.style.setProperty("--lat",cada+"ms");if(pc()-latido<cada)return;latido=pc();
 // si la música suena en este móvil, el latido solo se nota al vibrar
 if(oigo(V)){if(opt.vib)try{navigator.vibrate?.([35,90,35])}catch{}}else son("lat",[35,90,35])},90);

/* ---------- opciones, ayuda y modo coche ---------- */
document.querySelector('#dAj [data-k="next"]').insertAdjacentHTML("afterend",'<h3>Si no contesta varias rondas seguidas</h3><div class="palanca" data-k="mute"><button data-v="2">Fuera a la 2.ª</button><button data-v="3">A la 3.ª</button><button data-v="0">No se echa</button></div><h3>Duelo entre los dos últimos</h3><div class="palanca" data-k="duel"><button data-v="1">Sí</button><button data-v="0">No</button></div>');
document.querySelector("#dMi ol").lastElementChild.textContent="Cada pocas rondas, los dos últimos se juegan la butaca en un duelo. Quien no conteste varias rondas seguidas también se va.";
{const antes=car.say;car.say=function(a,v){if(this.on&&v?.phase==="knock"&&v.duel&&a?.phase!=="knock"){if(role==="host"||v.cfg.far)voice("Duelo: "+v.duel.map(id=>jug(v,id)?.name).join(" contra "));return}antes.call(this,a,v)}}
{const antes=leave;leave=()=>{document.body.classList.remove("peligro");antes()}}
