"use strict";
/* ---------- guardado en este móvil ---------- */
const smooth=()=>document.body.classList.contains("car")?"auto":"smooth",calm=()=>document.body.classList.contains("car")||matchMedia("(prefers-reduced-motion:reduce)").matches;
let got=store.get("got",[]),look=store.get("ch",0);
const CINE=[...new Map([...SCORES,...CLIPS].map(s=>[s.t,s])).values()],open=i=>got.length>=(CH[i].need||0);
function myCh(){return CH[look]&&open(look)?look:0}
function myName(){return $("name").value.trim()||CH[myCh()].n}

/* ---------- sonidos hechos aquí mismo ---------- */
let ac=null;const opt={son:store.get("son",true),vib:store.get("vib",true)};
function nota(f,t,d,tipo="triangle",v=.16,f2){const c=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;c.type=tipo;c.frequency.setValueAtTime(f,n);if(f2)c.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);c.connect(g).connect(ac.destination);c.start(n);c.stop(n+d)}
const SON={tap:()=>nota(520,0,.07),hop:()=>nota(260,0,.18,"triangle",.14,620),bip:()=>nota(1000,0,.1,"sine",.14),ya:()=>nota(1500,0,.25,"sine",.14),bien:()=>[523,659,784,1047].forEach((f,i)=>nota(f,i*.08,.25)),mal:()=>{nota(220,0,.22,"sawtooth",.07,160);nota(160,.2,.35,"sawtooth",.07,110)},echa:()=>nota(900,.45,1.2,"triangle",.14,110),gana:()=>[523,523,523,698,880,784,880,1047].forEach((f,i)=>nota(f,[0,.12,.24,.36,.55,.72,.84,.98][i],.3)),envia:()=>nota(400,0,.12,"triangle",.14,900)};
function son(n,vib){if(opt.son)try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();SON[n]()}catch{}if(vib&&opt.vib)try{navigator.vibrate?.(vib)}catch{}}
const ico=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const MAIZ=`<svg viewBox="0 0 40 40"><g fill="#fff3c4" stroke="#20204a" stroke-width="3"><circle cx="14" cy="16" r="9"/><circle cx="26" cy="15" r="9"/><circle cx="21" cy="26" r="10"/></g><circle cx="20" cy="19" r="3" fill="#ffcb3d"/></svg>`;
function palomitas(n){if(calm())return;$("fiesta").innerHTML=Array.from({length:n},()=>MAIZ.replace("<svg",`<svg style="--w:${22+rnd(22)}px;--x:${rnd(95)}%;--y:${-50-rnd(50)}vh;--m:${rnd(200)-100}px;--d:${1.4+Math.random()}s"`)).join("");setTimeout(()=>$("fiesta").innerHTML="",2600)}

/* ---------- pantallas ---------- */
const PAN=["home","join","pick","room","game","album"];let now="home";
function show(s){if(now===s)return;now=s;PAN.forEach(p=>$("s-"+p).hidden=p!==s);if(s!=="game")document.body.classList.remove("oscuro");scrollTo(0,0);if(s==="home")home();if(s==="album")album()}
function net(m){net.on=!!m;$("net").hidden=!m;$("net").textContent=m}
let noteT=0;function note(m){net(m);clearTimeout(noteT);noteT=setTimeout(()=>net(""),7000)}
function err(m){show("join");$("joinErr").hidden=!m;$("joinErr").textContent=m}
async function awake(){try{await navigator.wakeLock.request("screen")}catch{}}
const hashCode=()=>{const c=location.hash.slice(1).toUpperCase();return/^[A-Z]{5}$/.test(c)?c:""};
function home(){const c=CH[look],ok=open(look);$("chBox").innerHTML=mono(look,ok?"feliz":"");$("chBox").classList.toggle("cerrado",!ok);
 $("chN").textContent=c.n;$("chMsg").textContent=ok?"":`Acierta ${c.need} películas para jugar con ${c.n}. Llevas ${got.length}.`;$("albumN").textContent=got.length;$("bAlbum").setAttribute("aria-label","Tu cartelera: "+got.length+" títulos acertados");
 const h=hashCode();$("bEntrar").hidden=!h;$("bEntrar").innerHTML=ico("play")+"Entrar en la sala "+h;$("otros").hidden=!!h;
 const o=store.get("room",null),b=$("bResume");b.hidden=!(o?.S&&!o.S.alone&&!h&&o.S.players?.[0]&&"ch"in o.S.players[0]&&Date.now()-o.S.when<6*36e5);if(!b.hidden){b.textContent="Volver a mi sala "+o.S.code;b.onclick=()=>host(o.S.code,o)}}
