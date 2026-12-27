"use strict";
/* Duelos aparte, con apuestas de los demás, y sabotajes de los eliminados.
   S.apu: apuestas del duelo; S.cuo: cuánto paga cada uno; S.sab: sabotajes para la próxima ronda; S.act: los de esta. */
const sinPub=f=>{const p=pub;pub=()=>{};try{f()}finally{pub=p}};
const libreDe=p=>Math.max(0,p.pts-(S.apu?.[p.id]?.libre?0:S.apu?.[p.id]?.c||0));

/* ---------- los duelos no suman ni restan en la partida ---------- */
const aparte=f=>{if(!S.duel)return f();const g=S.duel.map(P).filter(Boolean).map(p=>[p,p.pts,p.tot]);sinPub(f);g.forEach(([p,a,b])=>{p.pts=a;p.tot=b});pub()};
{const antes=reveal;reveal=()=>{if(S.phase==="play")aparte(antes)}}
{const antes=toggleOk;toggleOk=id=>aparte(()=>antes(id))}
// cómo le ha ido a cada uno hasta ahora; se apunta al dejar la respuesta, ya corregida
function anota(){if(S.phase!=="reveal"||S.hk===S.take)return;S.hk=S.take;S.players.forEach(p=>{if(enDuelo(S,p)){p.hn=(p.hn||0)+1;p.ho=(p.ho||0)+(p.ok?1:0);p.hg=(p.hg||0)+(p.gain||0)}})}

/* ---------- apuestas ---------- */
const APOSTAR=20000,CASA=100;
function cuotas(ids){const f=ids.map(id=>{const p=P(id);return Math.pow(((p?.hg||0)+700)/((p?.hn||0)+2),1.1)}),t=f[0]+f[1];return Object.fromEntries(ids.map((id,i)=>[id,Math.round(10*Math.min(4,Math.max(1.2,t/f[i])))/10]))}
{const antes=startGame;startGame=()=>{S.apu={};S.res=null;S.cuo=null;S.sab={};S.act={};S.usado=0;S.hk=0;S.players.forEach(p=>p.hn=p.ho=p.hg=0);antes()}}
{const antes=knock;knock=()=>{anota();const era=S.duel&&[...S.duel],apu=S.apu||{},cuo=S.cuo||{};S.res=null;sinPub(antes);
 if(era&&!S.duel&&S.fuera?.length){const g=era.find(id=>!S.fuera.includes(id));S.res={};for(const[id,a]of Object.entries(apu)){const p=P(id);if(!p||!g)continue;const d=a.v===g?Math.round(a.c*((cuo[g]||1)-1)):a.libre?0:-Math.min(a.c,p.pts);p.pts+=d;S.res[id]=d}S.apu={};S.cuo=null}
 // quien se va ya no puede recibir un sabotaje: se devuelven los puntos
 for(const[t,x]of Object.entries(S.sab||{}))if(!P(t)||P(t).out){const p=P(x.by);if(p)p.pts+=ARMAS[x.w].c;delete S.sab[t]}
 const abre=S.duel&&!era&&S.phase==="knock";if(abre){S.apu={};S.cuo=cuotas(S.duel)}pub();
 if(abre&&S.players.some(p=>p.on&&!S.duel.includes(p.id))){S.prox=Date.now()+APOSTAR;pub()}}}
{const antes=newRound;newRound=again=>{anota();
 // en un duelo no hay sabotajes; los pendientes esperan a la siguiente ronda normal
 if(S.usado||!S.act){if(S.duel)S.act={};else{S.act=S.sab||{};S.sab={};S.usado=0}}antes(again)}}
{const antes=start;start=()=>{S.usado=1;antes()}}
{const antes=onMsg;onMsg=(id,m)=>{const p=S&&P(id);
 if(m?.t==="apu"){if(!p||S.phase!=="knock"||!S.duel||S.pau||m.take!==S.take||S.duel.includes(id)||!S.duel.includes(m.v))return;const libre=p.pts<CASA,c=libre?CASA:Math.max(10,Math.min(p.pts,Math.round(+m.c||0)));(S.apu||={})[id]={v:m.v,c,libre};pub();return}
 if(m?.t==="sab"){const w=Number.isInteger(m.w)?ARMAS[m.w]:null,q=P(m.v);if(!p||!w||!q||S.solo||!p.out||q.out||S.phase==="end"||S.phase==="lobby"||libreDe(p)<w.c||S.sab?.[m.v]||Object.values(S.sab||{}).some(x=>x.by===id))return;p.pts-=w.c;(S.sab||={})[m.v]={w:m.w,by:id};pub();return}
 antes(id,m)}}
{const antes=view;view=()=>{const v=antes();if(S.solo)return v;v.sab=S.sab||{};if(S.act&&["load","count","play"].includes(S.phase))v.act=S.act;
 if(S.duel){v.apu=S.apu||{};v.cuo=S.cuo||{};v.his=Object.fromEntries(S.duel.map(id=>[id,[P(id)?.ho||0,P(id)?.hn||0]]));if(S.phase==="knock"&&S.players.some(p=>p.on&&!S.duel.includes(p.id)))v.tot=APOSTAR}if(S.res&&["knock","end"].includes(S.phase))v.res=S.res;return v}}
