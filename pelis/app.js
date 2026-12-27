"use strict";
/* ---------- listas ---------- */
// t: título, alt: todos los títulos que valen, f: tema, by: música, y: año, st: segundo en el que empieza
const SONGS=DATA.split("\n").map(l=>{const[id,t,a,y,l2]=l.split("|");return{id,t,alt:[t],by:a.split(";"),y:+y,l:l2}});
const film=(id,t,f,by,y,st)=>({id,t:t.split(";")[0],alt:t.split(";"),f,by:by.split(";"),y:+y,st:+st});
const SCORES=[...MOREDATA.split("\n").map(l=>film(...l.split("|"))),
 ...SCOREDATA.split("\n").map(l=>{const[id,t,f,,by,y,st]=l.split("|");return film(id,t,f,by,y,st)}),
 ...FILMDATA.split("\n").map(l=>{const[id,t,f,,by,y]=l.split("|");return film(id,t,f,by,y,FILMSTART[id])}).filter(s=>s.st>=0)];
const CLIPS=CLIPDATA.split("\n").map(l=>{const[id,t,y,no]=l.split("|");return{id,t:t.split(";")[0],alt:t.split(";"),y:+y,ok:[1,2,3].filter(k=>!(no||"").includes(k))}});

/* ---------- utilidades ---------- */
const $=i=>document.getElementById(i);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rnd=n=>Math.floor(Math.random()*n),pc=()=>performance.now();
const store={get(k,d){try{return JSON.parse(localStorage.getItem("uf."+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("uf."+k,JSON.stringify(v))}catch{}}};
const PRE="ultimofotograma-v1-",LET="ABCDEFGHJKLMNPQRSTUVWXYZ";
const sec=ms=>(ms/1000).toFixed(1).replace(".",",")+" s";

/* ---------- corregir respuestas ---------- */
const ROM={ii:"2",iii:"3",iv:"4",vi:"6",vii:"7",viii:"8",ix:"9"},nums=s=>s.replace(/\D/g,"");
const plain=s=>String(s).toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/&/g," y ").replace(/['’`´.]/g,"");
const norm=s=>{const a=plain(s).replace(/[^\p{L}\p{N}]+/gu," ").trim().split(" "),b=a.map(w=>ROM[w]||w).filter(w=>!["the","el","la","los","las","a","un","una","y","and"].includes(w));return(b.length?b:a).join("")};
function lev(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]}
// los números tienen que coincidir; erratas: ninguna en nombres muy cortos, 1 en normales, 2 en largos
const near=(a,b)=>a===b||nums(a)===nums(b)&&lev(a,b)<=(b.length<5?0:b.length<12?1:2);
const TITLES=new Set([...SONGS,...SCORES,...CLIPS].flatMap(s=>s.alt).concat("Alien").map(norm));
function judge(ans,s){const g=norm(ans||"");if(!g)return false;
 const o=s.alt.flatMap(t=>[t,t.replace(/[([].*?[)\]]/g," "),...[...t.matchAll(/[([](.*?)[)\]]/g)].map(m=>m[1])]).map(norm).filter(x=>x.length>1);
 if(!o.includes(g)&&TITLES.has(g))return false; // ha escrito otra película o canción de la lista
 return o.some(x=>near(g,x)||x.length>=5&&g.includes(x)&&g.length<=x.length*1.6&&nums(g)===nums(x))}

/* ---------- estado ---------- */
// far: jugáis a distancia, la música suena en todos los dispositivos
let role=null,S=null,V=null,me=null,cur=null,peer=null;
const conns=new Map(),DEC=[1950,1960,1970,1980,1990,2000,2010,2020];
const DEF={mode:"cine",clue:"mix",lang:"",secs:25,first:3,next:2,plays:1,far:0,decs:DEC};
let used=store.get("used",[]),bad=new Set();
const pid=(()=>{let p=store.get("pid","");if(!p){p=Math.random().toString(36).slice(2,12);store.set("pid",p)}return p})();
const inDec=s=>S.cfg.decs.includes(Math.max(1950,Math.floor(s.y/10)*10));
const pool=k=>(k==="img"?CLIPS:k==="music"?SCORES:SONGS.filter(s=>!S.cfg.lang||s.l===S.cfg.lang)).filter(inDec);
const kinds=()=>S.cfg.mode==="songs"?["song"]:S.cfg.clue==="mix"?["music","img"]:[S.cfg.clue];

/* ---------- ANFITRIÓN ---------- */
const P=id=>S.players.find(p=>p.id===id),alive=()=>S.players.filter(p=>!p.out);
const rank=L=>[...L].sort((a,b)=>(a.out||1e9)<(b.out||1e9)?1:(a.out||1e9)>(b.out||1e9)?-1:b.pts-a.pts||a.tot-b.tot);
function view(){const rev=["reveal","knock","end"].includes(S.phase),pl=S.phase==="play";
 return{t:"state",code:S.code,phase:S.phase,cfg:{mode:S.cfg.mode,secs:S.cfg.secs,far:+S.cfg.far||0,img:S.cfg.mode==="cine"&&S.cfg.clue!=="music"},round:S.round,left:S.left,take:S.take,clue:S.clue,el:pl?Date.now()-S.t0:0,
 vid:(S.clue==="img"||S.cfg.far)&&S.at!=null&&["load","play","reveal"].includes(S.phase)?{id:cur.id,at:S.at}:null,
 item:rev&&cur?{t:cur.t,f:cur.f,by:cur.by,y:cur.y}:null,last:S.last,tie:S.tie,more:!!S.more,
 players:rank(S.players).map(p=>({id:p.id,name:p.name,on:p.on,out:p.out,pts:p.pts,fin:p.fin,snd:p.snd||0,rdy:p.rdy===S.take,ok:rev?p.ok:null,ms:rev?p.ms:null,gain:rev?p.gain:null,ans:rev?p.ans:null}))}}
function pub(){const v=view();for(const c of conns.values())if(c.open)try{c.send(v)}catch{}
 S.when=Date.now();store.set("room",{S,cur});take(v)}
function addPlayer(id,name){let p=P(id);if(p){p.on=true;if(name)p.name=name;return}
 const n=S.players.filter(q=>q.name===name).length;
 S.players.push({id,name:n?name.slice(0,13)+" "+(n+1):name,on:true,out:S.phase==="lobby"?0:.5,pts:0,tot:0,ans:"",ms:0,ok:false,gain:0,fin:false,t0:0,rdy:0})}
function onMsg(id,m){const p=P(id);if(!S||!p||!m||typeof m!=="object"||m.take!==S.take)return;
 if(m.t==="rdy"){p.rdy=S.take;if(S.phase==="play"&&!p.t0)p.t0=Date.now();else if(S.phase==="load"){tryGo();if(S.phase==="load")pub()}}
 else if(m.t==="snd"){if(!p.snd){p.snd=1;pub()}}
 else if(m.t==="bad"&&S.phase==="load")broken();
 else if(m.t==="ans"&&S.phase==="play"&&!p.fin&&!p.out){const lim=S.cfg.secs*1000,e=Date.now()-(p.t0||S.t0);
  p.ans=String(m.v??"").slice(0,80);p.ms=Math.round(Math.min(lim,Math.max(+m.ms||0,e-1500,100)));p.fin=true;pub();tick()}}
function startGame(){if(!S.cfg.plays)S.players=S.players.filter(p=>p.id!=="host");else if(!P("host"))addPlayer("host",store.get("name","")||"Anfitrión");
 S.players=S.players.filter(p=>p.on);S.players.forEach(p=>Object.assign(p,{out:0,pts:0,tot:0,fin:false,ok:false,snd:0}));
 S.solo=S.players.length<2;S.round=0;S.left=S.cfg.first;S.titles=[];S.last=null;S.tie=false;cur=null;S.phase="ready";pub();yt.load()}
function pick(){const ks=kinds().map(k=>[k,pool(k).filter(s=>!bad.has(s.id)&&!S.titles.includes(s.t))]).filter(x=>x[1].length);if(!ks.length)return false;
 const[k,a]=ks[rnd(ks.length)];let b=a.filter(s=>!used.includes(s.id));if(!b.length){const ids=new Set(a.map(s=>s.id));used=used.filter(i=>!ids.has(i));b=a}
 cur=b[rnd(b.length)];S.clue=k;used.push(cur.id);store.set("used",used);S.titles.push(cur.t);return true}
let fails=0;
function newRound(again){if(!pick()){S.titles=[];if(!pick()){note("No queda nada con esos filtros.");return}}
 if(!again){S.round++;S.left--}S.take++;S.phase="load";S.at=null;S.t0=0;S.hr=0;S.last=null;S.tie=false;S.more=false;if(S.clue==="img"){S.at=cur.ok[rnd(cur.ok.length)];yt.pause()}else S.at=cur.st>=0?cur.st:25+rnd(40);
 S.players.forEach(p=>Object.assign(p,{ans:"",ms:0,ok:false,gain:0,fin:false,t0:0}));
 pub();if(S.clue!=="img"&&!S.cfg.far)yt.music(cur.id,S.at,S.take)}
function broken(){bad.add(cur.id);if(++fails>7){fails=0;bad.clear();S.round--;S.left++;S.phase="ready";pub();note("YouTube no está dejando cargar las pistas. Revisa la conexión y prueba otra vez.");return}newRound(true)}
// hay que esperar a que todos tengan la pista cargada: imagen siempre, música solo a distancia
const waits=()=>S.clue==="img"||!!S.cfg.far;
function tryGo(){if(S.phase!=="load"||!waits()||!S.hr)return;
 if(Date.now()-S.hr>(S.clue==="img"?8000:25000)||alive().every(p=>!p.on||p.id==="host"||p.rdy===S.take))go()}
function go(){if(S.phase!=="load")return;fails=0;S.phase="play";S.t0=Date.now();S.players.forEach(p=>p.t0=!waits()||p.id==="host"||p.rdy===S.take?S.t0:0);pub()}
function tick(){if(role!=="host"||!S)return;if(S.phase==="load")return tryGo();if(S.phase!=="play")return;const n=Date.now(),lim=S.cfg.secs*1000;
 if(alive().every(p=>!p.on||p.fin||n>(p.t0||S.t0+9000)+lim+1200)&&(alive().some(p=>p.on)||n>S.t0+lim))reveal()}
const score=(p,ok)=>{const lim=S.cfg.secs*1000;p.pts-=p.gain;p.ok=ok;p.gain=ok?500+Math.round(500*(1-p.ms/lim)):0;p.pts+=p.gain};
function reveal(){if(S.phase!=="play")return;const lim=S.cfg.secs*1000;yt.pause();S.phase="reveal";
 alive().forEach(p=>{if(!p.fin)p.ms=lim;score(p,p.fin&&judge(p.ans,cur));p.tot+=p.ok?p.ms:lim});pub()}
function toggleOk(id){const p=P(id);if(!p||S.phase!=="reveal"||p.out)return;const lim=S.cfg.secs*1000;p.tot-=p.ok?p.ms:lim;score(p,!p.ok);p.tot+=p.ok?p.ms:lim;pub()}
function knock(){yt.pause();const A=rank(alive()),z=A[A.length-1],y=A[A.length-2];
 if(A.length<2||S.solo){S.phase="end";pub();return}
 if(y.pts===z.pts&&y.tot===z.tot){S.tie=true;S.left=1;S.last=null;S.phase="knock";pub();return}
 z.out=S.round;S.last=z.name;S.left=S.cfg.next;S.phase=A.length===2?"end":"knock";pub()}

const newCode=()=>[...Array(5)].map(()=>LET[rnd(LET.length)]).join("");
function host(code,old){role="host";me="host";bad.clear();conns.clear();cur=old?.cur||null;
 S=old?.S||{code,phase:"lobby",cfg:{...DEF,...store.get("cfg",{})},players:[],round:0,left:0,take:0,clue:"",at:null,t0:0,titles:[],last:null,tie:false};
 if(old){S.players.forEach(p=>p.on=p.id==="host");if(S.phase==="load"||S.phase==="play"){S.round--;S.left++;S.phase="ready"}if(S.phase!=="lobby")yt.load()}
 if(S.phase==="lobby"&&S.cfg.plays&&!P("host"))addPlayer("host",store.get("name","")||"Anfitrión");
 pub();openHost(0);awake()}
function openHost(tries){const my=peer=new Peer(PRE+S.code,window.__PEER||{});
 my.on("open",()=>net(""));
 my.on("connection",c=>{let id=null;
  c.on("data",m=>{if(!S||!m)return;c.seen=Date.now();if(m.t==="join"){id=String(m.id||"").slice(0,20);if(!id||id==="host")return;const o=conns.get(id);if(o&&o!==c)o.close();conns.set(id,c);addPlayer(id,String(m.name||"").trim().slice(0,16)||"Jugador");pub()}
   else if(m.t==="ping"){try{c.send({t:"pong"})}catch{}}else if(m.t==="bye"&&id){conns.delete(id);drop(id)}else if(id)onMsg(id,m)});
  c.on("close",()=>{if(id&&conns.get(id)===c){conns.delete(id);drop(id)}})});
 my.on("disconnected",()=>{if(peer===my)net("Sin conexión con el servidor de salas. Reintentando…")});
 my.on("error",()=>{if(peer!==my)return;net("No hay conexión con el servidor de salas. Reintentando…");if(!my.open){my.destroy();setTimeout(()=>role==="host"&&peer===my&&openHost(tries+1),4000)}})}
function drop(id){const p=S&&P(id);if(!p)return;p.on=false;if(S.phase==="lobby")S.players=S.players.filter(q=>q!==p);pub();tick()}
setInterval(()=>{if(role!=="host"||!S)return;const n=Date.now();for(const[id,c]of conns)if(n-(c.seen||n)>16000){conns.delete(id);c.close();drop(id)}tick()},300);

/* ---------- YouTube: la música suena en el anfitrión y, a distancia, en todos ---------- */
const yt={p:null,ok:false,job:null,
 load(){if(this.asked)return;this.asked=true;window.onYouTubeIframeAPIReady=()=>{this.p=new YT.Player("ytbox",{width:"100%",height:"100%",playerVars:{controls:0,playsinline:1,rel:0,disablekb:1,fs:0,iv_load_policy:3,origin:location.origin},events:{onReady:()=>{this.ok=true;const j=this.job;if(j)this.run(j)},onError:()=>{if(role==="host"&&S?.phase==="load")broken();else if(role==="guest"&&V?.phase==="load"&&this.job?.k==="far")send({t:"bad",take:V.take})},onStateChange:e=>$("vinyl").classList.toggle("spin",e.data===1)}})};
  const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.onerror=()=>{this.asked=false;note("No se ha podido cargar YouTube. Revisa la conexión.")};document.head.append(s)},
 run(j){this.job=j;this.load();if(!this.ok)return;j.go=Date.now();try{this.p.unMute();this.p.setVolume(100)}catch{}this.p[j.k==="test"?"cueVideoById":"loadVideoById"]({videoId:j.id,startSeconds:j.at})},
 music(id,at,take){this.run({k:"music",id,at,take})},
 far(id,at,take){this.run({k:"far",id,at,take})}, // carga, se para y espera a que todos estén listos
 test(){this.run({k:"test",id:"GvQkl7qa6RQ",at:0,take:-1})}, // tocar el disco una vez deja sonar al móvil
 pause(){this.job=null;try{this.p?.pauseVideo?.()}catch{}},
 more(){try{this.p.unMute();this.p.playVideo()}catch{}}};
setInterval(()=>{const j=yt.job;if(!j||!yt.ok)return;let st,t;try{st=yt.p.getPlayerState();t=yt.p.getCurrentTime();if(yt.p.getVideoData?.().video_id&&yt.p.getVideoData().video_id!==j.id)return}catch{return}
 if(!j.hint&&st!==1&&T.ready!==j.take&&Date.now()-j.go>(j.k==="far"?3000:6000)){j.hint=1;V&&render()}
 if(j.k==="music"){if(st===1&&S?.phase==="load"&&j.take===S.take&&Math.abs(t-j.at)<6)go();else if(st===0&&S?.phase==="play")yt.p.seekTo(j.at)}
 else if(j.k==="far"){if(st===1&&Math.abs(t-j.at)<6&&T.ready!==j.take){if(V?.phase==="load")yt.p.pauseVideo();shown(j.take)}
  else if(V?.phase==="play"&&T.ready===j.take){if(st===0)yt.p.seekTo(j.at);else if((st===2||st===5)&&Date.now()-(j.kick||0)>700){j.kick=Date.now();yt.p.playVideo()}}}
 else if(j.k==="test"&&st===1&&!j.ok){j.ok=1;setTimeout(()=>{if(yt.job===j)yt.pause();T.snd=true;send({t:"snd",take:V?.take});V&&render()},1200)}},100);

/* ---------- mi pantalla ---------- */
const T={load:0,ready:0,play:0,t0:0,fin:false,snd:false,more:0};
const smooth=()=>document.body.classList.contains("car")?"auto":"smooth";
// la imagen se carga tapada; si no existe en grande, YouTube devuelve una miniatura gris de 120 px
function photo(id,n,k,q="maxres",again=0){const m=new Image,next=()=>{if(T.load!==k)return;if(q==="maxres")photo(id,n,k,"hq");else if(again<4)setTimeout(()=>photo(id,n,k,"hq",again+1),900);else if(role==="host"&&S.phase==="load")broken()};
 m.onload=()=>{if(T.load!==k)return;if(m.naturalWidth<200)return next();$("pic").src=m.src;$("pic").hidden=false;shown(k)};m.onerror=next;m.src=`https://i.ytimg.com/vi/${id}/${q}${n}.jpg`}
function shown(k){if(!V||V.take!==k||T.ready===k)return;T.ready=k;if(role==="host"&&S.phase==="load")S.hr=Date.now();
 if(V.phase==="play"&&T.play===k&&!T.t0)T.t0=pc();send({t:"rdy",take:k});if(role==="host")tick();render()}
function take(v){const pv=V;V=v;if($("room").hidden)show("room");$("code").textContent=v.code;
 const lob=v.phase==="lobby";$("lobby").hidden=!lob;$("game").hidden=lob;if(lob){renderLobby();return}
 if(v.vid&&T.load!==v.take&&v.phase!=="reveal"){T.load=v.take;v.clue==="img"?(yt.pause(),photo(v.vid.id,v.vid.at,v.take)):yt.far(v.vid.id,v.vid.at,v.take)}
 if(v.cfg.far){yt.load();if(v.phase==="ready"&&!T.snd&&yt.job?.k!=="test")yt.test();
  if(v.phase==="reveal"&&v.more&&T.more!==v.take){T.more=v.take;yt.more()}else if(role!=="host"&&pv?.phase!==v.phase&&["reveal","knock","end"].includes(v.phase))yt.pause()}
 if(v.phase==="play"&&T.play!==v.take){T.play=v.take;T.fin=false;$("aIn").value="";T.t0=v.clue!=="img"&&!v.cfg.far||T.ready===v.take?pc()-(v.el>1500?v.el:0):0;setTimeout(()=>{if(!$("answer").hidden&&!document.body.classList.contains("car"))$("aIn").focus({preventScroll:true})},60)}
 if(pv?.phase!==v.phase&&["load","reveal","knock","end"].includes(v.phase))scrollTo({top:0,behavior:smooth()});
 render();window.car?.say(pv,v)}
function submit(auto){if(!V||V.phase!=="play"||T.fin||!T.t0)return;const v=$("aIn").value.trim();if(!v&&!auto)return;T.fin=true;send({t:"ans",take:V.take,v,ms:Math.round(pc()-T.t0)});$("aIn").blur();render()}
setInterval(()=>{if(!V||V.phase!=="play")return;const lim=V.cfg.secs*1000,k=T.t0?Math.max(0,1-(pc()-T.t0)/lim):1;$("bar").firstElementChild.style.transform=`scaleX(${document.body.classList.contains("car")?Math.ceil(k*5)/5:k})`;if(T.t0&&k===0)submit(true)},100);

function render(){if(!V||V.phase==="lobby")return;const h=role==="host",v=V,ph=v.phase,p=v.players.find(q=>q.id===me),inn=p&&!p.out,A=v.players.filter(q=>!q.out),img=v.clue==="img",rev=ph==="reveal",far=!!v.cfg.far&&!img,test=ph==="ready"&&!!v.cfg.far&&!T.snd;
 $("where").textContent=ph==="end"?"":(v.round?"Ronda "+v.round+". ":"")+(S?.solo?"":rev&&!v.left?"Toca eliminación.":["ready","knock"].includes(ph)||v.left?`${v.left===1?"Queda 1 ronda":"Quedan "+v.left+" rondas"} para la eliminación.`:"Al acabar esta ronda, el último se va fuera.");
 $("stage").hidden=ph==="end";$("final").hidden=ph!=="end";
 const see=img&&(ph==="play"||rev)&&T.ready===v.take;
 $("deck").hidden=!(test||ph==="load"||ph==="play"||rev&&(see||(h||far)&&!img));$("cover").hidden=see||rev&&(h||far)&&!img;$("disc").style.display=img&&!test?"none":"";$("pic").hidden=!see;
 if(!h&&!v.cfg.far)$("vinyl").classList.toggle("spin",ph==="play"&&!img);
 $("covmsg").textContent=img&&!see&&!test?"Preparando la imagen…":"";const tap=far&&yt.job?.k==="far"&&yt.job.hint&&T.ready!==v.take&&(ph==="load"||ph==="play");$("cover").style.gridTemplateRows=img?"1fr":"";
 $("song").hidden=!rev;if(v.item)$("song").innerHTML=`<p class="big">${esc(v.item.t)}</p><p>${v.item.f?esc(v.item.f)+", de ":""}${v.item.by?esc(v.item.by.join(", "))+". ":""}${+v.item.y}</p>`;
 let m="";const what=v.cfg.mode==="songs"?"¿Cómo se llama la canción?":"¿Qué película es?";
 if(test)m="Toca el disco para activar el sonido";else if(ph==="ready")m=h?"":"El anfitrión va a empezar";else if(tap)m="Si no suena en un momento, toca el disco";else if(ph==="load")m=T.ready===v.take&&(img||far)?"Listo. Esperando a los demás…":"Preparados…";
 else if(ph==="play")m=!p||p.out?"Estás fuera. Mira cómo siguen los demás.":T.fin?"Respuesta enviada":what;
 else if(rev)m=inn?(p.ok?"¡Acierto! +"+p.gain:"Esta vez no"):"";
 else if(ph==="knock")m=v.tie?"Empate en el último puesto. Una ronda más para desempatar.":esc(v.last)+" se va fuera";
 $("msg").innerHTML=m;$("msg").hidden=!m;$("bar").hidden=!(ph==="play"&&inn);
 const act=ph==="play"&&inn&&!T.fin&&(!img&&!far||T.ready===v.take);$("answer").hidden=!act;$("aIn").placeholder=v.cfg.mode==="songs"?"Título de la canción":"Película";$("aIn").setAttribute("aria-label",what);lock();
 if(ph==="end")$("final").innerHTML=S?.solo||v.players.length<2?`<p class="big">${v.players[0]?.pts||0} puntos</p><p>Partida de práctica terminada.</p>`:`<p style="font-size:20px">Gana la partida</p><p class="big">${esc(A[0]?.name||"")}</p><p>${v.last?esc(v.last)+" se queda en segundo puesto. ":""}${v.round} rondas.</p>`;
 if(ph==="end"&&h){const b=document.createElement("button");b.className="btn";b.style.marginTop="16px";b.textContent="Jugar otra vez";b.onclick=()=>{S.phase="lobby";S.players=S.players.filter(q=>q.on);S.players.forEach(q=>q.out=0);pub()};$("final").append(b)}
 // esta ronda: por orden de rapidez
 $("roundCard").hidden=!rev;if(rev)$("rlist").innerHTML=v.players.filter(q=>!q.out).sort((a,b)=>b.ok-a.ok||a.ms-b.ms).map((q,i)=>`<div class="pl"><span class="pos">${q.ok?i+1:"–"}</span><div class="who"><b>${esc(q.name)}${q.id===me?" (tú)":""}</b><p class="sub">${q.ok?sec(q.ms)+", +"+q.gain:q.ans?"Dijo: "+esc(q.ans):"Sin respuesta"}</p></div>${h?`<button class="v ${q.ok?"y":"n"}" data-ok="${esc(q.id)}" aria-label="Cambiar el resultado de ${esc(q.name)}">${q.ok?"Bien":"Mal"}</button>`:`<span class="v ${q.ok?"y":"n"}">${q.ok?"Bien":"Mal"}</span>`}</div>`).join("")+(h?`<p class="note">Si la corrección falla, toca Bien o Mal para cambiarla.</p>`:"");
 $("all").innerHTML=v.players.map((q,i)=>{const s=q.out?(q.out===.5?"Entró con la partida empezada":"Fuera en la ronda "+q.out):!q.on?"Desconectado":ph==="play"?(q.fin?"Ha respondido":"Pensando…"):ph==="load"&&(img||far)?(q.rdy?"Listo":"Cargando…"):ph==="ready"&&v.cfg.far?(q.snd?"Con sonido":"Sin activar el sonido"):A.length>1&&i===A.length-1&&v.round&&ph!=="end"?"En peligro":"";
  return`<div class="pl${q.out?" out":s==="En peligro"?" risk":""}"><span class="pos">${i+1}</span><div class="who"><b>${esc(q.name)}${q.id===me?" (tú)":""}</b><p class="sub">${s}</p></div><span class="pts">${q.pts}</span></div>`}).join("");
 window.car?.draw();ctl()}
function lock(){$("aOk").disabled=!$("aIn").value.trim()}
function ctl(){const c=$("ctl");if(role!=="host"){c.hidden=true;return}const ph=V.phase;let b=[];
 if(ph==="ready")b=[[S.round?"Repetir la ronda":"Empezar la primera ronda",()=>newRound()]];
 else if(ph==="load"){b=[["Poner otra",()=>newRound(true),1]];if(waits()&&S.hr)b.unshift(["Empezar sin esperar más",go,1])}
 else if(ph==="play")b=[["Ver respuesta",reveal,1],["Poner otra",()=>newRound(true),1]];
 else if(ph==="reveal"){b=[S.left>0&&(alive().length>1||S.solo)?["Siguiente ronda",()=>newRound()]:[S.solo?"Terminar":"Ver quién se va",knock]];if(S.clue!=="img")b.push(["Seguir escuchando",()=>{if(S.cfg.far){S.more=true;pub()}else yt.more()},1])}
 else if(ph==="knock")b=[[S.tie?"Ronda de desempate":"Siguiente ronda",()=>newRound()]];
 c.hidden=!b.length;c.innerHTML=(ph==="load"&&yt.job?.k==="music"&&yt.job.hint?"<p>Puede que esté saltando un anuncio. Si no suena, toca el vinilo.</p>":"")+b.map((x,i)=>`<button class="btn${x[2]?" alt":""}" data-b="${i}">${x[0]}</button>`).join("");
 c.querySelectorAll("[data-b]").forEach(e=>e.onclick=b[+e.dataset.b][1])}

/* ---------- PARTICIPANTE ---------- */
let conn=null,lastRx=0,retry=0,joinCode="",tries=0;
function join(code){role="guest";me=pid;joinCode=code;S=V=null;tries=0;show("room");$("code").textContent=code;$("lobby").hidden=false;$("game").hidden=true;renderLobby();connect();awake()}
function connect(){clearTimeout(retry);conn=null;try{peer?.destroy()}catch{}
 const my=peer=new Peer(window.__PEER||{});net(tries?"Reconectando con la sala…":"Entrando en la sala…");
 const again=(m,ms=2500)=>{if(role!=="guest"||peer!==my)return;tries++;net(m||"Reconectando con la sala…");clearTimeout(retry);retry=setTimeout(connect,ms)};
 my.on("open",()=>{const c=my.connect(PRE+joinCode);
  c.on("open",()=>{conn=c;lastRx=Date.now();c.send({t:"join",id:pid,name:store.get("name","")})});
  c.on("data",m=>{lastRx=Date.now();if(m?.t==="state"){if(net.on)net("");tries=0;take(m)}});c.on("close",()=>again())});
 my.on("error",e=>{if(e.type==="peer-unavailable"&&!V&&tries>=1){leave();err("No encuentro la sala "+joinCode+". Comprueba el código y que el anfitrión la tenga abierta.");return}again(e.type==="peer-unavailable"?"Buscando la sala…":"")});
 retry=setTimeout(()=>{if(!conn)again("Cuesta conectar. Si seguís así, probad con otra wifi o con datos.",500)},12000)}
setInterval(()=>{if(role!=="guest"||!conn)return;if(Date.now()-lastRx>13000){conn=null;tries++;connect();return}try{conn.send({t:"ping"})}catch{}},4000);
document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(role)awake();if(role==="guest"&&conn&&Date.now()-lastRx>7000){tries++;connect()}});
const send=m=>{if(role==="host")onMsg("host",m);else if(conn?.open)conn.send(m)};