function turn(d){look=(look+d+CH.length)%CH.length;if(open(look))store.set("ch",look);home();son("tap");const m=$("chBox").firstChild;m.classList.add("salta")}
$("chA").onclick=()=>turn(-1);$("chB").onclick=()=>turn(1);$("chBox").onclick=()=>{salta($("chBox").firstChild);son("hop")};
function salta(m){if(!m)return;m.classList.remove("salta");void m.getBoundingClientRect();m.classList.add("salta")}
$("name").value=store.get("name","");$("name").oninput=()=>store.set("name",$("name").value.trim());

/* ---------- elegir juego ---------- */
const POS=[{k:"mix",t:"Mezcla de cine",d:"Música y fotogramas, a ver qué toca",c:"#ffcb3d",m:2},{k:"music",t:"Bandas sonoras",d:"Suena la música y dices la película",c:"#ff9d8a",m:7},{k:"img",t:"Fotogramas",d:"Una imagen, una película",c:"#a9b4ff",m:8},{k:"songs",t:"Canciones",d:"Di cómo se llama la canción",c:"#e3c8ff",m:6}];
const cfg0=()=>({...DEF,...store.get("cfg",{})}),posOf=c=>POS.find(p=>c.mode!=="cine"?p.k===c.mode:p.k===c.clue)||POS[0];
// se elige cartel y dificultad, y se confirma con el botón de abajo; se recuerda lo de la última vez
let after=null,sel=null;function pickGame(txt,f){after=f;sel={...(S?S.cfg:cfg0())};$("bPick").innerHTML=ico(S?"bien":"play")+txt;show("pick");pinta()}
$("posters").innerHTML=POS.map((p,i)=>`<button class="poster" style="--p:${p.c}" data-p="${i}">${mono(p.m)}<b>${p.t}</b><span>${p.d}</span></button>`).join("");
$("nivs").innerHTML=NIV.slice(1).map((n,i)=>`<button data-n="${i+1}"><i>${i<3?MAIZ.repeat(i+1):ico("sube")}</i>${n.n}</button>`).join("");
function pinta(){const p=posOf(sel),im=p.k==="img"||p.k==="mix";[...$("posters").children].forEach((b,i)=>{const y=POS[i]===p;b.setAttribute("aria-pressed",y);b.firstChild.classList.toggle("feliz",y)});
 [...$("nivs").children].forEach(b=>b.setAttribute("aria-pressed",+b.dataset.n===sel.lv));
 $("nivTxt").textContent=[,"Títulos muy famosos y una pista a mitad de tiempo.","Famosos y no tan famosos.","Títulos menos conocidos y sin sugerencias."+(im?" El fotograma empieza ampliado.":""),"Empieza fácil y cada vez se complica más."][sel.lv]+" "+sel.secs+" segundos por ronda."}
$("nivs").onclick=e=>{const b=e.target.closest("[data-n]");if(!b)return;sel.lv=+b.dataset.n;sel.secs=NIV[sel.lv].secs;sel.help=NIV[sel.lv].help;pinta();son("tap")};
$("posters").onclick=e=>{const b=e.target.closest("[data-p]");if(!b)return;const p=POS[b.dataset.p];if(p.k==="songs")sel.mode="songs";else{sel.mode="cine";sel.clue=p.k}pinta();salta(b.firstChild)};
$("bPick").onclick=()=>{if(S)S.cfg=sel;store.set("cfg",sel);after()};
$("bPickX").onclick=()=>S?(show("room"),room()):show("home");
$("bHost").onclick=()=>pickGame("Crear sala",()=>{show("room");host(newCode())});
$("bSolo").onclick=()=>pickGame("Jugar",()=>{host("SOLOS",null,true);S.cfg.plays=1;S.cfg.far=0;if(!P("host"))addPlayer("host",myName(),myCh());startGame()});
$("bCod").onclick=()=>{$("joinErr").hidden=true;show("join");$("join").focus()};
$("join").oninput=()=>{$("join").value=$("join").value.toUpperCase().replace(/[^A-Z]/g,"");$("bJoin").disabled=$("join").value.length!==5};
$("join").onkeydown=e=>{if(e.key==="Enter"&&!$("bJoin").disabled)$("bJoin").click()};
$("bJoin").onclick=()=>join($("join").value);$("bEntrar").onclick=()=>join(hashCode());
function waiting(code){show("room");$("roomT").textContent="Entrando en "+code;$("salaR").innerHTML="";$("invita").hidden=$("cfg").hidden=true;$("bStart").parentNode.hidden=true;$("roomMsg").textContent=""}