// si la partida pasa a otro móvil, también van las apuestas y los sabotajes
{const antes=paquete;paquete=h=>{const r=antes(h),N=r.o.S,c=id=>id===h.id?"host":id,M=(o,f)=>Object.fromEntries(Object.entries(o||{}).filter(([k,x])=>k!=="host"&&x?.v!=="host"&&x?.by!=="host").map(([k,x])=>[c(k),f(x)]));
 N.apu=M(N.apu,x=>({...x,v:c(x.v)}));N.sab=M(N.sab,x=>({...x,by:c(x.by)}));N.act=M(N.act,x=>({...x,by:c(x.by)}));if(N.cuo)N.cuo=M(N.cuo,x=>x);if(N.res)N.res=M(N.res,x=>x);return r}}

/* pantalla de apuestas */
let parte=.25;const num=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,".");
$("duelo").insertAdjacentHTML("afterend",'<div id="apues" hidden></div>');
$("fuera").insertAdjacentHTML("afterend",'<p id="cobro" hidden></p>');
const cuanto=(p,k=parte)=>p.pts<CASA?CASA:Math.max(10,Math.round(p.pts*k));
{const antes=pintaDuelo;pintaDuelo=v=>{const d=$("duelo"),a=$("apues");if(!v.duel||v.phase!=="knock"){a.hidden=true;if(d.dataset.b){d.dataset.b="";d.dataset.k=""}return antes(v)}
 const yo=jug(v,me),bet=!!yo&&!v.duel.includes(me),mia=v.apu?.[me],k=JSON.stringify([v.duel,v.apu,v.cuo,yo?.pts,parte,"ap"]);a.hidden=false;d.hidden=false;if(d.dataset.b===k)return;d.dataset.b=k;d.dataset.k="";d.className="grande apuesta";
 const lado=id=>{const p=jug(v,id),[o,n]=v.his?.[id]||[0,0],q=v.cuo?.[id]||0,L=Object.entries(v.apu||{}).filter(([,x])=>x.v===id).map(([i,x])=>`${esc(corto(jug(v,i)?.name||"",10))} ${num(x.c)}`);if(!p)return"";
  const x=`${mono(p.ch)}<b>${esc(p.name)}</b><span>Ha acertado ${o} de ${n}</span>${q?`<strong>x${String(q).replace(".",",")}</strong>`:""}<small>${L.join("<br>")}</small>`;return bet?`<button data-apu="${esc(id)}" aria-pressed="${mia?.v===id}">${x}</button>`:`<div>${x}</div>`};
 d.innerHTML=lado(v.duel[0])+"<i>VS</i>"+lado(v.duel[1]);
 if(!bet){a.innerHTML=`<p>${v.players.some(p=>p.on&&!v.duel.includes(p.id))?"Los demás están apostando por vosotros.":""}</p>`;return}
 const poco=yo.pts<CASA,g=mia&&Math.round(mia.c*((v.cuo?.[mia.v]||1)-1));
 a.innerHTML=(poco?`<p>Casi no te quedan puntos: la casa te presta ${CASA}. Si pierdes, no debes nada.</p>`:`<div class="palanca">${[[.25,"Un poco"],[.5,"La mitad"],[1,"Todo"]].map(([f,t])=>`<button data-parte="${f}" aria-pressed="${parte===f}">${t}<br>${num(cuanto(yo,f))}</button>`).join("")}</div>`)
  +`<p>${mia?`Has apostado ${num(mia.c)} por ${esc(jug(v,mia.v)?.name)}. Si gana, sumas ${num(g)}`+(mia.libre?".":"; si pierde, los pierdes."):"Toca a quien creas que va a ganar"}</p>`}}
const apuesta=(id,p)=>send({t:"apu",take:V.take,v:id,c:cuanto(p)});
$("duelo").onclick=e=>{const b=e.target.closest("[data-apu]"),p=V&&jug(V,me);if(b&&p){son("envia",20);apuesta(b.dataset.apu,p)}};
$("apues").onclick=e=>{const b=e.target.closest("[data-parte]"),p=V&&jug(V,me);if(!b||!p)return;son("tap");parte=+b.dataset.parte;const m=V.apu?.[me];if(m)apuesta(m.v,p);else pintaDuelo(V)};

