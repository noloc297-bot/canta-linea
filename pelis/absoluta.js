"use strict";
/* Absoluta: suena la banda sonora 40 segundos y, desde el 20, quien no la haya acertado ve un fotograma cada 5, cada vez más claro. */
// vídeo|título|año|fotogramas que valen, del que menos dice al que más
const FOTOS=`FvWapeNNphA|El rey león|1994|123
QJVsS-vIDdc|Braveheart|1995|21
aQqAUXKn7t4|Shrek|2001|213
ahIiCAx0jgA|Avatar|2009|321
jX-_bMFaYm4|Titanic|1997|213
hAYO7AEvBig|Terminator 2|1991|123
F3YR1-gJjWM|Harry Potter y la piedra filosofal|2001|123
1veS7hrMVBA|Piratas del Caribe|2003|312
S7OWoc-j8qQ|Solo en casa|1990|12
G9puHtVcU5o|Men in Black|1997|123
v2H1s9gj5DA|Interstellar|2014|231
Dxv7ldWhkKg|La guerra de las galaxias|1977|123
aADExWV1bsM|En busca del arca perdida|1981|231
bfKu5Jc8TjA|Superman|1978|123
iZxNbAwY_rk|Casino Royale|2006|231
k-oVuQpjG3s|Misión imposible|1996|231
ZDyEERuK31Y|Cómo entrenar a tu dragón|2010|123
ApBud3cq-lU|Eduardo Manostijeras|1990|321
uGsWYV2bWAc|Kill Bill|2003|12
CR5Jp_ag2M8|El club de la lucha|1999|21
9zTRxiG2Rno|El sexto sentido|1999|123
Z2eCmhBgsyI|Matrix|1999|213
OqSg7WO4tT4|Salvar al soldado Ryan|1998|321
EuVahNMgkI4|RoboCop|1987|231
KYNaaVk-khA|Monstruos, S.A.|2001|231
qhDPJ7ozL6s|Crepúsculo|2008|123
tcZJqK3Cz24|Los Vengadores|2012|132`.split("\n").map(l=>{const[id,t,y,o]=l.split("|");return{id,t,y:+y,ok:[...o].map(Number)}});
for(const f of FOTOS){const s=SCORES.find(x=>x.t===f.t);if(s&&!CLIPS.some(c=>c.t===f.t&&Math.abs(c.y-f.y)<2))CLIPS.push({...f,alt:s.alt})}
const ABS=SCORES.map(s=>{const f=FOTOS.find(c=>c.t===s.t)||CLIPS.find(c=>c.t===s.t&&Math.abs(c.y-s.y)<2);return f&&{...s,fo:{id:f.id,o:f.ok}}}).filter(Boolean);
const esAbs=v=>v?.cfg?.mode==="abs",PASO=5000,VISTAS=4;

/* ---------- cartel ---------- */
POS.unshift({k:"abs",t:"Absoluta",d:"Suena la música y, si no caes, sale la película",c:"#ffc53a",m:CH.findIndex(c=>c.n==="Estrella")});
FONDO.abs=`<rect width="200" height="260" fill="#20204a"/><path d="M100 130 40-40H160ZM100 130 260 20V120ZM100 130-60 20V120ZM100 130 240 200 170 300ZM100 130-40 200 30 300Z" fill="#ffc53a"/><circle cx="100" cy="140" r="82" fill="#f0404f"/><circle cx="100" cy="140" r="82" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round"/>`;
$("posters").innerHTML=POS.map((p,i)=>`<button class="poster" data-p="${i}" data-k="${p.k}"><svg class="fo" viewBox="0 0 200 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${FONDO[p.k]}</svg>${mono(p.m)}<b>${p.t}</b><span>${p.d}</span></button>`).join("");
$("puntos").innerHTML=POS.map(()=>"<i></i>").join("");
function elige(i){const p=POS[i];if(p===posOf(sel))return false;const era=sel.mode;if(["songs","games","abs"].includes(p.k)){sel.mode=p.k;sel.clue="mix"}else{sel.mode="cine";sel.clue=p.k}
 if(era==="abs")sel.secs=NIV[sel.lv].secs;pinta();salta(cartel(i).querySelector(".mono"));return true}
{const antes=pinta;pinta=()=>{if(sel.mode==="abs")sel.secs=40;antes();if(sel.mode==="abs")$("nivTxt").textContent=[,"Películas muy famosas, y una pista a mitad de tiempo.","Películas famosas y no tan famosas.","Sin sugerencias y con los fotogramas mucho más cerrados.","Empieza fácil y cada vez se complica más."][sel.lv]+" 40 segundos de música, con fotogramas desde el 20."}}
{const antes=room;room=()=>{antes();if(S&&esAbs(S))$("count").textContent=pool("abs").length+" películas con música y fotogramas en juego.";const t=document.querySelector('#dAj [data-k="secs"]');t.hidden=t.previousElementSibling.hidden=esAbs(V)}}