/* ---------- butacas ---------- */
function sala(box,ps,f){const n=V?.solo?0:ps.length;box.style.setProperty("--s",(box.id==="salaR"&&role!=="host"?(n<3?168:n<5?136:n<10?96:76):!n?168:n<3?116:n<4?100:n<5?80:72)+"px");const old=new Map([...box.children].map(e=>[e.dataset.id,e]));ps.forEach(p=>{let e=old.get(p.id);if(!e){e=document.createElement("button");e.dataset.id=p.id;e.className="as";e.innerHTML='<div class="silla"></div><span></span>'}old.delete(p.id);
  const[cls,badge,emp]=f(p),k=p.ch+cls+emp;if(e.dataset.k!==k){e.dataset.k=k;e.firstChild.innerHTML=emp?"":mono(p.ch,cls)}
  let em=e.querySelector("em");if(badge){if(!em){em=document.createElement("em");e.append(em)}em.textContent=badge}else em?.remove();
  e.className="as"+(emp?" vacia":"")+(p.on?"":" off");e.children[1].textContent=p.name;e.setAttribute("aria-label",p.name+(p.id===me?", tú: tócalo para saltar":""));box.append(e)});old.forEach(e=>e.remove())}
function hop(id){document.querySelectorAll(`.as[data-id="${CSS.escape(id)}"] .mono`).forEach(salta);if(V?.phase!=="play")son("hop")}
let hopT=0;document.addEventListener("click",e=>{const a=e.target.closest(".as");if(a&&a.dataset.id===me&&V&&Date.now()-hopT>350){hopT=Date.now();role==="guest"?send({t:"hop",take:V.take}):onMsg("host",{t:"hop",take:S.take})}});

/* ---------- sala de espera ---------- */
const link=c=>location.href.split("#")[0]+"#"+c;
function room(){const h=role==="host",v=V,n=v.players.length,p=posOf(v.cfg);
 $("invita").hidden=$("cfg").hidden=!h;$("bStart").parentNode.hidden=!h;
 if($("qr").dataset.c!==v.code){$("qr").dataset.c=v.code;const q=qrcode(0,"M");q.addData(link(v.code));q.make();$("qr").innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});$("code").textContent=v.code}
 $("roomT").textContent=h?(n<2?"Tus amigos, a sus butacas":n+" en la sala"):"Ya tienes butaca";
 sala($("salaR"),v.players,()=>["feliz",""]);
 $("roomMsg").textContent=h?"":"Vais a jugar a "+p.t+(v.cfg.lv?(v.cfg.lv===4?", cada vez más difícil":", nivel "+NIV[v.cfg.lv].n.toLowerCase()):"")+". Mientras empieza, toca tu personaje.";
 if(!h)return;const c=S.cfg;$("pase").innerHTML=mono(p.m)+`<div><b>${p.t}</b><span>${NIV[c.lv].n}</span></div>${ico("lapiz")}`;
 document.querySelectorAll(".palanca[data-k]").forEach(f=>[...f.children].forEach(b=>b.setAttribute("aria-pressed",String(c[f.dataset.k])===b.dataset.v)));
 document.querySelectorAll("[data-if]").forEach(f=>f.hidden=f.dataset.if!==c.mode);
 $("decs").innerHTML=DEC.map(d=>`<button data-d="${d}" aria-pressed="${c.decs.includes(d)}">${d===1950?"Antes de los 60":String(d).slice(2)+"s"}</button>`).join("");
 const k=kinds().map(k=>[k,pool(k).length]);$("count").textContent=k.map(([k,n])=>n+{music:" bandas sonoras",img:" películas con fotogramas",song:" canciones"}[k]).join(" y ")+" en juego.";
 $("farnote").textContent=c.far?"La música suena en el móvil de cada uno, a la vez.":"La música sale solo de este móvil: sube el volumen.";
 const any=k.some(x=>x[1]);$("bStart").disabled=n<2||!any;$("bStart").innerHTML=!any?"Elige alguna época":n<2?"Esperando jugadores…":ico("play")+"Empezar"}
