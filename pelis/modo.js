"use strict";
/* Modo Videojuegos y carteles grandes: cada modo tiene su color, su dibujo y su confeti. */
POS.splice(1,0,{k:"games",t:"Videojuegos",d:"Escenas y músicas de juegos míticos",c:"#8f6bff",m:CH.findIndex(c=>c.n==="Mando")});
const FONDO={
mix:`<rect width="200" height="260" fill="#ffcb3d"/><path d="M200 0V260H0Z" fill="#ff7a5c"/><g transform="rotate(-52 100 130)"><rect x="-60" y="108" width="320" height="44" fill="#20204a"/><path d="M-60 115H260M-60 145H260" stroke="#fff" stroke-width="7" stroke-dasharray="9 9"/></g>`,
games:`<rect width="200" height="260" fill="#3b1f8f"/><path d="M0 120H200V260H0Z" fill="#5a35c9"/><path d="M120 40h40v10h10v40h-10v10h-40V90h-10V50h10Z" fill="#ffcb3d"/><path d="M20 30h6v6h-6ZM60 60h6v6h-6ZM84 22h6v6h-6ZM30 96h6v6h-6ZM184 24h6v6h-6Z" fill="#fff"/><path d="M0 170h20v-20h20v-20h20v20h20v20h20v-30h20v-20h20v20h20v30h20v90H0Z" fill="#8f6bff"/><path d="M0 214H200V260H0Z" fill="#3ce0b8"/><path d="M0 214H200v10h-20v8h-20v-8h-40v8h-20v-8H60v8H40v-8H20v8H0Z" fill="#fff" opacity=".45"/>`,
music:`<rect width="200" height="260" fill="#ff8f6b"/><g fill="none" stroke="#ffb59a" stroke-width="13"><circle cx="100" cy="165" r="62"/><circle cx="100" cy="165" r="94"/><circle cx="100" cy="165" r="126"/><circle cx="100" cy="165" r="158"/></g><g fill="#20204a"><path d="M34 76v-30l26-6v28a8 7 0 1 1-6-6V50l-14 3v23a8 7 0 1 1-6 0Z"/><path d="M160 66V36l14 10v8l-9-5v19a8 7 0 1 1-5-2Z"/></g>`,
img:`<rect width="200" height="260" fill="#4453c9"/><path d="M100 176 -30 20H230Z" fill="#fff3c4"/><path d="M100 176 26 87H174Z" fill="#ffe38a"/><g fill="#fff"><circle cx="18" cy="120" r="3"/><circle cx="184" cy="132" r="3"/><circle cx="34" cy="170" r="2.500"/><circle cx="168" cy="184" r="2.500"/></g><path d="M0 222H200V260H0Z" fill="#2c3794"/>`,
songs:`<rect width="200" height="260" fill="#d6409f"/><path d="M30 0 -20 230H90ZM170 0 220 230H110Z" fill="#ff8fce"/><path d="M100 0 50 230H150Z" fill="#ffc4e6"/><ellipse cx="100" cy="236" rx="120" ry="34" fill="#8f1f6b"/><ellipse cx="100" cy="230" rx="84" ry="19" fill="#ffcb3d"/>`};
$("posters").innerHTML=POS.map((p,i)=>`<button class="poster" data-p="${i}" data-k="${p.k}"><svg class="fo" viewBox="0 0 200 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${FONDO[p.k]}</svg>${mono(p.m)}<b>${p.t}</b><span>${p.d}</span></button>`).join("");
$("posters").insertAdjacentHTML("afterend",`<div id="puntos" aria-hidden="true">${POS.map(()=>"<i></i>").join("")}</div>`);

const viste=m=>{if(m)document.body.dataset.m=m;else delete document.body.dataset.m};
const cartel=i=>$("posters").children[i];
function lleva(i,s){const b=cartel(i),c=$("posters");c.scrollTo({left:b.offsetLeft-(c.clientWidth-b.offsetWidth)/2,behavior:s})}
function elige(i){const p=POS[i];if(p===posOf(sel))return false;if(p.k==="songs"||p.k==="games"){sel.mode=p.k;sel.clue="mix"}else{sel.mode="cine";sel.clue=p.k}pinta();salta(cartel(i).querySelector(".mono"));return true}
$("posters").onclick=e=>{const b=e.target.closest("[data-p]");if(!b)return;elige(+b.dataset.p);lleva(+b.dataset.p,smooth())};
let quieto=0;$("posters").addEventListener("scroll",()=>{clearTimeout(quieto);quieto=setTimeout(()=>{if(now!=="pick"||!sel)return;const c=$("posters"),x=c.scrollLeft+c.clientWidth/2;let m=0,d=1e9;[...c.children].forEach((b,i)=>{const k=Math.abs(b.offsetLeft+b.offsetWidth/2-x);if(k<d){d=k;m=i}});if(elige(m))son("tap")},110)},{passive:true});
{const antes=pinta;pinta=()=>{antes();const p=posOf(sel),k=POS.indexOf(p);[...$("posters").children].forEach((b,i)=>b.querySelector(".mono").classList.toggle("feliz",i===k));[...$("puntos").children].forEach((b,i)=>b.className=i===k?"si":"");
 if(p.k==="games"&&sel.lv===3)$("nivTxt").textContent="Juegos menos conocidos y sin sugerencias. La imagen empieza ampliada. "+sel.secs+" segundos por ronda.";viste(p.k)}}
{const antes=pickGame;pickGame=(t,f)=>{antes(t,f);lleva(POS.indexOf(posOf(sel)),"auto")}}
{const antes=show;show=s=>{antes(s);if(!["pick","room","game"].includes(s))viste("")}}

