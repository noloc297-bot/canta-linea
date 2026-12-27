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
const PRE="ultimofotograma-v2-",LET="ABCDEFGHJKLMNPQRSTUVWXYZ";
const sec=ms=>(ms/1000).toFixed(1).replace(".",",")+" s";

/* ---------- corregir respuestas ---------- */
const ROM={ii:"2",iii:"3",iv:"4",vi:"6",vii:"7",viii:"8",ix:"9"},nums=s=>s.replace(/\D/g,"");
const plain=s=>String(s).toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/&/g," y ").replace(/['’`´.]/g,"");
const norm=s=>{const a=plain(s).replace(/[^\p{L}\p{N}]+/gu," ").trim().split(" "),b=a.map(w=>ROM[w]||w).filter(w=>!["the","el","la","los","las","a","un","una","y","and"].includes(w));return(b.length?b:a).join("")};
function lev(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]}
// los números tienen que coincidir; erratas: ninguna en nombres muy cortos, 1 en normales, 2 en largos
const near=(a,b)=>a===b||nums(a)===nums(b)&&lev(a,b)<=(b.length<5?0:b.length<12?1:2);
const TITLES=new Set([...SONGS,...SCORES,...CLIPS,...GAMES,...GCLIPS].flatMap(s=>s.alt).concat("Alien").map(norm));
function judge(ans,s){const g=norm(ans||"");if(!g)return false;
 const o=s.alt.flatMap(t=>[t,t.replace(/[([].*?[)\]]/g," "),...[...t.matchAll(/[([](.*?)[)\]]/g)].map(m=>m[1])]).map(norm).filter(x=>x.length>1);
 if(!o.includes(g)&&TITLES.has(g))return false; // ha escrito otra película o canción de la lista
 return o.some(x=>near(g,x)||x.length>=5&&g.includes(x)&&g.length<=x.length*1.6&&nums(g)===nums(x))}

/* ---------- estado ---------- */
// far: jugáis a distancia, la música suena en todos los dispositivos
let role=null,S=null,V=null,me=null,cur=null,peer=null;
const conns=new Map(),DEC=[1950,1960,1970,1980,1990,2000,2010,2020];
const DEF={mode:"cine",clue:"mix",lang:"",secs:25,first:3,next:2,plays:1,far:0,help:1,lv:2,decs:DEC};
let used=store.get("used",[]),bad=new Set();
const pid=(()=>{let p=store.get("pid","");if(!p){p=Math.random().toString(36).slice(2,12);store.set("pid",p)}return p})();
const inDec=s=>S.cfg.decs.includes(Math.max(1950,Math.floor(s.y/10)*10));
const todo=k=>(k==="abs"?ABS:k==="img"?S.cfg.mode==="games"?GCLIPS:CLIPS:k==="music"?S.cfg.mode==="games"?GAMES:SCORES:SONGS.filter(s=>!S.cfg.lang||s.l===S.cfg.lang)).filter(inDec);
// en Subiendo: fácil hasta que cae el primero, normal hasta que cae el segundo y difícil desde ahí
const nivelDe=r=>S.cfg.lv<4?S.cfg.lv:S.solo?(r<4?1:r<8?2:3):r<=S.cfg.first?1:r<=S.cfg.first+S.cfg.next?2:3;
const pool=k=>{const a=todo(k),l=k==="abs"&&(S.cfg.lv<4?S.cfg.lv:S.lv)>1?[1,2,3]:S.cfg.lv<4?NIV[S.cfg.lv].de:S.phase==="lobby"?[1,2,3]:[S.lv],b=a.filter(s=>l.includes(nivel(s)));return b.length?b:a};
const kinds=()=>S.cfg.mode==="abs"?["abs"]:S.cfg.mode==="songs"?["song"]:S.cfg.clue==="mix"?["music","img"]:[S.cfg.clue];

/* ---------- ANFITRIÓN ---------- */
const P=id=>S.players.find(p=>p.id===id),alive=()=>S.players.filter(p=>!p.out);
const rank=L=>[...L].sort((a,b)=>(a.out||1e9)<(b.out||1e9)?1:(a.out||1e9)>(b.out||1e9)?-1:b.pts-a.pts||a.tot-b.tot);
function view(){const rev=["reveal","knock","end"].includes(S.phase),pl=S.phase==="play";
 return{t:"state",code:S.code,phase:S.phase,cfg:{mode:S.cfg.mode,secs:S.cfg.secs,far:+S.cfg.far||0,clue:S.cfg.clue,lv:S.cfg.lv,help:+S.cfg.help&&!(S.cfg.lv===4&&S.lv===3)},lv:S.lv||0,hint:pl&&S.lv===1?pista(cur.t):"",round:S.round,left:S.left,of:S.of,solo:!!S.solo,take:S.take,clue:S.clue,el:pl?Date.now()-S.t0:0,cd:S.phase==="count"?S.cd-Date.now():0,
 vid:S.at!=null&&["load","count","play","reveal"].includes(S.phase)?{id:cur.id,at:S.at}:null,
 item:rev&&cur?{t:cur.t,f:cur.f,by:cur.by,y:cur.y}:null,last:S.last,tie:S.tie,more:!!S.more,
 players:rank(S.players).map(p=>({id:p.id,name:p.name,ch:p.ch||0,run:p.run||0,on:p.on,out:p.out,pts:p.pts,fin:p.fin,snd:p.snd||0,rdy:p.rdy===S.take,ok:rev?p.ok:null,ms:rev?p.ms:null,gain:rev?p.gain:null,ans:rev?p.ans:null}))}}
function pub(){const v=view();for(const c of conns.values())if(c.open)try{c.send(v)}catch{}
 S.when=Date.now();store.set("room",{S,cur});take(v)}
function addPlayer(id,name,ch){ch=CH[ch]?+ch:0;let p=P(id);if(p){p.on=true;p.ch=ch;if(name)p.name=name;return}
 const n=S.players.filter(q=>q.name===name).length;
 S.players.push({id,name:n?name.slice(0,13)+" "+(n+1):name,ch,run:0,was:0,on:true,out:S.phase==="lobby"?0:.5,pts:0,tot:0,ans:"",ms:0,ok:false,gain:0,fin:false,t0:0,rdy:0})}
function onMsg(id,m){const p=P(id);if(!S||!p||!m||typeof m!=="object"||m.take!==S.take)return;
 if(m.t==="rdy"){p.rdy=S.take;if(S.phase==="play"&&!p.t0)p.t0=Date.now();else if(S.phase==="load"){tryGo();if(S.phase==="load")pub()}}
 else if(m.t==="hop"){for(const c of conns.values())if(c.open)try{c.send({t:"hop",id})}catch{}hop(id)}
 else if(m.t==="snd"){if(!p.snd){p.snd=1;pub()}}
 else if(m.t==="bad"&&S.phase==="load")broken();
 else if(m.t==="ans"&&S.phase==="play"&&!p.fin&&!p.out){const lim=S.cfg.secs*1000,e=Date.now()-(p.t0||S.t0);
  p.ans=String(m.v??"").slice(0,80);p.ms=Math.round(Math.min(lim,Math.max(+m.ms||0,e-1500,100)));p.fin=true;pub();tick()}}
function startGame(){if(!S.cfg.plays)S.players=S.players.filter(p=>p.id!=="host");else if(!P("host"))addPlayer("host",myName(),myCh());
 S.players=S.players.filter(p=>p.on);S.players.forEach(p=>Object.assign(p,{out:0,pts:0,tot:0,fin:false,ok:false,snd:0,run:0,was:0}));
 S.solo=S.players.length<2;S.round=0;S.of=S.left=S.solo?10:S.cfg.first;S.titles=[];S.last=null;S.tie=false;cur=null;S.phase="ready";pub();yt.load()}
function pick(){const ks=kinds().map(k=>[k,pool(k).filter(s=>!bad.has(s.id)&&!S.titles.includes(s.t))]).filter(x=>x[1].length);if(!ks.length)return false;
 const[k,a]=ks[rnd(ks.length)];let b=a.filter(s=>!used.includes(s.id));if(!b.length){const ids=new Set(a.map(s=>s.id));used=used.filter(i=>!ids.has(i));b=a}
 cur=b[rnd(b.length)];S.clue=k;used.push(cur.id);store.set("used",used);S.titles.push(cur.t);return true}
let fails=0;
function newRound(again){S.lv=nivelDe(S.round+(again?0:1));if(!pick()){S.titles=[];if(!pick()){note("No queda nada con esos filtros.");return}}
 if(!again){S.round++;S.left--}S.take++;S.phase="load";S.at=null;S.t0=0;S.hr=0;S.last=null;S.tie=false;S.more=false;if(S.clue==="img"){S.at=cur.ok[rnd(cur.ok.length)];yt.pause()}else S.at=cur.st>=0?cur.st:25+rnd(40);
 S.players.forEach(p=>Object.assign(p,{ans:"",ms:0,ok:false,gain:0,fin:false,t0:0}));
 pub()}
function broken(){bad.add(cur.id);if(++fails>7){fails=0;bad.clear();S.round--;S.left++;S.phase="ready";pub();note("YouTube no está dejando cargar las pistas. Revisa la conexión y prueba otra vez.");return}newRound(true)}
// se espera a que el anfitrión tenga la pista y, si hay imagen o jugáis a distancia, también a los demás
const needs=p=>p.id!=="host"&&(S.clue==="img"||!!S.cfg.far);
function tryGo(){if(S.phase!=="load"||!S.hr)return;
 if(Date.now()-S.hr>(S.clue==="img"?8000:25000)||alive().every(p=>!p.on||!needs(p)||p.rdy===S.take))go()}
function go(){if(S.phase!=="load")return;fails=0;S.phase="count";S.cd=Date.now()+2700;pub()} // cuenta atrás
function start(){S.phase="play";S.t0=Date.now();S.players.forEach(p=>p.t0=!needs(p)||p.rdy===S.take?S.t0:0);pub()}
function tick(){if(role!=="host"||!S)return;if(S.phase==="load")return tryGo();if(S.phase==="count"&&Date.now()>=S.cd)return start();if(S.phase!=="play")return;const n=Date.now(),lim=S.cfg.secs*1000;
 if(alive().every(p=>!p.on||p.fin||n>(p.t0||S.t0+9000)+lim+1200)&&(alive().some(p=>p.on)||n>S.t0+lim))reveal()}
const score=(p,ok)=>{const lim=S.cfg.secs*1000;p.pts-=p.gain;p.ok=ok;p.gain=ok?500+Math.round(500*(1-p.ms/lim)):0;p.pts+=p.gain;p.run=ok?p.was+1:0};
function reveal(){if(S.phase!=="play")return;const lim=S.cfg.secs*1000;yt.pause();S.phase="reveal";
 alive().forEach(p=>{if(!p.fin)p.ms=lim;p.was=p.run;p.gain=0;score(p,p.fin&&judge(p.ans,cur));p.tot+=p.ok?p.ms:lim});pub()}
function toggleOk(id){const p=P(id);if(!p||S.phase!=="reveal"||p.out)return;const lim=S.cfg.secs*1000;p.tot-=p.ok?p.ms:lim;score(p,!p.ok);p.tot+=p.ok?p.ms:lim;pub()}
function knock(){yt.pause();const A=rank(alive()),z=A[A.length-1],y=A[A.length-2];
 if(A.length<2||S.solo){S.phase="end";pub();return}
 if(y.pts===z.pts&&y.tot===z.tot){S.tie=true;S.of=S.left=1;S.last=null;S.phase="knock";pub();return}
 z.out=S.round;S.last=z.name;S.of=S.left=S.cfg.next;S.phase=A.length===2?"end":"knock";pub()}

const newCode=()=>[...Array(5)].map(()=>LET[rnd(LET.length)]).join("");
function host(code,old,alone){role="host";me="host";bad.clear();conns.clear();cur=old?.cur||null;
 S=old?.S||{code,phase:"lobby",cfg:{...DEF,...store.get("cfg",{})},players:[],round:0,left:0,take:0,clue:"",at:null,t0:0,titles:[],last:null,tie:false,alone:!!alone};
 if(old){S.cfg={...DEF,...S.cfg};S.players.forEach(p=>p.on=p.id==="host");if(["load","count","play"].includes(S.phase)){S.round--;S.left++;S.phase="ready"}if(S.phase!=="lobby")yt.load()}
 if(S.phase==="lobby"&&S.cfg.plays&&!P("host"))addPlayer("host",myName(),myCh());
 pub();if(!S.alone)openHost(0);else peer=null;awake()}
function openHost(tries){const my=peer=new Peer(PRE+S.code,window.__PEER||{});
 my.on("open",()=>net(""));
 my.on("connection",c=>{let id=null;
  c.on("data",m=>{if(!S||!m)return;c.seen=Date.now();if(m.t==="join"){id=String(m.id||"").slice(0,20);if(!id||id==="host")return;const o=conns.get(id);if(o&&o!==c)o.close();conns.set(id,c);addPlayer(id,String(m.name||"").trim().slice(0,16)||"Jugador",m.ch);pub()}
   else if(m.t==="ping"){try{c.send({t:"pong"})}catch{}}else if(m.t==="bye"&&id){conns.delete(id);drop(id)}else if(id)onMsg(id,m)});
  c.on("close",()=>{if(id&&conns.get(id)===c){conns.delete(id);drop(id)}})});
 my.on("disconnected",()=>{if(peer===my)net("Sin conexión con el servidor de salas. Reintentando…")});
 my.on("error",()=>{if(peer!==my)return;net("No hay conexión con el servidor de salas. Reintentando…");if(!my.open){my.destroy();setTimeout(()=>role==="host"&&peer===my&&openHost(tries+1),4000)}})}
function drop(id){const p=S&&P(id);if(!p)return;p.on=false;if(S.phase==="lobby")S.players=S.players.filter(q=>q!==p);pub();tick()}
setInterval(()=>{if(role!=="host"||!S)return;const n=Date.now();for(const[id,c]of conns)if(n-(c.seen||n)>16000){conns.delete(id);c.close();drop(id)}tick()},150);

/* ---------- YouTube: la música suena en el anfitrión y, a distancia, en todos ---------- */
const yt={p:null,ok:false,job:null,
 load(){if(this.asked)return;this.asked=true;window.onYouTubeIframeAPIReady=()=>{this.p=new YT.Player("ytbox",{width:"100%",height:"100%",playerVars:{controls:0,playsinline:1,rel:0,disablekb:1,fs:0,iv_load_policy:3,origin:location.origin},events:{onReady:()=>{this.ok=true;const j=this.job;if(j)this.run(j)},onError:()=>{if(role==="host"&&S?.phase==="load")broken();else if(role==="guest"&&V?.phase==="load"&&this.job?.k==="far")send({t:"bad",take:V.take})},onStateChange:e=>document.body.classList.toggle("suena",e.data===1)}})};
  const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.onerror=()=>{this.asked=false;note("No se ha podido cargar YouTube. Revisa la conexión.")};document.head.append(s)},
 run(j){this.job=j;this.load();if(!this.ok)return;j.go=Date.now();try{this.p.unMute();this.p.setVolume(j.k==="test"?100:0)}catch{}this.p[j.k==="test"?"cueVideoById":"loadVideoById"]({videoId:j.id,startSeconds:j.at})},
 far(id,at,take){this.run({k:"far",id,at,take})}, // carga, se para y espera a que todos estén listos
 test(){this.run({k:"test",id:"GvQkl7qa6RQ",at:0,take:-1})}, // tocar el disco una vez deja sonar al móvil
 pause(){this.job=null;try{this.p?.pauseVideo?.()}catch{}},
 more(){try{this.p.unMute();this.p.setVolume(100);this.p.playVideo()}catch{}}};
setInterval(()=>{const j=yt.job;if(!j||!yt.ok)return;let st,t;try{st=yt.p.getPlayerState();t=yt.p.getCurrentTime();if(yt.p.getVideoData?.().video_id&&yt.p.getVideoData().video_id!==j.id)return}catch{return}
 if(!j.hint&&st!==1&&T.ready!==j.take&&Date.now()-j.go>(role==="host"?6000:3000)){j.hint=1;V&&draw()}
 if(j.k==="far"){if(st===1&&Math.abs(t-j.at)<6&&T.ready!==j.take){if(V?.phase!=="play")yt.p.pauseVideo();else yt.p.setVolume(100);shown(j.take)}
  else if(V?.phase==="play"&&T.ready===j.take){if(st===0)yt.p.seekTo(j.at);else if((st===2||st===5)&&Date.now()-(j.kick||0)>700){j.kick=Date.now();yt.p.setVolume(100);yt.p.playVideo()}}}
 else if(j.k==="test"&&st===1&&!j.ok){j.ok=1;setTimeout(()=>{if(yt.job===j)yt.pause();T.snd=true;send({t:"snd",take:V?.take});V&&draw()},1200)}},100);

/* ---------- PARTICIPANTE ---------- */
let conn=null,lastRx=0,retry=0,joinCode="",tries=0;
function join(code){role="guest";me=pid;joinCode=code;S=V=null;tries=0;waiting(code);connect();awake()}
function connect(){clearTimeout(retry);conn=null;try{peer?.destroy()}catch{}
 const my=peer=new Peer(window.__PEER||{});net(tries?"Reconectando con la sala…":"Entrando en la sala…");
 const again=(m,ms=2500)=>{if(role!=="guest"||peer!==my)return;tries++;net(m||"Reconectando con la sala…");clearTimeout(retry);retry=setTimeout(connect,ms)};
 my.on("open",()=>{const c=my.connect(PRE+joinCode);
  c.on("open",()=>{conn=c;lastRx=Date.now();c.send({t:"join",id:pid,name:myName(),ch:myCh()})});
  c.on("data",m=>{lastRx=Date.now();if(m?.t==="state"){if(net.on)net("");tries=0;take(m)}else if(m?.t==="hop")hop(m.id)});c.on("close",()=>again())});
 my.on("error",e=>{if(e.type==="peer-unavailable"&&!V&&tries>=1){leave();err("No encuentro la sala "+joinCode+". Comprueba el código y que haya alguien dentro.");return}again(e.type==="peer-unavailable"?"Buscando la sala…":"")});
 retry=setTimeout(()=>{if(!conn)again("Cuesta conectar. Si seguís así, probad con otra wifi o con datos.",500)},12000)}
setInterval(()=>{if(role!=="guest"||!conn)return;if(Date.now()-lastRx>13000){conn=null;tries++;connect();return}try{conn.send({t:"ping"})}catch{}},4000);
document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(role)awake();if(role==="guest"&&conn&&Date.now()-lastRx>7000){tries++;connect()}});
const send=m=>{if(role==="host")onMsg("host",m);else if(conn?.open)conn.send(m)};