$("pase").onclick=()=>pickGame("Listo",()=>{show("room");pub()});
$("bStart").onclick=()=>startGame();
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||role!=="host"||!S)return;const k=b.closest(".palanca")?.dataset.k;
 if(k){const v=b.dataset.v;S.cfg[k]=k==="lang"||k==="clue"?v:+v;if(k==="plays"){if(+v)addPlayer("host",myName(),myCh());else S.players=S.players.filter(p=>p.id!=="host")}}
 else if(b.dataset.d){const d=+b.dataset.d,a=S.cfg.decs;S.cfg.decs=a.includes(d)?a.filter(x=>x!==d):[...a,d].sort()}else return;store.set("cfg",S.cfg);pub()});
document.addEventListener("click",async e=>{const b=e.target.closest(".share");if(!b)return;const u=link(V.code);try{if(navigator.share){await navigator.share({title:"Último Fotograma",text:"Te guardo butaca en la sala "+V.code,url:u});return}}catch(x){if(x.name==="AbortError")return}try{await navigator.clipboard.writeText(u);b.textContent="Enlace copiado"}catch{note(u)}});

/* ---------- la partida en mi pantalla ---------- */
const T={load:0,ready:0,play:0,t0:0,fin:false,snd:false,more:0,add:"",ord:0,end:""};
// la imagen se carga tapada; si no existe en grande, YouTube devuelve una miniatura gris de 120 px
function photo(id,n,k,q="maxres",again=0){const m=new Image,next=()=>{if(T.load!==k)return;if(q==="maxres")photo(id,n,k,"hq");else if(again<4)setTimeout(()=>photo(id,n,k,"hq",again+1),900);else if(role==="host"&&S.phase==="load")broken()};
 m.onload=()=>{if(T.load!==k)return;if(m.naturalWidth<200)return next();$("pic").src=m.src;shown(k)};m.onerror=next;m.src=`https://i.ytimg.com/vi/${id}/${q}${n}.jpg`}
function shown(k){if(!V||V.take!==k||T.ready===k)return;T.ready=k;if(role==="host"&&S.phase==="load")S.hr=Date.now();
 if(V.phase==="play"&&T.play===k&&!T.t0)T.t0=pc();send({t:"rdy",take:k});if(role==="host")tick();draw()}
const oigo=v=>v.clue!=="img"&&(role==="host"||!!v.cfg.far); // ¿suena la música en este móvil?
const cargo=v=>v.clue==="img"||oigo(v);
function take(v){const pv=V;V=v;if(v.phase==="lobby"){if(now!=="pick"||role!=="host")show("room");room();return}show("game");
 if(v.vid&&T.load!==v.take&&v.phase!=="reveal"&&cargo(v)){T.load=v.take;v.clue==="img"?(yt.pause(),photo(v.vid.id,v.vid.at,v.take)):yt.far(v.vid.id,v.vid.at,v.take)}
 if(v.cfg.far){yt.load();if(v.phase==="ready"&&!T.snd&&yt.job?.k!=="test")yt.test();
  if(v.phase==="reveal"&&v.more&&T.more!==v.take){T.more=v.take;yt.more()}else if(role!=="host"&&pv?.phase!==v.phase&&["reveal","knock","end"].includes(v.phase))yt.pause()}
 if(v.phase==="play"&&T.play!==v.take){T.play=v.take;T.fin=false;$("aIn").value="";$("aIn").classList.remove("no");sug();T.t0=!cargo(v)||T.ready===v.take?pc()-(v.el>1500?v.el:0):0;setTimeout(()=>{if(!$("answer").hidden&&!document.body.classList.contains("car"))$("aIn").focus({preventScroll:true})},60)}
 if(pv?.phase!==v.phase){if(["load","reveal","knock","end"].includes(v.phase))scrollTo({top:0,behavior:smooth()});if(v.phase==="count")cuenta(v);llega(v)}
 draw();window.car?.say(pv,v)}
