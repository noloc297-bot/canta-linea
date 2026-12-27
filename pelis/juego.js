"use strict";
/* La partida, igual en todos los modos: arriba qué hay que hacer, debajo la pantalla, y una sola cosa que tocar. */

/* ---------- que la música arranque sola ----------
   El móvil solo deja sonar a YouTube si se ha tocado algo antes: el reproductor se prepara al abrir el juego
   y se despierta, en silencio, con cualquier toque de los que ya se dan para entrar. */
const AUD={lista:false,suelta:false,t:0};
const estado=()=>{try{return yt.p.getPlayerState()}catch{return-9}};
setTimeout(()=>yt.load(),300);
setInterval(()=>{if(!yt.ok)return;
 if(!AUD.lista){AUD.lista=true;if(!yt.job)try{yt.p.cueVideoById({videoId:"GvQkl7qa6RQ",startSeconds:0})}catch{}}
 if(AUD.t&&!AUD.suelta&&estado()===1){AUD.suelta=true;if(!yt.job)try{yt.p.pauseVideo()}catch{}}
 if(AUD.suelta&&!T.snd)T.snd=true;
 if(AUD.suelta&&V?.phase==="ready"&&V.cfg.far&&AUD.av!==V.code+V.take){AUD.av=V.code+V.take;send({t:"snd",take:V.take});draw()}
 // si aun así el móvil no deja sonar, se pide un toque bien claro
 const j=yt.job,st=estado(),d=j?Date.now()-j.go:0,mal=!!j&&j.k==="far"&&!V?.pau&&V?.phase==="load"&&oigo(V)&&T.ready!==j.take&&(![1,3].includes(st)&&d>2500||d>9000),no=mal&&(!AUD.suelta||AUD.van>0||role!=="host")&&!(AUD.toque>pc()-5000);
 if(j&&T.ready===j.take)AUD.van=0;if(mal&&!j.otra){j.otra=1;yt.more()}
 // pista atascada: se cambia sola una vez; si la siguiente tampoco suena se pide el toque, y si ni así, otra pista
 if(mal&&role==="host"&&S.phase==="load"&&(AUD.suelta&&!AUD.van&&d>6000||AUD.toque>j.go-performance.timeOrigin&&pc()-AUD.toque>5000)){AUD.van=(AUD.van||0)+1;AUD.toque=0;bad.add(cur.id);newRound(true);return}
 if(no)j.hint=1;if($("sono").hidden===no)$("sono").hidden=!no;
 if(role==="host"&&S&&!!S.toca!==no){S.toca=no;pub()}},150);
document.addEventListener("click",()=>{if(!yt.ok||!AUD.lista||AUD.suelta||yt.job)return;AUD.t=pc();try{yt.p.mute();yt.p.playVideo()}catch{}},true);
{const antes=view;view=()=>{const v=antes();if(S.toca&&S.phase==="load")v.toca=1;return v}}
$("deck").insertAdjacentHTML("afterend",`<button id="sono" hidden>${ico("oir")}<b>Toca para que suene</b></button>`);
$("sono").onclick=()=>{AUD.toque=pc();$("sono").hidden=true;yt.more()};

/* ---------- partes de la pantalla ---------- */
$("pasos").insertAdjacentHTML("beforebegin",'<b id="tit"></b>');
document.querySelector("#s-game .barra").insertAdjacentHTML("afterend",'<h2 id="orden" aria-live="polite"></h2>');
$("deck").insertAdjacentHTML("beforebegin",'<ol id="guia" hidden></ol>');
$("tabla").insertAdjacentHTML("beforebegin",'<p id="cola" hidden></p>');
$("aOk").innerHTML="Enviar";
// emojis y botón, siempre juntos y siempre abajo
{const c=$("ctl"),b=document.createElement("div");b.id="bajo";b.className="pie";c.before(b);b.append($("salaG").nextElementSibling,c);c.className=""}
// los ajustes, dentro de la pausa: arriba solo quedan salir y pausa
{const a=document.querySelector("#s-game .barra [data-abre]");a.className="btn bl sec";a.innerHTML="Ajustes y ayuda";$("pauS").after(a)}

const QUE={abs:"¿Qué película es?",cine:"¿Qué película es?",games:"¿Qué videojuego es?",songs:"¿Qué canción es?"};
function pasosDe(v){const c=v.cfg,n=v.of,pista=c.mode==="abs"?["oir","Suena la música de una película"]:c.mode==="songs"?["oir","Suena una canción"]:c.mode==="games"?["oir",c.clue==="img"?"Sale una imagen de un juego":c.clue==="music"?"Suena la música de un juego":"Suena la música o sale una imagen de un juego"]:c.clue==="img"?["ojo","Sale una imagen de una película"]:c.clue==="music"?["oir","Suena la música de una película"]:["oir","Suena la música o sale una imagen de una película"];
 return[pista,["lapiz","Escribe el título. Cuanto antes, más puntos"],c.mode==="abs"?["ojo","¿No caes? A los 20 segundos salen imágenes"]:["otra","¿Fallas? Prueba otra vez"],
  v.solo?["entrada","Son 10 rondas. A por tu récord"]:["gente",c.duel?`Cada ${n} rondas, los dos últimos van a un duelo y uno se va`:`Tras ${n} rondas, el último se va`]]}
