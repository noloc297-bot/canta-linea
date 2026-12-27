"use strict";
/* ---------- pantalla de título ---------- */
{const t=$("titulo"),m=document.querySelector("main");
 // quien llega con la invitación de una sala entra directo, sin esta pantalla
 if(hashCode())t.remove();else{
  m.inert=true;const o=CH.map((_,i)=>i).filter(i=>i!==myCh()).sort(()=>Math.random()-.5).slice(0,4);o.splice(2,0,myCh());
  $("reparto").innerHTML=o.map((c,i)=>`<div style="--i:${[3,1,0,2,4][i]}">${mono(c,i===2?"feliz mano":"feliz")}</div>`).join("");
  let ya=false;const fin=()=>{m.inert=false;t.remove()};
  t.onclick=()=>{if(ya)return;ya=true;son("entra",30);if(calm())return fin();
   t.classList.add("cierra");setTimeout(()=>{t.classList.replace("cierra","pasa");m.inert=false;setTimeout(fin,550)},480)}}}
SON.entra=()=>[392,523,659,784,1047].forEach((f,i)=>nota(f,i*.09,i===4?.6:.2));

/* ---------- instalar en el móvil ---------- */
{const app=matchMedia("(display-mode:standalone)").matches||navigator.standalone===true,ua=navigator.userAgent,
 ios=/iPhone|iPad|iPod/.test(ua)||/Mac/.test(ua)&&navigator.maxTouchPoints>1,droid=/Android/.test(ua);let pide=null;
 const b=$("bIns"),share='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.500 12 3l4 3.500M7 10H5v11h14V10h-2"/></svg>';
 b.hidden=app||!(ios||droid);
 addEventListener("beforeinstallprompt",e=>{e.preventDefault();pide=e;b.hidden=app});
 addEventListener("appinstalled",()=>{b.hidden=true;pide=null;note("Instalado. Búscalo entre tus aplicaciones")});
 b.onclick=async()=>{if(pide){const p=pide;pide=null;p.prompt();return}
  $("insPasos").innerHTML=(ios?["Toca Compartir "+share+". Si no lo ves, está dentro del botón de los tres puntos.","Baja y elige <b>Añadir a pantalla de inicio</b>.","Toca <b>Añadir</b>."]
   :["Abre el menú del navegador, el de los tres puntos.","Elige <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.","Confirma."]).map(x=>`<li>${x}</li>`).join("");
  $("insNota").textContent=ios?"¿No sale la opción? Abre el enlace en Safari. En la app tendrás que volver a poner tu nombre, y para unirte a una sala usa el código.":"¿No sale la opción? Abre el enlace en Chrome.";
  $("dIns").showModal()};
 if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{})}