// sonidos y fiesta al cambiar de momento
function llega(v){$("fiesta").innerHTML="";const p=v.players.find(q=>q.id===me);
 if(v.phase==="reveal"){T.ord=0;if(p&&!p.out){if(p.ok){son("bien",[30,40,60]);palomitas(p.run>2?34:18)}else son("mal",120)}clearTimeout(llega.t);llega.t=setTimeout(()=>{T.ord=1;V?.phase==="reveal"&&tabla(V)},calm()?0:1100)}
 else if(v.phase==="knock"&&!v.tie)son("echa",[40,60,200]);
 else if(v.phase==="end"){son("gana",[60,60,60,60,200]);palomitas(50);const k=v.code+v.take+v.players.length;if(T.end!==k){T.end=k;T.rec=0;if(v.solo){const bk=v.cfg.lv===2?"best":"best"+v.cfg.lv,b=store.get(bk,0),x=v.players[0]?.pts||0;T.rec=x>b;T.best=Math.max(b,x);store.set(bk,T.best)}else if(v.players[0]?.id===me)store.set("wins",store.get("wins",0)+1)}}}
function cuenta(v){const end=pc()+Math.max(0,v.cd);let last=9;const f=()=>{if(V?.phase!=="count")return;const r=Math.max(0,end-pc()),n=Math.min(3,Math.ceil(r/900))||1;if(n!==last){last=n;$("cuenta").firstChild.textContent=n;son("bip",20)}if(!calm())$("cuenta").style.setProperty("--a",360*(1-(r%900)/900)+"deg");requestAnimationFrame(f)};f()}
function submit(auto){if(!V||V.phase!=="play"||T.fin||!T.t0)return;const v=$("aIn").value.trim();if(!v&&!auto)return;T.fin=true;send({t:"ans",take:V.take,v,ms:Math.round(pc()-T.t0)});$("aIn").blur();if(v)son("envia",30);draw()}
setInterval(()=>{if(!V||V.phase!=="play")return;const lim=V.cfg.secs*1000,k=T.t0?Math.max(0,1-(pc()-T.t0)/lim):1;$("tiempo").firstChild.style.transform=`scaleX(${calm()?Math.ceil(k*5)/5:k})`;$("tiempo").classList.toggle("poco",k<.25);$("pista").hidden=!V.hint||k>.5||$("answer").hidden;$("pista").textContent=V.hint?"Pista: "+V.hint:"";zoom();{const s=Math.ceil(k*V.cfg.secs);$("vale").textContent=s+(s===1?" segundo":" segundos")}if(T.t0&&k===0)submit(true)},100);
$("cover").innerHTML=Array.from({length:22},(_,i)=>`<i style="--h:${22+Math.round(58*Math.abs(Math.sin(i*1.7+1)))}%;--t:${(.28+.37*Math.abs(Math.cos(i*2.3))).toFixed(2)}s"></i>`).join("");

// en Difícil el fotograma empieza ampliado en un punto, el mismo para todos, y se va abriendo
function zoom(){const p=$("pic");if(!(V?.phase==="play"&&V.clue==="img"&&V.lv===3)){p.style.transform="";return}
 const k=T.t0?Math.min(1,(pc()-T.t0)/(V.cfg.secs*700)):0;p.style.transformOrigin=`${30+V.take*37%41}% ${35+V.take*17%31}%`;p.style.transform=`scale(${calm()?(k<.6?2:1):2.6-1.6*k})`}

/* sugerencias de títulos */
const lock=()=>{$("aOk").disabled=!$("aIn").value.trim();sug()};
function sug(){const q=plain($("aIn").value).trim(),L=V?.cfg.mode==="songs"?SONGS:CINE;let r=[];
 if(V?.cfg.help&&q.length>2)r=L.map(s=>{const a=s.alt.map(plain);return[s.t,a.some(x=>x.startsWith(q))?0:a.some(x=>x.includes(" "+q))?1:9]}).filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]||a[0].length-b[0].length).slice(0,3).map(x=>x[0]).filter(t=>t!==$("aIn").value);
 $("sug").innerHTML=r.map(t=>`<button type="button">${esc(t)}</button>`).join("")}
$("sug").onclick=e=>{const b=e.target.closest("button");if(b){$("aIn").value=b.textContent;lock();$("aIn").focus()}};
$("aIn").oninput=lock;$("aIn").onkeydown=e=>{if(e.key==="Enter")submit()};$("aOk").onclick=()=>submit();