/* ---------- sala ---------- */
async function awake(){try{await navigator.wakeLock.request("screen")}catch{}}
function net(m){net.on=!!m;$("net").hidden=!m;$("net").textContent=m}
let noteT=0;function note(m){net(m);clearTimeout(noteT);noteT=setTimeout(()=>net(""),9000)}
function err(m){$("homeErr").hidden=!m;$("homeErr").textContent=m||""}
function show(s){$("home").hidden=s!=="home";$("room").hidden=s!=="room"}
function leave(){clearTimeout(retry);yt.pause();T.load=T.ready=T.play=T.more=0;if(role==="guest")try{conn?.send({t:"bye"})}catch{}const p=peer;role=null;S=V=null;conn=peer=null;conns.clear();setTimeout(()=>p?.destroy(),300);net("");show("home");resumeBtn()}
const link=c=>location.href.split("#")[0]+"#"+c;
function qrHTML(code){const q=qrcode(0,"M");q.addData(link(code));q.make();return`<div id="qr">${q.createSvgTag({cellSize:4,margin:0,scalable:true})}</div><p class="big codebig">${code}</p><button class="btn soft share">Compartir enlace</button>`}
document.addEventListener("click",async e=>{const b=e.target.closest(".share");if(!b)return;const u=link(V.code);try{if(navigator.share){await navigator.share({title:"Último Fotograma",text:"Únete a mi sala "+V.code,url:u});return}}catch(x){if(x.name==="AbortError")return}try{await navigator.clipboard.writeText(u);b.textContent="Enlace copiado"}catch{b.textContent=u}});
const RULES=`<h2>Cómo se juega</h2><p>Suena una banda sonora o aparece un fotograma. Escribe el título antes que los demás.</p><p>Solo tienes un intento por ronda. Si aciertas ganas entre 500 y 1000 puntos: cuanto antes, más.</p><p>Los puntos se van sumando. Cada pocas rondas, quien vaya último se va fuera. Gana quien quede al final.</p>`;
function renderLobby(){const h=role==="host",pl=V?.players||[],k=h?S.code:"-";
 if($("qrcard").dataset.c!==k){$("qrcard").dataset.c=k;$("qrcard").innerHTML=h?`<h2>Escanead para entrar</h2>`+qrHTML(S.code):RULES}
 $("people").innerHTML=pl.map(p=>`<li class="${p.on?"":"off"}">${esc(p.name)}</li>`).join("");
 $("waitmsg").textContent=h?(pl.length?"":"Aún no hay nadie."):(V?"Ya estás dentro. Espera a que el anfitrión empiece.":"");
 $("cfg").hidden=!h;if(!h)return;if($("farnote"))$("farnote").textContent=S.cfg.far?"La música suena a la vez en todos los dispositivos. Al empezar, cada uno toca el disco una vez para activar el sonido. Si estáis en una llamada, mejor con auriculares.":"La música suena solo en este dispositivo: sube el volumen. Las imágenes salen en todos.";
 document.querySelectorAll("#cfg .chips[data-k] button").forEach(b=>b.setAttribute("aria-pressed",String(S.cfg[b.parentNode.dataset.k])===b.dataset.v));
 document.querySelectorAll("#cfg [data-if]").forEach(f=>f.hidden=f.dataset.if!==S.cfg.mode);
 $("decs").innerHTML=DEC.map(d=>`<button data-d="${d}" aria-pressed="${S.cfg.decs.includes(d)}">${d===1950?"Antes de los 60":String(d).slice(2)+"s"}</button>`).join("");
 const c=kinds().map(k=>[k,pool(k).length]);$("count").textContent=c.map(([k,n])=>n+{music:" bandas sonoras",img:" películas con fotogramas",song:" canciones"}[k]).join(" y ")+" en juego.";
 $("bStart").disabled=!c.some(x=>x[1])||!(S.cfg.plays||pl.some(p=>p.id!=="host"))}

