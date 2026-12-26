"use strict";
// Una canción por línea: id de YouTube | título | autores separados por ; | año de primera publicación | idioma
const SONGS=DATA.split("\n").map(l=>{const[id,t,a,y,l2]=l.split("|");return{id,t,a:a.split(";"),y:+y,l:l2}});
// t: título de la peli, alt: otros nombres, f: canción, dir: dirección, a: todos los nombres que valen como autor
const parse=(data,k)=>data.split("\n").map(l=>{const[id,t,f,d,a,y,st]=l.split("|"),T=t.split(";"),D=d.split(";"),A=a.split(";");return{id,k,t:T[0],alt:T,f,dir:D,by:A,a:[...D,...A],y:+y,st:st?+st:FILMSTART[id]}});
const FILMS=[...parse(FILMDATA,"film"),...parse(SCOREDATA,"film")],GAMES=parse(GAMEDATA,"game"),SCORES=FILMS.filter(s=>s.st!=null);
const LISTS={film:FILMS,score:SCORES,game:GAMES},kind=()=>({film:"film",score:"film",game:"game"})[S.cfg.lang]||"";

/* ---------- utilidades ---------- */
const $=i=>document.getElementById(i);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const store={get(k,d){try{return JSON.parse(localStorage.getItem("cl."+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("cl."+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem("cl."+k)}catch{}}};
const PRE="cantalinea-v1-", LET="ABCDEFGHJKLMNPQRSTUVWXYZ";

/* ---------- categorías, de más fácil a más difícil ---------- */
const ic=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const CATS=[
 {s:"Década",n:"La década",q:"¿De qué década es?",w:1,c:"#0d8a5f",i:ic('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2v5M16 2v5"/>')},
 {s:"Autor",n:"El autor",q:"¿Quién la canta?",w:2,c:"#e5322d",i:ic('<rect x="8" y="2" width="8" height="12" rx="4"/><path d="M4 11a8 8 0 0 0 16 0M12 19v3"/>')},
 {s:"Título",n:"El título",q:"¿Cómo se llama?",w:2,c:"#1b63e8",i:ic('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>')},
 {s:"±3 años",n:"El año, con 3 de margen",q:"¿De qué año es? Vale fallar por 3",w:3,c:"#ff86bd",i:ic('<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>')},
 {s:"Año",n:"El año exacto",q:"¿De qué año es exactamente?",w:5,c:"#141210",i:ic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>')}];
// cuántos cuadros de cada categoría lleva cada tamaño: lo difícil aparece menos
const MIX={3:[2,2,2,2,1],4:[4,4,3,3,2],5:[6,6,5,5,3]};

/* ---------- cuadrículas ---------- */
const linesOf=n=>{const L=[],r=[...Array(n).keys()];for(const i of r){L.push(r.map(j=>i*n+j));L.push(r.map(j=>j*n+i))}L.push(r.map(i=>i*n+i));L.push(r.map(i=>i*n+n-1-i));return L};
const LINES={3:linesOf(3),4:linesOf(4),5:linesOf(5)};
function unfair(b,n){const c=LINES[n].map(l=>l.reduce((s,i)=>s+CATS[b[i]].w,0)),m=c.reduce((a,x)=>a+x,0)/c.length;
 let v=c.reduce((a,x)=>a+(x-m)**2,0);for(const l of LINES[n]){const k={};for(const i of l)k[b[i]]=(k[b[i]]||0)+1;v+=3*Math.max(0,Math.max(...Object.values(k))-2)}return v}
// plantilla con todas las líneas de coste parecido
function baseBoard(n){let best,bv=1e9;for(let t=0;t<6;t++){const b=shuffle(MIX[n].flatMap((k,c)=>Array(k).fill(c)));let v=unfair(b,n);
 for(let i=0;i<900;i++){const x=rnd(b.length),y=rnd(b.length);if(b[x]===b[y])continue;[b[x],b[y]]=[b[y],b[x]];const w=unfair(b,n);if(w<=v)v=w;else[b[x],b[y]]=[b[y],b[x]]}
 if(v<bv){bv=v;best=b.slice()}}return best}
// reordenaciones que convierten líneas en líneas: cuadrículas distintas con idéntica dificultad
function variants(b,n){const ps=[],r=[...Array(n).keys()];const go=(p)=>{if(p.length===n){if(r.every(i=>p[n-1-i]===n-1-p[i]))ps.push(p);return}for(const i of r)if(!p.includes(i))go([...p,i])};go([]);
 const out=new Map();for(const p of ps)for(const tr of[0,1])for(const fl of[0,1]){const o=b.map((_,k)=>{let i=k/n|0,j=k%n;if(fl)i=n-1-i;i=p[i];j=p[j];return tr?b[j*n+i]:b[i*n+j]});out.set(o.join(""),o)}return shuffle([...out.values()])}
const doneLines=(p,n)=>LINES[n].filter(l=>l.every(i=>p.fill[i]));

/* ---------- corregir respuestas ---------- */
const plain=s=>String(s).toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/&/g," y ").replace(/['’`´.]/g,"");
const ROM={ii:"2",iii:"3",iv:"4",vi:"6",vii:"7",viii:"8",ix:"9"},nums=s=>s.replace(/\D/g,"");
const norm=s=>{const a=plain(s).replace(/[^\p{L}\p{N}]+/gu," ").trim().split(" ");const b=a.map(w=>ROM[w]||w).filter(w=>!["the","el","la","los","las","a","un","una","y","and"].includes(w));return(b.length?b:a).join("")};
function lev(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]}
// los números tienen que coincidir; erratas: ninguna en nombres muy cortos, 1 en normales, 2 en largos
const near=(a,b)=>a&&b&&(a===b||nums(a)===nums(b)&&lev(a,b)<=(b.length<5?0:b.length<12?1:2));
function judge(cat,ans,s){ans=String(ans??"").trim();if(!ans)return false;
 if(cat===0)return +ans===Math.floor(s.y/10)*10;
 if(cat===3)return /^\d{4}$/.test(ans)&&Math.abs(+ans-s.y)<=3;
 if(cat===4)return +ans===s.y;
 const g=norm(ans);if(!g)return false;
 if(cat===1)return s.a.some(x=>{const n=norm(x);if(near(g,n)||(n.length>=4&&g.includes(n)))return true;const w=plain(x).split(/\s+/),z=w[w.length-1];return(s.k==="game"?s.by.includes(x):w.length===2||s.f)&&z.length>=5&&near(norm(ans),norm(z))});
 const opts=[s.t,...(s.alt||[]),s.t.replace(/[([].*?[)\]]/g," "),...[...s.t.matchAll(/[([](.*?)[)\]]/g)].map(m=>m[1])].map(norm).filter(x=>x.length>1);
 return opts.some(x=>near(g,x)||(x.length>=5&&g.includes(x)&&g.length<=x.length*1.6&&nums(g)===nums(x)))}

/* ---------- ruleta: 10 sectores, dos por categoría ---------- */
const sector=(i,r0,r1)=>{const a=(i*36-18-90)*Math.PI/180,b=a+36*Math.PI/180,P=(r,t)=>(r*Math.cos(t)).toFixed(2)+" "+(r*Math.sin(t)).toFixed(2);return`M${P(r0,a)}L${P(r1,a)}A${r1} ${r1} 0 0 1 ${P(r1,b)}L${P(r0,b)}A${r0} ${r0} 0 0 0 ${P(r0,a)}Z`};
const wheel=(r0,r1,txt)=>[...Array(10).keys()].map(i=>{const c=CATS[i%5];return`<path d="${sector(i,r0,r1)}" fill="${c.c}" stroke="#ffc31f" stroke-width="2"/>`+(txt?`<text transform="rotate(${i*36-90}) translate(${r1-6} 0)" text-anchor="end" dominant-baseline="central" font-family="Outfit,sans-serif" font-weight="800" font-size="13" fill="${i%5===3?"#141210":"#fff"}">${c.s}</text>`:"")}).join("");
$("rotor").innerHTML=wheel(18,98,1);$("homewheel").innerHTML=wheel(12,50,0);

/* ---------- estado ---------- */
let role=null,S=null,V=null,me=null,localEnd=0,myDraft="",myFinal=false,ansKey="";
const DEF={n:4,secs:15,ans:30,lang:"",plays:1,decs:[1960,1970,1980,1990,2000,2010,2020]};
let mine=store.get("mine",[]),used=store.get("used",[]),bad=new Set(store.get("bad",[]));
const pid=(()=>{let p=store.get("pid","");if(!p){p=Math.random().toString(36).slice(2,12);store.set("pid",p)}return p})();
const pool=()=>{const c=S.cfg;const m=mine.map(x=>({...x,mine:1}));if(LISTS[c.lang])return LISTS[c.lang].filter(s=>c.decs.includes(Math.floor(s.y/10)*10));return(c.lang==="mine"?m:[...SONGS.filter(s=>!c.lang||s.l===c.lang),...m]).filter(s=>s.mine||c.decs.includes(Math.floor(s.y/10)*10))};

/* ---------- ANFITRIÓN ---------- */
let peer=null,conns=new Map(),cur=null,saveT=0;
function newRoom(code){return{code,phase:"lobby",cfg:{...DEF,...store.get("cfg",{})},players:[],round:0,cat:0,rot:0,end:0,winners:[],at:Date.now()}}
function view(){const rev=S.phase==="reveal"||S.phase==="end";
 return{t:"state",code:S.code,phase:S.phase,cfg:{n:S.cfg.n,secs:S.cfg.secs,ans:S.cfg.ans},round:S.round,cat:S.cat,rot:S.rot,left:S.end?Math.max(0,S.end-Date.now()):0,total:S.phase==="playing"?S.cfg.secs*1000:S.cfg.ans*1000,live:S.live||0,take:S.take||0,film:kind(),
 song:rev&&cur?{id:cur.id,t:cur.t,a:cur.a,y:cur.y,k:cur.k,f:cur.f,dir:cur.dir,by:cur.by}:null,winners:S.winners,
 players:S.players.map(p=>({id:p.id,name:p.name,on:p.on,board:p.board,fill:p.fill,fin:p.fin,ok:rev?p.ok:null,pick:rev?p.pick:null,ans:rev?p.ans:null}))}}
function pub(){const v=view();for(const c of conns.values())if(c.open)try{c.send(v)}catch{}
 S.at=Date.now();store.set("room",{S,cur});take(v)}
const P=id=>S.players.find(p=>p.id===id);
const mustPick=p=>p.on&&p.ok&&p.pick==null&&p.board.some((c,i)=>c===S.cat&&!p.fill[i]);
function addPlayer(id,name){let p=P(id);if(p){p.on=true;if(name)p.name=name;return}
 const base=S.players.filter(q=>q.name===name).length;p={id,name:base?name.slice(0,13)+" "+(base+1):name,on:true,board:[],fill:[],ans:"",fin:false,ok:null,pick:null};
 if(S.phase!=="lobby")deal(p);S.players.push(p)}
function deal(p){if(!S.deck?.length)S.deck=variants(S.base,S.cfg.n);p.board=S.deck.pop();p.fill=p.board.map(()=>0);p.ans="";p.fin=false;p.ok=null;p.pick=null}
function onMsg(id,m){const p=P(id);if(!m||typeof m!=="object"||!S)return;
 if(m.t==="ans"&&p&&(S.phase==="playing"||S.phase==="answer")&&m.take===S.take&&!p.fin){p.ans=String(m.v??"").slice(0,80);if(m.fin&&p.ans){p.fin=true;pub();if(S.players.every(q=>!q.on||q.fin))reveal()}return}
 if(m.t==="pick"&&p&&S.phase==="reveal"&&mustPick(p)){const i=m.i|0;if(p.board[i]===S.cat&&!p.fill[i]){p.fill[i]=1;p.pick=i;pub()}}}
function startGame(){S.base=baseBoard(S.cfg.n);S.deck=null;S.round=0;S.winners=[];cur=null;
 if(!S.cfg.plays)S.players=S.players.filter(p=>p.id!=="host");else if(!P("host"))addPlayer("host",store.get("name","Anfitrión")||"Anfitrión");
 S.players=S.players.filter(p=>p.on);S.players.forEach(deal);S.phase="spin";pub();yt.load()}
let spinT=0;
function spin(){S.round++;S.players.forEach(p=>{p.ans="";p.fin=false;p.ok=null;p.pick=null});cur=null;S.live=0;S.end=0;
 S.cat=rnd(5);const sec=S.cat+5*rnd(2),want=((-sec*36+(rnd(25)-12))%360+360)%360;S.rot=(Math.floor(S.rot/360)+5)*360+want;S.phase="spinning";pub();clearTimeout(spinT);spinT=setTimeout(()=>{if(S?.phase==="spinning"){S.phase="ready";pub()}},4300)}
function pickSong(){let a=pool().filter(s=>!bad.has(s.id));if(!a.length)return null;let b=a.filter(s=>!used.includes(s.id));if(!b.length){const ids=new Set(a.map(s=>s.id));used=used.filter(i=>!ids.has(i));b=a}
 const s=b[rnd(b.length)];used.push(s.id);store.set("used",used);return s}
let fails=0;
function playNew(){cur=pickSong();if(!cur){note("No quedan canciones con esos filtros. Cambia la música o las épocas.");return}
 S.phase="playing";S.live=0;S.end=0;S.take=(S.take||0)+1;S.players.forEach(p=>{p.ans="";p.fin=false});S.from=cur.st!=null?cur.st:cur.f?10+rnd(25):25+rnd(40);pub();yt.play(cur.id,S.from)}
function songBad(code){bad.add(cur.id);store.set("bad",[...bad]);if(++fails>7){fails=0;for(const s of[...SONGS,...FILMS,...GAMES])bad.delete(s.id);store.set("bad",[]);S.phase="ready";pub();note(code===153||location.protocol==="file:"?"YouTube no reproduce vídeos en un archivo abierto desde el móvil o el ordenador. Publica la app en una web (mira el aviso de la sala).":"YouTube no está dejando sonar los vídeos. Revisa la conexión y prueba otra vez.");return}playNew()}
function stopClip(){yt.pause();if(S.phase!=="playing")return;S.phase="answer";S.live=0;S.end=Date.now()+S.cfg.ans*1000;pub()}
function reveal(){if(S.phase!=="playing"&&S.phase!=="answer")return;yt.pause();S.phase="reveal";S.end=0;S.live=0;S.players.forEach(p=>{p.ok=judge(S.cat,p.ans,cur);p.pick=null});pub()}
function toggleOk(id){const p=P(id);if(!p||S.phase!=="reveal")return;p.ok=!p.ok;if(!p.ok&&p.pick!=null)p.fill[p.pick]=0;p.pick=null;pub()}
function next(){const w=S.players.filter(p=>doneLines(p,S.cfg.n).length);yt.pause();if(w.length){S.winners=w.map(p=>p.id);S.phase="end";pub()}else{S.phase="spin";pub()}}

function host(code,old){role="host";me="host";S=old?.S||newRoom(code);cur=old?.cur||null;conns.clear();
 if(old){S.players.forEach(p=>p.on=p.id==="host");if(S.phase==="playing"){S.phase="ready"}if(S.phase==="spinning")S.phase="ready";if(S.phase!=="lobby")yt.load()}
 if(S.phase==="lobby"&&S.cfg.plays&&!P("host"))addPlayer("host",store.get("name","")||"Anfitrión");
 pub();openHost(0);awake()}
function openHost(tries){const my=peer=new Peer(PRE+S.code,window.__PEER||{});
 my.on("open",()=>net(""));
 my.on("connection",c=>{let id=null;
  c.on("data",m=>{if(!S||!m)return;c.seen=Date.now();if(m.t==="join"){id=String(m.id||"").slice(0,20);if(!id||id==="host")return;const o=conns.get(id);if(o&&o!==c)o.close();conns.set(id,c);addPlayer(id,String(m.name||"").trim().slice(0,16)||"Jugador");pub()}
   else if(m.t==="ping"){try{c.send({t:"pong"})}catch{}}else if(m.t==="bye"&&id){conns.delete(id);drop(id,true)}else if(id)onMsg(id,m)});
  c.on("close",()=>{if(id&&conns.get(id)===c){conns.delete(id);drop(id)}})});
 my.on("disconnected",()=>{if(peer===my&&!my.destroyed){net("Sin conexión con el servidor de salas. Reintentando…");setTimeout(()=>{if(peer===my&&!my.destroyed&&my.disconnected)try{my.reconnect()}catch{}},2500)}});
 my.on("error",e=>{if(peer!==my)return;if(e.type==="unavailable-id"){my.destroy();if(S.phase==="lobby"&&!S.players.some(p=>p.id!=="host")&&tries===0&&!S.kept){S.code=newCode();pub();openHost(0)}else if(tries<20){net("Recuperando la sala…");setTimeout(()=>role==="host"&&openHost(tries+1),3000)}else net("La sala está abierta en otra pestaña.")}
  else if(["network","server-error","socket-error","socket-closed"].includes(e.type)){net("No hay conexión con el servidor de salas. Reintentando…");if(!my.open&&!my.disconnected){my.destroy();setTimeout(()=>role==="host"&&peer===my&&openHost(tries),4000)}}})}
function drop(id,gone){const p=S&&P(id);if(!p)return;p.on=false;if(gone||S.phase==="lobby")S.players=S.players.filter(q=>q!==p);pub();if((S.phase==="playing"||S.phase==="answer")&&S.players.length&&S.players.every(q=>!q.on||q.fin)&&S.players.some(q=>q.on))reveal()}
const newCode=()=>[...Array(5)].map(()=>LET[rnd(LET.length)]).join("");
setInterval(()=>{if(role!=="host"||!S)return;const n=Date.now();for(const[id,c]of conns)if(n-(c.seen||n)>16000){conns.delete(id);c.close();drop(id)}
 if(S.phase==="answer"&&S.end&&n>=S.end+600)reveal()},300);

/* ---------- YouTube (solo suena en el móvil del anfitrión) ---------- */
const yt={p:null,ready:false,want:null,t0:null,busy:false,wd:0,
 load(){if(this.asked)return;this.asked=true;window.onYouTubeIframeAPIReady=()=>{this.p=new YT.Player("ytbox",{width:"100%",height:"100%",playerVars:{controls:0,playsinline:1,rel:0,disablekb:1,iv_load_policy:3,origin:location.origin},events:{onReady:()=>{this.ready=true;if(this.want){const w=this.want;this.want=null;this.play(...w)}ctl()},onError:e=>{if(S?.phase==="playing")songBad(e.data)},onStateChange:e=>{if(e.data===1){fails=0;$("vinyl").classList.add("spin")}else $("vinyl").classList.remove("spin")}}})};
  const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.onerror=()=>{this.asked=false;note("No se ha podido cargar YouTube. Revisa la conexión.")};document.head.append(s)},
 play(id,at){this.load();if(!this.ready){this.want=[id,at];return}this.t0=null;this.free=false;this.wd=Date.now();this.p.loadVideoById({videoId:id,startSeconds:at})},
 more(){this.free=true;this.p?.playVideo?.()},pause(){this.want=null;try{this.p?.pauseVideo?.()}catch{}}};
setInterval(()=>{if(role!=="host"||S?.phase!=="playing"||!yt.ready)return;let st,t;try{st=yt.p.getPlayerState();t=yt.p.getCurrentTime()}catch{return}
 if(st===0&&yt.t0!=null){stopClip();return}
 if(st===1&&(yt.t0!=null||Math.abs(t-S.from)<6)){if(yt.t0==null){yt.t0=t}const left=S.cfg.secs*1000-(t-yt.t0)*1000;if(left<=0){stopClip();return}
  if(!S.live||Math.abs(S.end-Date.now()-left)>700){S.live=1;S.end=Date.now()+left;pub()}}
 else if(yt.t0==null&&Date.now()-yt.wd>7000&&!yt.hint){yt.hint=1;ctl()}},200);

/* ---------- PARTICIPANTE ---------- */
let conn=null,lastRx=0,retry=0,joinCode="",tries=0;
function join(code){role="guest";me=pid;joinCode=code;S=null;V=null;tries=0;show("room");$("code").textContent=code;$("lobby").hidden=false;$("game").hidden=true;renderLobby();connect();awake()}
function connect(){clearTimeout(retry);conn=null;try{peer?.destroy()}catch{}
 const my=peer=new Peer(window.__PEER||{});net(tries?"Reconectando con la sala…":"Entrando en la sala…");
 const again=(m,ms=2500)=>{if(role!=="guest"||peer!==my)return;tries++;net(m||"Reconectando con la sala…");clearTimeout(retry);retry=setTimeout(connect,ms)};
 my.on("open",()=>{const c=my.connect(PRE+joinCode,{reliable:true,serialization:"json"});
  c.on("open",()=>{conn=c;lastRx=Date.now();c.send({t:"join",id:pid,name:store.get("name","")})});
  c.on("data",m=>{lastRx=Date.now();if(m?.t==="state"){if(net.on)net("");tries=0;take(m)}});c.on("close",()=>again())});
 my.on("error",e=>{if(e.type==="peer-unavailable"&&!V&&tries>=1){leave();err("No encuentro la sala "+joinCode+". Comprueba el código y que el anfitrión la tenga abierta.");return}again(e.type==="peer-unavailable"?"Buscando la sala…":"")});
 retry=setTimeout(()=>{if(!conn)again("Cuesta conectar. Si seguís así, probad con otra wifi o con datos.",500)},12000)}
setInterval(()=>{if(role!=="guest"||!conn)return;if(Date.now()-lastRx>13000){conn=null;tries++;connect();return}try{conn.send({t:"ping"})}catch{}},4000);
document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(role)awake();if(role==="guest"&&conn&&Date.now()-lastRx>7000){tries++;connect()}});
const send=m=>{if(role==="host")onMsg("host",m);else if(conn?.open)conn.send(m)};

/* ---------- pintar ---------- */
let wl=null;async function awake(){try{wl=await navigator.wakeLock.request("screen")}catch{}}
function net(m){net.on=!!m;$("net").hidden=!m;$("net").textContent=m}
let noteT=0;function note(m){net(m);clearTimeout(noteT);noteT=setTimeout(()=>net(""),9000)}
function err(m){$("homeErr").hidden=!m;$("homeErr").textContent=m||""}
function show(s){$("home").hidden=s!=="home";$("room").hidden=s!=="room"}
function leave(){clearTimeout(retry);clearTimeout(spinT);yt.pause();if(role==="guest")try{conn?.send({t:"bye"})}catch{}const p=peer;role=null;S=V=null;conn=null;peer=null;conns.clear();setTimeout(()=>p?.destroy(),300);net("");show("home");resumeBtn()}
const link=c=>location.href.split("#")[0]+"#"+c;
function qrHTML(code){const local=/^(file|content|blob|data):/.test(location.protocol)||["localhost","127.0.0.1"].includes(location.hostname)&&!window.__PEER;
 if(local)return`<h2>Falta publicar la app</h2><p>El QR solo funciona cuando la app está en una dirección web, porque los demás móviles tienen que poder abrirla. Ábrela desde su enlace público.</p><p class="big codebig">${code}</p>`;
 const q=qrcode(0,"M");q.addData(link(code));q.make();return`<div id="qr">${q.createSvgTag({cellSize:4,margin:0,scalable:true})}</div><p class="big codebig">${code}</p><button class="btn alt share" style="background:var(--soft)">Compartir enlace</button>`}
document.addEventListener("click",async e=>{const b=e.target.closest(".share");if(!b)return;const u=link(V.code);try{if(navigator.share){await navigator.share({title:"Canta Línea",text:"Únete a mi sala "+V.code,url:u});return}}catch(x){if(x.name==="AbortError")return}try{await navigator.clipboard.writeText(u);b.textContent="Enlace copiado"}catch{b.textContent=u}});

function take(v){const pv=V;V=v;localEnd=v.left?Date.now()+v.left:0;if($("room").hidden)show("room");$("code").textContent=v.code;
 const lob=v.phase==="lobby";$("lobby").hidden=!lob;$("game").hidden=lob;
 if(lob){renderLobby();$("rotor").style.transition="none";return}
 if(pv?.phase!==v.phase&&["spinning","playing","reveal","end"].includes(v.phase))scrollTo({top:0,behavior:"smooth"});
 renderGame(pv)}
function renderLobby(){const h=role==="host",pl=V?.players||[];
 if(!$("qrcard").dataset.c||$("qrcard").dataset.c!==(h?S.code:"-")){$("qrcard").dataset.c=h?S.code:"-";$("qrcard").innerHTML=h?`<h2>Escanead para entrar</h2>`+qrHTML(S.code):`<h2>Cómo se juega</h2>`+rules()}
 $("people").innerHTML=pl.map(p=>`<li class="${p.on?"":"off"}">${esc(p.name)}</li>`).join("");
 $("waitmsg").textContent=h?(pl.length?"":"Aún no hay nadie."):(V?"Ya estás dentro. Espera a que el anfitrión empiece.":"");
 $("cfg").hidden=!h;if(!h)return;
 document.querySelectorAll("#cfg .chips[data-k] button").forEach(b=>b.setAttribute("aria-pressed",String(S.cfg[b.parentNode.dataset.k])===b.dataset.v));
 $("decs").innerHTML=DEF.decs.map(d=>`<button data-d="${d}" aria-pressed="${S.cfg.decs.includes(d)}">${String(d).slice(2)}s</button>`).join("");
 const n=pool().length;$("count").textContent=n+({film:" músicas de películas listas. Hay que acertar la peli.",score:" bandas sonoras listas. Hay que acertar la peli.",game:" músicas de videojuegos listas. Hay que acertar el juego."}[S.cfg.lang]||(n===1?" canción lista.":" canciones listas.")+" Sin repetir hasta agotarlas.");
 $("bStart").disabled=!n||!pl.some(p=>p.id!=="host")&&!S.cfg.plays;
 $("mine").innerHTML=mine.map((s,i)=>`<li><span class="grow">${esc(s.t)}, ${esc(s.a.join(", "))} (${+s.y})</span><button class="v n" data-del="${i}" aria-label="Quitar ${esc(s.t)}">Quitar</button></li>`).join("")}
const rules=()=>`<div class="stack">${CATS.map((c,i)=>`<div class="row"><span class="tag k${i}" style="font-size:16px">${c.s}</span><span class="grow">${["Acierta la década","Acierta quién la canta; si son varios, vale uno","Acierta el título","Acierta el año con 3 de margen","Clava el año"][i]}</span></div>`).join("")}<p>Si aciertas, tú eliges qué cuadro de ese color rellenas. Gana la primera línea: fila, columna o diagonal.</p></div>`;

const boardHTML=(p,n,can)=>{const w=new Set(doneLines(p,n).flat());return p.board.map((c,i)=>{const t=can&&c===V.cat&&!p.fill[i];return`<${t?"button":"div"} class="cell k${c}${p.fill[i]?" x":""}${w.has(i)?" win":""}${t?" can":""}" ${t?`data-pick="${i}" aria-label="Rellenar ${CATS[c].s}, fila ${(i/n|0)+1}, columna ${i%n+1}"`:""}>${CATS[c].i}<span>${CATS[c].s}</span></${t?"button":"div"}>`}).join("")};
const canPick=p=>V.phase==="reveal"&&p&&p.ok&&p.pick==null&&p.board.some((c,i)=>c===V.cat&&!p.fill[i]);
function renderGame(pv){const h=role==="host",n=V.cfg.n,p=V.players.find(q=>q.id===me),ph=V.phase,C=CATS[V.cat];
 $("roundn").textContent=V.round?"Ronda "+V.round:"";$("roundn").hidden=!V.round;
 const wh=["spin","spinning","ready"].includes(ph);$("wheelbox").hidden=!wh;
 const r=$("rotor");r.style.transition=ph==="spinning"&&pv&&pv.phase!=="spinning"?"transform 4.1s cubic-bezier(.12,.7,.12,1)":pv&&pv.rot===V.rot?r.style.transition:"none";if(ph==="spinning")r.getBoundingClientRect();r.style.transform=`rotate(${V.rot}deg)`;
 $("deck").hidden=!(ph==="playing"||h&&(ph==="answer"||ph==="reveal"));$("cover").hidden=ph==="reveal";
 if(!h)$("vinyl").classList.toggle("spin",ph==="playing"&&!!V.live);
 $("song").hidden=!(ph==="reveal"&&V.song);if(V.song)$("song").innerHTML=`<p class="big">${esc(V.song.t)}</p><p style="font-size:19px">${V.song.f?esc(V.song.f)+", de "+esc(V.song.by.join(", "))+(V.song.k==="game"?"<br>Un juego de ":"<br>Dirige ")+esc((V.song.k==="game"?V.song.dir.slice(0,1):V.song.dir).join(" y ")):esc(V.song.a.join(", "))}</p><p class="big" style="color:var(--bg)">${+V.song.y}</p>`;
 const tag=`<span class="tag k${V.cat}">${C.n}</span>`,Q=ask();
 let m="";if(ph==="spin")m=h?"":"El anfitrión va a girar la ruleta";else if(ph==="spinning")m="Girando…";else if(ph==="ready")m=tag;else if(ph==="playing")m=V.live?Q:"Preparando la canción…";else if(ph==="answer")m=Q;
 else if(ph==="reveal"&&p)m=canPick(p)?"¡Acierto! Elige tu cuadro":p.ok?(p.pick!=null?"Cuadro relleno":"¡Acierto! Ya tenías todos los de ese color"):"Esta vez no";
 $("msg").innerHTML=m;$("msg").hidden=!m;
 $("bar").hidden=!(localEnd&&(ph==="playing"||ph==="answer"));
 renderAnswer(p,ph);ctl();
 $("stage").hidden=ph==="end";$("winbox").hidden=ph!=="end";
 if(ph==="end"){const w=V.players.filter(q=>V.winners.includes(q.id)).map(q=>q.name);$("winbox").innerHTML=`<p style="font-size:20px">${w.length>1?"¡Empate! Han cantado línea":"¡Línea!"}</p><p class="big">${esc(w.join(" y "))}</p><p>En ${V.round} ${V.round===1?"ronda":"rondas"}.</p>${h?`<button class="btn" id="bAgain" style="margin-top:16px">Jugar otra vez</button>`:""}`;if(h)$("bAgain").onclick=()=>{S.phase="lobby";S.winners=[];S.round=0;S.players.forEach(q=>{q.board=[];q.fill=[]});pub()}}
 $("myCard").hidden=!p;if(p){const cp=canPick(p);$("my").style.setProperty("--n",n);$("my").classList.toggle("dim",cp);$("my").innerHTML=boardHTML(p,n,cp);
  const k=Math.min(...LINES[n].map(l=>l.filter(i=>!p.fill[i]).length));$("need").textContent=k?(k===1?"Te falta 1 cuadro para hacer línea.":`Te faltan ${k} cuadros para hacer línea.`):"¡Tienes línea!";
  if(cp&&!(pv&&canPickIn(pv)))setTimeout(()=>$("myCard").scrollIntoView({behavior:"smooth",block:"center"}),900)}
 $("all").innerHTML=V.players.map(q=>{let s="";if(ph==="playing"||ph==="answer")s=q.fin?"Ha respondido":"Pensando…";else if(ph==="reveal"){const a=q.ans?(V.cat===0?String(q.ans).slice(2)+"s":q.ans):"Sin respuesta";s=(q.ans?"Dijo: ":"")+a}else s=q.on?"":"Desconectado";
  return`<div class="pl${q.on?"":" off"}"><div class="board mini" style="--n:${n}" aria-hidden="true">${boardHTML(q,n)}</div><div class="grow"><b>${esc(q.name)}${q.id===me?" (tú)":""}</b><p class="ans">${esc(s)}</p></div>${ph==="reveal"?(h?`<button class="v ${q.ok?"y":"n"}" data-ok="${esc(q.id)}" aria-label="Cambiar el resultado de ${esc(q.name)}">${q.ok?"Bien":"Mal"}</button>`:`<span class="v ${q.ok?"y":"n"}" style="display:grid;place-items:center">${q.ok?"Bien":"Mal"}</span>`):""}</div>`}).join("")+(h&&ph==="reveal"?`<p class="note">Si la corrección falla, toca Bien o Mal para cambiarla.</p>`:"")}
const canPickIn=v=>{const p=v.players.find(q=>q.id===me);return v.phase==="reveal"&&p?.ok&&p.pick==null};

const FQ={film:["¿De qué década es la peli?","¿Quién la dirige, la canta o la compone?","¿De qué película es?","¿De qué año es la peli? Vale fallar por 3","¿De qué año es la peli exactamente?"],
 game:["¿De qué década es el juego?","¿Quién hizo el juego o su música?","¿De qué videojuego es?","¿De qué año es el juego? Vale fallar por 3","¿De qué año es el juego exactamente?"]};
const ask=()=>V.film?FQ[V.film][V.cat]:CATS[V.cat].q;
function renderAnswer(p,ph){const act=p&&(ph==="playing"||ph==="answer"),k=act?V.round+":"+V.take:"";$("answer").hidden=!act;if(!act){ansKey="";return}
 if(k!==ansKey){ansKey=k;myDraft=p.fin?"…":"";myFinal=p.fin;
  $("answer").innerHTML=V.cat===0?`<div class="chips">${DEF.decs.map(d=>`<button data-dec="${d}" aria-pressed="false">${String(d).slice(2)}s</button>`).join("")}</div><button class="btn" id="aOk">Responder</button>`
   :`<input id="aIn" aria-label="${ask()}" ${V.cat>2?'inputmode="numeric" maxlength="4" placeholder="Año"':`placeholder="${V.cat===1?({film:"Director, cantante o compositor",game:"Compositor o estudio"}[V.film]||"Autor o grupo"):{film:"Película",game:"Videojuego"}[V.film]||"Título"}" maxlength="80"`} autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="btn" id="aOk">Responder</button>`;
  const inp=$("aIn");if(inp){inp.oninput=()=>{if(V.cat>2)inp.value=inp.value.replace(/\D/g,"");myDraft=inp.value;draft();lock()};inp.onkeydown=e=>{if(e.key==="Enter")fin()}}
  else $("answer").querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>{myDraft=b.dataset.dec;$("answer").querySelectorAll("[data-dec]").forEach(x=>x.setAttribute("aria-pressed",x===b));draft();lock()});
  $("aOk").onclick=fin}
 if(p.fin)myFinal=true;lock()}
let dT=0;const draft=()=>{clearTimeout(dT);dT=setTimeout(()=>V&&!myFinal&&send({t:"ans",take:V.take,v:myDraft}),250)};
function fin(){if(myFinal||!valid())return;clearTimeout(dT);send({t:"ans",take:V.take,v:myDraft,fin:1});document.activeElement?.blur?.()}
const valid=()=>V.cat>2?/^\d{4}$/.test(myDraft):!!myDraft.trim();
function lock(){const b=$("aOk");if(!b)return;b.disabled=myFinal||!valid();b.textContent=myFinal?"Respuesta enviada":"Responder";$("answer").querySelectorAll("input,[data-dec]").forEach(x=>x.disabled=myFinal)}

function ctl(){const c=$("ctl");if(role!=="host"||!V){c.hidden=true;return}const ph=V.phase;let b=[];
 if(ph==="spin")b=[["Girar ruleta",spin]];
 else if(ph==="ready")b=[["Poner canción",()=>{yt.hint=0;playNew()}]];
 else if(ph==="playing"){b=[["Parar ya",stopClip,1]];if(!V.live)b=[];b.push(["Otra canción",()=>{yt.hint=0;playNew()},1])}
 else if(ph==="answer")b=[["Escuchar otra vez",()=>{S.phase="playing";S.live=0;S.end=0;pub();yt.play(cur.id,S.from)},1],["Ver respuesta",reveal,1]];
 else if(ph==="reveal"){const w=S.players.filter(mustPick),line=S.players.some(p=>doneLines(p,S.cfg.n).length);
  b=[[line?"Cantar línea":"Siguiente ronda",next,w.length?1:0],["Seguir escuchando",()=>yt.more(),1]]}
 c.hidden=!b.length;c.innerHTML=(ph==="playing"&&yt.hint&&!V.live?"<p>Puede que esté saltando un anuncio. Si no suena, toca el vinilo.</p>":"")+(ph==="reveal"&&S.players.some(mustPick)?`<p>Falta por elegir cuadro: ${esc(S.players.filter(mustPick).map(p=>p.name).join(", "))}</p>`:"")+b.map((x,i)=>`<button class="btn${x[2]?" alt":""}" data-b="${i}">${x[0]}</button>`).join("");
 c.querySelectorAll("[data-b]").forEach(e=>e.onclick=b[+e.dataset.b][1])}
setInterval(()=>{if(!V||!localEnd||$("bar").hidden)return;$("bar").firstElementChild.style.transform=`scaleX(${Math.max(0,Math.min(1,(localEnd-Date.now())/V.total))})`},100);

/* ---------- eventos ---------- */
const nameOk=()=>{const n=$("name").value.trim();if(!n){err("Escribe tu nombre para jugar.");$("name").focus();return false}store.set("name",n);err("");return true};
$("name").value=store.get("name","");
$("bHost").onclick=()=>{if(nameOk())host(newCode())};
$("bJoin").onclick=()=>{const c=$("join").value.trim().toUpperCase();if(!/^[A-Z]{5}$/.test(c)){err("El código tiene 5 letras.");$("join").focus();return}if(nameOk())join(c)};
$("join").onkeydown=e=>{if(e.key==="Enter")$("bJoin").click()};
function fromHash(){const c=location.hash.slice(1).toUpperCase();if(/^[A-Z]{5}$/.test(c)&&!role){$("join").value=c;if(!store.get("name",""))$("name").focus()}}
function resumeBtn(){const o=store.get("room",null),b=$("bResume");b.hidden=!(o?.S&&Date.now()-o.S.at<6*36e5);if(!b.hidden){b.textContent="Volver a mi sala "+o.S.code;b.onclick=()=>{o.S.kept=1;host(o.S.code,o)}}}
$("bInv").onclick=()=>{if(!V)return;$("dlgqr").innerHTML="<h2>Únete a la sala</h2>"+qrHTML(V.code);$("dlg").showModal()};$("dlgx").onclick=()=>$("dlg").close();
$("bExit").onclick=()=>{$("outmsg").textContent=role==="host"?"La partida se para para todos. Podrás volver a tu sala desde el inicio.":"Si vuelves a entrar durante la partida, te tocará una cuadrícula nueva.";$("dlgOut").showModal()};
$("outY").onclick=()=>{$("dlgOut").close();leave()};$("outN").onclick=()=>$("dlgOut").close();
$("cfg").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||role!=="host")return;const k=b.parentNode.dataset.k;
 if(k){const v=b.dataset.v;S.cfg[k]=k==="lang"?v:+v;if(k==="plays"){if(+v)addPlayer("host",store.get("name","")||"Anfitrión");else S.players=S.players.filter(p=>p.id!=="host")}}
 else if(b.dataset.d){const d=+b.dataset.d,a=S.cfg.decs;S.cfg.decs=a.includes(d)?a.filter(x=>x!==d):[...a,d].sort()}
 else if(b.dataset.del){mine.splice(+b.dataset.del,1);store.set("mine",mine)}else return;store.set("cfg",S.cfg);pub()});