/* ---------- sabotajes ---------- */
const ARMAS=[["🍿","Palomitas",200,"Le llenas la pantalla. Tiene que quitarlas una a una"],["🌋","Terremoto",300,"Todo le tiembla 10 segundos"],["🙈","A ciegas",400,"No ve lo que escribe en toda la ronda"],["🧊","Congelado",600,"Contesta 5 segundos más tarde"],["🙃","Del revés",800,"Su pantalla, boca abajo 10 segundos"],["🔦","Apagón",1000,"8 segundos completamente a oscuras"]].map(([i,n,c,d])=>({i,n,c,d}));
document.body.insertAdjacentHTML("beforeend",`<dialog id="dSab"><h2>Sabotaje</h2><p id="sabP"></p><div id="sabQ"></div><div id="sabA"></div><button class="btn bl sec" data-cierra>Ahora no</button></dialog><div id="tapa" hidden></div><div id="negro" hidden><b></b></div><p id="golpe" hidden></p>`);
$("bajo").insertAdjacentHTML("afterbegin",'<button class="btn am sec" id="bSab" hidden></button>');
document.querySelector(".caja").insertAdjacentHTML("beforeend",'<p id="hielo" hidden></p>');
let victima="";
function pintaSab(){const v=V,p=v&&jug(v,me),b=$("bSab"),ve=!!p&&!v.solo&&!!p.out&&v.phase!=="end"&&v.phase!=="lobby";b.hidden=!ve||!!v.duel&&v.phase==="knock";if(!ve){if($("dSab").open)$("dSab").close();return}
 const mio=Object.entries(v.sab||{}).find(([,x])=>x.by===me),ap=v.apu?.[me],pts=Math.max(0,p.pts-(ap&&!ap.libre?ap.c:0));
 b.disabled=!!mio;const t=mio?`${ARMAS[mio[1].w].i} Lista para ${esc(corto(jug(v,mio[0])?.name||"",12))}`:`Sabotear (${num(pts)} puntos)`;if(b.innerHTML!==t)b.innerHTML=t;if(!$("dSab").open)return;if(mio){$("dSab").close();return}
 const Q=v.players.filter(q=>!q.out);if(!Q.some(q=>q.id===victima&&!v.sab?.[q.id]))victima=Q.find(q=>!v.sab?.[q.id])?.id||"";
 const k=JSON.stringify([Q.map(q=>[q.id,q.name]),v.sab,victima,pts]);if($("sabA").dataset.k===k)return;$("sabA").dataset.k=k;
 $("sabP").textContent=pts<ARMAS[0].c?`Tienes ${num(pts)} puntos y lo más barato cuesta ${ARMAS[0].c}. Gana más apostando en los duelos.`:`Tienes ${num(pts)} puntos. Elige a quién y con qué: caerá en la próxima ronda.`;
 $("sabQ").innerHTML=Q.map(q=>`<button data-vic="${esc(q.id)}" aria-pressed="${q.id===victima}" ${v.sab?.[q.id]?"disabled":""}>${mono(q.ch)}<b>${esc(q.name)}</b>${v.sab?.[q.id]?"<small>Ya tiene uno</small>":""}</button>`).join("");
 $("sabA").innerHTML=ARMAS.map((a,i)=>`<button data-arma="${i}" ${a.c>pts||!victima?"disabled":""}><i>${a.i}</i><span><b>${a.n}</b>${a.d}</span><strong>${num(a.c)}</strong></button>`).join("")}
$("bSab").onclick=()=>{$("sabA").dataset.k="";$("dSab").showModal();pintaSab()};
$("sabQ").onclick=e=>{const b=e.target.closest("[data-vic]");if(b){victima=b.dataset.vic;son("tap");pintaSab()}};
$("sabA").onclick=e=>{const b=e.target.closest("[data-arma]");if(b&&victima){son("envia",30);send({t:"sab",take:V.take,v:victima,w:+b.dataset.arma});$("dSab").close()}};