/* textos de cada modo */
const LISTA={cine:CINE,songs:SONGS,games:JUEGOS};
function sug(){const q=plain($("aIn").value).trim(),L=LISTA[V?.cfg.mode]||CINE;let r=[];
 if(V?.cfg.help&&q.length>2)r=L.map(s=>{const a=s.alt.map(plain);return[s.t,a.some(x=>x.startsWith(q))?0:a.some(x=>x.includes(" "+q))?1:9]}).filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]||a[0].length-b[0].length).slice(0,3).map(x=>x[0]).filter(t=>t!==$("aIn").value);
 $("sug").innerHTML=r.map(t=>`<button type="button">${esc(t)}</button>`).join("")}
{const antes=draw;draw=()=>{antes();if(!V||V.phase==="lobby")return;viste(posOf(V.cfg).k);const j=V.cfg.mode==="games";$("pic").alt=j?"Escena del videojuego":"Fotograma de la película";
 if(j){if($("pide").textContent==="¿Qué película es?")$("pide").textContent="¿Qué videojuego es?";$("aIn").placeholder="Título del videojuego";$("aIn").setAttribute("aria-label","Título del videojuego");
  if($("tmsg").textContent==="Se apagan las luces")$("tmsg").textContent="Cargando partida"}}}
$("decs").parentNode.querySelector("[data-if]").insertAdjacentHTML("beforebegin",'<div data-if="games"><h3>Qué sale</h3><div class="palanca" data-k="clue"><button data-v="mix">Todo</button><button data-v="img">Imágenes</button><button data-v="music">Música</button></div></div>');
{const antes=room;room=()=>{antes();viste(posOf(V.cfg).k);if(role==="host"&&S.cfg.mode==="games")$("count").textContent=kinds().map(k=>pool(k).length+(k==="img"?" juegos con imágenes":" músicas")).join(" y ")+" en juego."}}
{const antes=home;home=()=>{antes();$("chMsg").textContent=$("chMsg").textContent.replace("películas","títulos")}}
TODOS.push(...JUEGOS.map(s=>({t:clave(s.t,"games")})));
{const antes=album;album=()=>{antes();$("albumT").textContent=$("albumT").textContent.replace(/ de (\d+)\./,(_,n)=>` de ${+n+JUEGOS.length}.`);
 const m=JUEGOS.filter(s=>got.includes(clave(s.t,"games")));$("album").insertAdjacentHTML("beforeend",`<div><h3><span>Videojuegos</span><span>${m.length} de ${JUEGOS.length}</span></h3><div class="ba"><i style="width:${100*m.length/JUEGOS.length}%"></i></div><ul>${m.map(s=>`<li>${esc(s.t)}</li>`).join("")}</ul></div>`)}}
document.querySelector("#dMi ol li").textContent="Suena una música o sale una imagen de una película o de un videojuego.";

/* confeti de cada modo: palomitas, notas o cosas de videojuego */
const PIX=[`<svg viewBox="0 0 40 40"><path d="M8 6h8v4h8V6h8v4h4v10h-4v4h-4v4h-4v4h-8v-4h-4v-4H8v-4H4V10h4Z" fill="#ff2e7e" stroke="#20204a" stroke-width="3"/></svg>`,`<svg viewBox="0 0 40 40"><path d="M14 4h12v4h6v6h4v12h-4v6h-6v4H14v-4H8v-6H4V14h4V8h6Z" fill="#ffcb3d" stroke="#20204a" stroke-width="3"/><path d="M17 12h6v16h-6Z" fill="#d8930b"/></svg>`,`<svg viewBox="0 0 40 40"><path d="M14 4h12v10h10v12H26v10H14V26H4V14h10Z" fill="#3ce0b8" stroke="#20204a" stroke-width="3"/></svg>`],
 NOTA=[`<svg viewBox="0 0 40 40"><path d="M14 30V8l18-4v20a6 5 0 1 1-5-5V12l-8 2v16a6 5 0 1 1-5 0Z" fill="#ffcb3d" stroke="#20204a" stroke-width="3"/></svg>`];
function palomitas(n){if(calm())return;const m=V?.cfg.mode,L=m==="games"?PIX:m==="songs"?NOTA:[MAIZ];$("fiesta").innerHTML=Array.from({length:n},(_,i)=>L[i%L.length].replace("<svg",`<svg style="--w:${22+rnd(22)}px;--x:${rnd(95)}%;--y:${-50-rnd(50)}vh;--m:${rnd(200)-100}px;--d:${1.4+Math.random()}s"`)).join("");setTimeout(()=>$("fiesta").innerHTML="",2600)}
/* sonidos de consola en el modo Videojuegos */
for(const[k,f]of Object.entries({bien:()=>[988,1319].forEach((f,i)=>nota(f,i*.09,i?.4:.09,"square",.06)),mal:()=>[330,262,196].forEach((f,i)=>nota(f,i*.14,.16,"square",.05)),bip:()=>nota(660,0,.09,"square",.05),ya:()=>nota(1320,0,.25,"square",.05)})){const a=SON[k];SON[k]=()=>V?.cfg.mode==="games"?f():a()}
viste("");home();