/* ---------- quien lleva la cuenta ---------- */
{const antes=startGame;startGame=()=>{if(S.cfg.mode==="abs")S.cfg.secs=40;antes()}}
{const antes=newRound;newRound=again=>{S.players.forEach(p=>p.no=0);antes(again)}}
// aquí un fallo no te deja fuera de la ronda: se puede volver a probar
{const antes=onMsg;onMsg=(id,m)=>{const p=S&&P(id);if(p&&m?.t==="ans"&&S.cfg.mode==="abs"&&m.take===S.take&&S.phase==="play"&&!p.fin&&!p.out&&enDuelo(S,p)){const v=String(m.v??"").slice(0,80).trim();
  if(m.fin){if(!v)m={...m,v:p.ans}}else if(!judge(v,cur)){p.ans=v;p.no=(p.no||0)+1;pub();return}}antes(id,m)}}
{const antes=view;view=()=>{const v=antes();if(S.cfg.mode==="abs"&&cur&&["load","count","play","reveal"].includes(S.phase))v.fot=cur.fo;v.players.forEach(p=>p.no=P(p.id)?.no||0);return v}}
{const antes=reveal;reveal=()=>{const j=S.phase==="play"&&S.cfg.mode==="abs";antes();if(j){S.more=true;yt.more();pub()}}}

/* ---------- en mi pantalla ---------- */
$("cover").insertAdjacentHTML("afterend",'<div id="foto" hidden></div><p id="falta" hidden></p>');
$("juega").insertAdjacentHTML("afterend",'<div id="carrete" hidden>'+"<i></i>".repeat(VISTAS)+"</div>");
const F={k:"",im:{},n:-1};
function carga(v){const k=v.take+v.fot.id;if(F.k===k)return;Object.assign(F,{k,im:{},n:-1});$("foto").innerHTML="";[...$("carrete").children].forEach(i=>i.innerHTML="");
 v.fot.o.forEach(n=>{const pide=(q,r)=>{const m=new Image,mal=()=>{if(F.k!==k)return;q==="maxres"?pide("hq",r):r<3&&setTimeout(()=>pide("hq",r+1),900)};m.onload=()=>m.naturalWidth<200?mal():F.k===k&&(F.im[n]=m.src);m.onerror=mal;m.src=`https://i.ytimg.com/vi/${v.fot.id}/${q}${n}.jpg`};pide("maxres",0)})}
// qué fotograma toca y con cuánto acercamiento
const plan=v=>{const o=v.fot.o,u=o[o.length-1],z=v.lv===3?1.35:v.lv===1?.8:1;return(o.length>2?[[o[0],2.4],[o[1],1.7],[u,1.8],[u,1]]:[[o[0],2.6],[o[0],1.3],[u,1.9],[u,1]]).map(([n,s])=>[n,Math.max(1,s*z)])};
function pone(i,v){const[n,z]=plan(v)[i],src=F.im[n];if(!src)return false;const g=`${30+v.take*37%41}% ${32+v.take*17%26}%`,m=document.createElement("img");m.alt="Fotograma "+(i+1)+" de la película";m.src=src;m.style.transformOrigin=g;m.style.transform=`scale(${calm()?z:z*1.14})`;
 const b=$("foto");b.append(m);while(b.children.length>2)b.firstChild.remove();if(!calm())requestAnimationFrame(()=>requestAnimationFrame(()=>m.style.transform=`scale(${z})`));$("carrete").children[i].innerHTML=`<img src="${src}" alt="" style="transform-origin:${g};transform:scale(${z})">`;return true}