/* ---------- eventos ---------- */
const nameOk=()=>{const n=$("name").value.trim();if(!n){err("Escribe tu nombre para jugar.");$("name").focus();return false}store.set("name",n);err("");return true};
$("name").value=store.get("name","");
$("bHost").onclick=()=>{if(nameOk())host(newCode())};
$("bJoin").onclick=()=>{const c=$("join").value.trim().toUpperCase();if(!/^[A-Z]{5}$/.test(c)){err("El código tiene 5 letras.");$("join").focus();return}if(nameOk())join(c)};
$("join").onkeydown=e=>{if(e.key==="Enter")$("bJoin").click()};
$("aIn").oninput=lock;$("aIn").onkeydown=e=>{if(e.key==="Enter")submit()};$("aOk").onclick=()=>submit();
function fromHash(){const c=location.hash.slice(1).toUpperCase();if(/^[A-Z]{5}$/.test(c)&&!role)$("join").value=c}
function resumeBtn(){const o=store.get("room",null),b=$("bResume");b.hidden=!(o?.S&&Date.now()-o.S.when<6*36e5);if(!b.hidden){b.textContent="Volver a mi sala "+o.S.code;b.onclick=()=>host(o.S.code,o)}}
$("bInv").onclick=()=>{if(!V)return;$("dlgqr").innerHTML="<h2>Únete a la sala</h2>"+qrHTML(V.code);$("dlg").showModal()};$("dlgx").onclick=()=>$("dlg").close();
$("bExit").onclick=()=>{$("outmsg").textContent=role==="host"?"La partida se para para todos. Podrás volver a tu sala desde el inicio.":"Puedes volver a entrar con el mismo código.";$("dlgOut").showModal()};
$("outY").onclick=()=>{$("dlgOut").close();leave()};$("outN").onclick=()=>$("dlgOut").close();
$("cfg").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||role!=="host")return;const k=b.parentNode.dataset.k;
 if(k){const v=b.dataset.v;S.cfg[k]=["mode","clue","lang"].includes(k)?v:+v;if(k==="plays"){if(+v)addPlayer("host",store.get("name","")||"Anfitrión");else S.players=S.players.filter(p=>p.id!=="host")}}
 else if(b.dataset.d){const d=+b.dataset.d,a=S.cfg.decs;S.cfg.decs=a.includes(d)?a.filter(x=>x!==d):[...a,d].sort()}else return;store.set("cfg",S.cfg);pub()});
$("bStart").onclick=startGame;
$("rlist").addEventListener("click",e=>{const b=e.target.closest("[data-ok]");if(b&&role==="host")toggleOk(b.dataset.ok)});
addEventListener("hashchange",fromHash);fromHash();resumeBtn();