/* pintar */
function draw(){const v=V;if(!v||v.phase==="lobby")return;const h=role==="host",ph=v.phase,p=v.players.find(q=>q.id===me),inn=p&&!p.out,A=v.players.filter(q=>!q.out),img=v.clue==="img",rev=ph==="reveal",rdy=T.ready===v.take,test=ph==="ready"&&!!v.cfg.far&&!T.snd;
 document.body.classList.toggle("oscuro",["load","count","play"].includes(ph));document.body.classList.toggle("oye",ph==="play"&&!img&&!oigo(v));
 const done=v.of-v.left,fuera=ph==="knock"||ph==="end";
 $("pasos").innerHTML=ph==="end"||v.solo&&v.of!==10?"":Array.from({length:v.of},(_,i)=>`<i class="${i<done?"ya":""}${!v.solo&&i===v.of-1?" fin":""}"></i>`).join("");
 $("where").textContent=ph==="end"?"":v.solo?(done?`Ronda ${done} de ${v.of}. ${p?.pts||0} puntos`:v.of+" rondas para hacer récord"):v.left||["ready","knock"].includes(ph)?`${v.left===1&&!["ready","knock"].includes(ph)?"En la próxima ronda":"En "+v.left+(v.left===1?" ronda":" rondas")} se va el último`:rev?"Alguien pierde la butaca…":"En esta ronda se va el último";
 // pantalla del cine
 const see=img&&ph!=="ready"&&(ph==="play"||rev)&&rdy;$("deck").hidden=fuera||rev&&!see&&!oigo(v);
 $("pic").hidden=!see;zoom();$("cuenta").hidden=ph!=="count";$("cover").hidden=see||rev&&oigo(v)||test;
 const tap=oigo(v)&&yt.job?.k==="far"&&yt.job.hint&&!rdy&&ph==="load";
 $("deck").classList.toggle("abierto",["count","reveal"].includes(ph)||ph==="play"&&(!img||see)||tap);
 $("tmsg").textContent=test?"Toca aquí para probar el sonido":ph==="ready"?(v.solo?"¿Listo?":h?"¿Todos listos?":"La sesión va a empezar"):ph==="load"?(tap?"":rdy?"Esperando a los demás":v.cfg.lv===4?"Nivel "+NIV[v.lv].n.toLowerCase():"Se apagan las luces"):ph==="play"&&img&&!see?"Cargando la imagen":"";
 // responder
 const act=ph==="play"&&inn&&!T.fin&&(!cargo(v)||rdy);$("juega").hidden=!(ph==="play");$("answer").hidden=!act;$("tiempo").hidden=!inn;
 $("pide").textContent=!inn?"Estás fuera, pero puedes mirar":T.fin?"Enviado. A ver los demás…":act?(v.cfg.mode==="songs"?"¿Qué canción es?":"¿Qué película es?"):"";
 $("aIn").placeholder=v.cfg.mode==="songs"?"Título de la canción":"Título de la película";$("aIn").setAttribute("aria-label",$("aIn").placeholder);$("aOk").disabled=!$("aIn").value.trim();
 // butacas
 $("salaG").hidden=rev||fuera;if(!$("salaG").hidden)sala($("salaG"),v.players,q=>q.out?["","",1]:ph==="play"?(q.fin?["mano feliz","✓"]:["mira",""]):ph==="load"&&(img||v.cfg.far)?[q.rdy?"feliz":"",q.rdy?"✓":""]:ph==="ready"&&v.cfg.far?["feliz",q.snd?"♪":""]:["feliz",""]);
 // resultado
 $("fallo").hidden=!rev;if(rev){const x=v.item;$("fallo").innerHTML=`<div class="entrada"><b>${esc(x.t)}</b><span>${x.f?esc(x.f)+", de ":""}${x.by?esc(x.by.join(", "))+". ":""}${+x.y}</span></div>`+(inn?`<p class="nota">${p.ok?"¡La tienes! +"+p.gain:p.ans?"No era esa":"Se acabó el tiempo"}${p.ok&&p.run>1?`<small>${p.run} seguidas</small>`:""}</p>`:"")+(v.solo?`<div class="yo1">${mono(p.ch,p.ok?"feliz mano":"triste")}</div>`:"");
  if(inn){const x={t:clave(v.item.t,v.cfg.mode)},i=got.indexOf(x.t);if(p.ok&&i<0){got.push(x.t);T.add=x.t;store.set("got",got);const u=CH.find(c=>c.need===got.length);if(u)note("¡Personaje nuevo! Ya puedes jugar con "+u.n)}else if(!p.ok&&i>=0&&T.add===x.t){got.splice(i,1);store.set("got",got)}}}else T.add="";
 $("tabla").hidden=!(rev&&!v.solo||fuera&&!v.solo);if(!$("tabla").hidden)tabla(v);
 $("fuera").hidden=ph!=="knock";if(ph==="knock"){const k=v.take+"k"+v.tie;if($("fuera").dataset.k!==k){$("fuera").dataset.k=k;const q=v.players.find(q=>q.name===v.last);$("fuera").innerHTML=v.tie?`<h2>Empate en el último puesto</h2><p>Una ronda más para desempatar.</p>`:`<h2>${q?.id===me?"Te quedas sin butaca":esc(v.last)+", a la calle"}</h2>${mono(q?.ch||0,"triste echa")}`}}else $("fuera").dataset.k="";
 $("podio").hidden=ph!=="end";if(ph==="end"){const w=v.players;$("podio").innerHTML=v.solo?`<div style="width:150px;margin:auto">${mono(w[0].ch,"feliz mano")}</div><h2>${w[0].pts} puntos</h2><p>${T.rec?"¡Récord nuevo":"Tu récord"} en ${NIV[v.cfg.lv].n}${T.rec?"!":": "+T.best+" puntos."} Tienes ${got.length} títulos en tu cartelera.</p>`:`<h2>${w[0].id===me?"¡La sala es tuya!":"Gana "+esc(w[0].name)}</h2><div class="gr">${[1,0,2].map(i=>w[i]?`<div class="po"><span>${esc(w[i].name)}</span>${mono(w[i].ch,i?"":"feliz mano")}<div style="height:${[104,72,50][i]}px">${i+1}</div></div>`:"").join("")}</div>`}
 window.car?.draw();ctl()}