// lo que sufre quien lo recibe; nunca ocupa más de media ronda
const GOLPE={k:"",i:-1};
SON.golpe=()=>{nota(180,0,.3,"sawtooth",.12,60);nota(120,.18,.45,"square",.08,45)};
function sufre(){const v=V,x=v?.phase==="play"&&!v.solo?v.act?.[me]:null,i=x?calm()&&[1,4].includes(x.w)?3:x.w:-1,t=x&&T.t0?pc()-T.t0:-1,D=s=>Math.min(s*1000,(v?.cfg.secs||40)*400),on=i>=0&&t>=0&&!T.fin&&!v.pau,B=document.body.classList;
 if(on&&GOLPE.k!==v.code+v.take){GOLPE.k=v.code+v.take;son("golpe",[80,40,160]);const g=$("golpe");g.textContent=`${ARMAS[i].i} ${jug(v,x.by)?.name||"Alguien"} te sabotea: ${ARMAS[i].n.toLowerCase()}`;g.hidden=false;setTimeout(()=>g.hidden=true,3500);
  if(i===0)$("tapa").innerHTML=Array.from({length:16},(_,n)=>`<button aria-label="Quitar palomita" style="left:${(n%4)*25+rnd(8)-3}%;top:${Math.floor(n/4)*25+rnd(8)-3}%;--g:${rnd(360)}deg">${MAIZ}</button>`).join("")}
 $("tapa").hidden=!(on&&i===0&&t<D(20)&&$("tapa").childElementCount);
 B.toggle("sab-tiembla",on&&i===1&&t<D(10));B.toggle("sab-ciego",on&&i===2);B.toggle("sab-reves",on&&i===4&&t<D(10));
 const ne=on&&i===5&&t<D(8);$("negro").hidden=!ne;if(ne)$("negro").firstChild.textContent=Math.ceil((D(8)-t)/1000);
 const hi=on&&i===3&&t<D(5);if(hi){$("hielo").textContent="🧊 Congelado "+Math.ceil((D(5)-t)/1000);if($("hielo").hidden)$("aIn").blur()}else if(!$("hielo").hidden&&on)setTimeout(()=>$("aIn").focus({preventScroll:true}),30);$("hielo").hidden=!hi;sufre.hielo=hi}
setInterval(sufre,80);
$("tapa").onclick=e=>{const b=e.target.closest("button");if(b){b.remove();son("tap",10)}};
{const antes=submit;submit=a=>{if(!a&&sufre.hielo)return;antes(a)}}
// los demás ven a quién le ha caído
{const antes=sala;sala=(box,ps,f)=>antes(box,ps,p=>{const r=f(p),x=box.id==="salaG"&&V?.act?.[p.id];return x&&!r[1]?[r[0],ARMAS[x.w].i,r[2]]:r})}

/* ---------- textos de cada momento ---------- */
{const antes=draw;draw=()=>{antes();const v=V;if(!v||v.phase==="lobby")return;pintaSab();const ph=v.phase,p=jug(v,me);
 if(v.duel&&ph==="reveal"&&p?.ok&&v.duel.includes(me))$("orden").textContent="¡Acertaste!";
 if(v.duel&&ph==="knock"&&!v.duel.includes(me)){const t=$("fuera").querySelector("p"),s="¿Quién se salva? Apuesta tus puntos.";if(t&&t.textContent!==s)t.textContent=s}
 const R=v.res&&Object.entries(v.res),c=$("cobro");c.hidden=!R?.length||!["knock","end"].includes(ph);if(!c.hidden)c.innerHTML="<b>Apuestas</b> "+R.map(([id,d])=>`${esc(jug(v,id)?.name)} ${d>0?"+":""}${num(d)}`).join(", ")}}
{const antes=tabla;tabla=v=>{if(!(v.duel&&v.phase==="reveal"))return antes(v);antes({...v,players:v.players.map(p=>({...p,gain:0}))});$("tabla").querySelectorAll(".pu").forEach(e=>{const m=e.querySelector(".m.y");if(m)m.innerHTML=ico("bien");e.querySelector(".t").textContent=""})}}

/* ---------- «No la sé» no se pulsa sin querer ----------
   aparece donde estaban los emojis: sale unos segundos después y pide un segundo toque */
let emoU=-9e9,dosT=0;document.addEventListener("click",e=>{if(e.target.closest("[data-e]")||rinde()?.hidden)emoU=pc()},true);
const rinde=()=>$("ctl").querySelector('[data-q="rindo"]');
setInterval(()=>{const b=rinde();if(!b)return;const h=!T.t0||pc()-T.t0<4000||pc()-emoU<2500;if(b.hidden!==h)b.hidden=h;if(dosT&&pc()-dosT>2500){dosT=0;b.textContent="No la sé"}},100);
{const antes=ctl;ctl=()=>{antes();const b=rinde();if(b&&!b.dataset.v){b.dataset.v=1;b.hidden=true;dosT=0}}}
{const antes=$("ctl").onclick;$("ctl").onclick=e=>{const b=e.target.closest('[data-q="rindo"]');if(b){if(!dosT){dosT=pc();b.textContent="¿Seguro? Toca otra vez";return}if(pc()-dosT<300)return;dosT=0}antes(e)}}

/* ---------- Absoluta es el juego; los demás, submodos ---------- */
DEF.mode="abs";[...$("posters").children].forEach((b,i)=>b.classList.toggle("sub",i>0));
{const antes=pickGame;pickGame=(t,f)=>{antes(t,f);if(!S)elige(0)}}
document.querySelector("#dMi ol").insertAdjacentHTML("beforeend","<li>En los duelos no se suman puntos. Los demás apuestan los suyos por quien crean que se salva: cuanto menos favorito, más paga.</li><li>Si te eliminan, gasta tus puntos en sabotear a los que siguen.</li>");
