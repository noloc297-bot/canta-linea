"use strict";
// Modo coche, solo para pasajeros: se activa en cada móvil. Lee en voz alta, deja responder hablando,
// quita las animaciones y mueve unos puntos en los bordes al ritmo del coche.
const car=window.car={on:store.get("car",false),
 set(on){this.on=on;store.set("car",on);document.body.classList.toggle("car",on);
  document.querySelectorAll(".carT").forEach(b=>{b.setAttribute("aria-pressed",on);b.textContent="Modo coche: "+(on?"sí":"no")});
  document.querySelectorAll(".carnote").forEach(p=>{p.hidden=!on;p.textContent="Solo para pasajeros, nunca para quien conduce. Si vais juntos, actívalo también en el móvil del anfitrión, que es el que lee en voz alta. Lo que menos marea es la pista de banda sonora: puedes ir mirando por la ventanilla."});
  if(!on){speechOff();dots(false)}this.draw()},
 // lo que se puede pedir solo después de un toque: voz y sensor de movimiento
 async wake(first){if(!this.on||this.awake&&!first)return;this.awake=true;voice(first?"Modo coche activado":" ");
  try{if(window.DeviceMotionEvent?.requestPermission&&await DeviceMotionEvent.requestPermission()!=="granted")return}catch{return}dots(true)},
 draw(){document.body.classList.toggle("playing",V?.phase==="play");$("aMic").hidden=!(this.on&&REC)},
 // juntos lee solo el anfitrión, para que no hablen todos los móviles a la vez; a distancia, cada uno el suyo
 say(a,v){if(!this.on||!v||a?.phase===v.phase||role!=="host"&&!v.cfg.far)return;const ph=v.phase,me1=v.players.find(p=>p.id===me);
  if(ph==="load"||ph==="play"){speechOff();if(ph==="play"&&v.clue==="img")voice("Fotograma en pantalla")}
  else if(ph==="reveal"){const ok=v.players.filter(p=>!p.out&&p.ok).sort((x,y)=>x.ms-y.ms),t="Era "+v.item.t+". ";
   voice(t+(v.cfg.far&&me1&&!me1.out?(me1.ok?"Has acertado: "+me1.gain+" puntos.":"No has acertado."):ok.length?"Han acertado, por orden: "+ok.map(p=>p.name).join(", ")+".":"No ha acertado nadie."))}
  else if(ph==="knock")voice(v.tie?"Empate en el último puesto. Ronda de desempate.":v.last+" se va fuera.");
  else if(ph==="end")voice("Fin de la partida."+(v.players.length>1?" Gana "+v.players[0].name+".":""))}};
function speechOff(){try{speechSynthesis.cancel()}catch{}}
function voice(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="es-ES";speechSynthesis.speak(u)}catch{}}

/* ---------- responder hablando ---------- */
const REC=window.SpeechRecognition||window.webkitSpeechRecognition;let ear=null;
$("aMic").onclick=()=>{if(ear){ear.stop();return}const b=$("aMic"),k=V?.take,r=ear=new REC();speechOff();r.lang="es-ES";r.interimResults=true;b.textContent="Te escucho…";let ko="";
 r.onresult=e=>{if(V?.take===k&&V.phase==="play"&&!T.fin){$("aIn").value=[...e.results].map(x=>x[0].transcript).join(" ").trim();lock()}};
 r.onerror=e=>{ko=e.error==="not-allowed"||e.error==="service-not-allowed"?"Micrófono sin permiso":"No te he oído. Repetir"};
 r.onend=()=>{ear=null;b.textContent=ko||($("aIn").value?"Repetir hablando":"Responder hablando")};
 try{r.start()}catch{ear=null;b.textContent="Responder hablando"}};

/* ---------- puntos que siguen al coche ---------- */
// Se quita la gravedad y se proyecta la aceleración en horizontal. Los puntos van al revés que el coche:
// si acelera, bajan; si frena, suben; si gira a la derecha, se van a la izquierda.
let run=false,ax=0,af=0,vx=0,vf=0,ox=0,of=0,last=0;
const SG=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1?-1:1;
function motion(e){const a=e.acceleration,g=e.accelerationIncludingGravity;if(!a||a.x==null||!g||g.x==null)return;
 const A=[a.x*SG,a.y*SG,a.z*SG],u=[g.x*SG-A[0],g.y*SG-A[1],g.z*SG-A[2]],n=Math.hypot(...u)||1;u.forEach((x,i)=>u[i]=x/n);
 const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],flat=d=>{const k=dot(d,u),r=d.map((x,i)=>x-k*u[i]),m=Math.hypot(...r)||1;return r.map(x=>x/m)};
 const f=dot(A,flat([0,1,-1])),x=dot(A,flat([1,0,0])),z=v=>Math.abs(v)<.12?0:v;ax+=(z(x)-ax)*.12;af+=(z(f)-af)*.12}
function frame(t){if(!run)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;
 vx=(vx+ax*dt)*Math.exp(-dt/2.5);vf=(vf+af*dt)*Math.exp(-dt/2.5);
 ox+=(Math.max(-16,Math.min(16,-vx*14))-ox)*Math.min(1,dt*5);of=(of+vf*60*dt)%80;
 document.querySelectorAll("#dots i").forEach(i=>i.style.transform=`translate(${ox.toFixed(1)}px,${of.toFixed(1)}px)`);requestAnimationFrame(frame)}
function dots(on){if(on===run)return;run=on;const d=$("dots");d.hidden=!on;if(on){if(!d.childElementCount)d.innerHTML='<i style="left:2px"></i><i style="right:2px"></i>';addEventListener("devicemotion",motion);last=performance.now();requestAnimationFrame(frame)}else removeEventListener("devicemotion",motion)}

document.addEventListener("click",e=>{if(e.target.closest(".carT")){car.set(!car.on);if(car.on)car.wake(true)}else car.wake(false)});
car.set(car.on);