const seg=ms=>(ms/1000).toFixed(1).replace(".",",")+" s";
function tabla(v){const h=role==="host",rev=v.phase==="reveal",box=$("tabla"),val=q=>rev&&!T.ord&&!q.out?q.pts-(q.gain||0):q.pts;
 const L=rev&&!T.ord?[...v.players].sort((a,b)=>(a.out?1:0)-(b.out?1:0)||val(b)-val(a)):v.players,vivos=L.filter(q=>!q.out).length;
 const pos=new Map([...box.querySelectorAll(".pu")].map(e=>[e.dataset.id,e.getBoundingClientRect().top]));
 box.innerHTML=L.map((q,i)=>{const d=q.out?(q.out===.5?"Llegó con la sesión empezada":"Fuera en la ronda "+q.out):!q.on?"Sin conexión":rev?(q.ok?seg(q.ms)+(q.run>1?", "+q.run+" seguidas":""):q.ans?"Dijo: "+esc(q.ans):"Sin respuesta"):"",ri=rev&&T.ord&&vivos>1&&i===vivos-1;
  return`<div class="pu${q.id===me?" yo":""}${q.out?" ido":""}${ri?" riesgo":""}" data-id="${esc(q.id)}"><b>${i+1}</b>${mono(q.ch,q.out?"triste":rev?(q.ok?"feliz":"triste"):"")}<span class="q">${esc(q.name)}<small>${d}${ri?(d?". ":"")+"En peligro":""}</small></span>${rev&&!q.out?(h?`<button class="m ${q.ok?"y":""}" data-ok="${esc(q.id)}" aria-label="Cambiar el resultado de ${esc(q.name)}">`:`<span class="m ${q.ok?"y":""}">`)+(q.ok?"+"+q.gain:"Mal")+(h?"</button>":"</span>"):"<i></i>"}<span class="t">${val(q)}</span></div>`}).join("")+(rev&&h?`<p class="pista">¿Mal corregido? Toca el resultado para cambiarlo.</p>`:"");
 if(!calm())box.querySelectorAll(".pu").forEach(e=>{const a=pos.get(e.dataset.id);if(a!=null){const d=a-e.getBoundingClientRect().top;if(Math.abs(d)>4)e.animate([{transform:`translateY(${d}px)`},{transform:"none"}],{duration:450,easing:"cubic-bezier(.3,1.4,.6,1)"})}})}