$("bStart").onclick=startGame;
const ytId=u=>(u.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/)||u.match(/^([\w-]{11})$/)||[])[1];
$("mUrl").onchange=async()=>{const id=ytId($("mUrl").value.trim());if(!id||$("mT").value)return;try{const j=await(await fetch("https://noembed.com/embed?url=https://www.youtube.com/watch?v="+id)).json();if(!j.title||$("mT").value)return;const c=j.title.replace(/[([].*?[)\]]/g,"").trim(),i=c.indexOf(" - ");$("mT").value=i>0?c.slice(i+3).trim():c;if(!$("mA").value)$("mA").value=i>0?c.slice(0,i).trim():(j.author_name||"")}catch{}};
$("bAdd").onclick=()=>{const id=ytId($("mUrl").value.trim()),t=$("mT").value.trim(),a=$("mA").value.split(/[;,]/).map(x=>x.trim()).filter(Boolean),y=+$("mY").value;
 if(!id){$("mErr").textContent="Ese enlace no parece de un vídeo de YouTube.";return}if(!t||!a.length||!(y>=1900&&y<=new Date().getFullYear())){$("mErr").textContent="Rellena canción, autor y un año válido.";return}
 mine=mine.filter(s=>s.id!==id);mine.push({id,t,a,y});store.set("mine",mine);bad.delete(id);for(const i of["mUrl","mT","mA","mY"])$(i).value="";$("mErr").textContent="Añadida.";pub()};
$("my").addEventListener("click",e=>{const b=e.target.closest("[data-pick]");if(b)send({t:"pick",i:+b.dataset.pick})});
$("all").addEventListener("click",e=>{const b=e.target.closest("[data-ok]");if(b&&role==="host")toggleOk(b.dataset.ok)});
addEventListener("hashchange",fromHash);addEventListener("pagehide",()=>{if(role==="host")store.set("room",{S,cur})});
fromHash();resumeBtn();