function pelicula(){const v=V;if(!v||now!=="game"||!esAbs(v)||!v.fot){$("foto").hidden=$("falta").hidden=$("carrete").hidden=true;return}
 carga(v);const p=v.players.find(q=>q.id===me),ini=v.cfg.secs*1000-VISTAS*PASO,t=T.t0?pc()-T.t0:0,ya=v.phase==="play"&&p?.fin,i=v.phase==="reveal"?VISTAS-1:v.phase==="play"&&!ya&&T.t0&&t>=ini?Math.min(VISTAS-1,Math.floor((t-ini)/PASO)):-1;
 $("carrete").hidden=!["play","reveal"].includes(v.phase);
 if(i>F.n){for(let j=F.n+1;j<=i;j++)if(!pone(j,v))break;else{F.n=j;if(v.phase==="play"&&j===i)son("foto",15)}}
 $("foto").hidden=!(i>=0&&F.n>=0);const f=v.phase==="play"&&!ya&&i<0&&T.t0?Math.ceil((ini-t)/1000):0;$("falta").hidden=!(f>0||ya);$("falta").textContent=ya?"¡La tienes!":f>10?"Escucha bien":"Primer fotograma en "+f}
SON.foto=()=>{nota(1800,0,.03,"square",.05);nota(700,.05,.05,"square",.05)};
setInterval(pelicula,150);
{const antes=draw;draw=()=>{antes();const v=V;if(v&&esAbs(v)&&v.phase!=="lobby"){const p=v.players.find(q=>q.id===me);if(v.phase==="play"&&p&&!p.out&&p.fin)$("pide").textContent="¡Acertaste! A ver los demás…";if(v.phase==="reveal"){$("deck").hidden=false;$("cover").hidden=true}
  if(v.phase==="reveal"&&p&&!p.out&&!p.ok&&p.ans){const n=$("fallo").querySelector(".nota");if(n)n.textContent="Esta se te escapa"}}pelicula()}}
// el intento lo corrige el juego al momento; tras un fallo hay que esperar dos segundos
{const antes=submit;submit=auto=>{if(!esAbs(V))return antes(auto);if(V.phase!=="play"||T.fin||!T.t0||V.pau)return;const v=$("aIn").value.trim(),ms=Math.round(pc()-T.t0);
  if(auto){T.fin=true;send({t:"ans",take:V.take,v,ms,fin:1});draw();return}
  if(!v||pc()<(T.lock||0))return;T.lock=pc()+2000;$("aOk").disabled=true;send({t:"ans",take:V.take,v,ms});son("envia",30)};
 $("aOk").onclick=()=>submit()}
{const antes=take;take=v=>{const a=V?.take===v.take&&V.players?.find(q=>q.id===me),b=v.players?.find(q=>q.id===me);antes(v);if(!esAbs(v)||v.phase!=="play"||!b)return;
  if(b.fin&&!T.fin){T.fin=true;$("aIn").blur();son("bien",[30,40,60]);palomitas(14);draw()}
  else if(a&&b.no>(a.no||0)){son("mal",120);T.lock=pc()+2000;const i=$("aIn");i.value="";sug();i.classList.remove("no");void i.offsetWidth;i.classList.add("no");i.placeholder="No es esa. Prueba otra";setTimeout(()=>{i.placeholder="Título de la película";lock()},2000)}}}
document.querySelector("#dMi ol").insertAdjacentHTML("beforeend","<li>En Absoluta suena la banda sonora y, si a los 20 segundos no la tienes, sale un fotograma cada 5. Ahí puedes fallar y volver a probar.</li>");
// quien ya ha probado algo no necesita que le metan prisa por no escribir
{const antes=aviso;aviso=()=>{antes();if(esAbs(V)&&V.phase==="play"&&V.players.find(q=>q.id===me)?.no&&$("riesgo").classList.contains("ya")){const r=$("riesgo"),t=r.dataset.t||"";r.textContent=t;r.hidden=!t;r.classList.remove("ya")}}}