$("tabla").onclick=e=>{const b=e.target.closest("[data-ok]");if(b&&role==="host"){toggleOk(b.dataset.ok)}};
function ctl(){const c=$("ctl"),h=role==="host",ph=V.phase;let b=[];
 if(h){if(ph==="ready")b=[[S.round?"Repetir la ronda":"¡Empezar!",()=>newRound()]];
  else if(ph==="load"){b=[["Poner otra",()=>newRound(true),1,"otra"]];if(S.hr)b.unshift(["Empezar sin esperar",go,1,"play"])}
  else if(ph==="play"&&!S.solo)b=[["Ver la respuesta",reveal,1,"ojo"]];else if(ph==="play")b=[["No la sé",()=>{const p=P("host");if(p&&!p.fin){T.fin=true;p.ms=S.cfg.secs*1000;p.fin=true}reveal()},1,"ojo"]];
  else if(ph==="reveal"){b=[S.left>0&&(alive().length>1||S.solo)?["Siguiente ronda",()=>newRound()]:[S.solo?"Ver resultado":"Ver quién se va",knock]];if(S.clue!=="img")b.push(["Seguir escuchando",()=>{if(S.cfg.far){S.more=true;pub()}else yt.more()},1,"oir"])}
  else if(ph==="knock")b=[[S.tie?"Ronda de desempate":"Siguiente ronda",()=>newRound()]];
  else if(ph==="end")b=S.solo?[["Otra partida",startGame],["Volver al inicio",leave,1,"casa"]]:[["Otra partida",()=>{S.phase="lobby";S.players=S.players.filter(q=>q.on);S.players.forEach(q=>q.out=0);pub()}]]}
 const k=ph+V.take+b.map(x=>x[0]);c.hidden=!b.length;if(c.dataset.k===k)return;c.dataset.k=k;c.innerHTML=b.map((x,i)=>`<button class="btn${x[2]?" bl sec":""}" data-b="${i}">${ico(x[3]||"play")}${x[0]}</button>`).join("");c.querySelectorAll("[data-b]").forEach(e=>e.onclick=b[+e.dataset.b][1])}

/* ---------- cartelera ---------- */
function album(){const S2=new Set(got),all=CINE.length+SONGS.length,nx=CH.find(c=>c.need>got.length),w=store.get("wins",0);$("albumT").textContent=`Cada título que aciertas se queda aquí. Llevas ${got.length} de ${all}.`+(nx?` Te faltan ${nx.need-got.length} para jugar con ${nx.n}.`:"")+(w?` Partidas ganadas: ${w}.`:"");
 const g=[...DEC.map(d=>[d===1950?"Cine de antes de los 60":"Cine de los "+(d<2000?String(d).slice(2):d),CINE.filter(s=>Math.max(1950,Math.floor(s.y/10)*10)===d)]),["Canciones",SONGS]];
 $("album").innerHTML=g.map(([t,L])=>{const m=L.filter(s=>S2.has(s.t));return`<div><h3><span>${t}</span><span>${m.length} de ${L.length}</span></h3><div class="ba"><i style="width:${100*m.length/L.length}%"></i></div><ul>${m.map(s=>`<li>${esc(s.t)}</li>`).join("")}</ul></div>`}).join("")}
$("bAlbum").onclick=()=>show("album");

/* ---------- ventanas y ajustes ---------- */
document.addEventListener("click",e=>{const q=s=>e.target.closest(s);let b;if(b=q("[data-abre]"))$(b.dataset.abre).showModal();if(b=q("[data-cierra]"))b.closest("dialog").close();if(b=q("[data-ve]"))show(b.dataset.ve);
 if(q("[data-sal]")){if(S?.alone){leave();return}$("outmsg").textContent=role==="host"?"Se para la partida de todos. Podrás volver a tu sala desde el inicio.":"Puedes volver a entrar con el mismo código.";$("dOut").showModal()}
 if(q(".btn,.poster,.palanca button,.rueda,.inte"))son("tap")});
$("outY").onclick=()=>{$("dOut").close();leave()};
for(const[i,k]of[["tSon","son"],["tVib","vib"]]){$(i).setAttribute("aria-pressed",opt[k]);$(i).onclick=()=>{opt[k]=!opt[k];store.set(k,opt[k]);$(i).setAttribute("aria-pressed",opt[k])}}
function leave(){clearTimeout(retry);yt.pause();T.load=T.ready=T.play=T.more=0;if(role==="guest")try{conn?.send({t:"bye"})}catch{}const p=peer;role=null;S=V=null;conn=peer=null;conns.clear();if(p)setTimeout(()=>p.destroy(),300);net("");show("home")}
addEventListener("hashchange",home);home();