const porvenir=v=>{const n=v.left,d=v.cfg.duel;return v.duel?"":n?`${n===1?"Falta 1 ronda":"Faltan "+n+" rondas"} para ${d?"el duelo":"que se vaya el último"}`:d?"Los dos últimos van al duelo":"El último se va"};
{const antes=draw;draw=()=>{antes();const v=V;if(!v||v.phase==="lobby")return;const ph=v.phase,p=v.players.find(q=>q.id===me),mira=!p||p.out||v.duel&&!v.duel.includes(me),g=ph==="ready"&&!v.round,done=v.of-v.left,h=v.players.find(q=>q.id==="host");
 document.body.dataset.f=ph;document.body.classList.toggle("guiando",g&&(!v.cfg.far||T.snd));
 $("tit").textContent=ph==="end"?"Final":v.duel?"Duelo":v.solo?`Ronda ${Math.max(1,done)} de ${v.of}`:"Ronda "+Math.max(1,v.round||1);
 let o="";if(ph==="ready")o=v.cfg.far&&!T.snd?"Toca la pantalla":g?"Así se juega":"Repetimos la ronda";
 else if(ph==="load"||ph==="count")o=mira&&!v.solo?"Tú miras esta ronda":"Atentos…";
 else if(ph==="play")o=mira?v.duel?"¿Quién aguanta?":"Tú miras esta ronda":T.fin?T.gana===v.take?"¡Acertaste!":"Esperando a los demás":QUE[v.cfg.mode];
 else if(ph==="reveal")o=mira?"La respuesta era":p.ok?"¡Bien! +"+p.gain:"Se te ha escapado";
 if($("orden").textContent!==o)$("orden").textContent=o;$("orden").hidden=!o;$("orden").className=ph==="reveal"&&!mira?p.ok?"bien":"mal":"";
 $("guia").hidden=!g;if(g){const k=JSON.stringify([v.cfg,!!v.solo]);if($("guia").dataset.k!==k){$("guia").dataset.k=k;$("guia").innerHTML=pasosDe(v).map(([i,t])=>`<li>${ico(i)}<span>${t}</span></li>`).join("")}$("salaG").hidden=true}
 if(ph==="load")$("tmsg").textContent=!$("sono").hidden?"":v.toca&&h&&h.id!==me?"Falta un toque en el móvil de "+h.name:"Cargando…";
 $("aIn").placeholder=$("aIn").placeholder.startsWith("No es")?$("aIn").placeholder:"Escribe el título";
 const c=ph==="reveal"?v.solo?p.pts+" puntos en total":porvenir(v):"";$("cola").textContent=c;$("cola").hidden=!c}}
// un solo aviso a la vez, corto, y solo mientras se puede hacer algo
aviso=()=>{const r=$("riesgo"),v=V,p=v&&jug(v,me),act=v?.phase==="play"&&!T.fin&&T.t0&&enDuelo(v,p)&&!v.solo;let t="",ya=false;
 if(act){const calla=(v.cfg.mute||v.duel)&&queda()<.4&&!$("aIn").value.trim()&&!p.no;ya=!!calla;const R=peligran(v);
  if(calla)t=ultima()&&!v.duel?"¡Escribe algo o te vas fuera!":"¡Escribe algo!";
  else if(v.duel)t="Acierta antes que "+(jug(v,v.duel.find(i=>i!==me))?.name||"tu rival");
  else if(R.includes(me))t=v.cfg.duel?"¡Acierta o vas al duelo!":"¡Acierta o te vas fuera!"}
 r.hidden=!t;if(r.textContent!==t)r.textContent=t;r.classList.toggle("ya",ya)};

/* sin ayudas: ni títulos sugeridos al escribir ni pista de letras */
sug=()=>{$("sug").innerHTML=""};
{const antes=view;view=()=>({...antes(),hint:""})}
{const p=document.querySelector('#dAj [data-k="help"]');p.previousElementSibling.remove();p.remove()}
{const antes=pinta;pinta=()=>{antes();const n=$("nivTxt");n.textContent=n.textContent.replace(/,? y una pista a mitad de tiempo/,"").replace(" y sin sugerencias","").replace("Sin sugerencias y con","Con")}}

/* «No la sé» para todos: si nadie más la busca, la ronda acaba antes */
{const antes=ctl;ctl=()=>{antes();const v=V,p=v&&jug(v,me),c=$("ctl");if(v?.phase==="play"&&!v.solo&&!T.fin&&T.t0&&enDuelo(v,p)&&!p.out){c.hidden=false;const k="rindo"+v.take;if(c.dataset.k!==k){c.dataset.k=k;c.innerHTML=`<button class="btn bl sec" data-q="rindo">No la sé</button>`}}}}
{const antes=$("ctl").onclick;$("ctl").onclick=e=>{if(e.target.closest('[data-q="rindo"]')){if(!V?.pau&&!T.fin&&T.t0){T.fin=true;send({t:"ans",take:V.take,v:$("aIn").value.trim()||"No la sé",ms:V.cfg.secs*1000,fin:1});$("aIn").blur();draw()}return}antes(e)}}

/* clasificación con lo justo: puesto, quién, si ha acertado y cuánto lleva */
{const antes=tabla;tabla=v=>{antes(v);const b=$("tabla");if(v.phase==="reveal"){b.querySelectorAll(".m").forEach(m=>{if(m.textContent==="Mal")m.innerHTML=ico("cierra")});const h=b.querySelector(".pista");if(h&&!v.players.some(q=>!q.out&&!q.ok&&q.ans&&q.ans!=="No la sé"))h.remove()}
  b.querySelectorAll(".pu small").forEach(s=>s.textContent=s.textContent.replace("Dijo: No la sé","No la sabía").replace("En peligro",v.left?"Va último":"En peligro"))}}
