"use strict";
/* Butacas con respaldo, brazos y cojín, y reacciones con emojis que salen de cada una. */
const TELA=["#f0404f","#6d7bf2","#2bc4b6","#ff9d3c","#c95bd6","#4fa3ff","#7cc74a","#ff7fb0"];
const RESP=`<svg class="resp" viewBox="0 0 100 100" aria-hidden="true"><path d="M14 84V30Q14 5 38 5H62Q86 5 86 30V84Z" fill="var(--t)" stroke="#20204a" stroke-width="4"/><path d="M23 80V33Q23 14 41 14H59Q77 14 77 33V80Z" fill="#0000001f"/><path d="M26 25Q30 12 46 11" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="4.500" stroke-linecap="round"/></svg>`,
FREN=`<svg class="fren" viewBox="0 0 100 100" aria-hidden="true"><path d="M20 72Q20 64 28 64H72Q80 64 80 72V92H20Z" fill="var(--t)" stroke="#20204a" stroke-width="4"/><path d="M20 81H80V92H20Z" fill="#00000030"/><path d="M29 70H64" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/><g fill="var(--t)" stroke="#20204a" stroke-width="4" stroke-linejoin="round"><path d="M5 58Q5 50 13 50T22 58V95H5Z"/><path d="M78 58Q78 50 86 50T95 58V95H78Z"/></g><path d="M7 74H20V93H7ZM80 74H93V93H80Z" fill="#00000030"/></svg>`;
const telaDe=id=>TELA[[...id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%TELA.length];
{const antes=sala;sala=(box,ps,f)=>{antes(box,ps,f);[...box.children].forEach(e=>{if(!e.querySelector(".fren")){e.style.setProperty("--t",telaDe(e.dataset.id==="host"?V?.sala?.h||"host":e.dataset.id));e.insertAdjacentHTML("beforeend",RESP+FREN)}e.classList.toggle("tuya",e.dataset.id===me)});box.classList.toggle("patio",ps.length>1);emos()}}

/* ---------- emojis ---------- */
const EMO=["😂","😱","🔥","👏","🤔","😭","😴","🍿"],barraE=`<div class="emos" role="group" aria-label="Reacciones">${EMO.map((e,i)=>`<button data-e="${i}" aria-label="Enviar ${e}">${e}</button>`).join("")}</div>`;
$("salaR").insertAdjacentHTML("afterend",barraE);$("salaG").insertAdjacentHTML("afterend",barraE);document.body.insertAdjacentHTML("beforeend",'<div id="vuelo" aria-hidden="true"></div>');
function emos(){const v=V;if(!v)return;const[a,b]=document.querySelectorAll(".emos");a.hidden=v.players.length<2;b.hidden=!!v.solo||v.phase==="play"&&!$("answer").hidden}
{const antes=draw;draw=()=>{antes();emos()}}
let emoT=0;document.addEventListener("click",e=>{const b=e.target.closest("[data-e]");if(!b||!V||pc()-emoT<450)return;emoT=pc();send({t:"emo",take:V.take,e:+b.dataset.e})});
{const antes=onMsg;onMsg=(id,m)=>{if(m?.t!=="emo")return antes(id,m);const p=S&&P(id),n=Date.now();if(!p||!EMO[m.e]||n-(emoV[id]||0)<350)return;emoV[id]=n;const x={t:"state",emo:{id,e:m.e}};for(const c of conns.values())if(c.open)try{c.send(x)}catch{}sale(x.emo)}}
const emoV={};
{const antes=take;take=v=>{if(v.emo)return V&&sale(v.emo);antes(v)}}
// sale de su butaca; si las butacas no se ven, sube por el lado con su nombre
function sale({id,e}){const p=V?.players?.find(q=>q.id===id);if(!p||!EMO[e])return;const a=[...document.querySelectorAll(`.as[data-id="${CSS.escape(id)}"]`)].find(x=>x.offsetParent);if(id!==me&&V.phase!=="play")son("hop");
 if(a){a.querySelector(".bocadillo")?.remove();const s=document.createElement("i");s.className="bocadillo";s.textContent=EMO[e];a.append(s);salta(a.querySelector(".mono"));setTimeout(()=>s.remove(),3200)}
 else{const s=document.createElement("p");s.innerHTML=`${EMO[e]}<small>${esc(p.name)}</small>`;s.style.left=4+rnd(68)+"%";$("vuelo").append(s);setTimeout(()=>s.remove(),2600)}}
